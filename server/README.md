# CoreFire Prayer Shield

A small prayer-team app. Coach Ty posts prayers; Prayer Partners receive an email and open the prayer with one tap. Opening the prayer is recorded as praying. No passwords: each member has a private key in their personal link, remembered by their browser.

## Parts

| Part | Where it lives | What it does |
|---|---|---|
| `site/` | Netlify (free plan), uploaded by drag and drop | The pages: `index.html` (Prayer Partners and joining), `admin.html` (Coach Ty, PIN protected), `story.js` (shared look for prayer requests and entries), `bq.js` (the 12 Bible Questions and built-in examples) |
| `supabase/functions/api/index.ts` | Supabase Edge Function named `api` (Verify JWT **off**) | All reads and writes, email sending through Brevo, scheduled job |
| `supabase/schema.sql` | Supabase SQL Editor, run once | Tables, private by default (row level security on, no public policies), day-one teams |
| `supabase/cron.sql` | Supabase SQL Editor, run once | Calls the function every 10 minutes for scheduled prayers and summaries |

## Function secrets (Supabase → Edge Functions → Secrets)

| Name | Value |
|---|---|
| `SITE_URL` | The Netlify address, for example `https://corefire-prayershield.netlify.app` |
| `ADMIN_PIN` | Coach Ty's PIN (typed in by Coach Ty) |
| `ADMIN_EMAIL` | Where summaries go: `tcobb@haveastandard.com` |
| `SENDER_EMAIL` | `tcobb@haveastandard.com` (must be a verified sender in Brevo) |
| `SENDER_NAME` | `Coach Ty Cobb` |
| `BREVO_API_KEY` | From Brevo → SMTP & API → API keys. Without it, the app runs in test mode and only logs emails. |
| `TICK_SECRET` | Any long random text; the same value goes in `cron.sql` |

`SUPABASE_DB_URL` is provided by Supabase automatically.

## Site setting

`site/config.js` holds the function address: `https://<project-id>.supabase.co/functions/v1/api`.

## Prayer requests and entries

Each prayer has three parts (`thanks`, `protection`, `request`); lists show only `request`. Coach Ty gives each prayer request an importance number from 1 to 10 (`prayers.imp`). Each prayer request keeps a story of entries (`entries` table), each a Moment in Time: date, what happened, importance 1 to 10, kind (good news, update, hard moment), label after the entry, optional who, where and CoreFire value, and who can see it. Changing an importance number saves the old number and date in `rank_log`. A prayer's label is the label of its newest entry that set one, otherwise the prayer's starting label (In Progress). Readers order lists by Oldest, Newest, or Most important (ties: most recent first); Most important is the starting choice.

## Bible Questions

`bq_threads` holds one conversation per person per question (0 to 11) with its button: respond (blue), pending (yellow), research (red), solid (green). `bq_posts` holds each answer, comment, and mentor reply (with an optional Bible verse). An answer sets the button to pending; a comment does not change it. Coach Ty's reply sets the button he chooses and emails the person a link that opens that question (`?bq=N`). The questions and built-in examples (questions 2, 6, and 10) live in `site/bq.js`.

## My Prayers

Each Prayer Partner can keep their own prayer requests (`my_prayers`) with entries (`my_entries`), using the same importance numbers, labels, order buttons, and story view as Coach Ty's prayers. Only the owner can change them; other Prayer Partners cannot see them. During testing, Coach Ty can read them on the admin page "My Prayers from Prayer Partners," and the My Prayers page tells people so.

## Sending a prayer again

On a prayer request's admin page, "Send this prayer again" (now, tomorrow at 7 a.m., or a chosen time) emails everyone the same prayer. It stays one prayer request with one story. Each sending is a round (`prayers.round`, later rounds in `prayer_sends`), and openings are counted per round (`opens.round`), so the admin page shows "Dec 1: 142 prayed · Feb 3: 120 prayed." `last_sent_at` moves the prayer back to the top for Prayer Partners. Summaries go out after each sending, as with a new prayer.

## Home screen button

The page "Add to my home screen" shows iPhone or Android steps. On iPhone the home screen button opens the address shown at that moment, so that page puts the member's key back in the address bar while it is open. On Android, Chrome's install prompt is offered when the phone allows it.

## How counting works

The email button links to `/?k=<member key>&p=<prayer id>`. The page stores the key, clears it from the address bar, and records the prayer as opened only after the page has been visible for 1.5 seconds with JavaScript running, so link previews and email security scanners that fetch the link do not count.

## Saved for later

In `site/index.html`: `SHOW_COUNTS` (public counts of how many prayed) and `SHOW_ALERT_OFFER` (app alert offer) are switched off for launch. The server already returns the counts.
