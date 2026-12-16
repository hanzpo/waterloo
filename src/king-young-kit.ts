import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import { young } from "./king-young-grade.ts";

export const p = young.point;
export const face = (g: FrontageMesh, a: number[], b: number[]) =>
  g.face(p(...(a as [number])), p(...(b as [number])));
export const plane = (g: FrontageMesh) => g.face(p(0, 0), p(1, 0));

export function split(
  f: Frontage,
  l: number,
  r: number,
  base: number,
  top: number,
  skin: string,
  color?: number | number[],
) {
  f.bays(
    l,
    r,
    base,
    top,
    Math.ceil((r - l) / 4.2),
    Math.ceil((top - base) / 3.25),
    skin,
    0,
    color,
  );
}

export function wall(
  g: FrontageMesh,
  a: number[],
  b: number[],
  top: number,
  skin: string,
  base = -0.07,
  tint?: number | number[],
) {
  const f = face(g, a, b);
  split(f, 0, f.length, base, top, skin, tint);
  if (base < 0) f.stop(0, f.length);
  return f;
}

export function cap(
  g: FrontageMesh,
  ring: number[][],
  h: number,
  texture = "roof",
  tint?: number,
) {
  g.cap(
    ring.map(([r, s]) => p(r, s)),
    h,
    texture,
    tint,
  );
}

// Each opening cuts the street wall all the way back to the glazed surface.
export function shop(
  g: FrontageMesh,
  a: number[],
  b: number[],
  top: number,
  skin: string,
  openings:
    [number, number, string, number, number, number?][] | (string | number)[][],
) {
  const f = face(g, a, b);
  let end = 0;
  function pier(l: number, r: number) {
    if (r - l < 0.001) return;
    split(f, l, r, -0.07, top, skin);
    f.stop(l, r);
  }
  for (const [l, r, glass, sill, head, depth = 0.089] of openings) {
    pier(end, l as number);
    const y = sill || 0.031;
    f.panel(
      l as number,
      r as number,
      y as number | number[],
      head as number | number[],
      glass,
      -depth,
    );
    split(f, l as number, r as number, head as number, top, skin);
    g.wall(
      f.point(l as number),
      f.point(l as number, -depth),
      y as number | number[],
      head as number | number[],
      skin,
      0xb1a89f,
    );
    g.wall(
      f.point(r as number, -depth),
      f.point(r as number),
      y as number | number[],
      head as number | number[],
      skin,
      0xb1a89f,
    );
    f.deck(
      l as number,
      r as number,
      0,
      -depth,
      head as number | number[],
      0x473e35,
    );
    f.deck(
      l as number,
      r as number,
      -depth,
      0,
      y as number | number[],
      sill ? "steel" : "walk",
    );
    if (sill) {
      f.panel(l as number, r as number, -0.07, y as number | number[], skin);
      f.stop(l as number, r as number);
    } else {
      f.stop(l as number, r as number, -depth);
      g.collision(f.point(l as number), f.point(l as number, -depth));
      g.collision(f.point(r as number, -depth), f.point(r as number));
    }
    end = r as number;
  }
  pier(end, f.length);
  return f;
}

export function upper(
  f: Frontage,
  trim: Frontage,
  u: number,
  width: number,
  y: number,
  top: number,
  glass: string,
  sill = 0x72614d,
  tone?: number,
) {
  const a = u - width / 2,
    b = u + width / 2;
  f.panel(a, b, y, top, glass, 0.034, tone);
  trim.box(
    a - 0.066,
    b + 0.066,
    y - 0.077,
    y + 0.014,
    -0.012,
    0.129,
    sill,
    sill,
    true,
  );
}

export function awning(
  g: FrontageMesh,
  f: Frontage,
  l: number,
  r: number,
  base: number,
  high: number,
  reach: number,
  cloth: string,
  valance: string,
  edge = 0.15,
) {
  const q = f.point;
  g.quad(q(l, reach), q(r, reach), q(r), q(l), base, high, cloth);
  g.quad(
    q(r, reach),
    q(l, reach),
    q(l),
    q(r),
    base - 0.048,
    high - 0.048,
    cloth,
    0xaca397,
  );
  for (const [u, d] of [
    [l, 1],
    [r, -1],
  ]) {
    const a = q(u, d > 0 ? 0 : reach),
      b = q(u, d > 0 ? reach : 0);
    const h1 = d > 0 ? high : base,
      h2 = d > 0 ? base : high;
    g.wall(a, b, [h1 - 0.048, h2 - 0.048], [h2, h1], cloth);
  }
  f.box(
    l + 0.013,
    r - 0.013,
    base - edge,
    base - 0.006,
    reach - 0.037,
    reach + 0.012,
    valance,
    cloth,
    true,
  );
}

export function plant(
  g: FrontageMesh,
  x: number,
  z: number,
  w: number,
  d: number,
  y: number,
  height = 0.92,
) {
  const f = plane(g);
  f.box(
    x - w / 2,
    x + w / 2,
    y - 0.08,
    y + height,
    z - d / 2,
    z + d / 2,
    "vents",
    "steel",
    true,
  );
}

// Turning the corner onto Young, the inside edge of the existing walk
// steps around two driveways on the municipal survey.
export function youngWalk(g: FrontageMesh, end: number, rows: number[][]) {
  for (const [l, r, z, h] of rows) {
    const n = Math.ceil((r - l) / 4.1);
    for (let i = 0; i < n; i++) {
      const a = i / n,
        b = (i + 1) / n;
      const u = l + (r - l) * a,
        v = l + (r - l) * b;
      g.quad(
        p(u, z + (h - z) * a),
        p(u, end),
        p(v, end),
        p(v, z + (h - z) * b),
        0.027,
        0.027,
        "walk",
        0xf2ece4,
      );
    }
  }
}

export function paving(
  g: FrontageMesh,
  rows: number[][],
  skin = "walk",
  tint?: number,
  y = skin === "asphalt" ? 0.024 : 0.026,
) {
  for (let i = 1; i < rows.length; i++) {
    const [s, l, r] = rows[i - 1],
      [t, a, b] = rows[i];
    const n = Math.max(1, Math.round((r - l + b - a) / 7.5));
    const m = Math.max(1, Math.round((t - s) / 4.1));
    const at = (u: number, v: number) => {
      const x = v / m,
        k = u / n;
      return p(
        (1 - x) * (l + (r - l) * k) + x * (a + (b - a) * k),
        s + x * (t - s),
      );
    };
    for (let k = 0; k < n; k++)
      for (let j = 0; j < m; j++)
        g.quad(
          at(k, j),
          at(k, j + 1),
          at(k + 1, j + 1),
          at(k + 1, j),
          y,
          y,
          skin,
          tint,
        );
  }
}
