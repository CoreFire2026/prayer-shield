# CoreFire Prayer Shield: notes for Claude

Coach Ty Cobb (founder of CoreFire) types rough ideas in chat. Claude turns them into changes here. Ty is low-tech: plain words, one setup step at a time, and he should only need to type ideas.

## Where things are
- Live app (what Prayer Partners use): files at the top level. Served at https://corefireprayer.org/ (custom domain since Dec 25, 2026; DNS at DreamHost, account tycobb22@gmail.com; the old corefire2026.github.io/prayer-shield/ address forwards automatically). Never change this address again.
- Practice copy: `test/`. Served at https://corefireprayer.org/test/
  It uses the SAME database and server as the live app (same members, same prayers). Use it to try looks and layout. Never send prayers or emails from it while testing.
- Server code: `server/supabase/functions/api/index.ts` (one Supabase Edge Function named `api`, project eoqfeppcdundscdptezh, JWT verification off).
- Database setup: `server/supabase/schema.sql`. Schedule setup: `server/supabase/cron.sql`.
- SITE_URL (the address in email and text links) is set from server/site-url.txt by the "Set the app's web address" workflow.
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
- Automatic updates: update.js (in each page) checks version.json when the page opens or comes back on screen, and reloads itself if it changed (or shows a "tap to update" bar if the person typed something). The "Update version files" workflow writes version.json / test/version.json after each change to app pages. Keep update.js in every page; never ask users to delete or re-add a home-screen icon.
- Home-screen icons open full screen as a web app (Ty's decision Dec 18, 2026, after learning iOS 26 makes this the default and the user's "Open as Web App" switch decides): keep apple-mobile-web-app-capable and manifest display "standalone" so older iPhones and Android match. No extra instructions to users. The automatic update check (update.js) replaces Safari's refresh button. No refresh button inside the pages.
- Speed rules: keep pages small (about 130 KB today), no third-party add-ons, show the page first and fill in data after; check speed with each change.
- Personal sendings (Dec 17, 2026): "Send this prayer to one person" (tables personal_sends, no_email; actions admin_personal_send, personal_open, admin_invites). For someone new, the prayer is the invitation: tapping ?s=KEY opens it, counts it, and adds them as a member. One reminder after 7 days; 60-day gap before another prayer to an unopened invitee. Ty decided: no part 3 in the email, no "you will join" line, no "just this one" link at launch.
- Email words are changeable per email (email_subject/email_text on prayers and prayer_sends); empty means the usual words (USUAL in the server and in admin.html).
- Logo: brand/ folder (gold-border shield + flame). Home-screen icons are drawn from brand/prayer-shield-logo.svg.
- Three "(Sample)" prayer requests (Top 1-3) were added Dec 17, 2026 for testing. Delete them (and their entries) before launch.
- Workflow with Ty: discuss when he asks; build in test/; he approves; "make it live" at the end of a session; then a new Master Document version. Show content in chat before adding it; never send a prayer email unless Ty says "send it".
- Prayer requests (Dec 26, 2026, practice copy): three levels. Prayer request (prayers.title) → entries (each with its own label in entries.status) → updates (table `updates`, dated automatically or with a chosen date by day, month, or year). Newest = most recent activity; Oldest = oldest chosen date (entry date or an update's chosen date). A new prayer can be sent inside an existing prayer request (admin_post with prayer_id; it goes out through prayer_sends with new words, and part 3 becomes a new entry or an update). Tapping an entry opens the full list at that entry. "(Sample)" prayers 2-4 now have long sample stories; delete them before launch.
- Bible translation (Dec 26, 2026): EasyEnglish Bible (2024). Permission by email from John Williams, EasyEnglish Bible (webmaster@easyenglish.bible): free for app developers, no fees. If CoreFire starts charging fees on its site, ask them again. Show the credit line wherever EasyEnglish verses appear: "Scripture quotations are from the EasyEnglish Bible Copyright © MissionAssist 2018, 2024 – UK Charitable Incorporated Organisation 1162807. Used by permission. All rights reserved." Done Dec 26 in the practice copy: GUIDE (test/bq.js) uses the exact EasyEnglish text (30 verses, copied from easyenglish.bible), with the credit line in the Mentor Guide and under replies that include a verse. The "Why We Pray" page still quotes KJV. Master Document is now Version 4 (Section 24 holds Bible Questions and mentoring).
- LAUNCH (Dec 28, 2026, about 5 p.m. Central): Ty said "make it live." The test/ pages were copied to the top level (titles, entries and updates, My Prayers, Bible Questions with mentors, EasyEnglish verses, Vocations, new landing page, update.js). The database was cleared to a fresh start: 0 members, no test answers, one prayer request ("Bible Questions & CoreFire Prayer App", 7 entries, 4 updates). Ty is the only Bible Questions mentor for now (Claude drafts replies when he says "check the Bible Questions"). Ty is starting by texting the plain corefireprayer.org link. Next: Master Document v5 with the weekend's decisions and corrected history dates (2005 paper, 2010 John Burr, 2011 India).
