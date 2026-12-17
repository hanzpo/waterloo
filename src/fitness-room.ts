import type { Walls } from "./motion.ts";
import type { Build } from "./build.ts";
import { MeshStandardMaterial, RepeatWrapping, FrontSide } from "three";
import { canvas, textures as t } from "./build.ts";
import { floorWalls } from "./plan.ts";
import { pacFrame } from "./pac.ts";
import { stairs, balustrade, guard } from "./pac-stairs.ts";
import { gymColumns, gymLights } from "./fitness-frame.ts";
import { galleryLevel } from "./pac-court-floor.ts";
import { strength, aerobic } from "./fitness-kit.ts";
import {
  middle,
  weights,
  cardio,
  hall,
  mezzanine,
  mainStair,
  downSteps,
  lower,
  stairLip,
  wheelchair,
  atrium,
} from "./fitness-floor.ts";

const white = 0xe7e5df,
  ink = 0x222123,
  gunmetal = 0x484746,
  steel = 0xc2bfb6;
const side = Math.PI / 2;
function rectangle(
  left: number,
  right: number,
  low: number,
  high: number,
): [[number, number], [number, number], [number, number], [number, number]] {
  return [
    [left, low],
    [right, low],
    [right, high],
    [left, high],
  ];
}
const opening = rectangle(...(atrium as [number, number, number, number]));
export function fitnessFlooring(light: boolean) {
  const base = t.pebbled.clone();
  base.side = FrontSide;
  base.color.setRGB(
    ...((light ? [3.757, 3.662, 3.271] : [1.792, 1.741, 1.576]) satisfies [
      number,
      number,
      number,
    ]),
  );
  base.normalScale.setScalar(0.044);
  base.aoMapIntensity = 0.317;
  base.roughness = 0.741;
  base.fog = false;
  base.userData.scale = 0.846;
  return base;
}

