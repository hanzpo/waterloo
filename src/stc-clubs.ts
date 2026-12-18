import type { Gap } from "./stc-walls.ts";
import type { Walls } from "./motion.ts";
import { axes, floorWalls } from "./plan.ts";
import { scienceFloors } from "./science-levels.ts";

const [, g] = scienceFloors;
const east = Math.PI / 2,
  west = -east,
  south = 0,
  north = Math.PI;
export interface Fitting {
  item: string;
  x: number;
  z: number;
  angle: number;
  w: number;
  d: number;
  pads?: number;
  fabric?: string;
  side?: number;
}

const sofa = (
  x: number,
  z: number,
  angle: number,
  w: number,
  pads: number,
  fabric: string,
): Fitting => ({
  item: "sofa",
  x,
  z,
  angle,
  w,
  d: 0.858,
  pads,
  fabric,
});
const chair = (
  x: number,
  z: number,
  angle: number,
  fabric: string,
): Fitting => ({
  item: "chair",
  x,
  z,
  angle,
  w: 0.745,
  d: 0.747,
  pads: 1,
  fabric,
});
const cabinet = (x: number, z: number, angle: number, w: number): Fitting => ({
  item: "cabinet",
  x,
  z,
  angle,
  w,
  d: 0.43,
});
const work = (
  x: number,
  z: number,
  angle: number,
  w: number,
  item = "desk",
): Fitting => ({
  item,
  x,
  z,
  angle,
  w,
  d: 0.726,
});
const task = (x: number, z: number, angle: number, side: number): Fitting => ({
  item: "task",
  x,
  z,
  angle,
  w: 0.516,
  d: 0.49,
  pads: 1,
  side,
});
const coffee = (x: number, z: number, w: number, d: number): Fitting => ({
  item: "coffee",
  x,
  z,
  angle: 0,
  w,
  d,
});

