import type { Build } from "./build.ts";
import { MeshStandardMaterial, SphereGeometry } from "three";
import { canvas, PI, textures as t } from "./build.ts";
import { partition } from "./student-room.ts";
import { monitor } from "./library-stacks.ts";
import { computers } from "./library-main.ts";
import { serviceFront } from "./porter-fixed.ts";
import { pane } from "./door-joinery.ts";
import { handle } from "./interior-jambs.ts";
import { windowWall } from "./porter-interior.ts";
import { seminarDesk, troffer } from "./porter-teaching.ts";

const rail = 0x38393d,
  white = 0xe7e5d9;
// The Geospatial Centre's north offices have black head transoms. All
// panes stay fixed, including the two framed doors on the office line.
function northOffices(b: Build, h: number) {
  partition(b, [78.348, 165.409], [78.348, 168.952], h, white, 0.142);
  partition(b, [82.93, 165.409], [82.93, 168.839], h, white, 0.075);
  serviceFront(b, h, 0, 168.911, 74.949, 78.276, [[77.717, 1.046, 1]]);
  const z = 168.839;
  b.walls.add([78.419, z], [86.373, z], 0.049);
  b.box(82.396, (h + 2.81) / 2, z, 7.955, h - 2.81, 0.104, white);
  const posts = [
    78.454, 79.39, 80.297, 81.301, 82.106, 82.93, 83.083, 84.053, 85.166,
    86.316,
  ];
  for (const x of posts) b.box(x, 1.405, z, 0.066, 2.81, 0.1, rail);
  for (const y of [2.154, 2.777])
    b.box(82.396, y, z, 7.955, 0.064, 0.097, rail);
  pane(b, 82.396, 2.468, z, 7.864, 0.564, t.insideGlass);
  for (let i = 1; i < posts.length; i++) {
    const x = 0.5 * (posts[i] + posts[i - 1]),
      w = posts[i] - posts[i - 1] - 0.066;
    const door = i === 3 || i === 7;
    const sill = door ? 0.121 : 0.855;
    if (door) {
      for (const s of [-1, 1])
        b.box(x + s * (w / 2 - 0.029), 1.063, z, 0.049, 2.105, 0.061, rail);
      handle(
        b,
        x + (i === 3 ? -1 : 1) * (w / 2 - 0.071),
        1.034,
        z + 0.029,
        0,
        i === 3 ? 1 : -1,
      );
      b.box(x, 2.072, z, w - 0.109, 0.088, 0.057, rail);
      b.box(x, 0.062, z, w - 0.018, 0.115, 0.058, rail);
    } else {
      b.box(x, sill / 2, z, w, sill, 0.065, 0xb8b6ac);
      b.box(x, sill, z, w, 0.053, 0.088, rail);
    }
    pane(
      b,
      x,
      (2.119 + sill) / 2,
      z,
      w - (door ? 0.11 : 0),
      2.119 - sill,
      t.insideGlass,
    );
  }
  for (const x of [80.29, 84.228]) {
    b.box(x, 0.72, 167.036, 2.016, 0.082, 0.756, 0xb5a78d);
    for (const s of [-1, 1])
      b.box(x + s * 0.868, 0.351, 167.036, 0.058, 0.702, 0.663, 0x837e76);
  }
}

