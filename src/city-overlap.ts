import { tileSize } from "./city-plan.ts";

// Tile features are [kind, x0, z0, x1, z1, ...] in local decimetres.
// Match the first point in campus metres at source precision, independent
// of the ordering in the tile. Optional predicates disambiguate shared
// endpoints. Filter a copy so the map still has its original footprints.
export function trimTile(key, data, { buildings, roads, areas }) {
  const [ox, oz] = key.split("_").map((n) => +n * tileSize * 10);
  function keep(rows, removals) {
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
