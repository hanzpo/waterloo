import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import type { MeshStandardMaterial } from "three";
import { canvas, PI, textures as t } from "./build.ts";
import { northGrade } from "./north-grade.ts";
import { healthGrade } from "./health-grade.ts";

const ground = (x: number, z: number) =>
  northGrade(x, z) ?? healthGrade(x, z) ?? 0;
const black = 0x15191c,
  steel = 0x959e9f;
const uv = [
  [0, 0],
  [0, 1],
  [1, 1],
  [1, 0],
];
// Horizontal rings, starting with the bottom. The open foot sits
// below the terrain. The cap is wound upwards.
export function turn(
  b: Build,
  m: MeshStandardMaterial,
  x: number,
  y: number,
  z: number,
  rings: number[][],
  n = 8,
) {
  let last!: number[][];
  for (const [h, r] of rings) {
    const row = Array.from({ length: n }, (_, i) => {
      const a = ((i + 0.5) * 2 * PI) / n;
      return [x + r * Math.cos(a), y + h, z + r * Math.sin(a)];
    });
    if (last)
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        b.face([last[i], row[i], row[j], last[j]], m, uv);
      }
    last = row;
  }
  const tri: number[] = [];
  for (let i = 2; i < n; i++) tri.push(0, i, i - 1);
  b.face(
    last,
    m,
    last.map(([a, , c]) => [a, c]),
    tri,
  );
}
export function frame(x: number, z: number, a: number) {
  const c = Math.cos(a),
    s = Math.sin(a);
  return (r: number, v = 0): [number, number] => [
    x + c * r + s * v,
    z - s * r + c * v,
  ];
}
export const post = (
  b: Build,
  x: number,
  z: number,
  r: number,
  h = 4.3,
  y = ground(x, z),
) => {
  b.walls.between(y - 0.32, y + h).add([x, z], [x, z], r, false);
};
export function board(
  b: Build,
  x: number,
  z: number,
  a: number,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  res = 256,
) {
  const y = ground(x, z),
    at = frame(x, z, a);
  for (const s of [-1, 1]) {
    const [u, v] = at(s * (w / 2 - 0.041));
    b.box(u, y + 0.378, v, 0.072, 1.184, 0.072, black, a);
  }
  b.box(x, y + 1.458, z, w, h, 0.077, black, a);
  const [u, v] = at(0, 0.046);
  b.panel(u, y + 1.458, v, w - 0.034, h - 0.024, a, draw, res);
  b.walls
    .between(y - 0.23, y + 1.98)
    .add(at(0.069 - w * 0.5), at(w * 0.5 - 0.069), 0.067, false);
}
export function badge(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color = "#128353",
) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, 2 * PI);
  g.fill();
  g.fillStyle = "#fbfaf0";
  g.font = "bold " + r * 1.274 + "px Arial";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("P", x, y + r * 0.058);
}
function campusSigns(b: Build) {
  // Unlike the short R frame across the street the M identifier is
  // a freestanding dark slab with a tapered band of yellow dots.
  const x = -96.073,
    z = -365.531,
    a = 2.164,
    at = frame(x, z, a),
    y = ground(x, z);
  b.box(x, y + 1.465, z, 1.077, 3.283, 0.141, black, a);
  b.walls.between(y - 0.25, y + 3.111).add(at(-0.48), at(0.48), 0.086);
  const [u, v] = at(0, 0.079);
  b.panel(
    u,
    y + 1.566,
    v,
    1.049,
    3.024,
    a,
    (g, w, h) => {
      g.fillStyle = "#121519";
      g.fillRect(0, 0, w, h);
      badge(g, w * 0.5, h * 0.116, w * 0.235);
      g.font = "bold 30px Arial";
      g.fillStyle = "#f2bd41";
      g.fillText("M - Lot", w * 0.5, h * 0.246, w * 0.78);
      g.fillStyle = "#f4f1e9";
      g.fillRect(w * 0.091, h * 0.284, w * 0.818, 1.6);
      g.font = "22px Arial";
      g.fillText("Visitor", w * 0.5, h * 0.326);
      g.fillText("Parking", w * 0.5, h * 0.376);
      g.fillStyle = "#fac83f";
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 24; j++) {
          const px = 6.9 + j * 6.05 + (i % 2) * 2.76,
            py = h * 0.935 - i * 6;
          if (py / h < 0.798 - (0.117 * px) / w) continue;
          g.beginPath();
          g.arc(px, py, 2.91, 0, 2 * PI);
          g.fill();
        }
    },
    156,
  );
  board(
    b,
    -91.946,
    -388.381,
    1.426,
    2.262,
    0.973,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      g.fillStyle = "#121519";
      g.fillRect(0, 0, w, h);
      badge(g, 39, 37, 23, "#626764");
      g.textAlign = "left";
      g.fillStyle = "#edbb42";
      g.font = "bold 20px Arial";
      g.fillText("R-Lot", 78, 22);
      g.fillStyle = "#f8f6ed";
      g.font = "bold 14.6px Arial";
      g.fillText("Faculty/Staff Permit", 78, 46);
      g.fillText("Parking", 78, 62);
      g.font = "11.8px Arial";
      g.fillText("Visitor Parking", 78, 82);
      g.fillText("after 4:30pm only", 78, 95);
      badge(g, 168, 80, 8.4);
    },
  );
  board(
    b,
    -56.541,
    -366.416,
    -1.735,
    2.336,
    0.964,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      g.fillStyle = "#121619";
      g.fillRect(0, 0, w, h);
      badge(g, 169, 31, 8);
      badge(g, 169, 91, 8);
      g.textAlign = "left";
      g.font = "bold 14px Arial";
      g.fillText("Ring Rd. - East", 47, 15);
      g.fillText("Visitor Parking", 47, 32);
      g.fillText("N", 183, 32);
      g.fillText("Columbia St. W.", 47, 55);
      g.fillText("North Campus", 47, 73);
      g.fillText("Visitor Parking", 47, 91);
      g.fillText("X", 183, 91);
      g.fillStyle = "#ffc844";
      for (const corners of [
        [
          [16, 21],
          [25, 7],
          [34, 21],
        ],
        [
          [30, 49],
          [16, 58],
          [30, 67],
        ],
      ]) {
        g.beginPath();
        for (const p of corners) g.lineTo(...(p as [number, number]));
        g.closePath();
        g.fill();
      }
    },
  );
}

