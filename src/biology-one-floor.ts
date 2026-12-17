import type { Walls } from "./motion.ts";
import type { Flight } from "./levels.ts";
import {
  biologyClassDoors,
  biologyClassName,
  biologyClassTables,
  classroomBreaks,
} from "./biology-classroom-floor.ts";
import { flight } from "./levels.ts";
import { biologyFloors } from "./science-levels.ts";

const [g, m, h] = biologyFloors;
const { PI } = Math;

// The lecture theatre appears on two plans. Its lower lobby sits in
// front of 168 and the upper one wraps around the last row at 271.
export const lecture271 = {
  front: 44.124,
  back: 55.318,
  rows: 12,
  center: 28.738,
  north: 23.412,
  south: 34.064,
  halfBank: 4.537,
};

function core(
  names: string[],
  start: number,
  turn: number,
  limit: number,
  first: number,
  second: number,
  width: number,
) {
  const flights: { landing: number; up: Flight; down: Flight }[] = [];
  for (let i = 0; i < 2; i++) {
    const base = biologyFloors[i],
      top = biologyFloors[i + 1];
    const landing = (base + top) / 2;
    flights.push({
      landing,
      up: flight([start, base, first], [turn, landing, first], width, 11),
      down: flight([turn, landing, second], [start, top, second], width, 11),
    });
  }
  return { names, start, turn, limit, first, second, width, flights };
}

export const biologyOneWells = [
  core(["185", "297", "384"], 67.049, 69.601, 71.299, 18.293, 19.878, 1.457),
  core(["192", "299B", "386"], 56.009, 53.121, 51.673, 83.13, 81.469, 1.554),
];

function portal(
  name: string,
  x: number,
  z: number,
  angle: number,
  width: number,
  y: number,
  options: {
    kind?: string;
    swing?: number;
    internal?: boolean;
    assist?: boolean;
  } = {},
) {
  return {
    name,
    x,
    z,
    angle,
    width,
    y,
    building: "B1",
    clear: width - (width < 1.3 ? 0.118 : 0.166),
    single: width < 1.3,
    kind: "passage",
    internal: true,
    ...options,
  };
}
export const biologyOneDoors = [
  ...biologyClassDoors.filter((d) => d.building === "B1"),
  portal("160", 64.14, 35.082, -PI / 2, 1.151, g, { kind: "glass", swing: -1 }),
  portal("191 East", 71.33, 38.405, PI / 2, 1.853, g, {
    internal: false,
    kind: "glass",
    assist: true,
  }),
  portal("191", 69.421, 38.405, PI / 2, 1.853, g, { kind: "glass", swing: -1 }),
  portal("271 lower north", 51.461, 22.005, PI / 2, 1.588, g),
  portal("271 lower south", 51.461, 35.483, PI / 2, 1.588, g),
  portal("270A", 48.329, 19.093, -PI / 2, 1.694, m),
  portal("270C", 52.923, 19.093, -PI / 2, 1.695, m),
  portal("271 north", 56.762, 20.608, PI, 1.902, m),
  portal("271B", 57.027, 22.548, PI, 1.571, m, { swing: -1 }),
  portal("271 south", 56.762, 36.876, 0, 1.902, m),
  portal("271C", 57.027, 34.926, 0, 1.571, m, { swing: -1 }),
  portal("270", 48.329, 38.405, -PI / 2, 1.735, m),
  portal("383A", 48.329, 38.405, -PI / 2, 1.753, h),
  ...biologyFloors.flatMap((y, i) => [
    portal(biologyOneWells[0].names[i], 65.128, 19.093, -PI / 2, 1.777, y, {
      swing: -1,
    }),
    portal(["190", "299", "385B"][i], 59.879, 40.05, PI, 1.808, y),
  ]),
  portal("299B", 58.528, 82.156, PI / 2, 1.845, m),
  portal("386", 58.528, 82.156, PI / 2, 1.845, h),
];

// Avoid treating the outside passage under the ESC bridge as a room.
// B2 owns the first half of the two east-west halls.
function contains(x: number, z: number) {
  if (z < 9.753 || z > 87.702 || x < 39.712 || x >= 72.716) return false;
  if (z < 17.562) return x >= 47.029;
  if (z < 40.05)
    return x >= 48.329 || (x > 39.794 && z >= 20.864 && z < 37.059);
  if (z <= 84.352) return x >= 47.048;
  return x >= 53.29 && x < 66.41;
}
const nearest = (y: number) => (y > (m + h) / 2 ? h : y > (g + m) / 2 ? m : g);
export function biologyOneY(x: number, z: number, y: number) {
  if (!contains(x, z)) return;
  for (const w of biologyOneWells) {
    const dir = Math.sign(w.turn - w.start);
    if (
      (x - w.start) * dir < 0 ||
      (x - w.limit) * dir > 0 ||
      z < Math.min(w.first, w.second) - w.width / 2 ||
      z > Math.max(w.first, w.second) + w.width / 2
    )
      continue;
    let support = g;
    for (const { up, down, landing } of w.flights) {
      const p =
        (x - w.turn) * dir >= 0
          ? landing
          : (up.tread(x, z) ?? down.tread(x, z));
      if (p !== undefined && p <= y + 0.15) support = p;
    }
    return support;
  }
  if (y < (h + m) / 2 && x < 58.376 && z > 20.592 && z < 36.892) {
    const { front, back, center } = lecture271;
    if (Math.abs(z - center) < 5.864)
      return (
        g + (m - g) * Math.max(0, Math.min(1, (x - front) / (back - front)))
      );
    if (x < 55.521) return g;
  }
  return nearest(y);
}

