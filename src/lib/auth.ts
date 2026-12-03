import { cookies } from "next/headers";
import { timingSafeEqual } from "node:crypto";
import { hmac } from "./db";

/* The private inbox has one user — Swarali — and one password, set in Vercel
   as ADMIN_PASSWORD. Logging in stores a signed, httpOnly cookie that expires
   after 30 days. The same cookie tells the analytics not to count her visits. */

export const ADMIN_COOKIE = "swr_admin";
const DAYS = 30;

export const adminEnabled = () => (process.env.ADMIN_PASSWORD ?? "").length > 0;

export function passwordMatches(input: string): boolean {
  const want = Buffer.from(process.env.ADMIN_PASSWORD ?? "");
  const got = Buffer.from(input);
  return want.length > 0 && want.length === got.length && timingSafeEqual(want, got);
}

export function makeToken(): { value: string; maxAge: number } {
  const exp = Date.now() + DAYS * 864e5;
  return { value: `${exp}.${hmac(`admin:${exp}`)}`, maxAge: DAYS * 86400 };
}

export function tokenValid(value: string | undefined): boolean {
  if (!value || !adminEnabled()) return false;
  const [exp, sig] = value.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const want = Buffer.from(hmac(`admin:${exp}`));
  const got = Buffer.from(sig);
  return want.length === got.length && timingSafeEqual(want, got);
}

export async function isAdmin(): Promise<boolean> {
  return tokenValid((await cookies()).get(ADMIN_COOKIE)?.value);
}
