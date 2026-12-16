-- CoreFire Prayer Shield: the scheduled job
-- Runs every 10 minutes. It sends prayers that were scheduled for later,
-- and sends Coach Ty's summary emails (three hours after each prayer, and the next morning).
-- Before running: turn on the pg_cron and pg_net extensions in Supabase,
-- then replace the two values marked FILL IN below.

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'prayer-shield-every-10-minutes',
  '*/10 * * * *',
  $$
  select net.http_post(
    url := 'https://FILL-IN-PROJECT-ID.supabase.co/functions/v1/api',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := '{"action": "tick", "secret": "FILL-IN-TICK-SECRET"}'::jsonb
  );
  $$
);
