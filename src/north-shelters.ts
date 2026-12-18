import type { Build } from "./build.ts";
import { DoubleSide, MeshStandardMaterial } from "three";
import { canvas, PI, textures as t } from "./build.ts";
import { post, turn } from "./north-fixtures.ts";

// Columbia and Hagey. The short, south-side shelter has a central
// windscreen and two openings. The long, north-side one leaves a wider
// clear end for passengers arriving from the crossing.
const silver = 0x9b9f9d;
function finishes(g: CanvasRenderingContext2D) {
  g.fillStyle = "#e4e5df";
  g.fillRect(0, 0, 256, 224);
  for (const [i, id] of ["3899", "2531"].entries()) {
    const a = i * 70;
    g.fillStyle = "#f4f3ed";
    g.fillRect(a, 0, 70, 154);
    g.fillStyle = "#195891";
    g.fillRect(a, 0, 70, 34);
    g.fillRect(a, 125, 70, 29);
    g.fillStyle = "#f9f9f5";
    g.font = "bold italic 24px Arial";
    g.textAlign = "center";
    g.fillText("GRT", a + 35, 27);
    g.font = "bold 20px Arial";
    g.fillText(id, a + 35, 146);
    g.fillStyle = "#21303b";
    g.font = "bold 24px Arial";
    for (const [j, label] of ["13", "31", "201"].entries())
      g.fillText(label, a + 35, 62 + j * 28);
  }
  g.fillStyle = "#383f40";
  g.fillRect(148, 0, 80, 148);
  g.fillStyle = "#cfaf59";
  g.fillRect(148, 0, 80, 22);
  g.fillStyle = "#f6f4df";
  g.font = "bold 13px Arial";
  for (const [i, s] of [
    "Your",
    "WATCARD",
    "is your ticket",
    "to ride!",
  ].entries())
    g.fillText(s, 188, 47 + i * 16, 74);
  g.fillStyle = "#93b176";
  g.fillRect(148, 0, 80, 3);
  g.fillStyle = "#b9c4c6";
  g.font = "bold italic 11px Arial";
  g.fillText("GRT", 188, 134);
  g.fillStyle = "#a7bc76";
  g.fillRect(0, 159, 187, 63);
  g.fillStyle = "#396e96";
  g.beginPath();
  g.arc(94, 185, 18, 0, 2 * PI);
  g.fill();
  g.strokeStyle = "#e1e5dc";
  g.lineWidth = 3;
  g.beginPath();
  g.arc(94, 185, 15, 0, 2 * PI);
  g.stroke();
  g.beginPath();
  g.moveTo(87, 177);
  g.lineTo(94, 192);
  g.lineTo(103, 176);
  g.stroke();
  g.fillStyle = "#a7a7a0";
  g.fillRect(195, 161, 61, 61);
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 10; j++) {
      g.fillStyle = "#535751";
      g.fillRect(196 + i * 6, 162 + j * 6, 3.4, 3.4);
    }
  g.fillStyle = "#dadbcd";
  g.fillRect(232, 0, 24, 46);
  g.fillStyle = "#999c95";
  g.fillRect(232, 50, 24, 46);
  g.fillStyle = "#e5cf58";
  g.fillRect(232, 100, 24, 46);
}
const uv = (x: number, y: number): [number, number] => [x / 256, 1 - y / 224];
const quad = (
  a: number,
  c: number,
  u: number,
  v: number,
): [number[], number[], number[], number[]] => [
  uv(a, v),
  uv(u, v),
  uv(u, c),
  uv(a, c),
];
const roof = quad(234, 2, 253, 42),
  rim = quad(235, 53, 252, 92),
  yellow = quad(236, 104, 251, 142);
