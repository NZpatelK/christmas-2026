"use client";

import { useEffect } from "react";

/** Makes sure the season's data is gone, in case the scheduled wipe didn't run. */
export default function WipeBackstop() {
  useEffect(() => {
    fetch("/api/cron/wipe", { cache: "no-store" }).catch(() => {});
  }, []);
  return null;
}
