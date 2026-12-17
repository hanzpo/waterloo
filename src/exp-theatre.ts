import type { Walls } from "./motion.ts";
import type { World } from "./world.ts";
import { Build, textures as t, PI } from "./build.ts";
import { Vector3 } from "three";
import { podium, swivelChair } from "./lecture.ts";
import { axes } from "./plan.ts";
import { expFloors } from "./health-levels.ts";
import {
  centre1689 as centre,
  inner1689 as inner,
  wing1689 as wing,
  edge1689 as edge,
  rise1689 as rise,
  row1689 as row,
  splayX,
  desks1689,
} from "./exp-1689-plan.ts";

const [low, high, ceiling] = expFloors;
const graphite = 0x34373a,
  powder = 0x77797b,
  face = 0xd3d7da;
const point = (x: number, d: number): [number, number] => [
  splayX(x, Math.abs(d)),
  centre + d,
];
const chair = swivelChair();

function rows(b: Build) {
  for (const {
    y,
    wing: outer,
    length,
    angle,
    chairs,
    spaces,
    count,
    step,
    at,
    sign,
  } of desks1689) {
    const box = (
      u: number,
      h: number,
      v: number,
      d: number,
      t: number,
      w: number,
      m: number,
    ) => {
      const [x, z] = at(u, sign * v);
      b.box(x, y + h, z, d, t, w, m, angle);
    };
    const span = length - 0.016;
    box(0.376, 0.75, span / 2, 0.558, 0.035, span, 0xeceae4);
    box(0.366, 0.72, span / 2, 0.565, 0.026, span, graphite);
    box(0.12, 0.565, span / 2, 0.038, 0.287, span - 0.037, face);
    box(0.139, 0.42, span / 2, 0.078, 0.025, span - 0.037, powder);
    box(0.4, 0.272, span / 2, 0.08, 0.085, count * step - 0.07, graphite);
    const legs = Math.round(count / 2.56);
    for (let i = 0; i <= legs; i++) {
      const v = 0.091 + ((step * count - 0.182) * i) / legs;
      box(0.388, 0.349, v, 0.138, 0.694, 0.071, powder);
      box(0.38, 0.019, v, 0.336, 0.036, 0.128, graphite);
      if (i && i < legs) box(0.099, 0.561, v, 0.009, 0.286, 0.009, 0x868989);
    }
    if (spaces) box(0.252, 0.355, span - 0.057, 0.097, 0.707, 0.056, powder);
    for (const [j, [x, z]] of chairs.entries()) {
      const v = (j + 0.5) * step;
      box(0.66, 0.31, v, 0.625, 0.06, 0.052, graphite);
      box(0.927, 0.383, v, 0.097, 0.156, 0.078, powder);
      const offset = outer ? 102 : 61;
      b.shape(
        chair,
        x,
        y + 0.421,
        z,
        1,
        1,
        1,
        (j + offset) % 3 ? 0x636567 : 0x595b5f,
        angle + PI / 2,
      );
    }
  }
}

