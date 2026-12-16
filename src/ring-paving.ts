// Surface tools for the Davis lay-by, the three-way crossing to E5 and
// William Tutte Way. Coordinates and kerb drops are in the campus frame.
import type { Material, MeshStandardMaterial } from "three";

import type { Build } from "./build.ts";

import { canvas, PI, textures as t } from "./build.ts";
import { ringGrade } from "./ring-grade.ts";
import { drape } from "./paving.ts";
import { curbRun } from "./curb-joins.ts";

export function interpolate(
  a: number[],
  c: number[],
  u: number,
): [number, number] {
  return [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u];
}

export function atZ(
  edge: number[][] | (number[] | undefined)[],
  z: number,
): [number, number] {
  let i = 1;
  while (i < edge.length - 1 && edge[i]![1] < z) i++;
  const a = edge[i - 1]!,
    c = edge[i]!;
  return [a[0] + ((c[0] - a[0]) * (z - a[1])) / (c[1] - a[1]), z];
}

// Returns a line parallel to a surveyed edge. Adjacent lengths meet at
// a mitre. The two ends are square to the first and last tangents.
export function offsetLine(
  edge:
    | number[][]
    | [number, number][]
    | (number[] | undefined)[]
    | (number | number[] | undefined)[]
    | (number[] | [number, number, number | undefined])[],
  d: number,
) {
  function normal(a: any, c: any): [number, number] {
    const dx = c[0] - a[0],
      dz = c[1] - a[1],
      l = Math.hypot(dx, dz);
    return [dz / l, -dx / l];
  }
  return edge.map(([x, z]: any, i): [number, number] => {
    const n = i ? normal(edge[i - 1], edge[i]) : normal(edge[i], edge[1]);
    const m = i + 1 < edge.length ? normal(edge[i], edge[i + 1]) : n;
    const k = d / (1 + n[0] * m[0] + n[1] * m[1]);
    return [x + k * (n[0] + m[0]), z + k * (n[1] + m[1])];
  });
}

