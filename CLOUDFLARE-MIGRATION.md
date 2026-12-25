# Cloudflare migration (staged)

This branch adds a Cloudflare Workers API adapter for the existing static frontend. It does not replace the Pages/static frontend or alter production routing.

## Configure
- Bind D1 as `DB` (database ID in wrangler.toml).
- Add Worker secrets: ADMIN_TOKEN, HF_TOKEN, GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY, RESEND_API_KEY.
- Add Worker vars: AI_ENABLED, HF_MODEL, GEMINI_FREE_MODEL, CONTACT_EMAIL, CONTACT_FROM.
- Apply/verify the D1 schema before deploying.
- Configure Cloudflare rate limiting for /api/ai, /api/pdf/allowance, /api/traffic/landing and /api/admin/*.
- Set a route for API paths only after staging tests pass. Keep existing frontend/static hosting unchanged.

## Important data migration gate
Render PostgreSQL is currently suspended for billing. No export or source rows are available yet. Restore it or provide a pg_dump before migrating data. Do not switch production until row counts and representative records match.

## Compatibility
This Worker uses D1/SQLite syntax and replaces the Express/pg API routes. The original app's static assets remain on the existing host. Verify frontend CORS and API base URL before enabling a route.
