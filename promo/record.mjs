// Screen-records the real website in headless Chrome (CDP screencast).
// usage: node promo/record.mjs <desktop|mobile> [outDir] [baseUrl]   (default outDir: promo/work/rec-<mode>)
// Writes <outDir>/frames/*.jpg, <outDir>/frames.json (timestamps), <outDir>/marks.json (scene markers)
// and the keepsake PNGs the site downloads into <outDir>/dl.
// The cursor and click ripples are drawn by a script injected into the recording browser only;
// the website itself is not changed.
import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const mode = process.argv[2] || "desktop";
const out = path.resolve(process.argv[3] || path.join(path.dirname(new URL(import.meta.url).pathname), "work", `rec-${mode}`));
const BASE = process.argv[4] || "http://localhost:3027";
const M = mode === "mobile";
const VW = M ? 390 : 1440, VH = M ? 844 : 810, DSF = M ? 2 : 4 / 3;
const PORT = M ? 9361 : 9362;

rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/frames`, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--window-size=${VW},${VH}`, `--user-data-dir=${out}/profile`,
  "--no-first-run", "--hide-scrollbars", "--force-color-profile=srgb", "--autoplay-policy=no-user-gesture-required", "about:blank",
], { stdio: "ignore" });
let targets;
for (let i = 0; i < 60; i++) { try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (targets.length) break; } catch {} await sleep(250); }
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
const marksNow = () => globalThis.__m?.at(-1)?.name ?? "start";
let id = 0; const pending = new Map(); const frames = []; const logs = [];
let n = 0;
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); }
  if (d.method === "Page.screencastFrame") {
    const f = `${String(n++).padStart(5, "0")}.jpg`;
    writeFileSync(`${out}/frames/${f}`, Buffer.from(d.params.data, "base64"));
    frames.push({ f, t: d.params.metadata.timestamp });
    ws.send(JSON.stringify({ id: ++id, method: "Page.screencastFrameAck", params: { sessionId: d.params.sessionId } }));
  }
  if (d.method === "Runtime.consoleAPICalled" && String(d.params.args?.[0]?.value).startsWith("VIS")) { logs.push(d.params.args.map((a) => a.value).join(" ") + " @" + marksNow()); send("Page.bringToFront"); }
  if (d.method === "Runtime.exceptionThrown") logs.push("EXC " + JSON.stringify(d.params.exceptionDetails).slice(0, 300));
};
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) logs.push("EVAL " + expr.slice(0, 80) + " " + JSON.stringify(r.result.exceptionDetails).slice(0, 200)); return r.result?.result?.value; };

const CURSOR = `(() => {
  const touch = ${M};
  const mk = () => {
    let c = document.getElementById("__cur");
    if (c && c.isConnected) return c;
    c = document.createElement("div"); c.id = "__cur";
    c.innerHTML = touch
      ? '<div style="width:34px;height:34px;border-radius:50%;background:rgba(255,255,255,.35);border:2px solid rgba(255,255,255,.9);box-shadow:0 2px 10px rgba(0,0,0,.35)"></div>'
      : '<svg width="30" height="30" viewBox="0 0 28 28"><path d="M5 3 L5 22 L10 17.5 L13.5 25 L17 23.5 L13.5 16 L20 16 Z" fill="white" stroke="#0b2e24" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    Object.assign(c.style, { position: "fixed", left: 0, top: 0, zIndex: 2147483647, pointerEvents: "none", transform: "translate(-200px,-200px)", filter: "drop-shadow(0 3px 5px rgba(0,0,0,.45))", transition: "opacity .25s" });
    document.documentElement.appendChild(c);
    return c;
  };
  const place = (x, y) => { const c = mk(); c.style.transform = touch ? "translate(" + (x - 17) + "px," + (y - 17) + "px)" : "translate(" + (x - 5) + "px," + (y - 3) + "px)"; };
  addEventListener("mousemove", (e) => place(e.clientX, e.clientY), true);
  addEventListener("mousedown", (e) => {
    place(e.clientX, e.clientY);
    const r = document.createElement("div");
    Object.assign(r.style, { position: "fixed", left: e.clientX - 26 + "px", top: e.clientY - 26 + "px", width: "52px", height: "52px", borderRadius: "50%", border: "3px solid #f3c96b", background: "rgba(243,201,107,.28)", zIndex: 2147483646, pointerEvents: "none", transition: "transform .55s cubic-bezier(.2,.8,.2,1), opacity .55s ease-out", transform: "scale(.3)", opacity: "1" });
    document.documentElement.appendChild(r);
    requestAnimationFrame(() => requestAnimationFrame(() => { r.style.transform = "scale(1.5)"; r.style.opacity = "0"; }));
    setTimeout(() => r.remove(), 700);
  }, true);
})();`;