// The M exit has one regulatory sign on a narrow concrete return.
// The galvanized back masks the print from the opposite direction.
export function northStop(
  b: Build,
  x: number,
  z: number,
  a: number,
  grade = ground(x, z),
) {
  const at = frame(x, z, a);
  b.box(x, grade + 1.176, z, 0.058, 2.359, 0.052, steel, a);
  const ring = Array.from({ length: 8 }, (_, i) => {
    const r = ((i + 0.5) * PI) / 4,
      [u, v] = at(0.367 * Math.cos(r), 0.031);
    return [u, grade + 2.114 + 0.367 * Math.sin(r), v];
  });
  b.face(
    ring,
    t.zinc,
    ring.map(([u, h]) => [u, h]),
    [0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 5, 4, 0, 6, 5, 0, 7, 6],
  );
  const [u, v] = at(0, 0.039);
  b.panel(
    u,
    grade + 2.114,
    v,
    0.703,
    0.703,
    a,
    (g, w, h) => {
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = ((i + 0.5) * PI) / 4;
        g.lineTo(
          w * (0.5 + 0.52 * Math.cos(r)),
          h * (0.5 + 0.52 * Math.sin(r)),
        );
      }
      g.closePath();
      g.fillStyle = "#b82b2b";
      g.fill();
      g.strokeStyle = "#fcf8ee";
      g.lineWidth = 4;
      g.stroke();
      g.fillStyle = "#fffcf6";
      g.font = "bold 38px Arial";
      g.textAlign = "center";
      g.fillText("STOP", w / 2, h * 0.602, w * 0.844);
    },
    128,
  );
  post(b, x, z, 0.042, 2.479);
}

