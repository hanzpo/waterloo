import type { World } from "./world.ts";
import * as T from "three";
import { Build, textures as t, canvas } from "./build.ts";
import {
  addRoom,
  ceiling,
  strip,
  diffuser,
  wallClock,
  projector,
  display,
  lectern,
} from "./engineering-furniture.ts";
import { swivel } from "./engineering-study.ts";
import { maple } from "./engineering-ground.ts";
import {
  faculty,
  windowStudy,
  hallSections,
  roundtables,
  spares,
} from "./engineering-faculty-floor.ts";

const pi = Math.PI,
  turn = pi / 2;
const silver = 0xaaa9a4,
  gunmetal = 0x585859,
  rim = 0x242527;
const casters = new T.CylinderGeometry(0.034, 0.034, 0.031, 6);
// An inset grey edge on the movable tops. Each foot terminates in
// a small black roller, with a deeper silver rail on the outer side.
function desk(
  b: Build,
  {
    x,
    z,
    chairs,
  }: { x: number; z: number; chairs: { x: number; z: number; yaw: number }[] },
) {
  b.box(x, 0.742, z, 0.507, 0.036, 1.367, 0xd8d5cb);
  b.box(x, 0.718, z, 0.503, 0.014, 1.362, 0xaca797);
  b.box(x, 0.676, z, 0.056, 0.075, 1.226, silver, 0, 0, 0, t.painted);
  for (const s of [-1, 1]) {
    const q = z + s * 0.598;
    for (const k of [-1, 1]) {
      const a = x + k * 0.171;
      b.shape(casters, a, 0.043, q, 1, 1, 1, rim, 0, turn);
      b.box(a, 0.38, q, 0.047, 0.665, 0.043, silver, 0, 0, 0, t.zinc);
    }
    b.box(x, 0.119, q, 0.302, 0.05, 0.039, silver);
    b.box(x, 0.67, q, 0.391, 0.071, 0.051, 0xa6a4a0);
  }
  b.contact(x, z, 0.97, 1.797, 0.012);
  for (const c of chairs) swivel(b, c.x, 0.009, c.z, c.yaw);
}

