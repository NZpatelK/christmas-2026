-- Christmas cards & replies. Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

create table if not exists public.christmas_cards (
  id          text primary key check (id ~ '^[A-Za-z0-9]{10}$'),
  data        jsonb not null,           -- {id, kind, createdAt, sealed}: the card itself is encrypted in the browser; its key never reaches the server
  key_hash    text not null,            -- SHA-256 of the sender's private inbox key (the key itself is never stored)
  created_at  timestamptz not null default now()
);

create table if not exists public.christmas_replies (
  id          text primary key,
  card_id     text not null references public.christmas_cards (id) on delete cascade,
  data        jsonb not null,           -- {id, cardId, createdAt, sealed}: encrypted in the recipient's browser
  created_at  timestamptz not null default now()
);

create index if not exists christmas_replies_by_card on public.christmas_replies (card_id, created_at);

-- Lock the tables down: with row-level security on and no policies, the public
-- (anon) key can't read or write anything. Only the website's server, using the
-- secret / service-role key, can, so replies and inbox key hashes stay private.
alter table public.christmas_cards   enable row level security;
alter table public.christmas_replies enable row level security;


-- Belt and braces: take away every table privilege from the public API roles too.
revoke all on public.christmas_cards   from anon, authenticated;
revoke all on public.christmas_replies from anon, authenticated;

-- ─── The site closes after Christmas 2026 ───────────────────────────────────
-- At midnight on 31 December 2026 (NZ time) the website wipes every card and
-- reply by itself (Vercel Cron → /api/cron/wipe). For a second, independent
-- safety net inside the database, run supabase/auto-wipe.sql once as well.
