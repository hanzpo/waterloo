import type { Build } from "./build.ts";
import { MeshStandardMaterial } from "three";
import { acousticTile } from "./acoustic.ts";
import { PI, textures as t } from "./build.ts";
import { pane } from "./door-joinery.ts";
import { maple } from "./door-panels.ts";
import { awardsHall } from "./student-honours.ts";
import { climbing } from "./student-climbing.ts";
import { chalk, frame, white } from "./student-room.ts";
import {
  climbingEntry,
  climbingWidth,
  studioEntries,
  studioLength,
  studioSide,
} from "./student-studio-floor.ts";

const half = PI / 2;
const trim = 0xa7a59f,
  aluminium = 0xc4c4bc,
  oak = 0xeac599,
  top = 9.128;
export const expansionTile = new MeshStandardMaterial({
  color: 0xf2efe6,
  roughness: 0.81,
});
expansionTile.onBeforeCompile = acousticTile;

// The maple face is on axis with the ground-floor walk. Two sets of
// narrow lights line up with the joints in the removable panels inside.
function mapleEnd(b: Build) {
  const a = -33.311,
    z = -203.036;
  const height = 9.432;
  const edge = (i: number) => a + i * 1.0322;
  const bay = (l: number, r: number, base: number, end: number) => {
    b.box(
      (l + r) * 0.5,
      (base + end) * 0.5,
      z,
      r - l,
      end - base,
      0.205,
      oak,
      0,
      0,
      0,
      maple(),
    );
    b.box(
      (l + r) * 0.5,
      (base + end) * 0.5,
      z - 0.111,
      r - l - 0.011,
      end - base - 0.011,
      0.022,
      chalk,
    );
  };
  b.walls.add([a, z], [-24.021, z], 0.112);
  for (let i = 0; i < 9; i++) {
    const l = edge(i),
      r = edge(i + 1);
    const lower = i === 2 || i === 8,
      upper = i === 0 || i === 7;
    if (!lower && !upper) bay(l, r, 0.045, height);
    else {
      const x = lower ? r - 0.214 : l + 0.121;
      const y = lower ? 0.142 : 5.128,
        H = lower ? 4.752 : 4.246;
      bay(l, x, y, y + H);
      bay(x + 0.163, r, y, y + H);
      bay(l, r, 0.045, y);
      bay(l, r, y + H, height);
      pane(b, x + 0.0815, y + H * 0.5, z, 0.161, H, t.insideGlass, 0xe9fafb);
      for (const v of [y + H * 0.33, y + H * 0.667])
        b.box(x + 0.081, v, z, 0.164, 0.038, 0.203, trim);
    }
    if (i) b.box(l, 4.741, z + 0.104, 0.013, 9.35, 0.008, 0x986f4d);
  }
  b.box(-28.667, 5.042, z + 0.104, 9.291, 0.021, 0.009, 0xa97d58);
  b.box(-28.662, 0.109, z + 0.114, 9.299, 0.116, 0.028, trim);
}

function studioShell(b: Build) {
  // The activity floor opens as one room. The pocket along its
  // diagonal side holds the two stacks of the retractable wall.
  const footprint = [
    studioSide.point(0, 0),
    studioSide.point(-studioLength, 0),
    [-22.467, -223.255],
    [-22.407, -214.481],
    [-24.021, -214.481],
    [-24.021, -203.036],
  ];
  const floor = t.wood.clone();
  floor.roughness = 0.409;
  floor.normalScale.setScalar(0.123);
  floor.color.setRGB(1.163, 1.218, 1.242);
  b.floor(footprint, 0.073, floor);
  b.floor(footprint, top, expansionTile, [], true);
  // The grille above the lower wall appears in the opening tour of
  // the studio. It steps where the partition folds back.
  const p = (d: number, s = 0) => studioSide.point(-d, s);
  const strip = (
    l: number,
    r: number,
    s: number,
    y: number,
    h: number,
    w: number,
    c: number,
  ) => b.line(p(l, s), p(r, s), y, w, h, c);
  let start = 0;
  for (const door of [...studioEntries, null]) {
    const stop = door ? door.offset - door.width / 2 : studioLength;
    strip(start, stop, 0, 4.622, 9.154, 0.184, chalk);
    strip(start, stop, 0.012, 0.112, 0.119, 0.224, trim);
    b.walls.add(p(start), p(stop), 0.098);
    if (!door) break;
    const end = stop + door.width;
    strip(stop, end, 0, 5.916, 6.539, 0.184, chalk);
    const [x, z] = p(door.offset, 0.105);
    b.sign(
      x,
      2.882,
      z,
      1.039,
      0.241,
      studioSide.angle,
      "STUDIO   " + door.name,
    );
    start = end;
  }
  for (const [l, r] of [
    [3.455, 10.552],
    [11.906, 16.992],
  ]) {
    strip(l, r, -0.416, 3.578, 0.104, 0.758, chalk);
    for (let k = 0; k < 5; k++)
      strip(l, r, -0.128 - 0.149 * k, 3.483, 0.102, 0.037, trim);
    for (const d of [l, r]) {
      const [x, z] = p(d, -0.416);
      b.box(x, 3.436, z, 0.05, 0.268, 0.758, trim, studioSide.angle);
    }
  }
  for (const [u, v] of [
    [-34.01, 1],
    [-22.768, -1],
  ]) {
    for (let i = 0; i < 4; i++) {
      b.box(u + v * 0.098 * i, 4.49, -214.534, 0.091, 8.842, 0.811, 0xcdc8bd);
    }
    b.walls.add([u, -214.534], [u + 0.299 * v, -214.534], 0.408);
  }
  b.box(-28.652, 8.992, -214.534, 11.709, 0.257, 0.173, aluminium);
  // A square return, then tall lights beside the entrance passage.
  for (const [front, back] of [
    [-210.461, -214.481],
    [-203.044, -203.356],
  ]) {
    const z = (front + back) / 2;
    b.box(-24.021, 4.753, z, 0.212, 9.413, front - back, chalk);
    b.box(-24.021, 0.119, z, 0.237, 0.136, front - back, trim);
  }
  b.line([-24.13, -214.481], [-22.323, -214.481], 4.556, 0.178, 9.028, chalk);
  b.walls.add([-24.021, -214.481], [-22.323, -214.481], 0.103);
  b.walls.add([-24.021, -203.05], [-24.021, -214.481], 0.105);
  pane(
    b,
    -24.021,
    4.544,
    -206.908,
    7.106,
    8.975,
    t.insideGlass,
    0xffffff,
    half,
  );
  for (let i = 0; i <= 6; i++)
    b.box(-24.021, 4.56, -203.356 - i * 1.184, 0.134, 9.026, 0.059, aluminium);
  for (const y of [0.124, 2.609, 4.024, 8.98])
    b.box(-24.021, y, -206.908, 0.159, 0.084, 7.106, aluminium);
  b.box(-23.908, 3.98, -206.908, 0.141, 1.247, 7.174, chalk);
  b.box(-23.243, 4.544, -208.772, 1.573, 0.133, 11.417, chalk);
  for (const z of [-205.22, -209.119, -212.848]) {
    b.box(-23.121, 4.451, z, 0.638, 0.046, 0.087, white, 0, 0, 0, t.lit);
  }
  b.pole(-23.948, 4.586, -219.618, 0.424, 9.122, 0xd2cfc6);
  b.walls.add([-23.948, -219.618], [-23.948, -219.618], 0.209);
  for (const z of [
    -205.741, -209.232, -212.723, -216.214, -219.705, -222.326,
  ]) {
    for (const x of [-25.884, -29.012, -32.155]) {
      b.box(x, top - 0.046, z, 0.518, 0.082, 0.518, 0xb9bab5);
      b.box(x, top - 0.094, z, 0.424, 0.021, 0.424, white, 0, 0, 0, t.lit);
    }
  }
}

