// Writes the subtitle file and the separate voiceover / music tracks into promo/out.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
const dir = path.dirname(new URL(import.meta.url).pathname);
mkdirSync(`${dir}/out`, { recursive: true });
// same phrase timing as compose.html
const html = readFileSync(`${dir}/compose.html`, "utf8");
const VO = eval(html.match(/const VO = (\[[\s\S]*?\n\]);/)[1]);
const phrases = [];
for (const [st, du, parts] of VO) {
  const w = parts.map((p) => p.length + (/[,.…:!]$/.test(p) ? 6 : 0)), sum = w.reduce((a, b) => a + b, 0);
  let t = st;
  parts.forEach((p, i) => { const d = (du * w[i]) / sum; phrases.push([t, t + d + (i === parts.length - 1 ? 0.35 : 0), p]); t += d; });
}
const ts = (s) => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
writeFileSync(`${dir}/out/christmas-ad-subtitles.srt`, phrases.map(([a, b, p], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${p}\n`).join("\n"));
// stems
const VOS = [["hook", 0.35], ["intro", 4.3], ["design", 10.25], ["gift", 15.2], ["share", 23.25], ["open", 27.2], ["save", 34.25], ["hurry", 38.25], ["cta", 44.5]];
const ins = VOS.flatMap(([k]) => ["-i", `${dir}/work/vo/${k}.wav`]);
const f = VOS.map(([, t], i) => `[${i}:a]adelay=${Math.round(t * 1000)}:all=1[d${i}]`).join(";") + ";" + VOS.map((_, i) => `[d${i}]`).join("") + `amix=inputs=${VOS.length}:normalize=0,apad=whole_dur=50,atrim=0:50,loudnorm=I=-16:TP=-1.5[o]`;
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...ins, "-filter_complex", f, "-map", "[o]", "-ar", "48000", `${dir}/out/christmas-ad-voiceover.wav`]);
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", `${dir}/work/music.wav`, "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "48000", `${dir}/out/christmas-ad-music.wav`]);
console.log(phrases.length, "subtitles; stems written");
