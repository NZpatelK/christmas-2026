import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { CardRecord, ReplyRecord } from "@/lib/cards";
import { isClosed } from "@/lib/season";
import type { Sealed } from "@/lib/crypto";

/**
 * Persistent storage for cards and replies. The first one configured wins:
 *
 * 1. Supabase (Postgres): set SUPABASE_URL and SUPABASE_SECRET_KEY (or the
 *    legacy SUPABASE_SERVICE_ROLE_KEY). Made for Vercel. Create the tables
 *    with supabase/schema.sql first.
 * 2. Upstash Redis: UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.
 * 3. Otherwise a local SQLite file (Node's built-in `node:sqlite`), at
 *    DATABASE_PATH or ./data/christmas.db: for local development or a server
 *    with a disk. Serverless hosts have no lasting disk, so it's refused there.
 *
 * Only the server ever talks to the database; the secret key never reaches
 * the browser. Card and reply contents arrive already encrypted by the
 * browser (see lib/crypto.ts), so the database only holds ciphertext. The
 * sender's inbox key is never stored, only its SHA-256 hash.
 */

interface Store {
  insertCard(card: CardRecord, keyHash: string): Promise<void>;
  getCard(id: string): Promise<{ card: CardRecord; keyHash: string } | null>;
  insertReply(reply: ReplyRecord): Promise<void>;
  listReplies(cardId: string): Promise<ReplyRecord[]>;
  /** Deletes every card and reply. Only ever called once the site has closed. */
  wipe(): Promise<void>;
}

/* ───────────────────────── SQLite ───────────────────────── */

async function sqliteStore(): Promise<Store> {
  const { DatabaseSync } = await import("node:sqlite");
  const { mkdirSync } = await import("node:fs");
  const path = await import("node:path");
  const file = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "christmas.db");
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS cards (
      id TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      key_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS replies (
      id TEXT PRIMARY KEY,
      card_id TEXT NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
      data TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS replies_by_card ON replies (card_id, created_at);
  `);
  const ins = db.prepare("INSERT INTO cards (id, data, key_hash, created_at) VALUES (?, ?, ?, ?)");
  const get = db.prepare("SELECT data, key_hash FROM cards WHERE id = ?");
  const insR = db.prepare("INSERT INTO replies (id, card_id, data, created_at) VALUES (?, ?, ?, ?)");
  const list = db.prepare("SELECT data FROM replies WHERE card_id = ? ORDER BY created_at ASC LIMIT 500");
  return {
    async insertCard(card, keyHash) {
      ins.run(card.id, JSON.stringify(card), keyHash, card.createdAt);
    },
    async getCard(id) {
      const row = get.get(id) as { data: string; key_hash: string } | undefined;
      return row ? { card: JSON.parse(row.data) as CardRecord, keyHash: row.key_hash } : null;
    },
    async insertReply(r) {
      insR.run(r.id, r.cardId, JSON.stringify(r), r.createdAt);
    },
    async listReplies(cardId) {
      return (list.all(cardId) as { data: string }[]).map((row) => JSON.parse(row.data) as ReplyRecord);
    },
    async wipe() {
      db.exec("DELETE FROM replies; DELETE FROM cards; VACUUM;");
    },
  };
}

/* ───────────────────────── Supabase (Postgres) ───────────────────────── */

async function supabaseStore(url: string, key: string): Promise<Store> {
  const { createClient } = await import("@supabase/supabase-js");
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  const fail = (what: string, e: { message: string; code?: string }) => {
    // 42P01 = table missing; 42501 = row-level security refused (usually the anon key was used)
    const hint = e.code === "42P01" ? " (run supabase/schema.sql first)" : e.code === "42501" ? " (use the secret/service-role key, not the anon key)" : "";
    return new Error(`Supabase ${what} failed: ${e.message}${hint}`);
  };
  return {
    async insertCard(card, keyHash) {
      const { error } = await db.from("christmas_cards").insert({ id: card.id, data: card, key_hash: keyHash, created_at: new Date(card.createdAt).toISOString() });
      if (error) throw fail("saving a card", error);
    },
    async getCard(id) {
      const { data, error } = await db.from("christmas_cards").select("data, key_hash").eq("id", id).maybeSingle();
      if (error) throw fail("reading a card", error);
      return data ? { card: data.data as CardRecord, keyHash: data.key_hash as string } : null;
    },
    async insertReply(r) {
      const { error } = await db.from("christmas_replies").insert({ id: r.id, card_id: r.cardId, data: r, created_at: new Date(r.createdAt).toISOString() });
      if (error) throw fail("saving a reply", error);
    },
    async listReplies(cardId) {
      const { data, error } = await db.from("christmas_replies").select("data").eq("card_id", cardId).order("created_at", { ascending: true }).limit(500);
      if (error) throw fail("reading replies", error);
      return (data ?? []).map((row) => row.data as ReplyRecord);
    },
    async wipe() {
      // every id is non-empty, so these match every row; replies first, though cards would cascade
      const r = await db.from("christmas_replies").delete().neq("id", "");
      if (r.error) throw fail("wiping replies", r.error);
      const c = await db.from("christmas_cards").delete().neq("id", "");
      if (c.error) throw fail("wiping cards", c.error);
    },
  };
}

/* ───────────────────────── Upstash Redis (REST) ───────────────────────── */

function redisStore(url: string, token: string): Store {
  const cmd = async (...args: (string | number)[]) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(args),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Redis error ${res.status}`);
    return ((await res.json()) as { result: unknown }).result;
  };
  return {
    async insertCard(card, keyHash) {
      const ok = await cmd("SET", `card:${card.id}`, JSON.stringify({ card, keyHash }), "NX");
      if (ok !== "OK") throw new Error("Card id already exists");
    },
    async getCard(id) {
      const v = (await cmd("GET", `card:${id}`)) as string | null;
      return v ? (JSON.parse(v) as { card: CardRecord; keyHash: string }) : null;
    },
    async insertReply(r) {
      await cmd("RPUSH", `replies:${r.cardId}`, JSON.stringify(r));
      await cmd("LTRIM", `replies:${r.cardId}`, -500, -1);
    },
    async listReplies(cardId) {
      const v = ((await cmd("LRANGE", `replies:${cardId}`, 0, -1)) as string[] | null) ?? [];
      return v.map((s) => JSON.parse(s) as ReplyRecord);
    },
    async wipe() {
      for (const pattern of ["card:*", "replies:*"]) {
        let cursor = "0";
        do {
          const [next, keys] = (await cmd("SCAN", cursor, "MATCH", pattern, "COUNT", 500)) as [string, string[]];
          if (keys.length) await cmd("DEL", ...keys);
          cursor = next;
        } while (cursor !== "0");
      }
    },
  };
}

