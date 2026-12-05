// Turns a screencast capture (frames + timestamps) into a constant-30fps, all-keyframe MP4
// (so the compositor can seek to any frame exactly), and writes the scene markers in video time.
// usage: node promo/build-footage.mjs <desktop|mobile>
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const dir = path.dirname(new URL(import.meta.url).pathname);
const mode = process.argv[2] || "desktop";
const rec = `${dir}/work/rec-${mode}`;
const frames = JSON.parse(readFileSync(`${rec}/frames.json`, "utf8"));
const marks = JSON.parse(readFileSync(`${rec}/marks.json`, "utf8"));
const t0 = frames[0].t;
const lines = [];
for (let i = 0; i < frames.length; i++) {
  const dur = i + 1 < frames.length ? frames[i + 1].t - frames[i].t : 0.5;
  lines.push(`file 'frames/${frames[i].f}'`, `duration ${dur.toFixed(4)}`);
}
lines.push(`file 'frames/${frames.at(-1).f}'`);
writeFileSync(`${rec}/concat.txt`, lines.join("\n"));
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", `${rec}/concat.txt`,
  "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-g", "1", "-movflags", "+faststart", `${dir}/work/footage-${mode}.mp4`], { stdio: "inherit" });
const m = Object.fromEntries(marks.map((k) => [k.name, +(k.t - t0).toFixed(3)]));
writeFileSync(`${dir}/work/marks-${mode}.json`, JSON.stringify(m, null, 1));
console.log(mode, "frames", frames.length, "length", (frames.at(-1).t - t0).toFixed(1) + "s", m);
