# Christmas · greetings & gifts

**Live at https://christmas-2026-nz.vercel.app**

An interactive Christmas website: a festive welcome, a heartfelt "spirit of Christmas" section, and a card & gift maker that creates a unique link. The person who receives it opens a wrapped present or a sealed envelope, sees the gift and the card, and can send a reply.

> **This site is only here for Christmas 2026.** It closes at **midnight on 31 December 2026 (NZ time)** (`CLOSES_AT` in `src/lib/cards.ts`). At that moment:
>
> - **every card and reply is wiped automatically**: Vercel Cron calls `/api/cron/wipe` (see `vercel.json`), and the closed page calls it again as a backstop. Optionally, `supabase/auto-wipe.sql` schedules the same wipe inside Supabase;
> - the whole site shuts down (`src/proxy.ts`): every address shows only the **"Santa's Post Office is closed · farewell & thank you!"** sign, and every API answers 410 Gone, so no card, reply or inbox can be reached or made. Only the wipe itself keeps working.
>
> Before then, a notice from **Santa's Post Office** hangs in the homepage hero ("Open for Christmas only"). From **26 December** (midnight, NZ time; `COUNTDOWN_FROM`) it becomes the **"Last post call!"** closing-down announcement with a live days / hours / minutes / seconds countdown, and visitors are reminded on the share step, the card itself and the inbox that they can **save their card as a picture** to keep.
>
> To try the closed site locally: `TEST_CLOSES_AT=1 npx next start` (ignored on the live site). Use a test database (`DATABASE_PATH=/tmp/test.db`), because the wipe is real.

## What's inside

**Sound & music**: sound is **on by default** and starts on the visitor's first tap or key press, because browsers block audio before that. The sound button switches it off, and the choice is remembered. A music menu in the top bar lets anyone change the song. Every tune is synthesised live, with no audio files: an original music-box lullaby plus public-domain carols (Jingle Bells, Silent Night, Deck the Halls, We Wish You a Merry Christmas).

**Homepage (`/`)**
- **Christmas welcome**: "Merry Christmas!", glowing fairy lights, a twinkling tree, baubles you can tap to make them chime, snowfall and sound (on by default, with an off switch).
- **The spirit of Christmas**: a note that lights up word by word as you scroll, six illustrated reminders (time together, kindness, memories…), floating decorations and a carousel of quotes.
- **Create your own card & gift**, in four steps with a live preview:
  1. **Design**: 10 original card designs (Elegant, Winter Wonderland, Tree & Baubles, Minimalist, Cute Friends, Santa, Reindeer, Funny, Romantic, Family).
  2. **Message**: to, from, optional title, a handwritten-style message with "Inspire me" ideas, and up to 6 emoji decorations.
  3. **Gift & music**: just the card, an emoji gift (🎁 ❤️ 🧸 🌹 ⭐ 🎄 ❄️ 🍫 🦌), an illustrated cuddly friend (teddy, penguin, bunny, stocking, gingerbread, snowman) or a mystery box. Choose an opening effect (confetti, hearts, sparkles, snow), whether it wriggles first, the **wrapping paper** (matching the card, ruby, evergreen, snowy, candy cane, golden, starry night, sweetheart or kraft & twine) and an optional hidden message. Then pick the **song** that plays when they open it.
  4. **Send**: preview the card, test the gift, edit, then **Create my link**. Share by copying, the device share sheet, WhatsApp, Facebook or email.
- **Save the card**: a "Save the card" button (on the share step, on the opened card, and in the inbox, with the replies) draws a keepsake picture of the cover, message and gift in the browser and downloads it as a PNG.
- **My cards**: cards sent from this browser are listed in the top bar with reply counts.

**Shared links**
| Route | What it is |
| --- | --- |
| `/gift/<id>#<card key>` | Opens with the wrapped present, then the card |
| `/card/<id>#<card key>` | Opens with the sealed envelope (cards without a gift) |
| `/inbox/<id>/<inbox key>#<card key>` | The sender's private reply inbox. Only the inbox key's hash is stored |

### Privacy: cards are end-to-end encrypted

