import { CLOSES_AT } from "@/lib/cards";

/**
 * When the site closes, on the server. TEST_CLOSES_AT (a timestamp in ms) can
 * move it for local testing; it is ignored on the live (production) site.
 */
export function closesAt() {
  const test = Number(process.env.TEST_CLOSES_AT);
  return test && process.env.VERCEL_ENV !== "production" ? test : CLOSES_AT;
}

export const isClosed = () => Date.now() >= closesAt();
