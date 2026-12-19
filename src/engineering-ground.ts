import type { World } from "./world.ts";
import * as T from "three";
import { Build, canvas, textures as t } from "./build.ts";
import {
  addRoom,
  strip,
  wallClock,
  display,
  lectern,
} from "./engineering-furniture.ts";
import {
  lab,
  wide,
  narrow,
  meeting,
  rigStations,
} from "./engineering-ground-floor.ts";

const pi = Math.PI,
  carbon = 0x262629,
  white = 0xedece6,
  aluminium = 0xabaaab;
// The studio chairs flare at the shoulders, pinching in over the back
// of the pan. One skin and one set of steel legs are shared across all
// four banks. The five shallow ribs are only about a millimetre deep.
function chairShell() {
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  // forward, elevation, half width, bow, turned edge, texture height
  const profile = [
    [0.197, 0.401, 0.189, -0.017, 0, 0.013],
    [0.224, 0.445, 0.21, -0.018, -0.006, 0.025],
    [0.187, 0.464, 0.221, -0.012, 0.002, 0.052],
    [-0.104, 0.449, 0.219, 0.014, 0.02, 0.172],
    [-0.191, 0.484, 0.185, 0.033, 0.014, 0.21],
    [-0.183, 0.551, 0.197, 0.038, 0.011, 0.282],
    [-0.207, 0.707, 0.212, 0.041, 0.009, 0.629],
    [-0.251, 0.84, 0.228, 0.034, -0.005, 0.937],
    [-0.257, 0.865, 0.198, 0.029, -0.006, 0.978],
    [-0.276, 0.848, 0.197, 0.029, -0.004, 0.995],
  ];
  for (const [i, [z, y, w, bow, fold, h]] of profile.entries()) {
    for (const k of [-1, -0.42, 0.42, 1]) {
      pos.push(w * k, y + fold * k * k, z + bow * k * k);
      uv.push((k + 1) * 0.5, h);
    }
    if (i)
      for (let k = 0; k < 3; k++) {
        const j = (i - 1) * 4 + k;
        idx.push(j, j + 1, j + 4, j + 1, j + 5, j + 4);
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// One instance per steel underframe. Both ends of the tubes are
// concealed by the seat cradle and the floor.
function steelLegs() {
  const p: number[] = [],
    idx: number[] = [];
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const start = p.length / 3;
      for (const [y, u, v, r] of [
        [0.007, 0.205, 0.211, 0.009],
        [0.439, 0.171, 0.151, 0.012],
      ]) {
        for (const [a, c] of [
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
        ])
          p.push(x * u + r * a, y, z * v + r * c);
      }
      for (let k = 0; k < 4; k++) {
        const a = start + k,
          b = start + ((k + 1) % 4);
        idx.push(a, a + 4, b, b, a + 4, b + 4);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
const pan = chairShell(),
  legs = steelLegs();
let plum: T.MeshStandardMaterial,
  vermilion: T.MeshStandardMaterial,
  veneer: T.MeshStandardMaterial,
  outlet: T.MeshStandardMaterial;
function chairMaterial(cafe: boolean) {
  const map = canvas(96, 128, (c, w, h) => {
    c.fillStyle = cafe ? "#c22c34" : "#57354c";
    c.fillRect(0, 0, w, h);
    for (const v of [50, 56, 62, 68, 74]) {
      c.fillStyle = cafe ? "#871a1e" : "#361e31";
      c.fillRect(6, v, 84, 2);
      c.fillStyle = cafe ? "#eb5254" : "#724863";
      c.fillRect(6, v + 2, 84, 1);
    }
    c.fillStyle = cafe ? "#eb6365" : "#6e4a60";
    c.fillRect(0, 0, w, 2);
  });
  return new T.MeshStandardMaterial({
    map,
    roughness: 0.42,
    side: T.DoubleSide,
  });
}
function chair(
  b: Build,
  { x, z, yaw }: { x: number; z: number; yaw: number },
  cafe = false,
) {
  const shell = cafe
    ? (vermilion ??= chairMaterial(true))
    : (plum ??= chairMaterial(false));
  b.shape(pan, x, 0.008, z, 1, 1, 1, 0xffffff, yaw, 0, 0, shell);
  b.shape(legs, x, 0, z, 1, 1, 1, aluminium, yaw, 0, 0, t.zinc);
  b.box(x, 0.43, z, 0.373, 0.029, 0.342, carbon);
  if (cafe) {
    b.box(x, 0.118, z, 0.392, 0.019, 0.021, aluminium, yaw, 0, 0, t.zinc);
    for (const side of [-1, 1])
      b.box(
        x + side * 0.196,
        0.118,
        z,
        0.021,
        0.018,
        0.431,
        aluminium,
        yaw,
        0,
        0,
        t.zinc,
      );
  }
  b.contact(x, z, 0.704, 0.79, 0.014);
}
export { chair as studioChair, maple, wheels, powerPoint };
function maple() {
  if (!veneer) {
    const map = canvas(256, 128, (g, w, h) => {
      g.fillStyle = "#d3a868";
      g.fillRect(0, 0, w, h);
      for (const [i, c] of [
        "#deb47a",
        "#c9995f",
        "#d2a872",
        "#d4a165",
        "#d7aa67",
        "#d9ab72",
        "#d7a569",
        "#c99d64",
      ].entries()) {
        g.fillStyle = c;
        g.fillRect(0, i * 16, w, 16);
        for (const j of [2, 6, 9, 14]) {
          g.strokeStyle = "#79503233";
          g.beginPath();
          const y = i * 16 + j;
          g.moveTo(0, y);
          g.bezierCurveTo(46, y + (i % 3) - 1, 94, y + 3 - j * 0.211, 149, y);
          g.lineTo(w, y - 1);
          g.stroke();
        }
      }
    });
    veneer = new T.MeshStandardMaterial({ map, roughness: 0.517 });
  }
  return veneer;
}
const roller = new T.CylinderGeometry(0.046, 0.046, 0.031, 6);
function wheels(b: Build, x: number, z: number) {
  b.shape(roller, x, 0.055, z, 1, 1, 1, 0x434344, 0, 0, pi / 2);
}
function bench(
  b: Build,
  x: number,
  z: number,
  w: number,
  d: number,
  colour: number,
) {
  b.box(x, 0.757, z, w - 0.006, 0.049, d, 0xffffff, 0, 0, 0, maple());
  b.box(x, 0.707, z, w - 0.136, 0.052, d - 0.098, colour);
  const depth = d / 2 - 0.088;
  for (const side of [-1, 1]) {
    const a = x + side * (w / 2 - 0.078);
    for (const k of [-1, 1]) {
      const v = z + k * depth;
      b.box(a, 0.395, v, 0.043, 0.609, 0.043, colour);
      wheels(b, a, v);
    }
    b.box(a, 0.148, z, 0.039, 0.074, d - 0.219, colour);
  }
  b.contact(x, z, w + 0.4, d + 0.85, 0.013);
}
function powerPoint() {
  // Recessed duplex receptacle and its two black insulating caps.
  if (!outlet) {
    const map = canvas(96, 64, (g, w, h) => {
      g.fillStyle = "#aaa59a";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#ede9d9";
      g.fillRect(3, 3, w - 6, h - 6);
      for (const x of [28, 68]) {
        g.beginPath();
        g.arc(x, 32, 18, 0, 2 * pi);
        g.fillStyle = "#242327";
        g.fill();
        g.fillStyle = "#706453";
        for (const a of [-6, 6]) g.fillRect(x + a - 1, 22, 3, 10);
        g.fillRect(x - 2, 37, 4, 5);
      }
    });
    outlet = new T.MeshStandardMaterial({ map, roughness: 0.463 });
  }
  return outlet;
}
const plate = new T.PlaneGeometry();
// White suspended power trough, with sloped soffit on both sides.
// Each meeting of two table ends sits directly under an outlet.
function power(b: Build, x: number, z: number, w: number) {
  b.box(x, 2.541, z, w - 0.376, 0.101, 0.372, white);
  for (const s of [-1, 1]) {
    b.box(
      x,
      2.504,
      z + s * 0.144,
      w - 0.389,
      0.036,
      0.156,
      0xe2dfd7,
      0,
      -s * 0.448,
    );
  }
  for (let j = 0; j < Math.round(w / 1.524); j++) {
    const a = x - w * 0.5 + (j + 0.5) * 1.524;
    for (const s of [-1, 1])
      b.shape(
        plate,
        a,
        2.482,
        z + s * 0.154,
        0.129,
        0.09,
        1,
        0xffffff,
        s === 1 ? 0 : pi,
        pi / 2 - 0.448,
        0,
        powerPoint(),
      );
    b.box(a + 0.268, 2.477, z, 0.052, 0.058, 0.051, 0x977257, 0, 0.135);
    b.box(a - 0.276, 2.473, z, 0.069, 0.041, 0.048, 0x858481, 0, -0.217);
  }
  for (const s of [-1, 1]) {
    const u = x + s * (w / 2 - 0.449);
    b.box(u, 3.074, z, 0.094, 0.968, 0.102, white);
    b.box(u + 0.115, 3.067, z, 0.019, 1.002, 0.019, 0x976947);
  }
}
function studioTables(
  b: Build,
  tables: {
    x: number;
    z: number;
    w: number;
    d: number;
    turned: boolean;
    chairs: { x: number; z: number; yaw: number }[];
    finish: string;
  }[],
) {
  for (const { x, z, w, d, chairs } of tables) {
    for (let i = 0; i < Math.round(w / 1.524); i++)
      bench(b, x - w / 2 + 0.762 + 1.524 * i, z, 1.524, d, carbon);
    for (const c of chairs) chair(b, c);
    power(b, x, z, w);
  }
}
function overhead(b: Build, start: number, end: number, ducts: number[]) {
  // The LED runs float beneath a pair of services. The rows nearest
  // the connecting door end before the folding wall's head track.
  for (const z of [0.927, 3.536, 6.326, 9.167, 12.087, 14.767, 17.133]) {
    const w = end - start;
    strip(b, (start + end) / 2, 3.098, z, w);
    for (const x of ducts) b.box(x, 3.378, z, 0.013, 0.405, 0.013, aluminium);
    b.box((start + end) / 2, 3.223, z + 0.332, w, 0.022, 0.022, 0x975c37);
  }
  for (const x of ducts) {
    b.box(x, 3.436, 9.201, 0.357, 0.264, 17.798, white);
    for (const z of [2.803, 8.216, 13.913]) {
      b.box(x, 3.287, z, 0.312, 0.04, 0.633, 0xaaa9a3);
      for (const p of [-0.08, 0, 0.08])
        b.box(x + p, 3.267, z, 0.022, 0.011, 0.597, 0x666667);
    }
  }
}
function tallCabinets(
  b: Build,
  x0: number,
  x1: number,
  z: number,
  n: number,
  s = 1,
) {
  const w = (x1 - x0) / n;
  b.box((x0 + x1) / 2, 0.956, z, x1 - x0, 1.824, 0.486, 0x37363b);
  for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * w;
    b.box(
      x,
      0.976,
      z + s * 0.263,
      w - 0.016,
      1.779,
      0.041,
      0x45454c,
      0,
      0,
      0,
      t.painted,
    );
    b.box(x + w * 0.38, 0.999, z + s * 0.313, 0.025, 0.241, 0.069, 0x26262a);
    b.box(x - w * 0.341, 1.518, z + s * 0.287, 0.081, 0.027, 0.012, 0xbab6a8);
  }
}
function tray(b: Build, x: number, y: number, z: number, w: number, face = 1) {
  b.box(x, y, z, w + 0.065, 1.737, 0.067, aluminium);
  b.box(x, y, z + 0.04 * face, w, 1.662, 0.026, 0xe5e5de, 0, 0, 0, t.painted);
  b.box(x, y - 0.863, z + 0.091 * face, w + 0.044, 0.036, 0.129, 0x9a9998);
}
function cart(b: Build, x: number, z: number, angle: number, w = 1.978) {
  const sign = Math.sin(angle);
  display(b, x, 1.558, z, angle, w);
  b.box(x - 0.116 * sign, 0.856, z, 0.113, 1.456, 0.094, 0x242426);
  for (const s of [-1, 1]) {
    b.box(x, 0.138, z + s * 0.608, 0.58, 0.057, 0.046, carbon);
    for (const k of [-1, 1]) wheels(b, x + k * 0.264, z + s * 0.608);
  }
  b.box(x - 0.115 * sign, 0.16, z, 0.085, 0.059, 1.211, carbon);
  b.contact(x, z, 0.822, 1.536, 0.013);
}
function lettering(b: Build) {
  b.panel(
    7.139,
    1.704,
    22.666,
    4.754,
    2.724,
    0,
    (g, w, h) => {
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "#af2525ef";
      g.font = h * 0.167 + "px Arial";
      g.fillText("PEARL SULLIVAN", w * 0.499, h * 0.132, w * 0.961);
      g.font = h * 0.444 + "px Arial";
      g.fillStyle = "#e1ded7ca";
      g.fillText("IDEAs", w * 0.497, h * 0.464, w * 0.971);
      g.clearRect(0, h * 0.39, w, h * 0.174);
      g.font = h * 0.032 + "px Arial";
      g.fillStyle = "#e1ddd1ae";
      for (let i = 0; i < 5; i++) {
        g.fillText(
          "Waterloo Engineering Civil Systems Design Electrical Chemical Environmental Mechanical Software ".repeat(
            2,
          ),
          w * 0.5,
          h * (0.404 + i * 0.033),
          w * 0.949,
        );
      }
      g.fillStyle = "#ddd9cfc4";
      g.font = h * 0.345 + "px Arial";
      g.fillText("CLINIC", w * 0.499, h * 0.854, w * 0.951);
    },
    768,
  );
}
function mainBay(b: Build) {
  b.floor(
    [
      [0.071, 0.009],
      [21.803, 0.009],
      [21.803, 15.526],
      [20.927, 15.526],
      [20.927, 18.813],
      [9.672, 18.813],
      [9.672, 22.641],
      [-1.341, 22.641],
      [-1.341, 12.742],
      [0.071, 12.742],
    ],
    0.009,
    t.quartz,
  );
  studioTables(b, wide.tables);
  overhead(b, 0.47, 20.957, [1.217, 7.868, 14.992, 20.514]);
  for (const z of [19.107, 21.371]) strip(b, 4.134, 3.106, z, 9.991);
  strip(b, 11.586, 3.128, 21.037, 3.263, pi / 2);
  tallCabinets(b, 13.499, 21.286, 0.367, 11);
  tallCabinets(b, 9.678, 20.634, 18.482, 14, -1);
  // The maker storage on the short wall is behind darkened sliding glass.
  b.box(-1.051, 1.234, 17.912, 0.39, 2.461, 4.778, carbon);
  for (const z of [16.145, 17.333, 18.521, 19.709])
    b.box(-0.823, 1.234, z, 0.064, 2.352, 1.148, 0x26333a, 0, 0, 0, t.painted);
  for (const y of [0.315, 2.215])
    b.box(-0.781, y, 17.912, 0.033, 0.058, 4.762, aluminium);
  b.panel(-0.778, 1.48, 17.912, 4.183, 0.428, pi / 2, (g, w, h) => {
    g.font = h * 0.64 + "px Arial";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#ded9cd97";
    g.fillText("Maker Space", w / 2, h * 0.51, w * 0.97);
  });
  for (const x of [6.005, 8.633, 11.292]) tray(b, x, 0.986, 0.138, 2.544);
  b.box(0.183, 1.49, 5.802, 0.049, 2.115, 10.293, 0xd4d3ce);
  for (const z of [2.345, 5.794, 9.243])
    b.box(0.219, 1.491, z, 0.036, 2.058, 3.422, 0xe9e8df, 0, 0, 0, t.painted);
  b.box(0.26, 0.471, 5.78, 0.163, 0.045, 10.299, aluminium);
  wallClock(b, 0.193, 2.797, 7.357, pi / 2);
  lectern(b, 1.416, 0.009, 10.842, pi / 2);
  cart(b, 21.333, 6.533, -pi / 2);
  // Sliding acoustic seals on the folded partition. A kick plate protects
  // the lower metre on either side of the retractable panels.
  b.box(21.678, 0.508, 7.749, 0.031, 0.985, 14.232, 0xaaa59b);
  b.box(21.925, 0.508, 7.749, 0.034, 0.985, 14.232, 0xaaa59b);
  for (const y of [0.049, 1.009, 2.152, 3.311])
    b.box(21.803, y, 7.749, 0.291, 0.031, 14.226, 0x666568);
  for (const z of [2.973, 5.361, 7.749, 10.137, 12.525])
    b.box(21.803, 1.751, z, 0.289, 3.429, 0.014, 0x6e6860);
  lettering(b);
}
function rig(b: Build, x: number) {
  // Aluminum extrusions clamped together through vermilion corner plates.
  // Keep each post on the narrow dashed axis beside the open door.
  const red = 0xad3723;
  for (const z of [19.213, 20.565]) {
    b.box(x, 1.116, z, 0.105, 2.229, 0.096, aluminium, 0, 0, 0, t.zinc);
    b.box(x, 0.049, z, 0.221, 0.075, 0.179, 0x8e8983);
    for (const k of [-1, 1])
      b.box(x + k * 0.031, 1.108, z + 0.049, 0.006, 2.018, 0.009, 0x646460);
    const s = z > 20 ? -1 : 1;
    for (const side of [-1, 1]) {
      b.box(x + side * 0.059, 2.188, z + s * 0.043, 0.014, 0.154, 0.191, red);
      b.box(
        x + side * 0.058,
        2.101,
        z + s * 0.057,
        0.01,
        0.051,
        0.183,
        red,
        0,
        s * -0.747,
      );
      for (const j of [-1, 1])
        b.box(
          x + side * 0.069,
          2.213,
          z + s * 0.043 + j * 0.059,
          0.018,
          0.024,
          0.024,
          aluminium,
        );
    }
  }
  b.box(x, 2.186, 19.889, 0.103, 0.091, 1.256, aluminium, 0, 0, 0, t.zinc);
}
function narrowBay(b: Build) {
  b.floor(
    [
      [21.803, 0.009],
      [31.016, 0.009],
      [31.016, 23.193],
      [20.927, 23.193],
      [20.927, 15.526],
      [21.803, 15.526],
    ],
    0.009,
    t.quartz,
  );
  studioTables(b, narrow.tables);
  overhead(b, 22.242, 30.401, [22.617, 28.821]);
  for (const z of [19.085, 21.417]) strip(b, 26.017, 3.102, z, 8.347);
  for (const x of rigStations) rig(b, x);
  b.box(26.12, 0.46, 0.362, 7.422, 0.884, 0.57, 0x565453);
  b.box(26.121, 0.936, 0.37, 7.493, 0.072, 0.607, 0xffffff, 0, 0, 0, maple());
  for (let i = 0; i < 10; i++) {
    const x = 22.796 + 0.739 * i;
    b.box(x, 0.477, 0.675, 0.727, 0.808, 0.042, 0xaaa69f);
    b.box(x + 0.217, 0.795, 0.727, 0.19, 0.024, 0.061, carbon);
  }
  tray(b, 26.12, 1.931, 0.139, 5.412);
  b.box(21.359, 0.424, 19.809, 0.626, 0.82, 2.761, 0x817f7c);
  b.box(21.353, 0.875, 19.816, 0.674, 0.086, 2.818, aluminium);
  b.box(21.396, 0.924, 19.467, 0.449, 0.018, 0.62, 0x666462);
  b.box(21.134, 1.078, 19.478, 0.038, 0.36, 0.038, aluminium);
  b.box(21.235, 1.247, 19.478, 0.23, 0.032, 0.042, aluminium);
  b.box(21.336, 1.199, 19.478, 0.03, 0.064, 0.036, aluminium);
  lectern(b, 29.394, 0.009, 7.912, -pi / 2);
  wallClock(b, 21.058, 2.764, 18.654, pi / 2);
}
function assemblyRoom(b: Build) {
  b.floor(
    [
      [-10.607, -2.955],
      [-5.918, -2.955],
      [-5.918, -7.553],
      [7.227, -7.553],
      [7.227, -2.94],
      [10.116, -2.94],
      [10.116, 0.009],
      [-10.607, 0.009],
    ],
    0.009,
    t.quartz,
  );
  for (const [z, a, c] of [
    [-1.62, -10.186, 9.638],
    [-3.919, -5.483, 6.81],
    [-6.147, -5.477, 6.79],
  ])
    strip(b, (a + c) / 2, 3.101, z, c - a);
  for (const x of [-4.173, -1.129, 1.923, 4.963]) {
    b.box(x, 3.391, -3.744, 0.185, 0.295, 7.203, white);
    b.box(x - 0.252, 3.309, -3.742, 0.031, 0.032, 7.22, aluminium);
  }
  for (const table of meeting.tables) {
    const { x, z, w, d, chairs } = table;
    for (const k of [-1, 1])
      bench(b, x + k * w * 0.25, z, w * 0.5, d, 0x244665);
    for (const c of chairs) chair(b, c);
  }
  // Maple repair benches on blue steel storage, and the sink beside
  // the locked stores. One small parts case stays open on the bench.
  b.box(-0.041, 0.46, -6.942, 7.714, 0.892, 0.651, 0x1e4760);
  b.box(-0.039, 0.944, -6.939, 7.791, 0.08, 0.681, 0xffffff, 0, 0, 0, maple());
  for (let k = 0; k < 9; k++) {
    const x = -3.43 + k * 0.851;
    b.box(x, 0.473, -6.603, 0.844, 0.817, 0.029, 0x285371);
    b.box(x - 0.271, 0.793, -6.564, 0.19, 0.027, 0.051, aluminium);
  }
  b.box(-5.547, 0.468, -4.693, 0.546, 0.914, 2.429, 0x244761);
  b.box(-5.544, 0.953, -4.693, 0.608, 0.052, 2.451, aluminium);
  b.box(-5.532, 0.983, -4.172, 0.409, 0.009, 0.709, 0x747572);
  b.box(-5.756, 1.171, -4.18, 0.034, 0.394, 0.036, aluminium);
  b.box(-5.642, 1.371, -4.18, 0.24, 0.034, 0.041, aluminium);
  b.box(-2.657, 1.102, -6.934, 0.648, 0.24, 0.426, carbon);
  b.box(-2.661, 1.341, -7.184, 0.634, 0.413, 0.074, carbon, -0.02, -0.317);
  for (const s of [-1, 1])
    b.box(-2.657 + 0.233 * s, 1.161, -6.702, 0.051, 0.099, 0.052, aluminium);
  for (const x of [0.593, 1.398, 2.206]) {
    b.box(x, 1.119, -6.903, 0.666, 0.265, 0.451, 0x34363a);
    for (const y of [1.043, 1.131, 1.219])
      b.box(x, y, -6.671, 0.644, 0.075, 0.029, 0xabb2ad);
  }
  wallClock(b, 6.379, 2.579, -0.101, pi);
}
export function engineeringGround(world: World | Build) {
  for (const [id, draw, x, z, range] of [
    ["1427", mainBay, 10.86, 10.492, 34],
    ["1437", narrowBay, 26.414, 10.734, 38],
    ["1401", assemblyRoom, 0.226, -3.821, 32],
  ] satisfies [string, (b: Build) => void, number, number, number][]) {
    const b = new Build(Infinity);
    draw(b);
    addRoom(world, b, lab, "E7 " + id, x, z, range);
  }
}
