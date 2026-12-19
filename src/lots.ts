import type { LotPlan } from "./city-buildings.ts";
import type { CityTile, Point, TownTile } from "./types.ts";
import { boardwalkTile } from "./boardwalk-city.ts";
import { boardwalkPlazaTile } from "./boardwalk-plaza-plan.ts";
import { cityPlans } from "./city-buildings.ts";
import { cityLayout } from "./city-layout.ts";
import { tileSize, wayID } from "./city-plan.ts";
import { type Bay, baysOn, gapOf } from "./driveway.ts";
import { parkTile } from "./park-city.ts";
import { listings } from "./property.ts";

export const lots = new Map<string, LotPlan>();
const byTile = new Map<string, LotPlan[]>();
const drives = new Map<string, Point[][]>(),
  bays = new Map<string, Bay[]>();
const grid = new Map<string, LotPlan[]>();
const cell = 24;
const cellOf = (x: number, z: number) =>
  Math.floor(x / cell) + "," + Math.floor(z / cell);

export function placeLots(tile: string, list: LotPlan[], paved: Point[][]) {
  byTile.set(tile, list);
  drives.set(tile, paved);
  bays.clear();
  for (const lot of list) {
    lots.set(lot.id, lot);
    listings.set(lot.id, { use: lot.use, price: lot.price });
    const key = cellOf(...lot.entry);
    const here = grid.get(key);
    if (here) here.push(lot);
    else grid.set(key, [lot]);
  }
}

export function clearLots(tile: string) {
  for (const lot of byTile.get(tile) ?? []) {
    lots.delete(lot.id);
    listings.delete(lot.id);
    const key = cellOf(...lot.entry),
      here = grid.get(key);
    if (!here) continue;
    here.splice(here.indexOf(lot), 1);
    if (!here.length) grid.delete(key);
  }
  byTile.delete(tile);
  drives.delete(tile);
  bays.clear();
}

// Where cars stand on the driveway of a home. A driveway belongs to the
// house nearest to it.
export function driveBays(home: LotPlan) {
  const known = bays.get(home.id);
  if (known) return known;
  const near = (ring: Point[], reach: number) =>
    ring.some(
      ([x, z]) => Math.hypot(x - home.entry[0], z - home.entry[1]) < reach,
    );
  const houses: LotPlan[] = [];
  for (const lot of lots.values()) if (near(lot.ring, 60)) houses.push(lot);
  const found: Bay[] = [];
  for (const list of drives.values())
    for (const ring of list) {
      if (!near(ring, 40)) continue;
      const gap = gapOf(ring, home.ring);
      if (gap > 2.5) continue;
      if (houses.some((h) => h !== home && gapOf(ring, h.ring) < gap)) continue;
      found.push(...baysOn(ring, home.ring));
    }
  bays.set(home.id, found);
  return found;
}

// The front door outside, a little way out from the wall, and the way out.
export function doorstep({ ring, front, entry }: LotPlan, out = 0.6) {
  const a = ring[front],
    b = ring[(front + 1) % ring.length];
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let nx = (b[1] - a[1]) / w,
    nz = (a[0] - b[0]) / w;
  let cx = 0,
    cz = 0;
  for (const [x, z] of ring) {
    cx += x / ring.length;
    cz += z / ring.length;
  }
  if (nx * (entry[0] - cx) + nz * (entry[1] - cz) < 0) {
    nx = -nx;
    nz = -nz;
  }
  return {
    x: entry[0] + nx * out,
    z: entry[1] + nz * out,
    nx,
    nz,
  };
}

// The closest front door within reach.
export function lotAt(x: number, z: number, reach: number) {
  let best: LotPlan | undefined,
    gap = reach;
  const i = Math.floor(x / cell),
    j = Math.floor(z / cell);
  for (let a = i - 1; a <= i + 1; a++)
    for (let b = j - 1; b <= j + 1; b++)
      for (const lot of grid.get(a + "," + b) ?? []) {
        const step = doorstep(lot);
        const d = Math.hypot(step.x - x, step.z - z);
        if (d < gap) {
          gap = d;
          best = lot;
        }
      }
  return best;
}

// Lots that the game knows about, nearest first.
export function lotsNear(x: number, z: number, count: number) {
  return [...lots.values()]
    .map((lot) => ({
      lot,
      away: Math.hypot(lot.entry[0] - x, lot.entry[1] - z),
    }))
    .sort((a, b) => a.away - b.away)
    .slice(0, count);
}

export const lotTitle = (kind: string) =>
  kind === "shop" ? "Shop" : kind === "office" ? "Office" : "House";

// Where owned lots are, kept on this device so the map can show lots in
// parts of town that are not loaded.
type Spot = { x: number; z: number; kind: string };
let kept: Record<string, Spot> | null = null;
const asked = new Set<string>();
const saved = () =>
  (kept ??= JSON.parse(localStorage.getItem("lotSpots") || "{}") as Record<
    string,
    Spot
  >);

function keep(id: string, spot: Spot) {
  const spots = saved(),
    old = spots[id];
  if (old && old.x === spot.x && old.z === spot.z) return;
  spots[id] = spot;
  localStorage.setItem("lotSpots", JSON.stringify(spots));
}

async function locate(id: string) {
  const [tile = "", way = ""] = id.split("/");
  const origin = tile.split("_").map((n) => +n * tileSize);
  try {
    const [raw, town] = await Promise.all([
      fetch(`/city/t/${tile}.json`).then((r) => r.json() as Promise<CityTile>),
      fetch(`/city/town/${tile}.json`)
        .then((r) => (r.ok ? (r.json() as Promise<TownTile>) : undefined))
        .catch(() => undefined),
    ]);
    const base = boardwalkPlazaTile(
      tile,
      boardwalkTile(tile, cityLayout(tile, parkTile(tile, raw))),
    );
    const data = town?.houses
      ? { ...base, b: [...base.b, ...town.houses] }
      : base;
    for (const [row, plan] of cityPlans(tile, data, origin, town?.homes))
      if (String(wayID(row)) === way)
        keep(id, { x: plan.entry[0], z: plan.entry[1], kind: plan.kind });
  } catch {
    asked.delete(id);
  }
}

export const lotKind = (id: string) => lots.get(id)?.kind ?? saved()[id]?.kind;

export function ownedSpots(ids: string[]) {
  const found: (Spot & { id: string })[] = [];
  for (const id of ids) {
    const lot = lots.get(id);
    if (lot) keep(id, { x: lot.entry[0], z: lot.entry[1], kind: lot.kind });
    const spot = saved()[id];
    if (spot) found.push({ id, ...spot });
    else if (!asked.has(id)) {
      asked.add(id);
      void locate(id);
    }
  }
  return found;
}

// A small house, or a shopfront for a business.
export function lotIcon(
  g: CanvasRenderingContext2D,
  size: number,
  kind: string,
) {
  const k = size / 24;
  g.save();
  g.scale(k, k);
  g.beginPath();
  if (kind === "shop" || kind === "office") g.roundRect(-9, -8, 18, 16, 2);
  else {
    g.moveTo(0, -11);
    g.lineTo(10, -2);
    g.lineTo(7, -2);
    g.lineTo(7, 9);
    g.lineTo(-7, 9);
    g.lineTo(-7, -2);
    g.lineTo(-10, -2);
    g.closePath();
  }
  g.fillStyle = "#ffffff";
  g.strokeStyle = "#121b1c";
  g.lineWidth = 3;
  g.stroke();
  g.fill();
  g.fillStyle = "#3a8ee6";
  g.fillRect(-2.5, 1, 5, 8);
  g.restore();
}
