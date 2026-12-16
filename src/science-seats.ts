import { bench2817, benchPoint } from "./earth-underpass.ts";
import { earthGrade } from "./earth-grade.ts";
import { clubSeats } from "./stc-clubs.ts";
import {
  gatherings,
  gatheringSeats,
  banks370,
  seat370,
} from "./biology-classroom-floor.ts";
import { auditorium, theatres, theatreSeat } from "./teaching-plan.ts";
import { conference, seminars, seminarRows, study1013 } from "./stc-rooms.ts";
import { axes } from "./plan.ts";
import { lecture271 } from "./biology-one-floor.ts";
import { seminar350 } from "./biology-two-floor.ts";
import { biologyFloors } from "./science-levels.ts";

const [g, m, h] = biologyFloors;
const scienceSeats = gatherings.flatMap(gatheringSeats);
for (const row of banks370)
  for (const edge of [0, 4]) scienceSeats.push(seat370(row, edge));

// Preserve the aisle point and its own tread height when standing up.
// The end of a curved row sits a little nearer the stage than its centre.
const { front, back, center, rows, north, south } = lecture271;
for (let i = 0; i < rows; i++) {
  const step = (back - front) / rows,
    rise = (m - g) / rows;
  for (const side of [-1, 1]) {
    const q = side * (4.4895 - 4.4895 / (i > 8 ? 18 : 17));
    const angle = -Math.PI / 2 - 0.0554 * q;
    const x = front + step * i + 0.326 + 0.523 * (1 - (q / 4.49) ** 2);
    scienceSeats.push({
      id: "B1/271/" + i + "/" + side,
      x: x + 0.064 * Math.sin(angle),
      z: center + q + 0.064 * Math.cos(angle),
      y: g + rise * (i + 1) + 0.475,
      angle,
      approach: [
        x,
        side < 0 ? north : south,
        g + ((m - g) * (x - front)) / (back - front),
      ],
    });
  }
}

// Both ends of the paired tables leave a clear path across the pods.
// The backs of the mobile chairs follow the individual table angles.
const skew = [0.048, -0.043, 0.066, -0.084, 0.038, 0.018, -0.043, 0.021];
for (const [i, [px, pz]] of seminar350.entries()) {
  const a = skew[i],
    frame = axes(px, pz, a);
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const v = side * (0.868 + 0.041 * Math.sin(px * end + pz + side));
      const [x, z] = frame.point(0.633 * end, v);
      scienceSeats.push({
        id: "B2/350/" + i + "/" + side + "/" + end,
        x,
        z,
        y: h + 0.485,
        angle:
          a + (side > 0 ? Math.PI : 0) + 0.073 * Math.sin(pz + side + end * 4),
        approach: [px + end * 1.582, z, h],
      });
    }
}

for (const room of theatres) {
  for (let i = 0; i < room.rows; i++)
    for (const side of [-1, 1]) {
      if (room !== auditorium && !i && side < 0) continue;
      scienceSeats.push(theatreSeat(room, i, side));
    }
}
for (const [i, center] of study1013.x.entries()) {
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const z = study1013.z + side * 0.694;
      scienceSeats.push({
        id: "STC/1013/" + i + "/" + side + "/" + end,
        x: center + end * 0.3965,
        z,
        y: study1013.y + 0.467,
        angle: side > 0 ? Math.PI : 0,
        approach: [center + end * 1.274, z, study1013.y],
      });
    }
}
for (const room of seminars) {
  for (const { u, i, side } of seminarRows(room)) {
    const [x, z] = room.frame.point(u + 0.486, side * 0.932);
    scienceSeats.push({
      id: "STC/" + room.name + "/" + i + "/" + side,
      x,
      z,
      y: room.y + 0.476,
      angle: room.frame.angle - Math.PI / 2,
      approach: [...room.frame.point(u + 0.486, side * 0.154), room.y],
    });
  }
}
for (const s of [-1, 1])
  for (let i = 0; i < 4; i++) {
    const x = conference.x + (i - 1.5) * 0.692;
    scienceSeats.push({
      id: "STC/2062/" + s + "/" + i,
      x,
      z: conference.z + s * 0.87,
      y: conference.y + 0.476,
      angle: s > 0 ? Math.PI : 0,
      approach: [x, conference.z + s * 1.536, conference.y],
    });
  }

scienceSeats.push(...clubSeats);

for (const u of [-0.612, 0, 0.612]) {
  const [x, z] = benchPoint(u, 0.026);
  const [ax, az] = benchPoint(u, 0.932);
  scienceSeats.push({
    id: "EIT/Physics Walk/" + u,
    x,
    z,
    angle: bench2817.angle,
    y: bench2817.base + 0.466,
    approach: [ax, az, earthGrade(ax, az)!],
  });
}

// Index the approach points so that rows several rooms away need
// no checks while the player is moving. Include both sides of tile edges.
const reach = 0.603;
const grid = new Map<number, (typeof scienceSeats)[number][]>();
const tile = (n: number) => Math.floor(n / 5);
for (const seat of scienceSeats) {
  const [x, z] = seat.approach;
  for (let i = tile(x - reach); i <= tile(x + reach); i++)
    for (let j = tile(z - reach); j <= tile(z + reach); j++) {
      const key = i * 1000 + j;
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key)!.push!(seat)!;
    }
}
export function scienceSeatNear(x: number, z: number, y: number) {
  const seats = grid.get(tile(x) * 1000 + tile(z));
  if (!seats) return;
  let best: (typeof scienceSeats)[number] | undefined,
    distance = reach ** 2;
  for (const seat of seats) {
    const [ax, az, feet] = seat.approach;
    if (Math.abs(feet - y) > 0.31) continue;
    const d = (ax - x) ** 2 + (az - z) ** 2;
    if (d < distance) {
      best = seat;
      distance = d;
    }
  }
  return best;
}
