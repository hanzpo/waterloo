import type { Sheet } from "./city.ts";
import type { TownTile } from "./types.ts";
import type { MeshStandardMaterial } from "three";
import { Float32BufferAttribute } from "three";
import { streetFaces } from "./city-streets.ts";

// scripts/town writes one file for each city tile. It holds the ground, the
// paint and the furniture that follow from the map data and the road rules.
export async function townTile(key: string, version: string) {
  try {
    const response = await fetch(`/city/town/${key}.json?v=${version}`);
    if (response.ok) return (await response.json()) as TownTile;
  } catch {
    // The plain roads of the base tile still show.
  }
  return undefined;
}

const asphalt = [0.78, 0.76, 0.78],
  concrete = [1.64, 1.62, 1.72],
  white = [4.45, 4.96, 6.03],
  yellow = [4.56, 3.04, 0.46];
// The finish of each kind of ground: its colour against the granular scan.
// Streets, concrete walks and car parks use the road and path materials.
const finish: Record<string, number[]> = {
  5: [1.5, 1.18, 1.06],
  6: [1.02, 0.98, 1.02],
  7: [1.72, 1.6, 1.5],
  8: [1.12, 0.86, 0.62],
  9: [1.64, 1.61, 1.74],
};
const drives: Record<number, number[]> = {
  3: asphalt,
  4: concrete,
  5: [1.5, 1.18, 1.06],
};
const markHeight = 0.033;

// Lists hold steps between points on a 2 cm grid.
function running(list: number[]) {
  const out = list.slice();
  for (let i = 2; i < out.length; i++) out[i] += out[i - 2];
  return out;
}
function line(list: number[], [x, z]: number[]) {
  const points: number[][] = [];
  const flat = running(list);
  for (let i = 0; i < flat.length; i += 2)
    points.push([x + flat[i] / 50, z + flat[i + 1] / 50]);
  return points;
}
const area = (poly: number[] | number[][]) =>
  Array.isArray(poly[0])
    ? (poly as number[][]).map(running)
    : running(poly as number[]);

// The same line moved to its right, with square corners kept parallel.
function beside(points: number[][], offset: number) {
  return points.map(([x, z], i) => {
    const [a, b] = points[Math.max(0, i - 1)],
      [c, d] = points[Math.min(points.length - 1, i + 1)];
    const u = Math.hypot(x - a, z - b) || 1,
      v = Math.hypot(c - x, d - z) || 1;
    let dx = (x - a) / u + (c - x) / v,
      dz = (z - b) / u + (d - z) / v;
    const size = Math.hypot(dx, dz) || 1;
    dx /= size;
    dz /= size;
    const cos = i && i < points.length - 1 ? Math.max(0.6, size / 2) : 1;
    return [x - (dz * offset) / cos, z + (dx * offset) / cos];
  });
}

// The parts of a line from one distance to another.
function part(points: number[][], from: number, to: number) {
  const out: number[][] = [];
  let s = 0;
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [u, v] = points[i];
    const d = Math.hypot(u - x, v - z);
    const a = Math.max(from - s, 0),
      b = Math.min(to - s, d);
    if (b > a) {
      if (!out.length) out.push([x + ((u - x) * a) / d, z + ((v - z) * a) / d]);
      out.push([x + ((u - x) * b) / d, z + ((v - z) * b) / d]);
    }
    s += d;
  }
  return out;
}
const lengthOf = (points: number[][]) =>
  points.reduce(
    (sum, [x, z], i) =>
      i ? sum + Math.hypot(x - points[i - 1][0], z - points[i - 1][1]) : 0,
    0,
  );

