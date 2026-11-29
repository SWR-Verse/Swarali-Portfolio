import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import NoTilt from "@/components/NoTilt";
import CaseFx from "@/components/CaseFx";
import WorkRail from "@/components/WorkRail";
import { TOPS, TXT } from "./content";

export const metadata: Metadata = {
  title: "AIRO Plus — Case Study",
  description:
    "UI/UX case study — AIRO Plus: one calm app for parents and grandparents to watch a child's room air quality and well-being in real time.",
};

const poppins = localFont({
  src: [
    { path: "../../../fonts/n9/poppins-latin-300-normal.woff2", weight: "300" },
    { path: "../../../fonts/n9/poppins-latin-400-normal.woff2", weight: "400" },
    { path: "../../../fonts/n9/poppins-latin-500-normal.woff2", weight: "500" },
    { path: "../../../fonts/n9/poppins-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--a-pop",
  display: "swap",
});
const inter = localFont({
  src: [{ path: "../../../fonts/n9/inter-latin-700-normal.woff2", weight: "700" }],
  variable: "--a-int",
  display: "swap",
});

/* Same build as the NINE09 case studies: each section is a slice of the
   1400px Figma frame. The visuals are one image per section; every piece of
   case-study copy is real text placed at its Figma x / y / width and scaled
   by the section's width. Charts, the typography specimen, the palette ring
   and the app screens keep their own labels inside the images. Below 1024px
   the copy reflows, with crops of the visuals in between. */
const IMG = "/work/airo";

/** One text layer from the frame. */
function T({ id, s, as: Tag = "p", className }: { id: string; s: number; as?: "p" | "h2" | "h3" | "div"; className?: string }) {
  const t = TXT[id];
  return (
    <Tag
      className={`ai-t rv ai-rv ai-${t.r}${t.nw ? " ai-nw" : ""}${className ? ` ${className}` : ""}`}
      style={{ ...(t.s as CSSProperties), "--x": t.x, "--y": t.y - TOPS[s], "--w": t.w } as CSSProperties}
      dangerouslySetInnerHTML={{ __html: t.h }}
    />
  );
}

function S({ i, alt, eager, vis, className, children }: {
  i: number; alt: string; eager?: boolean; vis?: boolean; className?: string; children?: ReactNode;
}) {
  return (
    <section
      className={`ai-s${vis ? " ai-vis" : ""}${className ? ` ${className}` : ""}`}
      style={{ "--h": TOPS[i + 1] - TOPS[i] } as CSSProperties}
    >
      <img className="ai-bg" src={`${IMG}/s${i + 1}.webp`} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />
      {children}
    </section>
  );
}

/** A crop that only shows on phones. */
function M({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return <img className={`ai-m${className ? ` ${className}` : ""}`} src={`${IMG}/m-${src}.webp`} alt={alt} loading="lazy" decoding="async" />;
}

/** Wrapper that only exists on phones (a card); on desktop its children are
 * positioned against the section as if it weren't there. */
function G({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  return <div className={`ai-g${className ? ` ${className}` : ""}`} style={style}>{children}</div>;
}

const PROCESS = [
  ["2343:24", ["2343:25", "2343:26", "2343:27", "2343:28", "2343:29"]],
  ["2345:10", ["2345:23", "2345:25", "2345:27", "2345:29"]],
  ["2345:37", ["2345:46", "2345:48", "2345:50"]],
] as const;

const PIES = [
  ["pie1", "2268:1366"], ["pie2", "2268:1370"], ["pie3", "2275:1446"],
  ["pie4", "2275:1447"], ["pie5", "2277:1463"], ["pie6", "2277:1464"],
] as const;

const card = (src: string) => ({ "--card": `url(${IMG}/m-${src}.webp)` }) as CSSProperties;

export default function AiroCasePage() {
  return (
    <div className={`page ai ${poppins.variable} ${inter.variable}`} data-page="ai">
      <NoTilt />
      <CaseFx color="#2667DF" />

      {/* ---------- HERO ---------- */}
      <S i={0} eager vis className="ai-hero" alt="AIRO Plus — UI/UX case study for the AIRO Plus mobile app: the app's home screen on a phone held in a hand" />

      {/* ---------- WHAT IS AIRO PLUS ---------- */}
      <S i={1} alt="">
        <T id="2250:1318" s={1} />
        <T id="2250:1319" s={1} as="h2" />
        <T id="2247:1301" s={1} />
      </S>

      <S i={2} vis alt="The AIRO Plus home screen: air quality index 45, temperature, humidity and quick controls" />

      {/* ---------- PROCESS ---------- */}
      <S i={3} className="ai-proc" alt="">
        {PROCESS.map(([h, pills]) => (
          <G key={h} className="ai-pcard">
            <T id={h} s={3} as="h3" />
            <G className="ai-pills">
              {pills.map((p) => <T key={p} id={p} s={3} as="div" />)}
            </G>
          </G>
        ))}
      </S>

      {/* ---------- PROBLEM + CONTEXT ---------- */}
      <S i={4} alt="">
        <T id="2265:1341" s={4} as="h2" />
        <T id="2265:1338" s={4} />
        <G className="ai-stat" style={card("st1")}>
          <T id="2309:1317" s={4} as="h3" />
          <T id="2309:1316" s={4} />
        </G>
        <G className="ai-stat" style={card("st2")}>
          <T id="2311:1324" s={4} as="h3" />
          <T id="2311:1323" s={4} />
        </G>
        <G className="ai-stat" style={card("st3")}>
          <T id="2309:1319" s={4} />
        </G>
        <G className="ai-stat" style={card("st4")}>
          <T id="2315:1326" s={4} />
        </G>
      </S>

      {/* ---------- SURVEY ---------- */}
      <S i={5} alt="">
        <T id="2267:1349" s={5} as="h2" />
        <G className="ai-card ai-card-q">
          <T id="2279:1485" s={5} as="h3" />
          <T id="2279:1486" s={5} as="div" />
        </G>
        <G className="ai-cards">
          <G className="ai-card"><T id="2282:1494" s={5} as="h3" /><T id="2282:1495" s={5} /></G>
          <G className="ai-card"><T id="2283:1511" s={5} as="h3" /><T id="2283:1512" s={5} /></G>
          <G className="ai-card"><T id="2283:1507" s={5} as="h3" /><T id="2283:1508" s={5} /></G>
        </G>
      </S>

      <S i={6} alt="Survey results as donut charts">
        <G className="ai-pies">
          {PIES.map(([img, q]) => (
            <G key={img} className="ai-pie">
              <M src={img} alt="" />
              <T id={q} s={6} />
            </G>
          ))}
        </G>
      </S>

      <S i={7} alt="Bar charts: how people check on their baby, and which notifications they want">
        <T id="2316:1474" s={7} />
        <M src="bar1" alt="Ask someone 6, visit physically 4, baby monitor 4" />
        <T id="2331:151" s={7} />
        <M src="bar2" alt="Baby crying 9, air quality alerts 12, temperature alerts 9, disconnected device 5" />
      </S>

      {/* ---------- PERSONAS ---------- */}
      <S i={8} alt="Two personas: Swati Joshi, a software developer and mother, and Vijaya Kulkarni, a retired teacher and grandmother">
        <T id="2277:1465" s={8} as="h2" />
        <M src="per1" alt="Persona: Swati Joshi" className="ai-m-r" />
        <M src="per2" alt="Persona: Vijaya Kulkarni" className="ai-m-r" />
      </S>

      {/* ---------- TYPE + COLOUR ---------- */}
      <S i={9} alt="Colour palette ring and the Manrope type specimen">
        <T id="2355:22" s={9} as="h2" />
        <M src="pal" alt="Palette: #2966B1, #00397F, #80CAFF, #2667DF, #262626, #D0E0F7" />
        <M src="type" alt="Manrope — Aa1." />
      </S>

      {/* ---------- UI DESIGN ---------- */}
      <S i={10} alt="The AIRO Plus home screen with the air quality card lifted out">
        <T id="2538:1583" s={10} as="h2" />
        <M src="ui1" alt="Home screen with the air quality card" className="ai-m-phone" />
        <T id="2561:1903" s={10} />
      </S>
      <S i={11} alt="The camera screen and the air quality index pop-up">
        <M src="ui2" alt="Camera screen with the live baby monitor" className="ai-m-phone" />
        <T id="2561:1904" s={11} />
        <M src="ui3" alt="Air quality index pop-up, from good to hazardous" className="ai-m-phone" />
        <T id="2561:1905" s={11} />
      </S>

      <S i={12} vis alt="Two AIRO Plus screens on phones: the home screen and the live camera" />
      <S i={13} vis alt="Six more AIRO Plus screens: onboarding, camera, notifications, settings, devices and the air quality index" />

      {/* ---------- KEEP READING ---------- */}
      <section className="n9-more">
        <WorkRail title="More ideas more making." tag="Explore projects" exclude={["AIRO Plus"]} cols={3} />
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
