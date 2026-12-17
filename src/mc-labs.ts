import type { LabRoom } from "./mc-room.ts";
// Computer rooms off 2084. The exposed 2063 pier and both duct enclosures
// step in different directions. The 2061 rear worktop is inside the return.
import type { Walls } from "./motion.ts";
import type { secondLabs } from "./mc-lab-floor.ts";
import type { World } from "./world.ts";
import { Build, textures as t } from "./build.ts";
import { floorWalls } from "./plan.ts";
import { classroomHeads } from "./mc-first-classes.ts";
import { secondLabDoors } from "./mc-classrooms.ts";
import { labSeats, labs, westLabs } from "./mc-lab-floor.ts";
import { officeCeiling, officeFronts } from "./mc-office-fronts.ts";
import { registerClass } from "./mc-teaching.ts";
import { deskPlace, westLabEnd } from "./mc-lab-west.ts";

const paint = 0xe5e1d6,
  trim = 0x484746,
  concrete = 0xd3d0c6;

export function labPartitions(b: Build, h: number) {
  return (l: number, r: number, n: number, s: number, c = paint) => {
    const x = (l + r) / 2,
      z = (n + s) / 2,
      w = r - l,
      d = s - n;
    b.box(x, h / 2, z, w, h, d, c);
    b.box(x, 0.064, z, w + 0.013, 0.128, d + 0.014, trim);
    b.walls.rect(x, z, w, d);
  };
}

export function secondLabWalls(b: Build) {
  const room = b.raised(2.56);
  const h = 3.371,
    mass = labPartitions(room, h);
  // The north boundary and three inset piers are shared with 2017 and
  // 2054. Keep the access to 2060 on the opposite side of its partition.
  mass(47.986, 48.139, -92.791, -79.58);
  mass(55.789, 55.908, -92.791, -92.508);
  mass(55.789, 55.908, -91.585, -80.855);
  mass(63.422, 63.558, -92.791, -80.855);
  mass(71.26, 71.396, -92.791, -80.706);
  mass(71.396, 79.54, -92.791, -80.868);
  officeFronts(
    b,
    [[0, -80.706, 0, 71.396, 79.54, [[72.402, "2060", -1]]]],
    2.56,
    5.931,
  );
  b.walls.add([71.396, -80.787], [79.54, -80.787], 0.081);
  for (const [l, r] of [
    [53.966, 54.63],
    [60.185, 60.849],
    [66.421, 67.085],
  ])
    mass(l, r, -82.492, -81.912, concrete);

  // 2063 and the short offset into 2004.
  mass(48.139, 48.19, -80.587, -80.438);
  mass(49.263, 50.064, -80.587, -80.438);
  mass(49.894, 50.064, -80.438, -79.888);
  mass(50.064, 53.387, -80.022, -79.888);
  mass(53.387, 54.29, -80.914, -79.888);
  mass(54.29, 54.443, -81.912, -80.706);
  mass(54.443, 54.511, -80.855, -80.706);
  mass(55.567, 56.505, -80.855, -80.706);

  // The return in 2062 is a hollow bay, not a full-depth partition.
  mass(57.561, 57.782, -80.855, -80.706);
  mass(57.612, 57.782, -80.706, -79.828);
  mass(57.782, 61.565, -79.962, -79.828);
  mass(61.565, 61.718, -80.855, -79.828);
  mass(61.718, 61.769, -80.855, -80.706);
  mass(62.843, 64.138, -80.855, -80.706);

  mass(65.211, 65.415, -80.855, -80.706);
  mass(65.262, 65.415, -80.706, -79.828);
  mass(65.415, 68.414, -79.962, -79.828);
  mass(68.414, 68.568, -80.855, -79.828);
  mass(68.568, 68.687, -80.855, -80.706);
  mass(69.743, 69.845, -80.855, -80.706);
  mass(69.845, 71.26, -82.075, -79.828);
  classroomHeads(
    room,
    secondLabDoors.filter((d) => d.angle === 0),
    h,
    paint,
  );
  const transfer = secondLabDoors.find((d) => d.angle)!;
  room.box(
    transfer.x,
    (2.266 + h) / 2,
    transfer.z,
    0.119,
    h - 2.266,
    transfer.width,
    paint,
  );
}