// One small atlas, painted once. The lettering is compressed across the
// lane to give it the stretched proportions of a road stencil.
let roadTiles: MeshStandardMaterial;
function markings() {
  if (roadTiles) return roadTiles;
  const m = t.painted.clone();
  m.roughness = 0.9;
  m.metalness = 0;
  m.alphaTest = 0.45;
  m.map = canvas(256, 256, (g) => {
    g.fillStyle = "#e7c26b";
    g.textBaseline = "middle";
    g.textAlign = "center";
    g.font = "900 145px Arial";
    for (const [x, text] of [
      [64, "BUS"],
      [192, "ONLY"],
    ] as [number, string][])
      g.fillText(text, x, 74, 116);
    g.fillStyle = "#f5efe1";
    g.fillRect(4, 132, 120, 120);
    g.fillStyle = "#38699b";
    g.fillRect(7, 135, 114, 114);
    g.strokeStyle = g.fillStyle = "#f5efe1";
    g.lineWidth = 7;
    g.beginPath();
    g.arc(54, 210, 25, 0.28, 4.15);
    g.stroke();
    g.beginPath();
    g.arc(51, 157, 9, 0, PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(52, 168);
    g.lineTo(57, 199);
    g.lineTo(82, 199);
    g.lineTo(94, 222);
    g.lineTo(103, 218);
    g.stroke();
    g.beginPath();
    g.moveTo(55, 184);
    g.lineTo(76, 184);
    g.stroke();
    // Laurel Trail walking and cycling symbols share the last tile.
    g.lineWidth = 4;
    for (const x of [163, 220]) {
      g.beginPath();
      g.arc(x, 227, 15, 0, PI * 2);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(163, 227);
    g.lineTo(175, 206);
    g.lineTo(209, 206);
    g.lineTo(188, 227);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.moveTo(188, 227);
    g.lineTo(172, 199);
    g.lineTo(166, 199);
    g.moveTo(220, 227);
    g.lineTo(205, 196);
    g.lineTo(215, 196);
    g.stroke();
    g.beginPath();
    g.arc(193, 144, 7, 0, PI * 2);
    g.fill();
    g.lineCap = "round";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(176, 188);
    g.lineTo(187, 170);
    g.lineTo(194, 156);
    g.lineTo(200, 168);
    g.lineTo(209, 170);
    g.moveTo(194, 156);
    g.lineTo(181, 160);
    g.lineTo(176, 170);
    g.moveTo(187, 170);
    g.lineTo(200, 187);
    g.stroke();
  });
  m.map.anisotropy = 4;
  roadTiles = m;
  return m;
}
export function ringPaving(b: Build, ground = ringGrade) {
  function paint(c: number) {
    const m = t.painted.clone();
    m.color.set(c);
    m.metalness = 0.015;
    m.roughness = 0.89;
    m.polygonOffset = true;
    m.polygonOffsetFactor = -1;
    m.polygonOffsetUnits = -1;
    return m;
  }
  const white = paint(0xe5e3da),
    yellow = paint(0xd5a546),
    stencil = markings();
  function slab(p: any, material = t.road, h = 0.014) {
    drape(b, p, h, material);
  }
  function band(
    a: [number, number][] | number[][] | (number[] | undefined)[],
    c: [number, number][] | number[][] | (number[] | undefined)[],
    m?: MeshStandardMaterial,
    h?: number,
  ) {
    for (let i = 1; i < a.length; i++)
      slab([a[i - 1], a[i], c[i], c[i - 1]], m, h);
  }
  function stripe(
    edge: number[][] | (number[] | undefined)[] | [number, number][],
    width = 0.101,
    m = yellow,
    h = 0.022,
  ) {
    band(offsetLine(edge, -width * 0.5), offsetLine(edge, width * 0.5), m, h);
  }
  function line(a: any, c: any, w: number, m = white, h = 0.025) {
    stripe([a, c], w, m, h);
  }
  function decal(
    x: number,
    z: number,
    angle: number,
    w: number,
    l: number,
    tile: number,
    h = 0.04,
    atlas = stencil,
  ) {
    const s = Math.sin(angle),
      c = Math.cos(angle);
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([u, v]) => [
      x + (u * w * c + v * l * s) * 0.5,
      z + (v * l * c - u * w * s) * 0.5,
    ]);
    drape(
      {
        floor(p: number[][], h: number, m: any) {
          this.face(
            p.map(([x, z]) => [x, h, z]),
            m,
            p,
            [0, 2, 1, 0, 3, 2],
          );
        },
        face(p: number[][], m: Material, uv: number[][], index: number[]) {
          const coords = uv.map(([X, Z]): [number, number] => [
            ((tile % 2) + 0.5 - ((X - x) * c - (Z - z) * s) / w) * 0.5,
            (1.5 - Math.floor(tile / 2) + ((X - x) * s + (Z - z) * c) / l) *
              0.5,
          ]);
          b.face(p, m, coords, index);
        },
      },
      corners,
      h,
      atlas,
    );
  }

  // Recess the gutter a little below the rolled concrete nose. The back
  // returns to paving level, with flush profiles at the shared crossings.
  // Each station can lower the upstand independently of its neighbours.
  function curb(edge: any, side: any, back = 0.182) {
    const submit = curbRun(b, side > 0);
    const profile = [-0.272, -0.013, 0.021, 0.044, back, back + 0.003];
    const edges = profile.map((d) => offsetLine(edge, side * d));
    const station = (i: number) => edges.map((e) => e[i]);
    const grade = ([x, z]: number[]) => ground(x, z) ?? 0;
    function vertex(row: number[][], k: number, h: number) {
      const p = row[k],
        rise = [0.027, 0.029, h - 0.009, h, h, -0.012][k];
      return [p[0], grade(p) + rise, p[1]];
    }
    function panel(
      a: [number, number][],
      c: [number, number][],
      low: number,
      high: number,
      v: number,
      length: number,
    ) {
      // A kerb can cross a grade break between two surveyed stations.
      // Only split where the chord starts to pull away from the paving.
      if (
        length > 0.28 &&
        [0, 4].some(
          (k) =>
            Math.abs(
              grade(a[k]) +
                grade(c[k]) -
                2 * grade(interpolate(a[k], c[k], 0.5)),
            ) > 0.009,
        )
      ) {
        const mid = a.map((p, i) => interpolate(p, c[i], 0.5)),
          h = (low + high) * 0.5;
        panel(a, mid, low, h, v, length * 0.5);
        panel(mid, c, h, high, v + length * 0.5, length * 0.5);
        return;
      }
      const faces: any[] = [];
      let u = 0;
      for (let k = 1; k < profile.length; k++) {
        const p = vertex(a, k - 1, low),
          q = vertex(a, k, low);
        const end = u + Math.hypot(profile[k] - profile[k - 1], q[1] - p[1]);
        faces.push([
          [p, vertex(c, k - 1, high), vertex(c, k, high), q],
          [
            [u, v],
            [u, v + length],
            [end, v + length],
            [end, v],
          ],
        ]);
        u = end;
      }
      submit(faces);
    }
    let v = 0;
    for (let i = 1; i < edge.length; i++) {
      const a = edge[i - 1],
        c = edge[i],
        length = Math.hypot(c[0] - a[0], c[1] - a[1]);
      panel(
        station(i - 1),
        station(i),
        a[2] ?? 0.104,
        c[2] ?? 0.104,
        v,
        length,
      );
      v += length;
    }
  }
  return { slab, band, stripe, line, decal, curb, white, yellow, stencil };
}