// Arrows as boxes and triangles, in metres ahead and to the right.
const stem = (from: number, to: number, side = 0) => [
  [from, side - 0.07],
  [to, side - 0.07],
  [to, side + 0.07],
  [from, side + 0.07],
];
const ahead = [
  stem(-1.6, 0.7),
  [
    [0.7, -0.34],
    [1.75, 0],
    [0.7, 0.34],
  ],
];
const turn = (side: number) => [
  stem(-1.6, 0.75),
  [
    [0.75, -0.07 * side],
    [0.75, 0.42 * side],
    [0.52, 0.42 * side],
    [0.35, 0.07 * side],
  ],
  [
    [0.1, 0.42 * side],
    [1.15, 0.42 * side],
    [0.63, 1.02 * side],
  ],
];
const branch = (side: number) => [
  ...ahead,
  [
    [-0.55, 0.07 * side],
    [-0.05, 0.42 * side],
    [-0.28, 0.42 * side],
    [-0.85, 0.07 * side],
  ],
  [
    [-0.65, 0.42 * side],
    [0.3, 0.42 * side],
    [-0.17, 0.95 * side],
  ],
];
const bar = (side: number) => [
  [-3, -1.15 * side],
  [-2.5, -1.15 * side],
  [3, 1.15 * side],
  [2.5, 1.15 * side],
];
const arrows = [
  turn(-1),
  ahead,
  turn(1),
  branch(-1),
  branch(1),
  [...turn(-1), ...turn(1).slice(1)],
  [bar(1), bar(-1)],
];

