import { axes } from "./plan.ts";
import { roomSeats } from "./room-seats.ts";
import { towerFrame } from "./uwp-floor.ts";
import * as north from "./uwp-walls.ts";
import * as south from "./south-courts-walls.ts";

// The courtyard wings turn by quarter turns. The public plans and seat
// rows have already been rotated onto the long axis of Grand Commons.
const pairs = [
  ["UWPCourts", south, 565, 366, 794, 484],
  ["UniversityPlace", north, 481, 193, 679, 325],
];
const doors = [];
const access = [];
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
            clear: width - 0.122,
          }
        : {
            kind: "aluminium",
            hardware: 0xb8b8b1,
            hinge: name.startsWith("Wilmot Court") ? 1 : -1,
            clear: width - 0.132,
          };
    doors.push({
      ...towerFrame.door(building, u, v, angle, width, y, !id),
      ...options,
      single: true,
      name,
      head,
      court: id,
    });
  }
  access.push({
    covers: (x, z) => x >= x0 && x <= x1 && z >= z0 && z <= z1,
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

function roomAt(rooms, u, v) {
  for (const room of rooms) {
    const [, west, north, , east, south] = room;
    if (u >= west && v >= north && u <= east && v <= south) return room;
  }
}

export function uwpCourtLevel(x, z) {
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
      const [side, along] = frame.local(x, z);
      if (
        Math.abs(side) > width * 0.5 ||
        along > 0 ||
        along < -landing - n * run
      )
        continue;
      return (
        y + rise * Math.min(n, n + 1 + Math.floor((along + landing) / run))
      );
    }
  }
}

export function uwpCourtRoom(x, z, y) {
  for (const { covers, rooms } of access) {
    if (!covers(x, z)) continue;
    const room = roomAt(rooms, ...towerFrame.local(x, z));
    if (room && Math.abs(room[3] - y) < 1.12) return "UW Place · " + room[0];
  }
}

export function uwpCourtSeat(x, z, y) {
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
