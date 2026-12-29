import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, idempotency-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function reply(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function isValidId(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 160;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply(405, { error: "method_not_allowed" });

  const authorization = req.headers.get("Authorization");
  const token = authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return reply(401, { error: "authentication_required" });

  const idempotencyKey = req.headers.get("Idempotency-Key");
  if (!idempotencyKey || !/^[A-Za-z0-9._:-]{8,128}$/.test(idempotencyKey)) {
    return reply(400, { error: "valid_idempotency_key_required" });
  }

  let payload: { listing_id?: unknown; owner_user_id?: unknown };
  try {
    payload = await req.json();
  } catch {
    return reply(400, { error: "invalid_json" });
  }

  if (!isValidId(payload.listing_id) || !isValidId(payload.owner_user_id)) {
    return reply(400, { error: "listing_id_and_owner_user_id_required" });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return reply(500, { error: "server_configuration_missing" });
  }

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  const tenant = authData.user;
  if (authError || !tenant) return reply(401, { error: "invalid_session" });
  if (tenant.id === payload.owner_user_id) {
    return reply(400, { error: "owner_cannot_book_own_listing" });
  }

  // Idempotent retry: return the existing request rather than creating a duplicate.
  const { data: prior, error: priorError } = await admin
    .from("dar_booking_requests")
    .select("id, listing_id, owner_user_id, tenant_user_id, status, created_at")
    .eq("tenant_user_id", tenant.id)
    .eq("idempotency_key", idempotencyKey)
    .maybeSingle();

  if (priorError) return reply(500, { error: "booking_lookup_failed" });
  if (prior) return reply(200, { booking: prior, replayed: true });

  const now = new Date().toISOString();

  // Tenant must have a current verified identity because verification is required at booking.
  const { data: tenantCheck, error: tenantError } = await admin
    .from("dar_identity_checks")
    .select("id, status, expires_at")
    .eq("user_id", tenant.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (tenantError) return reply(500, { error: "tenant_verification_lookup_failed" });
  const tenantVerified = tenantCheck?.status === "verified" &&
    (!tenantCheck.expires_at || new Date(tenantCheck.expires_at).getTime() > Date.now());
  if (!tenantVerified) return reply(403, { error: "tenant_identity_verification_required" });

  // Owner identity is required before the listing can be booked.
  const { data: ownerCheck, error: ownerError } = await admin
    .from("dar_identity_checks")
    .select("id, status, expires_at")
    .eq("user_id", payload.owner_user_id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (ownerError) return reply(500, { error: "owner_verification_lookup_failed" });
  const ownerVerified = ownerCheck?.status === "verified" &&
    (!ownerCheck.expires_at || new Date(ownerCheck.expires_at).getTime() > Date.now());
  if (!ownerVerified) return reply(403, { error: "owner_identity_not_verified" });

  // Property authority is separate from personal identity. Require a verified
  // ownership OR authorization check for this exact listing and owner.
  const { data: propertyChecks, error: propertyError } = await admin
    .from("dar_property_checks")
    .select("id, check_type, status, expires_at")
    .eq("listing_id", payload.listing_id)
    .eq("owner_user_id", payload.owner_user_id)
    .in("check_type", ["ownership", "authorization"])
    .order("created_at", { ascending: false });

  if (propertyError) return reply(500, { error: "property_verification_lookup_failed" });
  const latestPropertyCheckByType = new Map<string, { check_type: string; status: string; expires_at: string | null }>();
  for (const check of propertyChecks ?? []) {
    if (!latestPropertyCheckByType.has(check.check_type)) {
      latestPropertyCheckByType.set(check.check_type, check);
    }
  }
  const propertyVerified = ["ownership", "authorization"].some((type) => {
    const check = latestPropertyCheckByType.get(type);
    return check?.status === "verified" &&
      (!check.expires_at || new Date(check.expires_at).getTime() > Date.now());
  });
  if (!propertyVerified) return reply(403, { error: "property_ownership_or_authorization_required" });

  const { data: booking, error: insertError } = await admin
    .from("dar_booking_requests")
    .insert({
      listing_id: payload.listing_id,
      owner_user_id: payload.owner_user_id,
      tenant_user_id: tenant.id,
      idempotency_key: idempotencyKey,
      status: "pending_owner",
    })
    .select("id, listing_id, owner_user_id, tenant_user_id, status, created_at")
    .single();

  if (insertError) {
    // A concurrent retry can win the unique idempotency index. Read its result.
    if (insertError.code === "23505") {
      const { data: raced } = await admin
        .from("dar_booking_requests")
        .select("id, listing_id, owner_user_id, tenant_user_id, status, created_at")
        .eq("tenant_user_id", tenant.id)
        .eq("idempotency_key", idempotencyKey)
        .maybeSingle();
      if (raced) return reply(200, { booking: raced, replayed: true });
    }
    return reply(500, { error: "booking_create_failed" });
  }

  await admin.from("dar_trust_audit_events").insert({
    actor_user_id: tenant.id,
    subject_user_id: payload.owner_user_id,
    listing_id: payload.listing_id,
    event_type: "booking_request_created",
    event_details: { booking_id: booking.id, trust_checks: "passed" },
  });

  return reply(201, { booking, replayed: false });
});
