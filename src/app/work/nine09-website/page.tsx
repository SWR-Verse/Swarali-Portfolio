import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import NoTilt from "@/components/NoTilt";
import CaseFx from "@/components/CaseFx";
import WorkRail from "@/components/WorkRail";
import { TXT } from "./content";

export const metadata: Metadata = {
  title: "NINE09 Website Re-design",
  description:
    "Re-design case study — the NINE09 eBike website: a guided product experience that brings the bike and its connected ecosystem together.",
};

const unbounded = localFont({
  src: [
    { path: "../../../fonts/n9/unbounded-latin-700-normal.woff2", weight: "700" },
    { path: "../../../fonts/n9/unbounded-latin-800-normal.woff2", weight: "800" },
    { path: "../../../fonts/n9/unbounded-latin-900-normal.woff2", weight: "900" },
  ],
  variable: "--w9-unb",
  display: "swap",
});
const outfit = localFont({
  src: [
    { path: "../../../fonts/n9/outfit-latin-400-normal.woff2", weight: "400" },
    { path: "../../../fonts/n9/outfit-latin-500-normal.woff2", weight: "500" },
    { path: "../../../fonts/n9/outfit-latin-600-normal.woff2", weight: "600" },
    { path: "../../../fonts/n9/outfit-latin-700-normal.woff2", weight: "700" },
    { path: "../../../fonts/n9/outfit-latin-900-normal.woff2", weight: "900" },
  ],
  variable: "--w9-out",
  display: "swap",
});

/* Same build as the NINE09 Connect case study: every section is a slice of
   the 1920px Figma frame. On desktop the visuals are one image per section
   and every piece of case-study copy is real text placed at its Figma x / y /
   width, scaled by the section's width. The NINE09 website mock-ups keep
   their own UI text inside the images. Below 1024px the copy reflows under
   per-element crops. */
const IMG = "/work/nine09-web";
const TOPS = [0, 1081, 2899, 4059, 7536, 8140, 9380, 10880, 12476, 15621, 17748, 23451, 24444, 25207];

type Tag = "p" | "h2" | "h3" | "span";

/** One text layer from the frame. `m` picks its phone-size style. */
function T({ id, s, as = "p", m = "body", className, style }: {
  id: string; s: number; as?: Tag; m?: string; className?: string; style?: CSSProperties;
}) {
  const t = TXT[id];
  const Tag = as;
  return (
    <Tag
      className={`w9-t rv w9-rv w9-${m}${t.nw ? " w9-nw" : ""}${className ? ` ${className}` : ""}`}
      style={{ ...(t.s as CSSProperties), "--x": t.x, "--y": t.y - TOPS[s], "--w": t.w, ...style } as CSSProperties}
      dangerouslySetInnerHTML={{ __html: t.h ?? "" }}
    />
  );
}

function S({ i, bg, alt, eager, className, children }: {
  i: number; bg: string; alt: string; eager?: boolean; className?: string; children?: ReactNode;
}) {
  return (
    <section className={`w9-s${className ? ` ${className}` : ""}`} style={{ "--h": TOPS[i + 1] - TOPS[i] } as CSSProperties}>
      <img className="w9-bg" src={`${IMG}/${bg}.webp`} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />
      {children}
    </section>
  );
}

