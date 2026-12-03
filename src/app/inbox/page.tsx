import type { Metadata } from "next";
import Link from "next/link";
import { adminEnabled, isAdmin } from "@/lib/auth";
import { hasDb, ready, sql } from "@/lib/db";
import { login, logout, removeMessage, setRead } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Inbox",
  robots: { index: false, follow: false },
};

const TZ = "Asia/Kolkata";
const RANGES = [7, 30, 90] as const;

const PAGE_NAMES: Record<string, string> = {
  "/": "Home",
  "/work": "Work",
  "/about": "About",
  "/contact": "Contact",
  "/work/nine09-website": "NINE09 Website case study",
  "/work/nine09-connect": "NINE09 Connect case study",
  "/work/airo": "AIRO Plus case study",
};

const regionName = (() => {
  try {
    const dn = new Intl.DisplayNames(["en"], { type: "region" });
    return (code: string) => {
      try {
        return dn.of(code) ?? code;
      } catch {
        return code;
      }
    };
  } catch {
    return (code: string) => code;
  }
})();

const fmtDate = (d: Date) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: TZ, day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }).format(d);
const fmtDay = (d: Date) => new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", day: "numeric", month: "short" }).format(d);
const n = (v: number) => new Intl.NumberFormat("en-IN").format(v);

type SP = Promise<{ tab?: string; range?: string; show?: string; e?: string }>;