await send("Page.enable"); await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: VW, height: VH, deviceScaleFactor: DSF, mobile: M });
if (M) await send("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" });
await send("Page.addScriptToEvaluateOnNewDocument", { source: CURSOR });
// keep the tab "visible" and focused, or Chrome pauses animation frames
await send("Emulation.setFocusEmulationEnabled", { enabled: true });
await send("Page.bringToFront");
await send("Page.addScriptToEvaluateOnNewDocument", { source: `document.addEventListener("visibilitychange", () => console.log("VIS", document.visibilityState));` });
mkdirSync(`${out}/dl`, { recursive: true });
await send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: `${out}/dl` });

let cur = { x: VW * 0.6, y: VH * 0.7 };
const marks = [];
globalThis.__m = marks;
let t0 = 0;
const now = () => Date.now() / 1000;
const mark = (name) => { marks.push({ name, t: now() }); console.log("mark", name); };
const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
async function moveTo(x, y, ms = 650) {
  const from = { ...cur }, steps = Math.max(6, Math.round(ms / 16));
  for (let i = 1; i <= steps; i++) {
    const p = ease(i / steps);
    // a gentle arc, like a real hand
    const arc = Math.sin(Math.PI * (i / steps)) * Math.min(40, Math.hypot(x - from.x, y - from.y) * 0.12);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: from.x + (x - from.x) * p, y: from.y + (y - from.y) * p - arc });
    await sleep(16);
  }
  cur = { x, y };
}
async function center(sel, text, block = "center") {
  return ev(`(async()=>{const els=[...document.querySelectorAll(${JSON.stringify(sel)})].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed');
    const e=${text ? `els.find(e=>e.textContent.includes(${JSON.stringify(text)}))` : "els[0]"}; if(!e) return null;
    const r0=e.getBoundingClientRect(); if(r0.top<70||r0.bottom>innerHeight-40) { await window.__smooth(e, ${JSON.stringify(block)}); }
    const r=e.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2];})()`);
}
async function click(sel, text, { block = "center", ms = 650, wait = 0 } = {}) {
  let c = null;
  for (let i = 0; i < 40 && !c; i++) { c = await center(sel, text, block); if (!c) await sleep(400); }
  if (!c) { logs.push(`MISSING ${sel} ${text ?? ""}`); console.log("MISSING", sel, text); return false; }
  await moveTo(c[0], c[1], ms);
  await sleep(140);
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: c[0], y: c[1], button: "left", clickCount: 1 });
  await sleep(70);
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: c[0], y: c[1], button: "left", clickCount: 1 });
  await sleep(wait);
  return true;
}
async function typeText(text, cps = 22) {
  for (const ch of [...text]) { await send("Input.insertText", { text: ch }); await sleep(1000 / cps + (ch === " " ? 25 : 0)); }
}
const SMOOTH = `window.__smooth = (target, block = "center", dur) => new Promise((res) => {
  const y0 = scrollY; let y1;
  if (typeof target === "number") y1 = target; else { const r = target.getBoundingClientRect(); y1 = y0 + r.top - (block === "start" ? 70 : (innerHeight - Math.min(r.height, innerHeight - 120)) / 2); }
  y1 = Math.max(0, Math.min(y1, document.documentElement.scrollHeight - innerHeight));
  const d = dur ?? Math.min(1600, 500 + Math.abs(y1 - y0) * 0.6); const s = performance.now();
  const f = () => { const p = Math.min(1, (performance.now() - s) / d); const e = p < .5 ? 4*p*p*p : 1 - Math.pow(-2*p+2,3)/2; scrollTo(0, y0 + (y1 - y0) * e); p < 1 ? setTimeout(f, 16) : res(); };
  f();
});`;
await send("Page.addScriptToEvaluateOnNewDocument", { source: SMOOTH });
const go = async (url, wait) => { await send("Page.navigate", { url }); await sleep(wait); };
const scrollTo = (expr, dur) => ev(`window.__smooth(${expr}, "start", ${dur})`);

// ── warm up (fonts, code) before recording, then start fresh ──
await go(BASE + "/", 3000);
await ev(`localStorage.clear()`);
await go("about:blank", 300);

await send("Page.startScreencast", { format: "jpeg", quality: 90, everyNthFrame: 1, maxWidth: Math.round(VW * DSF), maxHeight: Math.round(VH * DSF) });
t0 = now();

