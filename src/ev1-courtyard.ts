import type { Build } from "./build.ts";
import { BufferGeometry, Float32BufferAttribute, PlaneGeometry } from "three";
import { textures as t } from "./build.ts";
import { ev1Levels } from "./ev1-floor.ts";
import { detail } from "./health-detail.ts";
import { obstacle } from "./ev1-tables.ts";
const [, two] = ev1Levels;
const { PI, cos, sin } = Math;
const milk = 0xe3e2d9,
  graphite = 0x303737,
  metal = 0x90979a;

// A folded midrib and rolled tip catch light from the clerestory. The
// same silhouette in several widths forms the two garden panels and tree.
function blade() {
  const vertices: number[] = [];
  const left = [
    [-0.015, 0, 0],
    [-0.259, 0.108, 0.342],
    [-0.174, 0.019, 0.733],
    [0, -0.184, 1],
  ];
  for (const k of [-1, 1]) {
    const side = (i: number): [number, number, number] => [
      left[i][0] * k,
      left[i][1],
      left[i][2],
    ];
    const axis = (i: number): [number, number, number] => [
      0,
      left[i][1] + (i > 0 && i < 3 ? 0.063 : 0),
      left[i][2],
    ];
    const tri = (a: number[], b: number[], c: number[]) =>
      vertices.push(...a, ...b, ...c, ...a, ...c, ...b);
    tri(axis(0), axis(1), side(1));
    tri(axis(1), axis(2), side(1));
    tri(side(1), axis(2), side(2));
    tri(side(2), axis(2), axis(3));
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  g.computeVertexNormals();
  return g;
}
const foliage = blade();
const greens = [
  0x415d28, 0x5a772f, 0x3c682a, 0x8a9a44, 0x223d24, 0x65843b, 0x77923c,
];
export function planter(b: Build, x: number, y: number, z: number, r: number) {
  b.pole(x, y + 0.394 * r, z, 0.995 * r, 0.775 * r, 0x5e5b4b);
  b.pole(x, y + 0.759 * r, z, 1.079 * r, 0.134 * r, 0x827869);
  b.pole(x, y + 0.827 * r, z, 0.927 * r, 0.027 * r, 0x3c3428);
  b.pole(x, y + 1.473 * r, z, 0.103 * r, 1.448 * r, 0x65533b);
  for (let j = 0; j < 16; j++) {
    const a = j * 2.409,
      spread = (0.209 + 0.105 * sin(j * 3.337)) * r;
    const X = x + sin(a) * spread,
      Z = z + cos(a) * spread,
      h = y + r * (1.39 + 0.067 * j);
    b.tube([x, y + 1.091 * r, z], [X, h, Z], 0.037 * r, 0x46592a);
    for (let i = 0; i < 7; i++) {
      const l = (0.345 + 0.237 * Math.abs(cos(i + j * 3.25))) * r;
      b.shape(
        foliage,
        X,
        h,
        Z,
        l * (i % 2 ? 0.827 : 1.3),
        l,
        l,
        greens[(i * 41 + j) % 7],
        a + i * 2.49,
        0.324 * sin(i * 3 + j) - 0.191,
        0.396 * cos(i * 1.42),
      );
    }
  }
  if (r > 0.34) obstacle(b, x, y, z, r, r, 1.615 * r);
}
function livingWall(b: Build, z: number, offset: number) {
  const x = -17.746;
  b.box(x, two + 1.815, z, 0.09, 2.654, 2.223, 0x574631);
  b.box(x + 0.071, two + 1.826, z, 0.073, 2.441, 2.106, 0x203b27);
  b.box(x + 0.176, two + 0.557, z, 0.462, 0.207, 2.256, 0x51402c);
  // No random placement at load time. Each plant has a main crown and
  // a shorter pendant layer hanging clear of the substrate.
  for (let j = 0; j < 9; j++)
    for (let i = 0; i < 6; i++) {
      const k = j * 37 + i * 51 + offset;
      const h = two + 0.814 + j * 0.272 + 0.072 * cos(k),
        u = z + (i - 2.5) * 0.339 + 0.048 * sin(9 * k);
      const green = (i * 4 + j * 7 + offset) % greens.length;
      for (let m = 0; m < 10; m++) {
        const q = 0.107 + k * 1.321 + m * 2.39;
        const height = m === 0 ? -0.874 : 0.998 * cos(q * 2.587) + 0.39;
        const length = 0.189 + 0.211 * Math.abs(cos(k * 3.211 + m));
        b.shape(
          foliage,
          x + 0.105,
          h,
          u,
          length * (m % 3 === 0 ? 0.679 : 1.196),
          length,
          length,
          greens[(green + (m % 3)) % 7],
          PI / 2 + sin(q) * 1.211,
          height,
          0.498 * sin(k + m),
        );
      }
    }
  b.box(x + 0.091, two + 3.201, z, 0.24, 0.129, 2.347, metal);
  b.box(
    x + 0.133,
    two + 3.125,
    z,
    0.136,
    0.025,
    1.996,
    milk,
    0,
    0,
    0,
    t.sidelight,
  );
  b.box(x + 0.453, two + 0.227, z, 0.824, 0.424, 2.291, 0x58422f);
  b.box(x + 0.608, two + 0.477, z, 0.605, 0.116, 2.263, 0x476678);
  obstacle(b, x + 0.503, two, z, 0.821, 2.283, 0.841);
}
// Rounded desk with an upholstered saddle and compact enclosed flywheel.
export function deskBike(b: Build, x: number, y: number, z: number, a: number) {
  const c = cos(a),
    s = sin(a);
  const at = (u: number, h: number, v: number): [number, number, number] => [
    x + c * u + s * v,
    y + h,
    z - s * u + c * v,
  ];
  const box = (
    u: number,
    h: number,
    v: number,
    w: number,
    H: number,
    d: number,
    m: number,
  ) => b.box(...at(u, h, v), w, H, d, m, a);
  for (const k of [-1, 1]) {
    box(0, 0.074, k * 0.411, 0.542, 0.087, 0.079, graphite);
    for (const j of [-1, 1])
      box(j * 0.241, 0.044, k * 0.411, 0.076, 0.075, 0.092, 0x242529);
  }
  b.tube(at(0, 0.118, -0.423), at(0, 0.117, 0.415), 0.102, milk);
  b.tube(at(0, 0.121, 0.344), at(0, 0.999, 0.409), 0.081, metal);
  b.tube(at(0, 0.166, 0.036), at(0, 0.794, -0.224), 0.102, milk);
  b.pole(...at(0, 0.317, 0.041), 0.42, 0.185, milk, a, 0, PI / 2);
  for (const k of [-1, 1]) {
    b.pole(
      ...at(0.102 * k, 0.317, 0.041),
      0.331,
      0.022,
      0x545d5f,
      a,
      0,
      PI / 2,
    );
    b.tube(
      at(0.123 * k, 0.317, 0.041),
      at(0.127 * k, 0.317 + k * 0.126, 0.047 + 0.082 * k),
      0.021,
      metal,
    );
    box(
      0.178 * k,
      0.317 + k * 0.126,
      0.047 + 0.082 * k,
      0.137,
      0.036,
      0.093,
      graphite,
    );
  }
  box(0, 0.816, -0.243, 0.306, 0.079, 0.289, graphite);
  box(0, 1.036, 0.351, 0.714, 0.052, 0.506, milk);
  box(0, 1.065, 0.351, 0.508, 0.009, 0.363, 0x444749);
  box(0, 1.078, 0.557, 0.538, 0.032, 0.028, graphite);
  obstacle(
    b,
    x,
    y,
    z,
    Math.abs(c) > 0.5 ? 0.624 : 1.161,
    Math.abs(c) > 0.5 ? 1.161 : 0.624,
    1.078,
  );
}
function pendant(b: Build, x: number, z: number, h: number) {
  b.pole(x, (h + 10.101) / 2, z, 0.021, 10.101 - h, metal);
  b.pole(x, h, z, 0.224, 0.473, 0xffecd1, 0, 0, 0, t.lit);
  for (let i = 0; i < 6; i++) {
    const radius = 0.136 + 0.195 * sin((PI * (i + 0.56)) / 6);
    for (let j = 0; j < 9; j++) {
      const a = (PI * (j * 2 + (i % 2))) / 9;
      b.box(
        x + radius * sin(a),
        h + 0.28 - i * 0.106,
        z + radius * cos(a),
        radius * 0.789,
        0.037,
        0.189,
        i % 2 ? 0xc1ac95 : 0xcab9a1,
        a,
        0.414 - i * 0.074,
      );
    }
  }
}
function gardenSign(b: Build, x: number, z: number) {
  b.box(x, two + 1.44, z, 0.019, 0.669, 1.117, 0xd8d8c5);
  b.panel(x - 0.013, two + 1.445, z, 1.097, 0.659, -PI / 2, (g, w, h) => {
    g.fillStyle = "#e3e3d9";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#233328";
    g.font = "bold 32px Arial";
    g.fillText("Faculty of Environment", 24, 54);
    g.fillText("Courtyard", 24, 91);
    g.fillText("EV1-250", 24, 128);
    g.font = "17px Arial";
    g.fillText("Courtyard furnishings funded by", 24, 203);
    g.fillText("Waterloo Environment Students", 24, 226);
    g.fillText("Endowment Fund", 24, 249);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = ["#77765c", "#798840", "#505334", "#515c41", "#b2b255"][i];
      g.beginPath();
      g.ellipse(
        417 + 24 * Math.sin(i * 1.68),
        169 + i * 21,
        41,
        13,
        0.347 - i * 0.497,
        0,
        2 * PI,
      );
      g.fill();
    }
  });
}
const tile = new PlaneGeometry(1, 1);
export function ev1CourtGarden(b: Build) {
  detail(b, "EV1 250 · living walls", -12.078, 3.47, 320.176, 36, (g) => {
    const p = 314.431,
      d = 11.462 / 35,
      w = 11.904 / 36;
    const shades = [0xb37c65, 0xa37263, 0xb27c69, 0xac775f, 0xb8816f];
    for (let j = 0; j < 35; j++)
      for (let i = 0; i < 36; i++) {
        const m =
          shades[(i * 11 + j * 7 + Math.round(3 * Math.abs(sin(i * j)))) % 5];
        g.shape(
          tile,
          -17.807 + w * (i + 0.5),
          two + 0.007,
          p + d * (j + 0.5),
          w - 0.006,
          d - 0.006,
          1,
          m,
          0,
          -PI / 2,
        );
      }
    livingWall(g, 318.938, 4);
    livingWall(g, 321.325, 8);
    for (const z of [318.133, 322.154]) {
      g.pole(-6.19, 4.861, z, 0.402, 7.216, milk);
      g.pole(-6.19, two + 0.206, z, 0.574, 0.404, metal);
      obstacle(g, -6.19, two, z, 0.576, 0.576, 2.784);
    }
    for (const [x, z, r] of [
      [-16.722, 315.353, 0.844],
      [-16.476, 325.062, 0.773],
      [-7.313, 315.247, 0.817],
      [-7.379, 324.979, 0.872],
    ])
      planter(g, x, two, z, r);
    for (const [x, z, h] of [
      [-14.471, 318.491, 6.497],
      [-14.529, 321.894, 6.317],
      [-9.781, 318.433, 6.508],
      [-9.844, 321.932, 6.41],
    ])
      pendant(g, x, z, h);
    gardenSign(g, -17.931, 315.829);
    deskBike(g, -7.478, two, 320.084, PI / 2);
  });
}
