import type { ringPaving } from "./ring-paving.ts";
import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { gatewayGardens } from "./north-gardens.ts";
import { canvas, PI, textures as t } from "./build.ts";
import { northGrade } from "./north-grade.ts";
import {
  frame,
  post,
  northStop,
  board,
  badge,
  ringLamp,
} from "./north-fixtures.ts";

// The old crossing is offset west of the R walk. Its west end shortens
// at the shoulder return. One strip carries all six weathered colours.
function crossing(b: Build, p: ReturnType<typeof ringPaving>) {
  const m = p.white.clone();
  m.map = canvas(64, 8, (g, w, h) => {
    const colours = [
      "#ad7473",
      "#c79270",
      "#c8b675",
      "#829e7b",
      "#738f98",
      "#867887",
    ];
    g.fillStyle = "#e5e1d3";
    g.fillRect(0, 0, w, h);
    colours.forEach((color, i) => {
      g.fillStyle = color;
      g.fillRect(5 + i * 9, 0, 9, h);
    });
  });
  const row = (
    z: number,
    l = z,
    r = z,
  ): [[number, number], [number, number]] => [
    [-11.923 + 0.0151 * (l + 379.215), l],
    [-10.302 + 0.0089 * (r + 379.215), r],
  ];
  const rows = [
    row(-379.215),
    row(-375.6),
    row(-371.84),
    row(-370.01),
    row(0, -368.759, -367.357),
  ];
  for (let i = 1; i < rows.length; i++) {
    const strip = [...rows[i - 1], ...rows[i].slice().reverse()];
    b.face(
      strip.map(([x, z]) => [x, (northGrade(x, z) ?? 0) + 0.026, z]),
      m,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      [0, 2, 1, 0, 3, 2],
    );
  }
}