// A stone strip protects the R lot reader. These split blocks have
// independently cut ends and chipped crowns, with a low skirt in the
// concrete. Keep the gaps between the five pairs.
function stone(
  b: Build,
  x: number,
  z: number,
  a: number,
  w: number,
  d: number,
  h: number,
  flip: number,
) {
  const at = frame(x, z, a),
    material = t.pebbled;
  const outline = flip
    ? [
        [-0.48, -0.22, 0.64],
        [-0.25, -0.5, 0.76],
        [0.39, -0.46, 0.8],
        [0.49, -0.29, 0.84],
        [0.432, 0.43, 0.68],
        [0.173, 0.5, 0.82],
        [-0.394, 0.457, 0.72],
        [-0.5, 0.131, 0.58],
      ]
    : [
        [-0.5, -0.285, 0.53],
        [-0.247, -0.423, 0.8],
        [0.214, -0.489, 0.69],
        [0.498, -0.194, 0.72],
        [0.49, 0.232, 0.63],
        [0.346, 0.481, 0.7],
        [-0.183, 0.409, 0.83],
        [-0.466, 0.264, 0.77],
      ];
  const ring = (scale: number, dy: (k: number) => number) =>
    outline.map(([u, v, k]) => {
      const [X, Z] = at(w * u * scale, d * v * scale);
      return [X, ground(x, z) + dy(k), Z];
    });
  const levels = [
    ring(0.894, () => -0.028),
    ring(1, (k) => k * h),
    ring(0.817, (k) => (0.737 + k * 0.354) * h),
  ];
  for (let i = 0; i < 8; i++)
    for (let q = 1; q <= 2; q++) {
      const j = (i + 1) % 8,
        lo = levels[q - 1],
        hi = levels[q];
      const points = [lo[i], hi[i], hi[j], lo[j]];
      b.face(
        points,
        material,
        points.map(([u, y, v]) => [u + v * 0.71, y]),
      );
    }
  b.face(
    levels[2],
    material,
    levels[2].map(([u, , v]) => [u, v]),
    [0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 5, 4, 0, 6, 5, 0, 7, 6],
  );
  const r = 0.395 * d,
    y = ground(x, z);
  b.walls
    .between(y - 0.11, y + h)
    .add(at(-w * 0.45 + r), at(w * 0.45 - r), r, false);
}
function gateHouse(
  b: Build,
  paint: {
    red: MeshStandardMaterial;
    gold: MeshStandardMaterial;
    iron: MeshStandardMaterial;
  },
) {
  for (const spec of [
    [-96.913, -386.441, 0.041, 1.81, 0.724, 0.412, 1],
    [-94.726, -387.09, 0.833, 1.575, 0.85, 0.428, 0],
    [-94.389, -389.672, 1.494, 1.562, 0.802, 0.398, 1],
    [-94.363, -392.331, 1.612, 1.422, 0.816, 0.481, 0],
    [-94.424, -394.903, 1.686, 1.673, 0.773, 0.369, 1],
    [-94.306, -397.502, 1.273, 1.462, 0.897, 0.399, 0],
    [-75.416, -386.611, -0.071, 1.844, 0.83, 0.426, 0],
    [-77.506, -387.367, -1.01, 1.779, 0.825, 0.419, 1],
    [-77.912, -389.749, 1.75, 1.318, 0.858, 0.481, 0],
    [-77.984, -392.132, 1.284, 1.74, 0.763, 0.364, 1],
    [-77.925, -394.573, 1.677, 1.353, 0.957, 0.466, 1],
    [-77.849, -397.14, -1.445, 1.62, 0.867, 0.371, 0],
  ])
    stone(
      b,
      ...(spec as [number, number, number, number, number, number, number]),
    );

  // No ticket simulation. The two striped arms stand in the raised
  // position, on opposite corners of the island, clear of both cars.
  const x = -85.853;
  for (const [z, k] of [
    [-398.478, -1],
    [-401.256, 1],
  ]) {
    const y = ground(x, z);
    b.box(x, y + 0.616, z, 0.429, 1.06, 0.479, 0xaaa99f);
    b.box(x, y + 1.155, z, 0.458, 0.035, 0.497, 0x363c40);
    b.box(
      x + k * 0.207,
      y + 0.782,
      z - k * 0.166,
      0.146,
      0.417,
      0.153,
      0x323839,
    );
    const base = x + k * 0.289;
    b.box(
      base + k * 0.12,
      y + 2.712,
      z,
      0.097,
      3.41,
      0.076,
      0xe3e4da,
      0,
      0,
      -k * 0.07,
    );
    for (const offset of [0.46, 1.12, 1.85, 2.52, 3.12])
      b.box(
        base + k * 0.07 * offset,
        y + 1.003 + offset,
        z,
        0.101,
        0.159,
        0.079,
        0xad2c22,
        0,
        0,
        -k * 0.07,
      );
  }
  b.walls.between(0.203, 4.885).add([x, -401.994], [x, -397.762], 0.433);
  for (const z of [-397.905, -401.813])
    for (const side of [-1, 1]) {
      const u = x + side * 0.246;
      turn(
        b,
        paint.gold,
        u,
        ground(u, z),
        z,
        [
          [0.085, 0.06],
          [1.23, 0.055],
          [1.278, 0.039],
        ],
        6,
      );
    }
  const z = -398.066,
    y = ground(x, z);
  b.box(x, y + 1.14, z, 0.047, 2.035, 0.053, 0x4c5355);
  b.box(x, y + 1.716, z, 0.446, 0.676, 0.067, 0x6d7477);
  b.panel(
    x,
    y + 1.716,
    z + 0.041,
    0.436,
    0.66,
    0,
    (g, w, h) => {
      g.fillStyle = "#ecebe4";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#283032";
      g.fillRect(5, 6, w - 10, 35);
      g.fillRect(0, h - 28, w, 28);
      g.fillStyle = "white";
      g.font = "bold 20px Arial";
      g.fillText("R - Lot", 12, 31, w - 20);
      g.fillStyle = "#22282a";
      g.font = "bold 13px Arial";
      g.fillText("Permit Parking", 7, 64, w - 14);
      g.fillText("Visitors after", 7, 87, w - 14);
      g.fillText("4:30 pm", 7, 105, w - 14);
      g.font = "bold 18px Arial";
      g.fillStyle = "#a3d483";
      g.fillText("OPEN", 17, h - 8);
    },
    92,
  );
  const [cx, cz] = [-92.418, -399.946];
  b.box(cx, ground(cx, cz) + 0.794, cz, 0.572, 1.489, 0.766, 0xc2c2b8);
  b.box(cx, ground(cx, cz) + 1.548, cz, 0.625, 0.055, 0.824, 0x9a9f9a);
  post(b, cx, cz, 0.422, 1.6);
}

