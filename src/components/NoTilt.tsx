"use client";

import { useEffect } from "react";
import { onScrollTick } from "@/lib/scrollfx";

/** Turns the page's scroll-velocity tilt off for as long as it is mounted.
 * SiteChrome resets the vote to 1 every frame and applies the lowest vote,
 * so voting 0 on every tick keeps the whole page flat. */
export default function NoTilt() {
  useEffect(() => {
    const off = onScrollTick(() => {
      window.__skewDamp = 0;
    });
    return () => {
      off();
      window.__skewDamp = 1;
    };
  }, []);
  return null;
}
