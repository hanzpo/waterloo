import type { CityTile } from "./types.ts";
import { trimTile } from "./city-overlap.ts";

// First survey point of each entry in campus.json. Keep the footprint
// on the map and let the surveyed wall chains handle collision.
const plots = new Map([
  [755.13, -364.79], // 333
  [819.21, -347.52], // 330
  [757.09, -338.23], // 325B
  [832.93, -331.7], // 326
  [785.97, -315.1], // 325A
  [832.45, -314.53], // 322
  [821.41, -297.94], // 318
  [764.92, -253.44], // 321
  [839.77, -206.02], // 308
  [762.38, -245.23], // 295B
  [763.5, -189.49], // 295A
  [865.5, -214.26], // 114 Hickory
  [819.09, -174.99], // 280
  [767.15, -126.2], // 277
  [791.28, -105.81], // 273
  [793.07, -63.39], // 271
  [790.6, -59.18], // 267
  [772.15, -43.76], // 265
  [794.85, -6.13], // 261
  [795.59, 12.68], // 259
  [793.55, 30.46], // 257
]);

export function lesterSite([[x, z]]: number[][]) {
  return plots.get(x) === z;
}

// A second group of properties, including the three raised houses, spans
// the streamed city tiles. Keep the source keys at their original precision.
// prettier-ignore
const overlap: Record<string, { buildings: number[][]; areas?: number[][]; roads?: number[][] }> = {
  "1_0": {
    buildings: [[798.4,36.6],[799.9,65.9],[799.3,117.7]],
    areas: [[765,68],[769.1,59.7]],
    roads: [[773.6,61.9]],
  },
  "1_-1": {
    buildings: [[783,-399.5],[778.7,-384.3]],
  },
  "2_-1": {
    buildings: [[831.4,-393.9],[838.4,-378.3],[830.1,-363.3],
      [853.6,-65.5],[840.4,-38.9],[840.8,-25.6],[842,-12.5]],
    areas: [[835,-400]],
  },
  "2_-2": {
    buildings: [[833.6,-429.1]],
    areas: [[835.1,-429.4]],
    roads: [[842.7,-445.4]],
  },
};

export function lesterTile(key: string, data: CityTile) {
  if (!overlap[key]) return data;
  const tile = trimTile(key, data, overlap[key] as any);
  if (key !== "2_-2") return tile;
  // The city footway continues beyond the new sidewalk east of 350.
  return {
    ...tile,
    r: tile.r.map((r) =>
      r[0] === 7 && r[1] === 42 && r[2] === 3645
        ? [r[0], 607, 3645, ...r.slice(5)]
        : r,
    ),
  };
}
