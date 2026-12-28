import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";

export type Site = {
  ring: number[][];
  main: FrontageMesh;
  trim: FrontageMesh;
  road: GroundSheet;
  path: GroundSheet;
  side(i: number, mesh?: FrontageMesh): Frontage;
};
export type Building = (p: Site) => number;
export const charcoal = 0x303639,
  steel = 0xafb7b8;

export function walls(p: Site, h: number, skin: string, tone: number) {
  for (let i = 0; i < p.ring.length; i++) {
    const s = p.side(i),
      w = s.length;
    s.bays(
      0,
      w,
      -0.08,
      h,
      Math.ceil(w / 5.5),
      Math.ceil(h / 4.8),
      skin,
      0,
      tone,
    );
    s.panel(0, w, h - 0.17, h, charcoal, 0.013);
    if (w > 1) s.panel(0.03, w - 0.03, 0.02, 0.36, "concrete", 0.015, 0xb8b4a9);
  }
  p.main.cap(p.ring, h, "roof", 0xbebebd);
}
export function stamp(
  s: Frontage,
  u: number,
  w: number,
  y: number,
  h: number,
  image: string,
  d = 0.05,
  tint?: number,
) {
  s.panel(u - w / 2, u + w / 2, y, y + h, image, d, tint);
}
export function plant(f: Frontage, u: number, d: number, y: number, r = 1) {
  f.box(
    u - r,
    u + r,
    y - 0.05,
    y + 0.83,
    d - 0.86,
    d + 0.86,
    "grate",
    "panel",
    true,
  );
  f.deck(
    u - r * 0.76,
    u + r * 0.76,
    d - 0.68,
    d + 0.68,
    y + 0.848,
    "grate",
    0x76756f,
  );
}
export function pole(
  f: Frontage,
  u: number,
  d: number,
  h: number,
  r = 0.076,
  tone = steel,
) {
  f.box(u - r, u + r, -0.055, h, d - r, d + r, tone, tone, true);
  f.stop(u, u, d, r, -0.1, h);
}
export function blade(
  f: Frontage,
  w: number,
  y: number,
  h: number,
  skin: string,
  frame = charcoal,
) {
  const a = -w / 2,
    b = w / 2;
  f.box(
    a - 0.04,
    b + 0.04,
    y - 0.04,
    y + h + 0.04,
    -0.165,
    0.165,
    frame,
    frame,
    true,
  );
  f.panel(a, b, y, y + h, skin, 0.181);
  f.panel(b, a, y, y + h, skin, -0.181);
  f.stop(a, b, 0, 0.177, y, y + h);
}
export function walk(f: Frontage, x: number, width: number, reach: number) {
  f.deck(x - width / 2, x + width / 2, 0, reach, 0.042, "sidewalk");
}
