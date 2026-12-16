import { NextResponse, type NextRequest } from "next/server";
import { isClosed } from "@/lib/season";

const CLOSED_MESSAGE = "Santa's Post Office has closed for the year. Thank you for every card! 🎅";

/**
 * Once Santa's Post Office has closed (midnight, 17 December 2026, NZ time)
 * the whole site is shut: every page, whatever its address, shows only the
 * farewell sign, and every API refuses with 410 Gone. The one exception is
 * the end-of-season wipe, which must keep working. Before closing time,
 * /closed just leads home.
 */
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (!isClosed()) return path === "/closed" ? NextResponse.redirect(new URL("/", request.url)) : NextResponse.next();
  if (path === "/api/cron/wipe") return NextResponse.next();
  if (path.startsWith("/api/")) return NextResponse.json({ error: CLOSED_MESSAGE }, { status: 410, headers: { "Cache-Control": "no-store" } });
  if (path === "/closed") return NextResponse.next();
  const res = NextResponse.rewrite(new URL("/closed", request.url));
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = {
  // everything except the site's own scripts, styles, fonts and images (the farewell page needs those)
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:png|jpe?g|gif|svg|webp|avif|ico|woff2?|ttf|css|js|map|mp3|ogg|wav|txt|xml|webmanifest)$).*)"],
};
