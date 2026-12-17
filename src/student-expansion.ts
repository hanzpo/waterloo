import type { Walls } from "./motion.ts";
import type { World } from "./world.ts";
import { maple } from "./door-panels.ts";
import { blackGold } from "./student-black-gold.ts";
import {
  atriumSteps,
  atriumRamp,
  atriumLevel,
  aprons,
  cheeks,
} from "./student-foyer-floor.ts";
import { kitchen } from "./student-kitchen.ts";
import { northStudyRooms } from "./student-north-study.ts";
import {
  centralHandrail,
  serviceFront,
  eastTerrace,
  servicePassage,
  nestCounter,
} from "./student-terrace.ts";
import { nestLevel, studyLevel } from "./student-north-floor.ts";
import { northStudy } from "./student-commons.ts";
import { secondGallery } from "./student-study.ts";
import { studyLounge } from "./student-lounge.ts";
import { galleryStation as alongArc } from "./student-arcs.ts";
import * as T from "three";
import { Build, PI, textures as t } from "./build.ts";
import { staircase } from "./staircase.ts";
import { axes, floorWalls } from "./plan.ts";
import {
  union,
  balcony,
  upperNorth,
  wingSteps,
  wingRamp,
  rim,
  lounge,
} from "./student-floor.ts";
import { balconyCut } from "./pac-atrium.ts";
import { courtPoint } from "./pac.ts";
import { studios, expansionTile } from "./student-studio.ts";
import { solidRamp } from "./student-market.ts";
import {
  frame,
  chalk,
  white,
  partition,
  taskLight,
  desk,
} from "./student-room.ts";

