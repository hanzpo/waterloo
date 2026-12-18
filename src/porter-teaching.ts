// Bookable rooms on the east side of LIB 03.
import type { Build } from "./build.ts";
import { MeshStandardMaterial } from "three";
import { PI, canvas, textures as t } from "./build.ts";
import { axes, floorWalls } from "./plan.ts";
import { maple } from "./door-panels.ts";
import { pane } from "./door-joinery.ts";
import { learningTables, sandboxTables } from "./porter-classes.ts";
import { windowWall } from "./porter-interior.ts";

const grey = 0xc0bcb8,
  ink = 0x242426,
  white = 0xe8e5d9;
const diffuser = new MeshStandardMaterial({
  color: 0xe6e5dd,
  emissive: 0xfff8e7,
  emissiveIntensity: 1.51,
});
export function troffer(
  b: Build,
  x: number,
  z: number,
  top: number,
  w = 1.171,
) {
  b.box(x, top - 0.008, z, w + 0.019, 0.017, 0.581, 0xd2cec6);
  b.box(x, top - 0.019, z, w, 0.012, 0.544, 0xffffff, 0, 0, 0, diffuser);
  b.box(x, top - 0.028, z, w, 0.007, 0.041, 0xc3bdb2);
}

// Front half and back half of a shared oak desk, set on opposite
// wheeled frames. The centre seam runs between the opposing chairs.
export function seminarDesk(
  b: Build,
  [x, z, a]: number[],
  width: number,
  depth: number,
  oak = false,
) {
  const frame = axes(x, z, a);
  const top = (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    c: number,
    mat?: MeshStandardMaterial,
  ) => {
    const [xx, zz] = frame.point(u, v);
    b.box(xx, y, zz, w, h, d, c, a, 0, 0, mat);
  };
  if (oak) {
    for (const s of [-1, 1])
      top(
        0,
        0.736,
        s * (depth / 4 + 0.002),
        width,
        0.041,
        depth / 2 - 0.004,
        0xd5bc9f,
        maple(),
      );
  } else top(0, 0.746, 0, width, 0.034, depth, white);
  top(0, 0.691, 0, width - 0.154, 0.075, depth * 0.41, 0x5c5958);
  for (const s of [-1, 1]) {
    const u = s * (width / 2 - 0.129);
    if (oak) {
      for (const t of [-1, 1]) {
        top(u, 0.37, t * (depth / 2 - 0.086), 0.056, 0.672, 0.056, 0xc3c0ba);
        top(u, 0.044, t * (depth / 2 - 0.086), 0.051, 0.071, 0.059, ink);
      }
    } else {
      top(u, 0.379, 0, 0.061, 0.676, 0.107, grey, t.zinc);
      top(u, 0.085, 0, 0.066, 0.042, depth - 0.046, grey, t.zinc);
      for (const t of [-1, 1])
        top(u, 0.039, t * (depth / 2 - 0.072), 0.052, 0.062, 0.058, ink);
    }
  }
  floorWalls(b.walls, frame).rect(0, 0, width - 0.043, depth - 0.023, false);
}

function writingPanel(
  b: Build,
  x: number,
  z: number,
  a: number,
  w: number,
  h = 1.166,
) {
  const { point } = axes(x, z, a);
  // Suspended glass board, four visible stand-offs and pen shelf.
  b.box(x, 1.525, z, w, h, 0.025, 0xe1e5df, a, 0, 0, t.painted);
  for (const u of [-1, 1])
    for (const v of [-1, 1]) {
      const [j, k] = point(u * (w / 2 - 0.057), 0.016);
      b.pole(
        j,
        1.525 + v * (h / 2 - 0.053),
        k,
        0.038,
        0.014,
        0x74716b,
        a,
        PI / 2,
      );
    }
  const [j, k] = point(0, 0.058);
  b.box(j, 1.522 - h / 2, k, 0.407, 0.024, 0.082, 0xaaa9a4, a);
  b.box(j, 1.546 - h / 2, k, 0.143, 0.021, 0.024, 0x46494d, a);
}

