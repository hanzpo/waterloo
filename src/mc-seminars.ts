// Teaching rooms round the MC courtyard. Centre lines and jambs from
// the December 2023 plan. The east stairs are at the top of the drawing.
import type { steppedFourth } from "./mc-four-floor.ts";
import type { firstClasses, secondClasses } from "./mc-classrooms.ts";
import type { Frame } from "./plan.ts";
import type { Car } from "./types.ts";
import { mcGrid, mcRoom, fifth, sixth, westLandings } from "./mc-grid.ts";
const PI = Math.PI;
const left = -PI / 2,
  right = PI / 2;

// Number of chairs along each edge of the rectangular table, clockwise
// from the front. The two study tables have individual chairs drawn.
export interface Boardroom {
  number: string;
  frame: Frame;
  width: number;
  depth: number;
  annex: number[];
  table: number[];
  y?: number;
  ends?: any;
}

const boardroom: Boardroom = {
  number: "5201",
  frame: mcRoom(27.965, 7.159),
  width: 5.459,
  depth: 8.119,
  annex: [2.729, 4.258, 5.217, 8.119],
  table: [0.087, 4.095, 1.715, 4.786, 2, 7, 2, 7],
};
export interface PureMath {
  number: string;
  frame: Frame;
  width: number;
  depth: number;
  table: number[];
  y?: number;
  annex?: any;
  ends?: any;
}

const pureMath = [
  {
    number: "5403",
    frame: mcRoom(-31.068, -4.282, PI),
    width: 4.89,
    depth: 10.241,
    table: [0, 4.982, 1.196, 6.878, 1, 10, 1, 10],
  } as PureMath,
  {
    number: "5413",
    frame: mcRoom(-28.527, -7.995, right),
    width: 4.321,
    depth: 12.234,
    table: [0, 5.87, 1.084, 7.913, 1, 11, 1, 11],
  },
];
export interface Math {
  number: string;
  frame: Frame;
  width: number;
  depth: number;
  annex: number[];
  range: number;
  runs: number[][];
  loose: boolean;
  y?: number;
  ends?: any;
}

const maths = [
  {
    number: "5417",
    frame: mcRoom(-8.969, -5.784, PI),
    width: 9.29,
    depth: 8.783,
    annex: [-5.718, -4.645, 0, 4.381],
    range: 37,
    // Five rows of three-seat tables, with the six-foot side table
    // between the west aisle and the drop screen.
    runs: [2.115, 3.183, 4.251, 5.319, 6.387].flatMap((z) => [
      [z, -2.802, -0.59, 3],
      [z, 0.59, 2.802, 3],
    ]),
    loose: true,
  } as Math,
  {
    number: "5479",
    frame: mcRoom(-8.969, 6.448),
    width: 9.29,
    depth: 9.067,
    annex: [4.645, 5.718, 0, 4.463],
    range: 37,
    runs: [2.252, 3.36, 4.468, 5.576, 6.684].flatMap((z) => [
      [z, -3.054, -0.688, 3],
      [z, 0.688, 3.054, 3],
    ]),
    loose: true,
  },
];

export interface Tutte {
  number: string;
  frame: Frame;
  width: number;
  depth: number;
  rows: number[][];
  benches: number[];
  y?: number;
  annex?: any;
  ends?: any;
  table?: any;
}

export const tutte: Tutte = {
  number: "5501",
  frame: mcRoom(-28.028, 0.395, right),
  width: 12.246,
  depth: 11.347,
  // The Faculty film shows short front and back banks, wider at the
  // centre. The C&O inventory counts the three wall benches separately.
  rows: [
    [3.139, 4],
    [4.124, 5],
    [5.109, 5],
    [6.094, 5],
    [7.079, 5],
    [8.064, 3],
  ],
  benches: [2.311, 5.554, 8.807],
};
export interface Common {
  number: string;
  frame: Frame;
  width: number;
  range: number;
  depth: number;
  table: number[];
  y?: number;
  annex?: any;
  ends?: any;
}

