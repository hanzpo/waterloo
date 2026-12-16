// The corridor side of each row stays present while the desks are culled.
// The bays leave the full swing and latch side of each laboratory door clear.
import type { Build } from "./build.ts";
import { MeshStandardMaterial, RepeatWrapping, Vector2 } from "three";
import { PI, canvas, textures as t } from "./build.ts";
import { pane } from "./door-joinery.ts";
import { classroomHeads } from "./mc-first-classes.ts";
import { thirdLabHeads } from "./mc-classrooms.ts";
import { labPartitions } from "./mc-labs.ts";

const paint = 0xe8e4d8,
  piers = 0xdcd8cf;
let pressed: MeshStandardMaterial;
function bankMaterial() {
  if (pressed) return pressed;
  // Two doors per locker, both pressed into the same charcoal steel face.
  const map = canvas(128, 768, (g, w, h) => {
    g.fillStyle = "#2b2c2b";
    g.fillRect(0, 0, w, h);
    for (const y of [3, 385]) {
      g.fillStyle = "#979894";
      g.fillRect(2, y, w - 4, 377);
      g.fillStyle = "#656967";
      g.fillRect(4, y + 3, w - 7, 371);
      g.fillStyle = "#a9aaa4";
      g.fillRect(71, y + 109, 34, 19);
      g.fillStyle = "#424443";
      g.fillRect(73, y + 111, 30, 15);
      for (const z of [21, 28, 35, 339, 346, 353]) {
        g.fillStyle = "#323433";
        g.fillRect(30, y + z, 67, 3);
        g.fillStyle = "#a0a39e";
        g.fillRect(30, y + z + 3, 67, 2);
      }
      g.fillStyle = "#2b2f2e";
      g.fillRect(77, y + 141, 22, 47);
      g.fillStyle = "#c2bfb7";
      g.fillRect(80, y + 143, 17, 40);
      g.fillStyle = "#454746";
      g.fillRect(82, y + 147, 13, 24);
      g.fillStyle = "#d1d0c7";
      g.fillRect(85, y + 151, 7, 12);
    }
  });
  pressed = new MeshStandardMaterial({
    map,
    metalness: 0.237,
    roughness: 0.49,
  });
  return pressed;
}

export function lockers(
  b: Build,
  l: number,
  r: number,
  v: number,
  side: number,
) {
  const count = Math.round((r - l - 0.054) / 0.309),
    pitch = (r - l - 0.054) / count;
  const angle = side === 1 ? 0 : PI;
  b.box((l + r) / 2, 0.958, v + side * 0.229, r - l, 1.916, 0.438, 0x393d3d);
  b.walls.rect((l + r) / 2, v + side * 0.229, r - l, 0.438);
  for (let i = 0; i < count; i++) {
    const u = l + 0.027 + pitch * (i + 0.5);
    pane(
      b,
      u,
      1.003,
      v + side * 0.452,
      pitch,
      1.796,
      bankMaterial(),
      0xffffff,
      angle,
    );
  }
}

// The film enters 3027 by the double lockers and looks across the room at
// the left-handed link and three lights to 3005. Stop the checker at each
// threshold. The gallery terrazzo has a matching cut so neither overlaps.
export const checker = [
  [-4.294, -5.199],
  [7.589, -5.199],
  [7.589, 3.38],
  [-4.294, 3.38],
];

function floorFinish() {
  const tile = canvas(256, 256, (g) => {
    g.fillStyle = "#3f648d";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#ac4646";
    g.fillRect(0, 0, 128, 128);
    g.fillRect(128, 128, 128, 128);
    for (const p of [0, 128]) {
      g.fillStyle = "#2c293233";
      g.fillRect(p, 0, 1, 256);
      g.fillRect(0, p, 256, 1);
    }
  });
  tile.wrapS = tile.wrapT = RepeatWrapping;
  const vinyl = new MeshStandardMaterial({
    map: tile,
    roughness: 0.371,
    normalMap: t.terrazzo.normalMap,
    normalScale: new Vector2(0.053, 0.053),
  });
  vinyl.userData.scale = 0.6096;
  return vinyl;
}

