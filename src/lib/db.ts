import postgres from "postgres";
import { createHash, createHmac } from "node:crypto";

/* ---------------------------------------------------------------------------
   The site's own database: contact messages and page-view analytics.

   It reads the connection string Vercel adds when a Postgres database (Neon)
   is connected to the project — DATABASE_URL, or POSTGRES_URL on older
   integrations. Without one (e.g. on localhost) `hasDb()` is false and the
   API routes answer "not configured" instead of crashing.

   Tables are created on first use, so there is no migration step to run.
--------------------------------------------------------------------------- */

const URL_ = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

export const hasDb = () => URL_.length > 0;

type Sql = ReturnType<typeof postgres>;
const g = globalThis as unknown as { __swrSql?: Sql; __swrSchema?: Promise<void> };

export function sql(): Sql {
  if (!URL_) throw new Error("DATABASE_URL is not set");
  /* One small connection per serverless instance, reused across requests.
     prepare:false keeps it compatible with Neon's pooled (pgbouncer) URL. */
  g.__swrSql ??= postgres(URL_, { max: 1, idle_timeout: 20, connect_timeout: 10, prepare: false });
  return g.__swrSql;
}

export function ready(): Promise<void> {
  g.__swrSchema ??= (async () => {
    const db = sql();
    await db`
      create table if not exists messages (
        id          bigserial primary key,
        created_at  timestamptz not null default now(),
        name        text not null,
        email       text not null,
        intent      text not null default 'Hire',
        message     text not null,
        read_at     timestamptz,
        sender      text,
        user_agent  text
      )`;
    await db`
      create table if not exists page_views (
        id          bigserial primary key,
        created_at  timestamptz not null default now(),
        path        text not null,
        referrer    text,
        country     text,
        region      text,
        city        text,
        device      text,
        browser     text,
        os          text,
        visitor     text
      )`;
    await db`create index if not exists page_views_created_at on page_views (created_at)`;
    await db`create index if not exists messages_created_at on messages (created_at)`;
  })().catch((e) => {
    g.__swrSchema = undefined; // try again on the next request
    throw e;
  });
  return g.__swrSchema;
}

/* A server-side secret derived from things that are already secret, so the
   only setting to add by hand is ADMIN_PASSWORD. */
export function secret(): string {
  return createHash("sha256")
    .update(`swr|${process.env.ADMIN_PASSWORD ?? ""}|${URL_}`)
    .digest("hex");
}

export const hmac = (value: string) => createHmac("sha256", secret()).update(value).digest("hex");

/** Who sent a request, without storing their IP: a one-way hash. */
export function clientIp(h: Headers): string {
  return (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "0.0.0.0";
}
