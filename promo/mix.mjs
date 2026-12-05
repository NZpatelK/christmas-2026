// Mixes the voiceover lines (placed on the timeline) over the music, ducking the music under the voice,
// and normalises to -14 LUFS (the usual target for social video). Output: work/mix.wav
import { execFileSync } from "node:child_process";
import path from "node:path";
const dir = path.dirname(new URL(import.meta.url).pathname);
// line → start time (s); must match VO in compose.html
const VO = [["hook", 0.35], ["intro", 4.3], ["design", 10.25], ["gift", 15.2], ["share", 23.25], ["open", 27.2], ["save", 34.25], ["hurry", 38.25], ["cta", 44.5]];
const inputs = ["-i", `${dir}/work/music.wav`];
VO.forEach(([k]) => inputs.push("-i", `${dir}/work/vo/${k}.wav`));
const delays = VO.map(([, t], i) => `[${i + 1}:a]adelay=${Math.round(t * 1000)}:all=1,pan=stereo|c0=c0|c1=c0[d${i}]`).join(";");
const filter = [
  delays,
  `${VO.map((_, i) => `[d${i}]`).join("")}amix=inputs=${VO.length}:normalize=0,apad=whole_dur=50,volume=1.0[vo]`,
  `[vo]asplit=2[vo1][vo2]`,
  `[0:a]volume=2.1[mus]`,
  `[mus][vo1]sidechaincompress=threshold=0.04:ratio=7:attack=25:release=420:makeup=1[duck]`,
  `[duck][vo2]amix=inputs=2:normalize=0,atrim=0:50,afade=t=out:st=49.2:d=0.8,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=48000[out]`,
].join(";");
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...inputs, "-filter_complex", filter, "-map", "[out]", "-ac", "2", "-ar", "48000", `${dir}/work/mix.wav`], { stdio: "inherit" });
console.log("wrote work/mix.wav");
