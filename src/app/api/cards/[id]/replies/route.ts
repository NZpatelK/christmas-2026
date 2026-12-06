import { ID_RE, KEY_RE, SEALED_MAX } from "@/lib/cards";
import { isSealed } from "@/lib/crypto";
import { addReply, ClosedError, getInbox } from "@/lib/server/db";
import { clientIp, rateLimit } from "@/lib/server/rate-limit";

/** A recipient replies to a card. No account needed. The reply is encrypted in their browser with the card's key. */
export async function POST(req: Request, ctx: RouteContext<"/api/cards/[id]/replies">) {
  const { id } = await ctx.params;
  if (!ID_RE.test(id)) return Response.json({ error: "Card not found." }, { status: 404 });
  if (!rateLimit(`reply:${clientIp(req)}:${id}`, 8, 10 * 60_000)) {
    return Response.json({ error: "That's a lot of replies! Please wait a few minutes." }, { status: 429 });
  }
  const text = await req.text();
  if (text.length > SEALED_MAX.reply + 300) return Response.json({ error: "That reply is too long." }, { status: 413 });
  let body: { sealed?: unknown; website?: string };
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (body?.website) return Response.json({ error: "Invalid request." }, { status: 400 });
  if (!isSealed(body?.sealed, SEALED_MAX.reply)) return Response.json({ error: "Invalid request." }, { status: 400 });
  try {
    const reply = await addReply(id, body.sealed);
    if (!reply) return Response.json({ error: "Card not found." }, { status: 404 });
    return Response.json({ ok: true }, { status: 201 });
  } catch (e) {
    if (e instanceof ClosedError) return Response.json({ error: "Santa's Post Office has closed for the year. Thank you for every card! 🎅" }, { status: 410 });
    console.error("addReply failed", e);
    return Response.json({ error: "We couldn't send your reply. Please try again." }, { status: 500 });
  }
}

/** The sender reads replies (still encrypted) with their private inbox key, sent as a header, never in a URL. */
export async function GET(req: Request, ctx: RouteContext<"/api/cards/[id]/replies">) {
  const { id } = await ctx.params;
  const key = req.headers.get("x-inbox-key") ?? "";
  if (!ID_RE.test(id) || !KEY_RE.test(key)) return Response.json({ error: "Not found." }, { status: 404 });
  const inbox = await getInbox(id, key);
  if (!inbox) return Response.json({ error: "Not found." }, { status: 404 });
  return Response.json({ replies: inbox.replies }, { headers: { "Cache-Control": "no-store" } });
}
