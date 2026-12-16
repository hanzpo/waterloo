import type { steppedFourth } from "./mc-four-floor.ts";
import type { firstClasses, secondClasses } from "./mc-classrooms.ts";
import type { World } from "./world.ts";
import type { sixthClasses, tutte } from "./mc-seminars.ts";
import type { Frame } from "./plan.ts";
import { Build, PI, textures as t } from "./build.ts";
import { floorWalls } from "./plan.ts";
import { roomSeats } from "./mc-classrooms.ts";
import {
  board,
  consoleDesk,
  deskChair,
  looseTable,
  registerClass,
  screen,
} from "./mc-teaching.ts";
import { H } from "./mc-high-halls.ts";
import {
  flowGraph,
  capacities,
  feedback,
  transfer,
  factors,
} from "./mc-seminar-notes.ts";

const steel = 0x434444,
  warmGrey = 0xb9b2a4;
function feltTable(b: Build, r: any) {
  const [x, z, w, d] = r.table;
  const study = r.number === "5437" || r.number === "5459";
  const channels = !study && d > 4;
  const oak = r.number === "5201";
  const top = study ? 0xd8d0ba : oak ? 0x976d49 : 0xbfb099;

  // The TA table has no chair on the short end near the door.
  // Keep that end flush to preserve the entrance and turning space.
  const lead = r.table[4] ? 0.598 : 0;
  b.walls.rect(x, z + (0.598 - lead) / 2, w + 1.174, d + lead + 0.598, false);
  b.contact(x, z, w + 2.475, d + 2.475, 0.009);
  b.box(x, 0.713, z, w + 0.011, 0.045, d + 0.012, oak ? 0x634c3a : steel);
  const count = r.pieces ?? (d > 7 ? 4 : d > 4 ? 3 : 1);
  for (let i = 0; i < count; i++) {
    const centre = z + d * ((i + 0.5) / count - 0.5);
    b.box(x, 0.74, centre, w, 0.024, d / count - 0.008, top);
    if (channels) {
      b.box(x, 0.752, centre, 0.149, 0.019, 0.357, steel);
      b.box(x, 0.762, centre, 0.096, 0.006, 0.337, 0x8f8f89);
      b.box(x - 0.052, 0.765, centre + 0.072, 0.039, 0.007, 0.079, 0x282927);
    }
  }
  if (r.pieces) {
    for (let i = 0; i < count; i++) {
      const centre = z + d * ((i + 0.5) / count - 0.5);
      for (const u of [-1, 1])
        for (const v of [-1, 1])
          b.box(
            x + u * (w / 2 - 0.09),
            0.349,
            centre + v * (d / (2 * count) - 0.07),
            0.042,
            0.698,
            0.042,
            steel,
          );
    }
  } else if (study) {
    for (const u of [-1, 1])
      for (const v of [-1, 1])
        b.box(
          x + u * (w / 2 - 0.118),
          0.355,
          z + v * (d / 2 - 0.118),
          0.055,
          0.71,
          0.055,
          steel,
        );
  } else {
    for (const side of [-1, 1])
      b.box(
        x + side * (w / 2 - 0.209),
        0.645,
        z,
        0.092,
        0.134,
        d - 0.115,
        steel,
      );
    for (let i = 0; i <= count; i++) {
      const v = z + (0.5 - i / count) * (d - 1.082);
      b.box(x, 0.351, v, w * 0.43, 0.682, 0.149, oak ? 0x76523a : 0x64605d);
      b.box(x, 0.039, v, w * 0.82, 0.079, 0.234, steel);
    }
  }
  for (const s of roomSeats(r)) deskChair(b, s.u, s.v, true, s.facing - PI);
}

