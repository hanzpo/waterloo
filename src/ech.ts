import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import type { Point } from "./types.ts";
import { textures as t } from "./build.ts";
import { drape } from "./paving.ts";
import { axes } from "./plan.ts";
import { roomPlates } from "./room-plates.ts";
import {
  echDoors,
  echWalls,
  porchGrade,
  dispatchGrade,
  apronX,
  eastDoor,
  northLip as n,
  southLip as s,
  northToe,
  southToe,
  stairGrade,
  sideX,
} from "./ech-floor.ts";
import { echPoint, echFrame } from "./ech-frame.ts";
import { footprints } from "./ech-plan.ts";
import { word, tile } from "./shop-panel.ts";

function frontWalk(b: Build, data: Campus) {
  const walk = (
    p: [
      number[],
      number[] | Point,
      number[] | Point,
      number[] | Point,
      (number[] | Point)?,
      number[]?,
      number[]?,
      number[]?,
    ],
  ) => drape(b, p, 0.029, t.path);
  // Upper storey. End the entrance landing on the Phillip crossing.
  const station = (z: number) =>
    eastDoor[0] + (z - eastDoor[1]) * Math.tan(echFrame.angle);
  for (const p of [
    [
      [station(n), n],
      [apronX, n],
      [apronX, s],
      [station(s), s],
    ],
    [
      [apronX, n],
      [581, n],
      [581, s],
      [apronX, s],
    ],
    [
      [sideX, northToe],
      [581, northToe],
      [581, n],
      [sideX, n],
    ],
    [
      [sideX, s],
      [581, s],
      [581, southToe],
      [sideX, southToe],
    ],
  ]) {
    const corners = p.map(([x, z]) => [x, porchGrade(x, z), z]);
    b.face(corners, t.path, p, [0, 2, 1, 0, 3, 2]);
    for (const [i, j] of p[0][0] === sideX
      ? [[3, 0]]
      : [
          [0, 1],
          [2, 3],
        ]) {
      const [x, y, z] = corners[i],
        [u, h, v] = corners[j];
      b.face(
        [
          [x, y, z],
          [u, h, v],
          [u, h - 0.28, v],
          [x, y - 0.28, z],
        ],
        t.stone,
        [
          [x, y],
          [u, h],
          [u, h - 0.28],
          [x, y - 0.28],
        ],
      );
    }
  }
  const ramp = [
    [773, 186],
    [797, 186],
    [797, 210],
    [773, 210],
  ];
  const dispatch = ramp.map(([u, v]) => {
    const [x, z] = echPoint(u, v);
    return [x, dispatchGrade(u, v), z];
  });
  b.face(
    dispatch,
    t.path,
    dispatch.map(([x, , z]) => [x, z]),
    [0, 2, 1, 0, 3, 2],
  );
  for (const [j, k] of [
    [0, 3],
    [2, 1],
  ]) {
    const [x, y, z] = dispatch[j],
      [u, h, v] = dispatch[k];
    b.face(
      [
        [x, y, z],
        [u, h, v],
        [u, h - 0.218, v],
        [x, y - 0.218, z],
      ],
      t.stone,
      [
        [x, y],
        [u, h],
        [u, h - 0.218],
        [x, y - 0.218],
      ],
    );
  }
  // The north walk climbs away from the service drive. Break the run
  // with three concrete treads and a low railing over the last rise.
  walk([
    [577.23, -125.38],
    [579.057, -125.583],
    [580.1, -120.47],
    [578.24, -120.47],
  ]);
  const left = 578.24,
    right = 580.1;

  for (let i = 0; i < 3; i++) {
    const z = -120.47 + 0.78 * i,
      y = stairGrade(z + 0.515);
    b.box(
      (left + right) / 2,
      y - 0.137,
      z + 0.39,
      right - left,
      0.274,
      0.78,
      0xb9b2a5,
    );
  }
  for (const x of [left + 0.09, right - 0.09]) {
    for (const z of [-120.4, -118.23])
      b.pole(x, stairGrade(z) + 0.384, z, 0.048, 0.998, 0x494b4a);
    b.box(
      x,
      stairGrade(-119.31) + 0.88,
      -119.31,
      0.052,
      0.046,
      2.526,
      0x484a48,
      0,
      -0.112,
    );
    b.walls.between(3, 4.55).add([x, -120.4], [x, -118.23], 0.044);
  }
  walk([
    [578.24, -118.13],
    [580.1, -118.13],
    [581, northToe],
    [sideX, northToe],
  ]);
  walk([
    [sideX, southToe],
    [581, southToe],
    [581, -75.13],
    [560.69, -74.27],
    [561.29, -46.43],
    [559.44, -46.43],
    [558.54, -76.22],
    [579.19, -77.16],
  ]);
  // Longhouse Labs outdoor studio garden. Follow the surveyed surface
  // under the ribs, so both approaches are open without a plinth.
  const edge = (x: number) => -74.27 - (0.86 * (x - 560.69)) / (581 - 560.69);
  walk([
    [570.08, edge(570.08)],
    [576.97, edge(576.97)],
    [580.37, -71.65],
    [580.37, -68.03],
    [577.54, -65.06],
    [573.94, -65.23],
    [568.61, -70.3],
    [568.61, -73.06],
  ]);
  const garden = axes(574.45, -70.34, -0.73);
  const supports = b.walls.between(3.28, 8.54);
  // The clipped shrubs stop short of the curved screen and the path.
  const hedge = b.walls.between(2.3, 5.39);
  for (const [u, n, s] of [
    [1545, 190, 285],
    [1544, 422, 498],
  ])
    hedge.add(echPoint(u, n), echPoint(u, s), 0.527, false);
  hedge.add(echPoint(1426, 534.51), echPoint(1506, 534.51), 0.527, false);
  for (const v of [-2.91, 2.91]) {
    for (const u of [-4.08, 0, 4.08]) {
      const p = garden.point(u, v);
      supports.add(p, p, 0.117);
    }
    const a = v * 0.787;
    b.walls
      .between(3.74, 5.211)
      .add(garden.point(-1.38, a), garden.point(1.38, a), 0.234, false);
  }
  let last!: Point;
  for (let i = 0; i <= 9; i++) {
    const p = echPoint(1554.49 + 10.6 * (i / 9) ** 2, 359 + (39 * i) / 9);
    if (last) supports.add(last, p, 0.08);
    last = p;
  }
  // Lift canopy piers and the U-shaped bike stands.
  const west = b.walls.between(1.8, 5.44);
  for (const u of [292, 333.12])
    west.add(echPoint(u, 493), echPoint(u, 493), 0.25);
  west.add(echPoint(288.3, 535), echPoint(288.3, 565), 0.41, false);
  data.trees.push(
    [565.76, -68.34, 0, 0.782, 1.34],
    [569.68, -56.68, 1, 0.72, 2.3],
    [576.66, -106.5, 1, 0.293, 3.2],
  );
  // Red gallery doors and west-side Fine Arts doors.
  walk([
    [536.77, -47.377],
    [540.24, -47.482],
    [540.24, -45.64],
    [536.77, -45.64],
  ]);
  walk([
    [452.56, -61.92],
    echPoint(338, 658),
    echPoint(338, 684),
    [452.63, -59.47],
  ]);
  walk([
    [451.1, -78.58],
    echPoint(338, 493),
    echPoint(338, 530),
    echPoint(306, 530),
    echPoint(306, 570),
    [451.1, -70.35],
  ]);
  data.trees.push(
    [455.22, -70.18, 2, 0.345, 0.25],
    [454.76, -66.71, 2, 0.302, 1.45],
  );
}