- The card (names, message, gift, hidden note) is encrypted **in the sender's browser** with AES-256-GCM, using a random key made for that card.
- The key travels only in the link's `#fragment`, which browsers never send to a server. So the database, the server logs and anyone with database access only see scrambled text.
- Replies are encrypted in the recipient's browser with the same key, so only the sender (with the inbox link) can read them.
- **Share the whole link.** If an app cuts off the part after `#`, the card can't be opened, and the page says so. Some Facebook shares may do this. Copy, WhatsApp, email and the share sheet keep it.
- The inbox needs two secrets: the inbox key in the path, which the server checks, and the card key after the `#`.
- The Supabase tables have row-level security with no policies, and grants are revoked from `anon` and `authenticated`. Only the server, using the secret key, can reach them.
- Pages send `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `nosniff`, a locked-down `Permissions-Policy`, and `noindex` on shared and inbox pages.

The recipient sees "Someone special has sent you a Christmas surprise!", opens it, and can **💌 Send a Reply** with a name, message and emojis. No accounts are needed on either side.

All artwork is original SVG drawn for this project. No third-party product images are used.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Requires **Node 22.5+**, for the built-in `node:sqlite`.

## Storage & deploying to Vercel

Cards and replies are stored on the server, never only in the browser. The app picks the first database that's configured:

1. **Supabase (recommended, for Vercel).**
   1. In Supabase, open **SQL Editor → New query**, paste [`supabase/schema.sql`](supabase/schema.sql) and click **Run**. This creates `christmas_cards` and `christmas_replies` with row-level security on. The public anon key can't touch them; only the website's server can.
   2. From **Project Settings → API Keys**, copy the project URL and the **secret** key (`sb_secret_…`; the legacy `service_role` key also works).
   3. Put them in `.env.local` for local development (see [`.env.example`](.env.example)), and in **Vercel → Project → Settings → Environment Variables**:
      ```
      SUPABASE_URL=https://your-project-ref.supabase.co
      SUPABASE_SECRET_KEY=sb_secret_...
      ```
      Never give the secret key a `NEXT_PUBLIC_` prefix: it must stay on the server. `SUPABASE_SERVICE_ROLE_KEY` and `NEXT_PUBLIC_SUPABASE_URL`, the names Vercel's Supabase integration uses, are accepted too.
   4. Redeploy so Vercel picks up the variables.
   5. To delete everything when Christmas is over, see the end of `schema.sql`. It has a one-line `truncate` and an optional `pg_cron` job for 31 December.
2. **Upstash Redis**: `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
3. **Local SQLite** (no variables set): `./data/christmas.db`, or set `DATABASE_PATH`. Good for local development or a server with a disk. On Vercel it is refused with a clear error, because files there don't last.

Optionally set `NEXT_PUBLIC_SITE_URL` (for example `https://your-domain.com`) for link previews. On Vercel it defaults to the production URL.

Rate limiting is kept in memory, so on Vercel each server instance counts on its own. That's fine for normal use, but it isn't a hard limit.

## API

| Method | Path | Notes |
| --- | --- | --- |
| `POST` | `/api/cards` | `{ sealed, kind }`. Stores an encrypted card. Returns `{ id, path, inboxPath }` (410 once the site has closed) |
| `POST` | `/api/cards/<id>/replies` | `{ sealed }`. Adds an encrypted reply |
| `GET` | `/api/cards/<id>/replies` | Lists the encrypted replies. Requires the `x-inbox-key` header |

Built-in protection:
- Cards and replies are encrypted in the browser (`src/lib/crypto.ts`). The server checks only the envelope's shape and size, and the contents are validated after unlocking (`src/lib/cards.ts`).
- Request bodies have size limits.
- Requests are rate-limited per IP (in memory, so per instance).
- A honeypot field catches bots.
- IDs come from cryptographically random bytes.
- Inbox keys are compared in constant time.

## Code map

```
src/app/                    page.tsx (home), card/[id], gift/[id], inbox/[id]/[key], api/…
src/components/home/        Nav, ChristmasHero, ChristmasDecorations, ChristmasInspiration, ChristmasQuotes, Footer
src/components/creator/     ChristmasCardCreator, ChristmasCardTemplates, CardPersonalisation, GiftSelector,
                            CardPreview, PreviewModal, ShareCard, SentCards, InboxActions
src/components/recipient/   SharedCardPage, SealedSurprise, RecipientExperience, CardStage, GiftStage, ReplyToCard
src/components/card/        CardCover (+ covers-extra), CardInside, Envelope, Present, boxes, Keepsake, templates
src/components/inbox/       InboxView (unlocks the inbox in the browser)
src/components/gifts/       GiftArt (illustrated gifts), catalog
src/lib/                    cards (shared model + validation), crypto, music, server/db, server/rate-limit, audio, fx, gsap
```

Built with Next.js 16, React 19, Tailwind CSS 4 and GSAP. The site is mobile-first, respects `prefers-reduced-motion`, and plays sound from the first tap (it can be switched off).

## Copyright

© 2026 Karan Patel NZ. All rights reserved. See [`LICENSE`](LICENSE).

The site shows this notice in several places:
- in the footer;
- in the page metadata (`author`, `creator`, `publisher`, a `copyright` meta tag and schema.org `copyrightHolder`);
- under the opened card and in the inbox;
- on every saved keepsake picture.

The owner's name lives in one place: `src/lib/brand.ts`.

