import type { Group, Object3D } from "three";
import type { Action } from "./types.ts";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { Walls, Player } from "./motion.ts";
import type { World } from "./world.ts";
import { installSixth } from "./mc-sixth.ts";
import { installFifth } from "./mc-fifth.ts";
import { installFourth } from "./mc-four.ts";
import { secondClasses, secondClassFinishes } from "./mc-second-classes.ts";
import { installClassrooms } from "./mc-teaching.ts";
import { checker, financeFloor } from "./mc-lab-gallery.ts";
import { installLabs, secondLabWalls } from "./mc-labs.ts";
import { installTheatres } from "./mc-theatres.ts";
import { corridorTile, officeCeiling } from "./mc-office-fronts.ts";
import { loungeChairs } from "./comfy.ts";
import { firstFloor } from "./math-first.ts";
import { thirdFloor } from "./math-third.ts";
import { bridgeAndStairs } from "./math-bridge.ts";
import { mcGrid, third } from "./math-link.ts";
import { floorWalls } from "./plan.ts";
import { studyTable } from "./study-table.ts";
import { fitOut } from "./retail.ts";
import { Build, textures as t } from "./build.ts";
export function math(b: Build) {
  // The outer shell in models/MC.blend has openings for the landings below.
  b.walls.below(19.8).rect(60, -150.03, 11.3, 5.74);
  // Cedar marker between the lawn and the brick walk to Alumni Lane.
  b.walls
    .between(-0.09, 1.613)
    .add([19.042, -81.982], [20.458, -80.578], 0.083, false);
  for (const z of [-74.965, -71.838, -68.78, -65.541])
    b.walls.between(-0.9, 3.61).add([28.621, z], [34.151, z], 0.076, false);
  b.floor(
    [
      [61.21, -58.84],
      [65.78, -58.84],
      [65.48, -53.52],
      [62.52, -53.62],
    ],
    0.029,
    t.path,
  );
  // Squared paver bed on the bicycle side of the north stair.
  b.floor(
    [
      [30.303, -148.48],
      [38.717, -148.48],
      [38.717, -145.332],
      [32.936, -145.332],
      [32.936, -142.902],
      [30.303, -142.902],
    ],
    0.036,
    t.court,
  );
  for (const [x, z, w, d] of [
    [63.44, -58.45, 8.2, 4.52],
    [35.65, -145.11, 8.203, 5.488],
    // End the outside shadow at the wall of the open west stair.
    [27.65, -81.41, 10.62, 16],
    [31, -71.38, 11, 8],
    [89, -80.37, 9, 13],
  ])
    b.contact(x, z, w, d);
}
const enamel = 0xf1e9d6,
  hardware = 0x383935,
  trim = 0x736650;
const level = 2.52,
  head = 5.931;
