import type { Action } from "./types.ts";
import type { Build } from "./build.ts";
import { seminarRoom } from "./davis-seminar.ts";
import { studyBooths } from "./davis-booths.ts";
import { readingWindows } from "./davis-reading.ts";
import { libraryChair } from "./davis-study-areas.ts";
import { shelves } from "./davis-periodicals.ts";
import { pane, vinyl } from "./door-joinery.ts";
import * as T from "three";
import { textures as t, PI } from "./build.ts";

const oak = 0xbd6832,
  ash = 0xd2a574,
  paper = 0xece4d2,
  ink = 0x192336,
  graphite = 0x353637;
// University graphic vinyl is applied behind the blue pressure bars.
// One cutout sheet keeps the full elevation on a single material.
function libraryGraphics() {
  return vinyl(1200, 280, (g, W, H) => {
    g.scale(W / 14.98, H / 3.496);
    // Positions within the 2025 photograph, measured from the left pair.
    g.translate(4.899, 0.178);
    const blue = "#0973c9",
      cyan = "#10a7cf",
      green = "#a1b539",
      violet = "#a357b7",
      yellow = "#f3c713";
    const shape = (
      x: number,
      y: number,
      w: number,
      c: string,
      points: number[][],
    ) => {
      g.save();
      g.translate(x, y);
      g.scale(w, w);
      g.fillStyle = c;
      g.beginPath();
      for (const [u, v] of points) g.lineTo(u, v);
      g.closePath();
      g.fill();
      g.restore();
    };
    const corner = [
      [0, 1],
      [0, 0.61],
      [0.61, 0.61],
      [0.61, 0],
      [1, 0],
      [1, 1],
    ];
    const arrow = [
      [0, 0.453],
      [0.5, 0],
      [1, 0.453],
      [0.89, 0.607],
      [0.628, 0.372],
      [0.628, 1],
      [0.372, 1],
      [0.372, 0.372],
      [0.111, 0.607],
    ];
    const ring = (x: number, y: number, r: number, c: string) => {
      g.strokeStyle = c;
      g.lineWidth = 0.011;
      for (const s of [1, 0.68, 0.34]) {
        g.beginPath();
        g.arc(x, y, r * s, 0, 2 * PI);
        g.stroke();
      }
    };
    shape(-1.517, 0.02, 0.594, cyan, corner);
    shape(-0.654, 0.28, 0.532, yellow, corner);
    shape(0.036, 0.151, 0.546, cyan, corner);
    shape(0.434, 0.217, 0.465, violet, corner);
    shape(0.912, 0.038, 0.813, blue, arrow);
    shape(1.966, 0.069, 0.791, green, corner);
    ring(1.631, 0.984, 0.351, yellow);
    shape(2.01, 0.832, 0.58, violet, [
      [0, 0],
      [0.52, 0],
      [0.52, 0.46],
      [1, 0.46],
      [1, 0.747],
      [0.28, 0.747],
      [0.28, 0.338],
      [0, 0.338],
    ]);
    ring(2.61, 1.641, 0.326, violet);
    ring(4.451, 1.515, 0.442, cyan);
    ring(4.815, 0.599, 0.485, green);
    shape(
      5.006,
      0.391,
      0.725,
      yellow,
      arrow.map(([x, y]) => [x, 1 - y]),
    );
    shape(
      5.759,
      0.087,
      0.607,
      cyan,
      corner.map(([x, y]) => [x, 1 - y]),
    );
    shape(
      6.277,
      0.087,
      0.644,
      violet,
      corner.map(([x, y]) => [x, 1 - y]),
    );
    shape(6.095, 0.474, 0.31, blue, [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]);
    ring(6.804, 0.679, 0.406, yellow);
    shape(7.168, 0.223, 0.663, blue, corner);
    ring(7.993, 0.514, 0.43, violet);
    ring(8.121, 1.912, 0.416, green);
    for (const [x, y, c] of [
      [2.228, 2.875, "#e37b24"],
      [4.949, 2.824, blue],
      [7.59, 2.685, cyan],
    ] satisfies [number, number, string][]) {
      g.strokeStyle = c;
      g.lineWidth = 0.187;
      g.beginPath();
      g.arc(x, y, 0.333, 0, 2 * PI);
      g.stroke();
    }
  });
}

