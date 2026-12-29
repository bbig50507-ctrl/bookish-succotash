#!/bin/bash

# Historical integration flow. The API now requires an authenticated Bearer
# token and this script previously bypassed that requirement by inserting directly
# in the database. Run only against a disposable project, and never production.

echo "🧪 Testing Historical Supabase Flow"
echo ""
echo "This script requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env."
echo "It writes test data and must not be used against production."
echo ""

cd server
npm run test:flow