function M({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return <img className={`w9-m${className ? ` ${className}` : ""}`} src={`${IMG}/m-${src}.webp`} alt={alt} loading="lazy" decoding="async" />;
}

/** Wrapper that only exists on phones (a card, a list row); on desktop its
 * children are positioned against the section as if it weren't there. */
function G({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={`w9-g${className ? ` ${className}` : ""}`}>{children}</div>;
}

function ChallengeCol({ id, s }: { id: string; s: number }) {
  const t = TXT[id];
  return (
    <div className="w9-t w9-chcol rv w9-rv" style={{ "--x": t.x, "--y": t.y - TOPS[s], "--w": t.w } as CSSProperties}>
      <span className="w9-ch-l">{t.label}</span>
      <span className="w9-ch-c">{t.challenge}</span>
      <span className="w9-ch-i">{t.impact}</span>
    </div>
  );
}

function FeatureCap({ id, s, img, alt }: { id: string; s: number; img: string; alt: string }) {
  const t = TXT[id];
  return (
    <G className="w9-feat">
      <M src={img} alt={alt} />
      <div className="w9-t w9-fcap rv w9-rv" style={{ "--x": t.x, "--y": t.y - TOPS[s], "--w": t.w } as CSSProperties}>
        <h3>{t.title}</h3>
        <p>{t.desc}</p>
      </div>
    </G>
  );
}

/* ---------- micro-interactions (desktop only; hidden below 1024px) ---------- */
const ORANGE = "#e25c3d";
const TEAL = "#2DD4BF";

/** A ring that breathes out of a dot already drawn in the section image. */
function Pulse({ x, y, s, r = 22, c = ORANGE, d = 0 }: { x: number; y: number; s: number; r?: number; c?: string; d?: number }) {
  return (
    <span
      className="n9-pulse w9-pulse"
      aria-hidden="true"
      style={{ "--x": x, "--y": y - TOPS[s], "--r": r, "--c": c, "--d": `${d}s`, animationDelay: `${d}s` } as CSSProperties}
    />
  );
}

/** Invisible plate over a card in the image; lights its edge on hover. */
function Zone({ x, y, w, h, s, r = 12, tone = "o" }: { x: number; y: number; w: number; h: number; s: number; r?: number; tone?: "o" | "t" }) {
  return (
    <span
      className={`w9-zone w9-zone-${tone}`}
      aria-hidden="true"
      style={{ "--x": x, "--y": y - TOPS[s], "--w": w, "--zh": h, "--r": r } as CSSProperties}
    />
  );
}

/** A copy of a screenshot sitting exactly on top of its spot in the image,
 * so it can lift toward the cursor. */
function Lift({ src, x, y, x2, y2, s }: { src: string; x: number; y: number; x2: number; y2: number; s: number }) {
  return (
    <img
      className="w9-lift"
      src={`${IMG}/m-${src}.webp`}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      style={{ "--x": x, "--y": y - TOPS[s], "--w": x2 - x, "--zh": y2 - y } as CSSProperties}
    />
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square">
      <path d="M6 18L18 6M8.5 6H18v9.5" />
    </svg>
  );
}

const APPROACH = [
  ["89:1147", "89:1149", "89:1150", "89:1151"],
  ["89:1154", "89:1156", "89:1157", "89:1158"],
  ["89:1161", "89:1163", "89:1164", "89:1165"],
  ["89:1168", "89:1170", "89:1171", "89:1172"],
];
const KEYWORDS = [
  ["89:1182", "89:1183"], ["89:1185", "89:1186"], ["89:1188", "89:1189"], ["89:1191", "89:1192"], ["89:1194", "89:1195"],
];
const AUDIT = [
  ["89:1449", "89:1451", "89:1452"],
  ["89:1205", "89:1207", "89:1208"],
  ["89:1211", "89:1213", "89:1214"],
  ["89:1437", "89:1439", "89:1440"],
  ["89:1455", "89:1457", "89:1458"],
  ["89:1443", "89:1445", "89:1446"],
];

export default function Nine09WebsiteCasePage() {
  return (
    <div className={`page w9 ${unbounded.variable} ${outfit.variable}`} data-page="w9">
      <NoTilt />
      <CaseFx />

      {/* ---------- HERO ---------- */}
      <S i={0} bg="s1" eager className="w9-hero" alt="The redesigned NINE09 homepage on a laptop">
        {/* The hero is cropped 100px from the top (see .w9-hero in globals.css) so
            the laptop sits right under the nav; logo + label sit either side of
            the laptop in the upper third: above centre, clear of the nav. */}
        <img className="w9-t w9-logo" src={`${IMG}/logo.webp`} alt="NINE09" style={{ "--x": 56, "--y": 200, "--w": 200 } as CSSProperties} />
        <T id="89:1173" s={0} m="eye" style={{ "--y": 207 } as CSSProperties} />
        <M src="hero" alt="The redesigned NINE09 homepage on a laptop" />
      </S>

      {/* ---------- OVERVIEW + APPROACH ---------- */}
      <S i={1} bg="s2" alt="">
        <Pulse x={124.5} y={1209.5} s={1} r={12} />
        <Pulse x={124.5} y={1815.5} s={1} r={12} d={0.6} />
        {[[120, 2070], [545, 2165], [970, 2260], [1395, 2355]].map(([x, y]) => (
          <Zone key={x} x={x} y={y} w={405} h={400} s={1} />
        ))}
        <T id="89:1125" s={1} m="eye" />
        <T id="89:1126" s={1} as="h2" m="h" />
        <T id="89:1127" s={1} />
        <G className="w9-stats">
          <G><T id="89:1132" s={1} m="eye" /><T id="89:1133" s={1} m="sub" /></G>
          <G><T id="89:1135" s={1} m="eye" /><T id="89:1136" s={1} m="sub" /></G>
        </G>
        <T id="89:1142" s={1} m="eye" className="w9-gap" />
        <T id="89:1143" s={1} as="h2" m="h" />
        {APPROACH.map(([n, t, a, b]) => (
          <G key={n} className="w9-card">
            <T id={n} s={1} m="num" /><T id={t} s={1} as="h3" m="sub" /><T id={a} s={1} m="body" /><T id={b} s={1} m="small" />
          </G>
        ))}
      </S>

      {/* ---------- THE CHALLENGE ---------- */}
      <S i={2} bg="s3" alt="">
        <Pulse x={124.5} y={3033.5} s={2} r={12} />
        <T id="89:1178" s={2} m="eye" />
        <T id="89:1179" s={2} m="lead" />
        <G className="w9-kw">
          {KEYWORDS.map(([w, n]) => (
            <G key={w}><T id={w} s={2} as="span" m="kw" className="w9-kwd" /><T id={n} s={2} as="span" m="num" /></G>
          ))}
        </G>
        {["89:1197", "89:1198", "89:1199", "89:1200", "89:1201"].map((id) => <ChallengeCol key={id} id={id} s={2} />)}
      </S>

      {/* ---------- PRODUCT AUDIT ---------- */}
      <S i={3} bg="s4" className="w9-dark" alt="The previous NINE09 homepage, annotated with six problem areas">
        <Pulse x={124.5} y={4158.5} s={3} r={12} />
        {[[1382.5, 4534.5], [540.5, 4697.5], [1382.5, 5331.5], [540.5, 5860.5], [1382.5, 6315.5], [541.5, 6634.5]].map(([x, y], i) => (
          <Pulse key={y} x={x} y={y} s={3} r={26} c={TEAL} d={i * 0.4} />
        ))}
        {[[120, 4868], [1446, 4728], [1446, 5523], [123, 6031], [1446, 6509], [123, 6805]].map(([x, y]) => (
          <Zone key={y} x={x} y={y} w={354} h={250} s={3} r={10} tone="t" />
        ))}
        <T id="89:1218" s={3} m="eye" />
        <T id="89:1219" s={3} as="h2" m="h" />
        <M src="audit" alt="The previous NINE09 homepage" className="w9-m-shot" />
        {AUDIT.map(([n, t, d]) => (
          <G key={n} className="w9-card w9-card-light">
            <T id={n} s={3} m="num" /><T id={t} s={3} as="h3" m="sub" /><T id={d} s={3} m="small" />
          </G>
        ))}
      </S>

      {/* ---------- THE OPPORTUNITY ---------- */}
      <S i={4} bg="s5" alt="">
        <Pulse x={127} y={7688.5} s={4} r={17} />
        <T id="89:1464" s={4} m="eye" />
        <T id="89:1465" s={4} as="h2" m="h" />
        <T id="89:1466" s={4} />
      </S>

      {/* ---------- INFORMATION ARCHITECTURE ---------- */}
      <S i={5} bg="s6" className="w9-dark w9-ia" alt="Site map: the NINE09 homepage branching into Products, About Us, Become a Dealer, Catalogue, Connect, Contact Us, Pre-book and Menu">
        <T id="89:3455" s={5} as="h2" m="h" />
        <T id="89:3456" s={5} />
        <div className="w9-m w9-scroll">
          <img src={`${IMG}/m-ia.webp`} alt="Site map of the redesigned NINE09 website" loading="lazy" decoding="async" />
        </div>
      </S>

      {/* ---------- COLORS & TYPOGRAPHY ---------- */}
      <S i={6} bg="s7" alt="Inter type specimen and the NINE09 colour palette">
        <Pulse x={127} y={9502} s={6} r={17} />
        <T id="89:1476" s={6} m="eye" />
        <T id="89:1478" s={6} as="h2" m="h" />
        <M src="aa" alt="Inter type specimen" className="w9-m-half" />
        <G className="w9-block">
          <T id="89:1488" s={6} m="label" /><T id="89:1489" s={6} m="small" /><T id="89:1491" s={6} m="label" />
          <M src="weights" alt="Weights: Black, Bold, Semi Bold, Medium, Regular" className="w9-m-chips" />
        </G>
        <M src="colors" alt="Electric Blue, Brand Orange and Ocean Blue" className="w9-m-half" />
        <G className="w9-swatches">
          <G><T id="89:1587" s={6} m="sub" /><T id="89:1588" s={6} m="small" className="w9-hex" /></G>
          <G><T id="89:1590" s={6} m="sub" /><T id="89:1591" s={6} m="small" className="w9-hex" /></G>
          <G><T id="89:1593" s={6} m="sub" /><T id="89:1594" s={6} m="small" className="w9-hex" /></G>
        </G>
        <G className="w9-block">
          <T id="89:1559" s={6} m="label" /><T id="89:1560" s={6} m="small" /><T id="89:1562" s={6} m="label" />
          <M src="tokens" alt="Design tokens: Brand Colors, Surface, Text, Border, Feedback" className="w9-m-chips" />
        </G>
      </S>

      {/* ---------- THE FINAL OUTCOME ----------
          The live site, recorded and set in a monitor, plays on a loop. The
          section paints the same backdrop as the video, and the video's edges
          fade into it, so there is no box around the clip. */}
      <section className="w9-s w9-dark w9-final" style={{ "--h": TOPS[8] - TOPS[7] } as CSSProperties}>
        <span className="w9-dot" aria-hidden="true" style={{ "--x": 120, "--y": 98.5 } as CSSProperties} />
        <Pulse x={127.5} y={10986.5} s={7} r={17} />
        <T id="119:3280" s={7} m="eye" />
        <T id="119:3282" s={7} as="h2" m="h" />
        <video
          className="w9-fvid cs-autoplay"
          src={`${IMG}/final-monitor.mp4`}
          poster={`${IMG}/final-monitor-poster.webp`}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="Screen recording of the live NINE09 website scrolling from the hero to the footer, shown on a desktop monitor"
        />
      </section>

      {/* ---------- FEATURE STORYTELLING ---------- */}
      <S i={8} bg="s9" alt="Six feature sections from the redesigned NINE09 website">
        <Pulse x={127} y={12624.5} s={8} r={17} />
        {([["f1", 115, 12878, 892, 13558], ["f2", 1027, 12960, 1804, 13500], ["f3", 115, 13816, 892, 14273],
          ["f4", 1027, 13781, 1804, 14639], ["f5", 115, 14554, 892, 15132], ["f6", 1027, 14945, 1804, 15258]] as const).map(
          ([f, x, y, x2, y2]) => <Lift key={f} src={f} x={x} y={y} x2={x2} y2={y2} s={8} />,
        )}
        <T id="89:1599" s={8} m="eye" />
        <T id="89:1601" s={8} as="h2" m="h" />
        <FeatureCap id="89:2154" s={8} img="f1" alt="NINE09 Connect section" />
        <FeatureCap id="89:2163" s={8} img="f2" alt="Smart cockpit section" />
        <FeatureCap id="89:2157" s={8} img="f3" alt="Dual suspension section" />
        <FeatureCap id="89:2166" s={8} img="f4" alt="Product comparison section" />
        <FeatureCap id="89:2160" s={8} img="f5" alt="Swappable battery section" />
        <FeatureCap id="89:2169" s={8} img="f6" alt="Integrated rear lights section" />
      </S>

      {/* ---------- APP SHOWCASE ---------- */}
      <S i={9} bg="s10" className="w9-dark" alt="The NINE09 Connect page on a desktop display">
        <Pulse x={127} y={15769.5} s={9} r={17} />
        <T id="89:2179" s={9} m="eye" />
        <T id="89:2181" s={9} as="h2" m="h" />
        <M src="app" alt="The NINE09 Connect page on a desktop display" />
        <T id="89:2183" s={9} as="h3" m="sub" />
        <T id="89:2184" s={9} />
      </S>

      {/* ---------- RESPONSIVE ---------- */}
      <S i={10} bg="s11" alt="The redesigned homepage at desktop, tablet and phone sizes">
        <Pulse x={127} y={17966.5} s={10} r={17} />
        <T id="89:2190" s={10} m="eye" />
        <T id="89:2192" s={10} as="h2" m="h" />
        <M src="resp" alt="The redesigned homepage at desktop, tablet and phone sizes" />
      </S>

      {/* ---------- SEE IT LIVE ---------- */}
      <S i={11} bg="s12" className="w9-dark w9-cta" alt="">
        <Pulse x={772.5} y={23648.5} s={11} r={17} />
        <T id="89:3436" s={11} m="eye" />
        <T id="89:3438" s={11} as="h2" m="xl" />
        <T id="89:3440" s={11} />
        <a
          className="w9-t w9-btn"
          href="https://www.nine09ev.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Explore the NINE09 website (opens in a new tab)"
          style={{ "--x": 598, "--y": 24084 - TOPS[11], "--w": 723 } as CSSProperties}
        >
          <span className="w9-btn-m" aria-hidden="true">Explore NINE09 Website <b>↗</b></span>
          {/* the arrow rolls up inside the black circle drawn in the image */}
          <span className="w9-btn-ar" aria-hidden="true">
            <span className="w9-roll">
              <Arrow />
              <Arrow />
            </span>
          </span>
        </a>
        {/* label sits after the link so the link's :hover can roll it */}
        <p
          className="w9-t w9-btn-t w9-nw rv w9-rv"
          aria-hidden="true"
          style={{ ...(TXT["89:3443"].s as CSSProperties), "--x": TXT["89:3443"].x, "--y": TXT["89:3443"].y - TOPS[11], "--w": TXT["89:3443"].w } as CSSProperties}
        >
          <span className="w9-roll">
            <span>Explore NINE09 Website</span>
            <span>Explore NINE09 Website</span>
          </span>
        </p>
        <T id="89:3448" s={11} m="small" />
      </S>

      {/* ---------- LEARNINGS ---------- */}
      <S i={12} bg="s13" alt="">
        <T id="89:3451" s={12} as="h2" m="h" />
        <T id="89:3562" s={12} as="h3" m="sub" />
        <T id="89:3561" s={12} m="lead" />
      </S>

      {/* ---------- KEEP READING ---------- */}
      <section className="n9-more">
        <WorkRail title="More ideas more making." tag="Explore projects" exclude={["NINE09 Website Re-design"]} cols={3} />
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
