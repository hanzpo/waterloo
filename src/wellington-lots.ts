import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";

export interface Parcel {
  main: FrontageMesh;
  ring: number[][];
  side(i: number): Frontage;
}

export function shell(p: Parcel, h: number, skin: string, tint = 0xffffff) {
  p.ring.forEach((_, i) => {
    const f = p.side(i);
    const n = Math.ceil(f.length / 7);
    f.bays(0, f.length, -0.35, h - 0.23, n, Math.ceil(h / 6), skin, 0, tint);
    f.panel(0, f.length, h - 0.23, h, 0x47484a);
  });
  p.main.cap(p.ring, h, "roof");
}

export function rectangle(
  axis: Frontage,
  x: number,
  z: number,
  width: number,
  depth: number,
) {
  return [
    axis.point(x, -z),
    axis.point(x + width, -z),
    axis.point(x + width, -z - depth),
    axis.point(x, -z - depth),
  ];
}

export function plant(
  main: FrontageMesh,
  axis: Frontage,
  y: number,
  x: number,
  z: number,
  w = 2,
  d = 2,
  h = 1,
) {
  const corners = rectangle(axis, x, z, w, d);
  corners.forEach((a, i) => {
    const f = main.face(a, corners[(i + 1) % 4]);
    f.panel(0, f.length, y, y + h, i % 2 ? "ribs" : "vent");
  });
  axis.deck(x, x + w, -z - d, -z, y + h, 0x9e9c96);
}

export function door(
  f: Frontage,
  x = f.length / 2,
  number?: string,
  skin = "door",
) {
  f.panel(x - 1.04, x + 1.04, -0.03, 2.55, skin, 0.085);
  if (number) f.panel(x - 0.51, x + 0.51, 2.56, 3.17, number, 0.09);
}

// The generated side doors at 321, 379 and 385 open into neighbouring walls.
export function wellingtonEntry(origin: number[], id: number) {
  if (origin[1] !== 3200) return;
  if (origin[0] === 3200 && id === 1441979499) return [1, 0.5];
  if (origin[0] !== 3600) return;
  if (id === 2660248661) return [7, 0.5];
  return id === 2972922879 ? [3, 0.25] : undefined;
}
