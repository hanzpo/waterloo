import type { Target } from "./pac-pool-floor.ts";
import type { Build } from "./build.ts";
import type { Walls } from "./motion.ts";
import type { MeshStandardMaterial } from "three";
import type { switchback } from "./student-switchback.ts";
import { PI, textures as t } from "./build.ts";
import { floorWalls } from "./plan.ts";
import { tower, union, balcony, lounge, mainLevel } from "./student-floor.ts";
import { middle, outward, returning } from "./student-switchback.ts";
import { chalk, taskLight } from "./student-room.ts";
import { limestone, privateLeaf, plaque } from "./student-lower-room.ts";

const trim = 0x625e55,
  riser = 0xa39d94,
  hand = 0x61564a;
const side = PI / 2;
function pairedFlights(b: Build, f: ReturnType<typeof switchback>) {
  const { east, west, height, half } = f;
  const run = east - west;
  const step = run / 9;
  const rise = (f.top - f.base) / 20;
  const landing = -22.585;
  b.box(
    (landing + west) / 2,
    half - 0.099,
    middle,
    west - landing,
    0.198,
    2.392,
    0xd6d2c8,
    0,
    0,
    0,
    t.stone,
  );
  for (const v of [outward, returning]) {
    const sign = v === outward ? -1 : 1;
    const low = sign < 0 ? east : west;
    const y = height(low, v);
    for (let i = 0; i < 9; i++) {
      const x = low + sign * (i + 0.5) * step;
      const top = y + (i + 1) * rise;
      b.box(
        x,
        top - rise / 2 - 0.045,
        v,
        step,
        rise + 0.03,
        1.098,
        riser,
        0,
        0,
        0,
        t.stone,
      );
      // The topping overhangs the lip and keys into the next riser.
      b.box(x, top - 0.014, v, step + 0.014, 0.032, 1.106, 0x8d8a80);
      b.box(
        x - sign * (step / 2 - 0.019),
        top - 0.01,
        v,
        0.061,
        0.031,
        1.097,
        trim,
      );
    }
    const ang = Math.atan2(sign * rise * 10, run);
    b.box(
      (west + east) / 2,
      y + rise * 5 - 0.229,
      v,
      Math.hypot(run, 10 * rise),
      0.198,
      1.09,
      0xb8b3a8,
      0,
      0,
      ang,
    );
    for (const k of [-1, 1]) {
      const wall = v + k * 0.452;
      b.tube(
        [west, height(west, v) + 0.921, wall],
        [east, height(east, v) + 0.921, wall],
        0.041,
        hand,
      );
      b.tube(
        [west - 0.273, half + 0.921, wall],
        [west, half + 0.921, wall],
        0.041,
        hand,
      );
      b.tube(
        [east, height(east, v) + 0.921, wall],
        [east + 0.189, height(east, v) + 0.921, wall],
        0.041,
        hand,
      );
      for (const x of [west + 0.12, east - 0.117]) {
        b.box(
          x,
          height(x, v) + 0.855,
          wall + k * 0.048,
          0.028,
          0.127,
          0.104,
          trim,
        );
      }
    }
  }
  // The dividing return ends short of the back wall and the underside
  // of the next landing spans the entire turn.
  b.box(-22.412, half + 1.798, middle, 0.079, 1.137, 0.309, 0x8c8982);
  b.box(
    -22.362,
    half + 1.798,
    middle,
    0.032,
    1.069,
    0.268,
    0xfff8ea,
    0,
    0,
    0,
    t.lit,
  );
}