export function fitnessTiles() {
  // Painted running bond. Shallow joints in one repeat in place of
  // coplanar strokes on each course of the block walls.
  const map = canvas(256, 256, (g, w, h) => {
    g.fillStyle = "#c1c1be";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? "#f6f6f5" : "#f8f8f8";
      for (let j = -1; j < 2; j++) {
        g.fillRect(1 + j * 128 + (i % 2) * 64, i * 64 + 0.82, 126.5, 62.42);
      }
    }
  });
  map.wrapS = map.wrapT = RepeatWrapping;
  const block = (color: number) => {
    const m = new MeshStandardMaterial({ color, map, roughness: 0.647 });
    m.userData.scale = 0.8128;
    return m;
  };
  return {
    chalk: block(0xf9f6ed),
    gold: block(0xf3c026),
    black: block(0x302e32),
  };
}
function enclosure(
  b: Build,
  walls: Walls,
  m: {
    chalk: MeshStandardMaterial;
    gold: MeshStandardMaterial;
    black: MeshStandardMaterial;
  },
) {
  const level = (y: number, top: number) => {
    const e = floorWalls(walls.between(y - 0.327, top - 0.489), pacFrame);
    function face(
      a: number[],
      c: number[],
      paint: MeshStandardMaterial,
      base = y,
      height = top - base,
    ) {
      const dx = c[0] - a[0],
        dz = c[1] - a[1];
      const s = 0.068 / Math.hypot(dx, dz);
      const shift = (p: number[]): [number, number] => [
        p[0] - s * dz,
        p[1] + s * dx,
      ];
      b.wall(shift(a), shift(c), base, height, paint);
      if (base === y) b.line(a, c, y + 0.059, 0.154, 0.118, gunmetal);
    }
    function wall(a: number[], c: number[], paint = m.chalk) {
      b.line(a, c, (top + y) / 2, 0.127, top - y, white);
      e.add(a, c, 0.064);
      face(a, c, paint);
    }
    function run(paint: MeshStandardMaterial, ...p: number[][]) {
      for (let i = 1; i < p.length; i++) wall(p[i - 1], p[i], paint);
    }
    function head(a: number[], c: number[], paint = m.chalk) {
      const bot = y + 2.19;
      b.line(a, c, (top + bot) / 2, 0.127, top - bot, white);
      face(a, c, paint, bot);
    }
    return { e, wall, run, head };
  };
  const old = level(middle, 0.36),
    newer = level(weights, 0.332),
    gym = level(cardio, 3.673);
  old.run(
    m.gold,
    [25.855, 10.161],
    [25.855, -10.879],
    [26.337, -10.879],
    [26.337, -12.557],
    [27.619, -12.557],
    [27.619, -12.6845],
  );
  old.head([27.619, -12.6845], [27.619, -14.9775], m.gold);
  old.run(
    m.gold,
    [27.619, -14.9775],
    [27.619, -16.516],
    [30.122, -16.516],
    [30.122, -17.157],
    [32.934, -17.157],
    [32.934, -4.612],
    [36.192, -4.612],
  );
  old.run(
    m.gold,
    [35.253, 12.438],
    [35.253, 14.39],
    [26.482, 14.39],
    [26.482, 17.987],
    [25.853, 17.987],
    [25.853, 12.251],
  );
  old.head([25.859, 12.251], [25.859, 10.161], m.gold);
  b.box(31.753, -0.946, 14.287, 3.756, 1.58, 0.072, ink);
  b.box(
    31.753,
    -0.946,
    14.242,
    3.652,
    1.474,
    0.031,
    0x36353a,
    0,
    0,
    0,
    t.painted,
  );
  b.sign(
    27.538,
    0.002,
    -13.839,
    2.109,
    0.284,
    -side,
    "Fitness Centre",
    "#1e1e1f",
    "#ffc942",
  );
  b.sign(
    25.768,
    0.002,
    11.21,
    1.734,
    0.264,
    -side,
    "Fitness Centre",
    "#1e1e1f",
    "#ffc942",
  );
  // Storage, rear wall of 1057, and the column bay in front of 1821B.
  newer.run(
    m.black,
    [36.193, -3.395],
    [36.193, -8.052],
    [53.232, -8.052],
    [53.232, 9.365],
    [47.151, 9.365],
    [47.151, 10.873],
    [49.083, 10.873],
  );
  newer.run(
    m.black,
    [49.083, 20.049],
    [38.794, 20.049],
    [38.794, 14.417],
    [35.91, 14.417],
    [35.91, 12.314],
    [37.304, 12.314],
  );
  // 1072 has its own lower strip of glass behind the dumbbells.
  newer.e.add([49.092, 10.873], [49.092, 20.049], 0.047);
  b.box(49.021, -2.285, 15.464, 0.115, 1.514, 9.171, ink);
  b.box(49.013, -1.532, 15.492, 0.269, 0.046, 9.145, gunmetal);
  b.box(49.033, 0.255, 15.49, 0.141, 0.18, 9.16, white);
  for (const v of [10.942, 19.74])
    b.box(49.055, -0.66, v, 0.127, 1.748, v > 19 ? 0.652 : 0.132, ink);
  gym.run(m.gold, [24.132, 18.054], [24.132, -10.379], [27.047, -10.379]);
  gym.head([27.047, -10.354], [28.081, -10.354], m.gold);
  gym.run(m.chalk, [23.994, -10.379], [23.994, -15.801]);
  gym.run(
    m.chalk,
    [25.811, -15.802],
    [25.811, -16.67],
    [28.102, -16.67],
    [28.102, -10.379],
  );
  gym.run(m.gold, [28.102, -10.379], [36.064, -10.379], [36.064, -17.462]);
  gym.run(m.black, [38.174, -17.462], [38.174, -10.379], [48.467, -10.379]);
  gym.run(
    m.chalk,
    [38.222, 21.08],
    [38.222, 20.687],
    [35.896, 20.687],
    [35.896, 19.9845],
  );
  gym.head([35.896, 19.9845], [35.896, 18.8875]);
  gym.run(
    m.chalk,
    [35.896, 18.8875],
    [35.896, 18.738],
    [41.671, 18.738],
    [41.671, 15.388],
    [35.896, 15.388],
    [35.896, 18.484],
  );
  gym.run(m.gold, [35.896, 18.484], [25.805, 18.484], [25.805, 18.055]);
  gym.head([25.795, 18.055], [23.975, 18.055], m.gold);
  // Perimeter, glass, mullions, heater strips and the four curb wells
  // are all in PAC.blend. No interior liner is drawn across those panes.
  gym.e.add([48.438, -10.379], [48.438, 21.09], 0.092);
  gym.e.add([48.438, 21.09], [38.222, 21.09], 0.104);
  for (const v of [15.787, 17.948]) {
    b.box(41.773, 1.761, v, 0.087, 2.138, 1.148, 0x454446);
    b.box(41.833, 1.743, v, 0.057, 2.102, 1.048, ink);
    b.box(41.87, 1.664, v - 0.361, 0.096, 0.041, 0.168, steel, 0, 0, 0, t.zinc);
    b.box(41.873, 0.844, v, 0.014, 0.234, 0.987, 0xaaa7a2, 0, 0, 0, t.zinc);
  }
  b.pole(24.26, 2.964, 5.006, 0.474, 0.089, ink, side, side);
  b.pole(24.319, 2.964, 5.006, 0.433, 0.032, 0xefede7, side, side);
  b.box(24.348, 3.021, 4.966, 0.014, 0.154, 0.018, ink, 0, -0.54);
  b.box(24.35, 2.936, 5.085, 0.014, 0.017, 0.191, ink, 0, 0.346);
}

