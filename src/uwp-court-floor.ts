import type { Frame } from "./plan.ts";
import { axes } from "./plan.ts";
import { roomSeats } from "./room-seats.ts";
import { towerFrame } from "./uwp-floor.ts";
import * as north from "./uwp-walls.ts";
import * as south from "./south-courts-walls.ts";

// The courtyard wings turn by quarter turns. The public plans and seat
// rows have already been rotated onto the long axis of Grand Commons.
const pairs: [
  string,
  {
    layers: (number | number[][])[][];
    entries: (string | number)[][];
    rooms: (string | number)[][];
    chairs: number[][];
    aprons: number[][];
    stairs: number[][];
  },
  number,
  number,
  number,
  number,
][] = [
  ["UWPCourts", south, 565, 366, 794, 484],
  ["UniversityPlace", north, 481, 193, 679, 325],
];
const doors: any[] = [];
const access: {
  covers: (x: any, z: any) => boolean;
  seat: (x: any, z: any, y: any) => any;
  rooms: (string | number)[][];
  aprons: number[][];
  steps: (number | Frame)[][];
}[] = [];
for (const [building, plan, x0, z0, x1, z1] of pairs) {
  const { chairs, entries, rooms, aprons, stairs } = plan;
  for (const [id, name, u, v, angle, width, y, head, kind] of entries) {
    const options =
      kind === "veneer"
        ? {
            kind: "engineering-room",
            veneer: true,
            swing: -1,
            hinge: -1,
            clear: (width as number) - 0.122,
          }
        : {
            kind: "aluminium",
            hardware: 0xb8b8b1,
            hinge: (name as any).startsWith("Wilmot Court") ? 1 : -1,
            clear: (width as number) - 0.132,
          };
    doors.push({
      ...towerFrame.door(
        building,
        u as number,
        v as number,
        angle as number,
        width as number,
        y as number,
        !id,
      ),
      ...options,
      single: true,
      name,
      head,
      court: id,
    });
  }
  access.push({
    covers: (x: number, z: number) => x >= x0 && x <= x1 && z >= z0 && z <= z1,
    seat: roomSeats(building, rooms, chairs),
    rooms,
    aprons,
    steps: stairs.map(([x, z, angle, width, landing, n, run, rise, y]) => [
      axes(x, z, angle),
      width,
      landing,
      n,
      run,
      rise,
      y,
    ]),
  });
}

export const uwpCourtDoors = doors;
export const courtArrivals = doors
  .filter((door) => door.court)
  .map(({ court, name, x, z, angle, y }) => ({
    id: court,
    name,
    x,
    z,
    angle,
    interior: name,
    exitOffset: 1.746,
    walkIn: [x - Math.sin(angle) * 3.176, z - Math.cos(angle) * 3.176],
    walkHeight: y,
  }));

function roomAt(rooms: (string | number)[][], u: number, v: number) {
  for (const room of rooms) {
    const [, west, north, , east, south] = room;
    if (
      u >= (west as number) &&
      v >= (north as number) &&
      u <= (east as number) &&
      v <= (south as number)
    )
      return room;
  }
}

export function uwpCourtLevel(x: number, z: number) {
  for (const { covers, rooms, aprons, steps } of access) {
    if (!covers(x, z)) continue;
    const [u, v] = towerFrame.local(x, z);
    const room = roomAt(rooms, u, v);
    if (room) return room[3];
    for (const [l, n, r, s, a, b, across] of aprons) {
      if (u < l || v < n || u > r || v > s) continue;
      const t = across ? (u - l) / (r - l) : (v - n) / (s - n);
      return a + (b - a) * t;
    }
    for (const [frame, width, landing, n, run, rise, y] of steps) {
      const [side, along] = (frame as any).local(x, z);
      if (
        Math.abs(side) > (width as number) * 0.5 ||
        along > 0 ||
        along < -landing - (n as number) * (run as number)
      )
        continue;
      return (
        (y as number) +
        (rise as number) *
          Math.min(
            n as any,
            (n as number) + 1 + Math.floor((along + landing) / (run as number)),
          )
      );
    }
  }
}

export function uwpCourtRoom(x: number, z: number, y: number) {
  for (const { covers, rooms } of access) {
    if (!covers(x, z)) continue;
    const room = roomAt(rooms, ...towerFrame.local(x, z));
    if (room && Math.abs((room[3] as number) - y) < 1.12)
      return "UW Place · " + room[0];
  }
}

export function uwpCourtSeat(x: number, z: number, y: number) {
  for (const { covers, seat } of access) {
    if (!covers(x, z)) continue;
    const spot = seat(...towerFrame.local(x, z), y);
    if (!spot) continue;
    [spot.x, spot.z] = towerFrame.point(spot.x, spot.z);
    spot.angle += towerFrame.angle;
    spot.approach = [x, z, y];
    return spot;
  }
}