const screen = new MeshStandardMaterial({
  metalness: 0.18,
  roughness: 0.213,
  color: 0x222730,
});
function display(
  b: Build,
  x: number,
  z: number,
  side: number,
  mobile: boolean,
) {
  const a = (side * PI) / 2;
  const w = mobile ? 1.752 : 1.864,
    h = mobile ? 1.025 : 1.087,
    y = mobile ? 1.322 : 1.513;
  const part = (
    v: number,
    Y: number,
    u: number,
    W: number,
    H: number,
    D: number,
    C: number,
    m?: MeshStandardMaterial,
  ) => b.box(x + side * v, Y, z - side * u, W, H, D, C, a, 0, 0, m);
  part(0, y, 0, w, h, 0.093, 0x17181a);
  part(0.051, y + 0.009, 0, w - 0.064, h - 0.091, 0.014, 0xffffff, screen);
  part(0.051, y - h / 2 + 0.025, 0, 0.09, 0.012, 0.014, 0x706b66);
  part(0.051, y - h / 2 + 0.023, w / 2 - 0.051, 0.017, 0.009, 0.014, 0x9faa73);
  if (!mobile) {
    part(-0.087, y, 0, 0.714, 0.563, 0.109, 0x343232);
    return;
  }
  for (const s of [-1, 1]) {
    part(-0.073, y + 0.159, s * (w / 2), 0.061, 0.164, 0.054, ink);
    part(-0.091, 0.719, s * 0.457, 0.049, 1.19, 0.063, ink);
    part(-0.086, 0.112, s * 0.457, 0.064, 0.064, 0.623, ink);
    for (const f of [-1, 1])
      part(-0.086 + f * 0.253, 0.052, s * 0.457, 0.071, 0.082, 0.056, ink);
  }
  part(0.023, 0.731, 0, 1.359, 0.041, 0.184, 0x1d1d21);
  part(-0.083, 0.347, 0, 0.912, 0.051, 0.046, 0x34353b);
  b.walls.add(
    [x - side * 0.053, z - w * 0.47],
    [x - side * 0.053, z + w * 0.47],
    0.117,
  );
}

function reel(b: Build, x: number, z: number, drop: number) {
  b.box(x, 2.833, z, 0.173, 0.045, 0.219, 0x5b5a56);
  b.pole(x, 2.733, z, 0.174, 0.125, ink, 0, 0, PI / 2);
  b.pole(x, 2.64 - drop / 2, z, 0.012, drop + 0.015, 0xcc9b35);
  b.pole(x, 2.61 - drop, z, 0.041, 0.069, 0xe2a635);
  b.pole(x, 2.576 - drop, z, 0.063, 0.029, 0xe8b353);
}

function clock(b: Build) {
  const x = 71.7612;
  b.pole(x, 2.097, 165.542, 0.343, 0.057, 0x2b2928, 0, PI / 2);
  let face = new MeshStandardMaterial({
    map: canvas(128, 128, (g, w, h) => {
      g.translate(w / 2, h / 2);
      g.fillStyle = "#edeae1";
      g.beginPath();
      g.arc(0, 0, 62, 0, PI * 2);
      g.fill();
      g.fillStyle = "#151719";
      g.textAlign = "center";
      g.font = "bold 12px Arial";
      for (let j = 1; j <= 12; j++) {
        const a = (2 * PI * j) / 12;
        g.fillText(String(j), 47 * Math.sin(a), 5 - 47 * Math.cos(a));
      }
      g.rotate(0.13);
      g.fillRect(-1, -39, 2, 43);
      g.rotate(1.97);
      g.fillRect(-2, -32, 4, 36);
    }),
    alphaTest: 0.49,
  });
  pane(b, x, 2.097, 165.573, 0.322, 0.322, face);
}

// The printed easel sits in the corridor, clear of the return arc.
function easel(b: Build) {
  b.pole(73.788, 0.023, 178.012, 0.418, 0.046, white);
  b.tube([73.788, 0.046, 178.012], [73.788, 1.665, 177.831], 0.029, white);
  b.box(73.788, 1.324, 177.896, 0.43, 0.647, 0.035, 0xedece4, -0.12, -0.112);
  b.panel(
    73.788,
    1.381,
    177.914,
    0.378,
    0.496,
    -0.12,
    (g, w, h) => {
      g.fillStyle = "#22252b";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#f6f3e8";
      g.fillRect(5, 5, w - 10, h - 10);
      g.fillStyle = "#e7b839";
      g.fillRect(6, 20, w - 12, 57);
      g.fillStyle = "#242629";
      g.font = "bold 21px Arial";
      g.textAlign = "center";
      g.fillText("Learning lab bookings", w / 2, 56, w - 24);
      g.font = "18px Arial";
      g.fillText("LIB 323", w / 2, 116);
      g.fillStyle = "#aaa9a3";
      for (let i = 0; i < 6; i++) g.fillRect(26, 151 + 25 * i, w - 52, 1);
      g.fillStyle = "#242427";
      g.fillRect(8, h - 23, w - 16, 15);
    },
    256,
  ).rotation.x = -0.112;
  b.walls.add([73.788, 178.012], [73.788, 177.913], 0.17, false);
}

