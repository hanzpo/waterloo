import type { reflectionDoor } from "./library-floor.ts";
import type { Build } from "./build.ts";
import * as T from "three";
import { PI, canvas, textures as t } from "./build.ts";
import { pane } from "./door-joinery.ts";
import { roomTables } from "./porter-studies.ts";
import { seating } from "./porter-seating.ts";
import { partition, taskLight, studyChair } from "./student-room.ts";
import { catalogue } from "./bookcase.ts";
import { towerStudyDoors } from "./library-floor.ts";

const ink = 0x292426,
  black = 0x363433;
function paint(color: number, roughness = 0.71) {
  return new T.MeshStandardMaterial({ color, roughness, side: T.DoubleSide });
}
const hood = paint(0x952722, 0.423);
const casework = paint(0x945b3d);
const ledge = paint(0x413737, 0.446);
const cap = paint(0xcdb361, 0.494);
const sweep = paint(0x503c37, 0.89);
const trim = paint(0x262827, 0.334);
const pts = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];
function quad(
  b: Build,
  p: number[],
  q: number[],
  low: number,
  high: number,
  m: T.MeshStandardMaterial,
  uv = pts,
) {
  b.face(
    [
      [p[0], low, p[1]],
      [q[0], low, q[1]],
      [q[0], high, q[1]],
      [p[0], high, p[1]],
    ],
    m,
    uv,
  );
}
function top(
  b: Build,
  p: number[],
  q: number[],
  l: number[],
  r: number[],
  y: number,
  m: T.MeshStandardMaterial,
) {
  b.face(
    [p, q, r, l].map(([x, z]) => [x, y, z]),
    m,
    pts,
  );
}

// Four profiles traced along the bowed front of the Devitt room.
// The aluminium screen, the book return, the deeper counter ledge and
// the soffit turn at different points around the west entrance.
const front = [
  [56.92, 185.13],
  [56.989, 185.462],
  [57.171, 185.749],
  [57.44, 185.919],
  [57.837, 186.041],
  [58.309, 186.184],
  [58.828, 186.349],
  [59.266, 186.485],
  [59.719, 186.545],
  [60.134, 186.482],
  [60.528, 186.335],
  [60.833, 186.01],
  [61.021, 185.603],
  [61.068, 185.176],
];
const shelves = [
  [56.731, 185.635],
  [56.965, 185.992],
  [57.312, 186.214],
  [57.743, 186.368],
  [58.204, 186.511],
  [58.732, 186.685],
  [59.209, 186.827],
  [59.727, 186.898],
  [60.242, 186.816],
  [60.733, 186.613],
  [61.105, 186.228],
  [61.356, 185.7],
  [61.421, 185.176],
];
const ledgeEdge = [
  [56.819, 185.13],
  [56.898, 185.509],
  [57.107, 185.827],
  [57.396, 186.009],
  [57.808, 186.138],
  [58.279, 186.28],
  [58.799, 186.446],
  [59.246, 186.584],
  [59.719, 186.646],
  [60.162, 186.581],
  [60.588, 186.424],
  [60.913, 186.075],
  [61.119, 185.624],
  [61.17, 185.176],
];
const hoodEdge = [
  [56.433, 185.13],
  [56.549, 185.703],
  [56.852, 186.157],
  [57.25, 186.373],
  [57.682, 186.523],
  [58.147, 186.67],
  [58.679, 186.842],
  [59.152, 186.978],
  [59.727, 187.054],
  [60.283, 186.987],
  [60.83, 186.768],
  [61.233, 186.325],
  [61.494, 185.743],
  [61.604, 185.176],
];
function devittSign() {
  const map = canvas(768, 86, (g, w, h) => {
    g.fillStyle = "#4c4041";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#f4e7ca";
    g.font = "50px Arial";
    g.textAlign = "center";
    g.fillText("James & Elise Devitt Study Room", w / 2, 57, w - 44);
  });
  return new T.MeshStandardMaterial({ map, roughness: 0.396 });
}