const side = PI / 2;
const steel = 0xacaaa6;
// The rim sweeps up behind the sitter. Each station defines the outside,
// the eased edge and the shallow inner face of one continuous moulding.
function chairShell() {
  const positions: number[] = [],
    indices: number[] = [],
    n = 14;
  for (let i = 0; i < n; i++) {
    const angle = (2 * PI * i) / n;
    const s = Math.sin(angle),
      c = Math.cos(angle);
    const back = (1 - c) * 0.5;
    const rise = 0.849 * back ** 2.58;
    const width = 0.469 - 0.061 * back;
    const sections = [
      [0.164, 0.262, 0.143],
      [0.305, 0.294, 0.283],
      [width * 0.92, 0.367 + rise * 0.161, 0.358],
      [width, 0.431 + rise * 0.633, 0.436],
      [width * 0.967, 0.473 + rise, 0.458],
      [width * 0.916, 0.492 + rise, 0.427],
      [width * 0.854, 0.441 + rise * 0.865, 0.372],
      [0.264, 0.363, 0.256],
      [0.083, 0.343, 0.083],
    ];
    const count = sections.length;
    for (let j = 0; j < count; j++) {
      const [w, y, d] = sections[j];
      positions.push(w * s, y, d * c);
      if (j === 0) continue;
      const a = i * count + j - 1,
        b = ((i + 1) % n) * count + j - 1;
      indices.push(a, b, b + 1, a, b + 1, a + 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const shell = chairShell();
const footPad = new T.LatheGeometry(
  [
    [0.01, -0.072],
    [0.325, -0.072],
    [0.361, -0.056],
    [0.369, -0.031],
    [0.369, 0.039],
    [0.354, 0.066],
    [0.339, 0.074],
    [0, 0.075],
  ].map(([x, y]) => new T.Vector2(x, y)),
  12,
);
const oval = new T.SphereGeometry(0.5, 12, 7);
// Moulded bucket chairs on short angled legs. A shallow pad follows the
// rake of the shell. The lower cushion and matching footrest sit horizontal.
function pod(
  b: Build,
  x: number,
  z: number,
  angle: number,
  color: number,
  stool: number | false = false,
) {
  const { point } = axes(x, z, angle);
  const [u, v] = point(0, -0.018);
  b.shape(shell, u, 0, v, 1, 1, 1, 0xedece4, angle);
  const [X, Z] = point(0, -0.265);
  b.shape(oval, X, 0.824, Z, 0.545, 0.126, 0.888, color, angle, 1.283);
  const [X0, Z0] = point(0, 0.081);
  b.shape(oval, X0, 0.421, Z0, 0.768, 0.116, 0.719, color, angle, -0.082);
  b.pole(x, 0.297, z, 0.372, 0.156, white);
  for (const s of [-1, 1])
    for (const k of [-1, 1]) {
      const [a, d] = point(s * 0.157, k * 0.192);
      const [p, q] = point(s * 0.243, k * 0.286);
      b.tube([a, 0.326, d], [p, 0.027, q], 0.059, chalk);
    }
  b.walls.add([x, z], [x, z], 0.434, false);
  b.contact(x, z, 1.712, 1.652, 0.017, angle);
  if (stool) {
    const [a, d] = point(0, 1.228);
    b.shape(footPad, a, 0.372, d, 1, 1, 1, stool);
    b.pole(a, 0.279, d, 0.677, 0.041, chalk);
    for (const s of [-1, 1])
      for (const k of [-1, 1]) {
        const [l, r] = point(s * 0.185, 1.228 + k * 0.185);
        b.tube(
          [l, 0.279, r],
          [l + s * 0.064, 0.015, r + k * 0.064],
          0.048,
          chalk,
        );
      }
    b.contact(a, d, 1.292, 1.292, 0.018);
    b.walls.add([a, d], [a, d], 0.367, false);
  }
}
function loop(width: number, depth: number, radius: number, inset: number) {
  const p = new T.Path(),
    a = width / 2 - inset,
    d = depth / 2 - inset,
    r = radius - inset;
  p.moveTo(r - a, -d);
  p.lineTo(a - r, -d);
  p.absarc(a - r, r - d, r, -side, 0);
  p.lineTo(a, d - r);
  p.absarc(a - r, d - r, r, 0, side);
  p.lineTo(r - a, d);
  p.absarc(r - a, d - r, r, side, PI);
  p.lineTo(-a, r - d);
  p.absarc(r - a, r - d, r, PI, 3 * side);
  return p;
}
function lightBand(inset: number) {
  const shape = new T.Shape(loop(2.081, 1.794, 0.431, inset).getPoints(2));
  shape.holes.push(loop(2.081, 1.794, 0.431, inset + 0.061));
  const g = new T.ExtrudeGeometry(shape, {
    depth: 1,
    curveSegments: 3,
    bevelEnabled: false,
  });
  g.translate(0, 0, -0.5);
  g.rotateX(-side);
  return g;
}
const ring = lightBand(0);
function fixture(
  b: Build,
  u: number,
  v: number,
  a: number,
  red: boolean | number = false,
) {
  const y = red ? 2.784 : 3.055;
  b.shape(ring, u, y, v, 1, 0.106, 1, red ? 0xa5382e : 0x714d40, a);
  b.shape(ring, u, y - 0.063, v, 1, 0.024, 1, white, a, 0, 0, t.lit);
  for (const s of [-1, 1])
    for (const d of [-1, 1]) {
      const [x, z] = axes(u, v, a).point(s * 0.776, d * 0.802);
      b.box(x, (3.757 + y) / 2, z, 0.009, 3.757 - y, 0.009, steel, a);
    }
}
export function upperLevel(b: Build, world: World) {
  secondGallery(b);
  for (const [u, v, a] of [
    [-9.693, -49.209, side],
    [-9.187, -55.059, 0.687],
    [5.214, -30.884, 0.242],
    [10.428, -28.113, 0.091],
    [18.224, -27.215, 0],
    [22.236, -27.209, 0],
    [26.248, -27.203, 0],
  ]) {
    desk(b, u, v, 2.736, a, 3, 0xcfc9bc);
  }
  taskLight(b, -16.548, 3.292, -33.377, 1.826);
  for (const v of [-28.433, -31.367, -34.587])
    taskLight(b, -12.198, 3.292, v, 1.826);
  for (const v of [-26.993, -29.248]) {
    for (const u of [-6.411, 0.141, 6.693, 13.245, 19.797, 26.349])
      taskLight(b, u, 3.177, v, 2.083);
  }
  for (const i of [
    34.81, 36.369, 37.928, 39.487, 41.046, 42.605, 44.164, 45.723, 47.282,
  ]) {
    const [u, v, a] = alongArc(i, 18.623, false);
    taskLight(b, u, 3.301, v, 1.919, a);
  }
  const [x, z] = union.point(14.481, -27.731);
  world.actions.push({
    building: "SLC",
    x,
    z,
    y: balcony,
    name: "Study above Brubakers",
  });
}
// World axes at the angled curtain wall. Keep furniture and its colliders
// on the same landing while the adjacent ramps rise at different grades.
function corridor(b: Build, world: World) {
  const [X, Z] = union.local(0, 0);
  function section(y: number, draw: (n: Build) => void) {
    const n = new Build(Infinity);
    n.walls = world.walls.between(7.398, 11.67);
    draw(n);
    const content = n.finish();
    content.position.set(X, y - lounge, Z);
    content.rotation.y = -union.angle;
    b.group.add(content);
  }
  section(0, eastTerrace);
  section(lounge, servicePassage);
  section(nestLevel, nest);
  section(studyLevel, northStudy);
  const study = new Build(Infinity);
  study.walls = floorWalls(
    world.walls.between(studyLevel - 0.414, studyLevel + 1.451),
    union,
  ) as Walls;
  northStudyRooms(study);
  const cluster = study.finish();
  cluster.position.y = studyLevel - lounge;
  b.group.add(cluster);
}
function nest(n: Build) {
  nestCounter(n);
  // The two sides of this corner overlook the green roof and MC link.
  // Preserve a clear lane behind the pods, with the footrests at the glass.
  for (const [x, z] of [
    [-20.179, -142.562],
    [-18.779, -150.666],
  ]) {
    n.pole(x, 1.433, z, 0.488, 2.885, 0xc3bfb6);
    n.walls.add([x, z], [x, z], 0.244);
  }
  for (const x of [-25.377, -24.048, -22.724, -21.393])
    pod(n, x, -143.984, -0.059, 0xb9bcb2, 0xbd2d25);
  for (const z of [-145.371, -146.774, -148.177, -149.58])
    pod(n, -20.133, z, side + 0.018, 0xb9bcb2, 0xbd2d25);
  const pattern = [
    "ggbbbbbggggbbb",
    "bbgggbbggyygbb",
    "bbggggbbgggggb",
    "gggbbbbbggbbgg",
    "gyyggbbbbbbggg",
    "gggggbbbgggggg",
    "gbbbbggggbbbyy",
    "bbbgggbgggbbgg",
    "gbggbbbgggbbbg",
    "ggggbbggbbbbgg",
    "gyybggggbbgggg",
    "gggbbbggggbbbg",
    "bgggbbbyygggbb",
    "bbgbbgggggbbbb",
    "bggbbgggbbbggg",
  ];
  const carpet: Record<string, T.MeshStandardMaterial> = {};
  for (const [shade, r, g, b] of [
    ["b", 0.092, 0.113, 0.112],
    ["y", 3.16, 1.895, 0.17],
    ["g", 1.046, 1.142, 1.107],
  ] satisfies [string, number, number, number][]) {
    const tile = t.broadloom.clone();
    tile.color.setRGB(r, g, b);
    carpet[shade] = tile;
  }
  for (let row = 0; row < pattern.length; row++) {
    const bands = pattern[row].match(/(.)\1*/g)!;
    let left = -26.76;
    const z = -141.777 - row * 0.609;
    for (const band of bands) {
      const right = left + band.length * 0.609;
      n.floor(
        [
          [left, z],
          [right, z],
          [right, z - 0.609],
          [left, z - 0.609],
        ],
        0.007,
        carpet[band[0]],
      );
      left = right;
    }
  }
  for (const z of [-143.314, -145.999, -148.684, -151.369])
    taskLight(n, -22.455, 2.819, z, 7.46);
  n.box(-22.781, 2.923, -149.916, 8.271, 0.131, 16.245, chalk);
  for (const z of [
    -143.741, -145.91, -148.083, -150.255, -152.427, -154.599, -156.771,
  ])
    n.box(-22.775, 2.852, z, 8.234, 0.012, 0.016, 0x999991);
  for (const x of [-25.166, -23.948, -22.73, -21.512, -20.294])
    n.box(x, 2.853, -149.875, 0.014, 0.013, 16.239, 0xbeb9b0);
  taskLight(n, -23.411, 2.826, -155.071, 6.247);
  taskLight(n, -23.411, 2.826, -157.353, 6.247);
  n.box(-22.778, 3.197, -157.983, 8.269, 0.649, 0.077, chalk);
}
export function loungeOnThree(b: Build, world: World) {
  corridor(b, world);
  studyLounge(b);
  for (const i of [31.24, 31.902, 32.564]) {
    const [x, z, a] = alongArc(i, 22.259);
    pod(b, x, z, a + PI + 0.036, 0x6fabc0, 0x498b9e);
  }
  for (const i of [34.065, 35.297, 36.519, 37.724, 42.666, 43.831]) {
    const [u, v, a] = alongArc(i, 22.814);
    desk(b, u, v, 2.447, a + side, 3, 0xe8e4d7);
    for (const t of [-0.553, 0.553]) {
      const [x, z] = axes(u, v, a + side).point(t, 0);
      b.box(x, 0.787, z, 0.118, 0.015, 0.064, 0x625e57, a + side);
    }
  }
  for (const i of [39.633, 40.264, 40.895]) {
    const [x, z, a] = alongArc(i, 22.139);
    pod(b, x, z, a + PI - 0.249, 0xe6c252);
  }
  for (const [i, red] of [
    [30.755, 0],
    [32.088, 1],
    [33.421, 0],
    [34.754, 1],
    [36.087, 0],
    [37.42, 1],
    [38.753, 0],
    [40.086, 1],
    [41.419, 0],
    [42.752, 1],
    [44.085, 0],
  ])
    fixture(b, ...alongArc(i, 22.873), red);
  const [x, z] = union.point(-7.903, -47.557);
  world.actions.push({
    building: "SLC",
    x,
    z,
    y: lounge,
    name: "Study in Lounge on 3",
  });
}

// Dark porcelain stairs and the adjacent sloping approach to the PAC wing
// have different runs and a shared top landing. Both are reachable from MC.
const northFloor = [
  [-25.709, -160.194],
  [-22.037, -160.194],
  [-21.232, -160.194],
  [-21.232, -174.086],
  [-19.664, -174.086],
  ...balconyCut,
  [-33.416, -203.036],
  [-34.914, -215.669],
  [-37.442, -215.404],
  [-41.968, -209.779],
  [-46.738, -204.044],
  // Clear the PAC 3814 elevator and upper landing.
  courtPoint(38.068, -23.52),
  courtPoint(43.293, -23.52),
  courtPoint(43.293, -20.257),
  [-41.166, -181.188],
  [-40.194, -160.217],
];
// The outer wall folds around the stores behind 2144 and Stair A.
// Beyond it the five short fronts line 2825, opposite the study tables.
function westGallery(hall: Build) {
  const wall = (a: number[], d: number[]) => partition(hall, a, d, 3.501);
  const door = (
    a: number[],
    d: number[],
    u: number,
    number: string,
    label = "",
  ) => serviceFront(hall, a, d, u, number, label, 3.501);
  wall([-30.781, -179.636], [-30.791, -181.914]);
  wall([-30.791, -181.914], [-33.917, -181.504]);
  door([-33.917, -181.504], [-36.111, -183.701], 1.494, "2144B");
  door([-36.111, -183.701], [-38.753, -185.031], 0.968, "2828");
  wall([-38.753, -185.031], [-40.58, -186.975]);
  door([-40.58, -186.975], [-43.791, -190.004], 0.914, "2832", "Stair A");
  wall([-43.791, -190.004], [-45.431, -191.531]);
  door([-45.431, -191.531], [-46.873, -192.893], 1.263, "2906");
  wall([-46.873, -192.893], [-45.991, -194.145]);
  const lane = [
    [-45.991, -194.145],
    [-43.584, -196.712],
    [-41.192, -199.274],
    [-38.729, -201.941],
    [-36.486, -204.333],
  ];
  for (let i = 1; i < lane.length; i++)
    door(lane[i - 1], lane[i], 0.804, ["2146", "2148", "2152", "2154"][i - 1]);
  door(lane.at(-1)!, [-33.569, -204.602], 1.178, "2156");
}

// Tables on 02 sit perpendicular to the long run in the plan. The
// first group is drawn back from the corner column at the end of 2144.
function gallery(hall: Build) {
  westGallery(hall);
  const run = (
    i: number,
    d: number,
    inset: number,
  ): [number, number, number] => {
    const [x, z] = balconyCut[i],
      [u, v] = balconyCut[i + 1];
    const a = Math.atan2(z - v, u - x);
    const [X, Z] = axes(x, z, a).point(d, -inset);
    return [X, Z, a];
  };
  for (const d of [1.672, 5.11, 8.396]) {
    const [x, z, a] = run(2, d, 1.597);
    desk(hall, x, z, 2.402, a + side, 3, 0xe4ddd1);
    hall.box(x, 0.783, z, 0.122, 0.022, 0.137, frame, a);
  }
  // The enclosed side of the old gallery terminates at the paired
  // accessible lift and service lobby. Its doors belong to PAC.
  const reveal = [
    courtPoint(38.068, -23.52),
    courtPoint(43.293, -23.52),
    courtPoint(43.293, -20.257),
  ];
  for (let i = 1; i < reveal.length; i++)
    partition(hall, reveal[i - 1], reveal[i], 3.953, 0xe1dfd7);
  // Maintain the open line of sight to 1208, including the short
  // return alongside the clerestory.
  partition(hall, [-33.416, -203.036], [-34.914, -215.669], 3.888, 0xe0c8a6);
  partition(hall, [-34.914, -215.669], [-37.442, -215.404], 3.888);
  partition(hall, [-37.442, -215.404], [-41.968, -209.779], 3.888);
  partition(hall, [-41.968, -209.779], [-46.738, -204.044], 3.888);
  for (const z of [-186.781, -190.119, -193.457, -196.795, -200.133]) {
    const x = z > -190 ? -26.835 : -26.382;
    taskLight(hall, x, 3.409, z, z > -190 ? 10.961 : 9.471);
  }
  for (const [x, z, w] of [
    [-36.621, -184.182, 5.914],
    [-39.994, -187.87, 7.19],
    [-43.785, -191.573, 8.086],
    [-45.808, -195.452, 10.291],
    [-43.408, -198.996, 10.864],
    [-40.441, -202.183, 8.431],
    [-38.62, -205.853, 6.202],
    [-37.604, -209.236, 4.177],
    [-36.437, -212.618, 2.071],
  ])
    taskLight(hall, x, 3.409, z, w);
}

// The inset cabinet is flush against the existing maple return at MC.
// Mount the egress marker on the soffit, clear of the first stair nose.
function landing(b: Build, high: Walls) {
  for (let i = 0; i < 5; i++) {
    b.box(
      -26.538,
      6.224,
      -152.74 - i * 1.073,
      0.152,
      3.614,
      1.062,
      0xe8cba7,
      0,
      0,
      0,
      maple(),
    );
  }

  high.add([-26.54, -152.211], [-26.54, -157.574], 0.079);
  b.box(-26.377, 5.819, -155.839, 0.211, 0.976, 1.045, 0xc7c6c1);
  b.box(-26.25, 5.821, -155.839, 0.045, 0.857, 0.893, 0xedece3);
  b.box(-26.213, 5.834, -155.663, 0.037, 0.698, 0.435, 0x62686b);
  b.box(-26.187, 5.819, -155.664, 0.029, 0.568, 0.177, 0xc5433b);
  b.box(-26.166, 6.127, -155.639, 0.049, 0.083, 0.213, 0x333539);
  b.box(-26.19, 5.957, -156.114, 0.039, 0.211, 0.044, 0x6b6d6e);
  b.box(-23.818, 7.826, -155.172, 0.56, 0.293, 0.079, 0xcacac2);
  b.sign(-23.818, 7.823, -155.12, 0.488, 0.232, 0, "←  EXIT", "#17806a");
}

function wing(b: Build, walls: Walls) {
  const y = upperNorth;
  b.floor(northFloor, y, t.broadloom);
  b.floor(northFloor, y - 0.294, expansionTile, [], true);
  staircase(b, wingSteps);
  solidRamp(b, wingRamp, t.broadloom);
  const high = walls.between(3.844, 6.994);
  landing(b, high);
  centralHandrail(b, wingSteps, high);

  rim(high, northFloor, [
    { x: -23.873, z: -160.194, width: 3.677, angle: 0 },
    { x: -20.448, z: -174.086, width: 1.568, angle: 0 },
  ]);
  // A short strip covers the narrow reveal between the flights.
  b.box(-21.628, 4.988, -159.325, 0.819, 1.067, 1.92, 0x82796f);
  b.box(-21.631, 6.327, -159.245, 0.829, 3.806, 0.559, 0x262626);
  b.panel(
    -21.632,
    7.101,
    -158.947,
    0.711,
    1.876,
    0,
    (g, w, h) => {
      g.fillStyle = "#262626";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#f4c749";
      g.font = "bold 69px Arial";
      g.fillText("2", 29, 99);
      g.fillStyle = "#fff";
      g.font = "bold 39px Arial";
      [
        "↑   Black & Gold",
        "      Room",
        "↑   PAC",
        "←  Student Life",
        "      Centre",
        "↓   Great Hall",
        "↓   MC Bridge",
      ].forEach((s, i) => g.fillText(s, 32, 175 + i * 58, w - 64));
    },
    304,
  );
  // The lowered grid over the MC bridge mouth meets the taller grid
  // above the short stair. The two exposed wing ceilings are continuous
  // under the stepped third floor and overlap only the wall reveal.
  b.box(-22.658, 8.062, -150.121, 8.566, 0.129, 16.887, chalk);
  b.box(-22.713, 8.487, -158.526, 8.434, 0.995, 0.161, chalk);
  b.floor(
    [
      [-28.462, -158.567],
      [-18.324, -158.567],
      [-19.929, -184.68],
      [-21.84, -203.038],
      [-33.311, -203.036],
      [-34.874, -215.638],
      [-39.381, -215.181],
      [-46.771, -203.97],
      [-55.421, -194.572],
      [-41.17, -181.118],
      [-40.419, -178.594],
      [-30.827, -179.709],
      [-28.687, -161.592],
    ],
    8.981,
    expansionTile,
    [],
    true,
  );
  for (const z of [-147.642, -152.877, -157.131]) {
    taskLight(b, -22.641, 7.967, z, 6.883);
  }
  for (const z of [
    -161.138, -164.745, -168.404, -172.102, -175.88, -179.588, -183.257,
  ]) {
    taskLight(b, -22.641, 8.949, z, 6.883);
  }
  for (const z of [-156.171, -163.045, -169.919, -176.793]) {
    const x = -19.016 - (-z - 155) * 0.022;
    b.tube([x, z < -174 ? y : balcony, z], [x, 8.066, z - 1.57], 0.19, white);
  }
  const hall = new Build(Infinity);
  hall.walls = high;
  blackGold(hall);
  gallery(hall);
  const lights = hall.finish();
  lights.position.y = y;
  b.group.add(lights);
  for (const x of [-26.049, -40.041])
    b.box(x, 4.965, -159.922, 0.206, 1.164, 0.494, 0xb3a899);
  b.box(-33.051, 4.998, -159.879, 13.991, 1.099, 0.444, 0xd3cbbc);
  b.box(-26.026, 5.042, -158.979, 0.175, 1.22, 1.725, 0xd3cbbc);
  high.add([-26.016, -158.361], [-26.016, -160.21]);
}
// A centre handrail and separate window-side slope mark the approach
// to the atrium. The low kick walls keep both sides of the run solid.
function courtApproach(b: Build) {
  solidRamp(b, atriumRamp, t.slateTile, 0.03);
  // Leave space for the long glass guard alongside the right cheek.
  // Both sets of posts otherwise share a line on the upper landing.
  staircase(b, { ...atriumSteps, width: atriumSteps.width - 0.146 }, 0.073);
  centralHandrail(b, atriumSteps);
  for (const [l, r, a, d, reverse] of aprons) {
    const pts = [
      [l, a],
      [r, a],
      [r, d],
      [l, d],
    ];
    b.face(
      pts.map(([x, z]) => [x, atriumLevel(x, z), z]),
      t.slateTile,
      pts,
      reverse ? [0, 1, 3, 1, 2, 3] : [0, 1, 2, 0, 2, 3],
    );
  }
  for (const side of [-1, 1]) {
    const a = atriumRamp.at(0, (side * atriumRamp.width) / 2);
    const d = atriumRamp.at(atriumRamp.run, (side * atriumRamp.width) / 2);
    b.face(
      [
        [a[0], 0.044, a[1]],
        [d[0], 0.044, d[1]],
        [d[0], atriumRamp.high, d[1]],
        [a[0], atriumRamp.low, a[1]],
      ],
      t.path,
      [
        [0, 0],
        [12, 0],
        [12, 0.44],
        [0, 0.01],
      ],
      side > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2],
    );
  }
  for (const [low, high, z] of cheeks) {
    const width = Math.abs(high - low);
    const floor = atriumSteps.low;
    const landing = atriumSteps.high;
    b.face(
      [
        [low, floor, z],
        [high, floor, z],
        [high, landing, z],
      ],
      t.path,
      [
        [0, 0],
        [width, 0],
        [width, landing - floor],
      ],
      high > low ? [0, 1, 2] : [0, 2, 1],
    );
    b.walls.add([low, z], [high, z], 0.057, false);
  }
}

function reading(b: Build) {
  // Bar along the eastern glazing. The chairs face the campus path.
  for (const [z, count] of [
    [-153.421, 5],
    [-166.879, 7],
    [-182.917, 6],
    [-195.984, 5],
  ]) {
    const x =
      z > -175 ? -19.732 - (-z - 153) * 0.017 : -20.252 - (-z - 175) * 0.096;
    const a = z > -175 ? 0.017 : 0.096;
    const { point } = axes(x, z, a);
    b.box(x, 1.076, z, 0.72, 0.084, count * 1.206, 0xab7b47, a);
    for (let i = 0; i < count; i++) {
      const d = (i - (count - 1) / 2) * 1.206;
      const [X, Z] = point(-0.778, d);
      b.pole(X, 0.808, Z, 0.439, 0.083, 0x3e3b3a);
      b.pole(X, 0.428, Z, 0.068, 0.79, 0x393b3d);
      b.pole(X, 0.082, Z, 0.343, 0.089, 0x363437);
      b.box(X - 0.194, 1.031, Z, 0.065, 0.431, 0.464, 0x474647, a, 0, 0.076);
      const [U, V] = point(0.119, d);
      b.box(U, 0.565, V, 0.078, 1.018, 0.117, frame, a);
    }
    b.walls.add(
      point(-0.386, -count * 0.588),
      point(-0.386, count * 0.588),
      0.631,
      false,
    );
  }
}
export function expansion(b: Build, world: World) {
  wing(b, world.walls);
  courtApproach(b);
  kitchen(b, world);
  reading(b);
  studios(b);
  for (const [x, z, y, place] of [
    [-23.529, -146.993, nestLevel, "in the Nest"],
    [-26.868, -178.375, upperNorth, "by Black & Gold"],
    [-40.513, -197.438, upperNorth, "above the PAC atrium"],
  ] satisfies [number, number, number, string][])
    world.actions.push({
      building: "SLC",
      x,
      z,
      y,
      reach: 1.673,
      name: "Study " + place,
    });
  for (const [x, z] of [
    [-26.288, -154.18],
    [-28.1, -162.456],
    [-26.288, -180.01],
  ]) {
    const high = z === -154.18 ? 8.017 : 5.261;
    b.pole(x, (high + 0.039) / 2, z, 0.571, high - 0.039, 0xdad5cb);
    world.walls.between(0.039, high).add([x, z], [x, z], 0.284);
  }
  for (const z of [-163.456, -168.637, -173.818, -178.999, -183.451]) {
    taskLight(b, -23.519, 5.203, z, 5.27);
    if (z < -173.5) taskLight(b, -33.019, 5.203, z, 10.612);
  }
  for (const z of [-143.69, -148.441, -153.192, -157.943])
    taskLight(b, -23.097, 4.064, z, 7.738);
  b.box(-23.837, 1.763, -155.496, 0.709, 3.434, 0.32, 0x383637);
  b.walls.rect(-23.837, -155.496, 0.707, 0.321);
  b.sign(-23.839, 2.221, -155.317, 0.641, 0.298, 0, "PAC   ↑");
  for (const z of [-151.017, -155.928]) desk(b, -30.781, z, 2.541);
}