function studioLane(b: Build) {
  const [x, z] = climbingEntry.point(0, 0),
    halfWidth = climbingWidth * 0.5;
  // This header extends to the top of the gym. Neither the overhead
  // lights nor the climbing holds pass through the studio ceiling.
  for (const [l, r] of [
    [-35.705, -35.398],
    [-34.302, -22.337],
  ]) {
    b.box((l + r) / 2, 6.627, -223.255, r - l, 13.184, 0.188, chalk);
    b.walls.add([l, -223.255], [r, -223.255], 0.096);
  }
  b.box(-34.85, 7.892, -223.255, 1.096, 10.785, 0.188, chalk);
  b.box(-34.85, 0.343, -223.255, 1.096, 0.599, 0.188, chalk);
  pane(b, -34.85, 1.571, -223.255, 1.097, 1.868, t.insideGlass);
  b.walls.add([-35.398, -223.255], [-34.302, -223.255], 0.076);
  b.box(x, 7.925, z, climbingWidth, 10.559, 0.188, chalk, climbingEntry.angle);
  const [u, v] = climbingEntry.point(0, 0.123);
  b.sign(
    u,
    2.9,
    v,
    1.248,
    0.191,
    climbingEntry.angle,
    "CLIMBING WALL   1214",
    "#25282c",
  );
  const corners = [
    [-38.016, -204.356],
    [-38.169, -204.617],
    [-36.99, -205.754],
    [-40.929, -209.466],
    [-43.087, -207.23],
    [-44.251, -208.336],
    [-41.261, -211.515],
    [-38.08, -214.515],
    [-42.897, -219.077],
    climbingEntry.point(-halfWidth, 0),
  ];
  b.line(corners.at(-1)!, [-37.181, -225.081], 6.855, 0.182, 13.638, chalk);
  const walk = [
    [-33.311, -203.036],
    [-35.705, -223.255],
    ...corners.slice().reverse(),
    [-35.682, -202.189],
  ];
  b.floor(walk, 3.702, expansionTile, [], true);
  for (let i = 1; i < corners.length; i++) {
    const a = corners[i - 1],
      d = corners[i];
    b.line(a, d, 4.713, 0.198, 9.338, chalk);
    b.line(a, d, 0.121, 0.227, 0.143, trim);
    b.walls.add(a, d, 0.104);
  }
  for (const z of [
    -205.381, -207.319, -209.257, -211.195, -213.133, -215.071, -217.009,
    -218.947, -220.885, -222.823,
  ]) {
    const X = -35.201 + (z + 205.381) * 0.118;
    b.box(X, 3.666, z, 1.617, 0.052, 0.071, white, 0, 0, 0, t.lit);
  }
  // A flush return separates the glazed outer landing from the
  // boulder. Keep this jamb west of the block of the outer doors.
  b.sign(-32.564, 2.37, -202.908, 1.277, 0.204, 0, "←  STUDIOS");
  b.sign(-35.302, 3.262, -203.692, 2.156, 0.283, -0.198, "CLIMBING WALL    ↑");
  b.box(-35.302, 3.263, -203.732, 2.212, 0.348, 0.052, frame, -0.198);
  for (const X of [-35.941, -34.662])
    b.box(X, 3.546, -203.731 + (X + 35.302) * 0.2, 0.018, 0.394, 0.018, frame);
}

export function studios(b: Build) {
  mapleEnd(b);
  studioShell(b);
  studioLane(b);
  awardsHall(b);
  climbing(b, expansionTile);
}
