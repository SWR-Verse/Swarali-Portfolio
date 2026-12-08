import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import NoTilt from "@/components/NoTilt";
import CaseFx from "@/components/CaseFx";
import WorkRail from "@/components/WorkRail";
import { TOPS, TXT } from "./content";

export const metadata: Metadata = {
  title: "VC Cross — Case Study",
  description:
    "UI/UX case study — VC Cross: a venture capital marketplace for private company shares, built on a shared trading core.",
};

const poppins = localFont({
  src: [
    { path: "../../../fonts/n9/poppins-latin-400-normal.woff2", weight: "400" },
    { path: "../../../fonts/n9/poppins-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../../../fonts/n9/poppins-latin-500-normal.woff2", weight: "500" },
  ],
  variable: "--v-pop",
  display: "swap",
});
const playfair = localFont({
  src: [
    { path: "../../../fonts/n9/playfair-display-latin-500-italic.woff2", weight: "500", style: "italic" },
    { path: "../../../fonts/n9/playfair-display-latin-600-italic.woff2", weight: "600", style: "italic" },
  ],
  variable: "--v-pfd",
  display: "swap",
});

/* Same build as the other case studies: each section is a slice of the
   1920px Figma frame. Visuals (screens, cards, diagram, colour wheel,
   phones) are one image per section; every heading and paragraph is real
   text placed at its Figma x / y / width and scaled with the section. Below
   1024px the copy reflows, with crops of the visuals in between. */
const IMG = "/work/vc-cross";

function T({ id, s, as: Tag = "p", cls }: { id: string; s: number; as?: "p" | "h2" | "h3" | "div"; cls?: string }) {
  const t = TXT[id];
  return (
    <Tag
      className={`vx-t rv vx-rv vx-${t.r}${t.nw ? " vx-nw" : ""}${cls ? ` ${cls}` : ""}`}
      style={{ ...(t.s as CSSProperties), "--x": t.x, "--y": t.y - TOPS[s], "--w": t.w } as CSSProperties}
      dangerouslySetInnerHTML={{ __html: t.h }}
    />
  );
}

function S({ i, alt, bg, eager, vis, className, children }: {
  i: number; alt: string; bg: string; eager?: boolean; vis?: boolean; className?: string; children?: ReactNode;
}) {
  return (
    <section
      className={`vx-s${vis ? " vx-vis" : ""}${className ? ` ${className}` : ""}`}
      style={{ "--h": TOPS[i + 1] - TOPS[i], "--bgc": bg } as CSSProperties}
    >
      <img className="vx-bg" src={`${IMG}/s${i + 1}.webp`} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />
      {children}
    </section>
  );
}

/** A crop that only shows on phones. */
function M({ src, alt }: { src: string; alt: string }) {
  return <img className="vx-m" src={`${IMG}/m-${src}.webp`} alt={alt} loading="lazy" decoding="async" />;
}