// A small teaching globe on the flat-file island. A few coastlines at
// this scale establish the stand's size next to the 4-drawer sections.
function globe(b: Build, x: number, z: number) {
  const globe = new SphereGeometry(0.245, 16, 10);
  const map = canvas(256, 128, (g, w, h) => {
    g.fillStyle = "#80a3a3";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#575e4c";
    g.fillStyle = "#ceb477";
    g.lineWidth = 0.7;
    for (const land of [
      [
        [1, 22],
        [22, 12],
        [39, 16],
        [85, 21],
        [79, 31],
        [69, 34],
        [61, 45],
        [65, 51],
        [58, 49],
        [53, 44],
        [44, 37],
        [33, 24],
        [22, 26],
        [10, 29],
      ],
      [
        [68, 52],
        [80, 54],
        [94, 65],
        [83, 77],
        [78, 91],
        [79, 102],
        [72, 93],
        [72, 78],
        [63, 65],
      ],
      [
        [110, 40],
        [129, 39],
        [144, 42],
        [153, 56],
        [159, 58],
        [152, 66],
        [147, 82],
        [138, 88],
        [131, 68],
        [116, 67],
        [104, 58],
      ],
      [
        [120, 38],
        [128, 28],
        [135, 18],
        [139, 22],
        [140, 28],
        [155, 15],
        [178, 12],
        [197, 15],
        [204, 11],
        [232, 15],
        [248, 19],
        [231, 24],
        [223, 33],
        [198, 32],
        [211, 38],
        [195, 43],
        [190, 56],
        [175, 52],
        [169, 56],
        [161, 46],
        [152, 43],
        [149, 37],
        [139, 36],
        [132, 39],
      ],
      [
        [209, 77],
        [219, 72],
        [226, 77],
        [233, 84],
        [229, 92],
        [215, 89],
        [206, 91],
        [203, 81],
      ],
      [
        [88, 10],
        [107, 8],
        [116, 12],
        [102, 21],
        [94, 25],
      ],
    ]) {
      g.beginPath();
      for (const [x, y] of land) g.lineTo(x, y);
      g.closePath();
      g.fill();
      g.stroke();
    }
    g.strokeStyle = "#6059455e";
    g.lineWidth = 0.65;
    for (let i = 0; i < 16; i++) g.strokeRect(i * 16, 0, 16, 128);
    for (let i = 0; i < 8; i++) g.strokeRect(0, i * 16, 256, 16);
  });
  const brass = 0xa4773b;
  b.pole(x, 1.103, z, 0.253, 0.043, brass, 0, 0, 0, t.zinc);
  b.pole(x, 1.255, z, 0.038, 0.305, brass, 0, 0, 0, t.zinc);
  b.shape(
    globe,
    x,
    1.642,
    z,
    1,
    1,
    1,
    0xffffff,
    0.8,
    0,
    -0.376,
    new MeshStandardMaterial({ map, roughness: 0.49 }),
  );
  let previous!: number[];
  for (let j = 0; j <= 12; j++) {
    const a = (j * PI) / 12 + 0.386;
    const p = [x + 0.277 * Math.sin(a), 1.642 + 0.277 * Math.cos(a), z];
    if (previous) b.tube(previous, p, 0.015, brass);
    previous = p;
  }
}

