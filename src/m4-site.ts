import type { Build } from "./build.ts";
import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshStandardMaterial,
  RepeatWrapping,
} from "three";
import { canvas, textures as t } from "./build.ts";
import { drape } from "./paving.ts";
import { chemistryGrade } from "./chemistry-grade.ts";

// April 2026. The model spans the retained Davis wing. The fence turns
// back into the wing on each side rather than blocking the food court.
const north = [
  [83.91, -146.72],
  [84.06, -159.88],
  [84.32, -168.76],
  [85.89, -176.4],
  [188.29, -176.4],
  [196.79, -175.31],
  [196.79, -161.65],
  [195.23, -159.03],
  [194.54, -157.28],
  [194.54, -156.72],
];
const south = [
  [96.71, -132.46],
  [107.998, -132.53],
  [113.86, -129.046],
  [116.68, -119.5],
  [118.63, -112.76],
  [121.98, -106.33],
  [133.112, -106.33],
  [139.16, -106.33],
  [145.96, -108.58],
  [159.89, -108.58],
  [165.21, -110.82],
  [168.43, -114.12],
  [169.19, -119.5],
  [169.19, -129.046],
  [169.19, -138.25],
  [145.32, -138.25],
  [145.32, -143.74],
];

// The western spur and the four short patio paths are inside the fence.
// Keep the rest of the through routes, including the walk north to L lot.
const obsolete = new Set([
  "95.07,-181.26",
  "86.78,-181.36",
  "62.57,-185.24",
  "170.89,-128.03",
  "172.42,-129.21",
  "172.32,-99.39",
  "147.46,-143.9",
  "157.36,-143.9",
  "137.57,-140.26",
  "167.46,-143.89",
  "51.04,-176.25",
  "80.3,-180.01",
  "150.97,-244.64",
]);
export function sitePath(type: string, path: number[][], i: number) {
  const [x, z] = path[0];
  if (type === "service")
    return (
      (x === 230.65 && z === -179.95) ||
      (x === 85.22 && z === -150.35) ||
      (x === 117.61 && z === -197.02)
    );
  if (type !== "footway" || z > -90 || x < 26 || x > 271) return false;
  return (
    obsolete.has(path[0].join(",")) ||
    (x === 26.27 && z === -144.54 && path[1][0] === 30.29 && i > 1) ||
    (x === 270.15 && z === -185.04 && (path[i - 1][0] as number) <= 230.49) ||
    (x === 126.57 && z === -316.78 && (path[i - 1][1] as number) >= -242.64) ||
    (x === 34.73 && z === -203 && i === 2)
  );
}