function signs(b: Build) {
  for (const [level] of footprints) {
    const doors = echDoors.filter((d) => d.room && d.y === level);
    roomPlates(b, 517, level, -80, doors, 0.555, 0.174);
  }
  function panel(
    u: number,
    v: number,
    y: number,
    w: number,
    h: number,
    a: number,
    draw: (g: any, w: any, h: any) => void,
    width = 512,
  ) {
    const [x, z] = echPoint(u, v);
    b.panel(x, y, z, w, h, a + echFrame.angle, draw, width);
  }
  const west = -Math.PI / 2;
  panel(
    335.5,
    671,
    4.846,
    2.677,
    0.392,
    west,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      tile(g, w, h, "#a41f2b");
      word(g, "FINE ARTS", w / 2, h * 0.52, h * 0.81, w * 0.87);
    },
  );
  panel(
    1141,
    838.54,
    5.186,
    3.32,
    1.088,
    0,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      tile(g, w, h, "#b5272d");
      word(g, "UWAG", w / 2, h * 0.392, h * 0.76, w * 0.88);
      word(
        g,
        "UNIVERSITY OF WATERLOO ART GALLERY",
        w / 2,
        h * 0.85,
        h * 0.124,
        w * 0.9,
      );
    },
  );
  panel(
    1555.63,
    332,
    6.55,
    0.813,
    0.84,
    Math.PI / 2,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      tile(g, w, h, "#282924");
      word(g, "ECH", w / 2, h * 0.31, h * 0.39, w * 0.83, "#ffcc00");
      word(g, "East Campus Hall", w / 2, h * 0.65, h * 0.156, w * 0.9);
      word(g, "263 Phillip", w / 2, h * 0.834, h * 0.106, w * 0.94);
    },
    192,
  );
  panel(
    311.5,
    487.78,
    5.897,
    3.85,
    0.413,
    Math.PI,
    (g: CanvasRenderingContext2D, w: number, h: number) =>
      word(g, "EAST CAMPUS HALL", w / 2, h / 2, h * 0.689, w * 0.94),
  );
  panel(
    1230,
    603.125,
    4.558,
    4.16,
    0.894,
    0,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      word(
        g,
        "ADMIT EVERYONE",
        w * 0.5,
        h * 0.35,
        h * 0.52,
        w * 0.94,
        "#171617",
      );
      word(
        g,
        "UWAG    •    EAST CAMPUS HALL",
        w * 0.5,
        h * 0.785,
        h * 0.205,
        w * 0.83,
        "#9d302c",
      );
    },
  );
  panel(
    451,
    708.72,
    4.859,
    3.121,
    0.465,
    Math.PI,
    (g: CanvasRenderingContext2D, w: number, h: number) =>
      word(g, "THE ARTERY", w / 2, h * 0.53, h * 0.771, w * 0.896, "#252627"),
  );
  panel(
    1399,
    329.4,
    7.535,
    3.27,
    0.481,
    0,
    (g: CanvasRenderingContext2D, w: number, h: number) =>
      word(
        g,
        "LONGHOUSE LABS",
        w / 2,
        h * 0.5,
        h * 0.645,
        w * 0.924,
        "#433544",
      ),
  );
}
export function eastCampusHall(b: Build, data: Campus) {
  echWalls(b.walls);
  frontWalk(b, data);
  signs(b);
}
