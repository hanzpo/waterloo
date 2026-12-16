import type { Car, GroundSheet } from "./types.ts";
import type { MeshStandardMaterial } from "three";
import type { StreetTile } from "./types.ts";
import { allenPlatform } from "./allen-platform.ts";
import { wayID } from "./city-plan.ts";
import { Float32BufferAttribute, ShapeUtils, Vector2 } from "three";
import { asset } from "./asset.ts";
import keys from "./street-tiles.json" with { type: "json" };

const streets = new Set(keys);

export async function streetTile(key: string) {
  if (!streets.has(key)) return;
  try {
    const response = await fetch(asset("/city/streets/" + key + ".json"));
    if (response.ok) return await response.json();
  } catch {
    // An unavailable detail file must never hide the base city or roads.
  }
}

export function streetWidths(rows: number[][], detail?: StreetTile) {
  if (!detail) return;
  const byLine = new Map(detail.ways as any);
  return rows.map((r) => ((byLine.get(wayID(r)) || 0) as any) / 100);
}

// Drop straight-through vertices on the exact survey grid first. Rounding
// can turn a straight curb into a sliver or flip a narrow parking stripe.
export function streetFaces(
  detail: StreetTile,
  [x, z]: number[],
  draw: (layer: any, points: any, triangles: number[][]) => void,
) {
  function ring(flat: number[] | number[][]) {
    const points: Vector2[] = [];
    for (let i = 0; i < flat.length; i += 2) {
      const u = flat[i],
        v = flat[i + 1];
      const a = i ? i - 2 : flat.length - 2;
      const b = i + 2 === flat.length ? 0 : i + 2;
      if (
        ((u as number) - (flat[a] as number)) *
          ((flat[b + 1] as number) - (v as number)) ===
        ((v as number) - (flat[a + 1] as number)) *
          ((flat[b] as number) - (u as number))
      )
        continue;
      points.push(
        new Vector2(
          Math.fround(x + (u as number) / 50),
          Math.fround(z + (v as number) / 50),
        ),
      );
    }
    return points;
  }
  for (const [layer, polys] of detail.surfaces!.entries()) {
    for (const poly of polys) {
      const rings = Array.isArray(poly[0]) ? poly.map(ring) : [ring(poly)];
      const triangles = ShapeUtils.triangulateShape(rings[0], rings.slice(1));
      const points = rings.flat().map((p) => [p.x, p.y]);
      draw(layer, points, triangles);
    }
  }
}

// Height above the ground mesh and diffuse reflectance relative to the
// granular scan. Gutters, curb lips, both paint colours and cycle dividers
// share one material and one draw per tile.
const finish = [
  [0.022],
  [0.019],
  [0.028, 1.59, 1.79, 2.05],
  [0.055, 2.48, 2.73, 3.2],
  [0.033, 4.45, 4.96, 6.03],
  [0.033, 4.56, 3.04, 0.46],
  [0.057, 3.06, 3.32, 3.92],
  [0.061, 1.91, 1.86, 1.98],
  [0.068, 3.32, 3.36, 3.84],
  [0.069, 0.88, 2.56, 1.06],
  [0.033, 0.88, 2.56, 1.06],
  [0.033, 1.94, 0.86, 0.8],
  [0.024, 1.64, 1.61, 1.74],
  [0.03, 0.26, 0.19, 0.17],
  [0.036, 1.95, 2.28, 2.8],
  [0.028, 0.82, 0.8, 0.82],
  [0.034, 2.12, 2.31, 2.67],
];

export function layStreets(
  detail: any,
  origin: number[],
  Surface: any,
  flat: boolean,
  road: any,
  path: any,
  material: MeshStandardMaterial,
  height: (x: any, z: any) => any,
) {
  const paint = new Surface(material.userData.scale);
  const colours: number[] = [];
  streetFaces(
    detail,
    origin,
    (layer: number, points: number[][], tris: number[][]) => {
      const sheet = layer === 0 ? road : layer === 1 ? path : paint;
      const [y, r, g, b] = finish[layer];
      if (flat) {
        const base = sheet.position.length / 3;
        for (const [x, z] of points) sheet.point(x, y, z);
        for (const [i, j, k] of tris)
          sheet.index.push(base + i, base + k, base + j);
      } else {
        for (const [i, j, k] of tris)
          sheet.polygon([points[i], points[j], points[k]], y);
      }
      if (sheet === paint) {
        const stripe = layer === 4 || layer === 5;
        const shade =
          layer === 16
            ? 0.66 + 0.32 * Math.sin(points[0][0] * 31.1 + points[0][1] * 17.3)
            : 1;
        while (colours.length < paint.position.length) {
          const i = colours.length;
          const wear = stripe
            ? 0.91 +
              0.09 *
                Math.sin(
                  paint.position[i] * 0.29 + paint.position[i + 2] * 0.23,
                )
            : shade;
          colours.push(r * wear, g * wear, b * wear);
        }
      }
    },
  );
  if (detail.separators)
    cycleSeparators(detail.separators, origin, paint, colours, height);
  if (detail.bollards)
    cycleSeparators(detail.bollards, origin, paint, colours, height);
  if (detail.allen) allenPlatform(paint, colours);
  const markings = paint.mesh(material);
  if (markings) {
    markings.name = "Street markings and curb returns";
    markings.geometry.setAttribute(
      "color",
      new Float32BufferAttribute(colours, 3),
    );
  }
  return markings;
}

