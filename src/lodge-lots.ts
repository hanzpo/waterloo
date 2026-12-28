import type { Frontage, FrontageMesh, Skin } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";
import { asphalt } from "./king-weber-lots.ts";

export type Parcel = {
  main: FrontageMesh;
  trim: FrontageMesh;
  road: GroundSheet;
  ring: number[][];
  side(i: number, mesh?: FrontageMesh): Frontage;
  opening(i: number, clearance: number): void;
};

export const dark = 0x292d30,
  coping = 0xc6c6bf;

export function shell(
  p: Parcel,
  h: number,
  skin: string,
  tint: number,
  omit: number[] = [],
) {
  p.ring.forEach((_, i) => {
    if (omit.includes(i)) return;
    const f = p.side(i);
    f.bays(
      0,
      f.length,
      -0.075,
      h,
      Math.ceil(f.length / 4.3),
      Math.ceil(h / 4.4),
      skin,
      0,
      tint,
    );
    f.panel(0.02, f.length - 0.02, 0.02, 0.24, "sill", 0.012, 0xb7afa6);
    f.panel(0.02, f.length - 0.02, h - 0.11, h, dark, 0.014);
  });
  p.main.cap(p.ring, h, "roof", 0xc7c7c4);
}

export function plant(f: Frontage, x: number, d: number, y: number, w = 1.65) {
  const a = x - w / 2,
    b = x + w / 2;
  f.box(a, b, y - 0.05, y + 0.78, d - 0.82, d + 0.82, "vent", 0xa29f96, true);
  f.deck(a + 0.17, b - 0.17, d - 0.58, d + 0.58, y + 0.795, "vent", 0x8b8f93);
}

export function decal(
  f: Frontage,
  x: number,
  w: number,
  y: number,
  h: number,
  skin: string,
  d = 0.06,
) {
  f.panel(x - w / 2, x + w / 2, y, y + h, skin, d);
}

export function canopy(
  p: Parcel,
  f: Frontage,
  l: number,
  r: number,
  y: number,
  h: number,
  d: number,
  skin: Skin,
  tint: number,
) {
  const a = f.point(l, d),
    b = f.point(r, d),
    c = f.point(r),
    e = f.point(l);
  p.main.quad(a, b, c, e, y, y + h, skin, tint);
  p.main.wall(e, a, y, [y, y + h], skin, tint);
  p.main.wall(b, c, y, [y + h, y], skin, tint);
  f.deck(l, r, d, 0, y, 0x383b39);
  f.panel(l, r, y - 0.07, y + 0.04, dark, d + 0.015);
}

export function pylon(
  f: Frontage,
  w: number,
  y: number,
  h: number,
  skin: string,
  frame = dark,
  padding = 0,
) {
  const l = -w / 2,
    r = w / 2;
  f.box(
    l - 0.04,
    r + 0.04,
    y - 0.035,
    h + 0.035,
    -0.128,
    0.128,
    frame,
    frame,
    true,
  );
  f.panel(l, r, y + padding, h - padding, skin, 0.142);
  f.panel(r, l, y + padding, h - padding, skin, -0.142);
  f.stop(l, r, 0, 0.14, y, h);
}

export function post(
  f: Frontage,
  u: number,
  h: number,
  w = 0.085,
  skin: Skin = dark,
  d = 0,
) {
  f.box(u - w, u + w, -0.08, h, d - w, d + w, skin, skin, true);
  f.stop(u, u, d, w, -0.1, h);
}

export function lot(p: Parcel, points: number[][]) {
  p.road.polygon(points, asphalt);
}

export function lamp(f: Frontage, u: number, d: number, h: number) {
  post(f, u, h, 0.066, dark, d);
  f.box(
    u - 0.65,
    u + 0.65,
    h - 0.16,
    h - 0.06,
    d - 0.04,
    d + 0.04,
    dark,
    dark,
    true,
  );
  for (const x of [u - 0.71, u + 0.71]) {
    f.box(
      x - 0.26,
      x + 0.26,
      h - 0.19,
      h,
      d - 0.18,
      d + 0.18,
      0x565759,
      dark,
      true,
    );
    f.deck(x - 0.2, x + 0.2, d + 0.15, d - 0.15, h - 0.2, 0xe6e5cf);
  }
}