function classTables(b: Build, r: any) {
  for (const [z, l, h, n] of r.runs) {
    if (r.split) {
      const seam = l + (r.split * (h - l)) / n;
      looseTable(b, (l + seam) / 2, z, seam - l, 0xc7baa6);
      looseTable(b, (seam + h) / 2, z, h - seam, 0xc7baa6);
    } else looseTable(b, (l + h) / 2, z, h - l, 0xc7baa6);
    b.walls.rect((l + h) / 2, z + 0.189, h - l, 0.961, false);
    b.contact((l + h) / 2, z + 0.136, h - l + 0.681, 1.48, 0.009);
  }
  for (const s of roomSeats(r)) deskChair(b, s.u, s.v, true);
}

function wipe(
  b: Build,
  w: number,
  depth = 0,
  u = 0,
  notes?: (b: any, x: any, width: any) => void,
) {
  const side = depth ? -1 : 1;
  b.box(u, 1.516, depth + 0.053 * side, w, 1.284, 0.062, 0x7a7773);
  if (notes) notes(b, u, w);
  else b.box(u, 1.514, depth + 0.087 * side, w - 0.047, 1.231, 0.018, 0xfffcf6);
  b.box(
    u,
    0.886,
    depth + 0.141 * side,
    w - 0.049,
    0.027,
    0.177,
    0xbebdb9,
    0,
    0,
    0,
    t.zinc,
  );
  b.box(u + w / 4, 0.934, depth + 0.145 * side, 0.169, 0.068, 0.069, 0x353631);
  for (const [x, c] of [
    [-0.082, 0x314c73],
    [0.088, 0x873026],
  ])
    b.box(u + x, 0.919, depth + 0.166 * side, 0.144, 0.035, 0.021, c);
}

function wallControls(b: Build, x: number) {
  b.box(x, 1.217, 0.036, 0.18, 0.145, 0.044, 0x52504c);
  b.box(x, 1.218, 0.061, 0.141, 0.109, 0.015, 0x242427);
  b.box(x - 0.018, 1.201, 0.072, 0.074, 0.045, 0.008, 0x477797);
  b.box(x - 0.151, 0.446, 0.027, 0.08, 0.124, 0.043, 0xd0cdc4);
}

function lights(b: Build, r: any) {
  const wide = r.width > 7.816;
  const us =
    wide || r.number === "6460"
      ? [-2.71, 0, 2.71]
      : r.width > 4.9 || r.number === "6201"
        ? [-1.21, 1.21]
        : [0];
  const vs =
    r.depth > 11
      ? [1.159, 3.554, 5.949, 8.344, 10.739]
      : r.depth > 9.82
        ? [1.179, 3.778, 6.377, 8.976]
        : r.depth > 7.8
          ? [1.365, 4.215, 7.065]
          : r.depth > 4.3
            ? [1.214, 3.779]
            : [r.depth / 2];
  for (const u of us)
    for (const v of r.luminaires ?? vs) {
      b.box(u, H - 0.026, v, 0.621, 0.054, 1.224, 0x9f9f98);
      b.box(u, H - 0.063, v, 0.551, 0.022, 1.157, 0xffffff, 0, 0, 0, t.lit);
      b.box(u, H - 0.076, v, 0.009, 0.015, 1.161, warmGrey);
    }
  if (r.depth > 5) {
    const x = r.width / 2 - 0.826;
    b.box(x, H - 0.026, 2.782, 0.528, 0.056, 0.533, 0xe6e2dc);
    for (let i = 0; i < 3; i++)
      b.box(
        x,
        H - 0.065 - i * 0.008,
        2.782,
        0.456 - i * 0.111,
        0.014,
        0.456 - i * 0.111,
        i === 1 ? 0xd8d8d4 : 0x7f7c76,
      );
  }
}

