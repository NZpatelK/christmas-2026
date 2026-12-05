// Renders the advert frame by frame from compose.html.
// usage:
//   node promo/render.mjs <v|s|h> [--url your-site.com] [--stills 2,5.5,12]   (stills → work/stills/<fmt>-<t>.jpg)
//   node promo/render.mjs <v|s|h> [--url your-site.com]                       (video → out/…)
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { launch } from "./cdp.mjs";
import { serve } from "./server.mjs";

const dir = path.dirname(new URL(import.meta.url).pathname);
const args = process.argv.slice(2);
const fmt = args[0] || "h";
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const SITE = JSON.parse(readFileSync(`${dir}/site.json`, "utf8"));
const url = opt("--url", SITE.url);
const stills = opt("--stills", null);
const FPS = 30;
const SIZES = { v: [1080, 1920], s: [1080, 1080], h: [1920, 1080] };
const NAMES = { v: "vertical-9x16", s: "square-1x1", h: "landscape-16x9" };
const [W, H] = SIZES[fmt];
const port = 8765 + "vsh".indexOf(fmt);
const srv = await serve(port);
const b = await launch({ port: 9380 + "vsh".indexOf(fmt), width: W, height: H, profile: `${dir}/work/chrome-render-${fmt}` });
await b.go(`http://127.0.0.1:${port}/compose.html?f=${fmt}&url=${encodeURIComponent(url)}`);
const clips = JSON.parse(readFileSync(`${dir}/clips.json`, "utf8"));
await b.ev(`setClips(${JSON.stringify(fmt === "v" ? clips.mobile : clips.desktop)})`);
await b.ev(`setKeepsake("work/keepsake.png", "christmas-card-for-Grandma.png")`);
await b.ev(`ready.then(() => true)`);
await b.ev(`new Promise(r => { const i = document.getElementById("keepimg"); i.complete ? r() : i.onload = r; })`);
const DUR = await b.ev(`INFO.DUR`);

const shot = async () => Buffer.from((await b.send("Page.captureScreenshot", { format: "jpeg", quality: 94, optimizeForSpeed: true })).result.data, "base64");

if (stills) {
  mkdirSync(`${dir}/work/stills`, { recursive: true });
  for (const t of stills.split(",").map(Number)) {
    await b.ev(`seek(${t})`);
    writeFileSync(`${dir}/work/stills/${fmt}-${t}.jpg`, await shot());
  }
  console.log("stills done", b.logs.filter((l) => !l.startsWith("log")).join("\n"));
} else {
  mkdirSync(`${dir}/out`, { recursive: true });
  const mix = `${dir}/work/mix.wav`;
  if (!existsSync(mix)) throw new Error("run node promo/mix.mjs first");
  const out = `${dir}/out/christmas-ad-${NAMES[fmt]}.mp4`;
  const ff = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-i", mix,
    "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p", "-profile:v", "high", "-r", String(FPS),
    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], { stdio: ["pipe", "inherit", "inherit"] });
  const N = Math.round(DUR * FPS);
  const t0 = Date.now();
  for (let f = 0; f < N; f++) {
    await b.ev(`seek(${(f / FPS).toFixed(4)})`);
    const buf = await shot();
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (f % 150 === 0) console.log(`${fmt} ${f}/${N} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  console.log("wrote", out, b.logs.filter((l) => l.startsWith("EXC")).join("\n"));
}
b.close(); srv.close(); process.exit(0);
