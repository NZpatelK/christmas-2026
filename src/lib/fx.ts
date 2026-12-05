"use client";

/**
 * Global particle FX layer.
 * One fixed full-screen canvas shared by every effect on the page (ornament
 * bursts, Santa's trail, cursor sparkles, gift explosions…). A pooled particle
 * system runs its requestAnimationFrame loop only while particles are alive.
 */

export type Shape = "dot" | "star" | "confetti" | "gift" | "flake";

type P = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  shape: Shape;
  rot: number;
  vr: number;
  gravity: number;
  drag: number;
  alive: boolean;
  /** pull towards a point (implosions) */
  tx?: number;
  ty?: number;
};

export type BurstOpts = {
  count?: number;
  colors?: string[];
  speed?: [number, number];
  size?: [number, number];
  life?: [number, number];
  gravity?: number;
  drag?: number;
  shape?: Shape | Shape[];
  /** angle range in radians — defaults to full circle */
  angle?: [number, number];
  /** spawn radius */
  radius?: number;
};

export const PALETTE = {
  gold: "#f3c96b",
  champagne: "#efdcb0",
  snow: "#f5f7ff",
  ice: "#9fd3ff",
  emerald: "#3fbf8f",
  rose: "#ff7a93",
  ember: "#ffb35c",
};
const DEFAULT_COLORS = [PALETTE.gold, PALETTE.champagne, PALETTE.snow, PALETTE.ice];

const MAX = 1800;
const r = (a: number, b: number) => a + Math.random() * (b - a);

class FX {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private pool: P[] = [];
  private active = 0;
  private raf = 0;
  private last = 0;
  private dpr = 1;
  private sprites = new Map<string, HTMLCanvasElement>();
  reduced = false;

  attach(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.resize();
    window.addEventListener("resize", this.resize);
    for (let i = 0; i < MAX; i++)
      this.pool.push({
        x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, size: 1, color: "#fff", shape: "dot",
        rot: 0, vr: 0, gravity: 0, drag: 0.98, alive: false,
      });
    return () => {
      window.removeEventListener("resize", this.resize);
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.canvas = null;
      this.ctx = null;
      this.pool = [];
      this.active = 0;
    };
  }

  private resize = () => {
    if (!this.canvas) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    this.canvas.width = Math.floor(window.innerWidth * this.dpr);
    this.canvas.height = Math.floor(window.innerHeight * this.dpr);
  };

