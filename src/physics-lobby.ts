import type { Walls } from "./motion.ts";
import type { World } from "./world.ts";
import {
  DoubleSide,
  MeshStandardMaterial,
  Path,
  Shape,
  ShapeGeometry,
  Vector3,
} from "three";
import { Build, textures as t } from "./build.ts";
import { physicsLevels } from "./physics-plan.ts";
import { cafeTables, lobbySeats } from "./physics-teaching.ts";

const [base] = physicsLevels;
const cream = 0xd7d4c7,
  ink = 0x252328,
  steel = 0x999895,
  nickel = 0xb6b7b2;
const bronze = 0x744f36,
  saddle = 0x684535,
  ash = 0xa28c7d;
const west = -Math.PI / 2;
const cutout = new MeshStandardMaterial({ side: DoubleSide, roughness: 0.5 });

// Outline of the pierced plastic chairs at the foot of 101. Leave the
// large voids open, including from behind when approaching from 102.
function chairBack() {
  const back = new Shape();
  back.moveTo(-0.182, 0);
  back.lineTo(0.182, 0);
  back.lineTo(0.223, 0.357);
  back.lineTo(0.195, 0.395);
  back.lineTo(-0.195, 0.395);
  back.lineTo(-0.223, 0.357);
  back.closePath();
  for (const [x, y, u, v] of [
    [-0.103, 0.081, 0.052, 0.047],
    [0.018, 0.102, 0.046, 0.069],
    [0.124, 0.083, 0.047, 0.048],
    [-0.125, 0.204, 0.067, 0.061],
    [0.104, 0.216, 0.054, 0.038],
    [-0.134, 0.322, 0.05, 0.047],
    [-0.019, 0.276, 0.046, 0.077],
    [0.132, 0.313, 0.064, 0.047],
  ]) {
    const hole = new Path();
    for (let j = 0; j < 8; j++) {
      const a = (-Math.PI * j) / 4,
        dx = u * Math.cos(a),
        dy = v * Math.sin(a),
        c = Math.cos(x * 2.1),
        s = Math.sin(x * 2.1);
      const p = [x + c * dx - s * dy, y + s * dx + c * dy];
      if (j === 0) hole.moveTo(...(p as [number, number]));
      else hole.lineTo(...(p as [number, number]));
    }
    back.holes.push(hole);
  }
  return new ShapeGeometry(back, 4);
}
const plastic = chairBack();
function woodBack() {
  const shape = new Shape();
  shape.moveTo(-0.15, 0);
  for (const [x, y] of [
    [0.15, 0],
    [0.196, 0.118],
    [0.157, 0.397],
    [0.132, 0.411],
    [-0.132, 0.411],
    [-0.157, 0.397],
    [-0.196, 0.118],
  ])
    shape.lineTo(x, y);
  shape.closePath();
  const loop = new Path();
  loop.absellipse(0, 0.311, 0.057, 0.052, 0, 2 * Math.PI, true, 0);
  shape.holes.push(loop);
  return new ShapeGeometry(shape, 6);
}
const walnut = woodBack();

