// Renders promo/music.html to promo/work/music.wav
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { launch } from "./cdp.mjs";
const dir = path.dirname(new URL(import.meta.url).pathname);
mkdirSync(`${dir}/work`, { recursive: true });
const b = await launch({ port: 9371, profile: `${dir}/work/chrome-music` });
await b.go(`file://${dir}/music.html`);
const wav = await b.ev(`render(50)`);
writeFileSync(`${dir}/work/music.wav`, Buffer.from(wav, "base64"));
console.log(b.logs.join("\n") || "ok");
b.close(); process.exit(0);
