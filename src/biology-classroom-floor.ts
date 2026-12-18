import type { Walls } from "./motion.ts";
import { biologyFloors } from "./science-levels.ts";
import { axes, floorWalls } from "./plan.ts";

const [g, m, h] = biologyFloors;
const { PI } = Math;
// In B2 the doors sit in the hall face of the deep storage wall.
// The same small recesses reappear at the doors on either side of 385.
const westDoors: [string, number, number, number, number, number, number?][] = [
  ["169 north", 58.528, 42.982, PI / 2, 1.016, g],
  ["169 south", 58.528, 49.076, PI / 2, 1.016, g, 1],
  ["266", 64.147, 17.562, 0, 1.024, m, 1],
  ["273", 58.528, 43.082, PI / 2, 1.016, m, 1],
  ["370", 41.866, 37.094, 0, 1.878, h],
  ["374 north", 58.528, 49.68, PI / 2, 1.017, h],
  ["374 south", 58.528, 59.966, PI / 2, 1.017, h, 1],
  ["378 north", 61.137, 60.601, -PI / 2, 1.012, h, 1],
  ["378 south", 61.137, 70.903, -PI / 2, 1.012, h],
];
const spineDoors: [string, number, number, number, number, number, number?][] =
  [
    ["149 west", -20.534, 28.637, PI, 1.013, g, 1],
    ["149 middle", -12.511, 28.637, PI, 1.016, g],
    ["149 east", -9.563, 28.637, PI, 1.016, g],
    ["150 west", -9.567, 26.118, 0, 1.02, g],
    ["150 east", 1.404, 26.118, 0, 1.02, g, 1],
    ["151 west", -5.906, 28.637, PI, 1.016, g, 1],
    ["151 east", 5.061, 28.637, PI, 1.016, g],
    ["351 west", -20.562, 28.637, PI, 1.013, h, 1],
    ["351 east", -9.588, 28.637, PI, 1.021, h],
    ["355 west", -5.94, 28.637, PI, 1.019, h, 1],
    ["355 east", 5.045, 28.637, PI, 1.015, h],
  ];