function rake(b: Build, walls: Walls) {
  const support = (
    x: number,
    x2: number,
    l: number,
    r: number,
    y: number,
    h = rise,
  ) => {
    const p = [point(x, l), point(x2, l), point(x2, r), point(x, r)];
    b.floor(p, y, t.slateTile);
    b.line(p[0], p[3], y - h / 2, 0.024, h + 0.008, 0xbe7745);
    b.line(p[0], p[3], y - 0.021, 0.029, 0.038, 0x383a3a);
    b.line(p[0], p[1], y - h / 2, 0.018, h + 0.007, graphite);
    b.line(p[3], p[2], y - h / 2, 0.018, h + 0.007, graphite);
  };
  for (let i = 0; i < 15; i++) {
    const x = row(i),
      x2 = i === 14 ? -33.906 : row(i + 1),
      y = low + rise * i,
      depth = x2 - x;
    support(x, x2, -inner, inner, y);
    for (const side of [-1, 1]) {
      support(x, x2, side * wing, side * edge(i), y);
      const mid = centre + (wing + inner) * 0.5 * side;
      const n = i === 14 ? 1 : i === 4 ? 3 : 2;
      for (let j = 0; j < n; j++) {
        const q = x + (depth * j) / n,
          h = y + (i === 14 ? 0 : (rise * (j + 0.5)) / n);
        b.box(
          q + depth / (2 * n),
          h - 0.114,
          mid,
          depth / n,
          0.228,
          wing - inner,
          0x303234,
        );
        b.box(
          q + 0.023,
          h + 0.002,
          mid,
          0.045,
          0.01,
          wing - inner - 0.015,
          0x9e9fa0,
        );
        if (i !== 14)
          b.box(
            q - 0.006,
            h - 0.068,
            mid + side * 0.414,
            0.012,
            0.041,
            0.182,
            0xfce0ae,
            0,
            0,
            0,
            t.sidelight,
          );
      }
      const wall = walls.between(y - 0.48, y + 1.152);
      for (const d of [inner, wing])
        wall.add(point(x, side * d), point(x2, side * d), 0.003, true);
      wall.add(
        point(x + 0.008, side * wing),
        point(x + 0.008, side * edge(i)),
        0.003,
      );
      if (i === 14) {
        wall.add(
          point(x2 - 0.023, side * wing),
          point(x2 - 0.023, side * edge(i)),
          0.003,
        );
        const q = [
          point(x2, side * wing),
          point(x2, side * edge(i)),
          [-33.906, centre + side * edge(i)],
        ];
        b.floor(q, y, t.slateTile);
      }
    }
  }
  for (const [x, y] of [
    [row(0), low],
    [-33.907, high],
  ])
    walls
      .between(y - 0.34, y + 1.49)
      .add(point(x, -inner), point(x, inner), 0.013);
  // Each tunnel has a genuinely lower soffit. It runs behind the
  // cheek of the first ten rows and beneath the widened last five.
  for (const side of [-1, 1]) {
    const z = centre + side * 8.456;
    b.line([-53.305, z], [-40.778, z], low + 1.533, 0.113, 3.07, 0xd9d9d5);
    b.line([-53.305, z], [-40.778, z], low + 3.01, 0.134, 0.084, graphite);
    b.box(
      -43.036,
      low + 2.67,
      centre + side * 9.475,
      20.677,
      0.14,
      1.975,
      0xf0ede7,
    );
    b.box(
      -43.036,
      low + 2.37,
      centre + side * 9.475,
      20.677,
      0.045,
      1.975,
      0xe9e7df,
    );
    for (const x of [-51.261, -46.832, -42.403, -37.974, -34.038])
      b.box(
        x,
        low + 2.336,
        centre + side * 9.475,
        1.8,
        0.023,
        0.132,
        0xfff5db,
        0,
        0,
        0,
        t.daylight,
      );
    walls.between(low - 0.1, low + 2.39).add([-53.315, z], [-40.778, z], 0.067);
  }
}

