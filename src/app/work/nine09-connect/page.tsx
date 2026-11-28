import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import NoTilt from "@/components/NoTilt";
import CaseFx from "@/components/CaseFx";
import WorkRail from "@/components/WorkRail";

export const metadata: Metadata = {
  title: "NINE09 Connect",
  description:
    "Re-design case study — the NINE09 Connect eBike companion app home screen: a cleaner, more focused, glanceable ride experience.",
};

/* Self-hosted (from @fontsource) so builds never depend on reaching Google Fonts. */
const unbounded = localFont({ src: "../../../fonts/n9/unbounded-latin-700-normal.woff2", weight: "700", variable: "--n9-unb", display: "swap" });
const outfit = localFont({
  src: [
    { path: "../../../fonts/n9/outfit-latin-400-normal.woff2", weight: "400" },
    { path: "../../../fonts/n9/outfit-latin-500-normal.woff2", weight: "500" },
    { path: "../../../fonts/n9/outfit-latin-600-normal.woff2", weight: "600" },
    { path: "../../../fonts/n9/outfit-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--n9-out",
  display: "swap",
});
const poppins = localFont({ src: "../../../fonts/n9/poppins-latin-400-normal.woff2", weight: "400", variable: "--n9-pop", display: "swap" });

/* Every section is drawn on the Figma frame's own 1920px grid. On desktop each
   section is a box with the frame's aspect ratio; the visuals are one image
   exported from the frame and every piece of copy is real text placed at its
   Figma x/y/width, all scaled by the section's width (see .n9 in globals.css).
   Below 1024px the absolute positions are dropped and the same copy reflows
   under per-element crops of the visuals. */
const IMG = "/work/nine09/cs";

type Box = { x: number; y: number; w?: number };
const at = ({ x, y, w }: Box): CSSProperties =>
  ({ "--x": x, "--y": y, ...(w ? { "--w": w } : {}) }) as CSSProperties;

function S({ h, bg, alt, eager, className, children }: {
  h: number; bg: string; alt: string; eager?: boolean; className?: string; children: ReactNode;
}) {
  return (
    <section className={`n9-s${className ? ` ${className}` : ""}`} style={{ "--h": h } as CSSProperties}>
      <img className="n9-bg" src={`${IMG}/${bg}.webp`} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />
      {children}
    </section>
  );
}

function M({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return <img className={`n9-m${className ? ` ${className}` : ""}`} src={`${IMG}/${src}.webp`} alt={alt} loading="lazy" decoding="async" />;
}

/** A pulsing ring over one of the frame's cyan hotspots (desktop only). */
function Pulse({ x, y, d = 0 }: { x: number; y: number; d?: number }) {
  return <span className="n9-pulse" aria-hidden="true" style={{ ...at({ x, y }), animationDelay: `${d}s` } as CSSProperties} />;
}

const PROBLEMS = [
  { n: "01. Cluttered Layout", d: "Too many elements compete for attention, making the screen feel crowded.", t: { x: 1443, y: 613, w: 368 }, dd: { x: 1443, y: 670, w: 384 } },
  { n: "02. Weak Visual Hierarchy", d: "Key ride information lacks clear prioritization.", t: { x: 172, y: 613, w: 272 }, dd: { x: 172, y: 710, w: 294 } },
  { n: "03. Unclear Actions", d: "Essential bike controls lack clear distinction and priority.", t: { x: 1443, y: 1080, w: 351 }, dd: { x: 1443, y: 1137, w: 384 } },
  { n: "04. Crowded Navigation", d: "Small icons and labels make navigation difficult to understand.", t: { x: 172, y: 1080, w: 294 }, dd: { x: 172, y: 1177, w: 294 } },
];

const APPROACH = [
  { n: "01.", t: "Simplify the Interface", d: "Reduce visual clutter and create a clear information hierarchy.", x: 120, ny: 42, by: 226 },
  { n: "02.", t: "Improve Accessibility", d: "Make essential bike controls and ride information easier to find.", x: 687, ny: 42, by: 226 },
  { n: "03.", t: "Enhance Usability", d: "Create intuitive interactions and a consistent visual experience aligned with the NINE09 brand.", x: 1253, ny: 39.5, by: 193.5 },
];

const STEPS = [
  { n: "01", t: "Quick Access", d: "View battery, range and ride status at a glance.", x: 182, w: 237, dw: 237 },
  { n: "02", t: "Effortless Interaction", d: "Access essential bike controls with minimal effort.", x: 582, w: 300, dw: 292 },
  { n: "03", t: "Riding Confidence", d: "Stay informed and connected throughout the ride.", x: 1039, w: 250, dw: 250 },
  { n: "04", t: "Brand Experience", d: "Reflect NINE09’s innovation through a seamless digital experience.", x: 1487, w: 250, dw: 246 },
];

/* Ideation phones sit on top of their section image (which has them removed),
   so each can lift on hover. Positions are the Figma frame's, section-relative. */
const PHONES: Record<1 | 2, Box[]> = {
  1: [{ x: 119, y: 655, w: 467 }, { x: 727, y: 412, w: 467 }, { x: 1335, y: 655, w: 466 }, { x: 119, y: 2124, w: 468 }, { x: 728, y: 1993, w: 467 }, { x: 1335, y: 2124, w: 466 }],
  2: [{ x: 119, y: 428, w: 467 }, { x: 727, y: 266, w: 466 }, { x: 1334, y: 428, w: 467 }, { x: 119, y: 2117, w: 466 }, { x: 726, y: 1924, w: 467 }, { x: 1334, y: 2117, w: 466 }],
};

const CAPTIONS = {
  layouts: "Tested different layouts for data vs. bike visuals.",
  metrics: "Explored hierarchy of key metrics (range, trip, battery, mode).",
  nav: "Tried variations in bottom navigation for clarity.",
  balance: "Balanced functional info with product showcase.",
};

const WHY1 = [
  "Bike image often dominated, reducing data visibility.",
  "Key ride info lacked clear priority.",
  "Bottom navigation remained crowded/confusing.",
  "Designs didn’t fully match rider’s need for quick, distraction-free access.",
];
const WHY2 = [
  "Still action-heavy too many unlock options (bike, battery, display) cluttered the primary view.",
  "Swipe interactions may not be instantly intuitive for all users.",
  "Metric cards felt cramped important data competed for space, reducing quick-glance readability.",
  "Navigation icons at the bottom still looked busy and somewhat repetitive.",
  "Designs were functional but lacked hierarchy users might still struggle to see the single most important metric first (e.g., range).",
];

function Ideation({ phase, h, bg, headY, caps, why, whyY, card }: {
  phase: 1 | 2; h: number; bg: string; headY: number;
  caps: { k: keyof typeof CAPTIONS; x: number; y: number; w: number }[];
  why: string[]; whyY: number; card: { x: number; y: number; w: number };
}) {
  return (
    <S h={h} bg={bg} alt={`Ideations phase ${phase} — six NINE09 Connect home screen explorations`}>
      <h2 className="n9-t n9-h rv n9-rv" style={at({ x: 120, y: headY })}>Ideations- Phase {phase}</h2>
      <div className="n9-phones">
        {PHONES[phase].map((b, i) => (
          <div key={i} className="n9-t n9-ph rv n9-rv" style={{ ...at(b), transitionDelay: `${(i % 3) * 110}ms` } as CSSProperties}>
            <img src={`${IMG}/p${phase}-${i + 1}.webp`} alt={`Phase ${phase} exploration ${i + 1}`} loading="lazy" decoding="async" />
          </div>
        ))}
      </div>
      {caps.map((c) => (
        <p key={c.k} className="n9-t n9-cap rv n9-rv" style={at(c)}>{CAPTIONS[c.k]}</p>
      ))}
      <h3 className="n9-t n9-h n9-c rv n9-rv" style={at({ x: 561, y: whyY, w: 798 })}>Why these didn&rsquo;t work out?</h3>
      <ul className="n9-t n9-card n9-why rv-stg" style={at(card)}>
        {why.map((l) => <li key={l}>{l}</li>)}
      </ul>
    </S>
  );
}

export default function Nine09CasePage() {
  return (
    <div className={`page n9 ${unbounded.variable} ${outfit.variable} ${poppins.variable}`} data-page="n9">
      <NoTilt />
      <CaseFx />
      {/* ---------- HERO ---------- */}
      <S h={1080} bg="s1" eager className="n9-hero" alt="NINE09 Connect home screen on an iPhone, standing on a concrete ledge">
        <p className="n9-t n9-o24 n9-tc n9-hb rv n9-rv" style={at({ x: 120, y: 952 })}>NINE09 Connect Application</p>
        <p className="n9-t n9-o24 n9-tc n9-r n9-hb rv n9-rv" style={at({ x: 1563, y: 952, w: 237 })}>Re-Design Case Study</p>
        <M src="m-hero" alt="NINE09 Connect home screen on an iPhone" className="n9-m-hero" />
      </S>

      {/* ---------- THE PRODUCT / THE APP ---------- */}
      <S h={1714} bg="s2" alt="NINE09 CX01 eBike in white">
        <div className="n9-t n9-blk rv n9-rv" style={at({ x: 1051, y: 223, w: 773 })}>
          <h2 className="n9-h">The Product</h2>
          <p className="n9-o24 n9-tc n9-body">
            NINE09 is an eBike designed to bring together modern mobility, functionality and technology. To complement
            the riding experience,{" "}
            <span className="n9-grey">
              NINE09 Connect acts as a digital companion, allowing riders to stay connected with their bike and access
              essential ride information, battery status and bike controls.
            </span>
          </p>
        </div>
        <M src="m-bike" alt="NINE09 CX01 eBike" />
        <div className="n9-t n9-blk rv n9-rv" style={at({ x: 278, y: 1136, w: 773 })}>
          <h2 className="n9-h">The App</h2>
          <p className="n9-o24 n9-tc n9-body">
            This project focuses on redesigning the NINE09 Connect home screen to create a cleaner, more intuitive
            experience. The goal was to simplify navigation, improve information hierarchy and make essential bike
            controls and ride details easier to access, creating a seamless connection between the rider and the eBike.
          </p>
        </div>
      </S>

      {/* ---------- THE PROBLEM / THE APPROACH ---------- */}
      <S h={2840} bg="s3" alt="The original NINE09 Connect home screen, annotated with its four problems">
        <h2 className="n9-t n9-h rv n9-rv" style={at({ x: 120, y: 150 })}>The Problem</h2>
        <M src="m-prob" alt="The original NINE09 Connect home screen" className="n9-m-phone" />
        <Pulse x={501} y={634} /><Pulse x={1418} y={634} d={0.6} /><Pulse x={501} y={1123} d={1.2} /><Pulse x={1418} y={1123} d={1.8} />
        <ol className="n9-plist">
          {PROBLEMS.map((p) => (
            <li key={p.n}>
              <h3 className="n9-t n9-o32b n9-up rv n9-rv" style={at(p.t)}>{p.n}</h3>
              <p className="n9-t n9-o24 n9-tc rv n9-rv" style={at(p.dd)}>{p.d}</p>
            </li>
          ))}
        </ol>
        <h2 className="n9-t n9-h rv n9-rv" style={at({ x: 120, y: 1841 })}>The Approach</h2>
        <p className="n9-t n9-o32b n9-up n9-appr-s rv n9-rv" style={at({ x: 1020, y: 1999, w: 779 })}>
          A more focused, seamless riding experience
        </p>
        {APPROACH.map((a, i) => (
          <div key={a.n} className="n9-t n9-card n9-acard rv n9-rv" style={{ ...at({ x: a.x, y: 2147, w: 547 }), "--ny": a.ny, "--by": a.by, transitionDelay: `${i * 110}ms` } as CSSProperties}>
            <span className="n9-o32">{a.n}</span>
            <div className="n9-acard-b">
              <h3 className="n9-o32s n9-tc">{a.t}</h3>
              <p className="n9-o28 n9-tc n9-grey">{a.d}</p>
            </div>
          </div>
        ))}
      </S>

      {/* ---------- WHY A HOME SCREEN MATTERS ---------- */}
      <S h={1041} bg="s4" alt="Timeline of four reasons the home screen matters">
        <h2 className="n9-t n9-h rv n9-rv" style={at({ x: 120, y: 127, w: 844 })}>Why a Home screen Matters?</h2>
        <span className="n9-t n9-travel" aria-hidden="true" style={at({ x: 192, y: 640, w: 1520 })}><i /></span>
        <Pulse x={292} y={640} d={0.26} /><Pulse x={732} y={640} d={1.42} /><Pulse x={1172} y={640} d={2.58} /><Pulse x={1612} y={640} d={3.74} />
        <ol className="n9-steps">
          {STEPS.map((s, i) => (
            <li key={s.n} className="n9-t n9-step rv n9-rv" style={{ ...at({ x: s.x, y: 710, w: s.w }), "--dw": s.dw, transitionDelay: `${i * 110}ms` } as CSSProperties}>
              <M src={`m-icon${i + 1}`} alt="" className="n9-m-icon" />
              <span className="n9-o24 n9-grey">{s.n}</span>
              <h3 className="n9-o30s">{s.t}</h3>
              <p className="n9-o24 n9-grey">{s.d}</p>
            </li>
          ))}
        </ol>
      </S>

      {/* ---------- IDEATIONS ---------- */}
      <Ideation
        phase={1}
        h={4575}
        bg="s5"
        headY={237}
        caps={[
          { k: "layouts", x: 241, y: 1724, w: 488 },
          { k: "metrics", x: 1306, y: 1770, w: 524 },
          { k: "nav", x: 241, y: 3224, w: 488 },
          { k: "balance", x: 1306, y: 3413, w: 524 },
        ]}
        why={WHY1}
        whyY={3839}
        card={{ x: 460, y: 3994, w: 1000 }}
      />
      <Ideation
        phase={2}
        h={4754}
        bg="s6"
        headY={54}
        caps={[
          { k: "layouts", x: 241, y: 1578, w: 488 },
          { k: "metrics", x: 1306, y: 1713, w: 524 },
          { k: "nav", x: 241, y: 3193, w: 488 },
          { k: "balance", x: 1306, y: 3352, w: 524 },
        ]}
        why={WHY2}
        whyY={3702}
        card={{ x: 317, y: 3857, w: 1285 }}
      />

      {/* ---------- THE FINAL DESIGN ---------- */}
      <S h={2523} bg="s7" alt="The final NINE09 Connect home screen, annotated">
        <h2 className="n9-t n9-h rv n9-rv" style={at({ x: 120, y: 297 })}>The Final Design</h2>
        <M src="m-final" alt="The final NINE09 Connect home screen" className="n9-m-phone" />
        <Pulse x={650.5} y={837.5} /><Pulse x={1272.5} y={837.5} d={0.5} /><Pulse x={650.5} y={1350.5} d={1} /><Pulse x={1272.5} y={1350.5} d={1.5} />
        <ul className="n9-flist">
          <li className="n9-t n9-p24 n9-r rv n9-rv" style={at({ x: 103, y: 793, w: 328 })}>Dropdown to change between multiple eBikes</li>
          <li className="n9-t n9-p20 rv n9-rv" style={at({ x: 1484, y: 793, w: 328 })}>Closeup view of bike as it shows connection between display and app.</li>
          <li className="n9-t n9-p24 n9-r rv n9-rv" style={at({ x: 119, y: 1257, w: 306 })}>Essential actions are grouped in one place, making them easy to find without overwhelming the screen.</li>
          <li className="n9-t n9-p20 rv n9-rv" style={at({ x: 1484, y: 1321, w: 328 })}>Key information is presented clearly and without clutter.</li>
        </ul>
        <p className="n9-t n9-card n9-fnote n9-o24m n9-c rv n9-rv" style={at({ x: 403, y: 2042, w: 1113 })}>
          Simplified layout ensures riders can check essentials at a glance, improving safety and usability.
        </p>
      </S>

      {/* ---------- KEEP READING ---------- */}
      <section className="n9-more">
        <WorkRail title="More ideas more making." tag="Explore projects" exclude={["Nine09 Connect"]} cols={3} />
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
