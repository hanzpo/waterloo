// Input for scripts/town: what is left of each tile after the modelled sites
// take their parts out, and the places that those sites own.
import type { CityTile } from "../src/types.ts";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { boardwalkTile } from "../src/boardwalk-city.ts";
import { boardwalkPlazaTile } from "../src/boardwalk-plaza-plan.ts";
import { cityEntrances } from "../src/city-buildings.ts";
import { cityLayout } from "../src/city-layout.ts";
import { campusRect, tileSize, wayID } from "../src/city-plan.ts";
import { replacedTracks } from "../src/ion-north-track-city.ts";
import { models } from "../src/model-list.ts";
import { parkTile } from "../src/park-city.ts";
import { northfieldApproaches } from "../src/northfield-bridge-city.ts";
import { farmersMarketLanes } from "../src/farmers-market-grounds.ts";

const read = <V>(file: string): V =>
  JSON.parse(
    readFileSync(
      new URL(`../public/city/${file}.json`, import.meta.url),
      "utf8",
    ),
  );
const tiles: Record<string, unknown> = {};
for (const key of read<{ tiles: string[] }>("index").tiles) {
  const raw = read<CityTile>("t/" + key);
  const data = boardwalkPlazaTile(
    key,
    boardwalkTile(key, cityLayout(key, parkTile(key, raw))),
  );
  tiles[key] = {
    b: data.b.map((row) => [wayID(row), ...row]),
    r: farmersMarketLanes(key, northfieldApproaches(key, data.r)).flatMap(
      (row, i) => (row ? [[wayID(data.r[i]), ...row]] : []),
    ),
    a: data.a,
    changed: {
      b: raw.b.length - data.b.length,
      r: raw.r.length - data.r.length,
      a: raw.a.length - data.a.length,
    },
    entrances: cityEntrances(
      key,
      data,
      key.split("_").map((n) => +n * tileSize),
    ),
  };
}
mkdirSync(".refs/town", { recursive: true });
writeFileSync(
  ".refs/town/tiles.json",
  JSON.stringify({ tiles, models, tracks: replacedTracks, campus: campusRect }),
);