// The entrance floor lives in the outdoor scene. No change of camera,
// controls, collision space or animation mixer on either side of a sill.
function hall(b: Build, walls: Walls) {
  function room(
    l: number,
    r: number,
    n: number,
    s: number,
    c = enamel,
    bottom = 2.421,
  ) {
    const w = r - l,
      d = s - n,
      x = (l + r) / 2,
      z = (n + s) / 2;
    b.box(x, (head + bottom) / 2, z, w, head - bottom, d, c);
    b.walls.rect(x, z, w, d);
    b.box(x, 2.625, z, w + 0.04, 0.21, d + 0.04, hardware);
  }
  function slab(
    l: number,
    r: number,
    n: number,
    s: number,
    y = level,
    holes: number[][][] = [],
  ) {
    b.floor(
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      y + 0.04,
      corridorTile(),
      holes,
    );
    // The classroom corridor grid returns to the head of the tall
    // office wall on either side of the straight 2076 and 2073 runs.
    if (holes.length)
      b.floor(
        [
          [l, n],
          [r, n],
          [r, s],
          [l, s],
        ],
        head - 0.078,
        officeCeiling(),
        [],
        true,
      );
    const cap = (a: number, c: number, t: number, d: number) =>
      b.box((a + c) / 2, head, (t + d) / 2, c - a, 0.135, d - t, 0xeee8d9);
    if (l < 42.31 && r > 46.21 && n < -70.595 && s > -65.637) {
      cap(l, 42.31, n, s);
      cap(46.21, r, n, s);
      cap(42.31, 46.21, n, -70.595);
      cap(42.31, 46.21, -65.637, s);
    } else cap(l, r, n, s);
  }
  function label(x: number, z: number, a: number, n: string, y = level) {
    const c = Math.cos(a),
      s = Math.sin(a);
    const box = (
      u: number,
      v: number,
      r: number,
      w: number,
      h: number,
      d: number,
      color: number,
    ) => b.box(x + u * c + r * s, y + v, z - u * s + r * c, w, h, d, color, a);
    // The blocked office doors sit in dark, narrow pressed-steel jambs.
    // Keep only the latch and stop proud of the corridor wall.
    box(0, 1.086, 0.014, 1.026, 2.159, 0.068, hardware);
    box(0, 1.058, 0.034, 0.923, 2.071, 0.041, 0x975c39);
    box(-0.231, 1.529, 0.057, 0.203, 0.612, 0.017, trim);
    box(-0.231, 1.529, 0.064, 0.173, 0.572, 0.009, 0x344248);
    box(0, 0.116, 0.057, 0.897, 0.147, 0.011, 0x9e9c91);
    box(0.357, 1.015, 0.065, 0.052, 0.213, 0.027, 0x87817b);
    box(0.357, 1.034, 0.096, 0.031, 0.031, 0.053, 0xdbd8ce);
    box(0.313, 1.034, 0.123, 0.132, 0.022, 0.023, 0xdbd8ce);
    b.sign(
      x + s * 0.062 + c * 0.194,
      y + 1.562,
      z + c * 0.062 - s * 0.194,
      0.277,
      0.112,
      a,
      n,
      "#242628",
    );
  }
  function downlight(x: number, z: number, a = 0) {
    b.box(x, 5.811, z, 2.48, 0.129, 0.395, trim, a);
    b.box(x, 5.728, z, 2.34, 0.04, 0.29, 0xffffff, a, 0, 0, t.lit);
  }
  // 2085, between the two raked lecture theatres.
  firstFloor(b, walls);
  b.box(63.45, head, -66.903, 4, 0.133, 14.501, enamel);
  b.box(63.45, 0.046, -61.078, 3.79, 0.018, 2.187, 0x414347);
  b.sign(66.19, 1.438, -58.493, 0.295, 0.124, 0, "MC   2085", "#383937");
  for (let z of [-61, -65, -70.3, -73]) downlight(63.45, z);
  // 2084 spans the full south end, with 2093 and 2095 on the stair side.
  slab(39.303, 84.98, -79.58, -74.15);
  slab(35.59, 39.303, -75.282, -74.15);
  slab(35.59, 46.5, -74.15, -65.372);
  b.floor(
    [
      [33.475, -75.161],
      [35.594, -75.161],
      [35.594, -65.314],
      [33.475, -65.314],
    ],
    2.546,
    t.court,
  );
  b.walls.add([33.469, -65.377], [46.523, -65.377]);
  b.walls.add([42.201, -75.212], [42.201, -70.585]);
  b.walls.add([42.201, -65.667], [42.201, -65.372]);
  b.walls.add([39.272, -75.282], [42.652, -75.282]);
  b.walls.add([46.385, -75.282], [46.48, -75.282]);
  room(39.453, 41.115, -80.315, -75.277);
  for (const [x, w] of [
    [37.862, 2.26],
    [41.625, 1.215],
  ]) {
    b.walls.rect(x, -71.134, w, 0.665);
    b.walls.rect(x, -65.287, w, 0.665);
  }
  b.box(
    44.616,
    3.995,
    -65.376,
    3.742,
    2.847,
    0.067,
    0xffffff,
    0,
    0,
    0,
    t.atrium,
  );
  for (const x of [42.767, 43.957, 45.147, 46.337])
    b.box(x, 3.973, -65.377, 0.075, 2.878, 0.121, hardware);
  b.box(44.616, 5.661, -65.38, 3.82, 0.549, 0.204, hardware);
  b.box(44.512, 5.493, -75.24, 3.977, 0.919, 0.175, 0x515556);
  b.sign(
    44.511,
    5.401,
    -75.14,
    2.196,
    0.288,
    0,
    "2093    /    MC 2",
    "#31262b",
  );
  b.sign(44.511, 5.401, -75.345, 1.092, 0.288, Math.PI, "EXIT", "#245634");
  b.box(42.717, 4.223, -73.11, 0.483, 3.36, 4.12, 0x313233);
  b.walls.rect(42.717, -73.111, 0.487, 4.123);
  b.box(42.85, 2.582, -68.081, 1.324, 0.047, 4.351, 0x2f3133);
  // End the fixtures at the edge of the open well over 2084.
  for (let x of [37.697, 40.873]) downlight(x, -69.267);
  room(82.11, 85.39, -79.58, -74.15);
  room(80.4, 85.39, -74.15, -58.91);

  for (let x of [43.2, 48, 53.12, 58.03, 63.45, 68.55, 73.5, 78.5])
    downlight(x, -76.82, Math.PI / 2);
  // 2072, 2098, 2076 and 2073 form the east/west and north/south circulation.
  slab(35.59, 85.39, -141.91, -80.358, level, secondClassFinishes);
  slab(39.304, 85.39, -80.358, -79.58);
  room(35.59, 38.91, -141.91, -82.464);
  room(35.51, 35.672, -82.463, -80.321);
  downlight(37.593, -81.269);
  room(82.11, 85.39, -141.91, -79.58);
  secondClasses(b);
  room(41.46, 59.23, -125.46, -106.84);
  room(61.88, 79.54, -125.46, -106.84);
  room(41.46, 43.578, -104.31, -82.493);
  room(43.578, 47.986, -104.31, -79.58);
  secondLabWalls(b);
  room(59.23, 61.88, -125.46, -115.63);
  // The 2075 open staircase, cantilevered treads, landing and both
  // guards are part of MC.blend. The corridor starts at the inner jamb.
  slab(38.91, 41.46, -146.16, -141.91);
  room(41.46, 41.74, -146.16, -141.91);
  b.sign(
    38.615,
    4.026,
    -145.794,
    0.278,
    0.121,
    -Math.PI / 2,
    "MC   2075",
    "#383937",
  );
  for (let z of [
    -143.76, -138.13, -132.58, -126.93, -121.41, -115.76, -110.12, -104.42,
    -98.78, -93.1, -87.14, -81.49,
  ]) {
    downlight(40.168, z, Math.PI / 2);
    if (z > -142) downlight(80.823, z, Math.PI / 2);
  }
  for (let x of [44, 49.7, 55.5, 61.1, 66.79, 72.4, 77.19]) {
    downlight(x, -127.1);
    downlight(x, -105.584);
  }
  for (const [x, n] of [
    [47.63, "2036"],
    [55.13, "2036A"],
    [64.74, "2037"],
    [76.05, "2042"],
  ] satisfies [number, string][])
    label(x, -125.46, Math.PI, n);
  label(46.64, -79.58, 0, "2003");
  for (const [z, n] of [
    [-123.26, "2029"],
    [-116.91, "2025"],
    [-104.51, "2018"],
    [-92.82, "2014"],
    [-83.75, "2007"],
  ] satisfies [number, string][])
    label(38.91, z, Math.PI / 2, n);
  for (const [z, n] of [
    [-123.51, "2041"],
    [-116.4, "2046"],
    [-104.87, "2052"],
    [-91.61, "2057"],
    [-82.56, "2059"],
  ] satisfies [number, string][])
    label(82.11, z, -Math.PI / 2, n);
  for (const [x, z, a, title] of [
    [63.45, -79.58, 0, "←   2068   /   MC 3   /   Math C&D"],
    [43.04, -79.58, 0, "←   Stairs   /   QNC"],
    [41.45, -144.24, -Math.PI / 2, "MC 2075   /   2072   →"],
    [46.49, -71.38, -Math.PI / 2, "←   2084   /   2093"],
    [63.45, -73.18, Math.PI, "EXIT"],
  ] satisfies [number, number, number, string][]) {
    b.box(x, 5.374, z, 3.23, 0.495, 0.148, hardware, a);
    b.sign(
      x + 0.081 * Math.sin(a),
      5.374,
      z + 0.081 * Math.cos(a),
      3.16,
      0.455,
      a,
      title,
      title === "EXIT" ? "#206348" : "#342833",
    );
  }
}
// Keep the MC 03 drawing frame for the fit-out, and register the entire
// floor including both shops in campus coordinates.
function lounges(world: World) {
  const b = new Build(96),
    actions: Action[] = [],
    layout: number[][] = [];
  const h = 3.309;
  const wall = (
    x: number,
    z: number,
    w: number,
    d: number,
    c = 0xebebe2,
    height = h,
  ) => {
    b.box(x, height / 2, z, w, height, d, c);
    b.walls.rect(x, z, w, d, height > 1.61);
    if (height > 2.111)
      b.box(x, 0.061, z, w + 0.031, 0.122, d + 0.031, 0x3b3937);
  };
  const table = (...p: number[]) =>
    studyTable(b, layout, ...(p as [number, number]));
  const zone = (name: string, x: number, z: number) =>
    actions.push({ name, x, z });
  b.walls = floorWalls(world.walls.between(4.725, 8.772), mcGrid) as Walls;
  const warm = t.terrazzo.clone();
  warm.color.setRGB(2.467, 3.171, 3.263);
  warm.roughness = 0.311;
  // Cut the floor edge around the 3080 stair, 3081 and the entry to QNC.
  b.floor(
    [
      [-40.34, -24.61],
      [41.739, -24.61],
      [41.739, 14.17],
      [30.985, 14.17],
      [30.985, 18.07],
      [26.298, 18.07],
      [26.298, 21.077],
      [21.265, 21.077],
      [21.265, 24.75],
      [-38.913, 24.75],
      [-38.913, 21.665],
      [-42.385, 21.665],
      [-42.385, 12.24],
      [-40.34, 12.24],
    ],
    0,
    warm,
    [checker, financeFloor],
  );
  // Leave 3080 open above the 11-step flight to 4101.
  b.box(0.7, h + 0.067, -0.123, 82.11, 0.134, 49.274, 0xf1efe6);
  for (const [l, r] of [
    [-40.355, 21.25],
    [26.298, 41.755],
  ])
    b.box((l + r) / 2, h + 0.067, 24.637, r - l, 0.134, 0.246, 0xf1efe6);
  wall(0.685, -24.644, 82.172, 0.171);
  // The outside corner on sheet 03 is stepped. The SLC link doubles
  // back on itself and enters on the west side of 3012A.
  wall(-40.334, -6.233, 0.174, 36.946);
  wall(-42.299, 16.956, 0.172, 9.421);
  wall(-41.324, 12.242, 1.986, 0.19);
  wall(-41.847, 21.582, 1.076, 0.166);
  wall(-39.02, 21.582, 0.214, 0.166);
  b.box(-40.26, 2.934, 21.582, 2.12, 0.763, 0.166, 0xebe8de);
  b.box(-41.357, h + 0.067, 16.954, 2.041, 0.134, 9.423, 0xf1efe6);
  b.sign(
    -40.26,
    2.813,
    21.484,
    2.04,
    0.294,
    Math.PI,
    "SLC  /  PAC   ↑",
    "#25282a",
  );
  b.sign(
    -40.26,
    2.816,
    21.701,
    2.036,
    0.31,
    0,
    "MC   3   /   3012A",
    "#282927",
  );

  wall(-9.768, 24.687, 58.29, 0.138);

  // Staggered fixtures in the two long galleries, 3084, the west stair
  // and the shop aisles. No lamps above the void at the balcony.
  const lamp = (x: number, z: number, a = 0) =>
    b.box(x, h - 0.051, z, 1.718, 0.093, 0.353, 0xffffff, a, 0, 0, t.lit);
  for (const x of [
    -30.455, -26.19, -21.924, -17.659, -13.394, -9.129, -4.864, -0.6, 3.665,
    7.93, 12.195, 16.46, 20.725,
  ]) {
    for (const v of [14.04, -7.142]) {
      b.box(x, h - 0.021, v, 0.727, 0.042, 0.729, 0xaea99d);
      b.box(x, h - 0.043, v, 0.657, 0.021, 0.656, 0xffffff, 0, 0, 0, t.lit);
    }
    if (x > -30 && x < 19) lamp(x, -18.737);
  }
  for (const z of [
    -16.003, -11.961, -7.919, -3.877, 0.164, 4.204, 8.246, 12.289, 16.33,
  ]) {
    lamp(23.409, z, Math.PI / 2);
    if (z > -8.1) lamp(-30.765, z, Math.PI / 2);
  }
  for (const x of [28.177, 32.689, 37.201, 40.494]) {
    lamp(x, -18.651);
    lamp(x, -14.695);
    lamp(x, -10.686);
  }
  for (const x of [-26.327, -22.299, -19.821]) {
    lamp(x, 5.336);
    lamp(x, 9.376);
  }
  for (const [u, v] of [
    [-40.393, 19.736],
    [-40.393, 14.166],
    [-36.563, 14.166],
    [-32.817, 14.166],
    [-34.273, 17.46],
  ])
    lamp(u, v);
  for (const z of [19.29, 22.383]) lamp(20.414, z, Math.PI / 2);
  lamp(27.745, 16.153, Math.PI / 2);
  for (const [v, label] of [
    [8.13, "3001   Comfy Lounge"],
    [-11.81, "3002   Math C&D"],
  ] satisfies [number, string][]) {
    b.sign(23.458, 2.843, v + 2.3, 3.071, 0.385, 0, label, "#782447");
    b.box(23.458, 2.849, v + 2.239, 3.098, 0.396, 0.111, 0x272726);
    b.sign(
      23.458,
      2.843,
      v + 2.176,
      3.071,
      0.385,
      Math.PI,
      "QNC   /   Stairs   ↑",
      "#382632",
    );
  }
  b.sign(
    26.402,
    2.814,
    14.078,
    3.18,
    0.371,
    Math.PI,
    "QNC   /   Stairs   →",
    "#36262c",
  );
  thirdFloor(b, { wall, table, zone });
  fitOut(b, "MC", actions, layout);
  for (const a of actions) {
    const [x, z] = mcGrid.point(a.x, a.z);
    world.actions.push({
      ...a,
      x,
      z,
      building: "MC",
      y: third,
      face: (a.face ?? 0) + mcGrid.angle,
    });
  }
  for (const [u, v, w, d] of layout)
    world.layout.push([...mcGrid.point(u, v), d, w, third]);
  const group = b.finish();
  const [x, z] = mcGrid.point(0, 0);
  group.rotation.y = mcGrid.angle;
  group.position.set(x, third, z);
  return group;
}
export function installMath(
  world: World,
  loadChairs?: (() => Promise<GLTF>) | undefined,
  register?: (chairs: Object3D) => void,
) {
  const b = new Build();
  b.walls = world.walls.between(1.122, 4.016);
  hall(b, world.walls);
  const lower = b.finish();
  installClassrooms(world);
  const theatres = installTheatres(world);
  installLabs(world);
  installFourth(world);
  installFifth(world);
  installSixth(world);
  const span = new Build();
  bridgeAndStairs(span, world.walls);
  const link = span.finish();
  const upper = lounges(world);
  lower.name = "MC 02";
  upper.name = "MC 03";
  link.name = "MC bridge";
  world.group.add(lower, upper, link);
  const signs = [lower, upper, link].flatMap((group) =>
    group.children
      .filter((m) => m.userData.range)
      .map((mesh) => {
        const p = mesh.position;
        const [x, z] = group === upper ? mcGrid.point(p.x, p.z) : [p.x, p.z];
        return { mesh, x, z };
      }),
  );
  let seats: Group,
    requested = false;
  function furnish(asset: GLTF) {
    if (seats) return;
    seats = loungeChairs(asset);
    upper.add(seats);
    register?.(seats);
  }
  const update = (player: Player) => {
    const near = Math.hypot(player.x - 60, player.z + 103) < 85;
    theatres(player);
    lower.visible = near;
    upper.visible = near && (player.y > 1.88 || player.z > -73.2);
    const toLounge = (player.x - 50.1) ** 2 + (player.z + 67.55) ** 2;
    if (!requested && loadChairs && toLounge < 59 ** 2) {
      requested = true;
      loadChairs().then(furnish).catch(console.error);
    }
    if (seats) seats.visible = toLounge < 31 ** 2 && player.y > 1.83;
    link.visible = Math.hypot(player.x - 35, player.z + 64) < 80;
    if (near || link.visible)
      for (const { mesh, x, z } of signs)
        mesh.visible = (player.x - x) ** 2 + (player.z - z) ** 2 < 26 ** 2;
  };
  update.furnish = furnish;
  return update;
}