function sideGates(b: Build) {
  for (const [x, z, d] of [
    [-90.487, -359.28, -1],
    [-80.763, -359.503, 1],
  ]) {
    const y = ground(x, z);
    b.pole(x, y + 0.572, z, 0.159, 1.17, steel);
    for (const h of [0.361, 0.902])
      b.box(x, y + h, z, 0.162, 0.057, 0.16, 0xce9441);
    const end = x + 0.474 * d,
      back = z + 3.713;
    for (const h of [0.569, 1.022])
      b.line([x, z], [end, back], y + h, 0.048, 0.044, 0x939da3);
    for (let i = 0; i < 4; i++) {
      const h = i % 2 === 0 ? 1 : -1;
      b.box(
        x + 0.1185 * d * (i + 0.5),
        y + 0.784,
        z + 0.92825 * (i + 0.5),
        0.042,
        0.043,
        0.979,
        0x889598,
        d * 0.127,
        h * 0.448,
      );
    }
    b.box(end, y + 0.79, back, 0.065, 0.556, 0.082, 0xc74735);
    b.walls
      .between(y - 0.129, y + 1.164)
      .add([x, z], [end, back], 0.084, false);
  }
}
// The slim arched brackets on Ring Road are braced back to a tapered
// concrete pole. The plain parking standards farther in have twin heads.
export function ringLamp(
  b: Build,
  x: number,
  z: number,
  a: number,
  y = ground(x, z),
) {
  const at = frame(x, z, a),
    metal = 0x666962;
  turn(b, t.pebbled, x, y, z, [
    [-0.14, 0.187],
    [7.047, 0.094],
  ]);
  b.box(x, y + 7.397, z, 0.091, 0.75, 0.084, metal, a);
  function arm(r: number, s: number, u: number, v: number, w = 0.056) {
    const [X, Z] = at((r + u) / 2);
    b.box(
      X,
      y + (s + v) / 2,
      Z,
      Math.hypot(u - r, v - s) + 0.008,
      w,
      w,
      metal,
      a,
      0,
      Math.atan2(v - s, u - r),
    );
  }
  arm(-0.822, 7.36, 0.916, 7.688);
  arm(0.916, 7.688, 1.885, 7.733, 0.052);
  arm(1.885, 7.733, 2.734, 7.663, 0.048);
  arm(0.011, 7.091, 0.461, 7.466, 0.034);
  arm(0.461, 7.466, 1.12, 7.681, 0.031);
  arm(0.211, 7.595, 0.492, 7.313, 0.026);
  const [u, v] = at(-0.825);
  b.box(u, y + 7.369, v, 0.109, 0.112, 0.109, metal, a);
  const [cx, cz] = at(2.991);
  b.box(cx, y + 7.591, cz, 0.658, 0.127, 0.29, 0x69736e, a, 0, -0.121);
  b.box(cx, y + 7.516, cz, 0.546, 0.041, 0.223, 0xe1e4dd, a, 0, -0.121);
  post(b, x, z, 0.185, 8.11, y);
}
function lotLights(b: Build) {
  for (const [x, z, a] of [
    [-178.327, -377.62, -1.024],
    [-148.927, -375.174, -1.186],
    [-103.251, -384.167, -1.588],
    [-79.721, -383.827, -1.614],
    [-53.672, -383.701, -1.598],
    [-30.891, -383.931, -1.563],
  ])
    ringLamp(b, x, z, a);
  for (const [x, z, a] of [
    [-85.835, -400.132, 0],
    [-66.302, -317.184, -0.08],
    [-140.013, -326.884, -1.587],
  ]) {
    const y = ground(x, z),
      at = frame(x, z, a);
    b.box(x, y + 3.932, z, 0.138, 7.837, 0.138, 0x555b59, a);
    b.box(x, y + 7.753, z, 1.122, 0.068, 0.091, 0x4b5050, a);
    for (const s of [-1, 1]) {
      const [u, v] = at(0.681 * s);
      b.box(u, y + 7.804, v, 0.482, 0.138, 0.291, 0x495052, a);
      b.box(u, y + 7.726, v, 0.354, 0.029, 0.251, 0xe4e3d9, a);
    }
    post(b, x, z, 0.097, 8.042);
  }
}
function streetIron(
  b: Build,
  paint: {
    red: MeshStandardMaterial;
    gold: MeshStandardMaterial;
    iron: MeshStandardMaterial;
  },
) {
  for (const [x, z] of [
    [-151.687, -358.634],
    [-61.403, -366.992],
  ]) {
    const y = ground(x, z);
    turn(b, paint.red, x, y, z, [
      [-0.105, 0.113],
      [0.317, 0.109],
      [0.321, 0.144],
      [0.392, 0.143],
      [0.422, 0.111],
      [0.72, 0.11],
      [0.737, 0.155],
      [0.787, 0.155],
      [0.866, 0.107],
      [0.892, 0.048],
    ]);
    b.box(x, y + 0.929, z, 0.058, 0.081, 0.056, 0x882227);
    b.box(x, y + 0.59, z, 0.405, 0.102, 0.111, 0xb22527);
    for (const s of [-1, 1])
      b.box(x + s * 0.184, y + 0.591, z, 0.046, 0.128, 0.126, 0x912022);
    post(b, x, z, 0.156, 0.96);
  }
  // The grates sit just in front of the poured gutter. A single small
  // tile carries the cast rim, rust staining and staggered openings.
  const m = t.painted.clone();
  m.roughness = 0.819;
  m.map = canvas(96, 96, (g) => {
    g.fillStyle = "#504741";
    g.fillRect(0, 0, 96, 96);
    g.fillStyle = "#908278";
    g.fillRect(2, 2, 92, 92);
    g.fillStyle = "#53483e";
    g.fillRect(5, 5, 86, 86);
    g.fillStyle = "#7d6b5c";
    g.fillRect(7, 7, 82, 82);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 7; i++) {
        const x = 9 + i * 11,
          y = 9 + j * 20;
        g.fillStyle = "#b39f8d";
        g.fillRect(x, y, 8, 18);
        g.fillStyle = "#433733";
        g.fillRect(x, y, 7, 17);
        g.fillStyle = "#211e1c";
        g.fillRect(x + 1, y + 2, 6, 15);
      }
  });
  m.map.anisotropy = 2;
  for (const [x, z, a] of [
    [-97.93, -379.37, 0.025],
    [-96.284, -371.827, 0.021],
    [-28.174, -371.521, -0.008],
  ]) {
    const at = frame(x, z, a);
    const ring = [
      at(-0.347, -0.319),
      at(-0.347, 0.319),
      at(0.347, 0.319),
      at(0.347, -0.319),
    ];
    b.face(
      ring.map(([u, v]) => [u, ground(u, v) + 0.023, v]),
      m,
      uv,
    );
  }
  for (const [x, z] of [
    [-93.647, -385.876],
    [-93.397, -367.711],
    [-72.721, -365.282],
  ])
    turn(
      b,
      paint.iron,
      x,
      ground(x, z),
      z,
      [
        [-0.1, 0.29],
        [0.026, 0.267],
      ],
      10,
    );
}

