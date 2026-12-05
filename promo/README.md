# Christmas · promo video

A 50-second advert for the site, in three formats, built from **real screen recordings of the website**.

## Deliverables (`promo/out/`)

| File | Use |
| --- | --- |
| `christmas-ad-vertical-9x16.mp4` | 1080×1920: Instagram Reels, TikTok, YouTube Shorts (phone footage in a phone frame) |
| `christmas-ad-square-1x1.mp4` | 1080×1080: Instagram and Facebook feeds |
| `christmas-ad-landscape-16x9.mp4` | 1920×1080: YouTube, the website, presentations |
| `christmas-ad-subtitles.srt` | Subtitles to upload separately (captions are also burned into every video) |
| `christmas-ad-voiceover.wav` | The voiceover on its own, timed to the video |
| `christmas-ad-music.wav` | The music on its own |

All videos are H.264 at 30 fps with AAC audio, normalised to -14 LUFS (the usual loudness target for social platforms).

## The script

| Time | Voiceover | On screen |
| --- | --- | --- |
| 0–4 s | "This Christmas, don't just send a message… send a moment." | Hook: *Don't just send a message. Send a moment.* |
| 4–10 s | "Say hello to Christmas: a magical little website that's only here for the festive season." | The homepage and "The spirit of Christmas" |
| 10–15 s | "Pick one of ten hand-drawn card designs, and write something from the heart." | ① Pick a design · ② Write from the heart |
| 15–23 s | "Then add a gift. A cuddly penguin, a teddy, or a mystery box, wrapped in your favourite paper, with a carol to match." | ③ Add a gift · Choose the wrapping · Pick a carol |
| 23–27 s | "Create your link and share it in seconds. No sign-up needed." | ④ Share your link |
| 27–34 s | "They'll unwrap their present, watch your card open, and can even send a reply straight back to your private inbox." | The present opening, the card opening, the reply, the inbox |
| 34–38 s | "Save your card as a picture, to treasure forever." | The real downloaded keepsake picture |
| 38–44 s | "But don't wait. The site closes after Christmas, and every card disappears on the thirty-first of December." | A 31 December calendar: *Every card disappears on 31 December* |
| 44–50 s | "Make someone's Christmas. Send yours today!" | End card: logo, **Create your card**, the web address, *No sign-up · Only until 31 December 2026* |

Every feature shown is real and was recorded on the actual site: the 10 designs, the message, the emoji decorations, cuddly gifts, wrapping paper, carols, the share link, the gift and card opening, replies, the private inbox, "Save the card", and the 31 December closing date.

## Sound

- **Voiceover:** Apple's natural Siri voice (English, Australian), rendered on this Mac, then cleaned up with EQ and compression.
  For a human voice, record the script above and replace `work/vo/<line>.wav`. Line start times are in `mix.mjs`; keep each line about the same length.
- **Music:** an original arrangement of "Jingle Bells" (James Lord Pierpont, 1857, public domain). It is synthesised note by note in `music.html` with no samples or recordings, so it's free to use in paid adverts and won't trigger copyright matches. It's in time with the edit at 120 BPM:
  - an intro, then a lift into the demo at 4 s;
  - a ticking-clock breakdown for "don't wait" at 38 s;
  - a finale at 44 s.

  The music ducks automatically under the voice.

## Changing the web address and re-rendering

The address shown in the videos comes from `promo/site.json`:

```json
{ "url": "your-site.vercel.app" }
```

Put the real address there, then re-render. Each format takes about 2 minutes. You need Google Chrome and ffmpeg.

```bash
node promo/render.mjs v && node promo/render.mjs s && node promo/render.mjs h
```

## How it's made

1. `record.mjs`: drives the real site in headless Chrome (start it with `npm run build && npx next start -p 3027`) and records it.
   - It runs at 1440×810 (desktop) and 390×844 (phone).
   - The cursor and click ripples are drawn in the recording browser only; the site isn't changed.
2. `build-footage.mjs`: turns the capture into smooth 30 fps footage plus scene markers.
3. `clips.json`: the edit. It sets which seconds of footage play when, and the zooms.
4. `music.html` → `render-music.mjs`: the music. `tts.swift`: the voiceover. `mix.mjs`: the final mix.
5. `compose.html`: the animated advert. It uses the site's own fonts, colours, fairy lights and gold buttons, and every frame is calculated from the time.
6. `render.mjs`: renders each frame and encodes the MP4. `extras.mjs`: writes the subtitles and separate audio tracks.

`promo/work/` holds the recordings and intermediate files (about 2.7 GB). It's git-ignored.
