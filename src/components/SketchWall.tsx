"use client";

import { useState } from "react";

/** "Before any of it." — a moodboard: eight prints laid straight on the page,
 * overlapping, each held down by a strip of clear tape.
 *
 * Positions are percentages of the board (`x`, `y`, `w`), and each print keeps
 * its own aspect ratio, so the whole composition scales as one piece. `z` sets
 * the stacking — later prints sit on top of earlier ones exactly as they would
 * if they had been taped down in that order. `tape` places the strip along the
 * top edge (`at` = % from the print's left, `r` = rotation in degrees).
 *
 * Drop the photos into /public/sketches with the names below and mark the
 * print `ready: true`. Any ratio works — they are cropped to fill. Until then
 * the print shows as a blank sheet of sketch paper with its name pencilled on. */
type Snap = {
  img: string;
  alt: string;
  n: string;
  x: number;
  y: number;
  w: number;
  ar: string;
  z: number;
  tape: { at: number; r: number; w?: number };
  /** The photo is in /public/sketches. Prints without one show the blank
   * sketch-paper sheet and make no request for a file that isn't there. */
  ready?: boolean;
};

const SNAPS: Snap[] = [
  { img: "speaker.jpg",   alt: "Clothes iron — form and handle studies",  n: "Speaker", x: 4,    y: 14,   w: 18.5, ar: "4 / 5",  z: 1, tape: { at: 50, r: 3 }, ready: true },
  { img: "earbuds.jpg",   alt: "In-ear headphones — form studies",        n: "Earbuds", x: 23.5, y: 9,    w: 18.5, ar: "5 / 6",  z: 2, tape: { at: 50, r: -2 }, ready: true },
  { img: "mouse.jpg",     alt: "Computer mouse — ergonomic form studies", n: "Mouse",   x: 40.5, y: 16,   w: 18.5, ar: "4 / 5",  z: 3, tape: { at: 38, r: -6, w: 36 }, ready: true },
  { img: "hairdryer.jpg", alt: "Sports car — side profile study",          n: "Dryer",   x: 61,   y: 12,   w: 30,   ar: "16 / 9", z: 4, tape: { at: 46, r: 2, w: 28 }, ready: true },
  { img: "iron.jpg",      alt: "Claw hammer — head and handle studies", n: "Iron",  x: 4,   y: 52,   w: 32.5, ar: "16 / 9", z: 5, tape: { at: 44, r: 4, w: 26 }, ready: true },
  { img: "kettle.jpg",    alt: "Hair dryer — form and handle studies",   n: "Kettle", x: 37.5, y: 59, w: 18.5,   ar: "4 / 3",  z: 6, tape: { at: 50, r: -4, w: 42 }, ready: true },
  { img: "camera.jpg",    alt: "Sneaker — upper, sole and insole studies", n: "Camera",  x: 56,   y: 42,   w: 22.5, ar: "5 / 6",  z: 7, tape: { at: 30, r: -5, w: 36 }, ready: true },
  { img: "lamp.jpg",      alt: "Portable speaker — form studies with copper band", n: "Lamp",    x: 79.5, y: 50,   w: 17,   ar: "4 / 5",  z: 8, tape: { at: 54, r: 5, w: 48 }, ready: true },
];

function Print({ s }: { s: Snap }) {
  const [failed, setFailed] = useState(false);
  const empty = !s.ready || failed;

  return (
    <figure
      className={`snap rv${empty ? " empty" : ""}`}
      style={
        {
          "--x": `${s.x}%`,
          "--y": `${s.y}%`,
          "--w": `${s.w}%`,
          "--ar": s.ar,
          "--z": s.z,
          "--ta": `${s.tape.at}%`,
          "--tr": `${s.tape.r}deg`,
          "--tw": `${s.tape.w ?? 44}%`,
        } as React.CSSProperties
      }
    >
      <div className="snap-img">
        {!empty && <img src={`/sketches/${s.img}`} alt={s.alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />}
        <div className="snap-ph" aria-hidden={!empty}>
          <span className="n">{s.n}</span>
          <span className="f">sketches/{s.img}</span>
        </div>
      </div>
      <span className="tape" aria-hidden="true" />
    </figure>
  );
}

export default function SketchWall() {
  return (
    <div className="board">
      {SNAPS.map((s) => (
        <Print key={s.img} s={s} />
      ))}
    </div>
  );
}
