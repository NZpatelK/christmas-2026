"use client";

/**
 * Fully synthesised sound engine (Web Audio API) — zero audio files to load.
 *  - music:   songs from lib/music.ts (an original lullaby + public-domain carols), scheduled ahead
 *  - ambient: wind (modulated filtered noise) + distant wind chimes
 *  - sfx:     sparkles, chimes, whooshes, sleigh bells, pops, fireworks
 * Sound is ON by default, but browsers only allow audio after the visitor's
 * first tap or key press, so it starts then. Turning it off is remembered.
 */

import { TRACKS, type Track } from "./music";
import type { MusicId } from "./cards";

type Sfx =
  | "sparkle"
  | "chime"
  | "whoosh"
  | "bells"
  | "pop"
  | "boom"
  | "shake"
  | "musicbox"
  | "click"
  | "magic";

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const PENTA = [0, 2, 4, 7, 9];

const ARP = [0, 1, 2, 3, 2, 1, 2, 3];
const PREF_KEY = "noel:sound";

/**
 * Phone browsers only let sound start from a finished tap (touch-up or click),
 * not from the finger landing, so we listen for those.
 */
const UNLOCK_EVENTS = ["pointerup", "touchend", "click", "keydown"] as const;

const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/** One second of silence as a tiny WAV, for the iPhone silent-switch workaround. */
function silentWav() {
  const n = 8000;
  const b = new Uint8Array(44 + n);
  const v = new DataView(b.buffer);
  const str = (o: number, s: string) => [...s].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + n, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, 8000, true);
  v.setUint32(28, 8000, true);
  v.setUint16(32, 1, true);
  v.setUint16(34, 8, true);
  str(36, "data");
  v.setUint32(40, n, true);
  b.fill(128, 44); // 8-bit silence
  return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
}