function plinth(b: Build, x: number, z: number, color: number) {
  b.pole(x, 0.036, z, 0.443, 0.049, color);
  b.pole(x, 0.37, z, 0.087, 0.681, color);
  b.pole(x, 0.675, z, 0.296, 0.055, color);
}
function chair(
  b: Build,
  x: number,
  z: number,
  a: number,
  color: number,
  ply = false,
) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const p = (dx: number, dz: number): [number, number] => [
    x + dx * c + dz * s,
    z - dx * s + dz * c,
  ];
  b.box(x, 0.433, z, 0.428, 0.033, 0.393, color, a);
  const [u, v] = p(0, -0.179);
  b.shape(
    ply ? walnut : plastic,
    u,
    0.444,
    v,
    1,
    1,
    1,
    color,
    a,
    -0.142,
    0,
    cutout,
  );
  if (ply) {
    b.pole(x, 0.219, z, 0.073, 0.409, ink);
    b.pole(x, 0.025, z, 0.366, 0.037, ink);
  } else
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const [r, t] = p(0.182 * i, 0.172 * j);
        b.box(r, 0.21, t, 0.026, 0.431, 0.027, color, a, j * 0.109, -i * 0.085);
      }
  b.contact(x, z, 0.719, 0.778, 0.008, a);
}
function lobbySeating(b: Build, low: Walls) {
  for (const [x, z, chairs] of cafeTables) {
    plinth(b, x, z, ink);
    b.pole(x, 0.724, z, 0.941, 0.041, 0x6e5853);
    b.pole(x, 0.711, z, 0.947, 0.017, ink);
    low.add([x, z], [x, z], 0.459, false);
    for (const [a, color] of chairs) {
      const u = x - Math.sin(a) * 0.684,
        v = z - Math.cos(a) * 0.684;
      chair(b, u, v, a, color);
      low.add([u, v], [u, v], 0.244, false);
    }
    b.contact(x, z, 2.411, 2.384, 0.006);
  }
  // Linked seats include a low table in the break between the two runs.
  for (const [x, w] of [
    [149.812, 3.752],
    [153.984, 3.851],
  ]) {
    b.box(x, 0.342, 132.872, w, 0.065, 0.468, ink);
    for (const dx of [-w / 2 + 0.179, 0, w / 2 - 0.179]) {
      b.box(x + dx, 0.196, 132.873, 0.038, 0.297, 0.089, steel);
      b.box(x + dx, 0.026, 132.86, 0.044, 0.041, 0.462, steel);
    }
    low.rect(x, 132.872, w, 0.648, false);
    b.contact(x, 132.872, w + 0.415, 1.083, 0.007);
  }
  for (const { x, z } of lobbySeats.filter((s) => s.z > 132)) {
    b.box(x, 0.403, z, 0.584, 0.102, 0.56, 0x22252a);
    b.box(x, 0.723, z + 0.299, 0.584, 0.367, 0.102, 0x292a2e, 0, 0.144);
    b.box(x, 0.582, z + 0.343, 0.12, 0.391, 0.034, steel);
  }
  for (const x of [151.049, 151.664, 152.279, 152.894]) {
    b.box(x, 0.371, 132.873, 0.608, 0.043, 0.576, 0x674432, 0, 0, 0, t.wood);
  }
  for (const [x, w] of [
    [148.948, 3.028],
    [153.255, 3.533],
  ]) {
    b.box(x, 0.636, 133.304, w, 1.239, 0.229, 0xd5cbb3);
    b.box(x, 1.253, 133.282, w - 0.045, 0.028, 0.176, 0x706e66);
    for (const dz of [-0.041, 0.012, 0.068])
      b.box(x, 1.274, 133.282 + dz, w - 0.05, 0.013, 0.026, cream);
  }
}
function wasteBin(b: Build, x: number, z: number, a: number, walls: Walls) {
  const s = Math.sin(a),
    c = Math.cos(a);
  const box = (
    h: number,
    v: number,
    w: number,
    d: number,
    H: number,
    m: number,
  ) => b.box(x + v * s, h, z + v * c, w, H, d, m, a);
  box(0.52, 0, 0.519, 0.454, 1.004, 0x827f78);
  box(0.047, 0, 0.491, 0.424, 0.094, ink);
  box(0.91, 0.222, 0.427, 0.027, 0.157, ink);
  box(1.038, 0.023, 0.559, 0.477, 0.045, nickel);
  box(0.733, 0.238, 0.284, 0.014, 0.061, 0x3e4548);
  walls.rect(x, z, 0.47, 0.46, false);
}
function coldDrinks(g: CanvasRenderingContext2D, w: number, h: number) {
  const red = g.createLinearGradient(0, 0, w, 0);
  red.addColorStop(0, "#6e070f");
  red.addColorStop(0.34, "#e02724");
  red.addColorStop(0.72, "#bc101e");
  red.addColorStop(1, "#67131b");
  g.fillStyle = red;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#fff5ed";
  g.lineWidth = w * 0.083;
  g.beginPath();
  g.moveTo(-0.04 * w, 0.08 * h);
  g.bezierCurveTo(0.75 * w, 0.03 * h, 0.47 * w, 0.34 * h, 1.04 * w, 0.242 * h);
  g.moveTo(-0.12 * w, 0.665 * h);
  g.bezierCurveTo(0.58 * w, 0.841 * h, 0.72 * w, 0.562 * h, 1.08 * w, 0.61 * h);
  g.stroke();
  for (const [i, c] of [
    "#eef3f0",
    "#ae2731",
    "#152932",
    "#2b986a",
    "#e79632",
    "#e2e7eb",
    "#197385",
    "#8d4631",
  ].entries()) {
    const x = (0.152 + 0.232 * (i % 4)) * w,
      y = (0.139 + 0.202 * Math.floor(i / 4)) * h;
    g.fillStyle = "#161d21";
    g.beginPath();
    g.roundRect(x - 0.079 * w, y, 0.158 * w, 0.182 * h, 0.069 * w);
    g.fill();
    g.fillStyle = "#b5d8e1";
    g.fillRect(x - 0.059 * w, y + 0.044 * h, 0.118 * w, 0.093 * h);
    g.fillStyle = "#432318";
    g.fillRect(x - 0.036 * w, y + 0.06 * h, 0.072 * w, 0.063 * h);
    g.fillRect(x - 0.017 * w, y + 0.052 * h, 0.034 * w, 0.021 * h);
    g.fillStyle = c;
    g.fillRect(x - 0.036 * w, y + 0.083 * h, 0.072 * w, 0.023 * h);
  }
  g.fillStyle = "#201e22";
  g.fillRect(w * 0.23, 0.57 * h, w * 0.54, 0.137 * h);
  g.fillStyle = "#d4e0dc";
  g.fillRect(w * 0.252, 0.579 * h, w * 0.494, 0.118 * h);
  g.fillStyle = "#323034";
  g.font = "bold " + Math.round(w * 0.049) + "px sans-serif";
  g.textAlign = "center";
  g.fillText("COLD DRINKS", 0.5 * w, 0.648 * h);
}
function snackDisplay(g: CanvasRenderingContext2D, w: number, h: number) {
  const rows = [
    "#774738",
    "#ae8135",
    "#385559",
    "#803633",
    "#c06940",
    "#948135",
    "#b7482c",
    "#2d5461",
  ];
  g.fillStyle = "#171515";
  g.fillRect(0, 0, w, h);
  for (let row = 0; row < 5; row++) {
    const n = row < 2 ? 5 : 7,
      p = w / n;
    const y = (row * h) / 5;
    for (let k = 0; k < n; k++) {
      g.save();
      g.translate((k + 0.5) * p, y + 0.153 * h);
      g.rotate([-0.108, 0.049, 0, 0.097][(row * 3 + k) % 4]);
      g.fillStyle = rows[(row * 3 + k * 5) % rows.length];
      const a = (row === 4 ? 0.069 : 0.143) * h;
      g.beginPath();
      g.moveTo(0.413 * p, 0);
      g.lineTo(-0.4 * p, 0);
      g.lineTo(-0.444 * p, -a);
      g.lineTo(0.456 * p, -a);
      g.fill();
      const l = g.createLinearGradient(-0.45 * p, 0, 0.42 * p, 0);
      l.addColorStop(0, "#0007");
      l.addColorStop(0.216, "#fff4");
      l.addColorStop(0.677, "#fff0");
      l.addColorStop(1, "#1118");
      g.fillStyle = l;
      g.fillRect(-0.405 * p, -a, 0.819 * p, a);
      g.fillStyle = "#d8c289";
      g.fillRect(-p * 0.26, -a * 0.721, p * 0.514, a * 0.175);
      g.fillStyle = "#302f32";
      g.fillRect(-p * 0.182, -a * 0.333, p * 0.371, a * 0.138);
      g.restore();
    }
    g.fillStyle = "#47474a";
    g.fillRect(0, y + h * 0.154, w, h * 0.032);
    for (let k = 0; k < n; k++) {
      const x = (k + 0.491) * p;
      g.fillStyle = "#d0c8ba";
      g.fillRect(x - 0.116 * p, y + 0.161 * h, 0.247 * p, 0.013 * h);
      g.lineWidth = 0.015 * p;
      g.strokeStyle = "#b4aea6";
      g.beginPath();
      g.arc(x, y + 0.133 * h, 0.263 * p, 0, Math.PI * 2);
      g.stroke();
    }
  }
  const glare = g.createLinearGradient(0, 0, w * 0.96, h);
  glare.addColorStop(0, "#acc3d832");
  glare.addColorStop(0.27, "#abc6d715");
  glare.addColorStop(0.48, "#a7b5ca02");
  glare.addColorStop(0.81, "#c5c6be26");
  glare.addColorStop(1, "#d2ebf509");
  g.fillStyle = glare;
  g.fillRect(0, 0, w, h);
}
function vending(b: Build, collider: Walls) {
  // Both cabinets look back toward the glazed entrance, below the high
  // end of the return stair. A separate payment column catches the light.
  for (const [z, w, h, isRed] of [
    [127.414, 1.107, 1.839, false],
    [128.597, 0.996, 2.013, true],
  ] satisfies [number, number, number, boolean][]) {
    b.box(
      155.34,
      h * 0.5 + 0.047,
      z,
      0.951,
      h - 0.106,
      w,
      isRed ? 0x480f16 : ink,
    );
    b.box(155.295, 0.069, z, 0.817, 0.123, w - 0.126, ink);
    const a = z - 0.082;
    b.panel(
      154.861,
      isRed ? 1.065 : 1.192,
      a,
      isRed ? 0.756 : 0.821,
      isRed ? 1.774 : 1.079,
      west,
      isRed ? coldDrinks : snackDisplay,
      isRed ? 192 : 256,
    );
    b.box(154.842, 0.432, a, 0.055, 0.244, 0.683, 0x161819);
    b.box(154.81, 0.438, a, 0.041, 0.139, 0.618, 0x353338);
    b.box(154.804, 0.534, a, 0.039, 0.034, 0.621, steel);
    const p = z + w * 0.5 - 0.109;
    b.box(154.841, 1.236, p, 0.053, 1.011, 0.162, 0x151719);
    b.box(154.812, 1.46, p, 0.019, 0.093, 0.117, 0x6c9daa);
    b.box(154.773, 1.321, p, 0.078, 0.169, 0.113, 0x3f4141);
    b.box(154.728, 1.346, p, 0.021, 0.047, 0.078, 0x87bea1);
    b.box(154.78, 1.113, p, 0.131, 0.04, 0.103, nickel);
    b.contact(155.34, z, 1.562, 1.434, 0.008);
    collider.rect(155.316, z, 1.015, w);
  }
  b.box(155.784, 2.466, 129.026, 0.144, 0.765, 1.33, ink);
  b.box(155.706, 2.466, 129.026, 0.014, 0.684, 1.247, 0x1e2a46);
  b.box(155.692, 2.483, 129.026, 0.01, 0.004, 1.117, 0x3c4f71);
}