  private sprite(color: string) {
    let s = this.sprites.get(color);
    if (s) return s;
    s = document.createElement("canvas");
    s.width = s.height = 64;
    const c = s.getContext("2d")!;
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.18, color);
    g.addColorStop(0.45, color + "55");
    g.addColorStop(1, color + "00");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    this.sprites.set(color, s);
    return s;
  }

  private spawn(init: Partial<P> & { x: number; y: number }) {
    if (!this.ctx) return;
    const p = this.pool.find((q) => !q.alive);
    if (!p) return;
    Object.assign(p, {
      vx: 0, vy: 0, life: 0, max: 1, size: 3, color: PALETTE.gold, shape: "dot" as Shape,
      rot: 0, vr: 0, gravity: 0, drag: 0.97, tx: undefined, ty: undefined,
    }, init, { alive: true });
    this.active++;
    if (!this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  burst(x: number, y: number, o: BurstOpts = {}) {
    const count = Math.round((o.count ?? 40) * (this.reduced ? 0.35 : 1));
    const colors = o.colors ?? DEFAULT_COLORS;
    const shapes = Array.isArray(o.shape) ? o.shape : [o.shape ?? "dot"];
    const [a0, a1] = o.angle ?? [0, Math.PI * 2];
    for (let i = 0; i < count; i++) {
      const a = r(a0, a1);
      const sp = r(...(o.speed ?? [80, 420]));
      const rad = o.radius ? r(0, o.radius) : 0;
      this.spawn({
        x: x + Math.cos(a) * rad,
        y: y + Math.sin(a) * rad,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        max: r(...(o.life ?? [0.7, 1.6])),
        size: r(...(o.size ?? [2, 6])),
        color: colors[(Math.random() * colors.length) | 0],
        shape: shapes[(Math.random() * shapes.length) | 0],
        rot: r(0, Math.PI * 2),
        vr: r(-8, 8),
        gravity: o.gravity ?? 140,
        drag: o.drag ?? 0.965,
      });
    }
  }

  /** Particles that get sucked into (x, y) — used by the vortex gift. */
  implode(x: number, y: number, radius = 260, count = 90, colors = DEFAULT_COLORS) {
    for (let i = 0; i < count; i++) {
      const a = r(0, Math.PI * 2);
      const d = r(radius * 0.4, radius);
      this.spawn({
        x: x + Math.cos(a) * d,
        y: y + Math.sin(a) * d,
        vx: Math.cos(a + Math.PI / 2) * 160,
        vy: Math.sin(a + Math.PI / 2) * 160,
        max: r(0.9, 1.5),
        size: r(1.5, 4),
        color: colors[(Math.random() * colors.length) | 0],
        shape: "dot",
        drag: 0.94,
        tx: x,
        ty: y,
      });
    }
  }

  /** A single soft trailing particle (Santa, cursor, shooting stars). */
  trail(x: number, y: number, o: { color?: string; size?: number; life?: number; vx?: number; vy?: number; shape?: Shape } = {}) {
    if (this.reduced) return;
    this.spawn({
      x: x + r(-3, 3),
      y: y + r(-3, 3),
      vx: (o.vx ?? 0) + r(-20, 20),
      vy: (o.vy ?? 0) + r(-10, 25),
      max: o.life ?? r(0.6, 1.3),
      size: o.size ?? r(2, 5),
      color: o.color ?? (Math.random() > 0.5 ? PALETTE.gold : PALETTE.champagne),
      shape: o.shape ?? (Math.random() > 0.75 ? "star" : "dot"),
      rot: r(0, 6),
      vr: r(-3, 3),
      gravity: 18,
      drag: 0.97,
    });
  }

  private tick = (now: number) => {
    const ctx = this.ctx;
    const cv = this.canvas;
    if (!ctx || !cv) return;
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalCompositeOperation = "lighter";

    let alive = 0;
    const damp = Math.pow(1, dt);
    for (const p of this.pool) {
      if (!p.alive) continue;
      p.life += dt;
      if (p.life >= p.max) {
        p.alive = false;
        continue;
      }
      alive++;
      if (p.tx !== undefined && p.ty !== undefined) {
        p.vx += (p.tx - p.x) * 9 * dt;
        p.vy += (p.ty - p.y) * 9 * dt;
      }
      const drag = Math.pow(p.drag, dt * 60) * damp;
      p.vx *= drag;
      p.vy = p.vy * drag + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const t = p.life / p.max;
      const alpha = t < 0.1 ? t * 10 : 1 - (t - 0.1) / 0.9;
      ctx.globalAlpha = Math.max(0, alpha);
      const s = p.size * (p.shape === "dot" ? 1 - t * 0.5 : 1);

      switch (p.shape) {
        case "dot": {
          const spr = this.sprite(p.color);
          ctx.drawImage(spr, p.x - s * 3, p.y - s * 3, s * 6, s * 6);
          break;
        }
        case "star": {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          const L = s * 2.4;
          const w = s * 0.45;
          ctx.moveTo(0, -L);
          ctx.quadraticCurveTo(w, -w, L, 0);
          ctx.quadraticCurveTo(w, w, 0, L);
          ctx.quadraticCurveTo(-w, w, -L, 0);
          ctx.quadraticCurveTo(-w, -w, 0, -L);
          ctx.fill();
          ctx.restore();
          break;
        }
        case "confetti": {
          ctx.save();
          ctx.globalCompositeOperation = "source-over";
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.rot * 2));
          ctx.fillStyle = p.color;
          ctx.fillRect(-s, -s * 0.5, s * 2, s);
          ctx.restore();
          break;
        }
        case "gift": {
          ctx.save();
          ctx.globalCompositeOperation = "source-over";
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot * 0.3);
          ctx.fillStyle = p.color;
          ctx.fillRect(-s, -s, s * 2, s * 2);
          ctx.fillStyle = "#f3c96b";
          ctx.fillRect(-s * 0.2, -s, s * 0.4, s * 2);
          ctx.fillRect(-s, -s * 0.2, s * 2, s * 0.4);
          ctx.restore();
          break;
        }
        case "flake": {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(0.8, s * 0.25);
          ctx.beginPath();
          for (let k = 0; k < 3; k++) {
            const a = (k * Math.PI) / 3;
            ctx.moveTo(Math.cos(a) * s * 1.6, Math.sin(a) * s * 1.6);
            ctx.lineTo(-Math.cos(a) * s * 1.6, -Math.sin(a) * s * 1.6);
          }
          ctx.stroke();
          ctx.restore();
          break;
        }
      }
    }
    this.active = alive;
    ctx.globalAlpha = 1;
    if (alive > 0) this.raf = requestAnimationFrame(this.tick);
    else {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      this.raf = 0;
    }
  };
}

export const fx = new FX();

/** Centre of an element in viewport coordinates. */
export function centerOf(el: Element) {
  const b = el.getBoundingClientRect();
  return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
}
