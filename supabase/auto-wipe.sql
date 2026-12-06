-- Optional safety net: Supabase deletes every card and reply itself at
-- midnight on 31 December 2026, NZ time (= 11:00 on 31 December, UTC).
-- The website already does this on its own; this makes sure it happens even
-- if the website isn't running.
--
-- Run once: Dashboard → SQL Editor → New query → paste → Run.

create extension if not exists pg_cron;

select cron.schedule(
  'christmas-wipe',
  '0 11 31 12 *',            -- pg_cron times are UTC: 11:00 UTC on 31 Dec = midnight NZDT
  $$ truncate public.christmas_replies, public.christmas_cards $$
);

-- Check it's scheduled:   select jobname, schedule from cron.job;
-- After the wipe, remove it so it doesn't run again next year:
--   select cron.unschedule('christmas-wipe');