// 1 — homepage hero
mark("home");
await go(BASE + "/", 4200);
await moveTo(VW * (M ? 0.55 : 0.62), VH * 0.55, 900);
await click('button[aria-label="Jingle the bauble"]', null, { ms: 700, wait: 700 });
await click('button[aria-label="Jingle the bauble"]', null, { ms: 500, wait: 900 });
// 2 — the inspiration section
mark("inspiration");
await scrollTo(`document.getElementById("inspiration")`, 1800);
await sleep(1600);
await ev(`window.__smooth(scrollY + innerHeight * 0.9, "start", 1800)`);
await sleep(1500);

// 3 — the creator: design
mark("create");
await scrollTo(`document.getElementById("create")`, 1800);
await sleep(1600);
await scrollTo(`document.querySelector("[data-create-body]")`, 900);
await sleep(400);
mark("design");
await click("label", "Santa", { wait: 700 });
await click("label", "Reindeer", { wait: 900 });
await click("button", "Next", { wait: 900 });
// message
mark("message");
await click("#card-to", null, { wait: 200 }); await typeText("Grandma");
await click("#card-from", null, { wait: 200 }); await typeText("Leo");
await click("#card-message", null, { wait: 200 }) || (await click("textarea", null, { wait: 200 }));
await typeText("Merry Christmas, Grandma! Thank you for the cocoa, the cuddles and the best stories. Love you lots!", 28);
await sleep(500);
await click("button[aria-label='Decoration 🎄']", null, { wait: 250 });
await click("button[aria-label='Decoration ⭐']", null, { wait: 250 });
await click("button[aria-label='Decoration ❤️']", null, { wait: 700 });
await click("button", "Next", { wait: 900 });

// 4 — gift, wrapping paper, music
mark("gift");
await click("button", "Cuddly friend", { wait: 700 });
await click("button[aria-label='Penguin pal']", null, { wait: 900 });
await click("button", "Candy cane", { wait: 800 });
await click("button", "Golden", { wait: 900 });
await click("button", "Floating hearts", { wait: 700 });
await click("button", "Jingle Bells", { wait: 1200 });

// 5 — send & share
mark("send");
await click("button", "Preview & send", { wait: 1100 });
mark("link");
await click("button", "Create my link", { wait: 2600 });
await moveTo(cur.x + (M ? -60 : 140), cur.y + 40, 900);
await sleep(1600);
const sent = JSON.parse((await ev(`localStorage.getItem('noel:sent')`)) || "[]")[0];
if (!sent) { console.log("NO CARD CREATED", logs); }

// 6 — the recipient opens it
mark("recipient");
await go(BASE + sent.path, 4200);
await click("button", "Open Your Gift", { wait: 6500, ms: 800 });
mark("card");
await click("button", "Read your card", { wait: 2500 });
await click("button", "Open Your Card", { wait: 3800 });
await click("button", "Open the card", { wait: 5200 });
// 7 — reply
mark("reply");
await click("button", "Send a Reply", { wait: 1200 });
await click("[role=dialog] textarea", null, { wait: 200 });
await typeText("Oh Leo, this made my whole Christmas! Love you to the North Pole and back ❤️", 26);
await click("[role=dialog] button[aria-pressed]", "🥹", { wait: 300 });
await click("button", "Send to Leo", { wait: 2600 });
await click("button", "Back to my card", { wait: 1200 });
// 8 — save the keepsake
mark("save");
await click("[data-keepsake]", null, { wait: 3500 });

// 9 — the sender's inbox
mark("inbox");
await go(BASE + sent.inboxPath, 4500);
await moveTo(VW * 0.5, VH * 0.6, 900);
await ev(`window.__smooth(scrollY + innerHeight * 0.45, "start", 1600)`);
await sleep(2200);
mark("end");

await send("Page.stopScreencast");
await sleep(500);
writeFileSync(`${out}/frames.json`, JSON.stringify(frames));
writeFileSync(`${out}/marks.json`, JSON.stringify(marks.map((m) => ({ name: m.name, t: m.t }))));
writeFileSync(`${out}/meta.json`, JSON.stringify({ mode, VW, VH, DSF, sent, logs }));
console.log("frames", frames.length, "secs", (frames.at(-1).t - frames[0].t).toFixed(1), "fps", (frames.length / (frames.at(-1).t - frames[0].t)).toFixed(1));
console.log(logs.join("\n"));
ws.close(); chrome.kill();
process.exit(0);