function flag(
  b: Build,
  m: MeshStandardMaterial,
  x: number,
  z: number,
  s: number,
) {
  // The narrow plate is perpendicular to the curb, facing the driver.
  b.box(x, 1.558, z, 0.055, 3.076, 0.056, silver);
  b.box(x, 0.103, z, 0.117, 0.155, 0.117, 0x87918e);
  b.box(x, 2.669, z, 0.032, 0.909, 0.418, 0xa2a5a0);
  const a = s > 0 ? 71 : 1;
  for (const side of [1, -1]) {
    const X = x + side * 0.032;
    b.face(
      [
        [X, 2.224, z + side * 0.203],
        [X, 2.224, z - side * 0.203],
        [X, 3.113, z - side * 0.203],
        [X, 3.113, z + side * 0.203],
      ],
      m,
      quad(a, 1, a + 68, 153),
    );
  }
  post(b, x, z, 0.04, 3.12);
}
function bench(
  b: Build,
  m: MeshStandardMaterial,
  x: number,
  z: number,
  s: number,
) {
  turn(b, t.zinc, x, 0.034, z, [
    [0, 0.11],
    [0.024, 0.11],
    [0.045, 0.084],
    [0.405, 0.084],
  ]);
  b.box(x, 0.451, z, 1.084, 0.057, 0.391, 0x787d79);
  b.face(
    [
      [x - 0.53, 0.482, z + 0.185],
      [x + 0.53, 0.482, z + 0.185],
      [x + 0.53, 0.482, z - 0.185],
      [x - 0.53, 0.482, z - 0.185],
    ],
    m,
    quad(197, 163, 254, 219),
  );
  for (const dx of [-0.499, 0, 0.499]) {
    let prior!: number[][];
    for (const [d, y] of [
      [-0.152, 0.468],
      [-0.141, 0.607],
      [-0.103, 0.627],
      [0.118, 0.627],
      [0.148, 0.602],
      [0.177, 0.465],
    ]) {
      const q = [
        [x + dx - 0.023, y, z + s * d],
        [x + dx + 0.023, y, z + s * d],
      ];
      if (prior) b.face([...prior, q[1], q[0]], m, roof);
      prior = q;
    }
  }
  b.walls
    .between(-0.14, 0.607)
    .add([x - 0.384, z], [x + 0.384, z], 0.191, false);
}
function cover(
  b: Build,
  m: MeshStandardMaterial,
  x: number,
  z: number,
  half: number,
  bays: number,
) {
  const arc = [
    [-0.891, 2.204],
    [-0.678, 2.341],
    [-0.329, 2.433],
    [0, 2.462],
    [0.329, 2.433],
    [0.678, 2.341],
    [0.891, 2.204],
  ];
  // Shallow cylindrical canopy with flat fascia panels. Each narrow rib
  // follows the crown of the sheet rather than poking through its sides.
  function skin(a: number, c: number, r: number, trim: number[][]) {
    let prior!: number[][];
    for (const [d, y] of arc) {
      const q = [
        [a, y + r, z + d],
        [c, y + r, z + d],
      ];
      if (prior) b.face([prior[0], q[0], q[1], prior[1]], m, trim);
      prior = q;
    }
  }
  const e = half + 0.084;
  skin(x - e, x + e, 0, roof);
  for (let i = 0; i <= bays; i++) {
    const u = x - e + (2 * e * i) / bays;
    skin(u - 0.038, u + 0.038, 0.014, rim);
  }
  for (const end of [x - e, x + e]) {
    b.face(
      arc.map(([d, y]) => [end, y, z + d]),
      m,
      arc.map(([d, y]) => uv(94 + d * 101, 212 - (y - 2.204) * 182)),
      [0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5, 0, 5, 6],
    );
    b.box(end, 2.176, z, 0.063, 0.073, 1.794, 0x848c8a);
  }
}
function shelter(
  b: Build,
  m: MeshStandardMaterial,
  x: number,
  z: number,
  s: number,
  w: number,
  n: number,
) {
  const rear = z - s * 0.722,
    front = z + s * 0.722;
  const walls = b.walls.between(-0.04, 2.177);
  function glass(a: number[], c: number[]) {
    const p = (q: number[], h: number): [number, number, number] => [
      q[0],
      h,
      q[1],
    ];
    const sheet = (
      lo: number,
      hi: number,
      mat: MeshStandardMaterial,
      uv: number[][],
    ) => b.face([p(a, lo), p(c, lo), p(c, hi), p(a, hi)], mat, uv);
    sheet(0.133, 1.157, t.insideGlass, roof);
    sheet(1.181, 2.149, t.insideGlass, roof);
    sheet(1.157, 1.181, m, yellow);
    walls.add(a, c, 0.024);
  }
  const l = x - w,
    r = x + w;
  for (const u of [l, r]) {
    glass([u, rear], [u, front]);
    b.box(u, 2.166, z, 0.068, 0.092, 1.512, silver);
  }
  glass([l, rear], [r, rear]);
  const centre = x - s * (s === 1 ? 0.411 : 0);
  glass([centre - 1.053, front], [centre + 1.053, front]);
  for (const d of [rear, front]) {
    b.box(x, 2.178, d, 2 * w - 0.077, 0.117, 0.08, silver);
    for (const u of [l, d === rear ? x : centre, r]) {
      b.box(u, 1.113, d, 0.072, 2.173, 0.072, silver);
      b.box(u, 0.053, d, 0.149, 0.039, 0.15, 0x838b88);
    }
  }
  for (const v of [centre - 1.05, centre + 1.05])
    b.box(v, 0.116, front, 0.023, 0.163, 0.04, silver);
  const card = x + s * 0.632,
    D = rear + s * 0.021;
  b.face(
    [
      [card - s * 0.21, 1.235, D],
      [card + s * 0.21, 1.235, D],
      [card + s * 0.21, 2.029, D],
      [card - s * 0.21, 2.029, D],
    ],
    m,
    quad(149, 1, 227, 146),
  );
  for (const shift of [0.246, 1.575])
    bench(b, m, x + s * shift, rear + s * 0.312, s);
  cover(b, m, x, z, w, n);
}
export function columbiaShelters(b: Build) {
  const m = new MeshStandardMaterial({
    map: canvas(256, 224, finishes),
    roughness: 0.56,
    metalness: 0.13,
    side: DoubleSide,
  });
  shelter(b, m, -17.671, -439.318, -1, 2.356, 6);
  shelter(b, m, -35.47, -471.421, 1, 3.139, 8);
  flag(b, m, -14.653, -444.242, -1);
  flag(b, m, -38.453, -468.173, 1);
  // Refuse receptacle at the trail-side end of the westbound platform.
  const x = -25.215,
    z = -467.998;
  b.box(x, 0.236, z, 0.593, 0.412, 0.616, 0x474a48);
  turn(b, t.zinc, x, 0.034, z, [
    [0.391, 0.187],
    [0.725, 0.189],
    [0.744, 0.205],
    [0.799, 0.205],
    [0.869, 0.151],
    [0.897, 0.054],
  ]);
  b.box(x, 0.686, z + 0.181, 0.204, 0.119, 0.043, 0x252b2c);
  post(b, x, z, 0.306, 0.92);
}
