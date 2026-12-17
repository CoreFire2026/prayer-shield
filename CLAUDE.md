# CoreFire Prayer Shield: notes for Claude

Coach Ty Cobb (founder of CoreFire) types rough ideas in chat. Claude turns them into changes here. Ty is low-tech: plain words, one setup step at a time, and he should only need to type ideas.

## Where things are
- Live app (what Prayer Partners use): files at the top level. Served at https://corefire2026.github.io/prayer-shield/
- Practice copy: `test/`. Served at https://corefire2026.github.io/prayer-shield/test/
  It uses the SAME database and server as the live app (same members, same prayers). Use it to try looks and layout. Never send prayers or emails from it while testing.
- Server code: `server/supabase/functions/api/index.ts` (one Supabase Edge Function named `api`, project eoqfeppcdundscdptezh, JWT verification off).
- Database setup: `server/supabase/schema.sql`. Schedule setup: `server/supabase/cron.sql`.
- Secrets (admin PIN, Brevo key, tick password, SITE_URL) live in Supabase, never in this repository. Never commit a secret.

## How a change goes
1. Ty describes an idea. Build it in `test/`, push, and send Ty the practice link to try on his phone.
2. When Ty says "make it live," copy the changed files from `test/` to the top level and push.
3. Server changes: edit `server/supabase/functions/api/index.ts` and push. The "Update server and database" workflow deploys it (about 1 to 2 minutes). Check with `{"action":"ping"}`; bump the version text in `ping` when you change the server. The deploy log is written to `server/sql/results/deploy-log.txt`.
4. Database changes or data loads: add a new file `server/sql/YYYY-MM-DD-name.sql` and push. The workflow runs each NEW file once and commits the result to `server/sql/results/NAME.json` (pull to read it). Never edit an old file expecting it to run again; add a new one.
5. Keep the server backward compatible, because the live page and the practice page share it.
6. Record decisions in the CoreFire App Master Document (next version number, Word only).

## Other notes
- Nightly backups: private repository CoreFire2026/prayer-shield-backups. Its "Nightly backup" workflow (about 2:17 a.m. Central) copies each table to `data/*.json` via the Supabase Management API (secret SUPABASE_ACCESS_TOKEN in that repo), then test-restores into an empty Postgres and checks row counts. Git history keeps each night. Never make that repository public. Plan: move to Supabase Pro (daily backups, no pausing) once the Shield Team depends on the app.
- The old Netlify site (calm-sundae-2d2f44.netlify.app) is retired; do not use it.
- Email: Brevo, sender tcobb@haveastandard.com. Domain haveastandard.com authenticated in Brevo on December 17, 2026 (DKIM brevo1/brevo2 CNAMEs and DMARC p=none added at Network Solutions by Brevo automatic setup; existing Outlook/Barracuda SPF and MX untouched).
- Admin page: /admin.html (PIN login).
