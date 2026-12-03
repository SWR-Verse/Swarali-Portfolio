import { createHash } from "node:crypto";
import { userAgent } from "next/server";
import { cookies } from "next/headers";
import { hasDb, ready, sql, secret, clientIp } from "@/lib/db";
import { ADMIN_COOKIE, tokenValid } from "@/lib/auth";

/* POST /api/track — one row per page view, sent by <Analytics /> with
   navigator.sendBeacon. No cookies are set on visitors and no IP addresses
   are stored: a visitor is a hash of (IP + browser + today's date + a secret),
   so the same person counts once per day and can't be followed across days.
   Bots, the inbox itself, and Swarali's own logged-in visits are skipped. */

const done = () => new Response(null, { status: 204 });

export async function POST(request: Request) {
  if (!hasDb()) return done();

  const ua = userAgent(request);
  if (ua.isBot || /bot|crawl|spider|preview|fetch|headless|lighthouse/i.test(ua.ua)) return done();
  if (tokenValid((await cookies()).get(ADMIN_COOKIE)?.value)) return done();

  let body: { p?: string; r?: string } = {};
  try {
    body = JSON.parse(await request.text());
  } catch {
    return done();
  }
  const path = String(body.p ?? "").slice(0, 300);
  if (!path.startsWith("/") || path.startsWith("/inbox") || path.startsWith("/api")) return done();

  /* Only an outside site counts as a referrer; moving between my own pages doesn't. */
  let referrer: string | null = null;
  try {
    const host = new URL(String(body.r ?? "")).hostname.replace(/^www\./, "");
    const own = (request.headers.get("host") ?? "").replace(/^www\./, "").split(":")[0];
    if (host && host !== own) referrer = host.slice(0, 200);
  } catch {}

  const h = request.headers;
  const dec = (v: string | null) => {
    if (!v) return null;
    try {
      return decodeURIComponent(v).slice(0, 100);
    } catch {
      return v.slice(0, 100);
    }
  };
  const country = h.get("x-vercel-ip-country");
  const region = dec(h.get("x-vercel-ip-country-region"));
  const city = dec(h.get("x-vercel-ip-city"));
  const device = ua.device.type === "mobile" ? "Mobile" : ua.device.type === "tablet" ? "Tablet" : "Desktop";
  const browser = ua.browser.name ?? null;
  const os = ua.os.name ?? null;

  const day = new Date().toISOString().slice(0, 10);
  const visitor = createHash("sha256")
    .update(`${secret()}|${day}|${clientIp(h)}|${ua.ua}`)
    .digest("hex")
    .slice(0, 32);

  try {
    await ready();
    await sql()`
      insert into page_views (path, referrer, country, region, city, device, browser, os, visitor)
      values (${path}, ${referrer}, ${country}, ${region}, ${city}, ${device}, ${browser}, ${os}, ${visitor})`;
  } catch (e) {
    console.error("track: could not save page view", e);
  }
  return done();
}