function seminarCamera(b: Build, depth: number) {
  // Rear pan/tilt head on a shelf between the two door swings.
  const x = 0.368,
    z = depth - 0.238;
  b.box(x, 2.384, depth - 0.024, 0.219, 0.261, 0.045, 0x77746e);
  b.box(x, 2.286, depth - 0.183, 0.255, 0.034, 0.366, 0x656465);
  b.pole(x, 2.331, z, 0.206, 0.059, 0x1e1e1e);
  for (const dir of [-1, 1])
    b.box(x + 0.083 * dir, 2.413, z, 0.033, 0.126, 0.144, 0x333336);
  b.pole(x, 2.445, z, 0.155, 0.148, 0x3b3b3b, 0, 0, PI / 2);
  b.pole(x, 2.44, z - 0.069, 0.102, 0.068, 0x18181a, 0, PI / 2 - 0.094);
  b.pole(x, 2.437, z - 0.104, 0.068, 0.01, 0x254158, 0, PI / 2 - 0.094);
}

function fitRoom(b: Build, r: any) {
  switch (r.number) {
    case "6029":
      board(b, -1.269, 2.516, flowGraph);
      board(b, 1.269, 2.516, capacities);
      screen(b, 0.561, 2.657, 0, H);
      consoleDesk(b, -1.344, 1.021, false);
      break;
    case "6201":
      wipe(b, 3.688);
      screen(b, 0, 2.771, 1.615, H);
      wallControls(b, -2.093);
      break;
    case "6460":
      wipe(b, 3.196, 0, -1.648, feedback);
      wipe(b, 3.196, 0, 1.648, transfer);
      screen(b, -1.648, 3.104, 0, H);
      wallControls(b, 3.556);
      seminarCamera(b, r.depth);
      break;
    case "6483":
      wipe(b, 4.853, 0, 0, factors);
      screen(b, 0, 2.914, 0, H);
      wallControls(b, 2.872);
      break;
    case "6487":
      // The leaf on the 6831 side swings back against the front wall.
      wipe(b, 1.816, 0, 0.389);
      wipe(b, 2.513, r.depth);
      break;
    case "5201":
      wipe(b, 3.286);
      // The rear markerboard stops short of the second doorway.
      b.box(-0.491, 1.49, r.depth - 0.039, 3.963, 1.301, 0.071, 0xa6a39c);
      b.box(-0.491, 1.49, r.depth - 0.084, 3.88, 1.238, 0.023, 0xfffff7);
      wallControls(b, -2.067);
      screen(b, 0, 2.794, 0, H);
      break;
    case "5403":
      // The department explicitly lists this room as having no AV.
      board(b, 0, 3.496);
      break;
    case "5413":
      screen(b, 0, 2.648, 1.537, H);
      break;
    case "5417":
    case "5479":
      for (const u of [-2.503, 0, 2.503]) board(b, u, 2.497);
      screen(b, 0, 3.095, 0, H);
      wallControls(b, 4.075);
      if (r.number === "5417") {
        // A spare six-foot table occupies the side wall at 5417.
        const x = 4.216,
          z = 2.196;
        b.walls.rect(x, z, 0.585, 1.82, false);
        b.box(x, 0.728, z, 0.593, 0.043, 1.829, 0xb8b5ad);
        b.box(x, 0.66, z, 0.49, 0.093, 1.813, steel);
        for (const dx of [-0.221, 0.221])
          for (const dz of [-0.766, 0.766])
            b.box(x + dx, 0.349, z + dz, 0.034, 0.698, 0.038, steel);
      }
      break;
  }
  lights(b, r);
}
export function seminarArt(
  world: World,
  rooms:
    | (typeof sixthClasses)[number][]
    | (
        | typeof tutte
        | {
            number: string;
            frame: Frame;
            width: number;
            depth: number;
            table?: number[];
            annex?: number[];
            range?: number;
            runs?: number[][];
            loose?: boolean;
          }
      )[],
) {
  for (const r of rooms) {
    if ((r as any).benches) continue;
    const b = new Build(Infinity);
    b.walls = floorWalls(
      world.walls.between((r as any).y - 0.31, (r as any).y + 1.793),
      r.frame,
    ) as any;
    if (r.table) feltTable(b, r);
    else classTables(b, r);
    fitRoom(b, r);
    registerClass(world, r, b.finish());
  }
}