export function learningLab(b: Build) {
  windowWall(b, 0, 67.416, 74.816, 0x9c2c54);
  clock(b);
  for (const x of [70.104, 73.152]) troffer(b, x, 179.527, 2.855);
  for (const x of [68.3322, 69.7038, 71.0754, 72.447, 73.8186]) {
    b.box(x, 2.697, 165.472, 0.478, 0.065, 0.075, white);
    b.box(x, 2.555, 165.465, 0.428, 0.243, 0.015, 0xe6e2da);
  }
  for (const z of [167.335, 170.383, 173.431, 176.479])
    for (const x of [68.885, 71.322, 73.761])
      if (z < 176 || x > 69) troffer(b, x, z, 2.855);
  for (const args of [
    [69.15, 167.375, 0.294],
    [73.015, 167.528, 0.207],
    [69.166, 170.706, 0.347],
    [72.874, 170.631, 0.259],
    [72.846, 173.701, 0.352],
  ] satisfies [number, number, number][])
    reel(b, ...args);
  for (const at of learningTables) seminarDesk(b, at, 1.765, 1.214, true);
  seminarDesk(b, [68.591, 173.767, 0.037], 1.349, 0.691);
  b.box(68.573, 0.562, 174.079, 1.187, 0.293, 0.025, 0xc9c5bb, 0.037);
  writingPanel(b, 67.449, 166.896, PI / 2, 2.35);
  writingPanel(b, 67.449, 171.526, PI / 2, 2.206);
  writingPanel(b, 74.781, 167.379, -PI / 2, 2.691);
  writingPanel(b, 74.781, 171.458, -PI / 2, 2.17);
  writingPanel(b, 74.781, 175.516, -PI / 2, 1.244);
  display(b, 67.56, 169.27, 1, false);
  display(b, 74.678, 173.763, -1, false);
  b.box(74.748, 0.202, 175.679, 0.043, 0.105, 0.247, ink);
  b.pole(74.55, 0.198, 176.453, 0.31, 0.396, 0xa2a09c);
  b.pole(74.55, 0.398, 176.453, 0.302, 0.014, 0x5d435f);
  b.box(69.021, 1.135, 177.379, 0.082, 0.107, 0.044, ink);
  b.box(69.024, 1.181, 177.404, 0.049, 0.008, 0.01, 0xd05443);
  // Clear pockets along the entry, in two heights as in the booking
  // photograph. Keep the labels entirely behind the open-door sweep.
  b.panel(69.125, 1.483, 176.166, 1.37, 0.593, PI / 2, (g, w, h) => {
    for (const [i, col] of [
      "#343760",
      "#4f666f",
      "#1f4470",
      "#7b3540",
      "#605f52",
    ].entries()) {
      const x = 7 + 101 * i,
        y = i === 3 ? 3 : 52;
      g.fillStyle = "#6e6b5e47";
      g.fillRect(x - 2, y - 1, 88, 143);
      g.fillStyle = "#edece7";
      g.fillRect(x, y, 85, 135);
      g.fillStyle = col;
      g.fillRect(x + 7, y + 11, 70, 31);
      g.fillStyle = "#f1f0e7";
      g.font = "bold 9px Arial";
      g.fillText(
        ["Library", "Research", "Writing", "Workshops", "Citations"][i],
        x + 11,
        y + 29,
      );
      g.fillStyle = "#818181";
      for (let j = 0; j < 9; j++)
        g.fillRect(x + 8, y + 53 + j * 6, 61 - (j % 3) * 8, 1);
      g.fillStyle = col;
      g.fillRect(x + 7, y + 122, 70, 6);
    }
  });
  easel(b);
}

