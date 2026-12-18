import type { Walls } from "./motion.ts";
import type { Build } from "./build.ts";
import { sealedPanel } from "./pac-faced.ts";
import { MeshStandardMaterial } from "three";
import { floorWalls } from "./plan.ts";
import { pacFrame } from "./pac.ts";
import { stairs, balustrade } from "./pac-stairs.ts";
import { textures as t } from "./build.ts";
import {
  middleWing,
  lowerWing,
  galleryLanding,
  liftHall,
  pacShaft,
  upperWing,
  upperEast,
  flightsEast,
  split,
  eastLanding,
  eastArm,
  northArm,
  eastHigh,
  northHigh,
  toPool,
} from "./pac-east-floor.ts";
import { courtLevel, galleryLevel } from "./pac-court-floor.ts";
import { changingRooms } from "./pac-changing.ts";
import { warriorsRelief } from "./pac-relief.ts";

const white = 0xf1efe6,
  chalk = 0xe0dcd2,
  iron = 0x252425,
  metal = 0xaaa69f;
const turn = Math.PI / 2;
const rect = (
  a: number,
  c: number,
  l: number,
  r: number,
): [[number, number], [number, number], [number, number], [number, number]] => [
  [a, l],
  [c, l],
  [c, r],
  [a, r],
];

// Formed concrete, recessed headers, a thin wall base and a single
// collision contour. All measurements are in PAC plan coordinates.
export function storey(
  b: Build,
  walls: Walls,
  y: number,
  ceiling: number,
  colour = white,
) {
  const layer = floorWalls(walls.between(y - 0.415, ceiling - 0.49), pacFrame);
  function wall(a: number[], c: number[], d = 0.133, paint = colour) {
    layer.add(a, c, d / 2);
    b.line(a, c, (ceiling + y) / 2, d, ceiling - y, paint);
    b.line(a, c, y + 0.061, d + 0.018, 0.122, iron);
  }
  function run(...points: number[][]) {
    for (let i = 1; i < points.length; i++) wall(points[i - 1], points[i]);
  }
  function head(a: number[], c: number[], high = 2.19, d = 0.138) {
    if (ceiling > y + high)
      b.line(a, c, (ceiling + y + high) / 2, d, ceiling - y - high, colour);
  }
  function blade(u: number, v: number, angle: number, w: number, text: string) {
    const advance = (d: number): [number, number] => [
      u + Math.sin(angle) * d,
      v + Math.cos(angle) * d,
    ];
    const h = y + 2.421;
    b.box(u, h, v, w, 0.301, 0.05, iron, angle);
    const [x, z] = advance(0.028);
    b.sign(x, h, z, w - 0.036, 0.287, angle, text, "#222123", "#ffdb72");
  }
  return { wall, run, head, blade, layer };
}

