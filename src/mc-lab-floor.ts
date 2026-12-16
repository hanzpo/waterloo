import type { Frame } from "./plan.ts";
import type { consulting } from "./mc-four-floor.ts";
import { mcRoom, third } from "./mc-grid.ts";
import { axes } from "./plan.ts";

// The two faces of an island share a power spine. +v faces the exit in
// the three MC 02 labs. The rear desk in 2061 sits inside the deeper bay.
// [left end, right end, centre of desk, seat count, occupied side]
const twin = (
  l: number,
  r: number,
  at: number,
  n: number,
): [
  [number, number, number, number, number],
  [number, number, number, number, number],
] => [
  [l, r, at - 0.328, n, -1],
  [l, r, at + 0.328, n, 1],
];
export interface SecondLab {
  number: string;
  y: number;
  frame: Frame;
  width: number;
  depth: number;
  computer: string;
  desks: number[][];
  portals: [string, number, number, number, number, number][];
  annex?: any;
  ends?: any;
}

export const secondLabs = [
  {
    number: "2063",
    y: 2.56,
    frame: axes(51.964, -92.791, 0),
    width: 7.65,
    depth: 12.278,
    computer: "iMac",
    desks: [
      ...twin(-2.525, 2.469, 2.273, 5),
      ...twin(-2.525, 2.469, 5.355, 5),
      ...twin(-2.525, 2.469, 8.437, 5),
    ],
    portals: [
      ["west", 48.7265, -80.5125, 0, 1.073, -1],
      ["east", 55.039, -80.7805, 0, 1.056, -1],
    ] as [string, number, number, number, number, number][],
  },
  {
    number: "2062",
    y: 2.56,
    frame: axes(59.665, -92.791, 0),
    width: 7.514,
    depth: 12.011,
    computer: "iMac",
    desks: [
      ...twin(-2.389, 2.562, 2.315, 5),
      ...twin(-2.389, 2.562, 5.384, 5),
      ...twin(-2.389, 2.562, 8.453, 5),
    ],
    portals: [
      ["west", 57.033, -80.7805, 0, 1.056, 1],
      ["east", 62.306, -80.7805, 0, 1.074, -1],
      ["2063", 55.8485, -92.0465, Math.PI / 2, 0.923, 1],
    ] as [string, number, number, number, number, number][],
  },
  {
    number: "2061",
    y: 2.56,
    frame: axes(67.409, -92.791, 0),
    width: 7.702,
    depth: 12.607,
    computer: "nettop",
    desks: [
      ...twin(-2.61, 2.462, 2.282, 5),
      ...twin(-2.61, 2.462, 5.373, 5),
      ...twin(-2.61, 2.462, 8.464, 5),
      [-1.063, 0.135, 12.373, 1, -1],
    ],
    portals: [
      ["west", 64.6745, -80.7805, 0, 1.073, 1],
      ["east", 69.215, -80.7805, 0, 1.056, 1],
    ] as [string, number, number, number, number, number][],
  } as SecondLab,
];

// MC 03. u increases toward the Rock Garden, v toward SLC. The same
// aperture has opposite hands on opposite sides of these rooms. Keep the
// interconnecting leaf at the end of the three internal windows.
const south = 11.959,
  north = -5.199,
  back = Math.PI;