function devitt(b: Build, h: number) {
  const sign = devittSign();
  // The step in the left return is open on the level-six public guide.
  partition(b, [56.92, 182.223], [56.92, 184.075], h);
  partition(b, [61.068, 182.223], [61.068, 185.176], h);
  b.box(56.92, (h + 2.637) / 2, 184.6025, 0.122, h - 2.637, 1.055, 0x952722);
  const inner = [[56.922, 182.291], [60.995, 182.291], ...front.toReversed()];
  b.floor(inner, 0.013, sweep);
  b.floor(inner, 2.626, paint(0xece9d9), [], true);
  taskLight(b, 59.532, 2.577, 183.819, 1.797);
  b.floor(hoodEdge, 2.664, hood);
  // One flat sheet per frame. Profile joins share an edge, without
  // overlapping caps at the bends.
  for (let i = 0; i < front.length; i++) {
    const p = front[i],
      q = front[i + 1];
    b.box(p[0], 1.832, p[1], 0.082, 1.609, 0.082, ink);
    if (!q) continue;
    b.walls.add(p, q, 0.077);
    const width = Math.hypot(q[0] - p[0], q[1] - p[1]);
    pane(
      b,
      (p[0] + q[0]) / 2,
      1.824,
      (p[1] + q[1]) / 2,
      width,
      1.615,
      t.insideGlass,
      0xffffff,
      Math.atan2(p[1] - q[1], q[0] - p[0]),
    );
    quad(b, p, q, 0.012, 1.016, casework);
    quad(b, p, q, 2.585, 2.667, trim);
    top(b, p, q, ledgeEdge[i], ledgeEdge[i + 1], 1.063, ledge);
    quad(b, ledgeEdge[i], ledgeEdge[i + 1], 1.005, 1.064, ledge);
    const l = hoodEdge[i],
      r = hoodEdge[i + 1];
    top(b, p, q, l, r, 2.637, hood);
    quad(b, l, r, 2.637, h, hood);
    if (i >= 5 && i < 9) {
      const a = (i - 5) / 4,
        c = a + 0.25;
      quad(b, [l[0], l[1] + 0.009], [r[0], r[1] + 0.009], 2.648, 2.862, sign, [
        [a, 0],
        [c, 0],
        [c, 1],
        [a, 1],
      ]);
    }
  }
  // The wall behind the desk carries a whiteboard and a roll-up screen.
  board(b, 59.395, 182.223, 2.887);
  b.box(59.39, 2.449, 182.39, 3.02, 0.114, 0.135, black);
  b.box(59.39, 2.389, 182.429, 2.941, 0.031, 0.059, 0xecdfc8);
  const clock = canvas(112, 112, (g) => {
    g.fillStyle = "#ecebdc";
    g.fillRect(0, 0, 112, 112);
    g.translate(56, 56);
    g.fillStyle = "#2d2428";
    for (let j = 0; j < 12; j++) {
      g.fillRect(-1, -50, 2, 8);
      g.rotate(PI / 6);
    }
    g.rotate(0.875);
    g.fillRect(-2, -36, 4, 38);
    g.rotate(-1.76);
    g.fillRect(-2, -28, 4, 30);
  });
  b.pole(59.364, 2.174, 182.339, 0.306, 0.088, ink, 0, PI / 2);
  b.pole(
    59.364,
    2.174,
    182.389,
    0.267,
    0.027,
    0xffffff,
    0,
    PI / 2,
    0,
    new T.MeshBasicMaterial({ map: clock }),
  );
  for (const [x, z] of [
    [56.823, 185.941],
    [57.941, 186.369],
    [59.367, 186.767],
    [60.699, 186.525],
    [61.347, 185.326],
  ]) {
    b.pole(x, 2.627, z, 0.165, 0.032, black);
    b.pole(x, 2.609, z, 0.128, 0.01, 0xfffaeb, 0, 0, 0, t.lit);
  }

  let offset = 0;
  for (let i = 1; i < shelves.length; i++) {
    const p = shelves[i - 1],
      q = shelves[i];
    const u = front[i],
      v = front[i + 1];
    const end = offset + Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.751;
    b.walls.add(p, q, 0.039, false);
    top(b, p, q, u, v, 0.832, cap);
    quad(b, p, q, 0.001, 0.11, ledge);
    quad(b, p, q, 0.11, 0.795, casework);
    for (const [y, m] of [
      [0.106, 0.25],
      [0.455, 0.501],
    ]) {
      quad(
        b,
        [p[0] + 0.005, p[1] + 0.009],
        [q[0] + 0.005, q[1] + 0.009],
        y,
        y + 0.311,
        catalogue(),
        [
          [offset, m],
          [end, m],
          [end, m + 0.246],
          [offset, m + 0.246],
        ],
      );
    }
    quad(b, p, q, 0.795, 0.833, cap);
    offset = end;
  }
  quad(b, shelves[0], front[1], 0.007, 0.831, casework);
  // Terminate the end panel against the wall and its wider base.
  const [x, z] = front.at(-1)!;
  quad(b, [x + 0.0865, z], shelves.at(-1)!, 0.007, 0.142, casework);
  quad(b, [x + 0.073, z], shelves.at(-1)!, 0.142, 0.831, casework);
  b.pole(56.911, 0.356, 186.571, 0.376, 0.691, 0x403733);
  b.pole(56.911, 0.743, 186.571, 0.389, 0.101, 0x504641);
  b.pole(56.911, 0.791, 186.571, 0.288, 0.014, 0x292322);
  // Three seats at a bowed computer counter. This side of the hall changes
  // between floors 6 and 7.
  const stand = [
    [61.97, 186.547],
    [62.278, 186.248],
    [62.759, 185.946],
    [63.351, 185.743],
    [64.024, 185.656],
    [64.853, 185.694],
  ];
  const back = [
    [61.979, 187.064],
    [62.562, 187.008],
    [63.174, 186.662],
    [63.73, 186.361],
    [64.278, 186.269],
    [64.682, 186.176],
  ];
  for (let i = 1; i < stand.length; i++) {
    const p = stand[i - 1],
      q = stand[i],
      l = back[i - 1],
      r = back[i];
    top(b, p, q, l, r, 0.79, cap);
    quad(b, p, q, 0.734, 0.79, cap);
    quad(b, l, r, 0.734, 0.79, cap);
    if (i % 2) b.box(p[0], 0.377, p[1] + 0.212, 0.087, 0.731, 0.332, black);
    b.walls.add(p, q, 0.388, false);
  }
  for (const [x, z, a] of [
    [62.361, 185.749, -0.66],
    [63.426, 185.199, -0.278],
    [64.467, 185.104, 0],
  ])
    studyChair(b, x, z, a, 0x485556);
}
function board(b: Build, x: number, z: number, w: number) {
  b.box(x, 1.514, z + 0.105, w, 0.958, 0.048, 0xa4a19c);
  b.box(x, 1.527, z + 0.133, w - 0.048, 0.907, 0.018, 0xf1f0ed);
  b.box(x, 1.067, z + 0.16, w - 0.046, 0.024, 0.111, 0x666664);
}