// Both the precast curb and the flexible post taper inwards. Every face
// has a footprint, so the ground index pass keeps the sides in this batch.
function cycleSeparators(
  rows: number[][],
  [ox, oz]: number[],
  sheet: GroundSheet,
  colours: number[],
  height: (x: number, z: number) => any,
) {
  const concrete = [2.24, 2.52, 3.01];
  const post = [4.42, 4.96, 6.03];
  for (const [a, b, c, d, spaced] of rows) {
    const x = ox + a / 50,
      z = oz + b / 50;
    const dx = c === undefined ? 1 : (c - a) / 50,
      dz = d === undefined ? 0 : (d - b) / 50;
    const length = Math.hypot(dx, dz);
    const u = dx / length,
      v = dz / length;
    const grade = height(x, z);
    const slope = (height(x + dx, z + dz) - grade) / length;
    function block(
      begin: number,
      end: number,
      half: number,
      low: number,
      high: number,
      bevel: number,
      tint: number[],
      shade: number,
      nose = bevel,
    ) {
      const base = sheet.position.length / 3;
      for (const top of [false, true]) {
        const inset = top ? bevel : 0;
        const tip = top ? nose : 0;
        const m = top ? 1 : shade;
        for (let i = 0; i < 4; i++) {
          const along = i === 0 || i === 3 ? begin + tip : end - tip;
          const side = (i < 2 ? 1 : -1) * (half - inset);
          sheet.point(
            x + u * along - v * side,
            grade + slope * along + (top ? high : low),
            z + v * along + u * side,
          );
          colours.push(tint[0] * m, tint[1] * m, tint[2] * m);
        }
      }
      for (let i = 0; i < 4; i++) {
        const j = base + i,
          k = base + ((i + 1) % 4);
        sheet.index.push(j, k, j + 4, k, k + 4, j + 4);
      }
      sheet.index.push(
        base + 4,
        base + 5,
        base + 6,
        base + 6,
        base + 7,
        base + 4,
      );
    }
    if (c === undefined) {
      const black = [0.16, 0.16, 0.2];
      block(-0.047, 0.047, 0.047, 0.014, 0.6, 0.004, black, 0.72);
      block(-0.043, 0.043, 0.043, 0.6, 0.676, 0.002, post, 0.8);
      block(-0.041, 0.041, 0.041, 0.676, 0.756, 0.002, black, 0.8);
      block(-0.039, 0.039, 0.039, 0.756, 0.82, 0.002, post, 0.84);
      block(-0.037, 0.037, 0.037, 0.82, 0.88, 0.003, black, 0.8);
    } else if (spaced) {
      const count = Math.max(1, Math.round((length - 0.65) / 1.68));
      const step = (length - 0.65) / count;
      for (let i = 0; i < count; i++) {
        const at = 0.65 + (i + 0.5) * step;
        const half = Math.min(0.39, 0.41 * step);
        block(
          at - half,
          at + half,
          0.101,
          0.01,
          0.117,
          0.046,
          [1.43, 1.58, 1.88],
          0.14,
          0.15,
        );
      }
      block(0.264, 0.392, 0.064, 0.01, 0.146, 0.015, [0.18, 0.16, 0.17], 0.52);
      block(0.286, 0.37, 0.042, 0.146, 1.016, 0.006, post, 0.58);
    } else {
      block(0, length, 0.108, 0.01, 0.148, 0.025, concrete, 0.47);
      block(0.28, 0.369, 0.044, 0.148, 0.99, 0.009, post, 0.44);
    }
  }
}

// Clipping thin stripes to the terrain produces points closer together
// than one Float32 step at city coordinates. Decide winding in the actual
// GPU coordinates and drop collapsed faces before computing the normals.
export function groundIndices(position: any, indices: number[]) {
  let cursor = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2];
    const x = position[3 * a],
      z = position[3 * a + 2];
    const up =
      (position[3 * c] - x) * (position[3 * b + 2] - z) -
      (position[3 * b] - x) * (position[3 * c + 2] - z);
    if (Math.abs(up) < 1e-7) continue;
    indices[cursor++] = a;
    indices[cursor++] = up > 0 ? b : c;
    indices[cursor++] = up > 0 ? c : b;
  }
  indices.length = cursor;
  return indices;
}

// Use the same printed bicycle and arrow as the surveyed intersection.
// Each symbol is a single textured quad following the local road grade.
export function cyclePrints(
  stamps: number[][],
  [ox, oz]: number[],
  Sheet: any,
  height: (a: number, b: number) => any,
  material: any,
) {
  const batch = new Sheet();
  for (const [x, z, dx, dz, raised] of stamps) {
    const length = Math.hypot(dx, dz);
    const u = dx / length,
      v = dz / length;
    function print(
      start: number,
      end: number,
      half: number,
      left: number,
      top: number,
      right: number,
      bottom: number,
    ) {
      const first = batch.position.length / 3;
      for (const [along, across, s, t] of [
        [end, -half, left, top],
        [start, -half, left, bottom],
        [start, half, right, bottom],
        [end, half, right, top],
      ]) {
        const a = ox + x / 100 + u * along - v * across;
        const b = oz + z / 100 + v * along + u * across;
        batch.position.push(a, height(a, b) + (raised ? 0.078 : 0.044), b);
        batch.uv.push(s / 2048, t / 2048);
      }
      batch.index.push(
        first,
        first + 1,
        first + 2,
        first,
        first + 2,
        first + 3,
      );
    }
    print(-0.496, 0.496, 0.557, 1046, 955, 1557, 1340);
    print(0.842, 2.58, 0.281, 696, 956, 1024, 1836);
  }
  const marks = batch.mesh(material);
  marks.name = "Cycle lane stencils";
  return marks;
}
