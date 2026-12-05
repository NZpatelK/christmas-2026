/**
 * End-to-end encryption for cards and replies (AES-256-GCM, Web Crypto).
 *
 * The sender's browser makes a random key for each card and encrypts the card
 * before uploading it. The key only travels in the link's #fragment, which
 * browsers never send to a server, so the database and the server only ever
 * hold unreadable ciphertext. Replies are encrypted with the same key by the
 * recipient's browser, so only someone holding the full link can read them.
 */

export type Sealed = { v: 1; iv: string; ct: string };

const b64u = {
  enc(bytes: Uint8Array) {
    let s = "";
    for (const b of bytes) s += String.fromCharCode(b);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },
  dec(str: string) {
    const s = atob(str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4));
    return Uint8Array.from(s, (c) => c.charCodeAt(0));
  },
};

/** A card key: 32 random bytes as 43 URL-safe characters. */
export const CARD_KEY_RE = /^[A-Za-z0-9_-]{43}$/;
export const newCardKey = () => b64u.enc(crypto.getRandomValues(new Uint8Array(32)));

const importKey = (key: string) => crypto.subtle.importKey("raw", b64u.dec(key), "AES-GCM", false, ["encrypt", "decrypt"]);

export async function seal(value: unknown, key: string): Promise<Sealed> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(JSON.stringify(value));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await importKey(key), data));
  return { v: 1, iv: b64u.enc(iv), ct: b64u.enc(ct) };
}

/** Throws if the key is wrong or the data was tampered with (GCM checks both). */
export async function unseal<T>(sealed: Sealed, key: string): Promise<T> {
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64u.dec(sealed.iv) }, await importKey(key), b64u.dec(sealed.ct));
  return JSON.parse(new TextDecoder().decode(pt)) as T;
}

/** Shape check for what the server accepts: it can't read it, only check it looks right and isn't huge. */
export function isSealed(x: unknown, maxCt: number): x is Sealed {
  const s = x as Sealed;
  return !!s && s.v === 1 && typeof s.iv === "string" && /^[A-Za-z0-9_-]{16}$/.test(s.iv) && typeof s.ct === "string" && /^[A-Za-z0-9_-]+$/.test(s.ct) && s.ct.length <= maxCt;
}

/** The key from the current page's #fragment (client only). */
export function keyFromHash(): string | null {
  const k = window.location.hash.replace(/^#/, "");
  return CARD_KEY_RE.test(k) ? k : null;
}