export function stairTower(b: Build, walls: Walls) {
  const floor = (lo: number, hi: number) =>
    floorWalls(walls.between(lo, hi), union);
  const ground = floor(-0.445, 2.607),
    upper = floor(3.337, 6.611),
    top = floor(7.022, 11.676);
  // The two lower doors do not stack exactly. 1519 swings out toward
  // the entrance. On 02 the closet bounds the inward swing of 2508.
  function wall(
    layer: Target | null,
    a: number[],
    d: number[],
    lo: number,
    hi: number,
    w = 0.182,
    finish = chalk,
    m?: MeshStandardMaterial,
  ) {
    if (layer) layer.add(a, d, w / 2);
    if (!m) return b.line(a, d, (lo + hi) / 2, w, hi - lo, finish);
    const length = Math.hypot(d[0] - a[0], d[1] - a[1]);
    const x = ((a[1] - d[1]) * w) / (2 * length),
      z = ((d[0] - a[0]) * w) / (2 * length);
    const ring = [
      [a[0] + x, a[1] + z],
      [d[0] + x, d[1] + z],
      [d[0] - x, d[1] - z],
      [a[0] - x, a[1] - z],
    ];
    for (let i = 0; i < 4; i++)
      b.wall(ring[i], ring[(i + 1) % 4], lo, hi - lo, m);
    if (hi < cap) b.floor(ring, hi, m);
  }
  const cap = 12.138;
  const back = -22.646;
  const block = limestone();
  wall(
    null,
    [back, -31.165],
    [back, -28.625],
    mainLevel,
    cap,
    0.183,
    0xffffff,
    block,
  );
  wall(
    null,
    [back, -28.61],
    [-17.302, -28.61],
    mainLevel,
    cap,
    0.198,
    0xffffff,
    block,
  );
  wall(
    null,
    [-21.369, middle],
    [-18.792, middle],
    mainLevel,
    lounge + 0.918,
    0.192,
    0xffffff,
    block,
  );
  wall(
    ground,
    [-18.923, -31.081],
    [-18.923, -29.965],
    mainLevel,
    2.14,
    0.166,
    0xb4afa4,
  );
  wall(
    ground,
    [-17.311, -31.298],
    [-17.311, -28.518],
    mainLevel,
    balcony,
    0.17,
    0xffffff,
    block,
  );
  wall(
    upper,
    [-16.995, -31.344],
    [-16.995, -28.535],
    balcony,
    lounge,
    0.15,
    0xffffff,
    block,
  );
  for (const [layer, z, u, lo, hi, name] of [
    [ground, -31.262, -18.124, mainLevel, balcony, "1519"],
    [upper, -31.221, -17.713, balcony, lounge, "2508"],
  ] as [
    ReturnType<typeof floorWalls>,
    number,
    number,
    number,
    number,
    string,
  ][]) {
    const left = (u as number) - 0.4945,
      right = (u as number) + 0.4945;
    wall(
      layer,
      [back, z as number],
      [left, z as number],
      lo as number,
      hi as number,
      0.282,
      0xffffff,
      block,
    );
    wall(
      layer,
      [right, z as number],
      [-15.796, z as number],
      lo as number,
      hi as number,
      0.282,
      0xffffff,
      block,
    );
    wall(
      null,
      [left, z as number],
      [right, z as number],
      (lo as number) + 2.206,
      hi as number,
      0.282,
      0xffffff,
      block,
    );
    b.line(
      [u as number, (z as number) - 0.092],
      [u as number, (z as number) + 0.09],
      (lo as number) + 0.009,
      0.888,
      0.018,
      trim,
    );
    plaque(
      b,
      left - 0.203,
      (lo as number) + 1.482,
      (z as number) - 0.159,
      PI,
      name,
      "Stairs",
    );
    const bay = b.raised(lo as number);
    privateLeaf(bay, -16.395, (z as number) - 0.142, PI, 0.887, 0x946447);
    b.sign(
      -16.402,
      (lo as number) + 1.485,
      (z as number) - 0.199,
      0.41,
      0.143,
      PI,
      lo === mainLevel ? "1807A" : "2805",
    );
    b.box(-17.988, (hi as number) - 0.359, -29.898, 1.666, 0.022, 2.339, chalk);
    taskLight(b, -17.981, (hi as number) - 0.415, -29.862, 1.294, side);
  }
  wall(
    upper,
    [-15.794, -31.364],
    [-15.794, -25.678],
    balcony,
    lounge,
    0.235,
    0xe5ded1,
  );
  wall(upper, [-15.793, -25.685], [-22.615, -25.685], balcony, lounge);
  // The gallery side landing on 03 ends at the closed 3101 cupboard.
  // The flight on its other side is the final climbing lane.
  wall(top, [-18.918, middle], [-18.918, -28.611], lounge, cap, 0.171);
  wall(
    top,
    [-18.917, -29.993],
    [-15.762, -29.993],
    lounge,
    cap,
    0.192,
    0xffffff,
    block,
  );
  wall(
    top,
    [back, -31.226],
    [-15.762, -31.226],
    lounge,
    cap,
    0.287,
    0xffffff,
    block,
  );
  wall(
    top,
    [-15.762, -30.093],
    [-15.762, -25.691],
    lounge,
    cap,
    0.171,
    0xeee8dd,
  );
  wall(
    null,
    [-15.762, -30.093],
    [-15.762, -31.081],
    lounge + 2.206,
    cap,
    0.171,
  );
  wall(top, [-15.762, -25.69], [-22.633, -25.69], lounge, cap);
  for (const f of tower) pairedFlights(b, f);
  const up = b.raised(lounge);
  privateLeaf(up, -15.676, -29.278, side, 0.887, 0x858987);
  plaque(up, -15.65, 1.469, -31.266, side, "3505", "Stairs");
  taskLight(b, -18.187, 11.427, -30.523, 1.751);
  b.box(-18.753, 11.525, -29.908, 7.628, 0.116, 2.336, chalk);
  // The lift fronts throw short shadows into the concrete recesses.
  for (const [y, x, z, number] of [
    [balcony, -15.675, -27.308, "2804"],
    [lounge, -15.676, -27.337, "3801"],
  ] as [number, number, number, string][]) {
    b.box(x + 0.014, y + 1.144, z, 0.047, 2.288, 1.612, 0x343335);
    for (const s of [-1, 1]) {
      b.box(
        x + 0.044,
        y + 1.085,
        z + s * 0.348,
        0.02,
        2.166,
        0.688,
        0xa2a19e,
        0,
        0,
        0,
        t.zinc,
      );
      b.box(
        x + 0.061,
        y + 1.136,
        z + s * 0.76,
        0.121,
        2.272,
        0.099,
        0xc3c2bc,
        0,
        0,
        0,
        t.zinc,
      );
    }
    b.box(
      x + 0.062,
      y + 2.221,
      z,
      0.122,
      0.126,
      1.421,
      0xc7c5ba,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(x + 0.03, y + 1.105, z - 0.993, 0.03, 0.286, 0.123, 0x7c7c78);
    b.box(x + 0.052, y + 1.12, z - 0.993, 0.026, 0.044, 0.046, 0xeacbae);
    b.sign(x + 0.083, y + 2.402, z, 1.011, 0.146, side, "LIFT   " + number);
  }
  // The 2509 sign faces the open landing, with no corridor wall across
  // either stair or lift on the vestibule sides.
  b.box(-19.013, balcony + 2.973, -33.377, 0.266, 0.719, 2.347, 0xb2a697);
  b.sign(
    -18.873,
    balcony + 2.919,
    -33.377,
    1.99,
    0.241,
    side,
    "PAC   •   RED SOUTH",
  );
}
