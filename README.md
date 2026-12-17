<div align="center">

<img src="promo/christmas-ad-cover-landscape-16x9.jpg" alt="Christmas 2026: make someone's Christmas" width="720" />

# 🎄 Christmas 2026 · Send a card with a gift inside 🎁

### 💌 A Christmas card website where every card hides a present 🎅

![Next.js](https://img.shields.io/badge/Next.js_16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232a?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-0AE448?logo=greensock&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

🔗 **[christmas-2026-nz.vercel.app](https://christmas-2026-nz.vercel.app)** · 📸 Sister project: **[Santa's Photobooth](https://christmas-photobooth-2026.vercel.app)**
<br />
<sub>🌙 A seasonal pop-up: it ran for Christmas 2026 and closed on 17 December 2026, with every card and reply wiped as promised.</sub>

</div>

---

> 👋 **Hi, I'm Karan Patel (NZ).** I designed, built and shipped this project on my own: the idea, the visuals, the code, the music and the launch. This README explains what it does, how it's built, and the engineering choices behind it.

---

## ✨ What it is

Text messages saying "Merry Christmas" all look the same, so I built a small, magical website that lets anyone **make a personal Christmas card with a gift inside** and send it as a link. No app, no sign-up and no cost.

1. 🎨 **Design**: pick one of **10 original card designs**, write a message (with "Inspire me" ideas) and add emoji decorations.
2. 🎁 **Add a gift**: an emoji gift, an illustrated cuddly friend 🧸 or a mystery box, wrapped in your choice of paper, with an opening effect (confetti 🎉, hearts 💖, sparkles ✨, snow ❄️) and a hidden note.
3. 🎵 **Pick a song** that plays when it's opened.
4. 🔗 **Share the link** by WhatsApp, email, the share sheet or copy and paste.

The person who receives it **unwraps a present 🎁 (or opens a sealed envelope ✉️)**, watches the card open with music and effects, and can **💌 send a reply**. The sender reads replies in a private inbox, and anyone can **save the card as a picture 🖼️** to keep.

## 🌟 Highlights

| | |
| --- | --- |
| 🔐 **End-to-end encrypted** | Cards are encrypted in the browser. The server and the database only ever see scrambled text. |
| 🎶 **Music with zero audio files** | Every song is synthesised live with the Web Audio API: an original lullaby plus public-domain carols. |
| 📱 **Mobile-first** | Designed for phones first, then tablets and desktops. Respects `prefers-reduced-motion`. |
| 🎨 **100% original artwork** | Every card, gift, envelope and decoration is hand-made SVG. No stock images. |
| 🧑‍🤝‍🧑 **No accounts** | Zero sign-up on either side. Capability links do the job of logins. |
| 🗓️ **Privacy by design** | A seasonal site that wipes all data automatically when it closes. |

## 🛠️ Tech stack

- ⚛️ **Next.js 16** (App Router, Partial Prerendering, Turbopack, React Compiler) and **React 19**
- 🎨 **Tailwind CSS 4** and **GSAP** for animation
- 🔒 **Web Crypto API** (AES-256-GCM) for end-to-end encryption
- 🔊 **Web Audio API** for live synthesised music and sound effects
- 🗄️ **Supabase (Postgres)** in production, with **Upstash Redis** and **local SQLite** (`node:sqlite`) as drop-in alternatives
- ▲ **Vercel** hosting, with **Vercel Cron** for scheduled jobs
- 🟦 **TypeScript** throughout (about 7,800 lines across 77 files)

## 🧠 Engineering decisions I'm proud of

### 🔐 1. The server can't read anyone's card
Each card is encrypted **in the sender's browser** with a fresh random AES-256-GCM key. The key travels only in the link's `#fragment`, which browsers never send to a server, so the database, the logs and even I only see ciphertext. Replies are encrypted with the same key, so only the sender can read them.

- The sender's inbox needs **two secrets**: an inbox key that the server checks (only its hash is stored, and it's compared in constant time) and the card key in the fragment.
- Database tables use **row-level security with no policies**, and public roles have no grants. Only the server can reach them.
- There are hardened headers (`no-referrer`, `DENY` framing, `nosniff`, a locked-down `Permissions-Policy`) and `noindex` on private pages.
- A honeypot field, per-IP rate limiting, request size limits and cryptographically random IDs keep out abuse.

### 🎵 2. A music box written in code
There are no MP3s: `src/lib/music.ts` is a small songbook (notes, chords and tempo), and `src/lib/audio.ts` is a synthesiser that plays bells, arpeggios, bass and sleigh bells live. That keeps the site light and the music royalty-free.

### 📱 3. Fixing "I can't hear the music on my phone" 🐛
Real users reported silence on phones, so I investigated:
- Mobile browsers only allow audio after a **real tap** (`pointerup`, `touchend` or `click`, not `pointerdown`). I proved this with an automated test and moved the audio unlock onto the right events.
- **iPhones mute Web Audio when the silent switch is on.** The site now asks for "playback" audio, or plays a tiny silent loop so iOS treats it as media.
- I added a festive **loading screen 🎄** that prepares fonts, images and the audio engine, then starts everything with one "🎁 Open the Christmas magic" tap. That tap guarantees the music plays.
- I verified the fix in headless Chrome with phone emulation and an audio-level meter: silent before the tap, playing after it.

### 🗓️ 4. A website with an end date
This was always a **seasonal pop-up**, so the whole lifecycle is built in:
- 🔔 A "Last post call!" sign in the hero, with a **live countdown**.
- 🧹 At closing time **Vercel Cron wipes every card and reply**, with a backup run and a backstop on the farewell page.
- 🚪 A proxy then **shuts the whole site**: every address shows a farewell sign and every API returns `410 Gone`.

When plans changed and I had to **close early** (17 December instead of 31 December 🙏), it took a few constant changes plus an apology on both signs, because the dates live in one place. I could test the closing safely on my machine with a `TEST_CLOSES_AT` switch and a throwaway database.

### 🖼️ 5. Save the card as a keepsake
The "Save the card" button draws the cover, message and gift into a PNG **in the browser** (`html-to-image`), so people keep their memories after the data is gone.

## 📸 Santa's Photobooth

The companion project is **[Santa's Photobooth](https://christmas-photobooth-2026.vercel.app)**: it lets two people who are miles apart take a festive photo strip *together*, live in the browser over **WebRTC**, with nothing to install and no account. Together the two sites make a small Christmas toolkit for staying close to the people you love. 💛

## 🚀 Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build && npm start
```

Requires **Node 22.5+** (for the built-in `node:sqlite`). With no database variables set, it uses local SQLite at `./data/christmas.db` (or set `DATABASE_PATH`), so it runs with zero setup.

To preview the "closed" farewell page with a throwaway database (the wipe is real):

```bash
DATABASE_PATH=/tmp/test.db TEST_CLOSES_AT=1 npm start
```

<details>
<summary>🗄️ <b>Storage and deploying to Vercel</b></summary>

The app uses the first database that's configured:

1. **Supabase (used in production).** Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor. Then set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env.local` and in Vercel's environment variables. Never give the secret key a `NEXT_PUBLIC_` prefix. `SUPABASE_SERVICE_ROLE_KEY` and `NEXT_PUBLIC_SUPABASE_URL` (the names Vercel's integration uses) also work.
2. **Upstash Redis**: `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
3. **Local SQLite**: the default. It is refused on Vercel, because files there don't last.

Optionally set `NEXT_PUBLIC_SITE_URL` for link previews. Rate limiting is in memory, so each Vercel instance counts on its own.

The closing time is `CLOSES_AT` in `src/lib/cards.ts`, and the wipe schedule is in `vercel.json`. `supabase/auto-wipe.sql` can schedule the same wipe inside Supabase.

</details>

<details>
<summary>🔌 <b>API</b></summary>

| Method | Path | Notes |
| --- | --- | --- |
| `POST` | `/api/cards` | `{ sealed, kind }`. Stores an encrypted card and returns `{ id, path, inboxPath }` |
| `POST` | `/api/cards/<id>/replies` | `{ sealed }`. Adds an encrypted reply |
| `GET` | `/api/cards/<id>/replies` | Lists encrypted replies. Needs the `x-inbox-key` header |
| `GET` | `/api/cron/wipe` | The end-of-season wipe. It does nothing before closing time |

Shared links: `/gift/<id>#<key>` (present first), `/card/<id>#<key>` (envelope) and `/inbox/<id>/<inbox key>#<key>` (the sender's private inbox).

</details>

<details>
<summary>🗺️ <b>Code map</b></summary>

```
src/app/                    page.tsx (home), card/[id], gift/[id], inbox/[id]/[key], closed, api/…
src/proxy.ts                shuts the site at closing time
src/components/home/        Loader, Nav, ChristmasHero, ChristmasInspiration, ChristmasQuotes, Footer
src/components/creator/     the 4-step card & gift maker, live preview, sharing, sent cards
src/components/recipient/   the unwrapping experience, card and gift stages, replies
src/components/card/        card covers, envelope, present, keepsake picture, templates
src/components/season/      the closing sign with countdown, the farewell sign, wipe backstop
src/lib/                    cards (model + validation), crypto, audio, music, ready, season, server/db
```

</details>

## 📬 Get in touch

I enjoy building delightful, polished products end to end, from the first sketch to a launched site with real users. If you'd like to talk about this project or a role, please get in touch through LinkedIn: **Karan Patel NZ**. 🤝

---

© 2026 **Karan Patel NZ**. All rights reserved. See [`LICENSE`](LICENSE). 🎅✨
