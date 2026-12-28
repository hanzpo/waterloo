import type { Player } from "./motion.ts";
import type { Frame } from "./plan.ts";
import type { ShopRoom } from "./inside.ts";
import { activeInterior } from "./inside.ts";
import { axes } from "./plan.ts";
import { byId } from "./places.ts";
import { north, shopAt as plazaAt } from "./plaza-floor.ts";
import {
  conestoga,
  conestogaName,
  conestogaSlab,
  nearConestoga,
} from "./conestoga-floor.ts";
import { shopPlan } from "./conestoga-plan.ts";
import { bridgeport } from "./bridgeport-lot.ts";
import { depot } from "./northfield-floor.ts";
import { northland } from "./northland-floor.ts";
import { king, kingName } from "./king-floor.ts";
import { uptownName } from "./uptown-floor.ts";
import { columbiaEntries } from "./columbia-rooms.ts";
import { lesterLobbies } from "./lester-lobbies.ts";
import {
  linden,
  pizzaPlot,
  pizzaFloor,
  retailRoom,
} from "./university-retail.ts";
import { davisLocation } from "./davis-floor.ts";
import { schLocation, schLevels } from "./sch-floor.ts";
import { studentLocation, union, flock, flex } from "./student-floor.ts";
import { mcGrid, third } from "./mc-grid.ts";
import { scienceLocation } from "./science-floor.ts";
import { scienceFloors } from "./science-levels.ts";

export type { ShopRoom };
type Visitor = Pick<Player, "x" | "z" | "y">;
type Region = (x: number, z: number, y: number) => string | undefined;
const rooms = new Map<string, ShopRoom>();
const campus = axes(0, 0, 0);

function grid(
  id: string,
  frame: Frame,
  y: number,
  left: number,
  right: number,
  front: number,
  rear: number,
  pitch = 8,
  inside?: (x: number, z: number) => boolean,
) {
  const saved = rooms.get(id);
  if (saved) return saved;
  const width = right - left,
    depth = rear - front;
  const across = Math.max(1, Math.round(width / pitch));
  const along = Math.max(1, Math.round(depth / pitch));
  const speakers: [number, number, number][] = [];
  for (let i = 0; i < across; i++)
    for (let j = 0; j < along; j++) {
      const [x, z] = frame.point(
        left + (width * (i + 0.5)) / across,
        front + (depth * (j + 0.5)) / along,
      );
      if (!inside || inside(x, z)) speakers.push([x, y, z]);
    }
  if (!speakers.length) return;
  const room = { id, speakers, size: Math.max(width, depth) };
  rooms.set(id, room);
  return room;
}

// Measure each unit on first entry, in its doorway frame. Stop at the adjoining unit
// even where two shops occupy the same building.
function unit(
  id: string,
  x: number,
  z: number,
  angle: number,
  base: number,
  at: Region,
) {
  const saved = rooms.get(id);
  if (saved) return saved;
  const frame = axes(x, z, angle);
  const within = (a: number, b: number) => at(a, b, base) === id;
  const test = (u: number, d: number) => within(...frame.point(u, -d));
  if (!test(0, 2)) return;
  let l = 0,
    r = 0,
    d = 2;
  while (l > -36 && test(l - 0.5, 2)) l -= 0.5;
  while (r < 36 && test(r + 0.5, 2)) r += 0.5;
  while (d < Math.max(12, r - l) && test((l + r) / 2, d + 0.5)) d += 0.5;
  return grid(id, frame, base + 2.68, l, r, -d, 0, 7, within);
}

