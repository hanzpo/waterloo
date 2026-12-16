import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { flight, stairEdges } from "./levels.ts";
import { onPlan } from "./plan.ts";
import { planWalls, stairHeight } from "./plan-walk.ts";
import { roomSeats } from "./room-seats.ts";
import {
  rooms,
  entries,
  aisleSeats,
  climbs,
  landings,
  outline,
  cpaPerimeter,
  cpaRows,
} from "./hagey-plan.ts";
import { layers } from "./hagey-walls.ts";

export const hageyLevels = outline.slice(0, 3).map(([y]) => y);
const [one, two, three] = hageyLevels;
const basement = outline[3][0];
const flights = climbs.map((args) =>
  (flight as any)(
    ...(args as [
      number | number[],
      number | number[],
      number | number[],
      number | number[],
    ] as any),
  ),
);
const indoors = (x: number, z: number) =>
  x >= -23.1 && x <= 106.409 && z >= 310.17 && z <= 431.64;
const flatRooms = rooms.filter(([id]) => id !== "1101");
const seatNear = roomSeats("HH", flatRooms, aisleSeats);
// Each row has a different floor height. Keep the aisle-end chair on
// its own row even when adjacent decks are only one riser apart.
const lectureSeats = cpaRows.slice(0, -1).map(([, rise], i) => {
  const y = one + rise;
  return roomSeats(
    "HH",
    [["1101-" + (i + 1), 51.18, 329.62, y, 73.08, 351.56]],
    aisleSeats.filter(
      ([x, z, h]) =>
        Math.abs(h - y - 0.477) < 0.006 && onPlan(x, z, cpaPerimeter),
    ),
  );
});

export const hageyDoors = entries.map(([id, x, z, y, angle, width, use]) => ({
  building: "HH",
  name: "HH " + id,
  room: use && id !== "2102" ? undefined : id,
  internal: use !== "exit",
  single: width < 1.575,
  kind: id.startsWith("Theatre ")
    ? "hh-theatre"
    : use || /^2102[A-C]$/.test(id)
      ? undefined
      : x >= 32.4 && z < 370
        ? "saf-room"
        : width < 1.575
          ? "lecture"
          : "link",
  finish: !use ? 0x985d38 : undefined,
  // These openings are visible across multiple floors of the same hall.
  storey:
    id === "1101" ||
    id === "159" ||
    id === "276" ||
    id === "2034" ||
    id === "3819" ||
    id === "3042" ||
    id === "280" ||
    id === "180" ||
    id === "1034"
      ? 0
      : hageyLevels.indexOf(y) + 1,
  x,
  z,
  y,
  angle,
  width,
}));

function underpass(x: number, z: number, h: any) {
  if (h >= -0.26) return;
  // Between the two stair enclosures the asphalt dips below -0.26.
  // The landing under this walk is at -2.769, well below the pavement.
  if (x >= 3.423 && x <= 6.898 && z >= 346.466 && z <= 349.447 && h > basement)
    return;
  if (x >= 47.336 && x <= 50.571 && z <= 322.629) return basement;
  if (x >= 50.571 && z >= 321.36 && z <= 323.95)
    return basement - 0.487 * Math.min(1, Math.max(0, (x - 60) / 18));
  if (onPlan(x, z, outline[3][1]) || onPlan(x, z, outline[4][1]))
    return basement;
}

// Follow the three banks of the house independently. The orchestra and
// balcony each rake in three directions and overlap for several rows.
const unit = (t: number) => Math.max(0, Math.min(1, t));
function audience(x: number, z: number, h: any) {
  if (h > 4.3) {
    if (!onPlan(x, z, outline[7][1])) return;
    const d = Math.max((449.7 - x - z) / Math.SQRT2, 32.369 - x, 407.569 - z);
    const side = Math.min((x - 19.523) / 1.826, (z - 394.117) / 1.824);
    return two + unit(side) * (-0.833 + unit((d - 8.91) / 4.191) * 1.269);
  }
  if (onPlan(x, z, outline[8][1])) return outline[8][0];
  if (onPlan(x, z, outline[6][1])) {
    const d = Math.max(
      (447.708 - x - z) / 12.767,
      (33.362 - x) / 8.222,
      (408.562 - z) / 8.222,
    );
    return 0.701 + 1.434 * unit(d);
  }
}