function entry(b: Build) {
  const w = b.walls;
  const frame = 0x152d50,
    l = 214.38,
    r = 229.36;
  const glass = t.insideGlass;
  for (const [a, c] of [
    [l, 217.413],
    [219.459, 222.415],
    [224.461, r],
  ]) {
    const x = (a + c) / 2;
    pane(b, x, 1.796, -106.046, c - a, 3.496, glass, 0xc5d5db, PI);
    for (const h of [0.083, 0.972, 1.727, 2.437, 3.522])
      b.box(x, h, -106.05, c - a, 0.059, 0.121, frame);
    w.add([a, -106.05], [c, -106.05], 0.055);
  }
  for (const x of [
    214.47, 215.393, 216.411, 220.344, 221.503, 222.36, 225.479, 226.501,
    227.518, 228.52, 229.331,
  ])
    b.box(x, 1.796, -106.05, 0.065, 3.496, 0.118, frame);
  // Cut the doorways out of the vinyl itself so the light bake and the
  // walking rays see the openings too. The sheet faces the main hall (-Z).
  const sheet = new T.Shape();
  const width = 2.046,
    transom = 1.269,
    lintel = 1 - transom / 3.496;
  sheet.moveTo(0, 0);
  for (const x of [223.438, 218.436]) {
    const u = (r - x - width / 2) / (r - l);
    const v = u + width / (r - l);
    sheet.lineTo(u, 0);
    sheet.lineTo(u, lintel);
    sheet.lineTo(v, lintel);
    sheet.lineTo(v, 0);
    pane(b, x, 2.908, -106.046, width, transom, glass, 0xb9c9d3, PI);
    for (const h of [2.437, 3.522])
      b.box(x, h, -106.05, width, 0.059, 0.121, frame);
    b.box(x, 2.913, -106.05, 0.065, 1.282, 0.118, frame);
    for (const side of [-1, 1])
      b.box(x + side * 0.986, 2.916, -106.05, 0.074, 1.287, 0.123, frame);
  }
  b.box((r + l) / 2, 3.706, -106.051, r - l, 0.331, 0.176, 0xc1b8a1);
  sheet.lineTo(1, 0);
  sheet.lineTo(1, 1);
  sheet.lineTo(0, 1);
  sheet.closePath();
  b.shape(
    new T.ShapeGeometry(sheet).translate(-0.5, -0.5, 0),
    (r + l) / 2,
    1.796,
    -106.062,
    r - l,
    3.496,
    1,
    0xffffff,
    PI,
    0,
    0,
    libraryGraphics(),
  );
  b.box(
    218.436,
    2.457,
    -106.164,
    2.021,
    0.392,
    0.128,
    0xb7b4a8,
    0,
    0,
    0,
    t.zinc,
  );
  b.sign(
    218.436,
    2.457,
    -106.235,
    2.007,
    0.379,
    PI,
    "Library",
    "#b8b3a6",
    "#18284a",
  );
  // One full-height operator panel and three narrower oak fins.
  for (const [x, d] of [
    [221.241, 0.509],
    [220.413, 0.156],
    [220.026, 0.153],
    [219.648, 0.152],
  ]) {
    b.box(x, 1.795, -106.138, d, 3.407, 0.123, oak);
    b.box(x - d / 2 + 0.009, 1.795, -106.201, 0.011, 3.393, 0.006, 0xa6592a);
  }
  b.box(
    221.258,
    0.679,
    -106.244,
    0.161,
    1.043,
    0.091,
    0xaaaa9e,
    0,
    0,
    0,
    t.zinc,
  );
  b.box(221.258, 0.679, -106.294, 0.121, 1.006, 0.021, 0xe3dbce);
  b.box(220.703, 1.354, -106.094, 0.298, 0.413, 0.025, 0xe6e0cf);
  b.sign(220.703, 1.49, -106.116, 0.283, 0.107, PI, "Library Hours", "#173658");
  for (const h of [1.388, 1.343, 1.298, 1.253])
    b.box(220.703, h, -106.114, 0.244, 0.012, 0.01, 0x546576);
  // Return, service core and rear of the coffee outlet.
  for (const [l, r, n, s, m] of [
    [202.411, 214.031, -103.14, -98.461, paper],
    [193.97, 202.46, -100.271, -98.51, 0xb6b2ab],
    [229.411, 239.42, -100.271, -98.491, 0xb5afa5],
    [229.6, 230.93, -106.05, -101.92, 0x20476b],
    [202.07, 204.22, -106.07, -101.92, paper],
    [212.56, 214.12, -106.065, -105.11, oak],
  ]) {
    b.box((l + r) / 2, 1.95, (n + s) / 2, r - l, 3.876, s - n, m);
    w.rect((l + r) / 2, (n + s) / 2, r - l, s - n);
  }
  for (const x of [215.636, 216.17, 216.703, 217.236]) {
    const c = [0x199c7e, 0x262829, 0x1368af, 0x4e5556][
      Math.round((x - 215.636) / 0.533)
    ];
    b.box(x, 0.557, -106.473, 0.507, 1.01, 0.412, graphite);
    b.box(x, 0.636, -106.702, 0.459, 0.783, 0.059, c);
    b.box(x, 0.862, -106.741, 0.344, 0.118, 0.026, ink);
    b.box(x, 0.674, -106.742, 0.212, 0.117, 0.015, paper);
  }
  w.rect(216.43, -106.506, 2.19, 0.503, false);
}

