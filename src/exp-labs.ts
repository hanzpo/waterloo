import type { Build } from "./build.ts";
import { textures as t, PI } from "./build.ts";
import { detail, sign } from "./health-detail.ts";
import { foldingTable, mobileChair, screen } from "./health-teaching.ts";
import { expFloors } from "./health-levels.ts";

const [one, two, level, four] = expFloors;
const frame = 0x7b858a,
  top = 0xe2e2da,
  black = 0x25292a;
function stool(b: Build, x: number, z: number, y = level) {
  b.pole(x, y + 0.637, z, 0.36, 0.055, 0x83563a);
  b.pole(x, y + 0.334, z, 0.069, 0.584, frame);
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * PI) / 3;
    b.tube(
      [x, y + 0.543, z],
      [x + 0.205 * Math.cos(a), y + 0.022, z + 0.205 * Math.sin(a)],
      0.03,
      frame,
    );
  }
}
function station(b: Build, x: number, z: number) {
  b.box(x, level + 0.887, z, 1.575, 0.05, 0.733, top);
  for (const s of [-1, 1]) {
    b.box(x + s * 0.654, level + 0.424, z, 0.086, 0.876, 0.571, frame);
    for (const t of [-1, 1])
      b.box(
        x + s * 0.654,
        level + 0.039,
        z + t * 0.214,
        0.114,
        0.077,
        0.07,
        black,
      );
  }
  b.box(x + 0.388, level + 0.974, z, 0.605, 0.119, 0.502, 0xbfc2c3);
  b.box(x + 0.457, level + 0.997, z + 0.254, 0.369, 0.048, 0.019, 0x294d52);
  b.box(x - 0.195, level + 0.944, z + 0.184, 0.328, 0.027, 0.135, 0x3b4346);
  b.box(x - 0.133, level + 1.167, z - 0.091, 0.059, 0.488, 0.046, frame);
  screen(b, x - 0.133, level + 1.338, z - 0.083, 0, 0.549);
  b.walls
    .between(level - 0.133, level + 1.414)
    .rect(x, z + 0.163, 1.603, 1.128, false);
}
function cycling(b: Build, x: number, z: number) {
  const dark = 0x313637;
  for (const s of [-0.541, 0.541])
    b.box(x + s, level + 0.083, z, 0.091, 0.063, 0.594, dark);
  b.tube(
    [x - 0.551, level + 0.152, z],
    [x + 0.563, level + 0.153, z],
    0.103,
    frame,
  );
  b.pole(x + 0.279, level + 0.437, z, 0.564, 0.19, 0xa5b0b3, PI / 2);
  for (const s of [-1, 1])
    b.pole(
      x + 0.279,
      level + 0.437,
      z + s * 0.109,
      0.337,
      0.027,
      0x425458,
      PI / 2,
    );
  b.tube(
    [x + 0.261, level + 0.323, z],
    [x + 0.426, level + 1.233, z],
    0.084,
    frame,
  );
  b.tube(
    [x - 0.188, level + 0.22, z],
    [x - 0.323, level + 0.907, z],
    0.066,
    frame,
  );
  b.box(x - 0.311, level + 0.921, z, 0.26, 0.089, 0.304, dark);
  for (const s of [-1, 1]) {
    b.tube(
      [x - 0.014, level + 0.358, z + s * 0.137],
      [x + 0.107 * s, level + 0.358 + s * 0.12, z + s * 0.174],
      0.037,
      frame,
    );
    b.box(
      x + 0.107 * s,
      level + 0.358 + s * 0.12,
      z + s * 0.196,
      0.119,
      0.044,
      0.164,
      dark,
    );
    b.tube(
      [x + 0.418, level + 1.191, z],
      [x + 0.319, level + 1.261, z + s * 0.269],
      0.036,
      dark,
    );
  }
  b.box(
    x + 0.436,
    level + 1.269,
    z,
    0.183,
    0.207,
    0.248,
    0x303637,
    0,
    0,
    -0.379,
  );
  b.walls.between(level - 0.19, level + 1.261).rect(x, z, 1.271, 0.73, false);
}
function lockers(b: Build, x: number, z: number, n: number, facing: number) {
  for (let j = 0; j < n; j++) {
    const v = z + 0.411 * j;
    b.box(
      x,
      level + 1.038,
      v,
      0.549,
      2.03,
      0.405,
      j % 3 === 1 ? 0xb7bab8 : 0xc7cbc8,
    );
    for (const h of [0.267, 1.266]) {
      b.box(
        x + facing * 0.278,
        level + h + 0.281,
        v,
        0.019,
        0.948,
        0.379,
        0x95a6a5,
      );
      b.box(
        x + facing * 0.308,
        level + h + 0.287,
        v - 0.122,
        0.034,
        0.086,
        0.047,
        0x363938,
      );
      for (const dy of [0.613, 0.658])
        b.box(
          x + facing * 0.291,
          level + h + dy,
          v,
          0.016,
          0.014,
          0.174,
          0x4d5b5e,
        );
    }
  }
  b.walls
    .between(level - 0.212, level + 2.117)
    .rect(x, z + (0.411 * (n - 1)) / 2, 0.566, n * 0.411);
}

