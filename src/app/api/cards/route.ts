import { SEALED_MAX, sharePath } from "@/lib/cards";
import { isSealed } from "@/lib/crypto";
import { ClosedError, createCard } from "@/lib/server/db";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";

/**
 * Save an encrypted card. The body is ciphertext made in the sender's browser:
 * the server can't read it, only check its shape and size. Returns the share
 * path and the sender's private inbox path (the browser adds the #key).
 */
export async function POST(req: Request) {
  if (!rateLimit(`card:${clientIp(req)}`, 30, 10 * 60_000)) {
    return Response.json({ error: "You've made a lot of cards! Please wait a few minutes and try again." }, { status: 429 });
  }
  const text = await req.text();
  if (text.length > SEALED_MAX.card + 400) return Response.json({ error: "That card is too big." }, { status: 413 });
  let body: { sealed?: unknown; kind?: unknown; website?: string };
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  // honeypot: real people never fill this hidden field
  if (body?.website) return Response.json({ error: "Invalid request." }, { status: 400 });
  if (!isSealed(body?.sealed, SEALED_MAX.card) || (body.kind !== "card" && body.kind !== "gift")) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  try {
    const { card, key } = await createCard(body.kind, body.sealed);
    return Response.json({ id: card.id, path: sharePath(card), inboxPath: `/inbox/${card.id}/${key}` }, { status: 201 });
  } catch (e) {
    if (e instanceof ClosedError) return Response.json({ error: "The Christmas post office has closed for the year. Thank you for every card! 🎄" }, { status: 410 });
    console.error("createCard failed", e);
    return Response.json({ error: "We couldn't save your card. Please try again." }, { status: 500 });
  }
}
