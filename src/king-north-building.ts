import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
const neutral = [0xffffff, 0xe9eaea, 0xf8f6f2, 0xf2f3ed];

export function strip(
  f: Frontage,
  low: number,
  high: number,
  skin: string,
  pitch = 6,
  tint?: number[] | number,
  rows: number | number[][] = 1,
  offset = 0,
) {
  const count = Math.max(1, Math.round(f.length / pitch));
  f.bays(0, f.length, low, high, count, rows as number, skin, offset, tint);
}

export function shell(
  ctx: { mesh: FrontageMesh; trim: FrontageMesh },
  outline: number[][],
  top: number,
  draw: (f: Frontage, i: number, y: number, top: number) => void,
  base = -0.04,
  roof = "roof",
) {
  const { mesh } = ctx;
  const sides: Frontage[] = [];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    if (base < 0) mesh.collision(a, b);
    const f = mesh.face(a, b);
    sides.push(f);
    draw(f, i, base, top - 0.12);
    f.panel(0, f.length, top - 0.12, top, "metal", 0, 0xc0c3c0);
  }
  mesh.cap(outline, top, roof);
  return sides;
}

export function glass(
  f: Frontage,
  low: number,
  high: number,
  skin = "show",
  pitch = 5.4,
  rows = 1,
) {
  strip(f, low, high, skin, pitch, neutral, rows);
}

export function entrance(
  f: Frontage,
  centre: number,
  width = 2.6,
  high = 2.95,
  skin = "chrome",
) {
  f.panel(centre - width / 2, centre + width / 2, 0.035, high, skin, 0.045);
}

export function board(
  f: Frontage,
  centre: number,
  width: number,
  low: number,
  high: number,
  skin: string,
  depth = 0.052,
) {
  f.panel(centre - width / 2, centre + width / 2, low, high, skin, depth);
}

export function pier(
  f: Frontage,
  x: number,
  d: number,
  width: number,
  height: number,
  skin: string | number = "metal",
) {
  const r = width / 2;
  f.box(x - r, x + r, -0.025, height, d - r, d + r, skin, skin, true);
  f.stop(x, x, d, r * 1.12);
}

export function porch(
  f: Frontage,
  x: number,
  width: number,
  projection: number,
  height: number,
  skin = "clad",
  depth = 0.38,
) {
  const a = x - width / 2,
    b = x + width / 2;
  f.box(a, b, height, height + depth, -0.03, projection, skin, "metal");
  for (const u of [a + 0.38, b - 0.38])
    pier(f, u, projection - 0.54, 0.34, height + 0.04);
}

export function plant(
  ctx: { mesh: FrontageMesh; trim: FrontageMesh },
  f: Frontage,
  x: number,
  depth: number,
  height: number,
  width = 3.4,
  rise = 1.16,
) {
  const a = f.point(x - width / 2, -depth),
    b = f.point(x + width / 2, -depth);
  const side = ctx.trim.face(a, b);
  side.box(
    0,
    width,
    height - 0.06,
    height + rise,
    -1.9,
    0,
    "louvres",
    "rib",
    true,
  );
  side.deck(
    0.11,
    width - 0.11,
    -1.74,
    -0.15,
    height + rise + 0.04,
    "louvres",
    0x9b9f9b,
  );
}

export function shutters(
  f: Frontage,
  count: number,
  high = 3.8,
  style = "garage",
  width = 4.1,
) {
  const pitch = f.length / count;
  for (let i = 0; i < count; i++)
    board(
      f,
      pitch * (i + 0.5),
      Math.min(width, pitch - 0.38),
      0.04,
      high,
      style,
      0.04,
    );
}

export function monument(
  ctx: { mesh: FrontageMesh; trim: FrontageMesh },
  a: number[],
  b: number[],
  face: string,
  low: number,
  high: number,
  pole = 0.42,
  skin: string | number = "metal",
) {
  const f = ctx.mesh.face(a, b),
    w = f.length;
  pier(f, w / 2, 0, pole, low + 0.12, skin);
  f.box(0, w, low, high, -0.18, 0.18, face, skin);
  f.panel(w, 0, low, high, face, -0.18);
  return f;
}

export function gable(
  mesh: FrontageMesh,
  [a, b, c, d]: number[][],
  base: number,
  peak: number,
  tint: number,
) {
  const blend = (p: number[], q: number[]): [number, number] => [
    p[0] * 0.504 + q[0] * 0.496,
    p[1] * 0.504 + q[1] * 0.496,
  ];
  const u = blend(a, d),
    v = blend(b, c),
    w = blend(c, b),
    x = blend(d, a);
  mesh.quad(a, b, v, u, base, peak, "rib", tint);
  mesh.quad(c, d, x, w, base, peak, "rib", tint);
  mesh.quad(b, c, w, v, base, peak, "rib", tint);
  mesh.quad(d, a, u, x, base, peak, "rib", tint);
  mesh.cap([u, v, w, x], peak, "metal", tint);
}
