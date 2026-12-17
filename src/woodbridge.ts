import type { Material, MeshBasicMaterial } from "three";
import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { ringPaving } from "./ring-paving.ts";
import { paintLotB } from "./lot-b.ts";
import { FrontSide, MeshStandardMaterial } from "three";
import {
  e6Point,
  e6Levels,
  woodbridge,
  westApron,
} from "./woodbridge-floor.ts";
import { engineeringDatum } from "./east-grade.ts";
import { textures as t, PI } from "./build.ts";

// The graduating class wall has two bands, with the lift lobby between.
// Keep the contact prints anonymous. Each motif represents a studio pose,
// without putting students' faces, names or photos in the game.
const poses = [
  [10, 7, 4, 5, 3, 0x444343],
  [9, 8, 4, 6, 6, 0x5c5a59],
  [11, 8, 4, 6, 8, 0x1b2025],
  [10, 7, 3, 6, 3, 0x59595b],
  [9, 7, 4, 6, 7, 0x35383a],
  [11, 7, 5, 5, 5, 0x373536],
  [11, 8, 4, 6, 8, 0x2d3239],
  [9, 8, 5, 6, 3, 0x232121],
];
const prints = [
  "3012750623146",
  "5620213643205",
  "2364177031054",
  "1103652204671",
  "6105720325617",
  "2604751423016",
  "7132415660327",
  "4012273564105",
];
function composite(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  k: number,
) {
  g.save();
  g.fillStyle = k % 3 === 2 ? "#d4d1c8" : "#e2dfdb";
  g.fillRect(0, 0, w, h);
  g.scale(w / 312, h / 240);
  g.font = "bold 10px Georgia";
  g.textAlign = "center";
  g.fillStyle = "#272421";
  g.fillText("UNIVERSITY OF WATERLOO", 156, 113, 124);
  g.font = "7px Georgia";
  g.fillText("CHEMICAL ENGINEERING", 156, 125);
  g.fillRect(108, 130, 96, 1);
  g.font = "italic 6px Georgia";
  g.fillText("Graduating Class", 156, 140);
  for (let j = 0; j < 7; j++) {
    const row = prints[(j + k) % 8];
    for (let i = 0; i < 13; i++) {
      if ((j === 3 || j === 4) && i >= 3 && i <= 9) continue;
      const [x, y, rx, ry, hair, coat] = poses[Number(row[(i + k) % 13])];
      g.save();
      g.translate(i * 23 + 8, j * 32 + 10);
      g.fillStyle = ["#a4a29f", "#b8b6af", "#8e9190", "#b9b8b4"][k % 4];
      g.fillRect(0, 0, 19, 23);
      g.fillStyle = "#322e2e";
      g.beginPath();
      g.ellipse(x, y, rx + 1, ry + 1, 0, 0, PI * 2);
      g.fill();
      g.fillRect(x - rx - 1, y, 2 * rx + 2, hair);
      g.fillStyle = "#d7c9bc";
      g.beginPath();
      g.ellipse(x + 0.3, y + 2, rx - 0.9, ry - 1, -0.18, 0, PI * 2);
      g.fill();
      g.fillStyle = "#73675f";
      g.fillRect(x - 2.4, y + 1, 1.7, 0.8);
      g.fillRect(x + 0.88, y + 1, 1.5, 0.8);
      g.fillStyle = "#" + coat.toString(16);
      g.beginPath();
      g.moveTo(0, 23);
      g.lineTo(2, 17);
      g.lineTo(x, 14);
      g.lineTo(17, 17);
      g.lineTo(19, 23);
      g.fill();
      g.fillStyle = "#e7e5db";
      g.beginPath();
      g.moveTo(x - 3, 14);
      g.lineTo(x, 20);
      g.lineTo(x + 3, 14);
      g.fill();
      g.fillStyle = "#5a5857";
      g.fillRect(3, 25, 13, 1);
      g.restore();
    }
  }
  g.restore();
}
function display(b: Build, list: number[]) {
  const [x, z] = e6Point((list[0] + list.at(-1)!) / 2, 392.35);
  const pitch = 64 * woodbridge.scale;
  const w = (list.length - 1) * pitch + 1.023;
  const group = b.panel(
    x,
    e6Levels[2] + 1.688,
    z,
    w,
    1.642,
    PI + woodbridge.angle,
    (g, W, H) => {
      const sw = (1.016 * W) / w,
        sh = H * 0.453;
      for (let n = 0; n < list.length; n++)
        for (let j = 0; j < 2; j++) {
          g.save();
          g.translate((n * pitch * W) / w, j * (H - sh));
          composite(g, sw, sh, n + j * 3 + list.length);
          g.restore();
        }
    },
    2048,
  );
  const print = (group.material as MeshBasicMaterial).map;
  const preparePrint = (group.material as Material).onBeforeRender;
  (group.material as Material).dispose();
  group.material = new MeshStandardMaterial({
    map: print,
    side: FrontSide,
    roughness: 0.602,
    alphaTest: 0.32,
  });
  group.material.onBeforeRender = preparePrint;
  group.userData.range = 29;
}
export function woodbridgeHall(b: Build, data: Campus) {
  display(b, [454, 518, 582, 646, 710]);
  display(b, [1243, 1307, 1371, 1435, 1499, 1563, 1627, 1691]);
  for (const u of [557, 893, 1239, 1564]) {
    const [x, z] = e6Point(u, 127);
    b.actions.push({
      building: "E6",
      name: "Study by the windows",
      x,
      z,
      y: e6Levels[2],
    });
  }
  const pad = b.raised(engineeringDatum);
  forecourt(pad, data);
}

