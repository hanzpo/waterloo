import type { World } from "./world.ts";
import * as T from "three";
import { Build, canvas, textures as t } from "./build.ts";
import { gear, conference, commons } from "./design-gear-floor.ts";
import {
  addRoom,
  strip,
  ceiling,
  diffuser,
  display,
  wallClock,
} from "./engineering-furniture.ts";
import { studyTables } from "./engineering-study.ts";
import { stackingSeat } from "./design-teach.ts";

const turn = Math.PI / 2,
  frame = 0x383638,
  casework = 0x222224,
  nickel = 0x928e8a;
const face = new T.PlaneGeometry();
const mouse = new T.SphereGeometry(1, 6, 3, 0, 2 * Math.PI, 0, Math.PI * 0.558);
let keyboard: T.MeshStandardMaterial, desktop: T.MeshBasicMaterial;
// The display face and keycaps are two small atlases for all 64 stations.
// The housing, sloped foot, upright, side profile and cable tray have depth.
function hardware() {
  if (keyboard) return;
  const keys = canvas(256, 96, (g) => {
    g.fillStyle = "#242427";
    g.fillRect(0, 0, 256, 96);
    for (const [x, n] of [
      [4, 15],
      [165, 3],
      [204, 4],
    ]) {
      for (let r = 0; r < 6; r++) {
        for (let k = 0; k < n; k++) {
          if (
            (r === 5 && n === 15 && k > 2 && k < 9) ||
            (x === 165 && r === 3) ||
            (x === 165 && r === 4 && k !== 1)
          )
            continue;
          const y = r === 0 ? 3 : r * 13 + 11,
            u = x + k * (x === 4 ? 10.5 : 12),
            w = r === 5 && n === 15 && k === 2 ? 72 : x === 4 ? 9 : 10;
          g.fillStyle = "#434348";
          g.fillRect(u, y, w, 11);
          g.fillStyle = "#686967";
          g.fillRect(u, y, w, 1);
          g.fillStyle = "#bcbdc2";
          g.fillRect(u + 2, y + 2, 2, 2);
        }
      }
    }
  });
  keyboard = new T.MeshStandardMaterial({ map: keys, roughness: 0.68 });
  const map = canvas(256, 144, (g, w, h) => {
    g.fillStyle = "#1a3150";
    g.fillRect(0, 0, w, h);
    for (const [x, y, r, c] of [
      [154, 156, 235, "#25395e"],
      [191, 165, 194, "#334a7c"],
      [277, 160, 168, "#65649c"],
      [261, 169, 146, "#ae798b"],
      [248, 192, 144, "#df9468"],
      [101, 225, 132, "#302b47"],
      [218, 237, 155, "#213551"],
    ] satisfies [number, number, number, string][]) {
      g.beginPath();
      g.arc(x, y, r, 0, 2 * Math.PI);
      g.fillStyle = c;
      g.fill();
    }
    g.fillStyle = "#f2ecdc";
    g.fillRect(15, 19, 16, 3);
    g.font = "bold 8px Arial";
    g.fillText("WATERLOO", 15, 34);
    g.fillStyle = "#ffc952";
    g.fillRect(15, 36, 52, 2);
    g.fillStyle = "#f2ecdc";
    g.font = "7px Arial";
    g.fillText("Engineering Computing", 15, 125);
  });
  desktop = new T.MeshBasicMaterial({ map });
}
function terminal(
  b: Build,
  { x, z, yaw: a }: { x: number; z: number; yaw: number },
  lit: boolean,
) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const unit = (
    u: number,
    v: number,
    h: number,
    w: number,
    H: number,
    d: number,
    m: number,
    tilt = 0,
  ) => b.box(x + c * u + s * v, h, z - s * u + c * v, w, H, d, m, a, tilt);
  unit(0, 0.823, 0.774, 0.252, 0.022, 0.158, 0x313036);
  unit(0, 0.875, 0.912, 0.061, 0.288, 0.048, frame, -0.096);
  unit(0, 0.792, 1.07, 0.606, 0.356, 0.044, casework, 0.035);
  unit(0, 0.817, 1.016, 0.277, 0.21, 0.044, frame, 0.035);
  b.shape(
    face,
    x + s * 0.767,
    1.077,
    z + c * 0.767,
    0.585,
    0.329,
    1,
    lit ? 0x969fac : 0x171e25,
    a + Math.PI,
    -0.035,
    0,
    lit ? desktop : t.painted,
  );
  unit(-0.017, 0.479, 0.778, 0.44, 0.026, 0.169, casework, 0.06);
  b.shape(
    face,
    x - c * 0.017 + s * 0.479,
    0.793,
    z + s * 0.017 + c * 0.479,
    0.432,
    0.16,
    1,
    0xffffff,
    a + Math.PI,
    -turn - 0.06,
    0,
    keyboard,
  );
  b.shape(
    mouse,
    x - c * 0.314 + s * 0.495,
    0.768,
    z + s * 0.314 + c * 0.495,
    0.034,
    0.028,
    0.057,
    casework,
    a - 0.045,
  );
}
function bench(
  b: Build,
  {
    x,
    z,
    d,
    w,
    turned,
    chairs,
    places,
    laptop,
  }: {
    x: number;
    z: number;
    d: number;
    w: number;
    turned: boolean;
    chairs: { x: number; z: number; yaw: number }[];
    places: number;
    laptop: boolean;
  },
  index: number,
) {
  const a = turned ? -turn : 0;
  const piece = (
    u: number,
    v: number,
    y: number,
    width: number,
    depth: number,
    h: number,
    c: number,
  ) =>
    b.box(
      turned ? x - v : x + u,
      y,
      turned ? z + u : z + v,
      width,
      h,
      depth,
      c,
      a,
    );
  const double = d > 1;
  const n = Math.ceil(places / 2),
    step = w / n;
  // Black reveals, paired plinths, cable grommets and alternating
  // warm and grey laminate tops along the Commons window benches.
  for (let j = 0; j < n; j++) {
    const u = step * (j + 0.5) - w / 2;
    const tone = laptop && turned ? 0xbd6847 : laptop ? 0xbeb6ac : 0xbfb4a9;
    piece(u, 0, 0.741, step - 0.008, d, 0.044, tone);
    piece(u, 0, 0.713, step - 0.014, d - 0.008, 0.018, frame);
    piece(u, 0, 0.646, step - 0.038, 0.128, 0.124, frame);
    for (const end of [-1, 1]) {
      const f = u + end * (step / 2 - 0.094);
      piece(f, 0, 0.384, 0.066, d * 0.37, 0.668, frame);
      piece(f, 0, 0.031, 0.09, d * 0.91, 0.054, casework);
    }
    if (laptop) {
      const v = double ? 0 : -0.235;
      piece(u, v, 0.767, 0.244, 0.133, 0.009, frame);
      for (const end of [-1, 1])
        piece(u + end * 0.068, v, 0.773, 0.082, 0.103, 0.008, casework);
    }
  }
  b.contact(x, z, w + 0.373, d + 0.384, 0.009, a);
  for (const [j, c] of chairs.entries()) {
    stackingSeat(b, c);
    if (!laptop)
      terminal(
        b,
        c,
        (index * 5 + j) % 7 === 2 || (index === 0 && j > 11 && j % 2 === 1),
      );
  }
}
function pendant(b: Build, x: number, z: number, w: number, a = 0) {
  strip(b, x, 2.986, z, w, a);
  for (const s of [-1, 1]) {
    const d = s * (w / 2 - 0.168);
    b.box(
      x + Math.cos(a) * d,
      3.094,
      z - Math.sin(a) * d,
      0.011,
      0.145,
      0.011,
      nickel,
    );
  }
}
function meeting(b: Build) {
  studyTables(b, [conference]);
  display(b, 0.076, 1.641, 2.762, turn, 1.682);
  b.box(5.433, 1.604, 2.922, 0.036, 1.278, 2.94, nickel);
  b.box(5.411, 1.605, 2.922, 0.019, 1.217, 2.871, 0xe1e3dd);
  b.box(5.379, 0.983, 2.922, 0.11, 0.024, 2.213, nickel);
  wallClock(b, 5.428, 2.543, 2.774, -turn);
  b.box(2.748, 0.078, 0.237, 5.43, 0.156, 0.055, frame);
  b.box(2.747, 3.056, 0.344, 5.422, 0.116, 0.103, 0xc7c4bd);
  for (const z of [1.724, 3.922]) pendant(b, 2.657, z, 4.352);
  diffuser(b, 3.929, 3.134, 2.799);
  b.sign(5.169, 1.525, 5.453, 0.412, 0.134, 0, "E5 2103");
}
// The printer and flatbed scanner share a counter against room 2107.
// Inset drawers and output tray keep the silhouette distinct in profile.
function printing(b: Build) {
  const w = 0xd4d2c9;
  b.box(13.771, 0.373, 10.759, 1.331, 0.697, 0.543, 0x5b5756);
  b.box(13.77, 0.738, 10.772, 1.369, 0.042, 0.597, 0xaea497);
  for (const y of [0.211, 0.544]) {
    b.box(13.783, y, 11.04, 1.269, 0.319, 0.023, 0x9c9289);
    b.box(13.782, y + 0.097, 11.059, 0.205, 0.028, 0.031, frame);
  }
  b.box(14.114, 0.929, 10.832, 0.536, 0.331, 0.452, w);
  b.box(14.115, 0.848, 11.058, 0.489, 0.084, 0.019, 0x75736f);
  b.box(14.112, 1.155, 10.793, 0.544, 0.133, 0.336, frame);
  b.box(14.11, 1.12, 10.961, 0.374, 0.044, 0.152, 0x292828);
  b.box(14.114, 1.232, 10.826, 0.575, 0.055, 0.416, w);
  b.box(13.89, 1.196, 11.061, 0.164, 0.096, 0.088, casework, 0, -0.371);
  b.box(13.433, 0.812, 10.78, 0.54, 0.092, 0.396, frame);
  b.box(13.425, 0.88, 10.782, 0.536, 0.047, 0.39, 0x898888);
  b.box(13.435, 0.904, 10.678, 0.344, 0.016, 0.156, w);
  b.sign(13.753, 1.573, 10.477, 0.563, 0.151, 0, "E5 2108");
}
function commonsFit(b: Build) {
  hardware();
  printing(b);
  commons.tables.forEach((t, i) => bench(b, t, i));
  // Western glass and suspended lighting seen from the pair in 2113.
  b.box(4.283, 2.414, 24.809, 0.023, 0.311, 0.806, 0xd4d1cb);
  b.panel(
    4.268,
    2.414,
    24.809,
    0.804,
    0.309,
    -turn,
    (g, w, h) => {
      g.fillStyle = "#e0ded9";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#29292c";
      g.font = "bold " + h * 0.216 + "px Arial";
      g.fillText("Magna International", w * 0.082, h * 0.426, w * 0.836);
      g.fillText("Computer Commons", w * 0.082, h * 0.73, w * 0.836);
    },
    384,
  );
  // The recessed fire cabinet is in the core, to the left of the pair.
  b.box(2.943, 1.246, 22.809, 0.568, 0.873, 0.042, nickel);
  b.box(2.943, 1.246, 22.837, 0.478, 0.779, 0.022, 0x22262a);
  b.box(2.884, 1.186, 22.85, 0.138, 0.403, 0.019, 0x9f3129);
  b.box(3.131, 1.201, 22.881, 0.023, 0.171, 0.056, nickel);
  b.sign(17.234, 1.544, 7.507, 0.526, 0.167, Math.PI, "E5 2108");
  b.sign(15.891, 1.562, 5.527, 0.477, 0.133, 0, "E5 2133");
  wallClock(b, 22.938, 2.425, 22.201, -turn);
  // Side display on the pier has its short edge toward the eye of
  // a visitor at 2113. Its back clears the nearest desktop.
  display(b, 14.134, 2.135, 22.514, -turn, 0.896);
  for (const z of [13.471, 16.844, 20.09, 23.61, 26.137, 28.483]) {
    for (const x of [9.46, 13.05, 16.63, 20.215]) pendant(b, x, z, 3.506);
  }
  for (const z of [8.682, 11.522]) {
    for (const x of [16.394, 20.454]) pendant(b, x, z, 3.965);
  }
  for (const x of [5.99, 2.12])
    for (const z of [24.078, 27.841]) pendant(b, x, z, 3.296);
  for (const x of [10.253, 15.678, 21.243]) {
    for (const z of [15.089, 21.833, 27.322]) diffuser(b, x, 3.146, z);
  }
  // Drops of sunscreen leave the band beside the leftmost post
  // open to daylight and break up the glazing from the outside.
  for (const [x, w, d] of [
    [2.238, 3.914, 0.39],
    [5.165, 1.458, 0.89],
    [9.763, 6.896, 0.56],
    [17.166, 4.296, 1.692],
    [21.13, 3.228, 1.239],
  ]) {
    b.box(x, 3.066, 29.918, w, 0.105, 0.117, 0xaaa6a2);
    b.box(x, 3.021 - d / 2, 29.911, w - 0.036, d, 0.018, 0xe6e3dd);
    b.box(x, 3.027 - d, 29.911, w - 0.035, 0.041, 0.034, nickel);
  }
}
function passage(b: Build) {
  for (const x of [2.67, 6.604, 10.511, 14.449, 18.372, 22.289, 26.201])
    pendant(b, x, 6.384, 3.749);
  for (const x of [7.024, 10.515, 21.824, 24.66, 27.98])
    for (const z of [1.724, 3.922]) pendant(b, x, z, 2.039);
  pendant(b, 9.994, 9.997, 3.673, turn);
  // A roller blind and an exposed desk return behind each fixed side light.
  for (const [a, c] of [
    [5.59, 7.559],
    [8.757, 11.312],
    [23.389, 25.074],
    [27.234, 29.747],
  ]) {
    const x = (a + c) / 2,
      w = c - a;
    b.box(x, 3.037, 5.322, w, 0.093, 0.092, nickel);
    b.box(x, 2.429, 5.301, w - 0.062, 1.151, 0.017, 0xe2e1dc);
    b.box(x, 1.859, 5.301, w - 0.05, 0.028, 0.044, nickel);
    b.box(x, 0.738, 3.031, w - 0.224, 0.051, 0.737, 0xac8a6a);
    for (const end of [-1, 1])
      b.box(
        x + end * (w / 2 - 0.161),
        0.358,
        3.031,
        0.044,
        0.721,
        0.667,
        frame,
      );
    stackingSeat(b, { x: x - 0.061, z: 2.395, yaw: 0.113 });
  }
  b.sign(-0.24, 1.612, 14.827, 0.41, 0.137, -turn, "E5 2811A");
  b.sign(-0.266, 1.563, 21.331, 0.426, 0.144, -turn, "STAIR A");
  b.sign(-0.242, 1.615, 10.85, 0.335, 0.147, -turn, "2");
  b.sign(-0.242, 1.615, 13.641, 0.335, 0.147, -turn, "2");
  // The elevator lobby returns around the corner to the two doors in
  // 2814. The shared ceiling stops at the double-height workbays.
  ceiling(b, 0.042, 0.14, 29.77, 15.36, 3.164);
  ceiling(b, -0.014, 15.36, 23.525, 30.181, 3.164);
}
export function designGear(world: World | Build) {
  const lab = new Build(Infinity);
  commonsFit(lab);
  passage(lab);
  addRoom(world, lab, gear, "E5 2108", 14.058, 15.821, 33);
  const meetingRoom = new Build(Infinity);
  meeting(meetingRoom);
  addRoom(world, meetingRoom, gear, "E5 2103", 2.711, 2.675, 22);
}