export function biologyOneName(x: number, z: number, y: number) {
  if (!contains(x, z)) return "";
  const room = biologyClassName(x, z, y);
  if (room) return room;
  const i = biologyFloors.indexOf(nearest(y));
  if (
    i !== 2 &&
    z >= 20.774 &&
    z <= 36.704 &&
    x <= 58.342 &&
    (x < 51.474 || i === 1)
  )
    return "Biology 1 · Lecture hall 271";
  if (i === 0 && z >= 33.23 && z < 40.05 && x > 71.337) return "";
  if (i !== 0 && x > 63.51 && z > 36.84 && z < 39.94)
    return "Biology 1 · Earth Sciences & Chemistry link";
  for (const [j, w] of biologyOneWells.entries())
    if (
      j === 0
        ? x > 65.118 && z > 17.482 && z < 20.778
        : x < 58.546 && z > 80.507 && z < 84.162
    )
      return "Biology 1 · Stair " + w.names[i];
  return "Biology 1 · " + ["first floor", "second floor", "third floor"][i];
}
function gaps(
  set: Walls,
  n: number,
  s: number,
  x: number,
  axis: boolean,
  breaks: number[][],
) {
  const p = (d: number): [number, number] => (axis ? [x, d] : [d, x]);
  for (const [at, width] of breaks) {
    if (at - width * 0.5 > n) set.add(p(n), p(at - width * 0.5));
    n = at + width * 0.5;
  }
  if (s > n) set.add(p(n), p(s));
}