let block: MeshStandardMaterial;
export function blockWall() {
  if (block) return block;
  const blocks = canvas(384, 384, (g) => {
    g.fillStyle = "#dfdfd4";
    g.fillRect(0, 0, 384, 384);
    for (let i = 0; i < 6; i++) {
      for (let j = -1; j < 3; j++) {
        const x = j * 128 + (i % 2) * 64,
          y = i * 64;
        g.fillStyle = "#b3b3a8";
        g.fillRect(x, y, 128, 64);
        g.fillStyle = "#eeeee4";
        g.fillRect(x + 1, y + 1, 127, 63);
        g.fillStyle = "#e3e3d7";
        g.fillRect(x + 2, y + 2, 125, 61);
      }
    }
  });
  blocks.wrapS = blocks.wrapT = RepeatWrapping;
  const enamel = new MeshStandardMaterial({
    map: blocks,
    roughness: 0.702,
    bumpMap: blocks,
    bumpScale: 0.0016,
  });
  enamel.userData.scale = 1.219;
  block = enamel;
  return enamel;
}

function glazing(b: Build, l: number, r: number) {
  const x = (l + r) / 2,
    w = r - l,
    z = 3.38;
  b.walls.rect(x, z, w, 0.162);
  b.box(x, 0.504, z, w, 1.008, 0.162, 0x9fbdb9);
  b.box(x, 0.064, z, w, 0.128, 0.176, 0x484746);
  b.box(x, (3.309 + 2.386) / 2, z, w, 0.923, 0.162, 0x9fbdb9);
  for (const u of [l + 0.032, r - 0.032])
    b.box(u, 1.697, z, 0.064, 1.378, 0.171, 0xe4e1d6);
  for (const y of [1.04, 2.354])
    b.box(x, y, z, w - 0.128, 0.064, 0.181, 0xe4e1d6);
  const length = x < 0 ? 0.312 : x > 4 ? 0.215 : 0.529;
  b.box(x, 2.35 - length / 2, z - 0.071, w - 0.139, length, 0.025, 0xd0cdbf);
  b.box(x, 2.34 - length, z - 0.071, w - 0.14, 0.031, 0.033, 0x96978c);
  pane(b, x, 1.697, z, w - 0.127, 1.252, t.insideGlass, 0xb7d7d4);
}

export function centralLabWalls(b: Build) {
  const mass = labPartitions(b, 3.309);
  // One side of 3022 backs onto the restricted lab. The other is
  // separated from 3027 by a deeper, isolated chase.
  mass(-16.827, -16.681, -5.118, 3.299);
  mass(-16.827, -4.951, 3.299, 3.461);
  mass(-4.951, -4.219, -5.118, 11.878);
  mass(7.511, 7.673, -5.118, 11.878);
  mass(19.404, 19.55, -5.118, 11.878);
  for (const [n, s] of [
    [0.185, 0.639],
    [6.121, 6.575],
  ]) {
    if (n < 3.3) mass(-16.681, -16.126, n, s, piers);
    mass(6.985, 7.511, n, s, piers);
    mass(18.857, 19.404, n, s, piers);
  }

  // Three distinct punched lights between 3005 and 3027. The connecting
  // door is in the short return against the shaft on the left.
  b.floor(checker, 0, floorFinish());
  const cmu = blockWall();
  const teal = 0x9fbdb9;
  for (const [a, d] of [
    [-4.219, -4.057],
    [-3.05, -1.376],
    [-0.044, 1.581],
    [2.897, 4.521],
    [5.837, 7.511],
  ]) {
    mass(a, d, 3.299, 3.461, teal);
    b.wall([d, 3.294], [a, 3.294], 0.128, 2.94, cmu);
  }
  for (const [x, w] of [
    [-2.233, 1.227],
    [0.751, 1.309],
    [3.689, 1.326],
    [6.634, 1.235],
  ]) {
    b.box(x, 1.821, 3.24, w, 0.91, 0.082, 0xabaaa5);
  }
  for (const [a, d] of [
    [-1.376, -0.044],
    [1.581, 2.897],
    [4.521, 5.837],
  ]) {
    b.wall([d, 3.294], [a, 3.294], 0.128, 0.88, cmu);
    b.wall([d, 3.294], [a, 3.294], 2.386, 0.682, cmu);
  }
  b.wall([-4.214, -5.118], [-4.214, 3.294], 0.128, 2.94, cmu);
  glazing(b, -1.376, -0.044);
  glazing(b, 1.581, 2.897);
  glazing(b, 4.521, 5.837);
  b.box(-3.5535, 2.7875, 3.38, 1.007, 1.043, 0.162, teal);

  // 3086 runs along the east, 3085 returns past the store.
  for (const [v, side, first] of [
    [-5.28, -1, true],
    [12.04, 1, false],
  ] as [number, number, boolean][]) {
    const wall = (a: number, d: number) =>
      mass(a, d, Math.min(v, v - side * 0.162), Math.max(v, v - side * 0.162));
    if (first) {
      wall(-16.827, -16.015);
      wall(-15.007, -6.039);
    }
    wall(first ? -5.032 : -4.951, -4.138);
    wall(-3.115, 5.837);
    wall(6.861, 7.738);
    wall(8.762, 17.584);
    wall(18.591, 19.55);
    const pier = (a: number, d: number) =>
      mass(
        a,
        d,
        Math.min(v, v + side * 0.562),
        Math.max(v, v + side * 0.562),
        piers,
      );
    if (first) {
      pier(-16.827, -16.155);
      pier(-14.683, -14.488);
      pier(-7.063, -6.868);
      lockers(b, -14.488, -7.063, v, side);
    }
    pier(-4.951, -4.219);
    pier(-2.302, -2.091);
    if (!first) pier(5.318, 5.529);
    else b.walls.rect(5.413, -5.614, 0.21, 0.473);
    pier(6.924, 7.673);
    pier(9.071, 9.282);
    pier(17.145, 17.357);
    pier(18.819, 19.55);
    lockers(b, -2.091, 5.318, v, side);
    lockers(b, 9.282, 12.791, v, side);
    pier(12.791, 13.701);
    lockers(b, 13.701, 17.145, v, side);
  }
  classroomHeads(
    b,
    thirdLabHeads.filter((d) => d.z === -5.199 || d.z === 11.959),
    3.309,
    paint,
  );
}

