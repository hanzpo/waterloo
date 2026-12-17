import type { BufferGeometry } from "three";
import { detailGeometry } from "./gear.ts";

// Sweep the bridge, rims and temples in the portrait's bind coordinates.
export function eyewear(
  { sex, glasses }: { sex?: number; glasses?: number },
  low: number | boolean,
): [BufferGeometry, BufferGeometry | null] {
  const metal: number[] = [],
    shade: number[] = [],
    pairs: number[] = [],
    discs: number[] = [];
  const segments = low ? 12 : 32,
    sides = low ? 4 : 8;
  const round = glasses === 1 || glasses === 7;
  const aviator = glasses === 6;
  const y = sex ? 0.74 : 0.746,
    rx = round ? 0.0245 : 0.027;
  const ry = round ? 0.0245 : glasses === 4 || aviator ? 0.022 : 0.018;
  const r =
    round || aviator || glasses === 8
      ? 0.00135
      : glasses === 2
        ? 0.0018
        : 0.00255;
  const power =
    round || glasses === 8 ? 1 : glasses === 3 || aviator ? 0.82 : 0.57;
  const curve = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), power);
  function sweep(path: number[][], side = 0, loop = false) {
    const first = metal.length / 3;
    const segment: number[] = [];
    for (const [i, point] of path.entries()) {
      const [x, y, z, dx, dy, temple] = point;
      for (let j = 0; j < sides; j++) {
        const a = (Math.PI * 2 * j) / sides;
        const uRadius = r * Math.cos(a),
          vRadius = r * Math.sin(a);
        // Lateral sections run along Z, with their cross-section in XY.
        metal.push(
          x + dx * uRadius,
          y + (temple ? vRadius : dy * uRadius),
          z + (temple ? 0 : vRadius),
        );
        if (!i && !loop) continue;
        const u = first + i * sides + j,
          v = first + i * sides + ((j + 1) % sides);
        const prev = i ? -sides : (path.length - 1) * sides;
        segment.push(u + prev, v + prev, u, u, v + prev, v);
      }
    }
    if (!loop) {
      const end = first + (path.length - 1) * sides;
      for (let i = 1; i < sides - 1; i++)
        segment.push(
          first,
          first + i + 1,
          first + i,
          end,
          end + i,
          end + i + 1,
        );
    }
    pairs.push(...(side > 0 ? segment.reverse() : segment));
  }
  for (const s of [-1, 1]) {
    const ring: number[][] = [];
    const first = shade.length / 3;
    shade.push(s * 0.034, y, 0.105);
    for (let j = 0; j < segments; j++) {
      const a = (Math.PI * 2 * j) / segments;
      const u = curve(Math.cos(a)),
        v = curve(Math.sin(a));
      const wing = glasses === 5 ? Math.max(0, u + 0.48 * v - 0.41) : 0;
      const scale =
        glasses === 8
          ? Math.cos(Math.PI / 8) / Math.cos((a % (Math.PI / 4)) - Math.PI / 8)
          : 1;
      const x = s * (0.034 + rx * u * scale + 0.006 * wing),
        h =
          y +
          ry * v * scale +
          0.012 * wing +
          (aviator ? Math.min(0, v) * (0.004 - 0.006 * u) : 0);
      const z = 0.109 - 0.009 * (Math.abs(x) / 0.062) ** 2;
      ring.push([x, h, z, s * Math.cos(a), Math.sin(a), 0]);
      shade.push(x, h, z);
      const a1 = first + j + 1,
        a2 = first + ((j + 1) % segments) + 1;
      if (s > 0) discs.push(first, a1, a2);
      else discs.push(first, a2, a1);
    }
    sweep(ring, s, true);
    sweep(
      [
        [
          s * (0.034 + rx + (glasses === 5 ? 0.0035 : 0)),
          y + (glasses === 5 ? 0.007 : 0),
          0.101,
          s,
          0,
          1,
        ],
        [s * 0.069, y, 0.081, s, 0, 1],
        [s * 0.079, y - 0.003, 0.015, s, 0, 1],
        [s * 0.079, y - 0.012, -0.018, s, 0, 1],
      ],
      s,
    );
  }
  sweep([
    [-(0.034 - rx), y + 0.003, 0.109, 0, 1, 0],
    [0, y + 0.007, 0.111, 0, 1, 0],
    [0.034 - rx, y + 0.003, 0.109, 0, 1, 0],
  ]);
  if (aviator)
    sweep([
      [-0.015, y + 0.017, 0.109, 0, 1, 0],
      [0, y + 0.018, 0.11, 0, 1, 0],
      [0.015, y + 0.017, 0.109, 0, 1, 0],
    ]);
  return [
    detailGeometry(metal, pairs),
    [4, 6, 7].includes(glasses!) ? detailGeometry(shade, discs) : null,
  ];
}
