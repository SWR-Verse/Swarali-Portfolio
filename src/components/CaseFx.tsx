"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { onScrollTick, scrollFX } from "@/lib/scrollfx";

/** Small, page-wide case-study interactions that need a little script:
 *  - a reading-progress line pinned to the top of the window
 *  - click (or Enter) on a `.w9-hex` colour code copies it
 * Everything else on the page is pure CSS. */
export default function CaseFx({ color = "#e25c3d" }: { color?: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  /* reading progress — painted scroll, not window.scrollY, so it moves with the page */
  useEffect(() => {
    if (!mounted) return;
    return onScrollTick(() => {
      const el = bar.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollFX().y / max)) : 0;
      el.style.transform = `scaleX(${p})`;
    });
  }, [mounted]);

  /* looping case-study videos: play only while on screen, never for people
     who asked for reduced motion (they keep the poster frame) */
  useEffect(() => {
    const vids = Array.from(document.querySelectorAll<HTMLVideoElement>("video.cs-autoplay"));
    if (!vids.length) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting) {
            v.muted = true;
            v.play().catch(() => {});
          } else v.pause();
        }
      },
      { rootMargin: "200px 0px" },
    );
    vids.forEach((v) => io.observe(v));
    return () => io.disconnect();
  }, []);

  /* infinite loops (hotspot pulses, the timeline light, connector sparks)
     rest while their section is off screen — one switch per section, so
     loops that share a section stay in step with each other */
  useEffect(() => {
    const secs = new Set<Element>();
    document.querySelectorAll(".n9-pulse, .n9-travel, .vx-flow").forEach((el) => {
      const sec = el.closest("section");
      if (sec) secs.add(sec);
    });
    if (!secs.size) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("cs-off", !e.isIntersecting)),
      { rootMargin: "100px 0px" },
    );
    secs.forEach((sec) => io.observe(sec));
    return () => io.disconnect();
  }, []);

  /* copy-to-clipboard */
  useEffect(() => {
    const copy = (el: HTMLElement) => {
      const v = (el.textContent || "").trim();
      const done = () => {
        el.classList.add("copied");
        window.setTimeout(() => el.classList.remove("copied"), 1400);
      };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(v).then(done, done);
      else done();
    };
    const click = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.(".w9-hex") as HTMLElement | null;
      if (el) copy(el);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const el = (e.target as HTMLElement | null)?.closest?.(".w9-hex") as HTMLElement | null;
      if (el) { e.preventDefault(); copy(el); }
    };
    document.querySelectorAll<HTMLElement>(".w9-hex").forEach((el) => {
      el.tabIndex = 0;
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", `Copy colour ${(el.textContent || "").trim()}`);
    });

    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
    };
  }, []);

  if (!mounted) return null;
  return createPortal(
    <div className="cs-progress" aria-hidden="true">
      <div ref={bar} style={{ background: color }} />
    </div>,
    document.body,
  );
}
