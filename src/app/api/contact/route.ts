import { createHash } from "node:crypto";
import { hasDb, ready, sql, secret, clientIp } from "@/lib/db";

/* POST /api/contact — saves a message from the contact form.
   Answers { ok: true } only once the message is stored, so the form never
   says "Sent" for a message that went nowhere. */

const INTENTS = new Set(["Hire", "Collaborate", "Saying hi"]);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PER_HOUR = 5;

const bad = (error: string, status = 400) => Response.json({ ok: false, error }, { status });

export async function POST(request: Request) {
  if (!hasDb()) return bad("not_configured", 503);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return bad("invalid");
  }
  const str = (k: string, max: number) => String(body[k] ?? "").trim().slice(0, max);
  const name = str("name", 120);
  const email = str("email", 200);
  const message = str("message", 5000);
  const intent = INTENTS.has(str("intent", 40)) ? str("intent", 40) : "Hire";

  /* Hidden field real people never see. Bots fill it in; pretend it worked. */
  if (str("company", 200)) return Response.json({ ok: true });

  if (!name || !EMAIL.test(email) || !message) return bad("invalid");

  const sender = createHash("sha256").update(`${secret()}|${clientIp(request.headers)}`).digest("hex").slice(0, 32);
  const userAgent = (request.headers.get("user-agent") ?? "").slice(0, 300);

  try {
    await ready();
    const db = sql();
    const [{ n }] = await db<{ n: number }[]>`
      select count(*)::int as n from messages
      where sender = ${sender} and created_at > now() - interval '1 hour'`;
    if (n >= PER_HOUR) return bad("too_many", 429);

    await db`
      insert into messages (name, email, intent, message, sender, user_agent)
      values (${name}, ${email}, ${intent}, ${message}, ${sender}, ${userAgent})`;
    return Response.json({ ok: true });
  } catch (e) {
    console.error("contact: could not save message", e);
    return bad("server", 500);
  }
}