export function geospatial(b: Build, h: number) {
  northOffices(b, h);
  windowWall(b, -PI / 2, 168.894, 181.886, 0xb8c69d, 2.865);
  for (const z of [167.335, 170.383, 173.431, 176.479, 179.527])
    for (const x of [76.809, 80.467, 84.122]) troffer(b, x, z, 2.866);

  // Black map drawers, recessed base and broad overhanging worktop.
  b.box(79.416, 0.099, 173.856, 5.251, 0.198, 1.202, 0x272524);
  b.box(79.416, 0.59, 173.856, 5.348, 0.918, 1.241, 0x2a2928);
  b.box(
    79.416,
    1.067,
    173.856,
    5.416,
    0.05,
    1.281,
    0x272526,
    0,
    0,
    0,
    t.painted,
  );
  for (const x of [77.421, 78.75, 80.079, 81.408])
    for (let j = 0; j < 10; j++) {
      const y = 0.195 + j * 0.087;
      b.box(x, y, 174.489, 1.31, 0.08, 0.026, 0x363431);
      for (const s of [-1, 1])
        b.box(
          x + s * 0.453,
          y,
          174.521,
          0.111,
          0.023,
          0.036,
          0xb3a690,
          0,
          0,
          0,
          t.zinc,
        );
      b.box(x, y, 174.504, 0.128, 0.032, 0.007, 0xada391);
    }
  b.walls.rect(79.416, 173.856, 5.399, 1.257, false);
  for (const x of [76.91, 82.009])
    b.pole(x, 1.976, 173.27, 0.058, 1.792, 0xc6c1b5);
  globe(b, 81.591, 174.021);
  for (const z of [170.672, 172.432, 174.192, 175.952]) {
    b.box(85.066, 0.469, z, 1.204, 0.929, 1.739, 0x6a6053);
    b.box(85.066, 0.956, z, 1.231, 0.061, 1.762, 0xb8afa0);
    b.box(84.434, 0.818, z, 0.036, 0.058, 0.839, 0xb2a88f);
  }
  b.walls.rect(85.066, 173.312, 1.239, 7.076, false);
  seminarDesk(b, [80.681, 177.164, 0], 1.385, 1.221);
  seminarDesk(b, [82.075, 177.164, 0], 1.385, 1.221);
  computers(b, 82.765, 181.414, 6.594, PI, 4);
  b.box(76.61, 0.758, 179.29, 1.731, 0.079, 0.937, 0xb3a58c);
  b.box(76.601, 0.361, 179.331, 1.416, 0.718, 0.471, 0xafa595);
  b.walls.rect(76.619, 179.29, 1.721, 0.938, false);
  monitor(b, 76.63, 179.328, PI, 0.801);
}
// Three slopes of periodicals over the fixed cabinet. The small mastheads
// and spot illustrations are drawn here, independent of the current titles.
const issues = [
  ["ESSAYS", "#e8dfcb", "#312624", "#827555"],
  ["ARTS", "#f8f3eb", "#431638", "#b87471"],
  ["CITY", "#424546", "#d4af64", "#ded9ce"],
  ["FIELD", "#56888f", "#ece2ba", "#da9e26"],
  ["DESIGN", "#b53723", "#361a13", "#f9dcaa"],
  ["REVIEW", "#f8f6ef", "#323131", "#607a82"],
  ["CANADA", "#efe6d7", "#8c3f38", "#b15c3e"],
];
function covers(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  row: number,
) {
  const order = [
    [
      [0, 0],
      [1, 6],
      [2, 3],
      [3, 2],
      [5, 4],
      [6, 1],
      [11, 1],
      [12, 5],
      [18, 5],
      [19, 6],
      [20, 2],
      [21, 0],
      [22, 3],
      [28, 1],
    ],
    [
      [0, 4],
      [1, 5],
      [2, 0],
      [3, 6],
      [6, 2],
      [9, 1],
      [11, 4],
      [15, 0],
      [20, 1],
      [22, 3],
      [26, 6],
    ],
    [
      [0, 6],
      [1, 1],
      [2, 2],
      [3, 3],
      [4, 5],
      [5, 1],
      [6, 3],
      [7, 0],
      [11, 2],
      [25, 0],
      [26, 5],
    ],
  ];
  for (const [j, i] of order[row]) {
    g.save();
    g.translate(((j + 0.118) * w) / 30, h * 0.061);
    g.scale(w / 2048, h / 93);
    const [title, paper, ink, spot] = issues[i];
    g.fillStyle = "#2e252253";
    g.fillRect(2, 2, 57, 85);
    g.fillStyle = paper;
    g.fillRect(0, 0, 57, 83);
    g.fillStyle = ink;
    g.font = i % 2 ? "bold 13px Georgia" : "bold 12px Arial";
    g.textAlign = "center";
    g.fillText(title, 28, 15, 54);
    g.fillStyle = spot;
    if (i === 6) {
      g.beginPath();
      for (const [x, y] of [
        [27, 54],
        [9, 42],
        [16, 42],
        [16, 35],
        [23, 39],
        [22, 29],
        [28, 21],
        [35, 31],
        [34, 38],
        [43, 33],
        [40, 42],
        [47, 43],
        [32, 53],
        [32, 58],
        [19, 57],
      ])
        g.lineTo(x, y);
      g.fill();
      g.fillRect(27, 52, 2, 14);
    } else if (i === 3) {
      for (let k = 0; k < 10; k++) {
        g.beginPath();
        g.arc(
          28 + 12 * Math.sin(k * 0.63),
          43 + 12 * Math.cos(k * 0.63),
          6,
          0,
          PI * 2,
        );
        g.fill();
      }
      g.fillStyle = ink;
      g.beginPath();
      g.arc(28, 43, 8, 0, PI * 2);
      g.fill();
    } else if (i === 1 || i === 4) {
      g.fillRect(3, 19, 51, 44);
      g.fillStyle = ink;
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        g.moveTo(5 + k * 10, 62);
        g.lineTo(11 + k * 10, 62);
        g.lineTo(28, 20);
        g.fill();
      }
    } else {
      for (const [m, dy] of [24, 13, 16, 28, 11, 21].entries())
        g.fillRect(5 + 8 * m, 61 - dy, 6, dy);
      g.fillStyle = ink;
      g.fillRect(2, 62, 53, 2);
    }
    g.fillStyle = ink;
    g.fillRect(6, 70, 41, 1);
    g.fillRect(6, 74, 29, 1);
    g.restore();
  }
}