function markerStand(b: Build, x: number, z: number, a: number) {
  // Small mobile marker board in the Daily Bulletin close-up.
  b.box(x, 1.271, z, 0.497, 0.69, 0.041, 0x959595, a);
  b.box(x, 1.248, z, 0.461, 0.607, 0.05, 0xf0efe9, a);
  b.box(x, 1.566, z, 0.151, 0.046, 0.051, 0xb5b3b1, a);
  b.box(x, 0.516, z, 0.035, 0.946, 0.042, 0x858688, a);
  b.box(x, 0.076, z, 0.429, 0.042, 0.05, 0x858688, a);
  for (const sign of [-1, 1]) {
    const u = x + sign * Math.cos(a) * 0.183,
      v = z - sign * Math.sin(a) * 0.183;
    b.box(u, 0.063, v, 0.043, 0.041, 0.39, 0x76777a, a);
  }
  b.walls.add([x, z], [x, z], 0.16, false);
}

export function sandbox(b: Build) {
  windowWall(b, -PI / 2, 182.019, 194.09, 0xe1ded7, 2.866);
  for (const z of [183.794, 187.452, 190.5, 193.548])
    for (const x of [78.636, 81.074, 84.122]) {
      if (z < 185 && x < 79) continue;
      troffer(b, x, z, 2.866);
    }
  // Full cork strip behind the boards. Side-wall rail returns toward
  // the vestibule, beyond the wheeled displays.
  b.box(81.375, 1.433, 194.042, 9.929, 2.866, 0.087, 0x861c43);
  b.box(81.327, 1.516, 193.962, 9.281, 1.468, 0.065, 0xb28d5e);
  for (const x of [78.554, 80.014, 82.497, 84.073])
    b.box(x, 1.518, 193.894, 1.421, 1.39, 0.073, 0xe9e6de);
  b.box(76.418, 1.556, 189.854, 0.058, 1.571, 8.057, 0x96704a);
  for (const z of [186.753, 189.592, 192.613])
    b.box(76.466, 1.568, z, 0.04, 1.516, 1.745, 0xe9e6de);
  b.box(76.697, 2.626, 189.902, 0.61, 0.47, 8.333, 0xe3e2dc);
  b.box(77.009, 2.631, 190.977, 0.027, 0.16, 1.812, 0x797874);
  b.box(81.327, 2.788, 193.819, 2.791, 0.121, 0.118, 0x242528);
  b.box(81.327, 1.827, 193.784, 2.706, 1.861, 0.029, 0x303037);
  b.box(81.327, 1.838, 193.762, 2.611, 1.815, 0.022, 0xebebe7);
  b.box(81.327, 0.875, 193.773, 2.754, 0.042, 0.049, 0x28272a);
  b.pole(81.322, 2.748, 189.013, 0.065, 0.235, 0x424346);
  b.box(81.322, 2.518, 189.013, 0.386, 0.204, 0.317, 0xd8d6cd);
  b.pole(81.432, 2.533, 189.176, 0.135, 0.045, 0x35373c, 0, PI / 2);
  // Copper-coloured lectern and small raised console beneath the
  // projector, visible at the far corner of the IST panorama.
  b.box(84.567, 0.523, 193.51, 0.595, 1.03, 0.477, 0x975f43, 0, 0, 0, maple());
  b.box(84.567, 1.063, 193.526, 0.664, 0.077, 0.521, 0x443832, 0, -0.083);
  b.box(84.572, 1.18, 193.697, 0.394, 0.249, 0.044, ink, 0, 0.104);
  b.walls.rect(84.567, 193.51, 0.602, 0.474);
  for (const at of sandboxTables) seminarDesk(b, at, 1.811, 0.785);
  for (const z of [189.404, 190.3, 191.196])
    seminarDesk(b, [81.31, z, 0], 1.129, 0.847);
  for (const z of [186.927, 189.606, 192.412]) {
    display(b, 77.024, z, 1, true);
    display(b, 85.652, z, -1, true);
  }
  markerStand(b, 79.974, 189.58, PI / 2);
  markerStand(b, 82.756, 186.977, -PI / 2);
  seminarDesk(b, [82.695, 183.237, -0.005], 2.354, 0.689);
}