// Trunks are placed explicitly to keep the lawn ridges and the lines
// of sight on both approaches. Retain the existing tree group
// on the west side of the University Club loop.
function planting(data: Campus) {
  const trees = data.trees;
  const trunk = (x: number, z: number, s: number, h: number, a: number) =>
    trees.push([x, z, s, h, a]);
  for (const tree of trees) {
    const [x, z] = tree;
    if (x === -123.53 && z === -381.19) tree.splice(0, 2, -123.691, -382.942);
    if (x === -100.97 && z === -359.7) tree.splice(0, 2, -100.327, -359.694);
    if (x === -72.86 && z === -364.9) tree.splice(0, 2, -72.848, -364.611);
  }
  trunk(-155.377, -356.681, 2, 0.828, 1.441);
  trunk(-166.137, -351.299, 0, 0.75, 1.11);
  trunk(-141.382, -357.636, 0, 0.957, 0.31);
  trunk(-132.091, -359.003, 2, 0.718, 2.466);
  trunk(-124.213, -362.949, 2, 0.699, 4.52);
  trunk(-96.007, -382.117, 0, 0.837, 0.006);
  trunk(-71.449, -383.122, 0, 0.766, 4.86);
  trunk(-63.285, -383.059, 0, 0.691, 2.137);
  trunk(-55.326, -364.535, 1, 0.443, 2.667);
  trunk(-33.419, -364.334, 1, 0.296, 1.927);
  trunk(-161.049, -378.979, 0, 0.697, 1.97);
  trunk(-164.814, -374.309, 1, 0.318, 2.87);
  trunk(-122.277, -430.304, 0, 0.857, 2.191);
  trunk(-99.048, -429.191, 2, 0.868, 0.412);
  trunk(-93.176, -429.622, 2, 0.796, 3.773);
  trunk(-85.448, -429.499, 0, 0.862, 2.459);
  trunk(-63.417, -427.428, 2, 0.865, 0.512);
  trunk(-43.844, -428.516, 0, 0.614, 1.314);
}
export function healthFrontage(b: Build, data: Campus) {
  const color = (c: number) => {
    const m = t.painted.clone();
    m.color.set(c);
    m.roughness = 0.653;
    return m;
  };
  const paint = {
    red: color(0xad272b),
    gold: color(0xe7af39),
    iron: color(0x89634a),
  };
  campusSigns(b);
  northStop(b, -80.811, -366.362, 0.054);
  sideGates(b);
  gateHouse(b, paint);
  lotLights(b);
  streetIron(b, paint);
  planting(data);
}
