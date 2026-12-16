import type { Sealed } from "./crypto";

/**
 * The card & gift data model. Cards are validated in the browser, then
 * encrypted there (lib/crypto.ts) before upload, and validated again after
 * decrypting, so nothing malformed is ever shown. The server only sees ciphertext.
 */

export const TEMPLATE_IDS = ["elegant", "wonderland", "tree", "minimal", "cute", "santa", "reindeer", "funny", "romantic", "family"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const EMOJI_GIFTS = ["🎁", "❤️", "🧸", "🌹", "⭐", "🎄", "❄️", "🍫", "🦌"] as const;
export const ILLUSTRATED_GIFTS = ["teddy", "penguin", "bunny", "stocking", "gingerbread", "snowman"] as const;
export type IllustratedGift = (typeof ILLUSTRATED_GIFTS)[number];
/** A gift item is an emoji, one of the illustrated friends, or a mystery picked when it's opened. */
export type GiftItem = (typeof EMOJI_GIFTS)[number] | IllustratedGift | "mystery";
export const GIFT_ITEMS: readonly GiftItem[] = [...EMOJI_GIFTS, ...ILLUSTRATED_GIFTS, "mystery"];

export const EFFECTS = ["confetti", "hearts", "sparkles", "snow"] as const;
export type Effect = (typeof EFFECTS)[number];

/** Wrapping paper for the present. "classic" matches the card design. */
export const BOX_IDS = ["classic", "ruby", "evergreen", "snowy", "candy", "golden", "midnight", "blush", "kraft"] as const;
export type BoxId = (typeof BOX_IDS)[number];

/** The song that plays when the surprise is opened. Carols are public-domain melodies, arranged here. */
export const MUSIC_IDS = ["lullaby", "jingle", "silent", "deck", "wish", "none"] as const;
export type MusicId = (typeof MUSIC_IDS)[number];

export const DECORATIONS = ["🎄", "⭐", "❄️", "🎁", "❤️", "✨", "🦌", "⛄", "🔔", "🕯️", "🍪", "🥂", "🧦", "🎅", "🌟", "💫"] as const;
export const REPLY_EMOJIS = ["❤️", "🥹", "😂", "🎄", "✨", "🥂", "🤗", "😘", "🎁", "⭐"] as const;

export const LIMITS = { name: 40, title: 40, message: 500, secret: 160, emojis: 6, replyEmojis: 5, replyMessage: 500 } as const;

export type Gift = { item: GiftItem; effect: Effect; shake: boolean; secret: string; box: BoxId };

export type CardInput = {
  template: TemplateId;
  to: string;
  from: string;
  title: string;
  message: string;
  emojis: string[];
  gift: Gift | null;
  music: MusicId;
};

/** What the server stores: only ciphertext, plus whether the link opens as a card or a gift. */
export type CardRecord = { id: string; createdAt: number; kind: "card" | "gift"; sealed: Sealed };

export type ReplyInput = { name: string; message: string; emojis: string[] };
export type ReplyRecord = { id: string; cardId: string; createdAt: number; sealed: Sealed };

export type Errors<T> = Partial<Record<keyof T | "gift.secret", string>>;
type Result<T> = { ok: true; value: T } | { ok: false; errors: Errors<T> };

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").replace(/[^\S\n]+/g, " ").trim().slice(0, max) : "");
const pickList = <T extends string>(v: unknown, allowed: readonly T[], max: number) =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is T => allowed.includes(x as T)))].slice(0, max) : [];

export function validateCard(raw: unknown): Result<CardInput> {
  const r = (raw ?? {}) as Record<string, unknown>;
  const errors: Errors<CardInput> = {};
  const template = TEMPLATE_IDS.includes(r.template as TemplateId) ? (r.template as TemplateId) : null;
  const to = str(r.to, LIMITS.name);
  const from = str(r.from, LIMITS.name);
  const title = str(r.title, LIMITS.title);
  const message = str(r.message, LIMITS.message);
  if (!template) errors.template = "Pick a card design.";
  if (!to) errors.to = "Who is this card for?";
  if (!from) errors.from = "Add your name so they know it's from you.";
  if (message.length < 2) errors.message = "Write a little message (or press “Inspire me”).";

  let gift: Gift | null = null;
  const g = r.gift as Record<string, unknown> | null | undefined;
  if (g && typeof g === "object") {
    if (!GIFT_ITEMS.includes(g.item as GiftItem)) errors.gift = "Pick a gift, or choose “No gift”.";
    else
      gift = {
        item: g.item as GiftItem,
        effect: EFFECTS.includes(g.effect as Effect) ? (g.effect as Effect) : "confetti",
        shake: g.shake === true,
        secret: str(g.secret, LIMITS.secret),
        box: BOX_IDS.includes(g.box as BoxId) ? (g.box as BoxId) : "classic",
      };
  }
  if (Object.keys(errors).length || !template) return { ok: false, errors };
  const music = MUSIC_IDS.includes(r.music as MusicId) ? (r.music as MusicId) : "lullaby";
  return { ok: true, value: { template, to, from, title, message, emojis: pickList(r.emojis, DECORATIONS, LIMITS.emojis), gift, music } };
}

export function validateReply(raw: unknown): Result<ReplyInput> {
  const r = (raw ?? {}) as Record<string, unknown>;
  const errors: Errors<ReplyInput> = {};
  const name = str(r.name, LIMITS.name);
  const message = str(r.message, LIMITS.replyMessage);
  if (!name) errors.name = "Add your name.";
  if (message.length < 2) errors.message = "Write a short reply.";
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { name, message, emojis: pickList(r.emojis, REPLY_EMOJIS, LIMITS.replyEmojis) } };
}

/** Cards saved before wrapping and music existed get the defaults. */
export function withDefaults<T extends CardInput>(c: T): T {
  return {
    ...c,
    music: MUSIC_IDS.includes(c.music) ? c.music : "lullaby",
    gift: c.gift ? { ...c.gift, box: BOX_IDS.includes(c.gift.box) ? c.gift.box : "classic" } : null,
  };
}

/** Shared links: cards with a gift open as a gift first. */
export const sharePath = (c: Pick<CardRecord, "id" | "kind">) => `/${c.kind}/${c.id}`;

/** Size caps for the encrypted payloads the server accepts. */
export const SEALED_MAX = { card: 9000, reply: 2400 } as const;

/**
 * This site only lives for Christmas 2026. At this moment every card and
 * reply stops being served, no new cards can be made, and the data is wiped.
 */
export const CLOSES_AT = Date.UTC(2026, 11, 17, 11, 0, 0); // moved early: midnight at the end of 17 December 2026 in New Zealand (NZDT, UTC+13)
export const CLOSING_DAY = "17 December 2026";
export const CLOSING_TIME = "midnight tonight, 17 December 2026 (NZ time)";
/** Since the early closing was announced (17 December 2026, NZ time) the homepage shows a closing-down announcement with a live countdown. */
export const COUNTDOWN_FROM = Date.UTC(2026, 11, 16, 11, 0, 0);

/** Ids are random base62 strings. */
export const ID_RE = /^[A-Za-z0-9]{10}$/;
export const KEY_RE = /^[A-Za-z0-9]{32}$/;
