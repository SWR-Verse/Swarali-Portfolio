/** Where an in-page anchor sits in the document, measured through the
 * smooth-scroll wrapper (#scroll is moved with a transform, so
 * getBoundingClientRect alone would include the current scroll offset). */
export function anchorY(hash: string): number | null {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  if (!id) return null;
  const el = document.getElementById(id);
  if (!el) return null;
  const wrap = document.getElementById("scroll");
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== wrap) {
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return Math.max(0, y);
}
