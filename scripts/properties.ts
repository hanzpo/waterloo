// Lists every generated house, shop and office that a player can buy, with
// its use and price, for the server. Run after the city or town tiles change.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import type { CityTile, TownTile } from "../src/types.ts";
import { cityPlans } from "../src/city-buildings.ts";
import { tileSize, wayID } from "../src/city-plan.ts";
import { parkTile } from "../src/park-city.ts";
import { cityLayout } from "../src/city-layout.ts";
import { boardwalkTile } from "../src/boardwalk-city.ts";
import { boardwalkPlazaTile } from "../src/boardwalk-plaza-plan.ts";
import { lotPrice, useOf } from "../src/property.ts";

const root = new URL("../public/city/", import.meta.url).pathname;
const { tiles } = JSON.parse(readFileSync(root + "index.json", "utf8")) as {
  tiles: string[];
};
const index: Record<string, Record<string, number>> = {};
let homes = 0,
  businesses = 0;
for (const key of tiles) {
  const origin = key.split("_").map((n) => +n * tileSize);
  const raw = JSON.parse(
    readFileSync(root + "t/" + key + ".json", "utf8"),
  ) as CityTile;
  const townFile = root + "town/" + key + ".json";
  const town = existsSync(townFile)
    ? (JSON.parse(readFileSync(townFile, "utf8")) as TownTile)
    : undefined;
  const parked = boardwalkPlazaTile(
    key,
    boardwalkTile(key, cityLayout(key, parkTile(key, raw))),
  );
  const data = town?.houses
    ? { ...parked, b: [...parked.b, ...town.houses] }
    : parked;
  const lots: Record<string, number> = {};
  for (const [row, plan] of cityPlans(key, data, origin, town?.homes)) {
    const use = useOf(plan.kind);
    if (!use || plan.lengths[plan.front] < 1.8) continue;
    const price = lotPrice(plan.kind, row, origin);
    lots[wayID(row)] = (price / 1000) * 2 + (use === "business" ? 1 : 0);
    if (use === "home") homes++;
    else businesses++;
  }
  if (Object.keys(lots).length) index[key] = lots;
}
writeFileSync(
  new URL("../worker/property-index.json", import.meta.url),
  JSON.stringify(index),
);
console.log({ homes, businesses });