function plaza(id: string, y: number) {
  const place = byId[id];
  if (
    !place ||
    place.walkHeight === undefined ||
    Math.abs(y - place.walkHeight) > 1.48
  )
    return;
  if (
    place.store?.kind === "desk" &&
    id !== "PX" &&
    id !== "FV" &&
    id !== "icon-citystyle" &&
    id !== "icon-optical"
  )
    return;
  // Keep the north row on the public side of its kitchen partitions.
  const height = place.walkHeight + 2.68;
  if (id === "RC")
    return grid(id, north, height, 0.52, 6.98, -10.372, -0.64, 6);
  if (id === "SS")
    return grid(id, north, height, 6.98, 12.954, -11.99, -0.64, 6);
  if (id === "IP")
    return grid(id, north, height, 12.954, 15.431, -12.125, -0.64, 6);
  if (id === "LZ" || id === "WF") {
    const cafe = id === "WF";
    return grid(
      id,
      north,
      height,
      cafe ? 30.59 : 18.724,
      cafe ? 43.386 : 30.59,
      cafe ? -17.557 : -14.376,
      -0.64,
      7,
      (x, z) => {
        const [u, v] = north.local(x, z);
        return cafe ? u > 37.551 || v > -10.94 : u > 24.241 || v > -7.776;
      },
    );
  }
  if (id === "WMT") return grid(id, bridgeport, 5.44, -18, 96, -82, -15, 14);
  if (id === "SBY")
    return grid(id, bridgeport, 4.86, 101.4, 157.5, -77.9, -15.5, 13);
  if (id === "HDP") return grid(id, depot, 6.35, 0, 112, 0, 92, 15);
  if (id === "STP") {
    const s = northland[0];
    return grid(id, s.world, 4.57, s.left, s.right, -s.depth, 0, 11);
  }
  return unit(id, place.x, place.z, place.angle, place.walkHeight, plazaAt);
}

function mall(x: number, z: number, y: number) {
  if (Math.abs(y - conestogaSlab) > 1.6) return;
  const id = conestogaName(x, z);
  if (!id) return;
  if (id === "Conestoga Mall food court")
    return grid(
      id,
      conestoga,
      4.74,
      70,
      140,
      -2,
      22,
      12,
      (u, v) => conestogaName(u, v) === id,
    );
  const saved = rooms.get(id);
  if (saved) return saved;
  const shop = shopPlan.find((s) => s[0] === id);
  if (!shop) return;
  const [, u, v, a, w, d] = shop;
  return grid(
    id,
    axes(...conestoga.point(u, v), conestoga.angle + a),
    3.12,
    -w / 2,
    w / 2,
    -d / 2,
    d / 2,
  );
}

const independent = new Set([
  "Razor King Barbershop",
  "Nice Haircut Barbershop",
  "Fashion Salon",
  "TeaTalk",
  "Naija Jollof",
  "LooBapBap",
  "Top Chicken",
  "Now Tea",
  "Kabob Place",
  "Manna’s Food Express",
  "Xing Fu Tang & Dumplings Corner",
  "Naija Tastee Kitchen",
  "Dial A Dinner",
  "HomeTaste",
  "CakeChat",
  "Chef On Call",
  "Social Hub Cafe",
  "SOHO Studio & Lounge",
  "The Nail Lounge",
  "Shell",
  "Vision Computer Systems",
]);

function university({ x, z, y }: Visitor) {
  const id = retailRoom(x, z, y);
  if (!id) return;
  if (id === "Pizza Depot" && Math.abs(y - pizzaFloor) < 1.5)
    return grid(id, pizzaPlot, pizzaFloor + 2.68, 8.37, 17.32, 0, 9.73);
  if (id === "Foodie Fruitie" && Math.abs(y - 9.16) < 1.5)
    return grid(id, linden, 11.87, 0, 21, 9.25, 15.8);
  if (
    (id === "Petro-Canada" || id === "Tim Hortons") &&
    Math.abs(y - 4.426) < 1.5
  )
    return grid("Petro-Canada", campus, 7.21, 622.7, 642.2, -418.1, -408.55, 7);
  if (!independent.has(id)) return;
  const door =
    z < -390
      ? columbiaEntries.find((t) => t.door.building === id)?.door
      : lesterLobbies.find((t) => t.name === id)?.door;
  if (door && Math.abs(y - door.y) < 1.48)
    return unit(id, door.x, door.z, door.angle, door.y, retailRoom);
  return;
}

