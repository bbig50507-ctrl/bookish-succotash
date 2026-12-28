import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: '../.env' });

const app = express();
const PORT = process.env.PORT || 3000;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
  throw new Error('SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY must be configured on the server.');
}

// Identity is verified with the publishable key. Protected requests use a separate
// user-scoped client so Postgres RLS is enforced; no service-role key is used here.
const supabaseAuth = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:8000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin not allowed'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type'],
  credentials: false,
  maxAge: 600,
}));
app.use(express.json({ limit: '20kb' }));

const log = (level, message, details = '') => {
  console.log(`[${new Date().toISOString()}] [${level}] ${message}`, details);
};

// Validate every protected request against Supabase Auth. Never trust a user ID
// supplied in a request body, query string, or URL as proof of identity.
async function requireAuth(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) return res.status(401).json({ error: 'Authentication required' });

  try {
    const { data, error } = await supabaseAuth.auth.getUser(match[1]);
    if (error || !data?.user?.id) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }
    req.authUser = data.user;
    req.supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      global: { headers: { Authorization: `Bearer ${match[1]}` } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    return next();
  } catch (error) {
    log('WARN', 'Authentication verification failed', error.message);
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Create a pending booking for the authenticated user.
// This endpoint does not charge money or confirm availability.
app.post('/api/bookings', requireAuth, async (req, res) => {
  try {
    const { property_ref, check_in, check_out, guest_count, customer_note } = req.body || {};
    if (typeof property_ref !== 'string' || !property_ref.trim() ||
        typeof check_in !== 'string' || typeof check_out !== 'string') {
      return res.status(400).json({ error: 'Invalid booking details' });
    }

    const checkInDate = new Date(`${check_in}T00:00:00Z`);
    const checkOutDate = new Date(`${check_out}T00:00:00Z`);
    if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime()) ||
        checkInDate.toISOString().slice(0, 10) !== check_in ||
        checkOutDate.toISOString().slice(0, 10) !== check_out ||
        checkOutDate <= checkInDate) {
      return res.status(400).json({ error: 'Invalid booking dates' });
    }

    if (guest_count !== undefined &&
        (!Number.isInteger(guest_count) || guest_count < 1 || guest_count > 30)) {
      return res.status(400).json({ error: 'Invalid guest count' });
    }
    if (customer_note !== undefined &&
        (typeof customer_note !== 'string' || customer_note.length > 1000)) {
      return res.status(400).json({ error: 'Invalid customer note' });
    }

    const { data, error } = await req.supabase
      .from('bookings')
      .insert([{
        guest_id: req.authUser.id,
        property_ref: property_ref.trim(),
        check_in,
        check_out,
        guest_count: guest_count ?? null,
        customer_note: customer_note?.trim() || null,
        status: 'pending_review',
      }])
      .select('id, guest_id, property_ref, check_in, check_out, guest_count, status, created_at')
      .single();

    if (error) {
      log('ERROR', 'Booking insert failed', error.message);
      return res.status(400).json({ error: 'Unable to create booking' });
    }

    return res.status(201).json({
      message: 'Booking request created; availability and payment are not confirmed.',
      booking: data,
    });
  } catch (error) {
    log('ERROR', 'POST /api/bookings failed', error.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// A user can only retrieve their own booking.
app.get('/api/bookings/:id', requireAuth, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select('id, user_id, property_ref, check_in, check_out, guest_count, status, created_at')
      .eq('id', req.params.id)
      .eq('guest_id', req.authUser.id)
      .maybeSingle();

    if (error) {
      log('ERROR', 'Booking lookup failed', error.message);
      return res.status(500).json({ error: 'Unable to retrieve booking' });
    }
    if (!data) return res.status(404).json({ error: 'Booking not found' });
    return res.json({ booking: data });
  } catch (error) {
    log('ERROR', 'GET /api/bookings/:id failed', error.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Task/event endpoints are intentionally disabled until ownership rules and
// the underlying schema have been reviewed. Do not expose debug task listings.
app.all(['/api/tasks/:id/events', '/api/debug/tasks'], (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((error, _req, res, _next) => {
  if (error?.message === 'Origin not allowed') {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  log('ERROR', 'Unhandled request error', error?.message || 'Unknown error');
  return res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  log('INFO', `Server listening on port ${PORT}`);
});