/** Wrapper that only exists on phones; on desktop it is transparent. */
function G({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={`vx-g${className ? ` ${className}` : ""}`}>{children}</div>;
}


/* ---------- desktop micro-interactions (all sit exactly on the frame) ---------- */
const box = (x: number, y: number, w: number, h: number, s: number) =>
  ({ "--x": x, "--y": y - TOPS[s], "--w": w, "--hh": h }) as CSSProperties;

/** Hover outline over a framed element in the image (card, screen, pillar). */
function Z({ x, y, w, h, s, r = 12, tone = "gold", cls }: {
  x: number; y: number; w: number; h: number; s: number; r?: number; tone?: "gold" | "blue" | "white"; cls?: string;
}) {
  return <span aria-hidden="true" className={`vx-z vx-z-${tone}${cls ? ` ${cls}` : ""}`} style={{ ...box(x, y, w, h, s), "--r": r } as CSSProperties} />;
}

/** Overview card: plain by default, the gold version fades in on hover. */
function Swap({ x, y, s, src }: { x: number; y: number; s: number; src: string }) {
  return (
    <span aria-hidden="true" className="vx-swap" style={box(x, y, 848, 591, s)}>
      <img src={`${IMG}/${src}.webp`} alt="" loading="lazy" decoding="async" />
    </span>
  );
}

/** Showcase browser: the page inside the window eases in on hover. */
function Zoom({ y, s, src }: { y: number; s: number; src: string }) {
  return (
    <span aria-hidden="true" className="vx-zoom" style={box(101, y, 1718, 782, s)}>
      <img src={`${IMG}/${src}.webp`} alt="" loading="lazy" decoding="async" />
    </span>
  );
}

/** Mobile view: each phone lifts and zooms on hover. */
function Phone({ k, x, y, s }: { k: number; x: number; y: number; s: number }) {
  return <img aria-hidden="true" alt="" className="vx-phone" src={`${IMG}/phone${k}.webp`} style={box(x, y, 406, 815, s)} loading="lazy" decoding="async" />;
}

/** Data flowing along a diagram connector. */
function Flow({ x, s, back }: { x: number; s: number; back?: boolean }) {
  return <span aria-hidden="true" className={`vx-flow${back ? " vx-flow-back" : ""}`} style={box(x, 2646, 28, 2, s)} />;
}

/** One "key section" row: question, title, description, bullets. */
function Row({ p, s, bullets = 0 }: { p: string; s: number; bullets?: number }) {
  return (
    <G className="vx-row">
      <T id={`${p}q`} s={s} />
      <T id={`${p}t`} s={s} as="h3" />
      <T id={`${p}d`} s={s} />
      {Array.from({ length: bullets }, (_, n) => <T key={n} id={`${p}b${n}`} s={s} />)}
    </G>
  );
}

export default function VcCrossCasePage() {
  return (
    <div className={`page vx ${poppins.variable} ${playfair.variable}`} data-page="vx">
      <NoTilt />
      <CaseFx color="#e7c47f" />

      {/* ---------- HERO ---------- */}
      <S i={0} eager vis bg="#0b0b0b" className="vx-hero" alt="VC Cross — the trading terminal on a desktop monitor, showing a private company's price chart and order book" />

      {/* ---------- ABOUT ---------- */}
      <S i={1} bg="#060606" alt="Three pillars — Explore: 361 private companies, ranked and tracked. Research: rounds, patents, partners, web traffic, news. Trade: order book, buy/sell and positions in one view.">
        <T id="16:713" s={1} />
        <T id="16:714" s={1} as="h2" />
        <T id="16:715" s={1} />
        <M src="pillars" alt="Explore, Research and Trade pillars" />
        <Z x={1280} y={1200} w={520} h={86} s={1} r={14} />
        <Z x={1280} y={1298} w={520} h={86} s={1} r={14} />
        <Z x={1280} y={1396} w={520} h={86} s={1} r={14} />
      </S>

      {/* ---------- OVERVIEW ---------- */}
      <S i={2} bg="#0b0b0b" alt="Two products on one engine: Liquidity.io, the base tokenized-asset exchange, and VC Cross, the white-label for venture investors, joined by a shared trading core of order book, buy/sell panel, charts, orders, wallet, reports, KYC/SEC and T+0 MPC custody.">
        <T id="16:724" s={2} />
        <T id="16:725" s={2} as="h2" />
        <M src="card1" alt="Liquidity.io — the base platform: a tokenized-asset exchange" />
        <M src="card2" alt="VC Cross — the white-label: the same engine re-shaped for venture investors" />
        <M src="diagram" alt="Shared trading core between Liquidity.io and VC Cross" />
        <Swap x={100} y={1864} s={2} src="h-card1" />
        <Swap x={972} y={1864} s={2} src="h-card2" />
        <Z x={340} y={2537.5} w={364} h={219} s={2} r={16} tone="blue" />
        <Z x={732} y={2511} w={456} h={272} s={2} r={16} tone="white" />
        {[2572, 2621, 2670, 2719].flatMap((y) => [758, 964].map((x) => <Z key={`${x}-${y}`} x={x} y={y} w={198} h={41} s={2} r={10} tone="white" />))}
        <Z x={1216} y={2537.5} w={364} h={219} s={2} r={16} />
        <Flow x={704} s={2} />
        <Flow x={1188} s={2} back />
      </S>

      {/* ---------- CHALLENGE + SOLUTION ---------- */}
      <S i={3} bg="#0e0e0e" className="vx-chal" alt="">
        <Z x={100} y={3025} w={1200} h={285} s={3} r={20} cls="vx-zc1" />
        <Z x={620} y={3564} w={1200} h={290} s={3} r={20} cls="vx-zc2" />
        <G className="vx-card">
          <T id="16:842" s={3} as="h2" cls="vx-c1" />
          <T id="16:843" s={3} cls="vx-c1" />
        </G>
        <G className="vx-card">
          <T id="16:846" s={3} as="h2" cls="vx-c2" />
          <T id="16:847" s={3} cls="vx-c2" />
        </G>
      </S>

      {/* ---------- DESIGN SHOWCASE ---------- */}
      <S i={4} bg="#060606" alt="The redesigned VC Cross explore dashboard and the redesigned asset page, each in a browser window">
        <T id="16:853" s={4} />
        <T id="16:854" s={4} as="h2" />
        <M src="show1" alt="Explore dashboard: market KPIs, top 10 by valuation, sector breakdown, company rankings, recent movers and top gainers" />
        <M src="show2" alt="Asset page: company facts above the price chart, with the buy/sell panel beside it" />
        <Zoom y={4288} s={4} src="z-show1" />
        <Zoom y={5168} s={4} src="z-show2" />
      </S>

      {/* ---------- KEY SECTIONS ---------- */}
      <S i={5} bg="#000" alt="Explore overview and the movers and gainers table">
        <T id="16:879" s={5} cls="vx-kh" />
        <T id="16:880" s={5} as="h2" cls="vx-kh" />
        <Row p="r1" s={5} bullets={3} />
        <M src="k1" alt="Explore overview: headline KPIs, top 10 by valuation, sector breakdown and rankings" />
        <Row p="r2" s={5} bullets={2} />
        <M src="k2" alt="Movers and gainers with filter badges and sector tags" />
        <Z x={865} y={6330} w={955} h={300} s={5} />
        <Z x={100} y={6726} w={900} h={465.17} s={5} />
      </S>
      <S i={6} bg="#000" alt="The trade terminal and the metrics and returns table">
        <Row p="r3" s={6} bullets={3} />
        <M src="k3" alt="Trade terminal: company facts, price chart and buy panel" />
        <Row p="r4" s={6} bullets={2} />
        <M src="k4" alt="Metrics and returns: every funding round with growth and IPO status" />
        <Z x={847} y={7287.17} w={968} h={522.77} s={6} />
        <Z x={100} y={7905.93} w={919} h={555.47} s={6} />
      </S>
      <S i={7} bg="#000" alt="Company intelligence: financial ratios, products and patents">
        <Row p="r5" s={7} />
        <M src="k5" alt="Financial intelligence, products and patents cards" />
        <Z x={789} y={8557.4} w={1022.6} h={385.6} s={7} />
        <Z x={789} y={8959} w={549} h={309.3} s={7} />
        <Z x={1354} y={8959} w={460.05} h={315} s={7} />
      </S>
      <S i={8} bg="#000" alt="Clients and partners, and website statistics">
        <Row p="r6" s={8} />
        <M src="k6" alt="Clients and partners, and website and social statistics" />
        <Z x={100} y={9370} w={958.37} h={343.09} s={8} />
        <Z x={100} y={9729.09} w={958.37} h={410} s={8} />
      </S>
      <S i={9} bg="#000" alt="The activity log timeline">
        <Row p="r7" s={9} bullets={2} />
        <M src="k7" alt="Activity log: a filterable timeline of price revisions, valuations and news" />
        <Z x={1077} y={10235.09} w={731} h={945} s={9} />
      </S>

      {/* ---------- DESIGN SYSTEM ---------- */}
      <S i={10} bg="#060606" alt="VC Cross colour system — a ring of mist, steel, azure, indigo, teal, sky and lavender — and the Poppins typeface in regular, medium and semibold">
        <T id="16:1011" s={10} />
        <T id="16:1012" s={10} as="h2" />
        <M src="wheel" alt="VC Cross colour wheel: Mist, Steel, Azure, Indigo, Teal, Sky, Lavender" />
        <M src="type" alt="Poppins — Regular, Medium, SemiBold" />
      </S>

      {/* ---------- MOBILE ---------- */}
      <S i={11} bg="#0b0b0b" className="vx-mob" alt="Four VC Cross mobile screens on iPhones">
        <T id="16:1096" s={11} />
        <T id="16:1097" s={11} as="h2" />
        <T id="16:1098" s={11} />
        <M src="phones" alt="VC Cross on mobile: explore dashboard, asset page, chart and trade screens" />
        <Phone k={1} x={155} y={13365} s={11} />
        <Phone k={2} x={556} y={13283} s={11} />
        <Phone k={3} x={957} y={13283} s={11} />
        <Phone k={4} x={1358} y={13365} s={11} />
        <T id="16:1425" s={11} />
      </S>

      {/* ---------- KEEP READING ---------- */}
      <section className="n9-more">
        <WorkRail title="More ideas more making." tag="Explore projects" exclude={["VC Cross"]} cols={3} />
      </section>

      <Footer
        links={[
          { href: "/", label: "Home" },
          { href: "/work", label: "Work" },
          { href: "/about", label: "About" },
          { href: "/contact", label: "Contact" },
        ]}
      />
    </div>
  );
}
