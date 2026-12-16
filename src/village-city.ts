import type { CityTile } from "./types.ts";
import { trimTile } from "./city-overlap.ts";
import { outsideVillage } from "./village-grade.ts";

// Trim the streamed REV courts at Westmount. Keep the overview map and
// all coordinates outside the cut, including the drive up to Columbia.
export function villageTile(key: string, data: CityTile) {
  if (key !== "-2_-1" && key !== "-3_-1" && key !== "-2_-2") return data;
  const [x, z] = key.split("_").map((n) => +n * 400);
  let patch = data;
  if (key === "-2_-1") {
    patch = trimTile(key, data, {
      buildings: [
        [-848.6, -264.6],
        [-827.9, -369.5],
        [-772.2, -333.3],
        [-755.2, -273.8],
      ],
      areas: [
        [-686.6, -241.1],
        [-684.6, -305.5],
        [-676.3, -337.3],
        [-627.5, -367.2],
        [-800, -269.7],
        [-800, -158.8],
        [-668.9, -306.7],
        [-731.7, -269.1],
      ],
    });
    // The tree belts straddling the two tiles now follow the lane edge.
    patch.a.push(
      [1, 123, 2479, 311, 2554, 0, 2388, 0, 2412],
      [1, 507, 2632, 673, 2674, 720, 2580, 376, 2580],
    );
  }
  if (key === "-3_-1") {
    patch = trimTile(key, data, {
      areas: [
        [-995.6, -400],
        [-839, -197.8],
      ],
    });
    patch.a.push(
      [
        1, 2193, 300, 2567, 921, 3046, 1594, 3349, 1918, 3618, 2176, 3613, 2129,
        3268, 1820, 3268, 27, 3751, 27, 3874, 0, 2044, 0,
      ],
      [
        1, 3626, 2178, 3759, 2283, 4000, 2412, 4000, 2388, 3760, 2260, 3622,
        2136,
      ],
    );
  }
  const point = (p: number[], i: number): [number, number] => [
    x + p[i] / 10,
    z + p[i + 1] / 10,
  ];
  const local = ([u, v]: number[]): [number, number] => [
    Math.round((u - x) * 10),
    Math.round((v - z) * 10),
  ];
  const r: number[][] = [];
  for (const row of patch.r) {
    let part: number[] | undefined;
    for (let i = 3; i < row.length; i += 2) {
      const segment = outsideVillage(point(row, i - 2), point(row, i));
      if (!segment) {
        part = undefined;
        continue;
      }
      const [a, b] = segment.map(local);
      if (a[0] === b[0] && a[1] === b[1]) continue;
      if (!part || part.at(-2) !== a[0] || part.at(-1) !== a[1]) {
        part = [row[0], ...a];
        r.push(part);
      }
      part.push(...b);
    }
  }
  return { ...patch, r };
}