// 3085 facing SLC. Follow the steps of the concrete wall between the
// west buttresses. Each rear recess is a separate full-height bay.
// Framed locker and noticeboard runs opposite 3003, 3005 and 3007.
// The spaces on either side of the piers remain available for leaf travel.
function galleryFittings(
  b: Build,
  mass: (l: number, r: number, n: number, s: number, c?: number) => void,
) {
  for (const [l, r] of [
    [-26.51, -26.315],
    [-18.436, -18.241],
    [-14.683, -14.488],
    [-7.063, -6.868],
    [-2.302, -2.091],
    [5.318, 5.529],
    [9.071, 9.282],
    [12.791, 13.701],
    [17.145, 17.357],
  ])
    mass(l, r, 15.668, 16.21, piers);
  for (const [l, r] of [
    [-26.315, -23.802],
    [-20.498, -18.436],
    [-14.488, -10.696],
    [-2.091, 1.685],
    [13.701, 17.145],
  ])
    lockers(b, l, r, 16.21, -1);

  // Red cabinet against the first end of the double locker run in
  // the tour. Across from it are the low bin and two black cases.
  b.box(5.413, 1.077, -5.614, 0.21, 2.154, 0.473, 0xa02f23);
  b.box(5.525, 1.469, -5.604, 0.021, 0.716, 0.338, 0xc4b8a9);
  b.box(5.537, 1.468, -5.603, 0.009, 0.63, 0.271, 0x383938);
  b.box(5.531, 0.785, -5.603, 0.024, 0.066, 0.379, 0x8496a5);
  for (const u of [-14.592, -6.964])
    mass(u - 0.092, u + 0.092, -9.075, -8.475, piers);
  b.box(-8.434, 1.067, -8.857, 2.729, 2.134, 0.435, 0x353538);
  b.walls.rect(-8.434, -8.857, 2.729, 0.435);
  for (const u of [-9.102, -7.766]) {
    b.box(u, 1.101, -8.616, 1.283, 1.957, 0.057, 0x232628);
    for (const y of [0.33, 0.751, 1.172, 1.593]) {
      b.box(u, y, -8.584, 1.27, 0.039, 0.041, 0x706b62);
      b.box(u - 0.121, y + 0.124, -8.579, 0.567, 0.206, 0.018, 0xd8d3c2);
      b.box(u + 0.347, y + 0.127, -8.578, 0.278, 0.213, 0.018, 0x997439);
    }
  }
  b.box(-11.138, 0.408, -8.827, 0.601, 0.806, 0.469, 0x2c5079);
  b.box(-11.138, 0.836, -8.827, 0.64, 0.077, 0.503, 0x1d3658);
  b.box(-11.138, 0.883, -8.827, 0.423, 0.018, 0.298, 0x17181c);
  b.walls.rect(-11.138, -8.827, 0.64, 0.503, false);
}