function studyLounge(b: Build, wall: Walls, low: Walls) {
  // 143 wraps the projection booth. The divider between the inset
  // banquettes is also the mounting post for the drinking fountain.
  for (const x of [134.306, 137.52]) {
    b.box(x, 1.237, 120.251, 2.724, 2.456, 0.082, bronze, 0, 0, 0, t.wood);
    b.box(x, 2.431, 120.641, 2.792, 0.084, 0.865, 0xac754e, 0, 0, 0, t.wood);
    b.box(x, 0.318, 120.627, 2.701, 0.355, 0.589, 0x322729);
    b.box(x, 0.421, 120.678, 2.706, 0.103, 0.562, 0x423634);
    b.box(x, 0.724, 120.401, 2.7, 0.506, 0.121, saddle, 0, -0.117);
    b.box(x, 0.846, 120.46, 2.678, 0.186, 0.109, ash, 0, -0.117);
    low.rect(x, 120.672, 2.719, 0.691, false);
    for (const offset of [-0.649, 0.649]) {
      const u = x + offset;
      b.pole(u, 2.376, 120.842, 0.138, 0.035, 0xffefd5, 0, 0, 0, t.daylight);
      plinth(b, u, 121.328, ink);
      b.box(u, 0.727, 121.328, 1.136, 0.045, 0.813, 0x79573e, 0, 0, 0, t.wood);
      b.box(u, 0.708, 121.328, 1.148, 0.023, 0.825, ink);
      chair(b, u, 122.097, Math.PI, 0x885737, true);
      low.rect(u, 121.349, 1.126, 0.796, false);
      low.add([u, 122.097], [u, 122.097], 0.243, false);
      b.contact(u, 121.472, 1.629, 2.236, 0.009);
    }
  }
  for (const x of [132.95, 138.881]) {
    b.box(x, 1.225, 120.645, 0.089, 2.45, 0.888, bronze, 0, 0, 0, t.wood);
    wall.rect(x, 120.642, 0.081, 0.869);
  }
  b.box(135.922, 1.232, 120.435, 0.506, 2.447, 0.463, cream);
  b.box(135.922, 1.451, 120.706, 0.439, 1.646, 0.126, nickel);
  b.box(135.922, 1.211, 120.784, 0.344, 0.473, 0.066, 0x58565a);
  b.box(135.922, 1.55, 120.817, 0.386, 0.181, 0.069, 0x31383b);
  b.box(135.922, 1.578, 120.861, 0.134, 0.072, 0.023, 0x65a5b4);
  b.box(135.922, 0.867, 120.994, 0.413, 0.131, 0.592, nickel);
  b.box(135.922, 0.949, 121.006, 0.367, 0.048, 0.509, steel);
  b.box(135.922, 0.663, 120.922, 0.352, 0.297, 0.425, steel);
  b.pole(136.047, 1.011, 121.177, 0.046, 0.123, nickel);
  wall.rect(135.922, 120.758, 0.485, 1.064);
  // Short return at the west end of the common area.
  b.box(130.343, 0.237, 124.855, 1.082, 0.47, 0.716, 0x362e2f);
  b.box(130.343, 0.642, 124.568, 1.096, 0.426, 0.133, saddle);
  b.box(130.343, 0.785, 124.578, 1.095, 0.152, 0.142, ash);
  low.rect(130.343, 124.855, 1.076, 0.71, false);
  b.box(129.843, 1.768, 124.613, 0.123, 2.369, 0.315, bronze);
}

export function physicsLobby(world: Pick<World, "walls" | "group">) {
  const pieces = new Build(Infinity);
  const b = pieces.raised(base);
  const low = world.walls.between(base - 0.145, base + 0.761);
  const wall = world.walls.between(base - 0.191, base + 1.869);
  studyLounge(b, wall, low);
  vending(b, wall);
  lobbySeating(b, low);
  wasteBin(b, 147.449, 132.888, Math.PI, low);
  wasteBin(b, 155.576, 129.691, west, low);
  const group = pieces.finish();
  group.name = "PHY lobby";
  group.userData = {
    center: new Vector3(144.15, base + 1.313, 127.857),
    eyeMin: base - 0.967,
    eyeMax: 5.27,
    views: [[113, 113, 161, 152]],
    range: 31,
  };
  for (const m of group.children) m.castShadow = false;
  world.group.add(group);
}
