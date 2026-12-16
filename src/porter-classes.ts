import type { AisleSeat } from "./types.ts";
// Dana Porter 03. The Library's room photographs show one arrangement of
// loose tables. Chairs, collisions and the reachable aisles share this plan.
import { levels } from "./library-floor.ts";
import { readingSeatNear } from "./porter-reading.ts";
import { studySeatNear } from "./porter-studies.ts";
import { axes } from "./plan.ts";

const pi = Math.PI,
  floor = levels[3]!;
export const learningTables = [
  [69.142, 167.389, -0.043],
  [73.022, 167.582, 0.052],
  [69.223, 170.708, 0.018],
  [72.869, 170.629, -0.119],
  [72.871, 173.732, 0.161],
];

// White dry-erase tops on the two sides of the teaching spine in 329.
export const sandboxTables = [
  [78.888, 186.94, 0.012],
  [83.837, 186.993, -0.036],
  [78.867, 189.52, -0.062],
  [83.994, 189.566, -0.009],
  [78.931, 192.076, 0.041],
  [83.886, 192.147, 0.03],
];
const lime = 0x8eae46,
  grape = 0x68407e,
  orange = 0xd86d1b,
  teal = 0x316775,
  grey = 0x696362,
  coral = 0x992e46,
  navy = 0x2d405e;
const palette = [
  [lime, grape, teal, orange],
  [teal, grey, navy, 0x639984],
  [grape, lime, 0x75984c, orange],
  [teal, 0xaca59a, 0x396f74, lime],
  [grey, teal, lime, coral],
  [0x7f8790, navy, orange, grey],
];

interface Seat {
  id: string;
  number: number;
  form: string;
  x: number;
  z: number;
  angle: number;
  colour: number;
  y: number;
  approach: undefined | number[];
}
const seats: Seat[] = [];
function seat(
  number: number,
  form: string,
  x: number,
  z: number,
  angle: number,
  colour: number,
  approach?: number[],
) {
  seats.push({
    id: "LIB/" + number + "/" + seats.length,
    number,
    form,
    x,
    z,
    angle,
    colour,
    y: floor + (form === "lounge" ? 0.453 : form === "drum" ? 0.431 : 0.462),
    approach: approach && [...approach, floor],
  });
}

for (const [x, z, a] of learningTables) {
  const { point } = axes(x, z, a);
  const side = x < 71 ? 1 : -1;
  for (const s of [-1, 1]) {
    for (const d of [-1, 1]) {
      seat(
        323,
        "task",
        ...point(s * 0.443, d * 0.903),
        a + (d > 0 ? pi : 0) + s * d * 0.087,
        0x676563,
      );
    }
    seat(
      323,
      "task",
      ...point(s * 1.189, 0),
      a - (s * pi) / 2,
      0x73726e,
      side === s ? point(s * 1.817, 0) : undefined,
    );
  }
}
// Teaching desk, two spare sled chairs by the folded leaf and a spare
// swivel near the AV panel. The nearest wheels clear the return arc.
seat(323, "task", 68.518, 173.072, 0.18, 0x6f6c67);
seat(323, "task", 69.784, 173.76, -1.482, 0x797770, [70.461, 173.783]);
seat(323, "sled", 69.404, 175.344, 1.532, 0x202025);
seat(323, "sled", 69.405, 175.944, 1.604, 0x732336, [70.093, 175.842]);
seat(323, "task", 74.314, 175.162, -1.934, 0x74485f);

for (const [j, [x, z, a]] of sandboxTables.entries()) {
  const { point } = axes(x, z, a);
  const side = x < 81 ? 1 : -1;
  for (const s of [-1, 1])
    for (const d of [-1, 1]) {
      const colour = palette[j][d + 1 + (s + 1) / 2];
      seat(
        329,
        "node",
        ...point(s * 0.469, d * 0.736),
        a + (d > 0 ? pi : 0) + s * 0.114,
        colour,
        // At the north table the ottoman shifts the standing spot.
        s !== side
          ? undefined
          : j === 0 && d === 1
            ? [79.814, 188.11]
            : point(s * 1.303, d * 0.724),
      );
    }
}
seat(329, "node", 81.285, 192.044, pi - 0.055, lime, [82.02, 192.04]);
seat(329, "sled", 81.317, 188.685, 0.016, grey, [80.544, 188.686]);
seat(329, "node", 82.256, 193.368, pi - 0.143, coral);
seat(329, "node", 80.341, 193.41, pi + 0.117, grey);
seat(329, "node", 82.098, 182.537, -0.066, navy);
seat(329, "node", 83.122, 182.534, 0.146, teal);
seat(329, "drum", 80.106, 187.282, 1.186, 0xaba7a0);
seat(329, "drum", 81.32, 187.542, -1.162, 0xbdb9b5);

for (const x of [80.453, 81.392, 82.328])
  for (const s of [-1, 1])
    seat(
      328,
      "map",
      x,
      177.164 + s * 0.813,
      s < 0 ? 0.05 : pi - 0.08,
      0xcabb60,
      x === 82.328 ? [83.064, 177.164 + s * 0.813] : undefined,
    );

for (const [x, z, a, ax, az] of [
  [82.673, 195.408, -0.141, 82.525, 196.356],
  [83.762, 195.411, 0.009, 83.769, 196.356],
  [84.779, 195.433, 0.116],
  [85.539, 196.667, -1.648, 84.552, 196.677],
  [85.561, 197.707, -1.565, 84.572, 197.679],
  [85.539, 198.757, -1.459, 84.575, 198.71],
  [84.473, 200.054, 3.126, 84.264, 199.091],
  [83.392, 200.059, 3.172, 83.387, 199.123],
  [82.304, 200.068, 3.165, 82.255, 199.127],
  [81.225, 200.07, 3.156],
  [80.102, 200.056, 3.115],
  [78.987, 200.071, 3.164, 78.777, 199.077],
  [79.954, 196.305, -1.626, 78.964, 196.303],
  [79.954, 197.384, -1.576, 78.974, 197.401],
  [79.964, 198.47, -1.55, 78.978, 198.465],
  [80.917, 196.308, 1.473],
  [80.921, 197.407, 1.577, 81.912, 197.396],
  [80.925, 198.497, 1.63, 81.924, 198.509],
])
  seat(338, "lounge", x, z, a, 0x664433, ax ? [ax, az] : undefined);

export const porterSeats = seats;
const aisleSeats = seats.filter((s) => s.approach) as AisleSeat[];
export function porterSeatNear(x: number, z: number, y: number) {
  if (y >= levels[6]! - 0.4)
    return studySeatNear(x, z, y) ?? readingSeatNear(x, z, y);
  if (x < 67 || x > 86.4 || z < 165 || z > 201 || Math.abs(y - floor) > 0.41)
    return;
  let best: AisleSeat | undefined,
    nearest = 0.49 ** 2;
  for (const seat of aisleSeats) {
    const [a, b] = seat.approach,
      d = (x - a) ** 2 + (z - b) ** 2;
    if (d < nearest) {
      nearest = d;
      best = seat;
    }
  }
  return best;
}