/** Melody events keyed by eighth-note step, worked out once per track. */
const compile = (t: Track) => {
  const events = new Map<number, [number, number]>();
  let step = 0;
  for (const [note, len] of t.melody) {
    if (note !== null) events.set(step, [note + t.lift, len]);
    step += len;
  }
  return { ...t, events, length: step };
};
type Compiled = ReturnType<typeof compile>;

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private ambientBus!: GainNode;
  private sfxBus!: GainNode;
  private reverb!: ConvolverNode;
  private noise!: AudioBuffer;

  private musicOn = false;
  private ambientOn = false;
  private sfxOn = false;

  private schedTimer: number | null = null;
  private nextNoteTime = 0;
  private step = 0;
  private windNodes: AudioNode[] = [];
  private chimeTimer: number | null = null;
  private listeners = new Set<() => void>();
  private trackKey: MusicId = "lullaby";
  private track: Compiled | null = compile(TRACKS.lullaby);
  private booted = false;
  private silent: HTMLAudioElement | null = null;

  get state() {
    return { music: this.musicOn, ambient: this.ambientOn, sfx: this.sfxOn };
  }

  /** Stable primitive snapshot for useSyncExternalStore. */
  get key() {
    return `${+this.musicOn}${+this.ambientOn}${+this.sfxOn}:${this.trackKey}`;
  }

  get trackId() {
    return this.trackKey;
  }

  /**
   * Sound defaults to on. Called once per page: unless the visitor switched
   * sound off before, show it as on and start playing on the first tap/key
   * (browsers block audio until then).
   */
  boot() {
    if (this.booted || typeof window === "undefined") return;
    this.booted = true;
    let pref: string | null = null;
    try {
      pref = localStorage.getItem(PREF_KEY);
    } catch {
      /* storage blocked */
    }
    if (pref === "off") return;
    this.musicOn = true;
    this.sfxOn = true;
    this.notify();
    // keep trying on each tap until the browser actually lets sound play
    const stop = () => UNLOCK_EVENTS.forEach((e) => window.removeEventListener(e, start, true));
    const start = () => {
      if (!this.musicOn && !this.sfxOn) return stop();
      this.unlock();
      if (this.musicOn) this.setMusic(true);
      if (this.sfxOn) this.setSfx(true);
      if (this.ctx?.state === "running") stop();
    };
    UNLOCK_EVENTS.forEach((e) => window.addEventListener(e, start, true));
    // pause while the tab is hidden, carry on when it's back
    document.addEventListener("visibilitychange", () => {
      if (!this.ctx) return;
      if (document.hidden) {
        void this.ctx.suspend();
        this.silent?.pause();
      } else if (this.musicOn || this.sfxOn) {
        void this.ctx.resume();
        void this.silent?.play().catch(() => {});
      }
    });
  }

  /**
   * Get the music ready while the page loads, so the first tap plays straight
   * away: the sound engine is built now and only waits for that tap to start.
   */
  prepare() {
    if (typeof window === "undefined") return;
    this.playAsMedia();
    this.ensure();
  }

  /**
   * Start sound. Call this from inside a tap or key press: that's the only time
   * phone browsers allow it.
   */
  unlock() {
    if (typeof window === "undefined") return;
    this.playAsMedia();
    if (this.silent) void this.silent.play().catch(() => {});
    this.ensure();
  }

  /** True once the browser is actually playing sound. */
  get running() {
    return this.ctx?.state === "running";
  }

  /**
   * iPhones play web audio like a ringtone, so the ring/silent switch mutes it.
   * Asking to play as media (like a video) keeps it audible: newer Safari has
   * an audio-session setting for that; older ones need a silent <audio> loop.
   */
  private playAsMedia() {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) {
      try {
        nav.audioSession.type = "playback";
      } catch {
        /* not allowed here */
      }
      return;
    }
    if (this.silent || !isIOS()) return;
    const el = document.createElement("audio");
    el.loop = true;
    el.preload = "auto";
    el.setAttribute("playsinline", "");
    el.src = silentWav();
    this.silent = el;
  }

  /** The visitor's own on/off switch: applies now and is remembered. */
  setEnabled(on: boolean) {
    try {
      localStorage.setItem(PREF_KEY, on ? "on" : "off");
    } catch {
      /* storage blocked */
    }
    if (on) this.unlock();
    else this.silent?.pause();
    this.setMusic(on && this.trackKey !== "none");
    this.setSfx(on);
    if (!on) this.musicOn = false;
    this.notify();
  }

  get enabled() {
    return this.sfxOn;
  }

  /** Switch songs. The new one starts from the top. */
  setTrack(id: MusicId) {
    if (id === this.trackKey) return;
    this.trackKey = id;
    this.track = id === "none" ? null : compile(TRACKS[id]);
    this.step = 0;
    // choosing a song while sound is on should be heard straight away
    if (this.sfxOn && id !== "none" && !this.musicOn && this.ctx) this.setMusic(true);
    if (this.ctx) {
      const now = this.ctx.currentTime;
      this.nextNoteTime = now + 0.15;
      if (this.musicBus) {
        this.musicBus.gain.cancelScheduledValues(now);
        this.musicBus.gain.setValueAtTime(0, now);
        this.musicBus.gain.setTargetAtTime(this.musicOn ? 0.9 : 0, now + 0.12, 0.3);
      }
    }
    this.notify();
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }
  private notify() {
    this.listeners.forEach((f) => f());
  }

  private ensure() {
    if (this.ctx) {
      // "suspended" before a tap, or "interrupted" on iPhones after a call or alarm
      if (this.ctx.state !== "running" && this.ctx.state !== "closed") void this.ctx.resume();
      return this.ctx;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    this.master.connect(comp).connect(ctx.destination);

    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this.impulse(3.2, 2.4);
    const wet = ctx.createGain();
    wet.gain.value = 0.42;
    this.reverb.connect(wet).connect(this.master);

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0;
    this.ambientBus = ctx.createGain();
    this.ambientBus.gain.value = 0;
    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 0.7;
    for (const b of [this.musicBus, this.ambientBus, this.sfxBus]) {
      b.connect(this.master);
      b.connect(this.reverb);
    }

    const len = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }

  private impulse(seconds: number, decay: number) {
    const ctx = this.ctx!;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const ch = buf.getChannelData(c);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  /* ───────────────────────── instruments ───────────────────────── */

  private bell(midi: number, when: number, vol: number, out: AudioNode, decay = 1.8) {
    const ctx = this.ctx!;
    const f = mtof(midi);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(vol, when + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, when + decay);
    g.connect(out);
    const partials: [number, number][] = [
      [1, 1],
      [2, 0.35],
      [3.01, 0.12],
      [4.2, 0.08],
    ];
    for (const [ratio, amp] of partials) {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f * ratio;
      og.gain.value = amp;
      o.connect(og).connect(g);
      o.start(when);
      o.stop(when + decay + 0.05);
    }
  }

  private pad(chord: number[], when: number, dur: number) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    lp.Q.value = 0.4;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(0.05, when + dur * 0.35);
    g.gain.linearRampToValueAtTime(0.0001, when + dur + 0.8);
    lp.connect(g).connect(this.musicBus);
    chord.slice(0, 3).forEach((m, i) => {
      for (const det of [-6, 6]) {
        const o = ctx.createOscillator();
        o.type = i === 0 ? "triangle" : "sawtooth";
        o.frequency.value = mtof(m - 12);
        o.detune.value = det;
        o.connect(lp);
        o.start(when);
        o.stop(when + dur + 1);
      }
    });
  }

  private schedule = () => {
    const ctx = this.ctx!;
    const tr = this.track;
    if (!tr) {
      this.nextNoteTime = ctx.currentTime + 0.1;
      return;
    }
    const beat = 60 / tr.bpm / 2; // one eighth note
    while (this.nextNoteTime < ctx.currentTime + 0.25) {
      const s = this.step % tr.length;
      const pos = s % tr.bar;
      const chord = tr.chords[Math.floor(s / tr.bar) % tr.chords.length];
      const t = this.nextNoteTime;
      if (pos === 0) this.pad(chord, t, beat * tr.bar);
      if (tr.arp) this.bell(chord[ARP[pos % ARP.length]] + 12, t, 0.045, this.musicBus, 1.3);
      if (tr.bass && pos % (tr.bar === 6 ? 6 : 4) === 0) this.bass(chord[0] - 24, t, beat * 3);
      if (tr.sleigh && pos % 2 === 0) this.jingle(t, pos === 0 ? 1 : 0.55);
      const ev = tr.events.get(s);
      if (ev) this.bell(ev[0], t + 0.01, tr.vol, this.musicBus, Math.min(2.4, 0.6 + ev[1] * beat * 1.4));
      this.nextNoteTime += beat;
      this.step++;
    }
  };

  private bass(midi: number, when: number, dur: number) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = mtof(midi);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(0.16, when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g).connect(this.musicBus);
    o.start(when);
    o.stop(when + dur + 0.05);
  }

  /** A soft shake of sleigh bells. */
  private jingle(when: number, vol: number) {
    const ctx = this.ctx!;
    for (let i = 0; i < 4; i++) {
      const w = when + i * 0.018;
      const o = ctx.createOscillator();
      o.type = "square";
      o.frequency.value = 4200 + Math.random() * 1800;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 3200;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, w);
      g.gain.exponentialRampToValueAtTime(0.012 * vol, w + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, w + 0.1);
      o.connect(hp).connect(g).connect(this.musicBus);
      o.start(w);
      o.stop(w + 0.12);
    }
  }

  private startWind() {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 520;
    bp.Q.value = 0.9;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 320;
    lfo.connect(lfoGain).connect(bp.frequency);
    const g = ctx.createGain();
    g.gain.value = 0.22;
    const lfo2 = ctx.createOscillator();
    lfo2.frequency.value = 0.11;
    const lfo2g = ctx.createGain();
    lfo2g.gain.value = 0.1;
    lfo2.connect(lfo2g).connect(g.gain);
    src.connect(bp).connect(g).connect(this.ambientBus);
    src.start();
    lfo.start();
    lfo2.start();
    this.windNodes = [src, lfo, lfo2];
    const chime = () => {
      if (!this.ambientOn || !this.ctx) return;
      const n = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const m = 86 + PENTA[Math.floor(Math.random() * 5)] + (Math.random() > 0.6 ? 12 : 0);
        this.bell(m, this.ctx.currentTime + i * 0.18 + Math.random() * 0.1, 0.025, this.ambientBus, 2.5);
      }
      this.chimeTimer = window.setTimeout(chime, 3500 + Math.random() * 6000);
    };
    this.chimeTimer = window.setTimeout(chime, 2000);
  }

  private stopWind() {
    this.windNodes.forEach((n) => {
      try {
        (n as AudioScheduledSourceNode).stop();
      } catch {
        /* already stopped */
      }
    });
    this.windNodes = [];
    if (this.chimeTimer) clearTimeout(this.chimeTimer);
  }

  /* ───────────────────────── public api ───────────────────────── */

  setMusic(on: boolean) {
    const ctx = this.ensure();
    this.musicOn = on;
    this.musicBus.gain.cancelScheduledValues(ctx.currentTime);
    this.musicBus.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.6);
    if (on && this.schedTimer === null) {
      this.nextNoteTime = ctx.currentTime + 0.1;
      this.schedTimer = window.setInterval(this.schedule, 60);
    } else if (!on && this.schedTimer !== null) {
      const id = this.schedTimer;
      this.schedTimer = null;
      window.setTimeout(() => clearInterval(id), 1500);
    }
    this.notify();
  }

  setAmbient(on: boolean) {
    const ctx = this.ensure();
    this.ambientOn = on;
    this.ambientBus.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.8);
    if (on && this.windNodes.length === 0) this.startWind();
    if (!on) window.setTimeout(() => !this.ambientOn && this.stopWind(), 2500);
    this.notify();
  }

  setSfx(on: boolean) {
    this.ensure();
    this.sfxOn = on;
    this.notify();
  }

  setAll(on: boolean) {
    this.setMusic(on);
    this.setAmbient(on);
    this.setSfx(on);
  }

  play(name: Sfx, opts: { note?: number; vol?: number } = {}) {
    if (!this.sfxOn || !this.ctx) return;
    const ctx = this.ctx;
    // sounds are played from taps/clicks, which is when browsers let audio resume
    if (ctx.state !== "running") void ctx.resume();
    const t = ctx.currentTime + 0.005;
    const vol = opts.vol ?? 1;
    const out = this.sfxBus;

    switch (name) {
      case "sparkle": {
        for (let i = 0; i < 5; i++) {
          const m = 88 + PENTA[Math.floor(Math.random() * 5)] + (i > 2 ? 12 : 0);
          this.bell(m, t + i * 0.045, 0.06 * vol, out, 0.6);
        }
        break;
      }
      case "chime":
        this.bell(opts.note ?? 81, t, 0.18 * vol, out, 2.4);
        break;
      case "magic": {
        [74, 78, 81, 86, 90, 93].forEach((m, i) => this.bell(m, t + i * 0.07, 0.1 * vol, out, 1.6));
        break;
      }
      case "musicbox": {
        const tune = [81, 78, 76, 78, 81, 86, 83, 81, 78, 76, 74];
        tune.forEach((m, i) => this.bell(m, t + i * 0.28, 0.14 * vol, out, 1.8));
        break;
      }
      case "whoosh": {
        const src = ctx.createBufferSource();
        src.buffer = this.noise;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.Q.value = 1.2;
        bp.frequency.setValueAtTime(260, t);
        bp.frequency.exponentialRampToValueAtTime(2600, t + 0.6);
        bp.frequency.exponentialRampToValueAtTime(220, t + 1.5);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.5 * vol, t + 0.5);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
        src.connect(bp).connect(g).connect(out);
        src.start(t);
        src.stop(t + 1.7);
        break;
      }
      case "bells": {
        for (let i = 0; i < 26; i++) {
          const when = t + i * 0.075 + Math.random() * 0.03;
          const o = ctx.createOscillator();
          o.type = "square";
          o.frequency.value = 3800 + Math.random() * 2200;
          const hp = ctx.createBiquadFilter();
          hp.type = "highpass";
          hp.frequency.value = 3000;
          const g = ctx.createGain();
          const amp = (0.025 + Math.random() * 0.02) * vol * (1 - i / 30);
          g.gain.setValueAtTime(0.0001, when);
          g.gain.exponentialRampToValueAtTime(amp, when + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, when + 0.12);
          o.connect(hp).connect(g).connect(out);
          o.start(when);
          o.stop(when + 0.14);
        }
        break;
      }
      case "pop": {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.setValueAtTime(720, t);
        o.frequency.exponentialRampToValueAtTime(140, t + 0.12);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.3 * vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + 0.2);
        break;
      }
      case "click": {
        const o = ctx.createOscillator();
        o.type = "triangle";
        o.frequency.value = 1800;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.08 * vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + 0.06);
        break;
      }
      case "shake": {
        const src = ctx.createBufferSource();
        src.buffer = this.noise;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = 5000;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        for (let i = 0; i < 6; i++) {
          g.gain.exponentialRampToValueAtTime(0.12 * vol, t + i * 0.09 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.08);
        }
        src.connect(hp).connect(g).connect(out);
        src.start(t);
        src.stop(t + 0.6);
        break;
      }
      case "boom": {
        const src = ctx.createBufferSource();
        src.buffer = this.noise;
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(900, t);
        lp.frequency.exponentialRampToValueAtTime(80, t + 1.2);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.55 * vol, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
        src.connect(lp).connect(g).connect(out);
        src.start(t);
        src.stop(t + 1.5);
        // crackle
        for (let i = 0; i < 10; i++) {
          this.bell(96 + Math.floor(Math.random() * 10), t + 0.3 + Math.random() * 0.8, 0.012 * vol, out, 0.15);
        }
        break;
      }
    }
  }
}

export const audio = new AudioEngine();
