import type { CityTile } from "../src/types.ts";
// Input for city-streets.py. Use the same cuts and the same tile-local
// line numbers as the playable city. Nothing here changes the map data.
import { readFileSync } from "node:fs";
import { boardwalkPlazaTile } from "../src/boardwalk-plaza-plan.ts";
import { boardwalkTile } from "../src/boardwalk-city.ts";
import { cityEntrances } from "../src/city-buildings.ts";
import { cityLayout } from "../src/city-layout.ts";
import { roadWidths, tileSize, wayID } from "../src/city-plan.ts";
import { parkTile } from "../src/park-city.ts";
import { parkBoundary } from "../src/park-grade.ts";
import { models } from "../src/model-list.ts";
import {
  bridgeport,
  parkingRows,
  stallWidth,
  stallDepth,
  centre,
  apron,
  pads,
} from "../src/bridgeport-lot.ts";
import { paving } from "../src/king-university-walls.ts";
import { kingUniversity } from "../src/king-university.ts";
import { site, northLot } from "../src/uptown-plan.ts";
import { axes } from "../src/plan.ts";
import land from "../src/ion-uptown-land.json" with { type: "json" };

const read = <V>(file: string): V =>
  JSON.parse(
    readFileSync(
      new URL("../public/" + file + ".json", import.meta.url),
      "utf8",
    ),
  );
const index = read<{ tiles: string[] }>("city/index");
const tiles = {};
const west = {};
const kingNorth = process.argv.includes("--king-north");
for (const key of index.tiles) {
  const [x, z] = key.split("_").map((v) => +v * tileSize);
  // Include the surrounding blocks for joins, even when the tile holding
  // a long approach is well beyond the edge of the detailed street area.
  let target = tiles;
  if (kingNorth) {
    if (x < 1200 || x > 2800 || z < -4400 || z > 0) continue;
  } else if (
    (x >= -4800 && x <= -4400 && (z === 0 || z === 400)) ||
    (x >= -4000 && x <= -2800 && z >= -2400 && z <= 400) ||
    (x === -3200 && z >= 800 && z <= 2800) ||
    (x === -2800 && (z === 1200 || z === 2400 || z === 2800)) ||
    key === "-6_6" ||
    (x === -3600 && (z === 800 || z === 1200))
  ) {
    target = west;
  } else if (
    key !== "4_7" &&
    key !== "5_7" &&
    key !== "5_8" && // The walks past Wellington end at the next mapped paths.
    !Object.values(models).some(
      ([u, v]) =>
        Math.hypot(
          Math.max(x - u, 0, u - x - tileSize),
          Math.max(z - v, 0, v - z - tileSize),
        ) < 870,
    )
  )
    continue;
  const raw = read<CityTile>("city/t/" + key);
  const layout = cityLayout(key, parkTile(key, raw));
  const data =
    target === west
      ? boardwalkPlazaTile(key, boardwalkTile(key, layout))
      : layout;
  (target as Record<string, unknown>)[key] = {
    b: data.b,
    buildings: data.b.map(wayID),
    entrances: cityEntrances(key, data, [x, z]),
    r: data.r,
    ids: data.r.map(wayID),
    old: raw.b.filter((r) => !data.b.includes(r)),
  };
}
const square = axes(1195.4, 1458.5, -Math.PI / 2 - 0.268);
const junction = paving.map((r) =>
  r[5].map((p) => kingUniversity.point(...(p as [number]))),
);
const reserves = [
  parkBoundary,
  northLot,
  site.map((p) => square.point(...(p as [number]))),
  ...junction,
  ...land.rings
    .slice(0, land.paving)
    .map((r) =>
      Array.from({ length: r.length / 2 }, (_, i) => [
        950 + r[i * 2] / 20,
        1280 + r[i * 2 + 1] / 20,
      ]),
    ),
];
const plaza = {
  origin: bridgeport.point(0, 0),
  angle: bridgeport.angle,
  parkingRows,
  stallWidth,
  stallDepth,
  centre,
  apron,
  pads,
};
process.stdout.write(
  JSON.stringify({
    models,
    tiles,
    west,
    tileSize,
    roadWidths,
    reserves,
    junction,
    plaza,
  }),
);