// The long side of the old court is a beam and joist ceiling. The
// extension has a smooth light cove and a separate suspended grid below.
function buildingFrame(
  b: Build,
  walls: Walls,
  m: {
    chalk: MeshStandardMaterial;
    gold: MeshStandardMaterial;
    black: MeshStandardMaterial;
  },
) {
  const cover = new MeshStandardMaterial({ color: 0xe7e6e2, roughness: 0.803 });
  const dark = fitnessFlooring(false),
    light = fitnessFlooring(true);
  b.floor(hall, middle, dark);
  b.floor(lower, weights, dark);
  b.floor(mezzanine, cardio, light, [opening]);
  b.floor(stairLip, cardio, light);
  b.floor(hall, 0.36, cover, [opening], true);
  b.floor(lower, 0.332, cover, [], true);
  b.floor(rectangle(36.192, 37.61, -3.393, 3.835), 0.332, cover, [], true);
  b.floor(
    [
      [36.192, 6.692],
      [37.61, 6.692],
      [37.61, 7.125],
      [37.304, 7.125],
      [37.304, 12.314],
      [36.192, 12.314],
    ],
    0.332,
    cover,
    [],
    true,
  );
  b.floor(rectangle(35.276, 35.91, 12.314, 14.39), 0.335, cover, [], true);
  // A continuous painted curb and two short beam legs close the joint
  // with the suspended ceiling over 1072.
  b.box(36.205, 0.423, -0.332, 0.142, 0.202, 8.686, white);
  b.box(36.21, 0.417, 9.464, 0.132, 0.223, 5.782, white);
  for (const v of [3.851, 6.683])
    b.box(36.897, 0.432, v, 1.477, 0.213, 0.116, white);
  b.floor(rectangle(23.96, 36.502, -17.456, 18.485), 3.61, cover, [], true);
  b.box(36.408, 3.591, 1.864, 0.171, 0.592, 34.062, white);
  // Perimeter of the mezzanine void. Do not run a beam through the
  // upper landing or place a guard panel across the stair head.
  const [a, c, l, r] = atrium;
  const edge = floorWalls(walls.between(0.258, 2.814), pacFrame);
  for (const [p, q] of [
    [
      [a, l],
      [a, r],
    ],
    [
      [a, r],
      [c, r],
    ],
    [
      [c, r],
      [c, l],
    ],
    [
      [a, l],
      [33.103, l],
    ],
    [
      [34.894, l],
      [c, l],
    ],
  ]) {
    b.line(p, q, 0.425, 0.122, 0.531, white);
    guard(b, p, q, cardio, 0x878783);
    edge.add(p, q, 0.052, false);
  }
  for (const u of [33.103, 34.894]) {
    b.line([u, l], [u, -4.196], 0.537, 0.082, 0.298, white);
    edge.add([u, l], [u, -4.196], 0.046, false);
  }
  // 1068A has black posts and fully glazed balusters in the walkthrough.
  stairs(b, mainStair, 0xd6d2ca, 0xf4eece);
  for (const s of [-1, 1]) {
    const x = (s * mainStair.width) / 2;
    balustrade(b, mainStair, x, ink, true);
    const low = floorWalls(
      walls.between(middle - 0.261, cardio + 0.619),
      pacFrame,
    );
    const f = mainStair;
    low.add(f.at(0, x), f.at(f.run, x), 0.047, false);
  }
  // The opaque return under the lower half of the flight prevents a
  // character cutting across it at ankle height.
  for (const u of [33.127, 34.87]) {
    const web = [
      [u, middle, -4.063],
      [u, middle, 2.342],
      [u, middle + 0.028, 2.342],
      [u, -1.152, 0.067],
      [u, -1.152, -1.418],
      [u, 0.331, -4.063],
    ];
    b.face(
      web,
      m.chalk,
      web.map(([, y, v]) => [v, y]),
      u < 34
        ? [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5]
        : [0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 5, 4],
    );
  }
  b.box(33.998, -1.061, -4.095, 1.755, 2.728, 0.073, white);
  const stairSide = floorWalls(
    walls.between(middle - 0.461, middle + 0.453),
    pacFrame,
  );
  stairSide.add([33.1, -4.063], [34.896, -4.063], 0.052);
  for (const f of downSteps) {
    stairs(b, f, 0xaca8a4, 0xede8db);
    for (const x of [-f.width * 0.49, 0, f.width * 0.49]) {
      balustrade(b, f, x, steel);
      const layer = floorWalls(
        walls.between(weights - 0.337, middle + 0.508),
        pacFrame,
      );
      layer.add(f.at(-0.02, x), f.at(f.run + 0.041, x), 0.039, false);
    }
  }
  const ramp = wheelchair;
  const pts = [
    [0, -1],
    [0, 1],
    [ramp.run, 1],
    [ramp.run, -1],
  ].map(([d, s]) => {
    const [u, v] = ramp.at(d, ramp.width * s * 0.5);
    return [u, ramp.surface(d), v];
  });
  b.face(
    pts,
    dark,
    pts.map(([u, , v]) => [u, v]),
  );
  const short = floorWalls(
    walls.between(weights - 0.331, middle + 0.587),
    pacFrame,
  );
  for (const [u, v0, v1] of [
    [36.206, -4.551, 3.438],
    [37.589, -3.395, 6.722],
  ]) {
    balustrade(b, ramp, 36.922 - u, steel);
    short.add([u, v0], [u, v1], 0.025, false);
    const h = (middle + weights) / 2;
    b.box(u, h, (v0 + v1) / 2, 0.068, middle - weights, v1 - v0, white);
  }
  b.box(37.587, middle + 0.574, 5.232, 0.043, 1.094, 2.957, steel);
  b.box(36.866, middle + 0.154, 6.816, 1.583, 0.994, 0.234, white);
  short.add([36.139, 6.805], [37.594, 6.805], 0.097);
  b.box(
    36.76,
    (middle + weights) / 2,
    9.637,
    1.136,
    middle - weights,
    0.639,
    gunmetal,
  );
  short.add([36.235, 9.658], [37.291, 9.658], 0.282);
  // Structural columns are shared with the collision measurements.
  for (const [u, v, y, h, w, d] of gymColumns) {
    const top = h - y;
    b.box(u, (h + y) / 2, v, w, top, d, white);
    b.box(u, y + 0.178, v, w + 0.013, 0.357, d + 0.013, gunmetal);
    floorWalls(walls.between(y - 0.39, h - 0.415), pacFrame).rect(u, v, w, d);
  }
  for (const v of [-10.468, -4.806, 1.046, 6.894, 12.744, 18.12])
    b.box(30.249, 3.485, v, 12.338, 0.39, v === 18.12 ? 0.246 : 0.268, white);
  for (const v of [
    -9.44, -8.271, -7.125, -5.972, -3.628, -2.46, -1.293, -0.123, 2.218, 3.384,
    4.553, 5.72, 8.062, 9.235, 10.403, 11.575, 13.824, 14.897, 15.974, 17.048,
  ])
    b.box(30.243, 3.598, v, 12.321, 0.163, 0.105, white);
  for (const [u, v, y, len] of gymLights) {
    b.box(u, y, v, 0.089, 0.049, len, 0xc7c6c1);
    b.box(u, y - 0.029, v, 0.068, 0.016, len - 0.046, 0xfffcf2, 0, 0, 0, t.lit);
  }
  for (const v of [-7.3, -1.142, 4.674, 10.646, 16.856]) {
    for (const u of [40.906, 46.994]) {
      b.box(u, 0.311, v, 0.521, 0.059, 0.394, 0xdbdad6);
      for (let j = -2; j <= 2; j++)
        b.box(u, 0.284, v + 0.062 * j, 0.454, 0.014, 0.028, 0x646669);
    }
  }
}
function fittings(b: Build, walls: Walls) {
  // The east glass is already bounded by the court. Two short returns
  // join its ends to 3803/3809 without closing the gallery entrances.
  const zone = floorWalls(walls.between(galleryLevel - 0.29, 7.34), pacFrame);
  zone.add([23.96, -17.69], [23.96, -16.86], 0.047);
  zone.add([23.96, 17.46], [23.96, 17.8], 0.047);
  zone.add([26.177, -17.35], [35.33, -17.35], 0.089);
  zone.add([26.417, 18.39], [35.33, 18.39], 0.089);
  zone.add([35.34, -17.34], [35.34, 18.39], 0.089);
  for (const [x, z, w, d] of [
    [24.32, -15.26, 0.415, 1.735],
    [24.32, 15.857, 0.415, 1.735],
    [29.82, -9.82, 1.01, 4.16],
    [34.78, 8.34, 0.92, 2.65],
    [31.28, 17.45, 2.02, 1.12],
  ]) {
    zone.rect(x, z, w, d, false);
    b.contact(x, z, w + 0.94, d + 0.783, galleryLevel + 0.006);
  }
  const layer = (y: number) =>
    floorWalls(walls.between(y - 0.189, y + 0.738), pacFrame);
  for (const q of [...aerobic, ...strength]) {
    const { u, v, y, width, depth, angle, part } = q;
    if (!width) continue;
    const perimeter = layer(y);
    const x = width * 0.481,
      z = depth * 0.48;
    const s = Math.sin(angle),
      c = Math.cos(angle);
    const at = (i: number, j: number): [number, number] => [
      u + i * c + j * s,
      v - i * s + j * c,
    ];
    const low = [
      "InclineBench",
      "FlatBench",
      "DumbbellsLight",
      "DumbbellsHeavy",
      "LowRow",
      "RowErg",
    ].includes(part);
    const corners = [at(-x, -z), at(x, -z), at(x, z), at(-x, z)];
    for (let i = 0; i < 4; i++)
      perimeter.add(corners[i], corners[(i + 1) % 4], 0.013, !low);
    b.contact(u, v, width + 0.91, depth + 0.81, y + 0.007, angle);
  }
}
export function fitnessRoom(b: Build, walls: Walls) {
  const m = fitnessTiles();
  enclosure(b, walls, m);
  buildingFrame(b, walls, m);
  fittings(b, walls);
}
