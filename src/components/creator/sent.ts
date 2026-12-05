"use client";

import { useSyncExternalStore } from "react";

/**
 * The cards you've sent from this browser, so you can find their private
 * inbox links again. The cards themselves live on the server; this is just
 * your own list of bookmarks.
 */
export type SentCard = { id: string; to: string; path: string; inboxPath: string; createdAt: number };

const KEY = "noel:sent";
const listeners = new Set<() => void>();
let raw: string | null = null;
let cache: SentCard[] = [];
const EMPTY: SentCard[] = [];

function read(): SentCard[] {
  let next: string | null = null;
  try {
    next = localStorage.getItem(KEY);
  } catch {
    return cache;
  }
  if (next !== raw) {
    raw = next;
    try {
      const parsed = JSON.parse(next ?? "[]");
      cache = Array.isArray(parsed) ? parsed.filter((c) => c && typeof c.id === "string" && typeof c.inboxPath === "string") : [];
    } catch {
      cache = [];
    }
  }
  return cache;
}

function write(list: SentCard[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    /* storage full or blocked: the share screen still shows the links */
  }
  listeners.forEach((l) => l());
}

export const addSent = (c: Omit<SentCard, "createdAt">) => write([{ ...c, createdAt: Date.now() }, ...read().filter((x) => x.id !== c.id)]);
export const removeSent = (id: string) => write(read().filter((x) => x.id !== id));

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export const useSentCards = () => useSyncExternalStore(subscribe, read, () => EMPTY);

/** The secret part of an inbox path: /inbox/<id>/<key>. */
export const inboxKey = (inboxPath: string) => inboxPath.split("/")[3] ?? "";