function stairwell(b: Build, walls: Walls) {
  for (const f of flightsEast) {
    stairs(b, f, 0xbbb9b6, 0x242324);
    for (const sign of [-1, 1, 0]) {
      if (!sign && (f === eastArm || f === northArm)) continue;
      const d = sign * (f.width / 2 - 0.055);
      balustrade(b, f, d, iron);
      const rails = floorWalls(
        walls.between(f.low - 0.276, f.high + 1.03),
        pacFrame,
      );
      rails.add(f.at(0, d), f.at(f.run, d), 0.035, false);
    }
  }
  // Exposed ends of the fan and the opaque cheeks between the short
  // and long flights. Both rails connect to the level of the next flight.
  for (const [a, c] of [
    [
      [29.124, -27.407],
      [30.14, -26.39],
    ],
    [
      [26.57, -27.406],
      [26.11, -26.714],
    ],
    [
      [29.562, -23.266],
      [30.141, -23.817],
    ],
  ]) {
    b.line(a, c, 0.023, 0.124, 1.492, chalk);
    b.line(a, c, 0.404, 0.182, 0.076, iron);
    floorWalls(
      walls.between(eastLanding - 0.241, upperEast + 0.343),
      pacFrame,
    ).add(a, c, 0.068);
  }
  const guardA = [29.123, -27.409],
    guardB = [30.142, -26.394];
  b.line(guardA, guardB, 1.225, 0.178, 1.087, white);
  b.line(guardA, guardB, 1.789, 0.202, 0.054, iron);
  for (const [a, c] of [
    [[29.126, -29.856], guardA],
    [guardB, [32.692, -26.39]],
  ]) {
    b.line(a, c, eastLanding + 0.734, 0.129, 1.461, chalk);
    b.line(a, c, upperEast + 0.537, 0.141, 1.074, white);
    b.line(a, c, upperEast + 1.102, 0.17, 0.056, iron);
  }
  for (const [a, c] of [
    [
      [26.263, -29.85],
      [26.263, -26.893],
    ],
    [
      [26.263, -26.893],
      [25.39, -26.018],
    ],
    [
      [32.683, -23.578],
      [29.815, -23.578],
    ],
    [
      [29.815, -23.578],
      [28.922, -22.685],
    ],
  ]) {
    b.line(a, c, 0.184, 0.347, 2.082, chalk);
    b.line(a, c, 1.227, 0.354, 0.069, iron);
    floorWalls(walls.between(-1.21, 1.962), pacFrame).add(a, c, 0.171);
  }
  for (const f of [eastHigh, northHigh]) {
    const d = (f === eastHigh ? 1 : -1) * (f.width / 2 + 0.087);
    const low = f.at(0, d),
      high = f.at(f.run, d);
    const h = galleryLevel + 0.179;
    b.face(
      [
        [low[0], upperEast - 0.424, low[1]],
        [high[0], h - 0.518, high[1]],
        [high[0], h, high[1]],
        [low[0], upperEast + 0.18, low[1]],
      ],
      t.stone,
      [
        [0, 0],
        [3.8, 0],
        [3.8, 0.48],
        [0, 0.48],
      ],
    );
  }
  warriorsRelief(b);
}