function libraryStacks(b: Build) {
  for (const [centre, width, end] of [
    [207.71, 8.15, 22],
    [217.14, 7.31, 18],
    [243.57, 8.29, 6],
  ]) {
    const start = centre > 240 ? -47.69 : -41.254;
    for (let j = 0; j < end; j++) {
      const z = start - j * 1.667;
      shelves(b, centre, z, width, 0, 0.046);
    }
  }
}
function readers(b: Build) {
  const raised = b.raised(0.046);
  const chair = (x: number, z: number, a: number) =>
    libraryChair(raised, x, z, a, graphite);
  // West gallery chairs face each other across individual orange carrels.
  const partition = new T.BufferGeometry();
  const positions: number[] = [],
    idx: number[] = [];
  for (let i = 0; i <= 12; i++) {
    const x = (i - 6) * 0.152;
    positions.push(
      x,
      0.825,
      0,
      x,
      0.891 + 0.53 * Math.sin((Math.PI * i) / 12) ** 0.52,
      0,
    );
    if (i > 0)
      idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  }
  partition.setAttribute(
    "position",
    new T.Float32BufferAttribute(positions, 3),
  );
  partition.setIndex(idx);
  partition.computeVertexNormals();
  const fins = new T.MeshStandardMaterial({
    side: T.DoubleSide,
    roughness: 0.62,
  });
  for (const [l, r] of [
    [-93.99, -87.96],
    [-86.54, -81.39],
    [-80.1, -74.41],
    [-73.12, -66.46],
    [-65.21, -59.44],
    [-58.21, -53.16],
    [-51.82, -46.42],
    [-45.47, -40.84],
  ]) {
    const count = Math.max(2, Math.round((r - l) / 1.22));
    const stride = (r - l) / count;
    b.box(198.736, 0.818, (l + r) * 0.5, 1.832, 0.08, r - l - 0.006, 0xdf993c);
    b.box(198.736, 0.601, (l + r) * 0.5, 0.072, 1.105, r - l - 0.012, oak);
    b.walls.rect(198.736, (l + r) * 0.5, 2.631, r - l, false);
    for (let i = 0; i <= count; i++) {
      const z = l + i * stride;
      b.shape(partition, 198.736, 0, z, 1, 1, 1, 0xf29d35, 0, 0, 0, fins);
      b.box(198.736, 0.452, z, 1.546, 0.719, 0.047, 0xc78940);
      if (i < count)
        for (let k of [-1, 1])
          chair(198.736 + k * 1.105, z + stride * 0.5, (k * PI) / 2);
    }
    for (let x of [195.247, 201.874]) {
      // Stop the western carrel before the 1826B doorway.
      const short = x < 198 && l === -51.82;
      const end = short ? -47.978 : r;
      const places = count - Number(short);
      b.box(x, 0.81, (l + end) * 0.5, 0.771, 0.092, end - l, 0xca833f);
      b.walls.rect(x, (l + end) * 0.5, 1.16, end - l, false);
      for (let j = 0; j < places; j++)
        chair(
          x + (x > 198 ? -0.625 : 0.625),
          l + ((j + 0.5) * (end - l)) / places,
          x > 198 ? -PI / 2 : PI / 2,
        );
    }
  }
  // Stepped pairs in the opposite bay follow the library plan, retaining
  // the rectangular aisle between the angled desks and the stacks.
  function desk(x: number, z: number, a: number, n = 2) {
    const c = Math.cos(a),
      s = Math.sin(a),
      width = n * 0.997;
    b.box(x, 0.816, z, width, 0.083, 0.715, ash, a);
    b.box(x - s * 0.332, 1.018, z - c * 0.332, width, 0.43, 0.063, oak, a);
    for (let i = 0; i <= n; i++) {
      const u = (i - n / 2) * 0.997;
      b.box(x + c * u, 0.638, z - s * u, 0.04, 1.184, 0.758, oak, a);
      if (i < n)
        chair(
          x + c * (u + 0.495) + s * 0.539,
          z - s * (u + 0.495) + c * 0.539,
          a,
        );
    }
    b.walls.add(
      [x - (c * width) / 2, z + (s * width) / 2],
      [x + (c * width) / 2, z - (s * width) / 2],
      0.527,
      false,
    );
  }
  for (const [x, z, n] of [
    [224.06, -39.79, 5],
    [224.06, -48.56, 4],
    [224.38, -56.68, 5],
    [224.06, -66.34, 4],
    [224.88, -71.37, 2],
    [231.21, -39.79, 3],
    [230.67, -44.34, 3],
    [230.31, -49.38, 3],
    [230.57, -54.07, 3],
    [230.45, -59.59, 3],
    [230.54, -65.17, 3],
    [230.86, -69.58, 3],
    [240.23, -39.72, 3],
    [244.51, -39.72, 2],
    [245.03, -64.87, 2],
  ]) {
    for (let j = 0; j < n; j++) desk(x + j * 0.993, z - j * 1.051, 0.03, 1);
  }
  for (let z of [-78.079, -83.13, -87.391])
    for (const [x, n] of [
      [226.85, 3],
      [233.419, 4],
      [237.565, 3],
    ])
      desk(x, z, 0, n);
  for (let z of [-88.56, -84.92])
    for (let x of [205.78, 208.333, 210.894, 213.372]) desk(x, z, 0, 2);
  for (let z of [-99.325, -95.74]) desk(216.511, z, 0, 3);
}