// Cross sections of the channelled vinyl back and rounded seat cushion.
// The outer ribs curl round the occupant. The reverse has no seams.
function upholstery() {
  const pos: number[] = [],
    indices: number[] = [];
  function section(pan: boolean, profiles: number[][]) {
    const start = pos.length / 3;
    for (const [i, [y, z, w, curl, depth]] of profiles.entries()) {
      const row = start + i * 8;
      for (const k of [-1, -0.88, 0, 0.88, 1]) {
        const edge = Math.abs(k);
        const face = z + k * k * curl - (edge === 1 ? 0.017 : 0);
        if (pan) pos.push(w * k, face, y);
        else pos.push(w * k, y, face);
      }
      for (const k of [1, 0, -1]) {
        const back = depth + k * k * curl * 0.71;
        if (pan) pos.push(w * k, back, y);
        else pos.push(w * k, y, back);
      }
      if (i)
        for (let j = 0; j < 8; j++) {
          const m = row + j,
            n = row + ((j + 1) % 8);
          indices.push(m - 8, n - 8, n, m - 8, n, m);
        }
    }
    const end = start + (profiles.length - 1) * 8;
    for (const [a, b, c] of [
      [0, 1, 7],
      [1, 2, 6],
      [1, 6, 7],
      [2, 3, 6],
      [3, 5, 6],
      [3, 4, 5],
    ]) {
      indices.push(start + a, start + c, start + b);
      indices.push(end + a, end + b, end + c);
    }
  }
  section(false, [
    [0.401, -0.19, 0.211, 0.046, -0.265],
    [0.511, -0.162, 0.231, 0.048, -0.251],
    [0.611, -0.164, 0.239, 0.042, -0.257],
    [0.617, -0.175, 0.239, 0.041, -0.258],
    [0.626, -0.168, 0.239, 0.04, -0.26],
    [0.725, -0.193, 0.243, 0.044, -0.286],
    [0.732, -0.203, 0.243, 0.043, -0.286],
    [0.741, -0.196, 0.243, 0.042, -0.287],
    [0.842, -0.222, 0.247, 0.043, -0.307],
    [0.849, -0.234, 0.247, 0.043, -0.309],
    [0.858, -0.226, 0.247, 0.044, -0.31],
    [0.966, -0.259, 0.249, 0.045, -0.333],
    [0.993, -0.286, 0.233, 0.045, -0.319],
  ]);
  section(true, [
    [0.247, 0.426, 0.194, 0.011, 0.399],
    [0.219, 0.461, 0.23, 0.004, 0.379],
    [0.171, 0.47, 0.241, -0.001, 0.368],
    [-0.088, 0.47, 0.238, 0, 0.369],
    [-0.168, 0.464, 0.228, 0, 0.381],
    [-0.201, 0.41, 0.202, 0.004, 0.384],
  ]);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const pads = upholstery();
function executive(
  b: Build,
  { x, z, yaw }: { x: number; z: number; yaw: number },
) {
  const s = Math.sin(yaw),
    c = Math.cos(yaw);
  function piece(
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    col: number,
    m = t.zinc,
    tilt = 0,
  ) {
    b.box(
      x + u * c + v * s,
      y,
      z + v * c - u * s,
      w,
      h,
      d,
      col,
      yaw,
      tilt,
      0,
      m,
    );
  }
  b.shape(pads, x, 0, z, 1, 1, 1, 0x42476d, yaw);
  piece(0, 0.356, -0.033, 0.283, 0.077, 0.31, gunmetal);
  piece(0, 0.216, 0, 0.078, 0.246, 0.083, 0x908f94);
  for (const side of [-1, 1]) {
    const u = side * 0.259;
    piece(u, 0.531, 0.105, 0.025, 0.247, 0.028, silver, t.zinc, -0.285);
    piece(u, 0.417, -0.016, 0.027, 0.033, 0.313, silver);
    piece(u, 0.625, -0.033, 0.026, 0.033, 0.303, silver);
    piece(u, 0.649, -0.029, 0.054, 0.038, 0.286, 0x29292f, t.painted);
  }
  for (let i = 0; i < 5; i++) {
    const a = yaw + i * 0.4 * pi;
    b.box(
      x + 0.147 * Math.sin(a),
      0.108,
      z + 0.147 * Math.cos(a),
      0.043,
      0.033,
      0.294,
      silver,
      a,
      0.153,
      0,
      t.zinc,
    );
    b.shape(
      casters,
      x + 0.27 * Math.sin(a),
      0.049,
      z + 0.27 * Math.cos(a),
      1.2,
      1.287,
      1.2,
      rim,
      a,
      0,
      turn,
    );
  }
  b.contact(x, z, 0.847, 0.859, 0.013);
}
function table(
  b: Build,
  {
    id,
    x,
    z,
    len,
    width,
    turned,
    chairs,
  }: {
    id: number;
    x: number;
    z: number;
    len: number;
    width: number;
    turned: boolean;
    chairs: { x: number; z: number; yaw: number }[];
  },
) {
  const large = id === 7411;
  const at = (u: number, v: number): [number, number] =>
    turned ? [x + v, z + u] : [x + u, z + v];
  const item = (
    u: number,
    v: number,
    y: number,
    w: number,
    d: number,
    h: number,
    color: number,
    material?: T.Material,
  ) => {
    const [a, c] = at(u, v);
    b.box(a, y, c, w, h, d, color, turned ? turn : 0, 0, 0, material);
  };
  const l = len / 2,
    d = width / 2,
    trim = large ? 0.146 : 0.095;
  const side = [
    [l, d - trim - 0.04],
    [l - 0.039, d - trim],
    [l * 0.51, d - trim * 0.23],
    [0, d],
    [-l * 0.51, d - trim * 0.23],
    [-l + 0.039, d - trim],
    [-l, d - trim - 0.04],
  ];
  const profile = side
    .concat(side.map(([u, v]) => [-u, -v]))
    .map(([u, v]) => at(u, v));
  b.floor(profile, 0.709, t.painted, [], true);
  // Use the shape of the top, including the mitres, for the bevel strip.

  const panel = maple().clone();
  panel.color.setHex(large ? 0xb38373 : 0xeeeafa);
  if (turned) profile.reverse();
  // The grain runs lengthwise on the single slab, even on the angled cuts.
  const uv = profile.map(([a, c]) =>
    turned
      ? [(c - z) / len + 0.5, (a - x) / width + 0.5]
      : [(a - x) / len + 0.5, (c - z) / width + 0.5],
  );
  const index: number[] = [];
  for (let i = 1; i + 1 < profile.length; i++) index.push(0, i + 1, i);
  b.face(
    profile.map(([a, c]) => [a, 0.754, c]),
    panel,
    uv,
    index,
  );
  for (const [i, [ax, az]] of profile.entries()) {
    const [bx, bz] = profile[(i + 1) % profile.length];
    const w = Math.hypot(ax - bx, az - bz);
    b.face(
      [
        [ax, 0.709, az],
        [ax, 0.754, az],
        [bx, 0.754, bz],
        [bx, 0.709, bz],
      ],
      panel,
      [
        [0, 0],
        [0, 0.045],
        [w, 0.045],
        [w, 0],
      ],
    );
  }
  for (const s of [-1, 1]) {
    item(s * (l - 0.477), 0, 0.366, 0.157, width * 0.537, 0.688, 0x544c47);
    item(s * (l - 0.477), 0, 0.037, 0.263, width * 0.571, 0.058, gunmetal);
  }
  item(0, 0, 0.546, len - 0.962, 0.167, 0.163, 0x4b403a);
  for (const offset of large
    ? [-2.438, -1.219, 0, 1.219, 2.438]
    : [-0.442, 0.444]) {
    item(offset, 0, 0.759, 0.194, 0.109, 0.011, 0x48423f);
    item(offset, 0.007, 0.7645, 0.17, 0.068, 0.003, gunmetal);
  }
  if (large) {
    for (const u of [-1.268, 1.268])
      item(u, 0, 0.393, 0.123, 1.107, 0.612, 0x5b5149);
    item(-3.308, 0.546, 0.782, 0.184, 0.402, 0.051, rim);
    b.box(x + 0.546, 0.85, z - 3.338, 0.33, 0.19, 0.033, gunmetal, pi, -0.477);
    b.box(
      x + 0.546,
      0.851,
      z - 3.363,
      0.311,
      0.173,
      0.014,
      0x232c33,
      pi,
      -0.477,
    );
    item(-3.413, 0.072, 0.765, 0.101, 0.213, 0.018, rim);
  } else {
    item(0.299, 0.327, 0.766, 0.242, 0.059, 0.022, rim);
  }
  b.contact(
    x,
    z,
    (turned ? width : len) + 0.7,
    (turned ? len : width) + 0.7,
    0.012,
  );
  for (const c of chairs) executive(b, c);
}
function mic(b: Build, x: number, y: number, z: number) {
  b.pole(x, y - 0.014, z, 0.216, 0.026, 0xb9b8b5);
  b.pole(x, y - 0.028, z, 0.183, 0.009, 0x848382);
}
function camera(b: Build, x: number, y: number, z: number, a: number) {
  const s = Math.sin(a),
    c = Math.cos(a);
  b.box(x, y, z, 0.234, 0.042, 0.184, gunmetal, a);
  b.pole(x, y + 0.066, z, 0.15, 0.097, rim);
  b.pole(x, y + 0.145, z, 0.142, 0.134, rim, a, turn);
  b.pole(
    x + s * 0.068,
    y + 0.145,
    z + c * 0.068,
    0.082,
    0.017,
    0x405054,
    a,
    turn,
    0,
    t.painted,
  );
}
function screen(
  b: Build,
  x: number,
  z: number,
  a: number,
  w: number,
  span: number,
  active: boolean,
) {
  function part(
    offset: number,
    y: number,
    width: number,
    h: number,
    d: number,
    color: number,
    m?: T.MeshStandardMaterial,
  ) {
    b.box(
      x + offset * Math.sin(a),
      y,
      z + offset * Math.cos(a),
      width,
      h,
      d,
      color,
      a,
      0,
      0,
      m,
    );
  }
  part(0.046, 1.571, span, 1.36, 0.068, silver);
  part(0.083, 1.568, span - 0.063, 1.287, 0.018, 0xe4e3de, t.painted);
  part(0.126, 0.9, span - 0.022, 0.049, 0.11, 0xafaea8);
  const h = w * 0.5625;
  part(0.201, 3.041, w + 0.187, 0.139, 0.153, 0xadaeab);
  part(0.25, 2.997 - h / 2, w + 0.062, h + 0.016, 0.037, rim);
  part(0.271, 2.988 - h / 2, w, h, 0.012, active ? 0x8da1ce : 0xe5e5e3);
  part(0.263, 2.966 - h, w + 0.097, 0.051, 0.047, gunmetal);
}
function cabinet(
  b: Build,
  x: number,
  z: number,
  a: number,
  span: number,
  sink = false,
) {
  const c = Math.cos(a),
    s = Math.sin(a);
  function piece(
    u: number,
    v: number,
    y: number,
    w: number,
    d: number,
    h: number,
    col: number,
    m?: T.MeshStandardMaterial,
  ) {
    b.box(x + u * c + v * s, y, z + v * c - u * s, w, h, d, col, a, 0, 0, m);
  }
  piece(0, 0, 0.081, span - 0.082, 0.481, 0.141, gunmetal);
  piece(0, -0.016, 0.494, span - 0.043, 0.523, 0.783, 0x896a4a);
  piece(0, 0, 0.905, span, 0.612, 0.054, 0xd2cdc1);
  const n = Math.ceil(span / 0.565);
  for (let i = 0; i < n; i++) {
    const q = span * ((i + 0.5) / n - 0.5);
    piece(q, 0.255, 0.495, span / n - 0.013, 0.036, 0.757, 0xd1a769, maple());
    piece(q, 0.288, 0.799, 0.151, 0.042, 0.018, silver, t.zinc);
  }
  if (sink) {
    piece(0.331, -0.014, 0.936, 0.631, 0.429, 0.016, silver, t.zinc);
    piece(0.331, -0.014, 0.946, 0.553, 0.363, 0.011, gunmetal);
    piece(0.331, -0.24, 1.062, 0.043, 0.046, 0.264, silver, t.zinc);
    piece(0.331, -0.144, 1.197, 0.034, 0.215, 0.033, silver, t.zinc);
    piece(0.331, -0.045, 1.171, 0.031, 0.033, 0.049, silver, t.zinc);
  }
}
function carpet(
  b: Build,
  l: number,
  t0: number,
  r: number,
  d: number,
  h: number,
) {
  b.floor(
    [
      [l, t0],
      [r, t0],
      [r, d],
      [l, d],
    ],
    0.009,
    t.broadloom,
  );
  ceiling(b, l, t0, r, d, h);
}
let portraits: T.MeshStandardMaterial;
// Small monochrome studies on the wall to the left of the screens.
// Share a single strip of subdued tones. They suggest the sitters at
// room distance without assigning identities to indistinct faces.
function portrait(b: Build, x: number, i: number) {
  if (!portraits) {
    const map = canvas(512, 80, (g) => {
      // Study each picture as tones, from the window side towards the door.
      for (const [index, [ground, hair, jacket, highlight, turn]] of (
        [
          ["#514943", "#b2aaa1", "#322f31", "#e6dcd0", -0.096],
          ["#565451", "#62594e", "#3a3836", "#c9c1ac", 0.122],
          ["#534f49", "#b0aba3", "#988d7c", "#e6ded1", 0.083],
          ["#736d65", "#888477", "#4f4a45", "#ded1bc", 0.011],
          ["#595951", "#a8a299", "#322f31", "#b7a997", -0.085],
          ["#a39b90", "#ded6c0", "#6f665c", "#e3d9ca", -0.069],
          ["#635c54", "#585044", "#444039", "#dfd6c9", 0.172],
          ["#7b7468", "#463f39", "#352f29", "#ddd7c9", 0.027],
        ] satisfies [string, string, string, string, number][]
      ).entries()) {
        g.save();
        g.translate(index * 64, 0);
        g.beginPath();
        g.rect(0, 0, 64, 80);
        g.clip();
        const glow = g.createLinearGradient(7, 0, 51, 68);
        glow.addColorStop(0, ground);
        glow.addColorStop(0.63, "#988e7e");
        glow.addColorStop(1, ground);
        g.fillStyle = glow;
        g.fillRect(0, 0, 64, 80);
        g.translate(31, 34);
        g.rotate(turn);
        const brush = (path: string, tint: string | number) => {
          g.fillStyle = tint as string | CanvasGradient | CanvasPattern;
          g.fill(new Path2D(path));
        };
        brush(
          "M-36 57 L-30 30 Q-29 22 -8 15 L9 13 Q35 20 37 33 L38 54Z",
          jacket,
        );
        brush("M-12 15 L8 12 L6 40 L-5 34Z", highlight);
        brush(
          "M-28 48 L-22 30 L-13 18 L0 48 L-8 22 L3 16 L6 42 L11 21 L35 39 L35 52Z",
          "#343132b0",
        );
        brush(
          "M-11 -2 Q-14 -21 1 -22 Q13 -22 14 -9 L10 9 L6 18 L-2 17 L-10 7Z",
          "#806e5d",
        );
        brush(
          "M-13 -2 L-13 -15 Q-7 -27 8 -21 L15 -12 L13 -2 L7 -14 L-7 -12Z",
          hair,
        );
        brush(
          "M-10 -11 L5 -16 L5 -5 L-2 -4 L0 2 L-7 4 L-7 1 L-3 -6 L-11 -4Z M5 -1 L10 -1 L5 5 L1 3Z M-6 8 L5 6 L1 13 L-3 12Z",
          highlight,
        );
        g.restore();
      }
    });
    portraits = new T.MeshStandardMaterial({ map, roughness: 0.53 });
  }
  const u = i / 8,
    v = (i + 1) / 8;
  b.face(
    [
      [x + 0.207, 1.448, 15.295],
      [x - 0.207, 1.448, 15.295],
      [x - 0.207, 1.966, 15.295],
      [x + 0.207, 1.966, 15.295],
    ],
    portraits,
    [
      [u, 0],
      [v, 0],
      [v, 1],
      [u, 1],
    ],
  );
}
function facultyHall(b: Build) {
  const h = 3.168;
  b.floor(
    [
      [14.541, 1.129],
      [29.529, 1.129],
      [29.529, 5.154],
      [28.572, 5.154],
      [28.572, 11.449],
      [29.529, 11.449],
      [29.529, 15.477],
      [18.209, 15.477],
      [18.209, 14.956],
      [14.541, 14.956],
    ],
    0.009,
    t.broadloom,
  );
  ceiling(b, 14.543, 1.111, 29.541, 15.47, h);
  for (const { desks } of hallSections) for (const d of desks) desk(b, d);
  // The operable partition is retracted. Leave its overhead double track
  // visible up to the stowage jamb between the two doors to the lifts.
  for (const z of [8.181, 8.316, 8.451])
    b.box(21.59, h - 0.032, z, 14.059, 0.072, 0.057, gunmetal);
  for (const x of [14.706, 28.452])
    b.box(x, 1.589, 8.316, 0.261, 3.173, 0.439, 0xb0aaa4);
  for (const z of [3.985, 12.128]) {
    screen(b, 14.588, z, turn, 3.794, 5.346, true);
    projector(b, 21.817, h, z, -turn);
  }
  for (const z of [7.222, 9.496]) {
    lectern(b, 15.666, 0.009, z, turn);
    b.box(14.669, 1.336, z, 0.104, 0.221, 0.308, rim);
    b.box(14.721, 1.336, z, 0.016, 0.185, 0.273, 0x384150, 0, 0, 0, t.painted);
  }
  for (const z of [2.293, 5.325, 7.311, 9.286, 11.305, 14.183])
    strip(b, 21.842, h - 0.024, z, 13.274);
  for (const x of [17.536, 21.211, 25.467])
    for (const z of [2.945, 6.484, 10.317, 13.516]) diffuser(b, x, h, z);
  for (const x of [19.284, 23.791]) {
    mic(b, x, h, 4.527);
    mic(b, x, h, 12.764);
  }
  camera(b, 14.899, 2.294, 8.316, turn);
  camera(b, 28.263, 2.324, 8.316, -turn);
  for (const z of [3.215, 13.375]) cabinet(b, 29.183, z, -turn, 3.36, true);
  // Eight framed portraits along the maple wall. Keep the narrow paper
  // mat and the metal name strip, without assigning speculative names.
  b.box(
    22.257,
    1.594,
    15.406,
    3.181,
    7.91,
    0.048,
    0xffffff,
    0,
    0,
    turn,
    maple(),
  );
  for (const [i, x] of [
    19.004, 19.914, 20.824, 21.734, 22.644, 23.554, 24.464, 25.374,
  ].entries()) {
    b.box(x, 1.681, 15.356, 0.58, 0.739, 0.053, 0x46382e);
    b.box(x, 1.681, 15.322, 0.536, 0.694, 0.019, 0xe2ddd1);
    b.box(
      x,
      1.706,
      15.307,
      0.425,
      0.528,
      0.017,
      i % 2 === 0 ? 0x5d5750 : 0x444341,
    );
    portrait(b, x, i);
    b.box(x, 1.384, 15.302, 0.192, 0.043, 0.014, 0xb39658, 0, 0, 0, t.zinc);
  }
  wallClock(b, 18.678, 2.441, 15.367, pi);
  b.box(16.973, 2.438, 14.875, 0.393, 0.176, 0.127, 0x44704e);
}
function deansBoardroom(b: Build) {
  const h = 3.016;
  b.floor(
    [
      [50.662, 0.016],
      [56.742, 0.016],
      [56.742, 2.137],
      [57.741, 2.137],
      [57.741, 9.173],
      [56.742, 9.173],
      [56.742, 11.283],
      [50.662, 11.283],
    ],
    0.009,
    t.broadloom,
  );
  ceiling(b, 50.669, 0.004, 57.733, 11.319, h);
  // The narrow aprons on the tapered table leave two passing lanes for
  // the entry to each return and three seats facing each end display.
  b.box(
    50.734,
    1.514,
    6.038,
    10.566,
    3.018,
    0.083,
    0xffffff,
    turn,
    0,
    0,
    maple(),
  );
  wallClock(b, 50.784, 1.988, 5.874, turn);
  cabinet(b, 57.391, 4.062, -turn, 3.655);
  cabinet(b, 51.031, 10.401, turn, 1.623);
  screen(b, 53.822, 11.278, pi, 3.14, 5.029, false);
  display(b, 53.972, 1.912, 0.109, 0, 2.021);
  camera(b, 53.972, 1.111, 0.184, 0);
  projector(b, 53.822, h, 7.974, 0);
  for (const z of [1.68, 3.986, 6.292, 8.598]) {
    strip(b, 53.89, h - 0.027, z, 4.745);
    diffuser(b, 52.387, h, z + 0.655);
    mic(b, 55.214, h, z + 0.655);
  }
}
function meetingRoom(b: Build) {
  const h = 3.014;
  carpet(b, -5.916, 4.56, 0.358, 10.913, h);
  cabinet(b, -2.539, 4.917, 0, 3.465);
  display(b, 0.254, 1.807, 7.841, -turn, 1.966);
  camera(b, 0.23, 1.057, 7.841, -turn);
  for (const z of [5.739, 7.536, 9.335]) {
    strip(b, -2.743, h - 0.024, z, 5.607);
    diffuser(b, -3.771, h, z + 0.558);
    mic(b, -1.68, h, z + 0.558);
  }
  for (const c of spares) executive(b, c);
}
function smallRoom(b: Build) {
  const h = 2.882;
  carpet(b, 68.388, 4.991, 71.604, 10.512, h);
  display(b, 68.49, 1.759, 7.934, turn, 1.51);
  wallClock(b, 69.984, 1.859, 10.461, pi);
  for (const z of [6.407, 8.861]) strip(b, 69.989, h - 0.028, z, 1.87);
  diffuser(b, 69.974, h, 7.604);
}
function lobby(b: Build) {
  for (const { x, z, chairs } of windowStudy) {
    b.box(x, 0.224, -6.951, 1.921, 0.425, 0.646, gunmetal);
    b.box(x, 0.466, -6.951, 1.968, 0.078, 0.681, 0xffffff, 0, 0, 0, maple());
    b.box(x, 0.741, z, 1.713, 0.042, 0.687, 0xddd8d1);
    for (const s of [-1, 1]) {
      b.box(x + s * 0.723, 0.369, z, 0.059, 0.706, 0.49, silver);
    }
    for (const c of chairs) swivel(b, c.x, 0.009, c.z, c.yaw);
  }
}
export function engineeringFaculty(world: World | Build) {
  const list: [number, (b: Build) => void, number, number, number][] = [
    [7303, facultyHall, 21.98, 8.148, 30],
    [7301, lobby, 33.21, -5.16, 39],
    [7411, deansBoardroom, 53.937, 5.613, 23],
    [7331, meetingRoom, -2.68, 7.713, 19],
    [7431, smallRoom, 69.99, 7.724, 20],
  ];
  for (const [id, fit, x, z, range] of list) {
    const b = new Build(Infinity);
    fit(b);
    const suite = roundtables.find((c) => c.id === id);
    if (suite) table(b, suite);
    addRoom(world, b, faculty, "E7 " + id, x, z, range);
  }
}
