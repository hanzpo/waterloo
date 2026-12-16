import type { Edge } from "./types.ts";
import type { Build } from "./build.ts";
import * as T from "three";
import { textures as t } from "./build.ts";
import { display } from "./engineering-furniture.ts";
import { wheels } from "./engineering-ground.ts";
import { outreach } from "./engineering-outreach-floor.ts";

// The two walking machines in the university fleet. Width, depth,
// centre offset and vertical station for each change of profile.
// A single vertex-colour surface covers all of the moulded panels.
const enamel = new T.MeshStandardMaterial({
  vertexColors: true,
  metalness: 0.13,
  roughness: 0.364,
});
const half = Math.PI / 2,
  ink = 0x28272d,
  black = 0x17171c,
  white = 0xedece6,
  purple = 0x823784,
  yellow = 0xe6b130,
  silver = 0x989694,
  steel = 0x88878b;
function panels(build: (shell: any) => void) {
  const p: any[] = [],
    colour: number[] = [],
    ix: number[] = [];
  function shell(
    shade: string | number | T.Color,
    cx: any,
    cz: any,
    profile: Edge,
  ) {
    const color = new T.Color(shade);
    // Keep flat spots on the front of the torso and shins. The facets
    // round off more quickly on the sides, particularly on the head.
    const loop = [
      [-0.57, 0.988],
      [0.57, 0.988],
      [0.943, 0.589],
      [1, -0.413],
      [0.72, -0.935],
      [-0.72, -0.935],
      [-1, -0.413],
      [-0.943, 0.589],
    ];
    const base = p.length / 3;
    for (const [i, [w, d, z, y, x = 0]] of profile.entries() as any) {
      for (const [u, v] of loop) {
        p.push(cx + x + (w * u) / 2, y, cz + z + (d * v) / 2);
        colour.push(color.r, color.g, color.b);
      }
      if (i)
        for (let j = 0; j < 8; j++) {
          const a = base + (i - 1) * 8 + j,
            b = base + (i - 1) * 8 + ((j + 1) % 8);
          ix.push(a, b, a + 8, a + 8, b, b + 8);
        }
    }
    const end = base + (profile.length - 1) * 8;
    for (let j = 1; j < 7; j++)
      ix.push(base, base + j + 1, base + j, end, end + j, end + j + 1);
  }
  build(shell);
  const g = new T.BufferGeometry();
  g.setIndex(ix);
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colour, 3));
  g.computeVertexNormals();
  return g;
}
const talos = panels(
  (shell: (white: number, b: number, c: number, d: number[][]) => void) => {
    for (const s of [-1, 1]) {
      shell(white, 0.093 * s, 0.045, [
        [0.136, 0.274, 0, 0.017],
        [0.134, 0.266, 0, 0.056],
        [0.109, 0.157, -0.017, 0.104],
        [0.092, 0.093, -0.039, 0.149],
      ]);
      shell(ink, 0.136 * s, 0, [
        [0.192, 0.139, 0.012, 0.116],
        [0.205, 0.165, 0, 0.174],
        [0.154, 0.163, 0, 0.372],
        [0.137, 0.124, 0.014, 0.414],
        [0.137, 0.129, 0.014, 0.481],
        [0.164, 0.139, 0.01, 0.51],
        [0.223, 0.175, -0.002, 0.704],
        [0.196, 0.163, 0, 0.723],
      ]);
      shell(ink, s * 0.259, 0, [
        [0.137, 0.138, 0.063, 1.016, 0.077 * s],
        [0.136, 0.163, 0.046, 1.104, 0.056 * s],
        [0.126, 0.157, 0.007, 1.328, 0.023 * s],
        [0.139, 0.16, 0.005, 1.413, 0.023 * s],
        [0.124, 0.154, 0.002, 1.464, 0.017 * s],
      ]);
      shell(white, s * 0.328, 0.062, [
        [0.094, 0.122, 0.228, 0.962],
        [0.119, 0.153, 0.173, 0.988],
        [0.141, 0.179, 0.101, 1.087],
        [0.121, 0.153, 0.072, 1.107],
      ]);
    }
    shell(purple, 0, 0, [
      [0.308, 0.218, 0, 0.913],
      [0.402, 0.255, 0, 0.964],
      [0.405, 0.249, 0.008, 1.047],
      [0.371, 0.23, 0, 1.084],
    ]);
    shell(purple, 0, 0, [
      [0.301, 0.21, 0.004, 1.065],
      [0.382, 0.264, 0, 1.128],
      [0.425, 0.277, 0, 1.287],
      [0.4, 0.256, -0.011, 1.409],
      [0.451, 0.22, -0.023, 1.476],
      [0.285, 0.163, -0.018, 1.532],
    ]);
    shell(white, 0, 0, [
      [0.109, 0.148, 0.023, 1.545],
      [0.163, 0.189, 0.024, 1.57],
      [0.193, 0.197, 0.026, 1.658],
      [0.177, 0.188, 0.018, 1.723],
      [0.124, 0.122, 0.017, 1.75],
    ]);
  },
);
function tallRobot(b: Build, x: number, z: number) {
  b.shape(talos, x, 0, z, 1, 1, 1, 0xffffff, 0, 0, 0, enamel);
  b.contact(x, z, 0.88, 0.724, 0.014);
  b.pole(x, 0.896, z, 0.269, 0.131, black);
  b.pole(x, 1.513, z, 0.108, 0.157, black);
  const lens = (dx: number, y: number, dz: number, d: number, c: number) =>
    b.pole(x + dx, y, z + dz, d, 0.017, c, 0, half);
  lens(0, 1.344, 0.135, 0.088, white);
  lens(0, 1.344, 0.149, 0.057, ink);
  b.box(x, 1.643, z + 0.12, 0.154, 0.064, 0.032, ink);
  for (const s of [-1, 1]) {
    b.box(x + 0.094 * s, 0.017, z + 0.045, 0.138, 0.027, 0.271, black);
    b.pole(x + 0.13 * s, 0.426, z + 0.012, 0.113, 0.201, black, 0, 0, half);
    b.pole(x + 0.242 * s, 0.426, z + 0.012, 0.098, 0.038, white, 0, 0, half);
    b.pole(x + 0.138 * s, 0.798, z, 0.118, 0.191, ink);
    b.pole(x + 0.28 * s, 1.378, z + 0.003, 0.092, 0.164, black, 0, 0, half);
    lens(0.283 * s, 1.393, 0.089, 0.079, yellow);
    lens(0.283 * s, 1.393, 0.102, 0.056, ink);
    lens(0.046 * s, 1.644, 0.137, 0.022, silver);
    b.pole(x + 0.092 * s, 1.646, z + 0.019, 0.069, 0.026, yellow, 0, 0, half);
    b.box(
      x + 0.328 * s,
      0.977,
      z + 0.306,
      0.112,
      0.089,
      0.1,
      black,
      0.062 * s,
      -0.255,
    );
    for (const u of [-0.036, 0, 0.036]) {
      b.box(
        x + 0.331 * s + u,
        0.948,
        z + 0.374,
        0.022,
        0.039,
        0.073,
        0xa22624,
        0,
        0.355,
      );
      b.box(
        x + 0.331 * s + u,
        0.919,
        z + 0.406,
        0.019,
        0.047,
        0.031,
        black,
        0,
        -0.276,
      );
    }
    // Two thin suspension lines to the overhead rail.
    b.line(
      [x + s * 0.153, z - 0.053],
      [x + s * 0.185, z - 0.225],
      1.481,
      0.018,
      0.021,
      ink,
    );
    b.box(x + 0.184 * s, 2.503, z - 0.222, 0.01, 2.071, 0.014, 0x4a4341);
    b.box(x + 0.375 * s, 0.064, z - 0.123, 0.068, 0.082, 1.121, ink);
  }
  b.box(x, 0.079, z - 0.595, 0.804, 0.091, 0.064, ink);
  b.box(x, 1.878, z - 0.601, 0.101, 3.527, 0.116, 0x703437);
  b.box(x, 3.555, z - 0.291, 0.071, 0.119, 0.789, 0x8b342c, 0, 0.089);
  b.box(x, 3.536, z - 0.221, 0.431, 0.057, 0.044, ink);
}
const nao = panels(
  (shell: (white: number, b: number, c: number, d: number[][]) => void) => {
    for (const s of [-1, 1]) {
      shell(white, 0.051 * s, 0, [
        [0.091, 0.135, 0.026, 0.001],
        [0.089, 0.128, 0.028, 0.038],
        [0.068, 0.087, 0, 0.072],
        [0.081, 0.093, 0.012, 0.114],
        [0.078, 0.083, 0.009, 0.163],
        [0.085, 0.097, 0.005, 0.199],
        [0.068, 0.09, -0.005, 0.267],
      ]);
      shell(white, 0.129 * s, 0.018, [
        [0.046, 0.068, 0.056, 0.289],
        [0.058, 0.073, 0.061, 0.334],
        [0.042, 0.056, 0.038, 0.382, 0.016 * s],
        [0.064, 0.071, 0.006, 0.438],
        [0.052, 0.06, 0, 0.461, -0.016 * s],
      ]);
    }
    shell(white, 0, 0, [
      [0.072, 0.076, 0, 0.252],
      [0.123, 0.087, 0, 0.303],
      [0.093, 0.087, 0, 0.34],
      [0.139, 0.121, 0.012, 0.398],
      [0.155, 0.112, 0, 0.451],
      [0.068, 0.059, 0, 0.467],
    ]);
    shell(white, 0, 0, [
      [0.077, 0.09, 0.006, 0.47],
      [0.132, 0.129, 0.008, 0.499],
      [0.133, 0.128, 0.011, 0.551],
      [0.068, 0.079, 0.01, 0.58],
    ]);
  },
);
function smallRobot(b: Build, x: number, z: number) {
  const y = 0.184;
  b.shape(nao, x, y, z, 1, 1, 1, 0xffffff, 0, 0, 0, enamel);
  b.pole(x, y + 0.47, z, 0.043, 0.049, ink);
  b.pole(x, y + 0.576, z + 0.011, 0.078, 0.016, 0xb4b6bc);
  b.pole(x, y + 0.411, z + 0.073, 0.047, 0.013, 0x615c84, 0, half);
  for (const s of [-1, 1]) {
    b.pole(x + 0.026 * s, y + 0.521, z + 0.074, 0.017, 0.009, ink, 0, half);
    b.pole(
      x + 0.132 * s,
      y + 0.445,
      z + 0.026,
      0.046,
      0.056,
      silver,
      0,
      0,
      half,
    );
    b.pole(x + 0.051 * s, y + 0.269, z, 0.042, 0.059, black);
  }
  b.contact(x, z, 0.412, 0.327, y + 0.007);
}
function workbench(b: Build, x: number, z: number) {
  b.box(x, 0.852, z, 1.713, 0.038, 0.709, ink);
  b.box(x, 0.907, z, 1.769, 0.073, 0.763, 0xd7ad72);
  for (const u of [x - 0.812, x + 0.812]) {
    b.box(u, 0.22, z, 0.031, 0.035, 0.675, ink);
    for (const v of [z - 0.321, z + 0.321]) {
      b.box(u, 0.471, v, 0.034, 0.775, 0.034, ink);
      wheels(b, u, v);
    }
  }
  b.box(x, 0.218, z - 0.318, 1.624, 0.043, 0.054, ink);
  b.contact(x, z, 2.242, 1.255, 0.012);
}
export function robohub(b: Build) {
  // Posed for a public demonstration by the central window. The
  // acrylic tray and timber skid are visible in the school tour.
  tallRobot(b, 25.134, 21.445);
  b.box(21.064, 0.139, 14.417, 2.952, 0.051, 1.22, 0xb88851);
  b.box(21.069, 0.169, 14.42, 2.908, 0.029, 1.165, 0xb2ada7);
  for (const x of [19.702, 21.059, 22.421]) {
    b.box(x, 0.071, 14.415, 0.128, 0.1, 1.217, 0xa87949);
    b.box(x, 0.017, 14.418, 0.197, 0.03, 1.221, 0xd4a76e);
  }
  for (const u of [13.977, 14.616])
    b.box(21.059, 0.186, u, 2.834, 0.008, 0.014, 0x606167);
  b.contact(21.06, 14.4, 3.842, 1.915, 0.015);
  smallRobot(b, 21.687, 14.322);
  // Wall-mounted worktop with a bank of articulated monitor arms.
  b.box(21.05, 1.069, 12.998, 3.817, 0.073, 0.756, 0xd6ac77);
  for (const x of [19.702, 20.618, 21.548, 22.423]) {
    b.box(x, 0.91, 12.669, 0.062, 0.409, 0.056, silver);
    b.box(x, 1.122, 12.743, 0.243, 0.053, 0.318, ink);
    b.box(x, 1.311, 12.743, 0.044, 0.377, 0.047, steel);
    b.box(x, 1.473, 12.821, 0.048, 0.056, 0.193, ink);
    display(b, x, 1.417, 12.928, 0, 0.562);
    b.box(x, 1.117, 13.213, 0.409, 0.022, 0.127, ink);
  }
  for (const x of [19.463, 20.037, 21.985, 22.531]) {
    b.pole(x, 0.09, 13.178, 0.33, 0.145, ink);
    for (const dx of [-0.125, 0.125])
      b.box(x + dx, 0.266, 13.158, 0.011, 0.353, 0.013, black);
    b.pole(x, 0.424, 13.171, 0.314, 0.022, 0xe6e4da);
  }
  b.box(21.054, 2.684, 12.649, 1.37, 0.62, 0.079, white);
  b.sign(
    21.054,
    2.681,
    12.698,
    1.272,
    0.49,
    0,
    "ROBOHUB",
    "#efeee5",
    "#575764",
  );
  for (const x of [17.196, 23.017])
    b.box(x, 1.073, 12.903, 0.646, 2.117, 0.572, ink);
  workbench(b, 18.741, 21.658);
  workbench(b, 21.807, 21.664);
  b.box(21.763, 0.968, 21.651, 0.238, 0.047, 0.19, ink);
  b.box(21.763, 1.164, 21.651, 0.033, 0.36, 0.045, silver);
  display(b, 21.763, 1.32, 21.629, -0.16, 0.649);
  b.box(21.686, 0.974, 21.922, 0.441, 0.048, 0.154, black);
  for (const [u, v, s] of [
    [638, 463, 0.725],
    [682, 440, 1],
    [680, 503, 0.86],
  ]) {
    const [x, z] = outreach.local(u, v);
    b.contact(x, z, 1.464 * s, 1.537 * s, 0.012);
  }
}