function direction(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#151819";
  g.fillRect(0, 0, w, h);
  for (const [j, side, lot] of [
    [0, "West", "M"],
    [1, "East", "N"],
  ] satisfies [number, string, string][]) {
    const y = h * (0.186 + j * 0.46);
    g.fillStyle = "#eeb64e";
    g.beginPath();
    g.moveTo(w * (j ? 0.127 : 0.078), y - h * 0.075);
    g.lineTo(w * (j ? 0.067 : 0.138), y);
    g.lineTo(w * (j ? 0.127 : 0.078), y + h * 0.075);
    g.fill();
    g.fillStyle = "#f2f1e8";
    g.font = "bold " + w * 0.057 + "px Arial";
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillText("Ring Rd. - " + side, w * 0.198, y);
    g.fillText("Visitor Parking", w * 0.198, y + h * 0.186);
    badge(g, w * 0.664, y + h * 0.184, w * 0.041);
    g.textAlign = "left";
    g.fillText(lot, w * 0.719, y + h * 0.188);
  }
}
export function keepRight(
  b: Build,
  x: number,
  z: number,
  a: number,
  y = northGrade(x, z) ?? 0,
) {
  const at = frame(x, z, a);
  b.box(x, y + 0.97, z, 0.041, 1.94, 0.051, 0x949592, a);
  const [f, g] = at(0, 0.031);
  b.box(f, y + 1.654, g, 0.451, 0.697, 0.016, 0x878c89, a);
  const [u, v] = at(0, 0.047);
  b.panel(
    u,
    y + 1.654,
    v,
    0.447,
    0.693,
    a,
    (g, w, h) => {
      g.fillStyle = "#efede5";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#14181b";
      g.scale(w, h);
      g.fillRect(0.11, 0.11, 0.24, 0.232);
      g.beginPath();
      g.moveTo(0.11, 0.34);
      g.lineTo(0.35, 0.34);
      g.lineTo(0.11, 0.569);
      g.fill();
      g.beginPath();
      g.moveTo(0.29, 0.919);
      g.bezierCurveTo(0.291, 0.68, 0.688, 0.615, 0.692, 0.267);
      g.lineWidth = 0.109;
      g.strokeStyle = "#14181b";
      g.stroke();
      g.beginPath();
      g.moveTo(0.49, 0.29);
      g.lineTo(0.705, 0.076);
      g.lineTo(0.842, 0.304);
      g.fill();
    },
    80,
  );
  post(b, x, z, 0.035, 2.022, y);
}
// Exposed aggregate bins have a narrow toe, clipped corners and a
// recessed planting shelf. Keep clear of both doors of the 30.
const planters = [
  [-4.421, -366.384],
  [5.119, -366.309],
  [14.064, -366.215],
];
function bin(b: Build, x: number, z: number) {
  const at = frame(x, z, -0.006);
  // The clockwise rim as seen from the pavement, starting at the
  // western end of the long face. The inside edge returns to the soil.
  function ring(w: number, d: number, c: number, h: number) {
    return [
      [-w + c, -d],
      [w - c, -d],
      [w, -d + c],
      [w, d - c],
      [w - c, d],
      [-w + c, d],
      [-w, d - c],
      [-w, -d + c],
    ].map(([u, v]) => {
      const [r, s] = at(u, v);
      return [r, h, s];
    });
  }
  const lower = ring(0.599, 0.389, 0.025, 0.071);
  const outer = ring(0.641, 0.424, 0.028, 0.647);
  const inner = ring(0.58, 0.363, 0.021, 0.647);
  const soil = ring(0.579, 0.362, 0.021, 0.609);
  b.box(x, 0.06, z, 1.09, 0.069, 0.702, 0x514941, -0.006);
  function strip(inside: number[][], outside: number[][]) {
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      const face = [inside[i], outside[i], outside[j], inside[j]];
      b.face(
        face,
        t.pebbled,
        face.map(([u, h, v]) => [u + v * 0.71, h + u * 0.19 - v * 0.412]),
      );
    }
  }
  strip(lower, outer);
  strip(outer, inner);
  strip(inner, soil);
  b.floor(
    soil.map(([a, , c]) => [a, c]),
    0.609,
    t.humus,
  );
  b.contact(x, z, 1.76, 1.237, 0.042, -0.006);
  b.walls.between(-0.053, 0.684).rect(x, z, 1.276, 0.842, false);
}
function matthewsStop(b: Build) {
  // The Hallman stop has a small placard on a timber stake instead of
  // the broad blue platform flags at University of Waterloo station.
  const x = 12.949,
    z = -365.955,
    a = PI + 0.016;
  b.box(x, 1.527, z, 0.092, 3.078, 0.084, 0xa68257, a);
  b.box(x, 2.074, z - 0.048, 0.314, 0.486, 0.016, 0x999c98, a);
  b.panel(
    x,
    2.074,
    z - 0.064,
    0.309,
    0.479,
    a,
    (g, w, h) => {
      g.fillStyle = "#efeee6";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#384f67";
      g.textAlign = "center";
      g.font = "bold 20px Arial";
      g.fillText("BUS", w / 2, 35);
      g.fillText("STOP", w / 2, 56);
      g.font = "bold 12px Arial";
      g.fillText("30   2519", w / 2, h - 12);
    },
    64,
  );
  post(b, x, z, 0.063, 3.06);
}
function speed(b: Build, p: ReturnType<typeof ringPaving>) {
  const x = -18.476,
    z = -380.196,
    a = PI * 0.5 + 0.006,
    y = northGrade(x, z) ?? 0;
  p.slab(
    [
      [-19.51, -379.722],
      [-19.504, -380.719],
      [-17.303, -380.715],
      [-17.309, -379.73],
    ],
    t.path,
    0.028,
  );
  b.box(x, y + 1.23, z, 0.054, 2.45, 0.053, 0x949892, a);
  b.box(x + 0.032, y + 2.115, z, 0.599, 0.845, 0.025, 0x797d79, a);
  b.panel(
    x + 0.051,
    y + 2.115,
    z,
    0.59,
    0.839,
    a,
    (g, w, h) => {
      g.fillStyle = "#efeee6";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#151719";
      g.textAlign = "center";
      g.font = "bold 14px Arial";
      g.fillText("MAXIMUM", w * 0.5, 17);
      g.font = "bold 72px Arial";
      g.fillText("40", w * 0.5, 84, w - 7);
      g.fillRect(0, h - 29, w, 29);
      g.fillStyle = "#efeee6";
      g.font = "bold 23px Arial";
      g.fillText("km/h", w * 0.5, h - 7);
    },
    88,
  );
  post(b, x, z, 0.047, 2.519);
}
function forecourt(b: Build) {
  board(b, 9.31, -362.055, PI + 0.026, 2.267, 1.042, direction);
  for (const [x, z] of planters) bin(b, x, z);
  // Concrete bench feet carry a timber seat and two pitched back rails.
  for (const [x, z] of [
    [-3.907, -362.908],
    [4.397, -363.162],
    [15.206, -363.471],
  ]) {
    for (const s of [-0.628, 0.628]) {
      b.box(x + s, 0.213, z, 0.132, 0.426, 0.401, 0xa19c8c);
      b.box(x + s, 0.581, z + 0.201, 0.068, 0.611, 0.053, 0x434946, 0, 0.127);
    }
    b.box(x, 0.458, z, 1.924, 0.072, 0.432, 0x8e8166);
    b.box(x, 0.706, z + 0.19, 1.922, 0.11, 0.037, 0x8e8166, 0, 0.127);
    b.box(x, 0.842, z + 0.207, 1.922, 0.11, 0.037, 0x9b8e72, 0, 0.127);
    b.walls.below(0.9).rect(x, z, 1.924, 0.443, false);
  }
}
function avenues(data: Campus) {
  for (const tree of data.trees) {
    const [x, z] = tree;
    if (x === 17.22 && z === -396.19)
      tree.splice(0, 5, 14.69, -394.93, 0, 0.688, 2.81);
    if (x === 12.57 && z === -422.59)
      tree.splice(0, 5, -3.065, -398.731, 0, 0.37, 1.13);
    if (x === 16.16 && z === -424.73)
      tree.splice(0, 5, -3.18, -417.21, 0, 0.407, 2.41);
    if (x === 14.13 && z === -434.24)
      tree.splice(0, 5, 33.91, -393.6, 0, 0.359, 5.81);
    if (x === 39.51 && z === -353.99)
      tree.splice(0, 5, 42.454, -354.02, 0, 0.445, 3.41);
  }
  data.trees.push(
    [-4.21, -361.454, 1, 0.307, 3.197],
    [6.706, -361.707, 1, 0.332, 1.048],
    [10.397, -361.837, 1, 0.29, 5.052],
    [15.61, -361.996, 1, 0.357, 0.449],
  );
}
export function gatewayDetails(
  b: Build,
  data: Campus,
  p: ReturnType<typeof ringPaving>,
) {
  crossing(b, p);
  northStop(b, -14.22, -369.785, -PI / 2);
  northStop(b, 42.704, -379.963, PI / 2);
  northStop(b, 0.28, -386.19, PI);
  northStop(b, 12.22, -386.765, PI);
  keepRight(b, 14.693, -383.207, 0.512);
  ringLamp(b, -6.071, -380.793, -1.54);
  ringLamp(b, 32.157, -385.09, -1.487);
  ringLamp(b, 54.181, -383.428, -1.55);
  forecourt(b);
  matthewsStop(b);
  speed(b, p);
  gatewayGardens(b, p);
  avenues(data);
}