export const financeFloor = [
  [7.562, 16.2805],
  [18.93, 16.2805],
  [18.93, 18.565],
  [19.476, 18.565],
  [19.476, 20.559],
  [18.93, 20.559],
  [18.93, 24.52],
  [7.562, 24.52],
];

export function westLabWalls(b: Build) {
  const mass = labPartitions(b, 3.309);
  for (const [l, r] of [
    [-28.72, -27.761],
    [-26.738, -17.916],
    [-16.908, -16.015],
    [-15.007, -6.039],
    [-5.032, -4.138],
    [-3.115, 5.837],
    [6.861, 7.738],
    [8.762, 17.584],
    [18.591, 19.55],
  ])
    mass(l, r, 16.21, 16.351);
  mass(-28.72, -28.021, 16.351, 24.611);
  mass(-22.449, -22.351, 16.351, 23.745);
  mass(-16.778, -16.681, 16.351, 23.745);
  mass(-4.951, -4.219, 16.351, 23.745);
  mass(7.478, 7.625, 16.351, 23.745);
  for (const [l, r] of [
    [-16.778, -16.126],
    [6.947, 7.478],
  ]) {
    mass(l, r, 16.351, 18.628, piers);
  }
  let last = -28.021;
  for (const [l, r] of [
    [-27.371, -23.375],
    [-21.425, -17.445],
    [-15.479, -11.498],
    [-9.548, -5.552],
    [-3.602, 0.378],
    [2.344, 6.325],
    [8.275, 12.271],
    [14.221, 18.201],
  ]) {
    mass(last, l, 23.745, 24.611, piers);
    mass(l, r, 24.452, 24.61);
    last = r;
  }
  mass(last, 18.851, 23.745, 24.611, piers);

  galleryFittings(b, mass);
  b.floor(financeFloor, 0, t.broadloom);
  // Finance has a separate double door opening into 3084B.
  mass(18.851, 19.55, 16.351, 18.628);
  mass(18.851, 19.55, 20.496, 24.611);
  b.box(19.201, 2.7875, 19.562, 0.698, 1.043, 1.868, paint);
  b.sign(19.573, 2.495, 19.562, 0.527, 0.199, PI / 2, "MC  3004", "#292a29");
  b.sign(
    18.838,
    2.423,
    19.562,
    0.408,
    0.182,
    -PI / 2,
    "EXIT",
    "#8b2023",
    "#fff2dd",
  );

  // 3017. The public door faces 3086. Its small sidelight opens a
  // sightline to the help desk, independently of the door into the office.
  mass(-28.72, -27.973, -13.045, -9.096);
  mass(-27.973, -27.761, -9.238, -9.096);
  mass(-26.738, -23.553, -9.238, -9.096);
  mass(-22.53, -22.367, -9.238, -9.096);
  mass(-22.465, -22.367, -13.045, -9.238);
  mass(-27.973, -22.465, -13.045, -12.946);
  b.box(-23.0415, 0.481, -9.167, 1.023, 0.962, 0.142, paint);
  b.box(-23.0415, 2.763, -9.167, 1.023, 1.092, 0.142, paint);
  b.walls.rect(-23.0415, -9.167, 1.023, 0.142);
  for (const u of [-23.523, -22.56])
    b.box(u, 1.5895, -9.167, 0.06, 1.255, 0.153, 0x8d8a81);
  for (const h of [0.994, 2.185])
    b.box(-23.0415, h, -9.167, 0.903, 0.064, 0.153, 0x908e86);
  pane(b, -23.0415, 1.5895, -9.167, 0.903, 1.128, t.insideGlass);
  b.box(-26.123, 1.762, -9.083, 0.653, 0.282, 0.014, 0xbcbab4);
  b.panel(-26.123, 1.762, -9.072, 0.647, 0.274, 0, (g, w, h) => {
    g.fillStyle = "#c1bfb7";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#232423";
    g.textAlign = "center";
    g.font = "bold " + h * 0.287 + "px Arial";
    g.fillText("MFCF", w / 2, h * 0.421);
    g.fillText("HELP CENTRE", w / 2, h * 0.812);
  });
  classroomHeads(
    b,
    thirdLabHeads.filter((d) => d.z === 16.2805 || d.z === -9.167),
    3.309,
    paint,
  );
}
