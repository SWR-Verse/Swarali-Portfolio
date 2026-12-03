"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/* Records one page view per page shown — the site's own analytics, stored in
   its own database (see /api/track). The referrer is only sent with the
   first page of a visit, because after that every "referrer" is this site. */
let last = "";
let first = true;

export default function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname === last || pathname.startsWith("/inbox")) return;
    last = pathname;
    const body = JSON.stringify({ p: pathname, r: first ? document.referrer : "" });
    first = false;
    try {
      if (!navigator.sendBeacon?.("/api/track", body)) {
        fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
      }
    } catch {}
  }, [pathname]);

  return null;
}