export const centralLabs = [
  {
    number: "3022",
    y: third,
    frame: mcRoom(-10.816, -5.118),
    width: 11.73,
    depth: 8.417,
    computer: "nettop",
    lamps: [
      [-4.4, -1.46, 1.46, 4.4],
      [1.43, 4.212, 6.994],
    ],
    desks: [...twin(-4.012, 4.106, 2.326, 8), ...twin(-3.509, 3.614, 6.077, 7)],
    portals: [
      ["3086 A", -15.511, north, back, 1.008, 1],
      ["3086 B", -5.5355, north, back, 1.007, -1],
    ] as [string, number, number, number, number, number][],
  },
  {
    number: "3027",
    y: third,
    frame: mcRoom(1.646, -5.118),
    width: 11.73,
    depth: 8.417,
    computer: "mini",
    lamps: [
      [-4.4, -1.46, 1.46, 4.4],
      [1.43, 4.212, 6.994],
    ],
    desks: [...twin(-3.982, 4.19, 2.312, 8), ...twin(-3.982, 4.19, 5.926, 8)],
    portals: [
      ["3086 A", -3.6265, north, back, 1.023, 1],
      ["3086 B", 6.349, north, back, 1.024, -1],
    ] as [string, number, number, number, number, number][],
  },
  {
    number: "3005",
    y: third,
    frame: mcRoom(1.646, 3.461),
    width: 11.73,
    depth: 8.417,
    computer: "iMac",
    lamps: [
      [-4.4, -1.46, 1.46, 4.4],
      [1.43, 4.212, 6.994],
    ],
    desks: [...twin(-3.986, 4.059, 2.439, 8), ...twin(-3.986, 4.059, 6.053, 8)],
    portals: [
      ["3085 A", -3.6265, south, 0, 1.023, -1],
      ["3085 B", 6.349, south, 0, 1.024, 1],
      ["3027", -3.5535, 3.38, back, 1.007, 1],
    ] as [string, number, number, number, number, number][],
  },
  {
    number: "3003",
    y: third,
    frame: mcRoom(13.5385, -5.118),
    width: 11.731,
    depth: 16.996,
    computer: "iMac",
    lamps: [
      [-4.4, -1.46, 1.46, 4.4],
      [1.549, 4.189, 6.829, 10.18, 12.82, 15.46],
    ],
    desks: [
      ...twin(-4.156, 4.039, 2.492, 8),
      ...twin(-4.156, 4.039, 6.377, 8),
      [-4.208, 4.208, 10.127, 8, -1],
      [-4.208, 4.208, 10.783, 9, 1],
      ...twin(-4.156, 4.039, 14.391, 8),
    ],
    portals: [
      ["3086 A", 8.25, north, back, 1.024, 1],
      ["3086 B", 18.0875, north, back, 1.007, -1],
      ["3085 A", 8.25, south, 0, 1.024, -1],
      ["3085 B", 18.0875, south, 0, 1.007, 1],
    ] as [string, number, number, number, number, number][],
  },
];
// The outer bays face SLC. The two small labs each occupy one bay.
// Further along, 3004 has a second frontage onto 3084B by the lifts.
const westFace = 16.2805;
const lamps = [
  [-4.4, -1.46, 1.46, 4.4],
  [1.376, 4.032, 6.688],
];
const bay = [
  [-1.304, 1.304],
  [1.376, 4.032, 6.688],
];
export const westLabs = [
  {
    number: "3011",
    frame: mcRoom(-25.235, 16.351),
    width: 5.572,
    depth: 8.101,
    y: third,
    lamps: bay,
    computer: "dock",
    desks: [...twin(-1.679, 1.717, 2.136, 3), ...twin(-1.679, 1.717, 5.473, 3)],
    portals: [["3085", -27.2495, westFace, back, 1.023, 1]] as [
      string,
      number,
      number,
      number,
      number,
      number,
    ][],
  },
  {
    number: "3010",
    frame: mcRoom(-19.5645, 16.351),
    width: 5.573,
    depth: 8.101,
    y: third,
    lamps: bay,
    computer: "thin",
    desks: [[-1.987, 1.683, 1.273, 5, 1], ...twin(-1.987, 1.939, 4.855, 5)],
    portals: [["3085", -17.412, westFace, back, 1.008, -1]] as [
      string,
      number,
      number,
      number,
      number,
      number,
    ][],
  },
  {
    number: "3008",
    frame: mcRoom(-10.816, 16.351),
    width: 11.73,
    depth: 8.101,
    y: third,
    lamps,
    computer: "thin",
    desks: [...twin(-3.995, 4.132, 2.343, 8), ...twin(-3.995, 4.132, 5.461, 8)],
    portals: [
      ["3085 A", -15.511, westFace, back, 1.008, 1],
      ["3085 B", -5.5355, westFace, back, 1.007, -1],
    ] as [string, number, number, number, number, number][],
  },
  {
    number: "3006",
    frame: mcRoom(1.6295, 16.351),
    width: 11.697,
    depth: 8.101,
    y: third,
    lamps,
    computer: "tutorial",
    desks: [
      ...twin(-4.137, -0.924, 2.22, 3),
      ...twin(0.891, 4.104, 2.22, 3),
      ...twin(-4.137, -0.924, 5.426, 3),
      ...twin(0.891, 4.104, 5.426, 3),
    ],
    portals: [
      ["3085 A", -3.6265, westFace, back, 1.023, 1],
      ["3085 B", 6.349, westFace, back, 1.024, -1],
    ] as [string, number, number, number, number, number][],
  },
  {
    number: "3004",
    frame: mcRoom(13.238, 16.351),
    width: 11.226,
    depth: 8.101,
    y: third,
    lamps,
    computer: "finance",
    desks: [
      ...twin(-4.245, 4.245, 3.576, 10),
      [-4.753, -1.098, 7.729, 3, -1],
      [1.098, 4.789, 7.729, 3, -1],
    ],
    portals: [
      ["3085 A", 8.25, westFace, back, 1.024, 1],
      ["3085 B", 18.0875, westFace, back, 1.007, -1],
      ["3084B", 19.476, 19.562, Math.PI / 2, 1.868, 0],
    ] as [string, number, number, number, number, number][],
  },
  {
    number: "3017",
    frame: mcRoom(-25.219, -12.946),
    width: 5.508,
    depth: 3.708,
    y: third,
    lamps: [
      [-1.285, 1.285],
      [0.817, 2.741],
    ],
    computer: "help",
    desks: [],
    portals: [["3086", -27.2495, -9.167, 0, 1.023, -1]] as [
      string,
      number,
      number,
      number,
      number,
      number,
    ][],
  },
];
export const thirdLabs = [...centralLabs, ...westLabs];
export const labs: any[] = [...secondLabs, ...thirdLabs];

export interface Seat {
  id: string;
  x: number;
  z: number;
  y: number;
  angle: number;
  u: number;
  v: number;
  desk: number;
  side: number;
  approach?: number[];
}

export function labSeats(
  room: (typeof secondLabs)[number] | typeof consulting,
) {
  const positions: any[] = [];
  for (const [i, [l, r, z, n, side]] of room.desks.entries()) {
    for (let j = 0; j < n; j++) {
      const u = l + ((r - l) * (j + 0.5)) / n,
        v = z + side * 0.577;
      const [x, w] = room.frame.point(u, v);
      const seat: Seat = {
        id: "MC/" + room.number + "/" + i + "/" + j,
        x,
        z: w,
        y: room.y + 0.467,
        angle: room.frame.angle + (side > 0 ? Math.PI : 0),
        u,
        v,
        desk: z,
        side,
      };
      if (room.number === "3004" && z > 7) {
        seat.approach = [...room.frame.point(u, v - 0.759), room.y];
      } else if (j === 0 || j === n - 1) {
        const aisle = j === 0 ? l - 0.474 : r + 0.474;
        seat.approach = [...room.frame.point(aisle, v), room.y];
      }
      positions.push(seat);
    }
  }
  return positions;
}