// STC 01. Door hand is from the corridor. The narrow fixed light sits
// opposite the hinge. The clear space in front of a seat is also the
// player's standing return, in the same frame used by the seat mesh.
export const northClubs = [
  {
    number: "1023",
    name: "SciSoc",
    title: "Science Society",
    x: 28.358,
    hinge: 1,
    edge: [23.493, 29.12],
    art: [27.172, 64.487, south],
    fittings: [
      sofa(24.115, 69.733, east, 2.028, 3, "slate"),
      work(26.862, 68.495, south, 2.361, "office"),
      task(26.664, 67.819, south, -1),
      work(24.012, 66.089, east, 1.933),
      task(24.668, 65.762, west, 1),
      cabinet(28.779, 65.992, west, 2.534),
      cabinet(25.493, 64.723, south, 1.897),
    ],
  },
  {
    number: "1029",
    name: "BUGS",
    title: "Biology Undergraduate Society",
    x: 34.014,
    hinge: 1,
    edge: [29.12, 34.678],
    art: [29.224, 67.803, east],
    column: [31.404, 65.169],
    fittings: [
      sofa(29.74, 67.857, east, 2.268, 3, "teal"),
      sofa(32.91, 64.973, south, 1.889, 2, "slate"),
      cabinet(34.348, 67.116, west, 2.567),
      work(31.016, 71.053, north, 2.096),
      task(30.662, 70.391, south, -1),
      coffee(32.291, 67.874, 1.153, 0.526),
    ],
  },
  {
    number: "1037",
    name: "BSA",
    title: "Biochemistry Student Association",
    x: 35.456,
    hinge: -1,
    edge: [34.678, 40.547],
    art: [37.871, 64.487, south],
    fittings: [
      sofa(37.891, 65.008, south, 2.389, 3, "berry"),
      sofa(39.785, 67.685, west, 2.162, 3, "slate"),
      cabinet(35.01, 65.866, east, 2.096),
      work(38.55, 71.052, north, 2.345),
      task(38.151, 70.381, south, -1),
      coffee(37.221, 67.348, 1.127, 0.596),
    ],
  },
];
export const southClubs = [
  {
    number: "1028",
    name: "MNS",
    title: "Materials & Nanosciences",
    x: 27.416,
    hinge: 1,
    edge: [26.734, 30.123],
    art: [27.964, 77.868, north],
    column: [29.292, 74.146],
    fittings: [
      sofa(27.349, 76.317, east, 1.964, 2, "slate"),
      cabinet(29.774, 76.545, west, 2.214),
      coffee(28.714, 77.511, 1.291, 0.499),
    ],
  },
  {
    number: "1032",
    name: "SBSA",
    title: "Science & Business",
    x: 32.833,
    hinge: -1,
    edge: [30.123, 33.531],
    art: [32.461, 77.868, north],
    column: [31.379, 74.146],
    fittings: [
      sofa(30.777, 76.15, east, 2.007, 3, "teal"),
      work(32.507, 77.498, north, 1.559),
      task(32.669, 76.751, south, -1),
      cabinet(33.226, 75.889, west, 1.536),
    ],
  },
  {
    number: "1036",
    name: "PhysClub",
    title: "Physics Undergraduate Club",
    x: 36.289,
    hinge: -1,
    edge: [33.531, 37.03],
    art: [35.27, 77.868, north],
    fittings: [
      sofa(34.12, 76.132, east, 1.784, 2, "slate"),
      sofa(36.425, 76.138, west, 1.805, 2, "berry"),
      chair(34.311, 74.063, south + 0.31, "teal"),
      chair(35.287, 77.474, north, "slate"),
      coffee(35.365, 73.948, 0.592, 0.406),
    ],
  },
  {
    number: "1042",
    name: "BMSA",
    title: "Biomedical Science",
    x: 37.734,
    hinge: 1,
    edge: [37.03, 40.547],
    art: [38.59, 77.868, north],
    fittings: [
      sofa(38.346, 77.307, north, 1.985, 2, "berry"),
      chair(39.814, 77.217, north + 0.306, "teal"),
      work(39.91, 75.211, west, 1.481),
      task(39.297, 75.468, east, 1),
    ],
  },
];
export const clubs = [...northClubs, ...southClubs];
export function clubGaps(
  rooms: (typeof northClubs)[number][] | (typeof southClubs)[number][],
  sign: number,
) {
  return rooms.map(({ number, x, hinge }): Gap => [
    number,
    x,
    1.061,
    "lecture",
    sign,
    { hinge, swing: -1 },
  ]);
}
export function clubAt(x: number, z: number, y: number) {
  if (
    Math.abs(y - g) > 0.76 ||
    z <= 64.384 ||
    z >= 77.976 ||
    x <= 23.493 ||
    x >= 40.547
  )
    return;
  if (z >= 71.567 && z <= 73.424)
    return x > 25.972 ? "Student clubs · 1819" : undefined;
  const room = (z < 71.567 ? northClubs : southClubs).find(
    ({ edge: [l, r] }) => x > l && x < r,
  );
  if (room) return room.title + " " + room.number;
  return undefined;
}
export function clubWalls(walls: Walls) {
  const band = walls.between(g - 0.172, g + 1.08);
  for (const { column, fittings } of clubs) {
    if (column) band.add(column, column, 0.305);
    for (const { item, x, z, angle, w, d } of fittings) {
      const frame = axes(x, z, angle);
      floorWalls(band, frame).rect(0, 0, w, d, item === "cabinet");
    }
  }
}
export const clubSeats: {
  id: string;
  x: number;
  y: number;
  z: number;
  angle: number;
  approach: number[];
}[] = [];
for (const { number, fittings } of clubs) {
  for (const [j, { x, z, angle, w, pads, side }] of fittings.entries()) {
    if (!pads) continue;
    const frame = axes(x, z, angle);
    for (let i = 0; i < pads; i++) {
      const u = ((i + 0.5) / pads - 0.5) * (w - 0.253);
      const [X, Z] = frame.point(u, 0.071);
      clubSeats.push({
        id: "STC/" + number + "/" + j + "/" + i,
        x: X,
        y: g + 0.452,
        z: Z,
        angle,
        approach: [
          ...(side ? frame.point(side * 0.751, -0.146) : frame.point(u, 0.863)),
          g,
        ],
      });
    }
  }
}
