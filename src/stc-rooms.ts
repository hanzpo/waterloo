import { axes } from "./plan.ts";
import { scienceFloors } from "./science-levels.ts";
const [, g, m, t, fourth, fifth] = scienceFloors;

// Seat counts and teaching equipment come from the Faculty of Science
// room guide. Loose classroom furniture can move between bookings.
export const seminars = [
  {
    name: "1019",
    y: g,
    frame: axes(32.424, 61.438, Math.PI),
    rows: 4,
    places: 3,
    first: 3.031,
    step: 1.21,
    span: 5.89,
  },
  {
    name: "2002",
    y: m,
    frame: axes(18.845, 81.875, 0),
    rows: 5,
    places: 4,
    first: 3.593,
    step: 1.228,
    span: 8.016,
  },
  {
    name: "3014",
    y: t,
    frame: axes(19.843, 80.799, 0),
    rows: 4,
    places: 3,
    first: 3.073,
    step: 1.251,
    span: 6.137,
  },
];
export const study1013 = { x: [25.271, 29.171], z: 52.733, y: g };
export const conference = { name: "2062", x: 19.531, z: 73.731, y: m };
export function seminarRows(room: (typeof seminars)[number]) {
  const { rows, places, first, step } = room;
  const tables: {
    u: number;
    v: number;
    width: number;
    side: number;
    i: number;
  }[] = [];
  for (let i = 0; i < rows; i++)
    for (const side of [-1, 1]) {
      const u = first + i * step,
        width = places * 0.644;
      tables.push({ u, v: side * (0.61 + width / 2), width, side, i });
    }
  return tables;
}

