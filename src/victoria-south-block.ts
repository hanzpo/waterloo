import type { Frontage, FrontageMesh, Skin } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";
import type { Site } from "./victoria-south-plan.ts";

export interface Building {
  ring: number[][];
  address: Site[2];
  entry: number;
  door: number;
  street: number;
  levels: number;
  finish: Site[7];
  style: Site[8];
  main: FrontageMesh;
  trim: FrontageMesh;
  road: GroundSheet;
  path: GroundSheet;
  side(i: number, mesh?: FrontageMesh): Frontage;
}

export const charcoal = 0x33353a,
  ivory = 0xe8e4da;

export function panel(
  f: Frontage,
  x: number,
  w: number,
  y: number,
  h: number,
  skin: Skin,
  d = 0.046,
  tint?: number,
) {
  f.panel(x - w / 2, x + w / 2, y, y + h, skin, d, tint);
}

export function plant(
  f: Frontage,
  u: number,
  z: number,
  y: number,
  width = 1.65,
) {
  f.box(
    u - width / 2,
    u + width / 2,
    y - 0.025,
    y + 0.82,
    z - 0.75,
    z + 0.75,
    "vent",
    0x95948f,
    true,
  );
  f.deck(
    u - width * 0.39,
    u + width * 0.39,
    z - 0.64,
    z + 0.64,
    y + 0.834,
    "louvre",
  );
}

export function upright(
  f: Frontage,
  x: number,
  y: number,
  d: number,
  half: number,
  skin: Skin,
) {
  f.box(x - half, x + half, -0.04, y, d - half, d + half, skin, skin, true);
  f.stop(x, x, d, half, -0.09, y);
}

export function sign(
  mesh: FrontageMesh,
  base: number[],
  end: number[],
  w: number,
  y: number,
  h: number,
  skin: string,
  frame = charcoal,
) {
  const f = mesh.face(base, end);
  for (const x of [-0.37 * w, 0.37 * w]) upright(f, x, y, 0, 0.072, frame);
  f.box(
    -w / 2 - 0.043,
    w / 2 + 0.043,
    y,
    y + h + 0.08,
    -0.118,
    0.118,
    frame,
    frame,
    true,
  );
  panel(f, 0, w, y + 0.04, h, skin, 0.131);
  panel(f, 0, -w, y + 0.04, h, skin, -0.131);
  f.stop(-w / 2, w / 2, 0, 0.12, y, y + h + 0.08);
}

export function flat(
  p: Building,
  h: number,
  skin: string,
  tint: number,
  roof = 0xe2e2df,
) {
  for (let i = 0; i < p.ring.length; i++) {
    const f = p.side(i);
    f.bays(
      0,
      f.length,
      -0.06,
      h,
      Math.ceil(f.length / 5.85),
      Math.ceil(h / 4.7),
      skin,
      0,
      tint,
    );
    f.panel(0, f.length, h - 0.13, h, charcoal, 0.012);
  }
  p.main.cap(p.ring, h, "roof", roof);
}