function uptown({ x, z, y }: Visitor) {
  if (Math.abs(y - 0.16) > 1.5) return;
  const id = kingName(x, z, y);
  if (id === "Pilot Coffee Roasters")
    return grid(id, king, 2.97, 12.413, 28.341, 120.105, 125.702);
  if (id === "Words Worth Books")
    return grid(id, king, 3.07, 14.164, 38.49, 70.991, 79.634);
  if (id === "Famoso Neapolitan Pizzeria")
    return grid(id, king, 3.06, -30.677, -10.534, -96.604, -87.236);
  if (id === "Ontario Seed Home Hardware")
    return grid(id, king, 3.3, 14.889, 40.62, -132.754, -121.62);
  if (uptownName(x, z) === "Starbucks · King Street South")
    return grid(
      "Starbucks · King Street South",
      axes(1195.4, 1458.5, -Math.PI / 2 - 0.268),
      2.97,
      141.1,
      158,
      -39,
      -23,
    );
  return;
}

function universityCampus({ x, z, y }: Visitor) {
  if (
    x > 144 &&
    z < -143 &&
    Math.abs(y) < 1.5 &&
    davisLocation(x, z, 0) === "Davis Centre · Food court"
  )
    return grid("DC Bytes", campus, 2.88, 144.92, 195.075, -156.53, -143.74);
  if (x < 0 && z < 0) {
    const id = studentLocation(x, z, y);
    if (id === "SLC 0106 · WUSA Thrift" && Math.abs(y - flex) < 1.5)
      return grid(id, union, flex + 2.58, -16.55, -11, -10.64, -0.054);
    if (Math.abs(y - flock) > 1.41) return;
    if (id === "SLC 1101 · Flock Stop")
      return grid(id, union, flock + 2.74, -0.84, 8.63, 17.4, 25.63);
    if (id === "SLC 1124 · Tim Hortons")
      return grid(id, union, flock + 2.74, 16, 35, 13, 20);
    if (id === "SLC 1123 · The Bomber")
      return grid(
        id,
        union,
        flock + 2.74,
        17,
        33,
        -22,
        10,
        8,
        (u, v) => studentLocation(u, v, flock) === id,
      );
  }
  if (z > 290 && z < 330 && x > 160 && x < 216) {
    const id = schLocation(x, z, y);
    if (id === "SCH 223" && Math.abs(y - schLevels[2]) < 1.5)
      return grid(id, campus, 7.48, 171.67, 188.57, 308.73, 320.7);
    if (Math.abs(y - schLevels[1]) > 1.5) return;
    if (id === "SCH 117")
      return grid(
        id,
        campus,
        3.83,
        186.44,
        214.47,
        301.89,
        327.65,
        8,
        (u, v) => schLocation(u, v, schLevels[1]) === id,
      );
    if (id === "SCH 117B")
      return grid(id, campus, 3.83, 186.44, 195.62, 320.72, 327.65);
  }
  if (Math.abs(y - third) < 1.5) {
    const [u, v] = mcGrid.local(x, z);
    if (u >= -28.39 && u <= -18.97 && v >= 3.38 && v <= 11.82)
      return grid("MC 3009", mcGrid, third + 2.82, -28.39, -18.97, 3.38, 11.82);
  }
  if (
    Math.abs(y - scienceFloors[1]) < 1.5 &&
    scienceLocation(x, z, y) === "STC · Starbucks"
  )
    return grid("STC · Starbucks", campus, 2.85, 16.81, 23.49, 73.42, 79.46);
  return;
}

export function shopAt(p: Visitor): ShopRoom | undefined {
  const { x, z, y } = p,
    open = activeInterior();
  if (open) return open.contains(x, z) ? open.shop?.(x, z, y) : undefined;
  const id = plazaAt(x, z);
  if (id) return plaza(id, y);
  if (nearConestoga(x, z)) return mall(x, z, y);
  if (x > 470 && x < 1100 && z > -540 && z < 216) return university(p);
  if (x > 1040 && x < 1413 && z > 1336 && z < 1782) return uptown(p);
  if (x > -108 && x < 216 && z > -237 && z < 337) return universityCampus(p);
  return;
}
