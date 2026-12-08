"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Logo, LogoSymbol } from "./Logo";
import Nav from "./Nav";
import { anchorY } from "@/lib/hashScroll";

/* Decided once per page load (not per effect run), so React's dev-mode double
   effect can't mark the session "seen" and then skip its own intro. */
let introFirstRun: boolean | null = null;

const FLICK_WORDS = ["PRODUCT", "RESEARCH", "STRATEGY", "SYSTEM", "IMPACT", "CRAFT", "MOTION", "FLOW", "HUMAN", "SHIP"];

/** Reveals the hero of whatever page just mounted, staggered — doesn't wait
 * on scroll position, so the first thing you see always animates in. */
function revealHero() {
  document.querySelectorAll("main section:first-of-type .rv").forEach((el, i) => {
    setTimeout(() => el.classList.add("show"), 120 + i * 110);
  });
}

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isFirstPathname = useRef(true);
  const scrollState = useRef({ target: 0, current: 0, last: 0, vel: 0 });
  /* Accumulated upward travel since the last downward move — see the nav
     retraction in tick(). A counter rather than a boolean so one stray notch
     can't toggle it. */
  const navUp = useRef(0);
  /* Wakes the scroll loop (see below). It sleeps whenever nothing is moving. */
  const wake = useRef<() => void>(() => {});

  /** Jump (no animation) to the #anchor in the URL, e.g. /contact#form —
   * done while the curtain still covers the page, so it lifts onto the
   * section rather than scrolling to it. */
  function jumpToHash() {
    const scroller = document.getElementById("scroll");
    if (!scroller || !window.location.hash) return;
    document.documentElement.style.setProperty("--bodyH", scroller.offsetHeight + "px");
    const y = anchorY(window.location.hash);
    if (y == null) return;
    const s = scrollState.current;
    s.target = s.current = s.last = y;
    window.scrollTo(0, y);
    scroller.style.transform = `translateY(${-y}px)`;
  }

  /* ---------- first paint: intro (home only, once per session) or a quick curtain reveal ---------- */
  useEffect(() => {
    const curtain = document.getElementById("curtain");
    const introEl = document.getElementById("intro");
    const wipeEl = document.getElementById("wipe");
    const flickEl = document.getElementById("flick");
    const navEl = document.getElementById("nav");

    if (introFirstRun === null) {
      let seen = false;
      try { seen = !!sessionStorage.getItem("swr-seen"); } catch {}
      introFirstRun = pathname === "/" && !seen;
      if (introFirstRun) try { sessionStorage.setItem("swr-seen", "1"); } catch {}
    }
    const firstRun = introFirstRun;

    if (firstRun) {
      curtain?.classList.add("hide");
      /* 1. keywords  2. SWR curtain rises over the last word  3. it holds
         4. it lifts upward and the hero animates in underneath. The keyword
         screen stays opaque until the curtain fully covers it, so the hero is
         never seen before the curtain lifts. */
      const COVER = 800, HOLD = 1100, LIFT = 1050;
      const timers: number[] = [];
      let fi = 0;
      const interval = setInterval(() => {
        if (flickEl) flickEl.innerHTML = FLICK_WORDS[fi % FLICK_WORDS.length] + '<span class="amp">.</span>';
        fi++;
        if (fi > FLICK_WORDS.length + 3) {
          clearInterval(interval);
          wipeEl?.classList.add("cover");
          timers.push(window.setTimeout(() => { if (introEl) introEl.style.display = "none"; }, COVER));
          timers.push(window.setTimeout(() => {
            wipeEl?.classList.add("lift");
            navEl?.classList.add("on");
            timers.push(window.setTimeout(revealHero, 220));
          }, COVER + HOLD));
          timers.push(window.setTimeout(() => { if (wipeEl) wipeEl.style.display = "none"; }, COVER + HOLD + LIFT + 50));
        }
      }, 300);
      return () => { clearInterval(interval); timers.forEach(clearTimeout); };
    } else {
      if (introEl) introEl.style.display = "none";
      if (wipeEl) wipeEl.style.display = "none";
      navEl?.classList.add("on");
      const t = setTimeout(() => curtain?.classList.add("out"), 240);
      const h = setTimeout(jumpToHash, 60);
      revealHero();
      return () => { clearTimeout(t); clearTimeout(h); };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- every subsequent route change: uncover the curtain, reset scroll, replay the hero ---------- */
  useEffect(() => {
    if (isFirstPathname.current) { isFirstPathname.current = false; return; }
    const curtain = document.getElementById("curtain");
    const scroller = document.getElementById("scroll");
    scrollState.current.target = 0;
    scrollState.current.current = 0;
    scrollState.current.last = 0;
    if (scroller) scroller.style.transform = "translateY(0px)";
    window.scrollTo(0, 0);
    if (curtain) {
      curtain.classList.remove("in");
      void curtain.offsetWidth;
      curtain.classList.add("out");
    }
    document.querySelectorAll(".rv, .rv-stg").forEach((el) => el.classList.remove("show"));
    requestAnimationFrame(revealHero);
    if (window.location.hash) requestAnimationFrame(jumpToHash);
    wake.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  /* ---------- smooth scroll + light layers + paperband nav flip + reveals ---------- */
  useEffect(() => {
    const scroller = document.getElementById("scroll");
    const sheen = document.getElementById("sheen");
    const pageglow = document.getElementById("pageglow");
    const navEl = document.getElementById("nav");
    if (!scroller) return;
    let raf = 0;

    function setBodyHeight() {
      const h = scroller!.offsetHeight;
      document.documentElement.style.setProperty("--bodyH", h + "px");
      /* The light spans the document, so it has to be re-measured with it. */
      document.documentElement.style.setProperty("--sheenH", h + "px");
      kick(); // layout moved: reveals and the nav may need another look
    }
    document.body.classList.add("smooth");
    setBodyHeight();
    const ro = new ResizeObserver(setBodyHeight);
    ro.observe(scroller);
    window.addEventListener("resize", setBodyHeight);
    if (document.fonts?.ready) document.fonts.ready.then(setBodyHeight);
    const settleTimer = setTimeout(setBodyHeight, 1500);

    function checkReveals() {
      /* ---- the bottom sweep ----
         The trigger line is 86% down the viewport, and an element that has not
         revealed yet is sitting 70px BELOW where it will end up, because that
         translate is what the reveal removes. For anything near the foot of the
         document those two facts deadlock: the footer's own row lands at ~86%
         of the viewport when you are scrolled as far as the page goes, the
         pending translate pushes it past the line, and there is no scroll left
         to bring it back — so it stayed invisible for good. That is why About /
         Work / Contact and the copyright never appeared.

         Anything still hidden once the page is scrolled out is, by definition,
         as visible as it is ever going to get, so reveal it. Checked against
         the real scroll position rather than the eased one: this is a question
         about the document, not about where the animation currently is. */
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;

      document.querySelectorAll(".rv:not(.show), .rv-stg:not(.show)").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (atBottom || (r.top < window.innerHeight * 0.86 && r.bottom > 0)) {
          el.classList.add("show");
          if (el.classList.contains("rv-stg")) {
            [...el.children].forEach((c, i) => {
              (c as HTMLElement).style.transitionDelay = i * 80 + "ms";
            });
          }
        }
      });
    }

    /* The loop only runs while something is moving. It wakes on scroll,
       resize, a layout change or a route change, and goes back to sleep once
       the eased scroll has landed and no subscriber is still settling — so a
       page at rest costs nothing. */
    function kick() {
      if (!raf) raf = requestAnimationFrame(tick);
    }
    wake.current = kick;

    function tick() {
      raf = 0;
      const s = scrollState.current;
      s.target = window.scrollY || window.pageYOffset;
      const diff = s.target - s.current;
      /* Within a twentieth of a pixel the ease has landed: snap, so it stops. */
      s.current = Math.abs(diff) < 0.05 ? s.target : s.current + diff * 0.09;
      s.vel = s.current - s.last;
      s.last = s.current;

      /* ---- reads first: measuring after this frame's writes would force a
         second layout every frame ---- */
      checkReveals();
      const band = document.querySelector(".paperband");
      const onPaper = band ? (() => { const r = band.getBoundingClientRect(); return r.top < 52 && r.bottom > 52; })() : false;
      const heroH = document.querySelector("main section")?.clientHeight ?? window.innerHeight;
      const tracks = document.querySelectorAll<HTMLElement>(".band-track");
      const trackW = Array.from(tracks, (b) => b.scrollWidth / 2);

      /* ---- writes ---- */
      /* Sections that must not tilt damp the skew at the source rather than
         cancelling it on themselves — cancelling leaves their own background
         edges shearing with the page, which still reads as a tilt. */
      const damp = Math.max(0, Math.min(1, window.__skewDamp ?? 1));
      const skew = Math.max(-5, Math.min(5, s.vel * 0.1)) * damp;
      scroller!.style.transform = `translateY(${-s.current}px) skewY(${skew}deg)`;
      /* Publish what the page is actually painted at this frame. Subscribers
         doing scroll math must use these — window.scrollY runs ahead of the
         eased position, and getBoundingClientRect() inside #scroll is skewed
         by `skew` (a shear moves y by x*tan(skew), which is tens of pixels on
         a wide element). */
      window.__scrollFX = { y: s.current, skew };

      if (sheen) {
        /* Exactly -scroll, with no parallax factor. Anything other than 1.0
           makes the light drift against the page as you move, which reads as
           the gradient following you. Horizontal drift is kept — it moves
           across, never with. */
        sheen.style.transform = `translate3d(${Math.sin(s.current / 1400) * 22}px,${-s.current}px,0)`;
      }
      /* Same -scroll, no drift: the page-long blooms sit at fixed points on the
         document, so they pass by as you scroll instead of following you. */
      if (pageglow) pageglow.style.transform = `translate3d(0,${-s.current}px,0)`;

      tracks.forEach((b, i) => {
        b.style.transform = `translateX(${(-s.current * 0.32) % trackW[i] - 40}px)`;
      });

      navEl?.classList.toggle("onlight", onPaper);

      /* ---- the nav retracts past the hero ----
         It is fixed, so below the fold it sat on top of whatever heading
         happened to be at the top of the viewport. Over the hero it stays put;
         past the hero it leaves, and comes back the moment you scroll up. The
         24px dead zone on the upward gesture stops a single wheel notch, or
         the rubber-band at the end of a trackpad flick, from flashing it back. */
      if (s.current < heroH - 80) {
        navUp.current = 0;
      } else if (s.vel < -0.4) {
        navUp.current += -s.vel;
      } else if (s.vel > 0.4) {
        navUp.current = 0;
      }
      navEl?.classList.toggle("hid", s.current >= heroH - 80 && navUp.current < 24);

      /* Skew damping is voted on fresh every frame: each section that must
         not tilt lowers it with Math.min, and the lowest vote is applied on
         the next frame. Resetting here stops one section's "1" from
         overwriting another section's "0". */
      window.__skewDamp = 1;
      /* A subscriber returns true while it is still easing on its own. */
      let busy = s.current !== s.target || s.vel !== 0;
      window.__scrollTicks?.forEach((fn) => {
        if (fn()) busy = true;
      });
      if (busy) kick();
    }
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    kick();

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      wake.current = () => {};
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      ro.disconnect();
      window.removeEventListener("resize", setBodyHeight);
      clearTimeout(settleTimer);
    };
  }, []);

  return (
    <>
      <LogoSymbol />
      {/* Order matters: the blooms sit behind the hero light, which paints --bg
          over the fold and fades out below it. Named `pageglow`, not `glow` —
          the case study cards already use `.glow` for their own corner light. */}
      <div className="pageglow" id="pageglow" />
      <div className="sheen" id="sheen" />
      <div className="vig" />
      <div className="grain" />

      <div id="intro">
        <div className="flick" id="flick" />
      </div>
      <div id="wipe">
        <div className="badge">
          <Logo />
          <div className="sub">
            <i /><span>Start with curiosity, work through complexity, rethink the ordinary.</span><i />
          </div>
        </div>
      </div>

      <div id="curtain">
        <Logo />
      </div>

      <Nav />

      <div id="scroll">
        <main>{children}</main>
      </div>
    </>
  );
}
