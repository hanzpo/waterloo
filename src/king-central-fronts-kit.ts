import type { GroundSheet } from "./types.ts";
import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import { point } from "./king-central-fronts-grade.ts";

export const light = 0xe6dfd1;
export const iron = 0x343333;

export function boxRing(
  l: number,
  r: number,
  n: number,
  s: number,
): [number[], number[], number[], number[]] {
  return [point(l, n), point(l, s), point(r, s), point(r, n)];
}

export function walls(
  g: FrontageMesh,
  ring: number[][],
  y: number,
  top: number,
  skin: string,
  color?: number,
  solid = true,
) {
  return ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      f = g.face(a, b);
    f.bays(
      0,
      f.length,
      y,
      top,
      Math.ceil(f.length / 4.3),
      Math.ceil((top - y) / 3.35),
      skin,
      0,
      color,
    );
    if (solid) f.stop(0, f.length);
    return f;
  });
}

export function shell(
  g: FrontageMesh,
  ring: number[][],
  top: number,
  skin: string,
  color?: number,
) {
  const sides = walls(g, ring, -0.048, top, skin, color);
  g.cap(ring, top, "roof");
  return sides;
}

export function deck(
  g: FrontageMesh,
  [height, points]: (number | number[][])[],
) {
  g.cap(
    (points as number[][]).map(([r, s]: number[]) => point(r, s)),
    height as number,
    "lot",
  );
}

export function apron(
  sheet: GroundSheet,
  [height, points]: (number | number[][])[],
) {
  sheet.polygon(
    (points as number[][]).map(([r, s]: number[]) => point(r, s)),
    height as number,
  );
}

export function plinth(
  g: FrontageMesh,
  l: number,
  r: number,
  n: number,
  s: number,
  base: number,
  top: number,
  skin: string,
  cap = skin,
) {
  const ring = boxRing(l, r, n, s);
  walls(g, ring, base, top, skin, undefined, false);
  g.cap(ring, top, cap);
}

function hipped(
  g: FrontageMesh,
  ring: number[][],
  eave: number[][],
  crest: number[][],
  y: number,
  top: number,
  color: number,
  trim = light,
) {
  const hood = eave.map(([u, s]) => point(u, s));
  const ridge = crest.map(([u, s]) => point(u, s));
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    g.quad(ring[i], ring[j], hood[j], hood[i], y, y, trim);
    g.wall(hood[i], hood[j], y, y + 0.14, trim);
    g.quad(
      hood[i],
      hood[j],
      ridge[j],
      ridge[i],
      y + 0.14,
      top,
      "shingles",
      color,
    );
  }
  g.cap(ridge, top, "shingles", color);
}

export function hip(
  g: FrontageMesh,
  l: number,
  r: number,
  n: number,
  s: number,
  y: number,
  top: number,
  color: number,
  trim: number,
  over = 0.29,
) {
  const mid = (l + r) / 2,
    cross = (n + s) / 2;
  const d = Math.min(r - l, s - n) * 0.46;
  const a = Math.min(l + d, mid - 0.06),
    b = Math.min(n + d, cross - 0.06);
  hipped(
    g,
    boxRing(l, r, n, s),
    [
      [l - over, n - over],
      [l - over, s + over],
      [r + over, s + over],
      [r + over, n - over],
    ],
    [
      [a, b],
      [a, n + s - b],
      [l + r - a, n + s - b],
      [l + r - a, b],
    ],
    y,
    top,
    color,
    trim,
  );
}

export function gable(
  g: FrontageMesh,
  f: Frontage,
  back: number,
  y: number,
  top: number,
  skin: string,
  color: number,
  trim = light,
  over = 0.23,
) {
  const p = f.point,
    w = f.length,
    m = w / 2;
  const slope = (top - y) / (m + over);
  const foot = y + over * slope;
  for (const [a, b, ha, hb] of [
    [0, m, foot, top],
    [m, w, top, foot],
  ]) {
    g.wall(p(a), p(b), y, [hb, ha], skin);
    g.wall(p(b, -back), p(a, -back), y, [ha, hb], skin);
  }
  for (const [a, b, ha, hb] of [
    [-over, m, y, top],
    [m, w + over, top, y],
  ]) {
    const A = p(a, over),
      B = p(b, over),
      C = p(b, -back - over),
      D = p(a, -back - over);
    g.quad(
      A,
      B,
      C,
      D,
      [ha + 0.12, hb + 0.12],
      [hb + 0.12, ha + 0.12],
      "shingles",
      color,
    );
    g.quad(D, C, B, A, [ha, hb], [hb, ha], trim);
    g.wall(A, B, [ha, hb], [hb + 0.12, ha + 0.12], trim);
    g.wall(C, D, [hb, ha], [ha + 0.12, hb + 0.12], trim);
  }
  g.wall(p(-over, -back - over), p(-over, over), y, y + 0.12, trim);
  g.wall(p(w + over, over), p(w + over, -back - over), y, y + 0.12, trim);
}

export function sash(
  f: Frontage,
  u: number,
  y: number,
  w: number,
  h: number,
  type = "sash",
  tint?: number,
  t?: Frontage,
) {
  const l = u - w / 2,
    r = u + w / 2;
  f.panel(l, r, y, y + h, type, 0.024, tint);
  if (t) t.box(l - 0.072, r + 0.072, y - 0.098, y, 0, 0.117, "stone", light);
}

export function vents(g: FrontageMesh, r: number, s: number, y: number) {
  plinth(
    g,
    r - 0.86,
    r + 0.86,
    s - 0.63,
    s + 0.63,
    y - 0.025,
    y + 0.76,
    "vents",
    "fan",
  );
}

export function bays(
  f: Frontage,
  count: number,
  y: number,
  height: number,
  type: string,
  width = 1.06,
) {
  for (let i = 0; i < count; i++) {
    const shade = [0xf8f7f2, 0xeee4d8, 0xded9d4][i % 3];
    sash(f, ((i + 0.5) * f.length) / count, y, width, height, type, shade);
  }
}

export function rail(
  f: Frontage,
  start: number,
  end: number,
  y: number,
  height = 1.04,
  color = iron,
) {
  const n = Math.ceil((end - start) / 2.09);
  for (let i = 0; i <= n; i++) {
    const a = start + ((end - start) * i) / n;
    f.box(
      a - 0.036,
      a + 0.036,
      y,
      y + height,
      -0.036,
      0.036,
      color,
      color,
      true,
    );
  }
  f.box(
    start - 0.052,
    end + 0.052,
    y + height,
    y + height + 0.058,
    -0.04,
    0.04,
    color,
    color,
    true,
  );
  f.stop(start, end, 0, 0.05, -0.15, y + height + 0.058);
}
