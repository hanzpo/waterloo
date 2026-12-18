import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
export const charcoal = 0x393738;

export function frame(x: number, z: number, dx: number, dz: number) {
  return (u: number, v: number): [number, number] => [
    x + u * dx - v * dz,
    z + v * dx + u * dz,
  ];
}

// City Buildings contours run clockwise. Number the elevations in the same
// order, reading each one left to right from the outside.
export function shell(
  mesh: FrontageMesh,
  point: (u: number, v: number) => [number, number],
  contour: number[][],
  roof: number,
  coping: number,
  skin: string,
  trim = charcoal,
) {
  const ring = contour.map(([u, v]) => point(u, v));
  mesh.cap(ring, roof, "felt");
  return ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      f = mesh.face(b, a);
    const brick = skin === "brick" || skin === "buff";
    const n = Math.max(1, Math.round(f.length / (brick ? 3.34 : 4.9)));
    f.bays(0, f.length, -0.15, coping - 0.13, n, brick ? 2 : 1, skin);
    f.panel(0, f.length, coping - 0.13, coping, trim);
    f.panel(f.length, 0, roof, coping, 0x666461);
    mesh.collision(b, a);
    return f;
  });
}

export function equipment(
  mesh: FrontageMesh,
  point: (u: number, v: number) => [number, number],
  roof: number,
  boxes: number[][],
) {
  for (const [x, z, w, d, h] of boxes) {
    const a = mesh.face(point(x - w / 2, z), point(x + w / 2, z));
    a.box(0, w, roof - 0.09, roof + h, -d / 2, d / 2, "ac", "louvre", true);
    a.deck(0, w, -d / 2, d / 2, roof + h + 0.034, "fan");
  }
}

export function glazing(
  f: Frontage,
  l: number,
  r: number,
  bottom: number,
  top: number,
  skin: string,
  d = 0.064,
) {
  f.bays(l, r, bottom, top, Math.max(1, Math.round((r - l) / 4)), 1, skin, d);
}

export function storefront(
  f: Frontage,
  l: number,
  r: number,
  middle: number,
  door: string,
  glass: string,
  h = 2.97,
) {
  glazing(f, l, middle - 1.07, 0.23, h, glass);
  f.panel(middle - 1.07, middle + 1.07, 0.005, h, door, 0.064);
  glazing(f, middle + 1.07, r, 0.23, h, glass);
}

export function canopy(
  mesh: FrontageMesh,
  f: Frontage,
  l: number,
  r: number,
  eave: number,
  top: number,
  depth: number,
  skin: string,
  trim: number,
) {
  mesh.quad(
    f.point(l, depth),
    f.point(r, depth),
    f.point(r),
    f.point(l),
    eave,
    top,
    skin,
  );
  f.panel(l, r, eave - 0.17, eave, trim, depth);
  mesh.wall(f.point(l), f.point(l, depth), eave - 0.17, [eave, top], trim);
  mesh.wall(f.point(r, depth), f.point(r), eave - 0.17, [top, eave], trim);
  f.deck(l, r, depth, 0, eave - 0.17, trim);
}

export function service(f: Frontage, x: number) {
  f.panel(x - 0.52, x + 0.52, 0.01, 2.21, "service", 0.057);
}