function islands(b: Build, r: (typeof secondLabs)[number]) {
  const mac =
    r.computer === "iMac" || r.computer === "finance" || r.computer === "dock";
  for (const [l, end, z, count, side] of r.desks) {
    const w = end - l,
      x = (l + end) / 2;
    b.box(x, 0.728, z, w, 0.034, 0.653, mac ? 0xdddcd6 : 0x916340);
    b.box(x, 0.695, z, w - 0.006, 0.032, 0.65, 0x414244);
    const channels = Math.ceil(count / 2);
    for (let j = 0; j <= channels; j++) {
      const u = l + 0.063 + ((w - 0.126) * j) / channels;
      b.box(u, 0.348, z, 0.046, 0.665, 0.407, 0x333435);
      b.box(u, 0.021, z, 0.051, 0.042, 0.596, 0x2e2e30);
      if (j > 0 && j < channels)
        b.box(u, 0.745, z, 0.003, 0.0018, 0.647, 0x363738);
    }
    b.box(x, 0.559, z - side * 0.226, w - 0.097, 0.142, 0.118, 0x535458);
    if ((side > 0 || count === 1) && r.computer !== "tutorial") {
      b.box(
        x,
        0.778,
        z - side * 0.305,
        w - 0.044,
        0.067,
        count === 1 ? 0.039 : 0.077,
        mac ? 0xd5d3c6 : 0x232526,
      );
    }
    b.walls.rect(x, z + side * 0.264, w, 1.161, false);
    b.contact(x, z + side * 0.264, w * 1.462, 1.864, 0.013);
  }
  for (const seat of labSeats(r)) {
    deskPlace(b, r, seat);
    if (r.computer === "mini") {
      b.box(
        seat.u! - 0.295 * seat.side!,
        0.763,
        seat.desk! - 0.077 * seat.side!,
        0.196,
        0.036,
        0.196,
        0xbcbcb9,
      );
      b.box(
        seat.u! - 0.295 * seat.side!,
        0.766,
        seat.desk! - 0.176 * seat.side!,
        0.16,
        0.023,
        0.006,
        0x262625,
      );
    }
  }
}

function lighting(b: Build, r: LabRoom) {
  const edge = r.width / 2;
  b.floor(
    [
      [-edge, 0],
      [edge, 0],
      [edge, r.depth],
      [-edge, r.depth],
    ],
    3.018,
    officeCeiling(),
    [],
    true,
  );
  const [across, along] = r.lamps ?? [
    [-2.417, 0, 2.417],
    [1.418, 3.805, 6.192, 8.579, 10.966],
  ];
  for (const u of across) {
    for (const z of along) {
      const square = r.number === "3027";
      b.box(u, 3.005, z, 0.609, 0.043, square ? 0.609 : 1.218, 0x929294);
      b.box(
        u,
        2.982,
        z,
        0.545,
        0.021,
        square ? 0.545 : 1.144,
        0xffffff,
        0,
        0,
        0,
        t.lit,
      );
    }
  }
  if (r.width < 6) return;
  for (const x of r.lamps ? [-2.875, 2.875] : [-1.205, 1.205]) {
    const z = x < 0 ? 2.684 : r.lamps ? r.depth - 2.563 : 9.831;
    b.box(x, 3.005, z, 0.598, 0.032, 0.598, 0x666660);
    b.box(x, 2.977, z, 0.436, 0.035, 0.436, 0xccc8bd);
    b.box(x, 2.958, z, 0.291, 0.019, 0.29, 0xe2ded6);
  }
}
function labEnd(b: Build, r: (typeof secondLabs)[number]) {
  const half = r.width / 2;
  // Narrow wall cabinets near the cable drops. Leave the cross doorway
  // at the north end of 2062 and 2063 clear of the teaching board.
  const panel = (x: number, z: number, w: number) => {
    b.box(x, 1.592, z, w, 1.226, 0.043, 0x878683);
    b.box(x, 1.592, z + 0.024, w - 0.053, 1.16, 0.012, 0xf7f6f1);
    b.box(x, 0.958, z + 0.038, w, 0.035, 0.091, 0xb0aeaa);
  };
  panel(-0.929, 0.033, 1.861);
  panel(0.943, 0.033, 1.861);
  const side = r.number === "2063" ? -1 : 1;
  b.box(2.723 * side, 1.443, 0.067, 1.117, 0.932, 0.086, 0x686764);
  b.box(2.723 * side, 1.443, 0.114, 1.042, 0.871, 0.018, 0xd2ae5a);
  for (const s of [-1, 1]) {
    for (const z of [2.585, 5.542, 8.499])
      b.box((half - 0.041) * s, 1.886, z, 0.062, 1.058, 1.814, 0xbcbcb6);
    b.box((half - 0.035) * s, 0.517, 5.548, 0.063, 0.111, 8.893, 0xc8c6bc);
  }
  if (r.computer === "nettop") {
    b.box(0.04, 2.86, 3.492, 0.048, 0.324, 0.05, trim);
    b.box(0.04, 2.634, 3.492, 0.374, 0.162, 0.346, 0xd9d7ce);
    b.box(0.144, 2.641, 3.311, 0.081, 0.082, 0.039, 0x313438);
  }
}

