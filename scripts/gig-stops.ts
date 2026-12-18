// Finds where a car can stop for each place that a gig can go to, and where a
// person stands there. Run it after a street or an entrance moves.
import type { CityTile } from "../src/types.ts";
import { readFileSync, writeFileSync } from "node:fs";
import { offlineWorld } from "./offline-world.ts";
import { cityLayout } from "../src/city-layout.ts";
import { roadWidths, tileSize } from "../src/city-plan.ts";
import { lazeez } from "../src/directory.ts";
import { groundY } from "../src/ground-height.ts";
import { width } from "../src/grounds-roads.ts";
import { streetStops } from "../src/map-view.ts";
import { arrival, byId } from "../src/places.ts";
import { parkTile } from "../src/park-city.ts";
import { paidKinds } from "../src/gigs.ts";

const area = [-1400, -1100, 2100, 2000];
const wanted =
  "DC SLC PAC QNC PSE LIB DWE SCH TC HH V1 MKV REV EC2 EC5 EC1 EH BH CMH CPH FED AHS OPT BRH STJ UTD CGR REN ICON-N LZ ION LAZ FNCC KSR WAC K192 K272 K262 WLL WPE DAWB CIGI WPL WPS FAM PCR KPK BWP ACC OT CORA WCH DELTA LVP".split(
    " ",
  );
const read = <V>(file: string): V =>
  JSON.parse(
    readFileSync(new URL("../public/" + file, import.meta.url), "utf8"),
  );
const round = (n: number) => Math.round(n * 100) / 100;

const { world } = await offlineWorld({ cityArea: area });
const { walls } = world;
type Road = { a: number[]; b: number[]; half: number; service: boolean };
const roads: Road[] = [];
function lay(line: number[][], half: number, service: boolean) {
  for (let i = 1; i < line.length; i++)
    roads.push({ a: line[i - 1], b: line[i], half, service });
}
const streets = new Set([
  "secondary",
  "tertiary",
  "residential",
  "unclassified",
  "service",
]);
for (const [kind, line] of read<{ paths: [string, number[][]][] }>(
  "campus.json",
).paths)
  if (streets.has(kind)) lay(line, width(kind) / 2, kind === "service");
for (const key of read<{ tiles: string[] }>("city/index.json").tiles) {
  const [x, z] = key.split("_").map((n) => +n * tileSize);
  if (x > area[2] || z > area[3] || x < area[0] - 400 || z < area[1] - 400)
    continue;
  const raw = read<CityTile>(`city/t/${key}.json`);
  for (const [kind, ...row] of cityLayout(key, parkTile(key, raw)).r) {
    if (kind < 1 || kind > 5) continue;
    const line: number[][] = [];
    for (let i = 0; i < row.length; i += 2)
      line.push([x + row[i] / 10, z + row[i + 1] / 10]);
    lay(line, roadWidths[kind] / 2, kind === 5);
  }
}

const level = (x: number, z: number) => groundY(x, z);
const clear = (x: number, z: number, r: number) =>
  !walls.blocked({ x, z, y: level(x, z) }, r);
// A car needs room around it and a level stretch of road.
function fits(x: number, z: number, dx: number, dz: number) {
  for (let s = -7; s <= 7; s += 1) {
    const u = x + dx * s,
      v = z + dz * s;
    if (!clear(u, v, 1.25)) return false;
    if (Math.abs(level(u, v) - level(x, z)) > 0.12 * Math.abs(s) + 0.1)
      return false;
  }
  return true;
}

function stopFor(place: { x: number; z: number }) {
  let best: number[] | undefined,
    least = Infinity;
  for (const { a, b, half, service } of roads) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 0.5) continue;
    const dx = (b[0] - a[0]) / length,
      dz = (b[1] - a[1]) / length;
    for (let s = 0; s <= length; s += 2) {
      const cx = a[0] + dx * s,
        cz = a[1] + dz * s;
      const far = Math.hypot(cx - place.x, cz - place.z);
      const cost = far + (service ? 18 : 0);
      if (cost >= least || far > 130) continue;
      // The person waits on the side of the road that the door is on.
      const side = (place.x - cx) * dz - (place.z - cz) * dx > 0 ? 1 : -1;
      const reach = half + 1.1;
      const px = cx + dz * side * reach,
        pz = cz - dx * side * reach;
      const lane = Math.max(0, half - 2.1);
      const u = cx + dz * side * lane,
        v = cz - dx * side * lane;
      if (Math.abs(level(px, pz) - level(u, v)) > 0.35) continue;
      if (!clear(px, pz, 0.5) || !fits(u, v, dx, dz)) continue;
      let open = true;
      for (let k = 1; k < 6; k++)
        open &&= clear(u + ((px - u) * k) / 6, v + ((pz - v) * k) / 6, 0.3);
      if (!open) continue;
      least = cost;
      best = [u, v, px, pz].map(round);
    }
  }
  return best;
}

const stops: Record<string, number[]> = {};
const byStreet = Object.fromEntries(streetStops.map((s) => [s.id, s]));
for (const id of wanted) {
  const place = byId[id] ?? byStreet[id];
  if (!place) throw Error("No place " + id);
  const kerb = stopFor(place);
  if (!kerb) {
    console.log("No kerb for", id);
    continue;
  }
  const door = arrival(place);
  stops[id] = [...kerb, round(door.x), round(door.z)];
  console.log(
    id.padEnd(11),
    "kerb",
    Math.round(Math.hypot(kerb[0] - place.x, kerb[1] - place.z)),
    "m, door",
    clear(door.x, door.z, 0.45) ? "clear" : "BLOCKED",
  );
}

const counters: Record<string, number[]> = {};
for (const { building, store, x, z, coffee } of world.actions) {
  const shop = store ?? (building === "LZ" ? lazeez : undefined);
  if (coffee || !shop || !paidKinds.has(shop.kind)) continue;
  if (x < area[0] || x > area[2] || z < area[1] || z > area[3]) continue;
  counters[building + "/" + shop.name] = [round(x), round(z)];
}
const rows = (list: Record<string, number[]>) =>
  Object.entries(list)
    .map(
      ([key, row]) => "    " + JSON.stringify(key) + ": " + JSON.stringify(row),
    )
    .join(",\n");
writeFileSync(
  new URL("../src/gig-stops.json", import.meta.url),
  `{\n  "stops": {\n${rows(stops)}\n  },\n  "counters": {\n${rows(counters)}\n  }\n}\n`,
);
console.log(
  Object.keys(stops).length,
  "stops",
  Object.keys(counters).length,
  "counters",
);