// Both aisle heads open onto 2802. The first three rows break on
// centre. Behind the cross aisle the rake splits into two stair runs.
function accounting(x: number, z: number) {
  if (!onPlan(x, z, cpaPerimeter)) return;
  const dx = x - 65.883,
    dz = z - 336.841;
  const angle = (Math.atan2(dz, dx) * 180) / Math.PI;
  if (angle < -162 || (angle >= 72 && angle <= 180)) {
    const r = Math.hypot(dx, dz);
    const theta = angle < 0 ? angle + 360 : angle;
    if (r >= 13.334) return two;
    const inAisle = Math.abs(theta - 135) < 25.03 + 44 / Math.max(1, r);
    const onStairs = Math.abs(Math.abs(theta - 135) - 24.97) * r < 45;
    let floor = 0;
    for (let i = 1; i < cpaRows.length; i++) {
      const [edge, h] = cpaRows[i];
      // The foremost desks are drawn about an axis 1.41 m
      // closer to the board, just inside the entrance cross aisle.
      const radial = i < 3 ? Math.hypot(dx - 0.997, dz + 0.997) - 1.41 : r;
      const run = i === 9 ? 0.72 : i === 3 ? 0.846 : i < 3 ? 0.342 : 0.584;
      if (radial < edge) {
        if ((i > 3 && !onStairs) || (i <= 3 && !inAisle)) return one + floor;
        return one + floor + (h - floor) * unit((radial - edge + run) / run);
      }
      floor = h;
    }
  }
  return one;
}

export function hageyLevel(x: number, z: number, h: number | Matrix4 = 0) {
  if (!indoors(x, z)) return;
  if (x >= 53.274 && x <= 55.477 && z > 407.487 && z < 410.22) {
    const dx = x - 53.8996,
      dz = z - 409.3247;
    if (Math.abs(dx + dz) <= 1.303 && dx - dz >= 0 && dx - dz <= 1.126)
      return one;
  }
  const tread = stairHeight(flights, landings, x, z, h as number, 0.862);
  if (tread !== undefined) return tread;
  const link = underpass(x, z, h);
  if (link !== undefined) return link;
  if ((h as number) < -0.26 || x > 77.009 || z < 324.941) return;
  if ((h as number) < 8.05) {
    const row =
      z >= 394 && x >= 19 && x <= 56
        ? audience(x, z, h)
        : z >= 329.6 && z <= 351.57 && x >= 51.15 && x < 73.09
          ? accounting(x, z)
          : undefined;
    if (row !== undefined) return row;
  }
  const level = (h as number) < 4.07 ? 0 : (h as number) < 7.9 ? 1 : 2;
  if (onPlan(x, z, outline[level][1])) return hageyLevels[level];
}

export function hageyLocation(x: number, z: number, h: number) {
  const y = hageyLevel(x, z, h);
  if (y === undefined) return;
  if (y < 0) return z < 324 ? "HH · Arts tunnel" : "Hagey Hall · Lower level";
  if (x >= 19 && z >= 394 && y < 7.8) {
    if (onPlan(x, z, outline[7][1]) && y > 4.3)
      return "Humanities Theatre · Balcony";
    if (onPlan(x, z, outline[6][1]) || onPlan(x, z, outline[8][1]))
      return "Humanities Theatre";
  }
  if (
    y < 7 &&
    x >= 51.15 &&
    x < 73.09 &&
    z < 351.57 &&
    onPlan(x, z, cpaPerimeter)
  )
    return "HH 1101";
  // The two sides of HH 280 open onto a diagonal gallery. An
  // axis-aligned room box would label parts of the Hub and the theatre.
  if (y === two && x > 9.9 && x < 28.7 && z > 385.8 && z < 404.6) {
    const u = (x - 9.978 - (z - 397.773)) / Math.SQRT2;
    const v = (x - 9.978 + z - 397.773) / Math.SQRT2;
    if (u >= 0 && u <= 16.851 && v >= 0 && v <= 9.47)
      return "HH 280 · Finance and Data Analytics Lab";
  }
  if (y === one && x > 7.15 && x < 13.57 && z > 370.1 && z < 375.29)
    return "Hagey Hall · H³ Café";
  for (const [id, x0, z0, base, x1, z1] of flatRooms) {
    if (y !== base || x < x0 || z < z0 || x > x1 || z > z1) continue;
    if (id === "280" || id === "159" || id === "276") continue;
    if (id === "180") return "HH 180 · Studio 180";
    if (id === "2034") return "HH 2034 · Project Cube";
    if (id === "3042") return "HH 3042 · Study Deck";
    if (id === "1042") return "HH 1042 · Founders Hall";
    if (id === "2102") return "HH 2102 · CPA Student Lounge";
    return "HH " + id;
  }
  if (x > 35.4 && x < 51.42 && z >= 354.9 && z < 365.98)
    return "SAF · Don Craig Atrium";
  if (x > 32.48 && z <= 370.08) return "School of Accounting and Finance";
  if (y === one) return "Hagey Hall";
  if (y === two) return "Hagey Hall · Second floor";
  if (y === three) return "Hagey Hall · Third floor";
  return "Hagey Hall · Stairs";
}

export function hageySeatNear(x: number, z: number, h: number) {
  if (!indoors(x, z)) return;
  if (h < two && x > 51 && z < 352 && onPlan(x, z, cpaPerimeter)) {
    for (const near of lectureSeats) {
      const seat = near(x, z, h);
      if (seat) return seat;
    }
    return;
  }
  return seatNear(x, z, h);
}

export function hageyWalls(walls: Walls) {
  planWalls(walls, layers);
  for (const step of flights) stairEdges(walls, step);
}