export default async function InboxPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;

  if (!adminEnabled())
    return (
      <Shell>
        <h1 className="ib-h">Inbox</h1>
        <p className="ib-note">
          The inbox isn&apos;t switched on yet. Add an <code>ADMIN_PASSWORD</code> environment variable in Vercel
          (Project → Settings → Environment Variables), then redeploy.
        </p>
      </Shell>
    );

  if (!(await isAdmin()))
    return (
      <Shell>
        <form action={login} className="ib-login">
          <h1 className="ib-h">Inbox</h1>
          <p className="ib-note">Private — messages and site statistics.</p>
          <label htmlFor="pw">Password</label>
          <input id="pw" name="password" type="password" autoComplete="current-password" required autoFocus />
          {sp.e ? <p className="ib-err" role="alert">That password didn&apos;t match.</p> : null}
          <button type="submit" className="ib-btn">Open inbox</button>
        </form>
      </Shell>
    );

  if (!hasDb())
    return (
      <Shell>
        <Top tab="messages" unread={0} />
        <p className="ib-note">
          No database is connected yet. In Vercel: Storage → Create Database → Neon → connect it to this project, then
          redeploy. Messages and statistics will start appearing here.
        </p>
      </Shell>
    );

  await ready();
  const db = sql();
  const [{ unread }] = await db<{ unread: number }[]>`select count(*)::int as unread from messages where read_at is null`;
  const tab = sp.tab === "stats" ? "stats" : "messages";

  return (
    <Shell>
      <Top tab={tab} unread={unread} />
      {tab === "messages" ? (
        <Messages show={sp.show === "unread" ? "unread" : "all"} unread={unread} />
      ) : (
        <Stats days={RANGES.includes(Number(sp.range) as 7) ? Number(sp.range) : 30} />
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="inbox">
      <section className="ib-wrap">{children}</section>
    </main>
  );
}

function Top({ tab, unread }: { tab: "messages" | "stats"; unread: number }) {
  return (
    <header className="ib-top">
      <h1 className="ib-h">Inbox</h1>
      <div className="ib-tabs" role="navigation" aria-label="Inbox sections">
        <Link href="/inbox" className={tab === "messages" ? "on" : ""} aria-current={tab === "messages" ? "page" : undefined}>
          Messages{unread ? <span className="ib-badge">{unread}</span> : null}
        </Link>
        <Link href="/inbox?tab=stats" className={tab === "stats" ? "on" : ""} aria-current={tab === "stats" ? "page" : undefined}>
          Analytics
        </Link>
      </div>
      <form action={logout}>
        <button type="submit" className="ib-link">Log out</button>
      </form>
    </header>
  );
}

/* ----------------------------- messages ----------------------------- */

type Msg = { id: number; created_at: Date; name: string; email: string; intent: string; message: string; read_at: Date | null };

async function Messages({ show, unread }: { show: "all" | "unread"; unread: number }) {
  const db = sql();
  const rows =
    show === "unread"
      ? await db<Msg[]>`select id, created_at, name, email, intent, message, read_at from messages where read_at is null order by created_at desc limit 300`
      : await db<Msg[]>`select id, created_at, name, email, intent, message, read_at from messages order by created_at desc limit 300`;

  return (
    <>
      <div className="ib-filter">
        <Link href="/inbox" className={show === "all" ? "on" : ""}>All</Link>
        <Link href="/inbox?show=unread" className={show === "unread" ? "on" : ""}>Unread ({unread})</Link>
      </div>
      {rows.length === 0 ? (
        <p className="ib-note">{show === "unread" ? "You're all caught up." : "No messages yet. They'll show up here as soon as someone writes."}</p>
      ) : (
        <ul className="ib-msgs">
          {rows.map((m) => {
            const subject = encodeURIComponent(`Re: ${m.intent === "Saying hi" ? "Hi" : m.intent} — your message on swrdesign.in`);
            const quote = encodeURIComponent(`\n\n—\nOn ${fmtDate(m.created_at)}, ${m.name} wrote:\n> ${m.message.replace(/\n/g, "\n> ")}`);
            return (
              <li key={m.id} className={`ib-msg${m.read_at ? "" : " new"}`}>
                <div className="ib-msg-head">
                  <div>
                    <b>{m.name}</b>
                    <a href={`mailto:${m.email}`} className="ib-mail">{m.email}</a>
                  </div>
                  <div className="ib-meta">
                    <span className="ib-chip">{m.intent === "Hire" ? "Hire me" : m.intent === "Saying hi" ? "Just saying hi" : m.intent}</span>
                    <time dateTime={m.created_at.toISOString()}>{fmtDate(m.created_at)}</time>
                  </div>
                </div>
                <p className="ib-body">{m.message}</p>
                <div className="ib-actions">
                  <a className="ib-btn" href={`mailto:${m.email}?subject=${subject}&body=${quote}`}>Reply ↗</a>
                  <form action={setRead}>
                    <input type="hidden" name="id" value={m.id} />
                    <input type="hidden" name="read" value={m.read_at ? "0" : "1"} />
                    <button type="submit" className="ib-link">{m.read_at ? "Mark unread" : "Mark read"}</button>
                  </form>
                  <details className="ib-del">
                    <summary>Delete</summary>
                    <form action={removeMessage}>
                      <input type="hidden" name="id" value={m.id} />
                      <button type="submit" className="ib-link danger">Delete for good</button>
                    </form>
                  </details>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

/* ----------------------------- analytics ----------------------------- */

type Row = { label: string | null; views: number; visitors: number };

async function Stats({ days }: { days: number }) {
  const db = sql();
  const [{ since }] = await db<{ since: Date }[]>`
    select ((((now() at time zone ${TZ})::date - ${days - 1}::int))::timestamp at time zone ${TZ}) as since`;

  const [totals, msgs, daily, pages, refs, countries, cities, devices, browsers] = await Promise.all([
    db<{ views: number; visitors: number }[]>`
      select count(*)::int as views, count(distinct visitor)::int as visitors from page_views where created_at >= ${since}`,
    db<{ count: number }[]>`select count(*)::int as count from messages where created_at >= ${since}`,
    db<{ day: Date; views: number; visitors: number }[]>`
      with d as (
        select generate_series(((now() at time zone ${TZ})::date - ${days - 1}::int), (now() at time zone ${TZ})::date, interval '1 day')::date as day
      )
      select d.day::timestamp as day, count(p.id)::int as views, count(distinct p.visitor)::int as visitors
      from d left join page_views p on (p.created_at at time zone ${TZ})::date = d.day
      group by d.day order by d.day`,
    db<Row[]>`select path as label, count(*)::int as views, count(distinct visitor)::int as visitors from page_views where created_at >= ${since} group by path order by views desc limit 10`,
    db<Row[]>`select coalesce(referrer, '') as label, count(*)::int as views, count(distinct visitor)::int as visitors from page_views where created_at >= ${since} and referrer is not null group by referrer order by visitors desc limit 10`,
    db<Row[]>`select country as label, count(*)::int as views, count(distinct visitor)::int as visitors from page_views where created_at >= ${since} and country is not null group by country order by visitors desc limit 10`,
    db<Row[]>`select concat_ws(', ', city, country) as label, count(*)::int as views, count(distinct visitor)::int as visitors from page_views where created_at >= ${since} and city is not null group by city, country order by visitors desc limit 10`,
    db<Row[]>`select device as label, count(*)::int as views, count(distinct visitor)::int as visitors from page_views where created_at >= ${since} group by device order by visitors desc`,
    db<Row[]>`select coalesce(browser, 'Other') as label, count(*)::int as views, count(distinct visitor)::int as visitors from page_views where created_at >= ${since} group by browser order by visitors desc limit 8`,
  ]);

  const { views, visitors } = totals[0];
  const max = Math.max(1, ...daily.map((d) => d.views));
  const showEvery = days <= 7 ? 1 : days <= 30 ? 5 : 15;

  return (
    <>
      <div className="ib-filter">
        {RANGES.map((r) => (
          <Link key={r} href={`/inbox?tab=stats&range=${r}`} className={r === days ? "on" : ""}>
            Last {r} days
          </Link>
        ))}
      </div>

      <div className="ib-kpis">
        <Kpi label="Page views" value={n(views)} />
        <Kpi label="Unique visitors" value={n(visitors)} sub="counted once per day" />
        <Kpi label="Pages per visitor" value={visitors ? (views / visitors).toFixed(1) : "–"} />
        <Kpi label="Messages" value={n(msgs[0].count)} />
      </div>

      <figure className="ib-card ib-chart">
        <figcaption>Page views per day</figcaption>
        <div className="ib-bars" role="list">
          {daily.map((d, i) => {
            const tip = `${fmtDay(d.day)}: ${n(d.views)} views, ${n(d.visitors)} visitors`;
            return (
              <div key={i} className="ib-bar" role="listitem" aria-label={tip} title={tip} tabIndex={0}>
                <span className="ib-bar-fill" style={{ height: `${(d.views / max) * 100}%` }} />
                <span className="ib-tip" aria-hidden="true">{tip}</span>
                <span className="ib-bar-x" aria-hidden="true">{i % showEvery === 0 || i === daily.length - 1 ? fmtDay(d.day) : ""}</span>
              </div>
            );
          })}
        </div>
        <div className="ib-axis" aria-hidden="true">
          <span>{n(max)}</span>
          <span>0</span>
        </div>
      </figure>

      <div className="ib-grid">
        <Top10 title="Pages" rows={pages} label={(l) => PAGE_NAMES[l] ?? l} metric="views" />
        <Top10 title="Where visitors came from" rows={refs} label={(l) => l} empty="No outside referrers yet — visits so far were direct (typed or shared links)." />
        <Top10 title="Countries" rows={countries} label={(l) => regionName(l)} />
        <Top10 title="Cities" rows={cities} label={(l) => l.replace(/, ([A-Z]{2})$/, (_, c) => `, ${regionName(c)}`)} />
        <Top10 title="Devices" rows={devices} label={(l) => l} />
        <Top10 title="Browsers" rows={browsers} label={(l) => l} />
      </div>
      <p className="ib-foot">
        Your own visits are not counted while you&apos;re logged in here. Times are India time. No cookies are set on
        visitors and no IP addresses are stored.
      </p>
    </>
  );
}

function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="ib-card ib-kpi">
      <span>{label}</span>
      <b>{value}</b>
      {sub ? <small>{sub}</small> : null}
    </div>
  );
}

function Top10({ title, rows, label, metric = "visitors", empty }: {
  title: string;
  rows: Row[];
  label: (l: string) => string;
  metric?: "views" | "visitors";
  empty?: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r[metric]));
  return (
    <section className="ib-card ib-top10">
      <h2>{title}</h2>
      {rows.length === 0 ? (
        <p className="ib-note small">{empty ?? "Nothing yet."}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th scope="col">{title}</th>
              <th scope="col">{metric === "views" ? "Views" : "Visitors"}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>
                  <span className="ib-row-bar" style={{ width: `${(r[metric] / max) * 100}%` }} />
                  <span className="ib-row-label">{label(r.label ?? "")}</span>
                </td>
                <td>{n(r[metric])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