// The north walk is under the third-floor bridge. At the parking bays the
// walk makes a T into the garden and lines up with the southern crosswalk.
function forecourt(b: Build, data: Campus) {
  const curb = 0xb5afa5,
    paint = 0xe9e6d9,
    yellow = 0xd9b575,
    post = 0x737677;
  const h = 0.032;
  const mark = (a: number[], c: number[], w = 0.106, m = paint) =>
    b.line(a, c, 0.051, w, 0.006, m);
  const slab = (p: number[][], m = t.path, level = h) => b.floor(p, level, m);
  const edge = (p: number[][], d = 0.115) => {
    for (let i = 1; i < p.length; i++)
      b.line(p[i - 1], p[i], 0.083, d, 0.133, curb);
  };
  // Widening to a four-bay accessible parking apron west of the lab.
  slab(
    [
      [440.426, -41.88],
      [451.009, -41.93],
      [451.019, -33.24],
      [449.279, -32.893],
      [448.317, -31.904],
      [447.776, -30.82],
      [447.851, -25.613],
      [448.074, -24.677],
      [448.663, -24.315],
      [453.683, -24.472],
      [454.013, -5.487],
      [448.475, -5.319],
      [449.131, 15.228],
      [449.501, 16.72],
      [450.227, 17.703],
      [451.534, 18.156],
      [460.799, 18.044],
      [460.856, 26.038],
      [442.436, 26.038],
    ],
    t.road,
    0.024,
  );
  slab(
    [
      [447.943, -28.985],
      [467.513, -29.31],
      [467.436, -32.138],
      [451.008, -31.893],
      [451.003, -32.752],
      [449.642, -32.744],
      [449.073, -32.296],
      [448.317, -31.621],
      [447.984, -30.961],
    ],
    t.path,
    0.038,
  );
  slab([
    [459.215, -29.298],
    [461.581, -29.338],
    [463.051, 18.763],
    [460.684, 18.803],
    [460.11, -11.774],
    [455.212, -11.7],
    [455.198, -14.657],
    [459.743, -14.678],
  ]);
  slab(
    [
      [447.908, -25.782],
      [461.385, -26.042],
      [461.626, -29.33],
      [447.884, -29.032],
    ],
    t.path,
    0.035,
  );
  slab(
    [
      [461.422, -29.418],
      [466.292, -29.619],
      [466.309, -26.123],
      [461.566, -25.998],
    ],
    t.court,
    0.041,
  );
  // A shallow rise meets the west vestibule beneath the span.
  const { from, to, left, right } = westApron;
  const approach = [
    e6Point(from, left),
    e6Point(from, right),
    e6Point(to, right),
    e6Point(to, left),
  ];
  b.face(
    approach.map(([x, z], i) => [
      x,
      i < 2 ? 0.044 : e6Levels[0] - engineeringDatum,
      z,
    ]),
    t.path,
    approach,
  );
  edge([
    [447.919, -25.687],
    [448.094, -24.616],
    [448.81, -24.326],
    [453.681, -24.485],
    [454.005, -5.477],
    [448.33, -5.317],
  ]);
  edge([
    [449.642, -32.744],
    [449.073, -32.296],
    [448.317, -31.621],
    [447.984, -30.961],
    [448.008, -29.028],
  ]);
  edge([
    [440.611, -26.119],
    [441.32, 14.886],
  ]);
  for (let i = 0; i < 9; i++)
    b.box(
      441.04 + 0.694 * i,
      0.051,
      -28.382 - 0.016 * i,
      0.339,
      0.008,
      2.183,
      paint,
      0.022,
    );
  // Wheelchair pavement stencil built flat, on the same surface as the lines.
  const access = (x: number, z: number, angle = 0) => {
    b.box(x, 0.045, z, 1.267, 0.007, 1.219, 0x42638b, angle);
    const p = (u: number, v: number): [number, number] => [
      x + u * Math.cos(angle) + v * Math.sin(angle),
      z + v * Math.cos(angle) - u * Math.sin(angle),
    ];
    const fig = (u: number, v: number, l: number, r: number, w = 0.066) =>
      b.line(p(u, v), p(l, r), 0.056, w, 0.008, paint);
    for (const d of [-0.551, 0.551]) {
      fig(-0.579, d, 0.579, d, 0.046);
      fig(d, -0.551, d, 0.551, 0.046);
    }
    const [a, c] = p(-0.105, -0.361);
    b.pole(a, 0.056, c, 0.162, 0.012, paint);
    fig(-0.117, -0.223, -0.05, 0.073, 0.093);
    fig(-0.069, 0.061, 0.228, 0.061, 0.082);
    fig(0.221, 0.064, 0.329, 0.331);
    fig(0.305, 0.344, 0.433, 0.299);
    fig(-0.08, -0.124, 0.185, -0.124);
    let prev: [number, number] = [0.076, 0.228];
    for (const pos of [
      [0.003, 0.361],
      [-0.144, 0.396],
      [-0.266, 0.343],
      [-0.334, 0.204],
      [-0.302, 0.055],
      [-0.199, -0.029],
    ] satisfies [number, number][]) {
      fig(...prev, ...pos);
      prev = pos;
    }
  };
  for (const z of [-22.839, -19.074, -14.584, -10.86, -6.853]) {
    const x = 448.488 + 0.017 * (z + 22);
    mark([x, z], [x + 5.127, z - 0.102], 0.089, yellow);
  }
  for (const z of [-21.438, -17.596, -12.972, -8.696])
    access(449.409 + 0.016 * (z + 22), z, PI / 2);
  for (const z of [-20.374, -11.744]) {
    for (const d of [-0.736, 0.736])
      mark([448.568, z + d], [453.673, z + d - 0.077], 0.086, yellow);
    for (let k = 0; k < 4; k++)
      mark(
        [448.65 + k * 1.179, z + 0.69],
        [449.26 + k * 1.179, z - 0.753],
        0.076,
        yellow,
      );
  }
  // The Phillip Street entrance has a low extension in front of its stairs.
  slab(
    [
      [501.23, -33.285],
      [523.12, -33.798],
      [523.268, -29.745],
      [512.331, -29.231],
      [509.728, -28.94],
      [505.314, -28.785],
      [505.429, -25.55],
      [503.067, -25.439],
      [503.079, -27.347],
      [501.23, -27.299],
    ],
    t.path,
    0.041,
  );
  const pavement = ringPaving(b.raised(-engineeringDatum));
  paintLotB(b, data, {
    pavement,
    road: t.road,
    path: t.path,
    access,
    edge,
    paint,
    yellow,
    post,
  });
  data.trees.push(
    [463.238, -23.661, 0, 0.413, 0.351],
    [451.017, -2.34, 1, 0.528, 0.557],
    [458.555, -2.84, 0, 0.516, 0.374],
    [455.377, -3.281, 2, 0.415, 0.384],
    [489.721, 24.733, 0, 0.614, -1.472],
    [515.438, 24.783, 1, 0.55, 0.714],
    [525.121, 24.027, 0, 0.574, -0.277],
    [503.174, 19.458, 1, 0.496, 0.518],
  );
  // Apron, screened plant yard and rails on both service crossings.
  slab(
    [
      [447.996, 0.477],
      [460.34, 0.089],
      [461.062, 17.844],
      [451.014, 18.167],
      [449.083, 16.471],
      [448.854, 14.964],
    ],
    t.court,
    0.04,
  );
  pavement.slab(
    [
      [449.413, 17.846],
      [460.596, 17.714],
      [460.357, 14.423],
      [465.998, 14.36],
      [466.866, 15.951],
      [473.873, 15.768],
      [473.958, 22.898],
      [500.122, 22.657],
      [513.585, 21.983],
      [514.368, 26.02],
      [449.557, 26.02],
    ],
    t.road,
    0.028,
  );

  utilityCourt(b);
}
function utilityCourt(b: Build) {
  for (const [x, z] of [
    [473.31, 23.4],
    [472.858, 23.958],
    [490.306, 24.102],
    [491.411, 24.085],
    [498.996, 23.237],
  ]) {
    b.pole(x, 0.589, z, 0.142, 1.187, 0x717777);
    b.pole(x, 1.054, z, 0.149, 0.25, 0xd7a547);
    b.pole(x, 0.917, z, 0.154, 0.046, 0xeee7cc);
    b.walls.between(-0.15, 1.933).add([x, z], [x, z], 0.075, false);
  }
  const gate = 0x43464a,
    steel = 0x92989b,
    trim = 0xa4a4a5;
  // Gravel verge, round bollards, short side return and the apron for the tank.
  b.floor(
    [
      [463.61, 14.993],
      [467.383, 15.674],
      [472.941, 15.507],
      [473.096, 18.732],
      [463.548, 19.159],
    ],
    0.055,
    t.ballast,
  );
  const low = b.walls.between(-0.32, 2.677);
  const tank = [465.214, 17.276];
  low.add(tank, tank, 0.935);
  b.pole(tank[0], 2.651, tank[1], 1.844, 4.632, 0xebedeb);
  for (const [y, d, h, c] of [
    [0.312, 1.612, 0.571, steel],
    [0.631, 1.91, 0.05, trim],
    [4.915, 1.817, 0.275, 0xe3e7e1],
    [5.112, 1.512, 0.183, 0xe5e7e4],
    [5.237, 0.968, 0.102, 0xdedfd9],
    [5.317, 0.45, 0.097, trim],
  ])
    b.pole(tank[0], y, tank[1], d, h, c);
  for (const x of [463.735, 466.491, 467.817, 469.431, 470.989, 472.801]) {
    b.pole(x, 0.546, 18.653, 0.124, 1.073, steel);
    b.pole(x, 1.057, 18.653, 0.136, 0.146, 0xedbe54);
    low.add([x, 18.653], [x, 18.653], 0.079, false);
  }
  // Three sliding bays and the lower enclosure visible from the Plaza.
  b.walls.between(-0.314, 2.925).rect(454.874, 11.26, 11.126, 8.011);
  b.box(454.826, 1.601, 8.922, 10.962, 3.202, 4.058, gate, 0.026);
  b.box(454.83, 3.178, 8.899, 11.192, 0.138, 4.34, trim, 0.026);
  b.box(454.819, 3.333, 8.933, 10.978, 0.24, 4.095, gate, 0.026);
  for (const x of [449.37, 460.319])
    b.box(x, 1.559, 11.22, 0.201, 3.041, 7.849, gate, 0.019);
  for (const x of [451.209, 454.829, 458.442]) {
    const z = 15.235 - 0.027 * (x - 451.18);
    b.box(x, 1.388, z, 3.473, 2.646, 0.077, 0x373d43, 0.027);
    for (const u of [-1.743, 1.744])
      b.box(x + u, 1.496, z + 0.066, 0.113, 3.006, 0.123, steel, 0.027);
    for (let i = 0; i < 14; i++)
      b.box(x, 0.275 + 0.165 * i, z + 0.057, 3.394, 0.049, 0.068, gate, 0.027);
    b.box(x + 0.268, 2.177, z + 0.118, 0.683, 0.337, 0.028, 0x7d7971, 0.027);
  }
  for (const z of [7.021, 14.97])
    b.line([449.156, z], [460.533, z - 0.321], 3.101, 0.224, 0.157, trim);
  for (const x of [
    450.147, 451.117, 452.123, 453.136, 454.124, 455.144, 456.217, 457.343,
    458.455, 459.623,
  ]) {
    b.tube([x, 0.046, 3.152], [x, 0.789, 3.152], 0.052, steel);
    b.tube([x, 0.046, 4.092], [x, 0.789, 4.092], 0.052, steel);
    b.tube([x, 0.787, 3.152], [x, 0.787, 4.092], 0.052, steel);
    low.add([x, 3.134], [x, 4.121], 0.048, false);
  }
}
