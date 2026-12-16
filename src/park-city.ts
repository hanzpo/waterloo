import type { CityTile, Edge } from "./types.ts";
import { parkArea, parkBoundary, inWaterlooPark } from "./park-grade.ts";
import { trimTile } from "./city-overlap.ts";
import { tileSize } from "./city-plan.ts";

// The apron has a second row of blocks beyond the park. Keep the
// buildings on that row while replacing the coarse terrain under them.
// City lines are in local decimetres and may extend beyond their tile.
export function parkTile(key: string, data: CityTile) {
  const [i, j] = key.split("_").map(Number);
  if (i < -1 || i > 2 || j < 1 || j > 3) return data;
  if (key === "1_1") {
    // Granite Club, Seagram lot and the former through strip. Keep the
    // two north campus drive entrances up to the sidewalk returns.
    data = trimTile(key, data, {
      buildings: [[771.3, 492.1]],
      areas: [
        [541.2, 515.7],
        [667, 508.9],
        [613.9, 520.3],
        [723.3, 496],
      ],
      roads: [
        [439.8, 568.7],
        [596.2, 517.6],
        [706, 551.9],
        [646.3, 522.3],
        [675.9, 561.8],
        [725.7, 547.6],
        [689.8, 555.4],
        [620.3, 529.3],
        [761.9, 539.8],
        [742.2, 544.1],
        [613.9, 580.5],
        [748.1, 477.1],
        [588.3, 517.9],
        [593.1, 501.4],
        [659.9, 503.4],
        [588.9, 520.3],
        [586.2, 505.4],
        [648.1, 608.9],
        [640.8, 563.1],
      ],
    });
    data.r = data.r.map((row) =>
      row[1] === 2527 && row[2] === 40 && row.at(-2) === 2743
        ? [...row.slice(0, -2), 2719, 813]
        : row,
    );
  }
  if (key === "2_1") {
    // The old single grandstand, overlapping gym block, pitch,
    // parking lots and service drives under KnightField and FieldHouse.
    data = trimTile(key, data, {
      buildings: [
        [961.3, 513.6],
        [1014.7, 513.4],
      ],
      areas: [
        [897.9, 562.7],
        [841.5, 524.4],
        [991.7, 487.1],
        [821.5, 470.2],
      ],
      roads: [
        [973.3, 428.6],
        [992.4, 483.2],
        [1017.9, 502.4],
        [829.9, 459.3],
        [878.5, 448.7],
        [982.7, 426.7],
        [813.5, 443.9],
        [937.1, 436.3],
        [1069.9, 416],
        [869.8, 445],
        [1065.9, 401.4],
        [1066.5, 403],
      ],
    });
    // Keep the portion below the tennis courts.
    data.r = data.r.map((row) =>
      row[1] === 353 && row[2] === 2974 ? [...row.slice(0, 7), 395, 2500] : row,
    );
  }
  const X = i * tileSize,
    Z = j * tileSize;
  function unpack(row: number[]) {
    const p: number[][] = [];
    for (let n = 1; n < row.length; n += 2)
      p.push([X + row[n] / 10, Z + row[n + 1] / 10]);
    return p;
  }
  function keepBlock(row: number[]) {
    const p = unpack(row);
    const x = p.reduce((s, v) => s + v[0], 0) / p.length;
    const z = p.reduce((s, v) => s + v[1], 0) / p.length;
    // The long tennis dome and the two-storey clubhouse straddle the
    // park grade boundary. Their full footprints now live in TennisClub.
    if (
      key === "2_1" &&
      ((x > 842 && x < 875 && z > 532 && z < 642) ||
        (x > 867 && x < 884 && z > 645 && z < 657))
    )
      return false;
    // Preserve the city buildings beyond the playing fields and mill.
    return (
      !inWaterlooPark(x, z) ||
      z > 1200 ||
      (x > 1048 && z > 1000) ||
      (x > 850 && z < 654)
    );
  }
  const r: number[][] = [];
  for (const row of data.r) {
    const p = unpack(row);
    // Two complete ribbons replace the old map lines between the
    // Seagram crossing and the approach to Caroline.
    if (
      row[0] === 9 &&
      p.at(-1)![1] < 1302 &&
      p[0][1] < 1302 &&
      p.some(([x, z]) => x > 540 && z > 488)
    )
      continue;
    let piece = [row[0]];
    function end() {
      if (piece.length >= 5) r.push(piece);
      piece = [row[0]];
    }
    for (let k = 1; k < p.length; k++) {
      const [x, z] = p[k - 1],
        [u, v] = p[k];
      const dx = u - x,
        dz = v - z;
      const marks = [0, 1];
      // Intersect at the actual edge, including long roads crossing the
      // whole width of an inlet with neither endpoint inside.
      for (let l = 0; l < parkBoundary.length; l++) {
        const [a, b] = parkBoundary[l],
          [e, f] = parkBoundary[(l + 1) % parkBoundary.length];
        const det = dx * (f - b) - dz * (e - a);
        if (Math.abs(det) < 1e-8) continue;
        const t = ((a - x) * (f - b) - (b - z) * (e - a)) / det;
        const h = ((a - x) * dz - (b - z) * dx) / det;
        if (t > 0 && t < 1 && h >= 0 && h <= 1) marks.push(t);
      }
      marks.sort((a, b) => a - b);
      for (let l = 1; l < marks.length; l++) {
        const lo = marks[l - 1],
          hi = marks[l],
          mid = (lo + hi) / 2;
        if (hi - lo < 1e-7) continue;
        if (parkArea(x + dx * mid, z + dz * mid)) {
          end();
          continue;
        }
        if (piece.length === 1)
          piece.push((x + dx * lo - X) * 10, (z + dz * lo - Z) * 10);
        piece.push((x + dx * hi - X) * 10, (z + dz * hi - Z) * 10);
      }
    }
    end();
  }
  return {
    ...data,
    a: data.a.filter((row) => !unpack(row).some(([x, z]) => parkArea(x, z))),
    b: data.b.filter(keepBlock),
    r,
  };
}