export const commons = [
  {
    number: "5437",
    frame: mcRoom(20.237, -14.608),
    width: 5.65,
    range: 33,
    depth: 3.563,
    table: [0, 1.754, 2.254, 1.031, 3, 1, 3, 1],
  } as Common,
  {
    number: "5459",
    frame: mcRoom(20.237, 11.803),
    width: 5.65,
    range: 33,
    depth: 3.822,
    table: [0, 1.965, 2.254, 1.031, 3, 1, 3, 1],
  },
];
export const fifthClasses = [
  boardroom,
  ...pureMath,
  ...maths,
  tutte,
  ...commons,
];
for (const r of fifthClasses) r.y = fifth;

export interface Seat {
  id: string;
  x: any;
  z: any;
  y: any;
  u: number;
  v: number;
  facing: number;
  angle: any;
  bench: boolean;
  approach?: any;
}

export function seminarSeats(r: any) {
  const seats: any[] = [];
  function chair(
    u: number,
    v: number,
    facing: number,
    stand: number[],
    bench = false,
  ) {
    const [x, z] = r.frame.point(u, v);
    const seat: Seat = {
      id: "MC/" + r.number + "/" + seats.length,
      x,
      z,
      y: r.y + 0.467,
      u,
      v,
      facing,
      angle: r.frame.angle + facing,
      bench,
    };
    if (stand) seat.approach = [...r.frame.point(...(stand as [number])), r.y];
    seats.push(seat);
  }
  if (r === tutte) {
    for (const [v, n] of r.rows) {
      for (const side of [-1, 1])
        for (let j = 0; j < n; j++) {
          const u = side * (0.964 + j * 0.789);
          let stand: any;
          if (!j) stand = [side * 0.245, v];
          else if (j === n - 1) stand = [u + side * 0.744, v];
          chair(u, v, PI, stand);
        }
    }
    for (const z of r.benches)
      for (const offset of [-0.833, -0.278, 0.278, 0.833]) {
        const v = z + offset;
        chair(-5.691, v, right, [-4.891, v], true);
      }
  } else {
    const [cx, cz, w, d, n, e, s, a] = r.table;
    const l = cx - w / 2,
      h = cx + w / 2,
      near = cz - d / 2,
      far = cz + d / 2;
    for (const side of [-1, 1]) {
      const horizontal = side > 0 ? s : n,
        along = side > 0 ? e : a;
      for (let j = 0; j < horizontal; j++) {
        const u = l + ((j + 0.5) * w) / horizontal,
          v = cz + side * (d / 2 + 0.361);
        const stand = v + side * 0.742;
        chair(
          u,
          v,
          side > 0 ? PI : 0,
          (stand > 0.401 && stand < r.depth - 0.401 ? [u, stand] : undefined)!,
        );
      }
      for (let j = 0; j < along; j++) {
        const u = cx + side * (w / 2 + 0.376),
          v = near + ((j + 0.5) * (far - near)) / along;
        const stand = u + side * 0.739;
        chair(
          u,
          v,
          side > 0 ? left : right,
          (Math.abs(stand) < r.width / 2 - 0.384 ? [stand, v] : undefined)!,
        );
      }
    }
  }
  return seats;
}

export function seminarHeads(
  level: number,
  records: [string, string, number, number, number, number, number, number][],
) {
  return records.map(([room, side, x, z, angle, width, hinge, swing]) => ({
    classroom: room,
    name: room + " " + side,
    storey: room[0],
    building: "MC",
    internal: true,
    x,
    z,
    y: level,
    angle,
    width,
    clear: width - 0.091,
    single: !!hinge,
    hinge,
    swing,
  }));
}

export function worldHead(d: Car) {
  const [x, z] = mcGrid.point(d.x, d.z);
  return { ...d, x, z, angle: d.angle + mcGrid.angle };
}

export const fifthHeads = seminarHeads(fifth, [
  ["5403", "5824", -29.281, -14.571, PI, 0.913, -1, -1],
  ["5413", "5819", -17.798, -10.207, PI, 1.827, 0, 1],
  ["5417", "5824", -5.405, -14.571, PI, 1.929, 0, -1],
  ["5479", "5826", -5.405, 15.57, 0, 1.929, 0, -1],
  ["5501", "east", -16.619, -3.427, right, 1.817, 0, 1],
  ["5501", "west", -16.619, 4.227, right, 1.817, 0, 1],
  ["5201", "5821", 25.156, 7.738, left, 1.018, -1, -1],
  ["5201", "5201A", 30.139, 15.359, 0, 1.064, 1, 1],
]);
export const fifthDoors = fifthHeads.map(worldHead as any);
fifthDoors.push(westLandings[1] as any);