export function layTown(
  town: TownTile,
  origin: number[],
  Surface: typeof Sheet,
  flat: boolean,
  road: Sheet,
  path: Sheet,
  material: MeshStandardMaterial,
) {
  const paint = new Surface(material.userData.scale);
  const colours: number[] = [];
  function tint([r, g, b]: number[], shade = 1) {
    while (colours.length < paint.position.length)
      colours.push(r * shade, g * shade, b * shade);
  }
  function worn(colour: number[]) {
    for (let i = colours.length; i < paint.position.length; i += 3) {
      const wear =
        0.86 +
        0.12 *
          Math.sin(paint.position[i] * 0.29 + paint.position[i + 2] * 0.23);
      colours.push(colour[0] * wear, colour[1] * wear, colour[2] * wear);
    }
  }
  function spread(
    sheet: Sheet,
    polys: (number[] | number[][])[],
    height: number,
  ) {
    streetFaces({ surfaces: [polys.map(area)] }, origin, (_, points, faces) => {
      if (flat) {
        const first = sheet.position.length / 3;
        for (const [x, z] of points) sheet.point(x, height, z);
        for (const [a, b, c] of faces)
          sheet.index.push(first + a, first + c, first + b);
      } else
        for (const [a, b, c] of faces)
          sheet.polygon([points[a], points[b], points[c]], height);
    });
  }
  function band(points: number[][], from: number, to: number, y: number) {
    const left = beside(points, from),
      right = beside(points, to);
    for (let i = 1; i < points.length; i++)
      paint.polygon([left[i - 1], left[i], right[i], right[i - 1]], y);
  }

  for (const [kind, polys] of Object.entries(town.ground ?? {})) {
    if (kind === "0" || kind === "2") spread(road, polys, 0.022);
    else if (kind === "1") spread(path, polys, 0.019);
    else {
      spread(paint, polys, 0.021);
      tint(finish[kind]);
    }
  }
  for (const [kind, tone, ring] of town.drives ?? []) {
    spread(paint, [ring], 0.021);
    tint(drives[kind], 0.86 + tone / 360);
  }
  for (const list of town.curbs ?? []) {
    const points = line(list, origin);
    band(points, -0.28, 0, 0.027);
    tint([1.28, 1.36, 1.5]);
    band(points, 0, 0.15, 0.027);
    tint([2.1, 2.3, 2.66]);
  }
  for (const [style, ...list] of town.paint ?? []) {
    const points = line(list, origin);
    if (style === 1 || style === 3) {
      const length = lengthOf(points);
      for (let s = 0; s < length; s += 9) {
        const dash = part(points, s, Math.min(length, s + 3));
        if (dash.length > 1) band(dash, -0.06, 0.06, markHeight);
      }
    } else band(points, -0.06, 0.06, markHeight);
    worn(style < 2 ? yellow : white);
  }
  const [ox, oz] = origin;
  for (const [, sx, sz, ax, az, bx, bz, count, wide] of town.combs ?? []) {
    const length = Math.hypot(bx, bz) || 1;
    const nx = ((-bz / length) * wide) / 200,
      nz = ((bx / length) * wide) / 200;
    for (let i = 0; i < count; i++) {
      const x = ox + (sx + ax * i) / 100,
        z = oz + (sz + az * i) / 100;
      const u = x + bx / 100,
        v = z + bz / 100;
      paint.polygon(
        [
          [x - nx, z - nz],
          [u - nx, v - nz],
          [u + nx, v + nz],
          [x + nx, z + nz],
        ],
        markHeight + 0.002,
      );
    }
    worn(white);
  }
  for (const [sx, sz, ax, az, bx, bz, count] of town.stalls ?? []) {
    const length = Math.hypot(bx, bz);
    const nx = (-bz / length) * 0.05,
      nz = (bx / length) * 0.05;
    for (let i = 0; i <= count; i++) {
      const x = ox + (sx + ax * i) / 100,
        z = oz + (sz + az * i) / 100;
      const u = x + bx / 100,
        v = z + bz / 100;
      paint.polygon(
        [
          [x - nx, z - nz],
          [u - nx, v - nz],
          [u + nx, v + nz],
          [x + nx, z + nz],
        ],
        markHeight,
      );
    }
    worn(white);
  }
  for (const [kind, x, z, u, v] of town.arrows ?? []) {
    for (const shape of arrows[kind])
      paint.polygon(
        shape.map(([a, s]) => [
          ox + x / 50 + (u * a - v * s) / 100,
          oz + z / 50 + (v * a + u * s) / 100,
        ]),
        markHeight + 0.001,
      );
    worn(white);
  }
  for (const [spans, list] of town.track ?? []) track(spans, list);

  // Ties and rails on the ballast. In a street the rails lie flush.
  function track(spans: number[], list: number[]) {
    const points = line(list, origin);
    const length = lengthOf(points);
    const sunk = (s: number) => {
      for (let i = 0; i < spans.length; i += 2)
        if (s > spans[i] / 50 - 0.4 && s < spans[i + 1] / 50 + 0.4) return true;
      return false;
    };
    for (let s = 0.3; s < length; s += 0.62) {
      if (sunk(s)) continue;
      const tie = part(points, s - 0.12, s + 0.12);
      if (tie.length < 2) continue;
      band([tie[0], tie.at(-1)!], -1.28, 1.28, 0.024);
      tint([0.62, 0.47, 0.37], 0.85 + 0.3 * Math.abs(Math.sin(s * 7.3)));
    }
    const cuts = [0, ...spans.map((v) => v / 50), length];
    for (let i = 0; i + 1 < cuts.length; i++) {
      const run = part(points, cuts[i], cuts[i + 1]);
      if (run.length < 2) continue;
      const street = i % 2 === 1;
      if (street) {
        band(run, -1.35, 1.35, 0.0285);
        tint([1.22, 1.2, 1.26]);
      }
      for (const side of [-0.755, 0.755]) {
        if (street) {
          band(run, side - 0.12, side + 0.12, 0.0305);
          tint([0.2, 0.19, 0.2]);
          band(run, side - 0.036, side + 0.036, 0.034);
          tint([1.5, 1.5, 1.6]);
        } else rail(run, side);
      }
    }
  }
  function rail(run: number[][], side: number) {
    const rows = [
      [-0.07, 0.02],
      [-0.034, 0.155],
      [0.034, 0.155],
      [0.07, 0.02],
    ].map(([x, y]) => ({ y, points: beside(run, side + x) }));
    const first = paint.position.length / 3;
    for (const [j, { y, points }] of rows.entries())
      for (const [x, z] of points) {
        paint.point(x, y, z);
        const top = j === 1 || j === 2;
        colours.push(...(top ? [1.9, 1.9, 2] : [0.55, 0.36, 0.26]));
      }
    const n = run.length;
    for (let j = 0; j < 3; j++)
      for (let i = 1; i < n; i++) {
        const a = first + j * n + i;
        paint.index.push(a - 1, a, a + n, a - 1, a + n, a + n - 1);
      }
  }

  const mesh = paint.mesh(material);
  if (mesh) {
    mesh.name = "Town paving and paint";
    mesh.geometry.setAttribute("color", new Float32BufferAttribute(colours, 3));
  }
  return mesh;
}
