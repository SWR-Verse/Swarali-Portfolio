"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { anchorY } from "@/lib/hashScroll";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";

/** How long the curtain takes to cover the page before the route swaps. */
const COVER_MS = 420;
/** If the new page still hasn't arrived after this long, lift the curtain
 * anyway — a slow network must never leave the logo stuck on screen. */
const FAILSAFE_MS = 4000;

const clean = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);

/** Every internal navigation passes through the same curtain moment: cover,
 * swap the route underneath, uncover. Plain <Link> would swap instantly with
 * no cover, so internal nav goes through this instead.
 *
 * - The target page is prefetched as soon as the link is on screen (and again
 *   on hover), so by the time the curtain has covered, the next page is ready.
 * - A link to the page you are already on scrolls to the top instead of
 *   dropping a curtain that would have nothing to uncover it.
 * - A failsafe lifts the curtain if the route takes too long. */
export default function TransitionLink({
  href,
  children,
  onMouseEnter,
  ...rest
}: { href: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const router = useRouter();
  const pathname = usePathname();
  const ref = useRef<HTMLAnchorElement>(null);
  const internal = href.startsWith("/") && !href.startsWith("//");

  /* prefetch once the link scrolls into view */
  useEffect(() => {
    if (!internal || !ref.current) return;
    const el = ref.current;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          router.prefetch(href);
          io.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [href, internal, router]);

  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    if (!internal || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || rest.target === "_blank") return;
    e.preventDefault();

    const target = clean(href.split("#")[0].split("?")[0] || "/");
    if (target === clean(pathname)) {
      const hash = href.includes("#") ? "#" + href.split("#")[1] : "";
      const y = hash ? anchorY(hash) : null;
      if (hash) window.history.replaceState(window.history.state, "", hash);
      window.scrollTo({ top: y ?? 0, behavior: "smooth" });
      return;
    }

    const curtain = document.getElementById("curtain");
    if (!curtain) {
      router.push(href);
      return;
    }
    curtain.classList.remove("hide", "out");
    void curtain.offsetWidth;
    curtain.classList.add("in");
    window.setTimeout(() => router.push(href), COVER_MS);
    window.setTimeout(() => {
      if (curtain.classList.contains("in")) {
        curtain.classList.remove("in");
        void curtain.offsetWidth;
        curtain.classList.add("out");
      }
    }, COVER_MS + FAILSAFE_MS);
  }

  return (
    <a
      ref={ref}
      href={href}
      onClick={onClick}
      onMouseEnter={(e) => {
        if (internal) router.prefetch(href);
        onMouseEnter?.(e);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
