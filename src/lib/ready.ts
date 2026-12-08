"use client";

/**
 * "The site is open": the loading screen calls markSiteReady() once the visitor
 * taps to come in, and the hero waits for it before playing its entrance.
 */
let ready = false;
const waiting = new Set<() => void>();

export function onSiteReady(cb: () => void) {
  if (ready) {
    cb();
    return () => {};
  }
  waiting.add(cb);
  return () => {
    waiting.delete(cb);
  };
}

export function markSiteReady() {
  if (ready) return;
  ready = true;
  waiting.forEach((cb) => cb());
  waiting.clear();
}