function bay(b: Build, d: typeof reflectionDoor, h: number) {
  const post = d.width / 2;
  const nx = Math.sin(d.angle),
    nz = Math.cos(d.angle);
  const dark = 0x443f3b;
  b.box(d.x, (h + 2.18) / 2, d.z, d.width, h - 2.18, 0.146, 0xedece3, d.angle);
  b.box(d.x, 2.431, d.z, 0.35, 0.262, 0.176, dark, d.angle);
  b.sign(
    d.x + nx * 0.095,
    2.431,
    d.z + nz * 0.095,
    0.342,
    0.254,
    d.angle,
    d.name,
    "#55436b",
  );
  return [d.x - post, d.x + post];
}

// The straight glazed partition to 1016 changes module at the turn.
// Fixed posts and the door use the same opening on the west return.
function screen(
  b: Build,
  axis: boolean,
  fixed: number,
  posts: number[],
  h: number,
) {
  const at = (u: number) => (axis ? [fixed, u] : [u, fixed]);
  const a = axis ? -PI / 2 : 0;
  const l = posts[0],
    r = posts.at(-1)!;
  const [x, z] = at((l + r) / 2);
  const ledge = 0.828,
    head = 2.317;
  const depth = 0.111;
  b.walls.add(at(l), at(r), depth / 2);
  b.box(x as number, ledge / 2, z as number, r - l, ledge, depth, 0xd9d9cc, a);
  b.box(
    x as number,
    (h + head) / 2,
    z as number,
    r - l,
    h - head,
    depth,
    0xebe9df,
    a,
  );
  b.box(x as number, 0.067, z as number, r - l, 0.134, 0.13, 0x62534b, a);
  for (const y of [ledge, head])
    b.box(x as number, y, z as number, r - l, 0.054, 0.128, 0x554c46, a);
  pane(
    b,
    x as number,
    (ledge + head) / 2,
    z as number,
    r - l,
    head - ledge,
    t.insideGlass,
    0xffffff,
    a,
  );
  for (const u of posts) {
    const [X, Z] = at(u);
    b.box(
      X as number,
      (ledge + head) / 2,
      Z as number,
      0.042,
      head - ledge,
      0.086,
      0x554c46,
      a,
    );
  }
}

