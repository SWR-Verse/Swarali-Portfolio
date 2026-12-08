"use client";

import { useEffect, useRef } from "react";
import { layoutTop, onScrollTick, scrollFX } from "@/lib/scrollfx";
import TransitionLink from "./TransitionLink";

type Project = {
  word: string;
  pt: string;
  cat: string;
  blurb: string;
  shot?: string;
  href?: string;
  /** Hover-glow colour for this card, and the lighter core inside it. Defaults
   * to the site's blue. Set these to a hue taken from the thumbnail: the glow
   * is a light source lying on top of the artwork, so a colour that disagrees
   * with the image reads as a wash over it rather than as light in it. */
  glow?: string;
  glowCore?: string;
  /** Reading time shown in the card's top-right corner, e.g. "6 min read". */
  read?: string;
};

/** `shot` is the thumbnail that fills the card. Leave it off and the card falls
 * back to its own wash — no conditional rendering, no layout shift when one
 * arrives. `href` turns the whole card into a link; without one it stays a
 * plain article, so a placeholder can't advertise a case study that isn't
 * written yet. */
const PROJECTS: Project[] = [
  {
    word: "NINE09 Website",
    pt: "NINE09 Website Re-design",
    cat: "Website Re-design · UI/UX",
    blurb: "A smarter way to discover, explore and experience the ride.",
    shot: "/work/nine09-web/card-v6.jpg",
    href: "/work/nine09-website",
    read: "6 min read",
    glow: "#1FA3B5",
    glowCore: "#9EEFFF",
  },
  {
    word: "VC Cross",
    pt: "VC Cross",
    cat: "Fintech Platform · UI/UX",
    blurb: "A venture capital marketplace for private company shares.",
    shot: "/work/liquidity/card-v2.jpg",
    href: "/work/vc-cross",
    read: "4 min read",
    /* a deep blue, so the light sits darker over the dashboard */
    glow: "#1D46C2",
    glowCore: "#5E82E6",
  },
  {
    word: "Nine09 Connect",
    pt: "Nine09 Connect",
    cat: "E-bike Companion App · UI/UX",
    blurb: "Making every ride easier to navigate at a glance.",
    shot: "/work/nine09/card-v2.jpg",
    href: "/work/nine09-connect",
    read: "3 min read",
    /* Sampled from the cover: its light is 22deg orange, which is most of the
       saturated light in the frame. The site's own accent sits at 35deg, so
       this stays in the same family while matching the photograph. */
    glow: "#F27F3A",
    glowCore: "#FFC8A8",
  },
  {
    word: "AIRO Plus",
    pt: "AIRO Plus",
    cat: "Mobile App · UI/UX",
    blurb: "Breathe easy. Stay connected. Care smarter.",
    shot: "/work/airo/card-v2.jpg",
    href: "/work/airo",
    read: "5 min read",
    /* the app's own blues, from the case study's palette */
    glow: "#2667DF",
    glowCore: "#80CAFF",
  },
];

/** "Selected work" — four equal cards on a staggered grid.
 *
 * **Why there is any JS here at all.** #scroll carries a scroll-velocity skew
 * (up to 5deg) that shears the whole page as you move. On a single-column
 * section you never notice it; across a grid nearly two thousand pixels wide a
 * 5deg shear drops the right-hand column some seventy pixels below the left,
 * and the cards read as misaligned rather than as tilted. So this section damps
 * the skew at the source while it owns the screen — the same thing the old
 * pinned rail did, and for the same reason. Damping at the source rather than
 * counter-skewing the grid is deliberate: counter-skewing would leave the
 * section's own edges shearing against cards that sit straight, which still
 * reads as a tilt.
 *
 * Everything else is static markup. */
export default function WorkRail({
  title = "Selected work.",
  tag,
  exclude = [],
  cols = 2,
}: {
  title?: string;
  tag?: string;
  /** Project names (`pt`) to leave out — a case study hides itself from its own "more" rail. */
  exclude?: string[];
  cols?: 2 | 3;
}) {
  const projects = PROJECTS.filter((p) => !exclude.includes(p.pt));
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    function tick() {
      if (!wrap!.offsetParent) return;
      const { y } = scrollFX();
      const rel = layoutTop(wrap!) - y;
      const vh = window.innerHeight;
      /* Tied to how much of the viewport the section covers, so the tilt eases
         out and back rather than snapping on at a threshold. */
      const cover =
        Math.max(0, Math.min(vh, rel + wrap!.offsetHeight) - Math.max(0, rel)) / vh;
      window.__skewDamp = Math.min(window.__skewDamp ?? 1, 1 - Math.max(0, Math.min(1, cover)));
    }

    tick();
    const off = onScrollTick(tick);
    return () => {
      off();
      window.__skewDamp = 1;
    };
  }, []);

  return (
    <div className="hs" ref={wrapRef}>
      <div className="hs-head">
        <h2 className="proj-h hs-h rv">
          <span className="clip">
            <span>{title}</span>
          </span>
        </h2>
        {tag && <span className="hs-tag rv">{tag}</span>}
      </div>

      <div className={cols === 3 ? "hs-grid three" : "hs-grid"}>
        {projects.map((p, i) => (
          <article
            className="rcard rv"
            key={p.pt}
            style={
              {
                transitionDelay: `${i * 90}ms`,
                ...(p.glow ? { "--glow": p.glow } : null),
                ...(p.glowCore ? { "--glow-core": p.glowCore } : null),
              } as React.CSSProperties
            }
          >
            {/* One rectangle. The thumbnail fills it edge to edge and the
                writing sits on the image under a scrim — there is no inner
                frame, because a plate inside a card made the artwork look
                matted rather than full-bleed. */}
            <Frame p={p} />
          </article>
        ))}
      </div>
    </div>
  );
}

/** The card's inside. Split out only so the wrapper can be an <a> when there is
 * a case study to link to and a plain <div> when there isn't — without
 * duplicating the contents in two branches. */
function Frame({ p }: { p: Project }) {
  const inner = (
    <>
      <div className="rc-media">{p.shot ? <img src={p.shot} alt="" loading="lazy" decoding="async" /> : null}</div>

      {p.read ? <span className="rc-read">{p.read}</span> : null}

      <span className="go">{p.href ? "View project" : "Coming soon"}</span>

      <div className="rc-foot">
        <div className="word">
          <span>{p.word}</span>
        </div>
        <p className="rc-blurb">{p.blurb}</p>
        <span className="rcat">{p.cat}</span>
      </div>
    </>
  );

  return p.href ? (
    <TransitionLink className="frame" href={p.href} aria-label={`${p.pt} — view project`}>
      {inner}
    </TransitionLink>
  ) : (
    <div className="frame">{inner}</div>
  );
}