function surface(b: Build) {
  // Recess of the central block, the high service wing and the cafe patio.
  // This replaces the turf under the frame, staying outside the DC slab.
  const crush = t.ballast.clone();
  crush.name = "M4 · crushed fill";
  crush.color.setRGB(1.46, 1.17, 0.894);
  crush.normalScale.setScalar(0.39);
  crush.userData.scale = 1.38;
  b.floor(
    [
      ...north.slice(0, -1),
      [172.38, -157.28],
      [129.062, -156.84],
      [127.75, -139.56],
      [130.887337, -139.56],
      [132.15, -136.46],
      [169.19, -136.08708],
      [169.19, -129.046],
      [113.86, -129.046],
      [107.998, -132.53],
      [97.71, -132.46],
      [97.68, -140.42],
      [87.92, -140.42],
      [87.19, -147.11],
    ],
    0.032,
    crush,
  );
  drape(b, south.slice(2, 14), 0.032, crush);
  // Along Tutte the fence sits on a row of concrete barriers. The road
  // widens west of the M3 span into the gravel apron in front of MC.
  b.floor(
    [
      [60.95, -181.93],
      [64.1, -182.29],
      [78.42, -183.01],
      [86.82, -184.32],
      [95.04, -184.36],
      [117.63, -184.05],
      [150.72, -183.43],
      [162.64, -183.061],
      [162.64, -176.661],
      [85.89, -176.661],
      [73.96, -176.81],
      [60.95, -176.96],
    ],
    0.014,
    t.road,
  );
  b.floor(
    [
      [60.95, -181.93],
      [62.57, -186.43],
      [78.42, -186.65],
      [86.82, -187.32],
      [95.04, -187.55],
      [117.63, -187.12],
      [150.72, -186.44],
      [230.49, -185.548],
      [230.614, -182.919],
      [162.64, -183.061],
      [150.72, -183.43],
      [117.63, -184.05],
      [95.04, -184.36],
      [86.82, -184.32],
      [78.42, -183.01],
      [64.1, -182.29],
    ],
    0.024,
    t.path,
  );
  b.floor(
    [
      [92.59, -197.01],
      [96.339, -197.01],
      [96.824, -187.516],
      [95.04, -187.55],
      [92.701, -187.484],
    ],
    0.027,
    t.court,
  );
  b.floor(
    [
      [114.584, -197.02],
      [120.74, -197.02],
      [120.743, -187.056],
      [117.63, -187.12],
      [114.581, -187.178],
    ],
    0.023,
    t.road,
  );
  b.floor(
    [
      [73.96, -176.81],
      [85.89, -176.661],
      [85.89, -176.4],
      [84.32, -168.76],
      [84.06, -159.88],
      [83.91, -147.11],
      [75.09, -147.05],
      [74.73, -161.32],
      [78.31, -161.81],
      [80.09, -163.48],
      [81.68, -168.93],
      [80.78, -170.39],
    ],
    0.008,
    crush,
  );
  // Connect each north approach at its actual kerb break. The M3
  // drive comes up beside the bridge, separate from the entrance walk.
  for (const edge of [
    [
      [75.875, -245.91],
      [78.325, -245.91],
      [79.645, -186.748],
      [78.42, -186.65],
      [77.195, -186.633],
    ],
    [
      [130.475, -242.64],
      [132.925, -242.64],
      [132.986, -186.805],
      [130.536, -186.855],
    ],
    [
      [57.486, -189.421],
      [59.528, -191.145],
      [63.644, -186.445],
      [62.57, -186.43],
      [61.614, -183.774],
    ],
  ])
    b.floor(edge, 0.031, t.path);
  // West of the site the old diagonal now bends into the north MC
  // entrance instead of continuing through the staging area.
  b.floor(
    [
      [30.196, -149.96],
      [35.18, -150.42],
      [36.539, -151.28],
      [39.436, -160.781],
      [41.718, -172.35],
      [41.948, -175.26],
      [45.187, -175.482],
      [45.23, -172.945],
      [43.633, -164.971],
      [39.511, -150.443],
      [38.717, -148.48],
      [30.303, -148.48],
    ],
    0.034,
    t.path,
  );
  // The two former north wall trees made way for the service apron.
  b.floor(
    [
      [60.95, -176.96],
      [73.96, -176.81],
      [80.78, -170.39],
      [81.68, -168.93],
      [80.09, -163.48],
      [78.31, -161.81],
      [74.73, -161.32],
      [65.75, -161.22],
      [59.82, -161.94],
      [59.45, -169.4],
      [58.68, -172.41],
    ],
    0.008,
    crush,
  );
  // M3's only exposed support. The other one is fenced into the site.
  b.walls.below(13.09).add([98.242, -194.718], [98.242, -194.718], 0.596);
  b.contact(98.242, -194.718, 3.22, 3.13);
}