/* ───────────────────────── public API ───────────────────────── */

const g = globalThis as unknown as { __xmasStore?: Promise<Store> };
function store() {
  if (!g.__xmasStore) {
    const env = process.env;
    const sbUrl = env.SUPABASE_URL ?? env.NEXT_PUBLIC_SUPABASE_URL;
    const sbKey = env.SUPABASE_SECRET_KEY ?? env.SUPABASE_SERVICE_ROLE_KEY;
    if (sbUrl && sbKey) g.__xmasStore = supabaseStore(sbUrl, sbKey);
    else if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) g.__xmasStore = Promise.resolve(redisStore(env.UPSTASH_REDIS_REST_URL, env.UPSTASH_REDIS_REST_TOKEN));
    else if (env.VERCEL || env.NETLIFY || env.AWS_LAMBDA_FUNCTION_NAME)
      g.__xmasStore = Promise.reject(new Error("No database configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY in your hosting environment variables."));
    else g.__xmasStore = sqliteStore();
    // don't cache a failed connection forever
    g.__xmasStore.catch(() => (g.__xmasStore = undefined));
  }
  return g.__xmasStore;
}

const B62 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
export function randomId(len: number): string {
  const bytes = randomBytes(len * 2);
  let out = "";
  for (let i = 0; out.length < len && i < bytes.length; i++) if (bytes[i] < 248) out += B62[bytes[i] % 62];
  return out.length === len ? out : randomId(len);
}
const hash = (key: string) => createHash("sha256").update(key).digest("hex");

/** The site has closed for the season: nothing new is saved and nothing old is served. */
export class ClosedError extends Error {}

/**
 * Once the site has closed, deletes every card and reply. Safe to call any
 * number of times; before closing time it does nothing. Called by the
 * scheduled job (api/cron/wipe) and, as a backstop, by the first request
 * that arrives after closing.
 */
export async function wipeIfClosed(): Promise<boolean> {
  if (!isClosed()) return false;
  await (await store()).wipe();
  return true;
}
const g2 = globalThis as unknown as { __xmasWiped?: Promise<unknown> };
function closedBackstop() {
  g2.__xmasWiped ??= wipeIfClosed().catch((e) => {
    g2.__xmasWiped = undefined;
    console.error("Christmas wipe failed", e);
  });
  return g2.__xmasWiped;
}

export async function createCard(kind: CardRecord["kind"], sealed: Sealed) {
  if (isClosed()) {
    await closedBackstop();
    throw new ClosedError("closed");
  }
  const s = await store();
  const card: CardRecord = { id: randomId(10), createdAt: Date.now(), kind, sealed };
  const key = randomId(32);
  await s.insertCard(card, hash(key));
  return { card, key };
}

/** The encrypted card. The server can't read it; the browser decrypts it with the key from the link. */
export async function getCard(id: string) {
  if (isClosed()) {
    await closedBackstop();
    return null;
  }
  const found = await (await store()).getCard(id);
  return found && found.card.sealed ? found.card : null;
}

/** The card and its replies (all still encrypted), only when the inbox key matches. */
export async function getInbox(id: string, key: string) {
  if (isClosed()) {
    await closedBackstop();
    return null;
  }
  const s = await store();
  const found = await s.getCard(id);
  if (!found || !found.card.sealed) return null;
  const a = Buffer.from(found.keyHash, "hex");
  const b = Buffer.from(hash(key), "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return { card: found.card, replies: await s.listReplies(id) };
}

export async function addReply(cardId: string, sealed: Sealed) {
  if (isClosed()) {
    await closedBackstop();
    throw new ClosedError("closed");
  }
  const s = await store();
  if (!(await s.getCard(cardId))) return null;
  const reply: ReplyRecord = { id: randomId(12), cardId, createdAt: Date.now(), sealed };
  await s.insertReply(reply);
  return reply;
}