export function biologyOneWalls(walls: Walls) {
  const solid = walls.between(g - 0.41, h + 2.88);
  solid.poly([
    [47.029, 17.562],
    [47.029, 9.753],
    [72.716, 9.753],
    [72.716, 33.23],
  ]);
  solid.poly([
    [72.716, 40.05],
    [72.716, 84.352],
    [66.41, 84.352],
    [66.41, 94.814],
    [72.914, 97.978],
    [72.914, 108.802],
    [69.689, 110.331],
    [66.403, 108.802],
    [63.196, 110.331],
    [59.91, 108.802],
    [56.658, 110.331],
    [53.401, 108.802],
    [50.159, 110.331],
    [46.904, 108.802],
    [46.904, 97.978],
    [53.29, 94.814],
    [53.29, 84.352],
    [47.048, 84.352],
    [47.048, 40.05],
  ]);
  biologyClassTables(walls, "B1");
  solid.poly([
    [65.128, 20.608],
    [71.33, 20.608],
    [71.33, 17.562],
  ]);
  solid.add([63.411, 20.608], [65.128, 20.608]);
  solid.add([63.411, 20.608], [63.411, 33.23]);
  walls.between(g - 0.39, m + 1.967).add([58.368, 22.857], [58.368, 34.617]);
  solid.poly([
    [58.528, 80.508],
    [51.641, 80.508],
    [51.641, 84.124],
    [61.137, 84.124],
  ]);
  for (const w of biologyOneWells) {
    const center = (w.first + w.second) * 0.5;
    solid.add([w.start, center], [w.turn, center], 0.062, false);
    const guard = (y: number, z: number) =>
      walls
        .between(y - 0.431, y + 1.57)
        .add(
          [w.start, z - w.width * 0.5],
          [w.start, z + w.width * 0.5],
          0.04,
          false,
        );
    guard(g, w.second);
    guard(h, w.first);
  }
  for (const [i, y] of biologyFloors.entries()) {
    const band = walls.between(y - 0.682, y + 1.734);
    gaps(band, 17.562, 20.608, 65.128, true, [[19.093, 1.777]]);
    gaps(band, 48.329, 72.716, 40.05, false, [[59.879, 1.808]]);
    classroomBreaks(
      band,
      y,
      "z",
      17.562,
      i === 1 ? 16.791 : 17.562,
      48.329,
      71.33,
    );
    const [n, s] = [
      [40.282, 51.26],
      [40.282, 46.121],
      [47.663, 62.149],
    ][i];
    band.add([58.528, 40.05], [58.528, n]);
    classroomBreaks(band, y, "x", 58.528, 57.793, n, s);
    band.add([58.528, s], [58.528, 80.508]);
    const edge = i === 1 ? 51.122 : 47.192;
    band.poly([
      [57.793, n],
      [edge, n],
      [edge, s],
      [57.793, s],
    ]);
    if (i === 1)
      band.poly([
        [63.498, 16.791],
        [63.498, 9.975],
        [72.335, 9.975],
        [72.335, 16.791],
      ]);
    if (i === 2) {
      band.add([61.137, 40.05], [61.137, 59.741]);
      classroomBreaks(band, y, "x", 61.137, 61.849, 59.741, 71.791);
      band.add([61.137, 71.791], [61.137, 84.124]);
      band.poly([
        [61.849, 59.741],
        [72.446, 59.741],
        [72.446, 71.791],
        [61.849, 71.791],
      ]);
    } else band.add([61.137, 40.05], [61.137, 84.124]);
    if (!i) {
      band.poly([
        [72.716, 33.23],
        [63.411, 33.23],
      ]);
      band.add([64.14, 36.876], [71.33, 36.876]);
      band.add([71.33, 33.23], [71.33, 36.876]);
      gaps(band, 33.23, 36.876, 64.14, true, [[35.082, 1.151]]);
      band.rect(67.512, 33.747, 4.31, 0.866, false);
      band.rect(68.171, 35.955, 1.679, 0.728, false);
      band.rect(70.379, 35.087, 1.725, 3.372, false);
      gaps(band, 36.876, 40.05, 71.33, true, [[38.405, 1.853]]);
      gaps(band, 36.876, 40.05, 69.421, true, [[38.405, 1.853]]);
      band.poly([
        [48.329, 20.608],
        [54.994, 20.608],
        [54.994, 21.083],
        [58.368, 21.083],
      ]);
      band.poly([
        [48.329, 36.876],
        [54.994, 36.876],
        [54.994, 36.389],
        [58.368, 36.389],
      ]);
      band.add([51.461, 21.06], [43.64, 21.565]);
      band.add([51.461, 36.426], [43.64, 35.914]);
      for (const [z, side] of [
        [22.005, -1],
        [35.483, 1],
      ]) {
        const edge = z - side * 0.852;
        gaps(band, z - 0.895, z + 0.895, 51.461, true, [[z, 1.588]]);
        band.add([44.192, edge], [58.368, edge]);
      }
    } else {
      band.poly([
        [63.411, 33.23],
        [63.411, 36.876],
        [72.716, 36.876],
        [72.716, 33.23],
      ]);
      gaps(band, 80.508, 84.124, 58.528, true, [[82.156, 1.845]]);
      gaps(band, 36.876, 40.05, 48.329, true, [
        [38.405, i === 1 ? 1.735 : 1.753],
      ]);
      if (i === 1) {
        for (const x of [48.329, 52.923])
          gaps(band, 17.562, 20.608, x, true, [[19.093, 1.694]]);
        for (const z of [20.608, 36.876])
          gaps(band, 48.329, 58.368, z, false, [[56.762, 1.902]]);
        for (const [z, side] of [
          [22.548, -1],
          [34.926, 1],
        ]) {
          gaps(band, 55.505, 58.368, z, false, [[57.027, 1.571]]);
          band.add([55.505, z + 0.7 * side], [55.505, z - 0.38 * side]);
        }
      } else {
        band.poly([
          [55.028, 17.562],
          [55.028, 20.608],
          [58.368, 20.608],
          [58.368, 26.395],
          [53.016, 26.395],
          [53.016, 20.882],
          [48.329, 20.882],
        ]);
        band.poly([
          [58.368, 28.323],
          [53.016, 28.323],
          [53.016, 36.876],
          [48.329, 36.876],
        ]);
        band.poly([
          [53.016, 36.876],
          [58.368, 36.876],
          [58.368, 28.323],
        ]);
      }
    }
  }
  const room = walls.between(g - 0.341, m + 1.656);
  room.poly([
    [43.696, 21.562],
    [41.022, 22.932],
    [40.139, 24.324],
    [40.139, 33.14],
    [41.022, 34.532],
    [43.696, 35.918],
  ]);
  const { front, back, halfBank, center } = lecture271;
  room.rect((front + back) * 0.5, center, back - front, halfBank * 2, false);
  room.rect(41.846, 26.038, 1.134, 1.62, false);
  // Face of the sloped acoustic returns beside the steps and last row.
  for (const side of [-1, 1]) {
    room.add([44.19, center + side * 5.874], [55.602, center + side * 5.874]);
    walls
      .between(m - 0.78, m + 1.61)
      .add([55.602, center + side * 5.874], [55.602, center + side * 8.111]);
  }
}