export function lecture1689(world: Pick<World, "walls" | "group">) {
  const w = world.walls;
  const b = new Build(Infinity);
  const base = low - 0.012;
  b.box(-45.275, base - 0.053, centre, 24.404, 0.106, 20.849, 0x2d3033);
  b.box(-31.925, high - 0.146, centre, 4.04, 0.292, 20.938, 0x393b3f);
  b.box(-45.165, ceiling - 0.381, centre, 24.51, 0.206, 20.854, 0xe9e6df);
  // Unequal bays of white acoustic panels, charcoal returns and the
  // strip fittings seen in the Faculty's photograph from the stage.
  for (let j = 0; j < 9; j++) {
    const z = centre + (j - 4) * 2.275;
    b.box(-45.221, ceiling - 0.493, z, 24.262, 0.017, 0.023, 0xcac9c5);
    if (j % 2 === 0)
      b.box(
        -45.127,
        ceiling - 0.529,
        z,
        21.621,
        0.067,
        0.096,
        0xf3f0e9,
        0,
        0,
        0,
        t.daylight,
      );
    else
      for (const x of [-51.1, -43.6, -36.1])
        b.box(x, ceiling - 0.52, z, 2.647, 0.022, 0.074, 0x9f9d97);
  }
  for (let j = 0; j < 20; j++)
    b.box(
      -56.814 + 1.21 * j,
      ceiling - 0.491,
      centre,
      0.016,
      0.014,
      20.794,
      0xbabcb9,
    );
  for (const side of [-1, 1]) {
    for (const x of [-52.77, -48.37, -43.97, -39.57, -35.17]) {
      b.box(x, 5.856, centre + side * 10.365, 0.31, 6.096, 0.159, 0x505e65);
      b.box(
        x,
        7.241,
        centre + side * 10.139,
        0.447,
        0.734,
        0.415,
        0x1f2325,
        side * 0.175,
        0.074,
      );
    }
  }
  for (const s of [-1, 1]) {
    const z = centre + 10.069 * s;
    b.box(-57.648, low + 4.114, z, 0.374, 8.217, 0.138, graphite);
    b.box(-57.63, low + 0.593, z, 0.394, 1.186, 0.704, 0x566168);
  }
  b.box(-33.122, high + 1.931, centre, 0.156, 3.98, 16.12, 0x455661);
  b.pole(
    -33.233,
    high + 3.122,
    centre,
    0.412,
    0.071,
    graphite,
    0,
    0,
    Math.PI / 2,
  );
  b.pole(
    -33.273,
    high + 3.122,
    centre,
    0.359,
    0.016,
    0xf9faf4,
    0,
    0,
    Math.PI / 2,
  );
  b.box(
    -33.29,
    high + 3.161,
    centre - 0.031,
    0.014,
    0.124,
    0.013,
    graphite,
    0,
    0.637,
  );
  b.box(
    -33.29,
    high + 3.124,
    centre + 0.067,
    0.014,
    0.016,
    0.146,
    graphite,
    0,
    0.121,
  );
  for (const s of [-1, 0, 1]) {
    const z = centre + s * 5.873;
    b.box(-57.294, low + 3.478, z, 0.141, 3.354, 5.598, graphite);
    b.box(-57.216, low + 3.477, z, 0.025, 3.108, 5.455, 0xf0f0ee);
    b.box(-57.169, low + 1.892, z, 0.11, 0.057, 5.608, powder);
    b.box(-57.187, low + 5.223, z, 0.214, 0.18, 5.706, 0x24282a);
    b.box(-49.815, ceiling - 0.898, z, 0.584, 0.216, 0.49, face);
    b.box(-49.815, ceiling - 0.63, z, 0.081, 0.398, 0.101, powder);
    b.pole(-50.116, ceiling - 0.904, z, 0.122, 0.057, 0x242b34, 0, 0, PI / 2);
    const x = s ? -55.614 : -55.285,
      v = centre + s * 4.282,
      a = -s * 0.362;
    const stage = axes(x, v, a);
    if (!s) podium(b, stage, low, 0, 0);
    else {
      b.box(x, low + 0.817, v, 0.766, 0.065, 2.276, face, a);
      b.box(x, low + 0.42, v, 0.667, 0.783, 2.118, 0x686d71, a);
      b.box(
        x + 0.291,
        low + 0.471,
        v + 0.106 * s,
        0.044,
        0.639,
        2.177,
        0xbcc4c7,
        a,
      );
    }
    w.between(low - 0.24, low + 1.31).add(
      stage.point(0, -1.096),
      stage.point(0, 1.096),
      0.384,
      false,
    );
  }
  rake(b, w);
  rows(b);
  const group = b.finish();
  group.userData.center = new Vector3(-44.87, 4.83, centre);
  group.userData.range = 34;
  group.userData.eyeMin = 0.226;
  group.userData.eyeMax = 9.89;
  group.name = "EXP 1689";
  for (const child of group.children) child.castShadow = false;
  world.group.add(group);
}