function teaching(b: Build) {
  const w = b.walls.between(level - 0.167, level + 1.956);
  for (const [l, r, n, s] of [
    [-54.727, -45.918, -357.938, -345.112],
    [-45.918, -37.098, -357.938, -345.112],
    [-37.098, -25.337, -357.938, -345.112],
    [-52.306, -39.733, -342.913, -335.104],
  ]) {
    for (const k of [1, 2, 3])
      for (let u = 0; u < 2; u++)
        b.box(
          l + ((r - l) * k) / 4,
          level + 3.76,
          n + ((s - n) * (u + 0.5)) / 2,
          0.159,
          0.071,
          (s - n) * 0.399,
          0xfffaf4,
          0,
          0,
          0,
          t.daylight,
        );
    b.box(l + 2.29, level + 1.46, s - 0.127, 3.767, 1.147, 0.034, 0xd5ddd9);
    b.box(l + 2.291, level + 0.868, s - 0.167, 3.782, 0.037, 0.115, frame);
    screen(b, l + 2.336, level + 2.656, s - 0.184, PI, 1.652);
  }
  // 3686, the ergonomics lab. The central work area remains clear
  // between the monitor trolleys and the long instrumented lane.
  for (const z of [-355.171, -352.683, -350.195]) {
    station(b, -53.357, z);
    stool(b, -53.146, z + 0.632);
  }
  b.box(-49.322, level + 0.009, -352.109, 1.255, 0.012, 8.641, 0x6f7575);
  for (const x of [-49.917, -48.721])
    b.box(x, level + 0.019, -352.109, 0.029, 0.009, 8.642, 0xedefe1);
  for (const z of [-355.767, -352.873, -349.979]) {
    b.box(-49.342, level + 0.024, z, 0.933, 0.015, 0.833, 0xadaeae);
    for (const s of [-1, 1])
      b.box(
        -49.362,
        level + 0.031,
        z + 0.391 * s,
        0.873,
        0.012,
        0.017,
        0x494f53,
      );
  }
  foldingTable(b, -51.355, level, -346.328, 2.84, 0.804);
  w.rect(-51.355, -346.328, 2.841, 0.804, false);
  // 3688, exercise physiology. Leave the two cross-doors aligned with
  // the adjacent teaching rooms and the instruments along the glass.
  for (const x of [-44.483, -40.812])
    for (const z of [-355.878, -351.916]) {
      station(b, x, z);
      cycling(b, x + 0.114, z + 1.326);
    }
  for (let i = 0; i < 5; i++) stool(b, -44.569 + 0.655 * i, -345.849);
  w.rect(-43.251, -345.849, 3.006, 0.393, false);
  // 3689. Parallel benches and the rows of high stools follow the
  // east wall on the drawing.
  for (let i = 0; i < 10; i++) stool(b, -26.574, -357.093 + 1.15 * i);
  b.box(-25.922, level + 0.914, -351.986, 0.811, 0.068, 11.661, 0xc9a474);
  w.rect(-26.107, -351.986, 1.296, 11.671, false);
  for (let i = 0; i < 3; i++) {
    const z = -355.938 + i * 3.364;
    for (let j = 0; j < 2; j++) {
      const x = -34.905 + j * 2.417;
      foldingTable(b, x, level, z, 2.391, 0.815);
      for (const side of [-1, 1])
        for (const u of [-0.626, 0.626])
          mobileChair(b, {
            x: x + u,
            z: z + side * 0.669,
            y: level + 0.46,
            angle: side > 0 ? PI : 0,
          });
    }
    w.rect(-33.687, z, 4.865, 1.758, false);
  }
  // 3687 teaching lab. Four terminal pods face the perimeter display.
  for (const x of [-50.515, -47.747, -44.979, -42.211])
    for (const z of [-340.913, -337.244]) {
      station(b, x, z);
      for (const s of [-1, 1]) stool(b, x + s * 0.361, z + 0.673);
    }
}
function anatomy(b: Build) {
  const w = b.walls.between(level - 0.171, level + 2.273);
  lockers(b, -46.378, -334.781, 12, 1);
  lockers(b, -40.203, -334.781, 12, -1);
  b.box(-43.866, level + 0.432, -332.505, 0.524, 0.067, 4.112, 0xbe935d);
  for (const z of [-334.22, -330.79])
    b.box(-43.866, level + 0.207, z, 0.387, 0.414, 0.063, frame);
  w.rect(-43.866, -332.505, 0.516, 4.128, false);
  // 3683. Covered tables, demonstration models, screens and perimeter
  // storage reproduce the classroom in its unoccupied state.
  for (const u of [-55.201, -52.316, -49.431])
    for (const z of [-332.987, -329.592, -326.197, -322.802]) {
      b.box(
        u,
        level + 0.445,
        z,
        0.692,
        0.824,
        1.694,
        0x979d9e,
        0,
        0,
        0,
        t.zinc,
      );
      b.box(
        u,
        level + 0.913,
        z,
        0.878,
        0.117,
        2.113,
        0xc7ced0,
        0,
        0,
        0,
        t.zinc,
      );
      b.box(u, level + 0.979, z, 0.751, 0.042, 2.013, 0x627c8b);
      for (const s of [-1, 1])
        b.box(u + s * 0.432, level + 0.994, z, 0.023, 0.067, 2.088, 0x848887);
      w.rect(u, z, 0.924, 2.147, false);
    }
  for (const z of [-333.221, -326.108, -321.717])
    screen(b, -57.261, level + 2.416, z, PI / 2, 1.666);
  for (const x of [-56.652, -53.733, -50.814, -47.895])
    for (let j = 0; j < 3; j++)
      b.box(
        x,
        level + 3.676,
        -331.643 + 5.102 * j,
        0.314,
        0.063,
        3.574,
        0xe5f0fc,
        0,
        0,
        0,
        t.daylight,
      );
  sign(
    b,
    -46.837,
    level + 2.54,
    -327.721,
    PI / 2,
    "3683   •   School of Anatomy",
    2.168,
  );
  for (let i = 0; i < 7; i++)
    b.box(
      -45.512 + i * 0.681,
      level + 1.119,
      -325.945,
      0.663,
      2.174,
      0.568,
      0xdedcd8,
    );
  w.rect(-43.461, -325.945, 4.821, 0.594);
}
function northWindow(b: Build) {
  // The north-facing bay between the seminar room and the brick pier
  // is visible from the sidewalk behind the main screen.
  for (const x of [-38.636, -35.302, -31.968, -28.634]) {
    foldingTable(b, x, one, -356.861, 2.674, 0.737);
    for (const d of [-0.81, 0, 0.81])
      mobileChair(b, { x: x + d, z: -356.119, y: one + 0.461, angle: PI });
  }
  for (const x of [-51.372, -45.742, -39.217, -30.948]) {
    foldingTable(b, x, two, -356.564, 2.619, 0.793);
    screen(b, x, two + 1.272, -356.847, 0, 0.695);
  }
  // 4686 has a central run of paired bench islands on the fourth sheet.
  for (const x of [-48.493, -45.435, -42.377, -39.319, -36.261]) {
    b.box(x, four + 0.445, -352.774, 1.351, 0.871, 5.992, 0xbcbdb9);
    b.box(x, four + 0.917, -352.774, 1.512, 0.062, 6.064, 0xd7d5cb);
    b.box(x, four + 1.342, -352.801, 0.28, 0.737, 4.838, 0xc9c9c1);
  }
  for (const x of [-50.732, -33.927])
    b.box(x, four + 2.033, -353.745, 0.143, 4.064, 8.548, plasterColour);
}
const plasterColour = 0xe8e4dc;
export function expLabs(b: Build) {
  detail(b, "EXP third-floor teaching", -40.33, 11.105, -349.118, 38, teaching);
  detail(b, "EXP 3683", -50.636, 11.127, -329.812, 24, anatomy, 9.125, 14.642);
  detail(b, "EXP north rooms", -43.206, 7.335, -354.317, 32, northWindow);
}