// Each bank is centred on the outline of an island drawn on the plan.
// Long teaching counters carry equipment between the work surfaces.
// The microscope rooms instead have two short tables per island.
function microscope(xs: number[]) {
  return xs.flatMap((x) =>
    [49.11, 51.235, 55.224].map((z) => [x, z, 2.867, 1.661, 0, "optics"]),
  );
}
function counter(xs: number[], z: number, d: number, type = "island") {
  return xs.map((x) => [x, z, d, 1.476, Math.PI / 2, type]);
}
function single(
  z: number,
  x: number,
  w: number,
): [number, number, number, number, number, string] {
  return [x, z, w, 0.958, 0, "bench"];
}
export const labs = [
  {
    name: "3039",
    y: t,
    bounds: [-12.218, 46.124, 0.837, 58.667],
    tables: microscope([-8.972, -5.735, -2.512]),
  },
  {
    name: "3029",
    y: t,
    bounds: [0.837, 46.124, 15.049, 58.667],
    tables: microscope([4.872, 7.915, 10.957]),
  },
  {
    name: "3019",
    y: t,
    bounds: [15.049, 46.124, 28.454, 58.667],
    tables: microscope([18.669, 21.895, 25.082]),
  },
  {
    name: "3028",
    y: t,
    bounds: [0.817, 60.83, 15.048, 71.192],
    tables: [
      single(62.497, 8.53, 5.23),
      ...[64.81, 67.118, 69.461].flatMap((z) =>
        [4.635, 10.48].map((x) => single(z, x, 4.592)),
      ),
    ],
  },
  {
    name: "3018",
    y: t,
    bounds: [15.048, 60.83, 28.94, 77.711],
    tables: [
      single(62.51, 21.833, 5.488),
      ...[64.831, 67.139, 69.451, 71.76].map((z) => single(z, 21.888, 10.375)),
      single(74.06, 21.87, 5.252),
    ],
  },
  {
    name: "3002",
    y: t,
    bounds: [31.551, 61.114, 40.565, 77.845],
    tables: [
      [36.737, 64.04, 5.58, 1.571, 0, "island"],
      [36.737, 68.576, 5.58, 1.571, 0, "island"],
    ] satisfies [number, number, number, number, number, string][],
  },
  {
    name: "4029",
    y: fourth,
    bounds: [-12.218, 46.124, 6.899, 58.667],
    tables: counter([-8.869, -5.889, -2.876, 0.125, 3.115], 51.98, 8.921),
  },
  {
    name: "4019",
    y: fourth,
    bounds: [10.846, 46.124, 28.454, 58.667],
    tables: counter([13.615, 16.66, 19.672, 22.709, 25.716], 51.981, 8.921),
  },
  {
    name: "4028",
    y: fourth,
    bounds: [0.817, 60.83, 10.708, 71.192],
    tables: [
      [5.174, 61.385, 6.824, 0.71, 0, "service"],
      single(68.561, 4.722, 6.73),
    ] satisfies [
      [number, number, number, number, number, string],
      (string | number)[],
    ],
  },
  {
    name: "4018",
    y: fourth,
    bounds: [10.708, 60.83, 19.843, 77.363],
    tables: [
      single(63.51, 15.146, 4.72),
      ...counter([13.727, 16.781], 68.576, 6.641),
      ...counter([13.727, 16.781], 74.853, 2.953),
    ],
  },
  {
    name: "4009",
    y: fourth,
    bounds: [19.843, 68.308, 29.007, 83.887],
    tables: [
      single(69.84, 24.398, 4.62),
      ...counter([22.351, 25.356], 75.045, 6.574),
      ...counter([22.351, 25.356], 81.447, 2.851),
    ],
  },
  {
    name: "4008",
    y: fourth,
    bounds: [31.389, 66.861, 40.565, 83.454],
    tables: [
      single(68.42, 35.688, 3.597),
      ...counter([34.331, 37.343], 73.708, 6.614),
      ...counter([34.331, 37.343], 79.984, 2.922),
    ],
  },
  {
    name: "5002",
    y: fifth,
    bounds: [19.843, 60.988, 32.525, 83.887],
    tables: [66.073, 69.243, 72.406, 75.568, 78.739, 81.91].map((z) => [
      26.16,
      z,
      7.612,
      1.527,
      0,
      "hood",
    ]),
  },
];
// Secondary banks and stores visible from the lab passages. The
// short side rooms use the plan's fixed counter runs, without stools.
export const fixtures = [
  {
    y: t,
    tables: [
      [12.711, 76.826, 3.924, 0.715, 0, "service"],
      [40.061, 67.011, 10.295, 0.782, Math.PI / 2, "service"],
      [31.978, 66.267, 2.463, 0.668, Math.PI / 2, "service"],
      [39.116, 78.311, 2.347, 0.684, 0, "service"],
      [14.496, 66.397, 6.839, 0.758, Math.PI / 2, "service"],
    ] satisfies [number, number, number, number, number, string][],
  },
  {
    y: fourth,
    tables: [
      [35.706, 64.191, 3.427, 1.512, 0, "island"],
      [36.108, 66.367, 7.972, 0.756, 0, "service"],
      [40.065, 63.357, 3.945, 0.704, Math.PI / 2, "service"],
      [23.671, 67.813, 6.493, 0.699, 0, "service"],
      [1.437, 62.886, 2.214, 0.795, Math.PI / 2, "service"],
      [6.238, 70.624, 8.397, 0.748, 0, "service"],
      [26.307, 83.374, 4.101, 0.701, 0, "service"],
    ] satisfies [number, number, number, number, number, string][],
  },
  {
    y: fifth,
    tables: [
      [35.624, 69.744, 3.498, 1.449, Math.PI / 2, "island"],
      [36.186, 66.467, 3.847, 0.717, 0, "service"],
      [33.051, 79.881, 5.699, 0.777, Math.PI / 2, "service"],
      [38.164, 79.664, 6.937, 0.776, Math.PI / 2, "service"],
      [35.61, 83.231, 3.913, 0.729, 0, "service"],
      [35.13, 65.504, 4.275, 0.781, 0, "service"],
    ] satisfies [number, number, number, number, number, string][],
  },
];
export const workBays = [...labs, ...fixtures];
export function roomAt(x: number, z: number, y: number) {
  if (
    Math.abs(y - g) < 0.83 &&
    x > 23.493 &&
    x < 31.583 &&
    z > 49.328 &&
    z < 58.494
  )
    return "Student space 1013";
  for (const room of labs) {
    const [a, n, q, s] = room.bounds;
    if (Math.abs(y - room.y) < 0.93 && x > a && x < q && z > n && z < s)
      return "Teaching lab " + room.name;
  }
  for (const room of seminars) {
    if (Math.abs(y - room.y) > 0.93) continue;
    const [u, v] = room.frame.local(x, z);
    if (
      u > 0 &&
      u < room.first + room.step * room.rows + 1.16 &&
      Math.abs(v) < room.span / 2
    )
      return (
        (room.name === "2002" ? "Conference room " : "Classroom ") + room.name
      );
  }
  if (
    Math.abs(y - m) < 0.83 &&
    x > 16.315 &&
    x < 22.842 &&
    z > 71.562 &&
    z < 75.973
  )
    return "Meeting room 2062";
  return undefined;
}
