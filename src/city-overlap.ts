import type { CityTile } from "./types.ts";
import { tileSize } from "./city-plan.ts";

// Tile features are [kind, x0, z0, x1, z1, ...] in local decimetres.
// Match the first point in campus metres at source precision, independent
// of the ordering in the tile. Optional predicates disambiguate shared
// endpoints. Filter a copy so the map still has its original footprints.
// The anchor of a row to remove, with a test where two rows share one.
export type Removal = [
  x: number,
  z: number,
  test?: ((row: number[]) => boolean) | undefined,
];
export type Removals = Partial<
  Record<"buildings" | "roads" | "areas", Removal[]>
>;

export function trimTile(
  key: string,
  data: CityTile,
  { buildings, roads, areas }: Removals,
): CityTile {
  const [ox, oz] = key.split("_").map((n) => +n * tileSize * 10);
  function keep(rows: number[][], removals?: Removal[]) {
    if (!removals?.length) return rows;
    return rows.filter((row) => {
      const x = (ox + row[1]) / 10,
        z = (oz + row[2]) / 10;
      return !removals.some(
        ([u, v, test]) => x === u && z === v && (!test || test(row)),
      );
    });
  }
  return {
    ...data,
    b: keep(data.b, buildings),
    r: keep(data.r, roads),
    a: keep(data.a, areas),
  };
}