// Leave 984 mm for the two telescoping leaves. The call plate, steel
// reveal and chime indicator surround the shared moving assembly.
function liftLanding(
  b: Build,
  floor: ReturnType<typeof storey>,
  y: number,
  north: number,
  south: number,
  number: string,
) {
  const [x, z] = pacShaft;
  const edge = 0.493;
  floor.wall([x, north], [x, z - edge]);
  floor.wall([x, z + edge], [x, south]);
  floor.head([x, z - edge], [x, z + edge], 2.202);
  floor.layer.add([x, z - edge], [x, z + edge], 0.028);
  for (const sign of [-1, 1]) {
    b.box(
      x - 0.039,
      y + 1.115,
      z + sign * 0.543,
      0.164,
      2.166,
      0.105,
      metal,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(x - 0.127, y + 1.379, z + sign * 0.544, 0.017, 0.164, 0.092, iron);
    b.panel(
      x - 0.141,
      y + 1.379,
      z + sign * 0.544,
      0.081,
      0.129,
      -turn,
      (g, w, h) => {
        g.fillStyle = "#fffdec";
        g.font = "bold 61px Arial";
        g.textAlign = "center";
        g.fillText(number, w * 0.5, h * 0.709);
      },
      64,
    );
  }
  b.box(x - 0.041, y + 2.253, z, 0.167, 0.108, 1.193, metal, 0, 0, 0, t.zinc);
  b.box(x - 0.107, y + 2.516, z, 0.071, 0.191, 0.326, iron);
  b.box(x - 0.058, y + 0.014, z, 0.224, 0.027, 0.986, metal, 0, 0, 0, t.zinc);
  const panel = z - 0.777;
  b.box(
    x - 0.089,
    y + 1.071,
    panel,
    0.053,
    0.326,
    0.144,
    metal,
    0,
    0,
    0,
    t.zinc,
  );
  for (const s of [-1, 1]) {
    if ((s === 1 && number === "3") || (s === -1 && number === "1")) continue;
    b.pole(
      x - 0.13,
      y + 1.071 + 0.059 * s,
      panel,
      0.037,
      0.031,
      iron,
      0,
      0,
      turn,
    );
    b.pole(
      x - 0.149,
      y + 1.071 + 0.059 * s,
      panel,
      0.025,
      0.018,
      metal,
      0,
      0,
      turn,
    );
  }
}

function lowerHall(b: Build, walls: Walls) {
  const lobby = storey(b, walls, courtLevel, 0.394);
  const { wall, run, head, blade } = lobby;
  liftLanding(b, lobby, courtLevel, -23.14, -20.31, "1");
  run(
    [19.95, -22.207],
    [19.95, -22.497],
    [20.69, -22.497],
    [20.69, -27.614],
    [19.95, -27.614],
    [19.95, -35.913],
  );
  // Wet side at the junction of the pool corridor and 1048B.
  wall([19.95, -35.996], [19.95, -35.913]);
  head([19.95, -37.474], [19.95, -35.996]);
  b.box(19.949, -0.258, -36.742, 0.166, 0.071, 1.523, iron);
  for (const v of [-35.997, -37.462])
    b.box(19.947, -1.354, v, 0.164, 2.196, 0.061, iron);
  b.box(20.071, -0.162, -36.74, 0.044, 0.139, 1.391, iron);
  b.sign(
    20.097,
    -0.162,
    -36.74,
    1.347,
    0.132,
    turn,
    "Pool  1066",
    "#222123",
    "#ffdb72",
  );
  run([19.95, -37.474], [22.565, -37.474], [22.565, -37.091]);
  head([22.565, -37.091], [22.565, -35.84]);
  run([22.565, -35.84], [22.565, -23.45], [23.674, -24.203]);
  run(
    [27.061, -20.813],
    [26.26, -19.828],
    [32.69, -19.828],
    [32.69, -20.785],
    [32.79, -20.785],
  );
  head([32.79, -20.785], [33.85, -20.785]);
  run([33.85, -20.785], [34.401, -20.785], [34.401, -23.14], [37.82, -23.14]);
  run([37.82, -20.31], [41.74, -20.31], [41.74, -23.366], [42.4, -23.366]);
  head([42.4, -23.366], [43.435, -23.366]);
  run(
    [43.435, -23.366],
    [44.047, -23.366],
    [44.047, -17.495],
    [25.853, -17.495],
    [25.853, -15.64],
  );
  blade(25.729, -16.508, -turn, 1.674, "Fitness Centre");
  blade(21.315, -34.726, 0, 1.749, "Pool  1066    ·    1048");
  blade(35.453, -20.87, 0, 1.456, "Elevator");
  for (const u of [34.92, 35.989])
    b.box(u, 0.256, -20.87, 0.019, 0.312, 0.021, iron);
  b.sign(
    21.315,
    -0.006,
    -34.757,
    1.713,
    0.287,
    Math.PI,
    "Court   ·   Elevator",
    "#222123",
    "#ffdb72",
  );
  for (const u of [20.726, 21.904])
    b.box(u, 0.256, -34.726, 0.021, 0.312, 0.021, iron);
  b.box(35.787, -1.211, -19.472, 0.354, 3.128, 0.354, chalk);
  floorWalls(walls.between(-3.32, -0.572), pacFrame).rect(
    35.787,
    -19.472,
    0.354,
    0.354,
  );
}
function midHall(b: Build, walls: Walls, black: MeshStandardMaterial) {
  const lobby = storey(b, walls, upperEast, 3.478);
  const { wall, run, head, blade, layer } = lobby;
  liftLanding(b, lobby, upperEast, -23.458, -20.316, "2");
  run([19.95, -35.919], [19.95, -29.856], [23.536, -29.856]);
  run([19.95, -37.474], [22.644, -37.474], [22.644, -32.529]);
  head([22.644, -32.529], [22.644, -30.461]);
  wall([22.644, -30.461], [22.644, -29.856]);
  run([22.644, -33.124], [37.91, -33.124]);
  b.wall([22.709, -33.054], [37.909, -33.054], upperEast, 2.768, black);
  for (const [l, r] of [
    [28.546, 30.63],
    [34.319, 36.728],
  ]) {
    sealedPanel(
      b,
      (l + r) / 2,
      -33.054,
      upperEast + 0.122,
      0,
      "pair",
      r - l,
      2.03,
      0,
    );
  }
  run(
    [19.95, -22.574],
    [19.95, -24.067],
    [22.644, -24.067],
    [26.306, -20.405],
    [32.745, -20.405],
  );
  run([22.644, -24.067], [22.644, -29.855]);
  head([32.745, -20.454], [34.697, -20.454]);
  run(
    [34.697, -20.454],
    [35.071, -20.454],
    [35.071, -23.458],
    [35.715, -23.458],
  );
  head([35.715, -23.458], [37.609, -23.458]);
  run([37.609, -23.458], [37.82, -23.458]);
  run(
    [37.82, -20.316],
    [38.207, -20.316],
    [38.207, -17.462],
    [38.011, -17.462],
  );
  head([38.011, -17.462], [36.027, -17.462]);
  run([36.027, -17.462], [25.81, -17.462], [25.81, -15.802]);
  head([24.717, -15.803], [25.807, -15.803]);
  wall([23.962, -15.803], [24.717, -15.803]);
  blade(36.664, -23.562, Math.PI, 1.831, "Fitness Centre");
  blade(33.723, -20.559, Math.PI, 1.65, "2817");
  blade(36.981, -17.579, Math.PI, 1.938, "Fitness Centre");
  blade(22.744, -31.495, turn, 1.773, "Pool gallery");
  b.box(35.64, 2.083, -25.763, 0.533, 2.791, 0.392, 0xbdbcb6);
  b.box(35.64, 1.041, -25.763, 0.574, 0.697, 0.433, iron);
  layer.rect(35.64, -25.763, 0.533, 0.392);
  // A short exclusion return separates the two doors at the back of 2814.
  wall([35.071, -20.454], [35.071, -19.959]);
}
function thirdLanding(b: Build, walls: Walls) {
  const h = galleryLevel;
  const floor = storey(b, walls, h, 6.495);
  const { head, wall, run, blade } = floor;
  liftLanding(b, floor, h, -23.347, -19.63, "3");
  run([26.177, -19.63], [34.746, -19.63], [34.746, -23.347], [37.82, -23.347]);
  run(
    [37.82, -19.63],
    [44.138, -19.63],
    [44.138, -17.472],
    [35.444, -17.472],
    [35.444, -17.42],
    [26.177, -17.42],
  );
  wall([26.177, -19.63], [26.177, -19.588]);
  head([26.177, -19.588], [26.177, -17.718]);
  wall([26.177, -17.718], [26.177, -17.42]);
  run([37.82, -19.63], [37.82, -18.7715]);
  head([37.82, -18.7715], [37.82, -17.6505]);
  wall([37.82, -17.6505], [37.82, -17.472]);
  blade(26.05, -18.649, -turn, 1.611, "Elevator");
  blade(26.304, -18.649, turn, 1.809, "Warrior Zone");
  b.sign(
    25.108,
    6.188,
    -17.556,
    1.884,
    0.281,
    Math.PI,
    "Warrior Zone",
    "#252326",
    "#f8cf48",
  );
  for (const [u, v, a, id] of [
    [34.746, -22.721, turn, "3901"],
    [44.138, -18.222, -turn, "3902"],
  ] satisfies [number, number, number, string][]) {
    sealedPanel(b, u, v, h + 0.122, a, id, 1.17, 2.044);
  }
  // Opaque lights in the wall to the roof above the cardio floor.
  for (const u of [36.112, 38.534, 40.036, 42.824]) {
    sealedPanel(b, u, -17.472, h + 1.187, Math.PI, "window", 0.62, 1.014);
  }
  blade(37.692, -18.221, -turn, 1.333, "Washroom");
  b.box(44.008, h + 1.032, -19.049, 0.117, 0.234, 0.129, metal);
  b.pole(43.947, h + 1.032, -19.049, 0.091, 0.031, 0x406e90, 0, 0, turn);
  for (const [u, v] of [
    [28.09, -18.576],
    [31.36, -18.576],
    [34.51, -18.576],
    [36.44, -21.812],
    [40.95, -18.59],
  ]) {
    b.box(u, 6.437, v, 1.133, 0.096, 0.437, metal);
    b.box(u, 6.386, v, 1.077, 0.023, 0.382, 0xfffaf1, 0, 0, 0, t.lit);
  }
}
function upperHall(b: Build, walls: Walls) {
  const { run, head, wall, layer } = storey(b, walls, galleryLevel, 6.646);
  run([19.95, -20.68], [19.95, -24.067], [22.644, -24.067], [23.185, -23.8]);
  for (let j = 0; j < 3; j++) {
    const x = 23.76 + 1.229 * j,
      v = -23.8 + 1.23 * j;
    const end = x + 0.5745;
    head([x - 0.5745, v], [end, v]);
    run(
      [end, v],
      [end, v + (j < 2 ? 1.23 : 0.602)],
      [end + 0.08, v + (j < 2 ? 1.23 : 0.602)],
    );
  }
  run([26.793, -20.738], [26.177, -19.63]);
  thirdLanding(b, walls);
  run(
    [23.341, -24.628],
    [23.341, -29.781],
    [32.556, -29.781],
    [32.556, -20.516],
    [27.16, -20.516],
  );
  for (const [a, c] of [
    [
      [25.993, -24.767],
      [27.159, -23.601],
    ],
    [
      [26.792, -20.738],
      [27.159, -20.484],
    ],
  ]) {
    wall(a, c);
  }

  b.line(
    [26.234, -24.529],
    [27.105, -23.648],
    galleryLevel + 0.471,
    0.193,
    1.183,
    white,
  );
  layer.add([26.234, -24.529], [27.105, -23.648], 0.088);
}
export function eastInterior(
  b: Build,
  walls: Walls,
  tile: MeshStandardMaterial,
  black: MeshStandardMaterial,
) {
  const lid = new MeshStandardMaterial({ color: 0xebeae3, roughness: 0.804 });
  const service = rect(19.95, 22.565, -37.474, -31.576);
  b.floor(rect(19.951, 22.561, -37.471, -35.88), -0.026, lid, [], true);
  b.box(21.247, 0.182, -35.88, 2.618, 0.423, 0.084, white);
  for (const slab of [service, lowerWing]) {
    b.floor(slab, courtLevel, t.slateTile);
    b.floor(slab, 0.394, lid, [], true);
  }
  for (const slab of [toPool, middleWing]) b.floor(slab, upperEast, tile);
  for (const q of [
    rect(22.644, 37.91, -33.124, -29.856),
    rect(32.692, 37.91, -29.856, -20.454),
    rect(25.81, 38.181, -20.454, -17.461),
    toPool,
  ])
    b.floor(q, 3.478, lid, [], true);
  b.floor(upperWing, galleryLevel, t.slateTile);
  b.floor(galleryLanding, 3.486, lid, [], true);
  b.floor(liftHall, 6.491, lid, [], true);
  // Return the stepped lid above 3814 to the taller ceiling at 3808.
  b.box(26.175, 6.586, -18.518, 0.138, 0.211, 2.21, white);
  b.floor(
    [
      [23.955, -20.724],
      [26.793, -20.724],
      [26.177, -19.63],
      [26.177, -17.315],
      [23.955, -17.315],
    ],
    6.634,
    lid,
    [],
    true,
  );
  b.box(25.086, 6.346, -17.461, 2.2, 0.672, 0.16, white);

  b.floor(split, eastLanding, tile);
  lowerHall(b, walls);
  changingRooms(b, storey(b, walls, courtLevel, -0.034), lid);
  midHall(b, walls, black);
  upperHall(b, walls);
  stairwell(b, walls);
  for (const [u, v, y, w] of [
    [21.36, -32.809, 0.341, 3.547],
    [21.506, -23.682, 0.334, 3.262],
    [30.775, -18.71, 0.343, 6.776],
    [35.984, -19.287, 0.342, 3.138],
    [40.911, -18.783, -0.081, 5.278],
    [30.801, -31.398, 3.419, 9.274],
    [34.268, -26.891, 3.409, 3.169],
    [36.519, -24.921, 3.41, 1.524],
    [30.559, -18.909, 3.412, 7.892],
    [21.372, -33.912, 3.411, 4.644],
  ]) {
    const rot = u < 21.75 || u === 34.268 ? turn : 0;
    b.box(u, y, v, w, 0.068, 0.111, metal, rot);
    b.box(u, y - 0.041, v, w - 0.065, 0.017, 0.086, 0xfffaef, rot, 0, 0, t.lit);
  }
}