// MC 06, May 2023. The 6029 desks sit between two side aisles at
// the rear doors, while 6460 has a group of three either side of
// a central passage. 6483 faces across the short dimension.
export interface SixthClasse4 {
  number: string;
  frame: Frame;
  width: number;
  depth: number;
  luminaires: number[];
  table: number[];
  pieces: number;
  y?: number;
  benches?: any;
}

export interface SixthClasse3 {
  number: string;
  frame: Frame;
  width: number;
  depth: number;
  luminaires: number[];
  table: number[];
  y?: number;
  benches?: any;
}

export interface SixthClasse2 {
  number: string;
  frame: Frame;
  width: number;
  depth: number;
  luminaires: number[];
  runs: number[][];
  loose: boolean;
  y?: number;
  annex?: any;
  ends?: any;
  benches?: any;
  table?: any;
}

export interface SixthClasse {
  number: string;
  frame: Frame;
  width: number;
  depth: number;
  luminaires: number[];
  runs: number[][];
  loose: boolean;
  split: number;
  y?: number;
  annex?: any;
  ends?: any;
  benches?: any;
  table?: any;
}

export const sixthClasses = [
  {
    number: "6029",
    frame: mcRoom(-34.545, -2.142),
    width: 5.849,
    depth: 9.682,
    luminaires: [1.221, 3.628, 6.052, 8.442],
    runs: [2.273, 3.297, 4.321, 5.345, 6.369, 7.393].map((v) => [
      v,
      -1.917,
      1.917,
      5,
    ]),
    loose: true,
    split: 2,
  } as SixthClasse,
  {
    number: "6201",
    frame: mcRoom(24.229, 12.133),
    width: 4.858,
    depth: 6.314,
    luminaires: [1.538, 4.778],
    table: [0, 3.199, 1.416, 3.129, 1, 4, 1, 4],
  } as SixthClasse3,
  {
    number: "6460",
    frame: mcRoom(3.368, -21.667),
    width: 7.848,
    depth: 7.54,
    luminaires: [1.289, 3.774, 6.265],
    runs: [1.797, 2.832, 3.867, 4.902, 5.937].flatMap((v) => [
      [v, -2.886, -0.636, 3],
      [v, 0.636, 2.886, 3],
    ]),
    loose: true,
  } as SixthClasse2,
  {
    number: "6483",
    frame: mcRoom(-19.5, -8.537, left),
    width: 6.134,
    depth: 5.768,
    luminaires: [1.47, 4.287],
    runs: [1.638, 2.692, 3.746].map((v) => [v, -1.919, 1.919, 5]),
    loose: true,
    split: 3,
  },
  {
    number: "6487",
    frame: mcRoom(-26.916, -11.164),
    width: 3.103,
    depth: 5.627,
    luminaires: [1.445, 4.194],
    // The department's own tutorial-room schedule lists five places
    // and two tables, with no AV. Keep more space on the entrance side.
    table: [0.366, 2.858, 0.768, 2.42, 0, 2, 1, 2],
    pieces: 2,
  } as SixthClasse4,
];
for (const r of sixthClasses) r.y = sixth;
export const sixthHeads = seminarHeads(sixth, [
  ["6029", "6835", -37.518, 7.005, left, 1.071, 1, -1],
  ["6029", "6831", -31.555, 7.005, right, 1.071, -1, -1],
  ["6201", "6818", 26.049, 18.494, 0, 1.024, 1, -1],
  ["6460", "6824 north", 0.054, -14.079, 0, 1.023, -1, -1],
  ["6460", "6824 south", 6.69, -14.079, 0, 1.007, 1, -1],
  ["6483", "6824", -23.935, -11.726, PI, 1.007, 1, -1],
  ["6487", "6831", -28.525, -10.316, left, 1.696, 0, -1],
]);
export const sixthDoors = sixthHeads.map(worldHead as any);
sixthDoors.push(westLandings[2] as any);
