import type { FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";
import type { CityTile } from "./types.ts";
import { tileSize } from "./city-plan.ts";

// Use the first vertex in the source tile, independent of row order.
export function kingLots(
  key: string,
  data: CityTile,
  sites:
    | Record<string, number[][]>
    | Record<
        string,
        (
          | number
          | ((
              g: FrontageMesh,
              t: FrontageMesh,
              leaves: any,
              road: GroundSheet,
              path: GroundSheet,
            ) => void)
        )[][]
      >
    | Record<
        string,
        (
          | number
          | ((
              g: FrontageMesh,
              t: any,
              road: GroundSheet,
              path: GroundSheet,
            ) => void)
        )[][]
      >
    | Record<string, (number | { name: string; build: number })[][]>
    | {
        "3_5"?: [number, number, string][];
        "3_2"?: any;
        "3_3"?: (number | ((g: FrontageMesh, trim: any) => void))[][];
        "4_-2"?: (
          number | ((main: FrontageMesh, detail: any, value2: any) => void)
        )[][];
        "4_-3"?: (number | ((main: any, detail: any, ring: any) => void))[][];
        "5_-3"?: (number | ((main: any, detail: any, value2: any) => void))[][];
      },
  draw: (a: any, ring: number[][], row: any) => any,
) {
  const lots = sites[key as keyof typeof sites];
  if (!lots) return data;
  const [x, z] = key.split("_").map((v) => +v * tileSize * 10);
  const b = data.b.filter((row) => {
    const lot = lots.find(
      ([u, v]: number[]) => (x + row[1]) / 10 === u && (z + row[2]) / 10 === v,
    );
    if (!lot) return true;
    const ring: number[][] = [];
    for (let i = 1; i < row.length; i += 2)
      ring.push([(x + row[i]) / 10, (z + row[i + 1]) / 10]);
    return draw(lot[2], ring, row) === false;
  });
  return { ...data, b };
}