export function sims(b: Build) {
  const left = 76.456,
    width = 8.519,
    x = left + width / 2;
  b.box(x, 0.132, 194.457, width, 0.255, 0.449, 0x413b32);
  b.box(x, 0.483, 194.492, width, 0.561, 0.539, 0x635850);
  b.box(x, 1.402, 194.378, width, 1.72, 0.285, 0x49433f);
  b.walls.add(
    [left + 0.15, 194.53],
    [left + width - 0.09, 194.53],
    0.382,
    false,
  );
  const cases = [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [1, 1, 1, 2, 2, 1, 1, 0],
    [2, 2, 3, 3, 0, 1, 0, 0],
    [4, 4, 1, 1, 1, 4, 1, 1],
  ];
  const tones = [0x665e5e, 0x796e61, 0xbbba74, 0x76807f, 0x9caeb0];
  for (let row = 0; row < 4; row++) {
    const y = 0.625 + 0.411 * row;
    for (const [j, c] of cases[row].entries()) {
      const u = left + ((j + 0.5) * width) / 8;
      b.box(
        u,
        y + 0.205,
        194.669,
        width / 8 - 0.009,
        0.427,
        0.041,
        tones[c],
        0,
        -0.39,
      );
      if (row === 3) b.box(u, 2.285, 194.552, 0.401, 0.104, 0.023, 0x625846);
    }
    b.box(x, y, 194.733, width, 0.044, 0.175, 0x443f38);
    b.box(x, y + 0.023, 194.821, width, 0.041, 0.021, 0x817869);
    if (row)
      b.panel(
        x,
        y + 0.199,
        194.698,
        width,
        0.363,
        0,
        (g, w, h) => covers(g, w, h, row - 1),
        2048,
      ).rotation.x = -0.39;
  }
  windowWall(b, -PI / 2, 194.213, 200.591, 0xe3e2d9, 2.871);
  b.sign(
    86.256,
    1.623,
    196.478,
    0.592,
    0.188,
    -PI / 2,
    "Sims Reading Room",
    "#54514b",
    "#dedacf",
  );
  for (const z of [195.755, 198.803]) {
    for (const x of [77.657, 81.344, 85.039])
      b.pole(x, 2.67, z, 0.017, 0.406, 0x888884);
    b.box(81.382, 2.429, z, 8.621, 0.084, 0.183, 0xb1b0a9, 0, 0, 0, t.zinc);
    b.box(81.382, 2.379, z, 8.605, 0.02, 0.116, 0xffffff, 0, 0, 0, t.lit);
  }
}
