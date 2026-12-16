import type { CityTile, Edge } from "./types.ts";
import { trimTile } from "./city-overlap.ts";

// Keep the tile chart and surrounding residential blocks. Old Post Road,
// the Village walk and the divided street now join the campus paving.
export function westmountTile(key: string, data: CityTile) {
  if (key === "-3_-1") return trimTile(key, data, { roads: [[-890, -11.6]] });
  if (key === "-3_0") {
    return trimTile(key, data, {
      buildings: [
        [-839.9, 85.1],
        [-842.8, 66.8],
        [-858.9, 30.8],
        [-859.2, 46.6],
        [-845.8, 39.2],
      ],
    });
  }
  if (key === "-1_1") {
    // Both southern sidewalks leave the sloped crossing at Z 500.
    // The tile stores local decimetres from (−400, 400).
    return {
      ...data,
      r: data.r.map((r) => {
        if (r[0] !== 7) return r;
        if (r.at(-2) === 322 && r.at(-1) === 741)
          return [...r.slice(0, -2), 480, 1000];
        if (r.at(-2) === 582 && r.at(-1) === 620)
          return [...r.slice(0, -2), 808, 1000];
        return r;
      }),
    };
  }
  if (key !== "-2_-1") return data;
  return trimTile(key, data, {
    roads: [
      [-780.5, -39.9],
      [-788, -129.5],
      [-655.9, -104.2],
      [-569.7, -79.3],
    ],
  });
}
