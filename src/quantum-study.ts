import * as T from "three";
import { Build, textures as t, PI } from "./build.ts";
import { qLevels } from "./quantum-floor.ts";
import { swivelChair } from "./lecture.ts";

const [conc, g, up] = qLevels;
const steel = 0xbcc0bf,
  dark = 0x171b1e,
  white = 0xebece7,
  walnut = 0x763a27;
function bank(
  b: Build,
  part: Build,
  x: number,
  y: number,
  z: number,
  range: number,
) {
  const detail = part.finish();
  detail.userData.center = new T.Vector3(x, y, z);
  detail.userData.range = range;
  for (const part of detail.children) part.castShadow = false;
  b.group.add(detail);
}
function tableTop() {
  const top = new T.Shape();
  top.moveTo(-0.84, -0.5);
  top.lineTo(0.84, -0.5);
  top.quadraticCurveTo(0.878, -0.5, 0.878, -0.445);
  top.lineTo(0.878, 0.445);
  top.quadraticCurveTo(0.878, 0.5, 0.84, 0.5);
  top.lineTo(-0.84, 0.5);
  top.quadraticCurveTo(-0.878, 0.5, -0.878, 0.445);
  top.lineTo(-0.878, -0.445);
  top.quadraticCurveTo(-0.878, -0.5, -0.84, -0.5);
  return new T.ExtrudeGeometry(top, {
    depth: 0.021,
    curveSegments: 3,
    bevelSegments: 1,
    bevelSize: 0.005,
    bevelThickness: 0.007,
  });
}
function glassNotes(b: Build, x: number, y: number, z: number, side = 1) {
  // Dry-erase work on the blue-green cladding, visible from either end.
  b.panel(
    x,
    y,
    z,
    3.757,
    1.232,
    (side * PI) / 2,
    (c, W, H) => {
      c.scale(W / 990, H / 320);
      c.lineCap = "round";
      c.lineJoin = "round";
      c.strokeStyle = "#224176b1";
      c.fillStyle = "#255194a8";
      c.lineWidth = 3;
      c.font = "italic 26px Georgia";
      c.translate(23, 28);
      c.rotate(-0.031);
      c.fillText("ψ = α |0〉+ β |1〉", 2, 52);
      c.fillText("|α|² + |β|² = 1", 31, 105);
      c.fillStyle = "#a64147ae";
      c.fillText("θ", 483, 112);
      c.fillText("|0〉", 419, 30);
      c.fillText("|1〉", 418, 266);
      c.beginPath();
      c.ellipse(454, 136, 96, 96, 0, 0, 2 * PI);
      c.stroke();
      c.beginPath();
      c.ellipse(454, 136, 96, 26, 0, 0, 2 * PI);
      c.stroke();
      c.beginPath();
      c.moveTo(454, 32);
      c.lineTo(454, 249);
      c.moveTo(327, 136);
      c.lineTo(566, 136);
      c.lineTo(554, 129);
      c.moveTo(364, 216);
      c.lineTo(526, 63);
      c.stroke();
      c.strokeStyle = "#bd3746a6";
      c.beginPath();
      c.moveTo(454, 136);
      c.lineTo(523, 81);
      c.lineTo(511, 83);
      c.moveTo(523, 81);
      c.lineTo(519, 91);
      c.stroke();
      c.beginPath();
      c.arc(454, 136, 32, -PI / 2, -0.64);
      c.stroke();
      c.rotate(0.049);
      c.fillText("H |0〉= (|0〉+ |1〉) / √2", 578, 68);
      c.fillText("H |1〉= (|0〉− |1〉) / √2", 591, 127);
      c.strokeStyle = "#335b9d99";
      c.beginPath();
      c.moveTo(600, 150);
      c.quadraticCurveTo(666, 146, 881, 152);
      c.stroke();
    },
    1024,
  );
}
export function study(b: Build) {
  const pan = swivelChair(),
    top = tableTop();
  const desk = (
    part: Build,
    x: number,
    y: number,
    z: number,
    sz: number,
    angle: number,
  ) => {
    part.shape(top, x, y + 0.742, z, sz, 1, 1, white, 0, -PI / 2);
    for (const v of [-0.582, 0.582]) {
      const u = x + sz * v;
      part.pole(u, y + 0.374, z, 0.118, 0.745, steel, 0, 0, 0, t.zinc);
      part.pole(u, y + 0.024, z, 0.336, 0.046, steel, 0, 0, 0, t.zinc);
    }
    for (const [d, r] of [
      [-0.843, PI],
      [0.843, 0],
    ]) {
      const Z = z + d,
        a = r + angle;
      part.pole(x, y + 0.229, Z, 0.104, 0.444, steel, 0, 0, 0, t.zinc);
      part.pole(x, y + 0.036, Z, 0.311, 0.072, steel, 0, 0, 0, t.zinc);
      part.pole(x, y + 0.409, Z, 0.212, 0.079, dark);
      part.shape(pan, x, y + 0.437, Z, 0.976, 1.126, 1, walnut, a);
    }
    part.box(x + 0.741 * sz, y + 0.769, z, 0.109, 0.014, 0.211, 0x414142);
    for (const d of [-0.049, 0.049])
      part.box(x + 0.741 * sz, y + 0.779, z + d, 0.061, 0.006, 0.048, 0x161615);
    b.walls.between(y - 0.091, y + 1.14).rect(x, z, 1.761 * sz, 2.126, false);
    part.contact(x, z, 2.521, 2.953, y + 0.013);
  };
  const part = new Build(95);
  const bays = [
    [-27.227, 0.026],
    [-24.53, -0.174],
    [-21.095, 0.117],
    [-18.413, -0.117],
    [-14.953, 0.092],
    [-12.283, 0.172],
    [-8.805, -0.142],
    [-6.124, 0.017],
    [-2.685, 0.126],
    [0.014, -0.011],
  ];
  for (const y of [g, up]) {
    for (const [z, a] of bays) desk(part, 39.914, y, z, 1, a);
    // 2856/2601–07 sit behind the second-floor writing surface.
    const wall = y === g ? 34.914 : 36.868;
    for (const z of [-27.473, -23.052, -18.637, -14.222, -9.803]) {
      part.box(wall + 0.023, y + 0.976, z, 0.137, 0.052, 0.925, steel);
      for (const d of [-0.243, 0.018, 0.263]) {
        part.pole(
          wall + 0.051,
          y + 1.018,
          z + d,
          0.027,
          0.134,
          white,
          0,
          PI / 2,
        );
        part.pole(
          wall + 0.051,
          y + 1.018,
          z + d + 0.065,
          0.028,
          0.043,
          d < 0 ? 0xb43139 : d > 0.05 ? 0x345d90 : dark,
          0,
          PI / 2,
        );
      }
    }
  }
  bank(b, part, 39.914, 2.523, -13.369, 42);
  glassNotes(b, 34.914, 1.67, -18.72);
  glassNotes(b, 36.868, up + 1.632, -24.273);
  const standing = new Build(90);
  for (const [x, z, len] of [
    [21.828, -32.778, 3.236],
    [26.14, -32.778, 3.227],
    [30.363, -32.778, 3.187],
  ]) {
    standing.box(x, up + 1.091, z, len, 0.094, 0.84, white);
    standing.box(x, up + 0.561, z - 0.071, len - 0.06, 1.037, 0.406, white);
    for (const d of [-1, 1])
      standing.box(
        x + (d * (len - 0.089)) / 2,
        up + 0.533,
        z,
        0.091,
        1.066,
        0.834,
        white,
      );
    standing.box(x, up + 0.044, z, len - 0.086, 0.088, 0.79, 0x47443c);
    standing.contact(x, z, len + 0.657, 1.811, up + 0.017);
    b.walls.between(3.793, 5.131).rect(x, z, len, 0.856, false);
  }
  // The gallery boards end before the east lecture entrance and
  // 2856, which passes behind the offices on the Rock Garden side.
  for (const [a, c] of [
    [16.723, 21.486],
    [22.108, 26.807],
  ]) {
    const width = (c - a) / 4;
    for (let k = 0; k < 4; k++) {
      const x = a + (k + 0.5) * width;
      standing.box(
        x,
        up + 1.371,
        -29.153,
        width - 0.013,
        2.417,
        0.062,
        0xa8bcb6,
      );
      standing.box(
        x,
        up + 0.091,
        -29.172,
        width - 0.005,
        0.161,
        0.141,
        0x575b58,
      );
    }
  }
  bank(b, standing, 25.59, 5.169, -32.044, 33);
  pianoGallery(b, desk);
}
function pianoGallery(
  b: Build,
  desk: (
    part: Build,
    x: number,
    y: number,
    z: number,
    sz: number,
    angle: number,
  ) => void,
) {
  const part = new Build(90);
  const x = 21.196,
    z = -29.393;
  const box = (
    u: number,
    h: number,
    v: number,
    l: number,
    w: number,
    d: number,
    c: number,
  ) => part.box(x + u, conc + h, z - v, l, w, d, c);
  box(0, 0.683, 0.131, 1.513, 1.278, 0.257, 0x1e1b19);
  box(0, 1.334, 0.147, 1.568, 0.036, 0.306, 0x111111);
  box(0, 0.743, 0.392, 1.516, 0.079, 0.311, 0x17191a);
  box(0, 0.831, 0.311, 1.489, 0.026, 0.078, 0x140c0b);
  box(0, 0.878, 0.263, 1.472, 0.011, 0.042, 0xc4aa6c);
  box(0, 0.977, 0.331, 1.063, 0.028, 0.139, dark);
  for (const s of [-1, 1]) {
    box(s * 0.728, 0.437, 0.481, 0.071, 0.669, 0.087, 0x201e1a);
    box(s * 0.72, 0.077, 0.299, 0.098, 0.109, 0.513, dark);
    box(s * 0.713, 0.827, 0.411, 0.091, 0.119, 0.311, dark);
  }
  // 52 naturals and 36 sharps. Facing south, the upper register is on the west.
  for (let j = 0; j < 52; j++) {
    const u = (25.5 - j) * 0.02496;
    box(u, 0.795, 0.439, 0.0237, 0.029, 0.177, 0xf9f4dd);
    if ([0, 2, 3, 5, 6].includes(j % 7) && j < 51)
      box(u - 0.01248, 0.823, 0.403, 0.013, 0.024, 0.119, 0x09090b);
  }
  for (const u of [-0.067, 0, 0.067])
    box(u, 0.129, 0.328, 0.048, 0.023, 0.183, 0xc89854);
  box(0.009, 0.473, 0.951, 0.828, 0.102, 0.361, dark);
  for (const u of [-0.332, 0.342])
    for (const v of [0.829, 1.071]) box(u, 0.218, v, 0.059, 0.433, 0.066, dark);
  part.contact(x, z - 0.54, 2.042, 1.8, conc + 0.014);
  b.walls
    .between(conc - 0.182, conc + 1.472)
    .rect(x, z - 0.581, 1.564, 1.274, false);
  for (const xc of [24.264, 27.42, 30.579, 33.755, 36.903, 39.282]) {
    desk(part, xc, conc, -30.636, 1, -0.082);
  }
  for (const xc of [20.176, 23.328, 26.46, 29.62, 32.751, 35.921, 39.084]) {
    part.box(xc, conc + 0.739, -34.782, 2.412, 0.077, 0.873, white);
    for (const u of [-1, 1])
      part.pole(xc + u * 0.891, conc + 0.369, -34.782, 0.103, 0.738, steel);
    b.walls
      .between(conc - 0.163, conc + 1.176)
      .rect(xc, -34.772, 2.45, 0.917, false);
  }
  bank(b, part, 26.851, conc, -32.114, 32);
}
