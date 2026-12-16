import type { Build } from "./build.ts";
import type { Walls } from "./motion.ts";
import type { Flight } from "./levels.ts";
import type { libraryLift } from "./library-lift.ts";
import { journalGround } from "./porter-interior.ts";
import { serviceFront } from "./porter-fixed.ts";
import * as T from "three";
import { PI, textures as t } from "./build.ts";
import { rectangle as rect } from "./student-market.ts";
import { taskLight } from "./student-room.ts";
import { acousticTile } from "./acoustic.ts";
import {
  wells,
  stairRuns,
  stairEntries,
  landingFront,
  levels,
  directory,
  portico,
} from "./library-floor.ts";
const chalk = 0xebe7d9,
  grey = 0x888881,
  base = 0x4a4341;
export const liftHole = rect(54.064, 187.962, 56.283, 193.687);
const tile = new T.MeshStandardMaterial({ color: 0xdcd9cf, roughness: 0.814 });
tile.onBeforeCompile = acousticTile;
let vinyl: T.MeshStandardMaterial,
  timber: T.MeshStandardMaterial,
  polished: T.MeshStandardMaterial;
function readingFloor() {
  if (!polished) {
    polished = speckled().clone();
    polished.color.setRGB(4.41, 4.279, 4.01);
    polished.normalScale.setScalar(0.037);
    polished.roughness = 0.314;
  }
  return polished;
}
function greyOak() {
  if (!timber) {
    timber = t.wood.clone();
    timber.color.setRGB(1.942, 2.071, 2.261);
    timber.aoMapIntensity = 0.653;
    timber.roughness = 0.682;
  }
  return timber;
}
function speckled() {
  if (!vinyl) {
    vinyl = t.pebbled.clone();
    vinyl.userData.scale = 1.382;
    vinyl.normalScale.setScalar(0.063);
    vinyl.color.setRGB(3.69, 3.89, 4.137);
    vinyl.roughness = 0.538;
    vinyl.aoMapIntensity = 0.11;
  }
  return vinyl;
}
export function plate(b: Build, n: number, height: number) {
  const f =
    n === 1
      ? [36.619, 164.033, 87.699, 215.213]
      : n === 2
        ? portico
        : n === 3
          ? [37.947, 165.409, 86.373, 213.831]
          : n === 4
            ? [49.368, 176.828, 74.952, 202.412]
            : [46.206, 173.666, 78.114, 205.574];
  const p = rect(...(f as [number, number, number, number]));
  const groundHoles = [liftHole],
    ceilingHoles = [liftHole];
  for (const w of wells) {
    const gap = rect(w.x - 2.045, w.start, w.x + 2.045, w.end - 0.049);
    if (n <= w.top) groundHoles.push(gap);
    if (n < w.top) ceilingHoles.push(gap);
  }
  const flooring =
    n === 2
      ? greyOak()
      : n === 1
        ? t.broadloom
        : n >= 6
          ? readingFloor()
          : speckled();
  if (n === 2) {
    const plan = rect(40.868, 168.329, 83.451, 210.911);
    // The terrace extends under the centre arch to the first doors.
    plan.splice(
      3,
      0,
      [66.344, 210.911],
      [66.344, 208.117],
      [57.976, 208.117],
      [57.976, 210.911],
    );
    b.floor(p, 0, t.path, [plan]);
    b.floor(plan, 0, flooring, groundHoles);
  } else if (n === 3) journalGround(b, p, flooring, groundHoles, tile);
  else b.floor(p, 0, flooring, groundHoles);
  const lid = n === 2 ? rect(40.926, 168.391, 83.396, 210.849) : p;
  b.floor(lid, height, tile, ceilingHoles, true);
  // An opaque return on the hidden side shades the underside of the stair
  // and keeps the sun from leaking into the level below when it is culled.
  b.floor(lid, height + 0.083, tile, ceilingHoles);
  if (n === 3) {
    // Stop the beams at the same edges as the ceiling around each stair.
    for (const x of [41.825, 50.747, 59.645, 68.486, 77.372, 84.968]) {
      const beam = (a: number, z: number) =>
        b.box(x, height - 0.12, (a + z) / 2, 0.233, 0.235, z - a, 0xb2aaa1);
      const hole = ceilingHoles.find(
        ([[l], [r]]) => x + 0.233 / 2 > l && x - 0.233 / 2 < r,
      );
      if (hole) {
        beam(165.574, hole[0][1]);
        beam(hole[2][1], 213.646);
      } else beam(165.574, 213.646);
    }
  }
  if (n !== 2) {
    b.walls.rect(
      (f[0] + f[2]) / 2,
      (f[1] + f[3]) / 2,
      f[2] - f[0],
      f[3] - f[1],
    );
  }
}
function flightMesh(b: Build, f: Flight) {
  const { width, steps, run, angle, at, surface, low, high } = f;
  const step = run / steps,
    rise = (high - low) / steps;
  for (let j = 0; j < steps; j++) {
    const u = (j + 0.5) * step,
      [x, z] = at(u, 0),
      h = surface(u),
      [sx, sz] = at(u - step / 2 + 0.029, 0);
    b.box(x, h - 0.031, z, step, rise + 0.062, width, 0xb6ab99, angle);
    b.box(
      sx,
      h + rise * 0.5 + 0.003,
      sz,
      0.049,
      0.008,
      width - 0.024,
      0x4a4543,
      angle,
    );
  }
  const [x, z] = at(run / 2, 0);
  b.box(
    x,
    (low + high) * 0.5 - 0.18,
    z,
    Math.hypot(high - low, run),
    0.205,
    width,
    0xc9c4b8,
    angle,
    0,
    Math.atan2(high - low, run),
  );
  for (const v of [-0.894, 0.894]) {
    const p = (u: number, y: number): [number, number, number] => {
      const [x, z] = at(u, v);
      return [x, surface(u) + y, z];
    };
    b.tube(p(-0.112, 0.895), p(run + 0.067, 0.895), 0.059, base);
    for (let i = 0; i <= 4; i++)
      b.tube(p((i * run) / 4, -0.09), p((i * run) / 4, 0.896), 0.038, 0x514b48);
  }
}
export function returns(
  b: Build,
  w: (typeof wells)[number],
  index: number,
  n: number,
) {
  const run = stairRuns[index][n - 1];
  if (!run) return;
  const { up, back, mid } = run;
  flightMesh(b, up);
  flightMesh(b, back);
  const len = w.end - w.turn;
  b.box(w.x, mid - 0.123, w.turn + len / 2, 4.053, 0.246, len, 0xa49d91);
  b.box(w.x, mid - 0.052, w.turn + 0.039, 4.047, 0.108, 0.086, 0x64584e);
  b.box(w.x, mid + 0.896, w.end - 0.23, 3.811, 0.065, 0.076, base);
  for (const s of [-1, 1])
    b.box(
      w.x + s * 1.91,
      mid + 0.898,
      w.turn + 0.802,
      0.061,
      0.056,
      1.66,
      base,
    );
  taskLight(b, w.x, mid + 2.58, w.end - 0.4, 1.827);
}
export function registerStaircase(walls: Walls, w: (typeof wells)[number]) {
  const all = walls.between(levels[1]! - 0.83, levels[w.top]! + 1.8);
  for (const s of [-1, 1]) {
    all.add([w.x + s * 2.064, w.start], [w.x + s * 2.064, w.end], 0.078);
  }
  all.add([w.x - 2.058, w.end], [w.x + 2.058, w.end], 0.079);
  all.add([w.x, w.start + 0.096], [w.x, w.turn - 0.038], 0.079);
  // Blank off the unused half of the well at both terminals.
  walls
    .between(levels[1]! - 0.61, levels[1]! + 0.654)
    .add([w.x, w.start], [w.x + 2.072, w.start], 0.068);
  walls
    .between(levels[w.top]! - 0.614, levels[w.top]! + 0.606)
    .add([w.x - 2.074, w.start], [w.x, w.start], 0.068);
}
function shaftWalls(
  b: Build,
  n: number,
  H: number,
  w: (typeof wells)[number],
  index: number,
) {
  const x = w.x,
    front = landingFront(n, index);
  const floorH = n === w.top ? H : levels[n + 1]! - levels[n]!;
  const lintel = n === w.top ? H : floorH - 0.036;
  const openings = stairEntries.filter(
    (d) => d.well === index && d.storey === n,
  );
  // A jamb gap cuts the actual wall and the skirting. The shaft guards
  // start beyond these openings, alongside the steps.
  function segment(side: number, a: number, c: number) {
    if (c - a < 0.001) return;
    const u = x + side * 2.078;
    const ends = (v: number): [number, number] => (side ? [u, v] : [v, front]);
    const width = side ? 0.136 : 0.146;
    const h = side ? floorH : lintel;
    b.line(ends(a), ends(c), h / 2, width, h, chalk);
    b.line(ends(a), ends(c), 0.068, width + 0.014, 0.136, base);
    if (side) c = Math.min(c, w.start);
    if (c > a) b.walls.add(ends(a), ends(c), width / 2);
  }
  function close(side: number, a: number, c: number) {
    const d = openings.find((e) => e.side === side);
    if (!d) {
      segment(side, a, c);
      return;
    }
    const p = side ? d.z : d.x;
    segment(side, a, p - d.width * 0.5);
    segment(side, p + d.width * 0.5, c);
    const rise = lintel - 2.18;
    b.box(
      d.x,
      2.18 + rise / 2,
      d.z,
      d.width,
      rise,
      side ? 0.136 : 0.146,
      chalk,
      d.angle,
    );
  }
  const staff = n === 4 || n === 5;
  for (const s of [-1, 1]) {
    if (!staff) {
      close(s, front + 0.073, w.end - 0.081);
      continue;
    }
    // The two private levels each have a pair of *side* leaves. On 04
    // the west stair also takes in the short throat beside the lifts.
    const u = x + s * 2.078;
    const extra = n === 4 && index === 0 && s === 1 ? 2.362 : 0;
    if (extra) {
      for (const v of [front, w.start - 0.073]) {
        const a = [u + 0.068, v],
          c = [u + extra, v];
        b.line(a, c, lintel / 2, 0.146, lintel, chalk);
        b.walls.add(a, c, 0.073);
      }
    }
    serviceFront(
      b,
      lintel,
      (-s * PI) / 2,
      u + extra,
      front + 0.073,
      w.start - 0.146,
      [[187.343, 1.017, s]],
    );
    segment(s, w.start - 0.146, w.end - 0.081);
  }
  b.box(x, floorH / 2, w.end, 4.292, floorH, 0.162, chalk);
  if (n !== 2 || index !== 2) {
    if (staff) {
      if (n === 4 && index === 1) {
        // The additional north door from landing 403.
        serviceFront(b, lintel, 0, front, x - 2.146, x + 2.146, [
          [73.869, 0.984, -1],
        ]);
      } else close(0, x - 2.146, x + 2.146);
      b.sign(x, 1.698, front + 0.079, 1.06, 0.258, 0, "STAFF ONLY", "#514387");
    } else {
      close(0, x - 2.146, x + 2.146);
      const signY = index === 2 && n === 3 ? 2.414 : 1.695;
      b.box(x, signY, front + 0.095, 0.794, 0.211, 0.034, 0x464077);
      b.sign(x, signY, front + 0.116, 0.765, 0.183, 0, "FLOOR " + n, "#3e3982");
    }
  } else {
    b.box(x, lintel - 0.154, front, 4.292, 0.308, 0.149, chalk);
  }
  if (n === 1 || n === w.top) {
    b.box(
      x + (n === 1 ? 1 : -1) * 1.023,
      0.592,
      w.start,
      2.032,
      1.184,
      0.134,
      chalk,
    );
    b.box(
      x + (n === 1 ? 1 : -1) * 1.023,
      1.216,
      w.start,
      2.056,
      0.068,
      0.185,
      grey,
    );
  }
  taskLight(b, x, Math.min(2.916, H - 0.085), w.start - 0.681);
}
export function cores(
  b: Build,
  n: number,
  h: number,
  lift: ReturnType<typeof libraryLift>,
) {
  for (const [index, w] of wells.entries())
    if (n <= w.top) shaftWalls(b, n, h, w, index);
  lift.landing(b, n, h);
  if (n === 4 || n === 5) return;
  b.sign(
    56.451,
    2.326,
    190.821,
    1.244,
    0.215,
    PI / 2,
    "ELEVATORS  /  " + n,
    "#47387d",
  );
  b.box(56.409, 1.846, 190.824, 0.053, 0.582, 0.524, 0x554f4c);
  b.panel(
    56.445,
    1.846,
    190.824,
    0.485,
    0.546,
    PI / 2,
    (g, W, H) => {
      g.fillStyle = "#302e5b";
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#fff";
      g.font = "bold 38px Arial";
      g.fillText("DANA PORTER", 24, 58);
      for (let i = 1; i <= 10; i++) {
        const y = H * (0.942 - (i - 1) * 0.084);
        g.font = "bold 36px Arial";
        g.fillStyle = i === n ? "#ffcf2b" : "#ffffff";
        g.fillText(i as any, 24, y);
        g.font = "32px Arial";
        g.fillText(directory[i], 94, y, 392);
      }
    },
    512,
  );
}