function groupDesk(b: Build, n: number) {
  for (const { n: storey, x, z, width, chairs } of roomTables) {
    if (storey !== n) continue;
    b.box(x, 0.746, z, width, 0.041, 0.714, 0xecd6ae);
    b.box(x, 0.71, z, width - 0.009, 0.031, 0.708, 0x514338);
    for (const s of [-1, 1]) {
      const leg = x + s * (width / 2 - 0.162);
      b.box(leg, 0.036, z, 0.059, 0.052, 0.606, 0x4a4140);
      b.box(leg, 0.362, z, 0.079, 0.658, 0.091, 0x76695c);
      b.box(leg, 0.684, z, 0.125, 0.039, 0.514, 0x4a4140);
    }
    b.contact(x, z, width + 0.841, 1.831, 0.017);
    b.walls.add(
      [x - width / 2 + 0.201, z],
      [x + width / 2 - 0.201, z],
      0.351,
      false,
    );
    seating(b, chairs);
  }
}

export function upperStudies(b: Build, n: number, h: number) {
  groupDesk(b, n);
  if (n === 6) {
    devitt(b, h);
    return;
  }
  const wall = (x: number, z: number, u: number, v: number) =>
    partition(b, [x, z], [u, v], h);
  const [a, c] = towerStudyDoors.filter((d) => d.storey === n);
  const [, right] = bay(b, a, h);
  wall(56.902, 182.15, 56.902, 184.106);
  wall(61.107, 182.15, 61.107, 184.106);
  if (n === 10) {
    const half = (a.width * Math.SQRT1_2) / 2;
    wall(56.902, 184.106, a.x - half, a.z - half);
    wall(a.x + half, a.z + half, 57.891, 185.211);
    b.box(58.07, h / 2, 185.504, 0.708, h, 0.707, 0xada79d);
    b.walls.rect(58.07, 185.504, 0.708, 0.707);
    screen(b, false, 185.211, [58.407, 59.082, 60.135], h);
    wall(60.135, 185.211, 61.107, 185.211);
    wall(61.107, 184.106, 61.107, 185.211);
    wall(61.107, 184.106, 65.217, 184.106);
    wall(65.217, 184.106, 65.217, 185.864);
    wall(65.217, 185.211, 66.555, 185.211);
    screen(b, true, 65.217, [185.864, 187.035], h);
    bay(b, c, h);
    screen(
      b,
      true,
      c.x as number,
      [185.211, (c.z as number) - (c.width as number) / 2],
      h,
    );
    wall(
      c.x as number,
      (c.z as number) + (c.width as number) / 2,
      c.x as number,
      187.035,
    );
    screen(
      b,
      false,
      187.035,
      [60.135, 61.012, 61.992, 62.688, 64.01, 65.217],
      h,
    );
    board(b, 63.219, 184.106, 2.354);
    taskLight(b, 63.481, h - 0.081, 185.625, 1.699);
    taskLight(b, 59.586, h - 0.081, 183.644, 1.699);
  } else {
    wall(right, a.z as number, 66.555, a.z);
    taskLight(b, 59.623, h - 0.081, 183.129, 1.699);
  }
  board(b, 59.59, 182.15, 2.187);
}
