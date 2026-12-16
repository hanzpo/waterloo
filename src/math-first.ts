import type { Walls } from "./motion.ts";
import type { Build } from "./build.ts";
import { firstClassFinishes, firstClasses } from "./mc-first-classes.ts";
import {
  officeCeiling,
  corridorTile,
  officeFronts,
  firstOffices,
} from "./mc-office-fronts.ts";
import { textures as t, PI } from "./build.ts";
import { first as f, gardenStair, lobbyRamp, lobbyStair } from "./mc-floor.ts";
import { staircase } from "./staircase.ts";

// South floor on MC 01 and the overlapping 2085 stair on MC 02. The
// exterior stair at 1109 and the interior ramp at 1107 meet along 1108.
export function firstFloor(b: Build, walls: Walls) {
  const g = walls.between(-1.94, 0.361),
    main = walls.between(1.362, 3.997);
  const hw = 0x3c3c3a,
    panel = 0xe5dfd6;
  const box = (
    l: number,
    r: number,
    n: number,
    s: number,
    y: number,
    h: number,
    c: number,
  ) => b.box((l + r) / 2, (y + h) / 2, (n + s) / 2, r - l, h - y, s - n, c);
  // Leave a full return inside the jamb. Only the hidden core is
  // reduced, so the public wall and collision line remain coincident.
  function block(
    l: number,
    r: number,
    n: number,
    s: number,
    top = 2.453,
    material = panel,
    cut = "",
  ) {
    g.rect((l + r) / 2, (n + s) / 2, r - l, s - n);
    // The short returns at either end of each exposed face finish the
    // corner. This also closes the two walls thinner than the setback.
    const depth = Math.min(0.156, (r - l) * 0.56, (s - n) * 0.56);
    if (cut) {
      const ends = (lo: number, hi: number, from: number, to: number) => {
        box(lo, hi, from, to, f, 2.322, material);
        box(lo - 0.011, hi + 0.011, from - 0.011, to + 0.011, f, f + 0.108, hw);
      };
      for (const [a, c] of [
        [l, l + 0.027],
        [r - 0.027, r],
      ]) {
        if (cut.includes(a === l ? "w" : "e")) continue;
        if (cut.includes("n")) ends(a, c, n + 0.004, n + depth);
        if (cut.includes("s")) ends(a, c, s - depth, s - 0.004);
      }
      for (const [a, c] of [
        [n, n + 0.027],
        [s - 0.027, s],
      ]) {
        if (cut.includes(a === n ? "n" : "s")) continue;
        if (cut.includes("w")) ends(l + 0.004, l + depth, a, c);
        if (cut.includes("e")) ends(r - depth, r - 0.004, a, c);
      }
    }
    if (cut.includes("w")) l += depth;
    if (cut.includes("e")) r -= depth;
    if (cut.includes("n")) n += depth;
    if (cut.includes("s")) s -= depth;
    if (l >= r || n >= s) return;
    box(l, r, n, s, f - 0.06, top, material);
    box(l - 0.015, r + 0.015, n - 0.015, s + 0.015, f, f + 0.115, hw);
  }
  const floor = (
    l: number,
    r: number,
    n: number,
    s: number,
    y = f,
    m = corridorTile(),
    holes?: number[][][],
  ) =>
    b.floor(
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      y,
      m,
      holes,
    );
  function light(x: number, z: number, a = 0) {
    b.box(x, 2.258, z, 1.811, 0.112, 0.337, 0x78746b, a);
    b.box(x, 2.198, z, 1.746, 0.027, 0.306, 0xffffff, a, 0, 0, t.lit);
  }
  // Corridor at the front of the building, 1103 and 1095 return
  // to opposite ends of 1108. Keep a short lobby outside 1091.
  // 1103 narrows to a pair of brown doors before the drop to C2.
  // The west stair has its own tile. Turn the corridor around the
  // landing instead of drawing both finishes across the first flight.
  b.floor(
    [
      [35.793, -141.814],
      [82.589, -141.814],
      [82.589, -74.129],
      [35.793, -74.129],
      [35.793, -75.282],
      [39.304, -75.282],
      [39.304, -80.312],
      [35.793, -80.312],
    ],
    f,
    corridorTile(),
    firstClassFinishes,
  );
  floor(82.589, 83.68, -141.814, -85.719);
  floor(82.589, 83.68, -83.595, -74.129);
  floor(39.478, 46.52, -74.131, -71.168);
  box(35.687, 83.711, -141.892, -80.421, 2.326, 2.515, 0xeae6de);
  box(39.388, 83.714, -80.423, -74.139, 2.329, 2.515, 0xeae6de);
  box(39.385, 46.539, -74.15, -70.905, 2.324, 2.514, 0xeae6de);
  box(35.722, 39.388, -80.487, -80.337, 2.325, 2.516, 0xeae6de);
  b.floor(
    [
      [35.687, -141.892],
      [83.711, -141.892],
      [83.711, -74.139],
      [46.539, -74.139],
      [46.539, -65.119],
      [42.685, -65.119],
      [42.685, -70.905],
      [39.385, -70.905],
      [39.385, -80.337],
      [35.687, -80.337],
    ],
    2.305,
    officeCeiling(),
    [],
    true,
  );
  // 1098 runs behind the central north island. End connections at
  // 1117 and 1120 join it to 1097 without entering any offices.
  block(35.743, 83.735, -142.047, -135.489, 2.453, panel, "s");
  block(35.768, 38.91, -135.489, -82.621, 2.453, panel, "e");
  block(35.709, 35.886, -82.714, -80.338);
  block(41.434, 79.545, -133.647, -128.549, 2.453, panel, "ns");
  // Stop the cores on the blind side of 1056 and 1085. Their open
  // corridor ends have full-depth jamb returns in firstClasses().
  block(54.361, 79.545, -125.97, -106.872, 2.453, panel, "ns");
  block(41.434, 54.361, -115.555, -106.872, 2.453, panel, "ws");
  block(41.434, 79.538, -104.316, -92.936, 2.453, panel, "wen");
  block(41.434, 54.478, -92.936, -79.621, 2.453, panel, "ws");
  block(72.667, 79.538, -92.936, -79.621, 2.453, panel, "es");
  firstClasses(b, g);
  block(82.141, 84.257, -135.489, -85.719, 2.453, panel, "w");
  block(82.141, 84.257, -83.595, -74.152, 2.453, panel, "w");
  box(82.125, 82.324, -85.719, -83.595, f + 2.558, 2.449, panel);
  for (const z of [-85.711, -83.603]) {
    b.box(82.202, 0.516, z, 0.144, 3.573, 0.052, 0xd1cbbe);
  }

  box(76.266, 76.43, -106.872, -104.316, f + 2.459, 2.446, panel);
  block(39.286, 39.523, -79.84, -71.13);
  block(39.523, 42.766, -71.285, -71.096, 2.453, panel, "n");
  // Keep the 1088 return up to the rear aisle. Beneath the two
  // descending lecture halls the full-height blocks would emerge
  // through the platforms and close both lower vestibule doors.
  block(46.462, 61.445, -74.191, -69.821, 2.44, panel, "n");
  block(46.462, 46.757, -69.821, -65.219, 2.417);
  block(65.451, 82.14, -74.191, -69.821, 2.44);
  officeFronts(b, firstOffices, f, 2.327);
  for (const z of [
    -134.568, -127.459, -121.811, -116.164, -110.515, -104.867, -99.219,
    -93.571, -87.923, -82.275,
  ]) {
    light(40.175, z, PI / 2);
    light(80.847, z, PI / 2);
  }
  for (const x of [44.56, 49.91, 55.26, 60.61, 65.96, 71.31, 76.66]) {
    light(x, -134.568);
    light(x, -127.199);
    light(x, -105.593);
    light(x, -76.913);
  }
  light(44.66, -73.241);
  light(37.679, -81.451);
  // Full width vestibule. The lower run occupies the west half and
  // disappears beneath 2084. The higher stair starts further indoors.
  floor(61.45, 65.45, -62.532, -59.656, 0.035);
  floor(63.432, 65.45, -64.579, -62.532, 0.032);
  floor(63.432, 65.45, -74.151, -68.379, 2.546);
  floor(61.445, 63.432, -74.151, -70.287, 2.546);
  main.add([61.424, -70.307], [63.448, -70.307], 0.048);
  // Bronze steel horizontal rails, with the wood cap following the
  // turn from the right-hand flight around the lower entrance ramp.
  for (const y of [2.709, 2.911, 3.113, 3.315, 3.517, 3.594]) {
    const top = y > 3.59,
      c = top ? 0x835a3a : 0x383333;
    b.box(
      62.431,
      y,
      -70.305,
      1.983,
      top ? 0.068 : 0.021,
      top ? 0.083 : 0.036,
      c,
    );
    b.box(
      63.434,
      y,
      -69.34,
      top ? 0.082 : 0.037,
      top ? 0.069 : 0.022,
      1.943,
      c,
    );
  }
  for (const [x, z] of [
    [61.574, -70.305],
    [62.491, -70.305],
    [63.434, -70.305],
    [63.434, -69.352],
    [63.434, -68.465],
  ])
    b.box(x, 3.036, z, 0.046, 1.059, 0.042, 0x403635);
  floor(61.45, 63.432, -74.151, -71.012);
  box(61.444, 65.445, -74.147, -70.287, 2.328, 2.502, 0xf4eee2);
  box(63.426, 65.448, -70.287, -68.38, 2.322, 2.515, 0xf4eee2);
  box(61.423, 61.469, -74.192, -62.408, f - 0.033, 2.517, panel);
  box(63.425, 63.517, -74.188, -68.384, f - 0.033, 2.514, panel);
  g.add([63.459, -74.172], [65.499, -74.172]);
  g.add([63.452, -74.27], [63.452, -68.375]);
  g.add([61.421, -74.151], [61.421, -62.408]);
  g.add([65.452, -74.151], [65.452, -62.373]);
  main.add([61.422, -74.151], [61.422, -62.531]);
  main.add([65.459, -74.151], [65.459, -62.531]);
  walls.between(-1.744, 3.211).add([63.433, -62.436], [63.433, -70.273], 0.055);
  walls.between(0.384, 2.415).add([65.45, -64.45], [65.45, -70.301]);
  for (const stair of [lobbyStair, gardenStair]) staircase(b, stair);
  const v = lobbyRamp;
  const ramp = [
    [61.445, 0, -62.532],
    [63.438, 0, -62.532],
    [63.438, f, -71.012],
    [61.445, f, -71.012],
  ];
  b.face(
    ramp,
    t.terrazzo,
    ramp.map(([x, , z]) => [x, z]),
  );
  for (const x of [61.582, 63.281]) {
    const c = 0x6f624d;
    b.tube([x, 0.933, -62.34], [x, f + 0.933, -71.178], 0.055, c);
    for (let j = 0; j <= 6; j++) {
      const u = (v.run * j) / 6;
      b.pole(x, v.surface(u) + 0.435, -62.532 - u, 0.044, 0.907, c);
    }
  }
  for (const x of [63.526, 65.38])
    b.tube([x, 1.078, -64.579], [x, 3.598, -68.379], 0.064, 0x835a3a);
  b.sign(62.419, 1.785, -74.288, 0.429, 0.194, PI, "EXIT", "#17513a");
  // The room labelled 1109 has separate outer and inner door banks.
  floor(42.716, 46.524, -71.196, -65.12);
  floor(42.716, 46.524, -65.12, -59.282, f, t.court);
  block(42.664, 42.808, -71.164, -65.119, 2.453, panel, "e");
  block(46.421, 46.535, -71.165, -65.119, 2.453, panel, "w");
  box(42.685, 46.518, -71.254, -65.046, 2.347, 2.516, 0xdddcd6);
  light(44.623, -68.044, PI / 2);
  b.box(44.625, 1.468, -71.061, 0.449, 0.212, 0.067, 0x414840);
  b.sign(44.625, 1.468, -71.103, 0.424, 0.191, PI, "EXIT", "#25513f");
  for (const x of [42.727, 46.514]) {
    const side = x < 44 ? -1 : 1;
    b.box(x + side * 0.084, -0.573, -60.934, 0.249, 1.467, 8.305, 0xc7c1b6);
    walls.between(-1.935, 0.651).add([x, -65.155], [x, -56.797], 0.055);
    b.tube([x, 1.19, -64.847], [x, 1.19, -56.881], 0.063, 0x979794);
    b.tube([x, 0.243, -64.872], [x, 0.243, -56.816], 0.058, 0x979794);
    for (let i = 0; i <= 52; i++)
      b.pole(
        x,
        0.708,
        -56.903 - 0.152 * i,
        i % 13 ? 0.022 : 0.053,
        0.959,
        0x969997,
      );
  }
  // Waiting bench tucked under the recessed wall beside the first door.
  b.box(43.149, f + 0.477, -62.12, 0.585, 0.124, 2.491, 0x995746);
  for (const z of [-63.096, -61.144])
    b.box(43.149, f + 0.213, z, 0.473, 0.425, 0.156, hw);
  g.rect(43.132, -62.12, 0.592, 2.511, false);
}