// Long side boards leave the high corridor lights and inter-lab openings
// clear. Keep the last bank in 3003 inside the line of the two end piers.
function centralLabEnd(b: Build, r: (typeof secondLabs)[number]) {
  const edge = r.width / 2,
    middle = r.depth / 2;
  const front = r.number === "3027" ? -1 : 1;
  const xy = (
    z: number,
    y: number,
    inset: number,
    w: number,
    h: number,
    d: number,
    c: number,
    s = front,
  ) => {
    b.box(s * (edge - inset), y, z, d, h, w, c);
  };
  function board(z: number) {
    xy(z, 1.542, 0.043, 3.921, 1.193, 0.082, 0xb2b3ad);
    for (const offset of [-0.966, 0.966]) {
      xy(z + offset, 1.542, 0.088, 1.899, 1.141, 0.021, 0xf9f8f2);
      xy(z + offset, 0.911, 0.114, 1.911, 0.034, 0.105, 0x9b9997);
    }
    xy(z, 2.781, 0.103, 3.151, 0.146, 0.183, 0xc1c0b6);
    xy(z, 2.674, 0.132, 2.953, 0.089, 0.039, 0x555653);
    b.box(front * (edge - 3.128), 2.898, z, 0.043, 0.254, 0.05, trim);
    b.box(front * (edge - 3.128), 2.673, z, 0.309, 0.185, 0.427, 0xe8e9e3);
    if (r.number === "3027") {
      const x = front * (edge - 3.128);
      b.box(x, 2.561, z, 0.424, 0.032, 0.518, 0xb2b1aa);
      for (const side of [-1, 1]) {
        b.box(x, 2.776, z + side * 0.248, 0.426, 0.027, 0.019, 0xc3c4bc);
        for (const dx of [-0.196, -0.131, -0.066, 0, 0.066, 0.131, 0.196])
          b.box(x + dx, 2.669, z + side * 0.248, 0.021, 0.205, 0.019, 0xc2c2b9);
      }
    }
    b.box(
      front * (edge - 2.962),
      2.667,
      z + 0.115,
      0.028,
      0.096,
      0.094,
      0x292d32,
    );
  }
  const long = r.number === "3003";
  if (long) {
    board(middle);
    for (const z of [2.319, 14.751]) {
      xy(z, 1.692, 0.042, 2.136, 1.008, 0.07, 0x737572);
      xy(z, 1.692, 0.081, 2.059, 0.931, 0.024, 0xd0a34e);
    }
  } else board(middle - 0.114);
  const end = long ? 2 : 1;
  for (let i = 0; i < end; i++) {
    const start = i * 8.578;
    for (const z of [1.489, 3.493, 6.803])
      xy(start + z, 1.912, 0.038, 1.654, 0.94, 0.074, 0xadada8, -front);
    xy(start + 2.395, 0.597, 0.019, 4.684, 0.103, 0.037, 0xc4c3b9, -front);
    xy(start + 6.872, 0.597, 0.019, 2.943, 0.103, 0.037, 0xc4c3b9, -front);
  }
  for (const side of [-1, 1]) {
    if ((r.number === "3027" && side > 0) || (r.number === "3005" && side < 0))
      continue;
    const z = side > 0 ? r.depth : 0;
    for (const x of r.number === "3022" || r.number === "3027"
      ? [-2.932, 0, 2.932]
      : [-2.753, 2.753]) {
      b.box(x, 1.722, z - side * 0.033, 1.991, 1.074, 0.064, 0x797873);
      const colour =
        r.number === "3022" || r.number === "3027" ? 0xb9b9b1 : 0xd9aa46;
      b.box(x, 1.722, z - side * 0.069, 1.927, 1.011, 0.02, colour);
    }
  }
  const poles = long
    ? [2.492, 10.455]
    : r.number === "3022"
      ? [2.326, 6.077]
      : r.number === "3027"
        ? [2.312, 5.926]
        : [2.439, 6.053];
  for (const [i, z] of poles.entries()) {
    const x = i === 0 ? -2.047 : 2.037;
    b.box(x, 1.916, z, 0.064, 2.206, 0.045, 0xd6d4ca);
    b.box(x, 2.988, z, 0.184, 0.054, 0.175, 0xc1bfb7);
  }
}

export function installLabs(world: World) {
  for (const r of labs) {
    const b = new Build(Infinity);
    b.walls = floorWalls(
      world.walls.between(r.y - 0.235, r.y + 1.589),
      r.frame,
    ) as Walls;
    islands(b, r);
    lighting(b, r);
    if (r.number.startsWith("2")) labEnd(b, r);
    else if (westLabs.includes(r)) westLabEnd(b, r);
    else centralLabEnd(b, r);
    registerClass(world, r, b.finish());
  }
}
