import { CLOSES_AT } from "@/lib/cards";
import { wipeIfClosed } from "@/lib/server/db";

/**
 * The end-of-season wipe. Vercel Cron calls this at closing time (see
 * vercel.json), and the "closed" sign pings it too as a backstop. It deletes
 * every card and reply, but only once the site has closed; before then it
 * does nothing, so it needs no secret: calling it can only ever do what the
 * site has promised to do anyway.
 */
export async function GET() {
  try {
    const wiped = await wipeIfClosed();
    return Response.json(wiped ? { wiped: true, at: new Date().toISOString() } : { wiped: false, closesAt: new Date(CLOSES_AT).toISOString() }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("Christmas wipe failed", e);
    return Response.json({ error: "The wipe failed; it will be tried again." }, { status: 500 });
  }
}