function fencing(b: Build) {
  // A single texture carries the welded mesh and short pipe uprights.
  // Use mipmapped coverage so the wires fade smoothly with distance.
  const wire = canvas(256, 192, (g, w, h) => {
    g.fillStyle = "#fff";
    for (let x = 3; x < w; x += 6) g.fillRect(x, 0, 0.83, h);
    for (let y = 10; y < h; y += 14) g.fillRect(0, y, w, 0.91);
    for (const y of [0, 8, h - 13, h - 4]) g.fillRect(0, y, w, 2.6);
    for (const x of [1, w - 4]) g.fillRect(x, 0, 3, h);
    g.fillStyle = "#8a9193";
    for (const x of [0, w - 5]) g.fillRect(x, 0, 1.4, h);
    for (const y of [3, 9, h - 10]) g.fillRect(0, y, w, 1.3);
  });
  wire.wrapS = RepeatWrapping;
  const material = new MeshStandardMaterial({
    map: wire,
    vertexColors: true,
    side: DoubleSide,
    transparent: true,
    forceSinglePass: true,
    depthWrite: false,
    roughness: 0.51,
    metalness: 0.23,
  });
  const pos: number[] = [],
    uv: number[] = [],
    rgb: number[] = [],
    index: number[] = [];
  for (const boundary of [north, south]) {
    for (let i = 1; i < boundary.length; i++) {
      const a = boundary[i - 1],
        c = boundary[i],
        [x, z] = a,
        [u, v] = c;
      const curb = boundary === north && i === 4;
      const foot = curb ? 0.781 : 0.076;
      const top = curb ? 2.305 : 2.009;
      const len = Math.hypot(u - x, v - z);
      const count = Math.max(1, Math.round(len / (curb ? 3.2 : 2.92)));
      const y = chemistryGrade(x, z) ?? 0;
      const h = chemistryGrade(u, v) ?? 0;
      const k = pos.length / 3;
      pos.push(x, y + foot, z, u, h + foot, v, u, h + top, v, x, y + top, z);
      uv.push(0, 0, count, 0, count, 1, 0, 1);
      for (let j = 0; j < 4; j++)
        if (curb) rgb.push(0.065, 0.343, 0.039);
        else rgb.push(0.508, 0.542, 0.556);
      index.push(k, k + 1, k + 2, k, k + 2, k + 3);
      b.box(x, y + top / 2, z, 0.064, top, 0.064, 0x858a8d);
      b.walls
        .between(Math.min(y, h) - 0.41, Math.max(y, h) + top)
        .add(a, c, curb ? 0.322 : 0.061);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geo.setAttribute("color", new Float32BufferAttribute(rgb, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  const mesh = new Mesh(geo, material);
  mesh.name = "M4 · welded wire";
  mesh.receiveShadow = true;
  b.group.add(mesh);
}

// Painted in the aspect ratios of the west fence board, the Tutte gate
// and the two-part project banner seen in the September walkthrough.
function contractor(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#f5f5f2";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#76ad49";
  const r = h * 0.573;
  g.fillRect(w * 0.072, h * 0.211, r, r);
  g.fillStyle = "#90bc5d";
  g.fillRect(w * 0.072, h * 0.211, r * 0.51, r);
  g.fillStyle = "#c9dc6a";
  g.fillRect(w * 0.072 + r * 0.357, h * 0.433, r * 0.28, r * 0.28);
  g.fillStyle = "#268264";
  g.fillRect(w * 0.072 + r * 0.657, h * 0.588, r * 0.343, r * 0.342);
  g.fillStyle = "#216153";
  g.font = "bold " + h * 0.731 + "px Arial";
  g.fillText("GILLAM", w * 0.115 + r, h * 0.764, w * 0.816 - r);
}

function campaign(g: CanvasRenderingContext2D, w: number, h: number) {
  const shade = (c: string, ...p: number[]) => {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.closePath();
    g.fill();
  };
  g.scale(w / 512, h / 290);
  g.fillStyle = "#ced8de";
  g.fillRect(0, 0, 512, 290);
  shade("#947654", 0, 170, 512, 141, 512, 276, 0, 276);
  shade("#78904c", 0, 149, 512, 163, 512, 201, 0, 201);
  shade("#e0d4bb", 0, 196, 140, 160, 289, 156, 203, 197);
  shade("#574950", 90, 107, 468, 0, 468, 154, 90, 163);
  shade("#b6b1a5", 89, 103, 480, -5, 480, 100, 87, 141);
  const bays = [
    90, 97, 105, 114, 124, 135, 147, 160, 174, 189, 205, 224, 246, 270, 297,
    327, 361, 399, 442, 479,
  ];
  for (let i = 0; i < bays.length - 1; i++) {
    const x = bays[i],
      u = bays[i + 1],
      a = (x - 90) / 388,
      b = (u - 90) / 388;
    const top = (t: number) => 112 - 104 * t,
      low = (t: number) => 139 - 46 * t;
    const r = x + (u - x) * 0.53;
    shade(
      i % 3 === 0 ? "#3b6172" : "#657885",
      x,
      top(a),
      r,
      top((a + b) * 0.5),
      r,
      low((a + b) * 0.5),
      x,
      low(a),
    );
    shade(
      "#dcccbc",
      x,
      142 - 41 * a,
      x + 1.5,
      142 - 41 * a,
      x + 1.5,
      161 - 6 * a,
      x,
      161 - 6 * a,
    );
  }
  for (const [x, y, r] of [
    [-12, 69, 73],
    [42, 47, 30],
    [499, 45, 56],
    [474, 83, 43],
    [414, 88, 17],
    [80, 121, 14],
  ]) {
    g.fillStyle = "#573f38";
    g.fillRect(x - 3, y, 5, 161 - y);
    for (const [dx, dy, c] of [
      [0, 0, "#7d4635"],
      [-0.37, -0.18, "#9a5544"],
      [0.05, -0.53, "#b97a43"],
      [0.36, -0.09, "#b16439"],
    ] as [number, number, string][]) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x + dx * r, y + dy * r, r * 0.684, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.fillStyle = "#f2f1ed";
  g.fillRect(0, 202, 512, 88);
  g.font = "900 33px Arial";
  g.fillStyle = "#cd3479";
  g.fillText("YOUR FUTURE IN", 10, 37, 244);
  g.fillStyle = "#ffffff";
  g.fillText("MATHEMATICS", 264, 37, 237);
  g.fillStyle = "#bb3377";
  g.fillRect(258, 163, 241, 27);
  g.fillStyle = "#ffffff";
  g.font = "bold 18px Arial";
  g.fillText("uwaterloo.ca/math-4", 280, 183, 210);
  g.fillStyle = "#222528";
  g.font = "bold 18px Arial";
  g.fillText("UNIVERSITY OF WATERLOO", 18, 235);
  g.fillStyle = "#323439";
  g.font = "16px Arial";
  g.fillText("Faculty of Mathematics", 18, 263);
  g.fillStyle = "#e1bb42";
  g.fillRect(18, 270, 206, 4);
  g.fillStyle = "#c73878";
  g.font = "bold 72px Arial";
  g.fillText("M4", 390, 272);
}

function signs(b: Build) {
  b.panel(84.115, 1.291, -164.018, 3.48, 1.114, -1.602, contractor, 320);
  b.panel(161.777, 1.118, -109.322, 4.203, 2.389, 0.398, campaign);
  b.panel(133.53, 1.619, -176.468, 3.484, 1.119, Math.PI, contractor, 320);
  b.panel(
    190.351,
    1.21,
    -176.217,
    1.33,
    0.991,
    Math.PI - 0.128,
    (g, w, h) => {
      contractor(g, w, h * 0.376);
      g.fillStyle = "#207054";
      g.fillRect(0, h * 0.376, w, h * 0.625);
      g.textAlign = "center";
      g.font = "bold 33px Arial";
      g.fillStyle = "#ffffff";
      g.fillText("GATE  1", w / 2, h * 0.775, w * 0.845);
    },
    192,
  );
}

export function m4Site(b: Build) {
  surface(b);
  fencing(b);
  signs(b);
}

// The two upper tiers are still open. The wrap print belongs on their
// exterior faces only, with metres baked into the Blender UVs.
export function siteSheathing() {
  const map = canvas(128, 128, (g, w, h) => {
    g.fillStyle = "#fff";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#c3c4c3";
    g.fillRect(0, 0, 0.9, h);
    g.fillRect(0, 0, w, 0.74);
    g.fillStyle = "#8b93a6";
    g.fillRect(9, 123, 47, 0.8);
    g.fillRect(72, 123, 47, 0.8);
    g.translate(64, 62);
    g.rotate(-0.438);
    g.fillStyle = "#57658a";
    g.textAlign = "center";
    g.font = "bold 19px Arial";
    g.fillText("GlasRoc", 0, 7, 72);
    g.fillStyle = "#8991a1";
    g.fillRect(-33, 10, 65, 1.2);
    g.fillRect(-31, -14, 44, 2.9);
    g.fillRect(16, -14, 13, 2.9);
    g.fillRect(-38, -15, 4, 5);
    g.fillStyle = "#64739a";
    g.fillRect(-3, 21, 6, 5);
    g.fillRect(-1, 19, 2, 10);
  });
  map.flipY = false;
  map.wrapS = map.wrapT = RepeatWrapping;
  return map;
}