function opening(
  building: string,
  [name, x, z, angle, width, y, hinge = -1]: [
    string,
    number,
    number,
    number,
    number,
    number,
    (number | undefined)?,
  ],
) {
  const single = width < 1.3;
  return {
    building,
    name,
    x,
    z,
    angle,
    width,
    y,
    single,
    hinge,
    internal: true,
    kind: "passage",
    clear: width - (single ? 0.108 : 0.148),
    swing: -1,
  };
}
export const biologyClassDoors = [
  ...westDoors.map((d) => opening("B1", d)),
  ...spineDoors.map((d) => opening("B2", d)),
];
// The library and seminar room have a continuous writing surface.
// Chairs on the ends of the library table face into the room.
export const gatherings = [
  {
    name: "266",
    x: 68.092,
    z: 13.429,
    y: m,
    w: 5.882,
    d: 3.329,
    across: 8,
    end: 5,
  },
  {
    name: "273",
    x: 54.644,
    z: 43.171,
    y: m,
    w: 3.611,
    d: 1.226,
    across: 5,
    end: 1,
  },
];
export function gatheringSeats({
  name,
  x,
  z,
  y,
  w,
  d,
  across,
  end,
}: {
  name: string;
  x: number;
  z: number;
  y: number;
  w: number;
  d: number;
  across: number;
  end: number;
}) {
  const seats: {
    id: string;
    x: number;
    z: number;
    y: number;
    angle: number;
    approach: number[];
  }[] = [];
  for (const side of [-1, 1]) {
    for (let j = 0; j < across; j++) {
      const X = x + w * ((j + 0.5) / across - 0.5);
      seats.push({
        id: "B1/" + name + "/side/" + side + "/" + j,
        x: X,
        z: z + side * (d / 2 + 0.274),
        y: y + 0.478,
        angle: side > 0 ? PI : 0,
        approach: [X, z + side * (d / 2 + 0.971), y],
      });
    }
    for (let j = 0; j < end; j++) {
      const Z = z + d * ((j + 0.5) / end - 0.5);
      seats.push({
        id: "B1/" + name + "/end/" + side + "/" + j,
        x: x + side * (w / 2 + 0.296),
        z: Z,
        y: y + 0.478,
        angle: (-side * PI) / 2,
        approach: [x + side * (w / 2 + 0.954), Z, y],
      });
    }
  }
  return seats;
}
// 370 has a wide flat room above 271. Keep the east opening in line
// with the cross aisle and the double door clear on the return side.
export const banks370: {
  row: number;
  side: number;
  x: number;
  z: number;
  y: number;
  w: number;
}[] = [];
for (let row = 0; row < 8; row++) {
  const x = 42.461 + 1.245 * row;
  for (const side of [-1, 1]) {
    const z = 28.846 + side * 3.639;
    banks370.push({ row, side, x, z, y: h, w: 5.714 });
  }
}
export function seat370(
  { row, x, y, side }: { row: number; x: number; y: number; side: number },
  place: number,
) {
  const z = 28.846 + side * (1.382 + place * 1.128);
  return {
    id: "B1/370/" + row + "/" + side + "/" + place,
    x: x + 0.547,
    z,
    y: y + 0.478,
    angle: -PI / 2,
    approach: [x + 0.515, 28.846 + side * (place === 0 ? 0.313 : 7.187), y],
  };
}
function table(
  x: number,
  z: number,
  w: number,
  d: number,
  angle: number,
  stations: number,
  style: string,
) {
  return { x, z, w, d, angle, stations, style };
}
const across = (
  x: number,
  z: number,
  w: number,
  stations: number,
  style: string,
) => table(x, z, w, 1.344, 0, stations, style);
const along = (
  x: number,
  z: number,
  w: number,
  stations: number,
  style: string,
) => table(x, z, w, 1.369, -PI / 2, stations, style);
// The plan gives walls, doors and piers. Work bays are fitted to the
// usable span between those piers, leaving cross aisles at the doors.
export const biologyPracticals = [
  {
    building: "B1",
    name: "169",
    y: g,
    box: [47.236, 40.374, 57.778, 51.22],
    tables: [
      across(52.366, 42.925, 6.169, 4, "maple"),
      across(52.366, 45.96, 6.169, 4, "maple"),
      across(52.366, 48.97, 6.169, 4, "maple"),
    ],
  },
  {
    building: "B1",
    name: "374",
    y: h,
    box: [47.236, 47.664, 57.778, 62.144],
    tables: [
      ...[50.473, 53.466, 56.451, 59.483].map((z) =>
        across(52.118, z, 6.418, 4, "optics"),
      ),
    ],
  },
  {
    building: "B1",
    name: "378",
    y: h,
    box: [61.838, 59.744, 72.481, 71.791],
    tables: [
      along(64.248, 65.673, 7.367, 5, "optics"),
      along(67.242, 65.673, 7.367, 5, "optics"),
      along(70.25, 65.673, 7.367, 5, "optics"),
    ],
  },
  {
    building: "B2",
    name: "149",
    y: g,
    box: [-22.412, 29.365, -7.738, 39.443],
    tables: [
      ...[-19.606, -16.607, -13.625, -10.573].map((x) =>
        along(x, 34.405, 5.886, 4, "optics"),
      ),
    ],
  },
  {
    building: "B2",
    name: "150",
    y: g,
    box: [-11.498, 14.837, 3.12, 25.31],
    tables: [
      ...[16.969, 20.111, 23.2].flatMap((z) => [
        across(-7.287, z, 4.282, 3, "maple"),
        across(-1.122, z, 4.285, 3, "maple"),
      ]),
    ],
  },
  {
    building: "B2",
    name: "151",
    y: g,
    box: [-7.738, 29.365, 6.896, 39.443],
    tables: [
      ...[31.489, 34.402, 37.319].flatMap((z) => [
        across(-3.806, z, 4.162, 3, "slate"),
        across(2.938, z, 4.162, 3, "slate"),
      ]),
    ],
  },
  {
    building: "B2",
    name: "351",
    y: h,
    box: [-22.412, 29.365, -7.738, 39.443],
    tables: [
      along(-19.344, 34.386, 5.953, 4, "slate"),
      along(-15.154, 34.386, 5.953, 4, "slate"),
      along(-11.061, 34.386, 5.953, 4, "slate"),
    ],
  },
  {
    building: "B2",
    name: "355",
    y: h,
    box: [-7.738, 29.365, 6.896, 39.443],
    tables: [
      ...[-4.949, -1.916, 1.122, 4.263].map((x) =>
        along(x, 34.285, 6.162, 4, "optics"),
      ),
    ],
  },
];
export function biologyClassName(x: number, z: number, y: number) {
  if (Math.abs(y - m) < 0.81) {
    if (x > 63.498 && x < 72.71 && z > 9.75 && z < 17.56)
      return "Biology 1 · Conference room 266";
    if (x > 51.12 && x < 58.53 && z > 40.29 && z < 46.11)
      return "Biology 1 · Gleave’s Library 273";
  }
  if (
    Math.abs(y - h) < 0.81 &&
    x > 39.921 &&
    x < 58.368 &&
    z > 20.842 &&
    z < 36.994 &&
    (x < 53.016 || (z > 26.395 && z < 28.323))
  )
    return "Biology 1 · Classroom 370";
  for (const {
    building,
    name,
    y: level,
    box: [left, top, right, bottom],
  } of biologyPracticals) {
    if (
      Math.abs(y - level) < 0.78 &&
      x > left &&
      x < right &&
      z > top &&
      z < bottom
    )
      return "Biology " + building[1] + " · Lab " + name;
  }
  return undefined;
}

