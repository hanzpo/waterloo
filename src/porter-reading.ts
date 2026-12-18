// Window furniture in plan coordinates, m. The two desks in each double
// bank face in opposite directions. The aisle chair stays on the inner side.
import type { Point } from "./types.ts";
import { levels } from "./library-floor.ts";
import { axes } from "./plan.ts";

const pi = Math.PI,
  right = pi / 2,
  left = -right;
const violet = 0x523575,
  blue = 0x2b6470,
  red = 0x952d39;
const north = [
  48.798, 50.852, 52.943, 55.017, 57.078, 59.151, 61.181, 63.239, 65.317,
  67.374, 69.456, 71.498, 73.544, 75.615,
];
const south = [
  48.392, 50.103, 51.824, 53.553, 55.28, 56.991, 58.727, 60.447, 62.159, 63.887,
  65.593, 67.324, 69.041, 70.773, 72.5, 74.217, 75.945,
];
const side = [
  176.781, 178.924, 181.073, 183.214, 185.39, 187.991, 190.174, 192.291,
  194.433, 196.547, 198.692, 200.835, 202.978,
];

interface Seat {
  id: string;
  n: number;
  form: string;
  x: number;
  z: number;
  angle: number;
  colour: number;
  y: number;
  approach: number[] | undefined;
}
type AisleChair = Seat & { approach: number[] };
function readingFloor(n: number) {
  const desks: {
      x: number;
      z: number;
      a: number;
      type: string;
      chairs: Seat[];
    }[] = [],
    seats: Seat[] = [];
  const at = (
    kind: string,
    x: number,
    z: number,
    angle: number,
    colour: number,
    approach: Point | undefined,
  ) => {
    const seat = {
      id: "LIB/" + n + "/windows/" + seats.length,
      n,
      form: kind,
      x,
      z,
      angle,
      colour,
      y: levels[n]! + (kind === "lounge" ? 0.453 : 0.448),
      approach: approach && [...approach, levels[n]!],
    };
    seats.push(seat);
    return seat;
  };

  function booth(
    x: number,
    z: number,
    a: number,
    aisle: number,
    approach?: Point,
  ) {
    const { point } = axes(x, z, a);
    const pos = point(0, -0.656);
    const standing =
      approach ?? (aisle ? point(aisle * 0.887, -0.671) : undefined);
    const chair = at("purple", ...pos, a, violet, standing);
    desks.push({ x, z, a, type: "carrel", chairs: [chair] });
  }

  function table(
    x: number,
    z: number,
    a: number,
    end: number,
    colour = violet,
    half = false,
  ) {
    const { point } = axes(x, z, a),
      chairs = [];
    for (const s of half ? [-1] : [-1, 1])
      for (const r of [-1, 1]) {
        chairs.push(
          at(
            "purple",
            ...point(r * 0.451, s * 0.756),
            a + (s > 0 ? pi : 0),
            colour === blue && s > 0 && r === 1 ? red : colour,
            r === end ? point(end * 1.309, s * 0.781) : undefined,
          ),
        );
      }
    desks.push({ x, z, a, type: "group", chairs });
  }

  function easy(x: number, z: number, a: number, c: number) {
    const approach = axes(x, z, a).point(0, 0.878);
    at("lounge", x, z, a, c, approach);
  }

  // The south bank stops short of the end tables on the group floor.
  for (const x of n === 10 ? south.slice(1, -1) : south)
    booth(x, 204.815, left, x > 75.9 && n !== 6 ? 0 : -1);

  if (n === 10) {
    for (const x of [
      50.24, 53.242, 56.229, 59.211, 62.16, 65.137, 68.106, 71.092, 74.066,
    ])
      table(x, 175.079, right, -1);
    for (const z of [
      176.251, 179.201, 182.198, 185.191, 188.164, 191.139, 194.138, 197.144,
      200.132, 203.097,
    ]) {
      table(47.556, z, 0, 1);
      table(76.764, z, 0, -1);
    }
  } else if (n === 6) {
    // Three blocks round the corners at each end of the north desks.
    for (const x of [49.652, 62.16, 74.668]) {
      for (const X of [x - 1.044, x, x + 1.044])
        booth(X, 174.445, pi, 0, [X, 175.801]);
      booth(
        x - 1.947,
        174.519,
        right,
        -1,
        x < 50 ? [47.049, 175.17] : undefined,
      );
      booth(x + 1.947, 174.519, left, x > 70 ? 0 : 1);
    }
    for (const x of [54.445, 57.935, 66.46, 69.934])
      table(x, 175.061, right, -1, blue);
    for (const z of [179.328, 182.098, 197.19, 200.231])
      table(47.55, z, 0, 1, blue);
    for (const z of [182.005, 185.013, 194.043, 197.078])
      table(76.77, z, 0, -1, blue);
    // The two outlying study stations and the reading chairs face the
    // west stair. The break in the second row leads to the landing.
    booth(46.877, 186.053, left, 0, [48.206, 186.053]);
    booth(46.877, 194.822, left, 0, [48.206, 194.822]);
    for (const z of [187.582, 189.941, 191.037, 193.19])
      easy(46.97, z, right, 0x50666c);
    for (const z of [188.03, 189.186, 191.997]) easy(49.026, z, left, 0x6f4a47);
    // The short runs on the two long sides turn at their ends.
    for (const z of [176.262, 177.344]) booth(46.893, z, left, 0, [48.192, z]);
    table(47.551, 184.91, 0, 1, blue, true);
    for (const z of [202.262, 203.329, 204.396])
      booth(46.88, z, left, 0, z > 204 ? [47.898, 203.855] : [48.184, z]);
    for (const z of [
      176.866, 177.929, 178.995, 188.394, 189.459, 190.527, 200.864, 201.926,
    ])
      booth(77.432, z, right, 0, [76.131, z]);
    for (const z of [175.908, 187.436, 199.906])
      booth(77.365, z, 0, -1, z < 176 ? [76.523, 175.42] : undefined);
    for (const z of [179.953, 191.485, 202.884]) booth(77.365, z, pi, 1);
  } else {
    for (const x of north) {
      booth(x, 174.507, right, 0);
      booth(x, 175.579, left, x > 75 ? 0 : 1);
    }
    for (const z of side) {
      booth(77.348, z, 0, 0);
      booth(76.272, z, pi, 1);
      if (n !== 9 || z < 186 || z > 195) {
        booth(46.972, z, 0, 0);
        booth(48.048, z, pi, -1);
      }
    }
    if (n === 9) {
      for (const z of [188.305, 189.437, 191.592])
        easy(46.983, z, right, 0x515451);
      for (const z of [188.191, 189.282, 190.385, 191.502])
        easy(49.031, z, left, 0x3b5b75);
      for (const z of [186.282, 187.384, 192.891, 193.993])
        booth(46.884, z, left, 0, z < 187 ? [47.902, 186.823] : [48.2, z]);
    }
  }
  return { desks, seats };
}
export const reading = [6, 7, 8, 9, 10].map(readingFloor);
const windowAisles = reading.map(({ seats }) =>
  seats.filter((s): s is AisleChair => s.approach !== undefined),
);
export function readingSeatNear(x: number, z: number, y: number) {
  if (x < 46 || x > 78.2 || z < 173.6 || z > 205.6 || y < levels[6]! - 0.4)
    return;
  const index = Math.round((y - levels[6]!) / 3.556);
  if (!windowAisles[index] || Math.abs(y - levels[index + 6]!) > 0.4) return;
  if (x > 50 && x < 74 && z > 177 && z < 203) return;
  let hit: AisleChair | undefined,
    nearest = 0.474 ** 2;
  for (const s of windowAisles[index]) {
    const [a, b] = s.approach;
    const d = (x - a) ** 2 + (z - b) ** 2;
    if (d < nearest) {
      nearest = d;
      hit = s;
    }
  }
  return hit;
}