export function readingRoom(b: Build, actions: Action[]) {
  entry(b);
  const w = b.walls;
  for (const [l, r, n, s] of [
    [183.37, 195.135, -101.9, -35.99],
    [202.28, 230.21, -102.269, -35.962],
    [237.516, 249.735, -101.84, -36.041],
  ]) {
    b.box((l + r) / 2, 3.92, (n + s) / 2, r - l, 0.117, s - n, 0xc4bcb1);
    for (let x = l + 1.988; x < r - 1; x += 4.22)
      for (let z = n + 2; z < s - 0.7; z += 4.1)
        if ((x < 239 || z > -95.07) && !(x < 190.3 && z > -47.61))
          b.box(x, 3.845, z, 1.991, 0.058, 0.276, 0xfefaf0, 0, 0, 0, t.lit);
  }
  // Staff offices, circulation, seminar rooms and the quiet study wing.
  for (const [l, r, n, s] of [
    [187.55, 194.06, -98.48, -72.87],
    [183.245, 187.74, -101.697, -72.87],
    [183.28, 194.06, -72.88, -63.78],
    [183.221, 194.09, -63.78, -52.68],
    [204.162, 216.291, -82.768, -79.086],
    [239.38, 245.36, -90.29, -82.04],
    [245.36, 249.81, -92.206, -82.04],
    [238.96, 242.74, -72.78, -67.99],
  ]) {
    b.box((l + r) / 2, 1.968, (n + s) / 2, r - l, 3.86, s - n, paper);
    b.box(
      (l + r) / 2,
      0.147,
      (n + s) / 2,
      r - l + 0.06,
      0.213,
      s - n + 0.071,
      graphite,
    );
    w.rect((l + r) / 2, (n + s) / 2, r - l, s - n);
  }
  studyBooths(b, actions);
  seminarRoom(b);
  for (const [x, z, id] of [
    [194.08, -85.14, "1554"],
    [194.106, -58.46, "Circulation Services"],
  ] satisfies [number, number, string][]) {
    b.box(x, 1.363, z, 0.124, 2.583, 1.105, oak);
    b.sign(x + 0.08, 2.913, z, 0.108 * id.length + 0.356, 0.312, PI / 2, id);
  }
  for (const [a, q] of [
    [
      [204.14, -91.05],
      [204.14, -82.75],
    ],
    [
      [204.14, -91.05],
      [208.47, -91.05],
    ],
    [
      [210.62, -91.05],
      [216.29, -91.05],
    ],
    [
      [216.29, -91.05],
      [216.29, -82.75],
    ],
  ]) {
    b.line(a, q, 1.84, 0.067, 3.604, 0xbfdddf, t.atrium);
    w.add(a, q, 0.047);
    for (const h of [0.167, 1.356, 2.566, 3.661])
      b.line(a, q, h, 0.123, 0.085, ink);
    for (let j = 0; j <= 3; j++)
      b.box(
        a[0] + ((q[0] - a[0]) * j) / 3,
        1.856,
        a[1] + ((q[1] - a[1]) * j) / 3,
        0.072,
        3.66,
        0.072,
        ink,
      );
  }
  b.sign(209.557, 2.819, -91.161, 2.786, 0.418, PI, "Silent study", "#184575");
  b.box(218.956, 0.591, -84.514, 1.19, 1.088, 8.442, oak);
  b.box(218.956, 1.171, -84.514, 1.366, 0.079, 8.645, paper);
  w.rect(218.956, -84.514, 1.366, 8.645, false);
  for (const z of [-87.127, -84.536, -82.495]) {
    b.box(218.88, 1.344, z, 0.071, 0.325, 0.09, ink);
    b.box(218.88, 1.539, z, 0.073, 0.401, 0.726, graphite);
  }
  b.sign(
    219.147,
    2.56,
    -84.424,
    3.451,
    0.419,
    PI / 2,
    "Course reserves",
    "#174372",
  );
  libraryStacks(b);
  readers(b);
  readingWindows(b, actions);
  for (const [x, z] of [
    [201.02, -92.76],
    [211.05, -86.82],
    [226.92, -86.65],
    [216.72, -94.28],
    [198.6, -87.25],
    [208, -77.214],
    [229.016, -67.362],
    [218.65, -38.942],
  ]) {
    actions.push({ building: "DC", name: "Study at DC", x, z });
  }
}