// Open the recessed door jambs through the full wall thickness.
export function classroomBreaks(
  band: Walls,
  y: number,
  axis: string,
  face: number,
  back: number,
  start: number,
  end: number,
  other: number[][] = [],
) {
  const station = (d: ReturnType<typeof opening>) => (axis === "x" ? d.z : d.x);
  const point = (q: number, s: number): [number, number] =>
    axis === "x" ? [q, s] : [s, q];
  const breaks = biologyClassDoors
    .filter(
      (d) =>
        d.y === y &&
        (axis === "x" ? d.x : d.z) === face &&
        station(d) > start &&
        station(d) < end,
    )
    .map((d) => [station(d), d.width]);
  let p = start;
  for (const [s, w] of breaks.concat(other).sort((a, b) => a[0] - b[0])) {
    const l = s - w / 2,
      r = s + w / 2;
    band.add(point(face, p), point(face, l));
    if (back !== face) {
      band.add(point(back, p), point(back, l));
      if (!other.some(([at]) => at === s))
        for (const q of [l, r]) band.add(point(face, q), point(back, q));
    }
    p = r;
  }
  band.add(point(face, p), point(face, end));
  if (back !== face) band.add(point(back, p), point(back, end));
}
export function biologyClassTables(walls: Walls, building: string) {
  const layer = (y: number) => walls.between(y - 0.272, y + 1.286);
  if (building === "B1") {
    const middle = layer(m);
    for (const { x, z, w, d } of gatherings)
      middle.rect(x, z, w + 1.047, d + 1.037, false);
    middle.rect(51.323, 43.03, 0.352, 4.693);
    middle.rect(55.049, 45.833, 4.138, 0.408);
    middle.rect(71.657, 10.633, 0.783, 0.642, false);
    const top = layer(h);
    for (const { x, z, w } of banks370) top.rect(x + 0.232, z, 1.104, w, false);
    top.rect(41.055, 24.083, 1.109, 1.623, false);
  }
  for (const room of biologyPracticals) {
    if (room.building !== building) continue;
    const band = layer(room.y);
    for (const { x, z, angle, w, d } of room.tables) {
      const sides = floorWalls(band, axes(x, z, angle));
      sides.rect(0, 0, w, d + 0.711, false);
    }
  }
}
