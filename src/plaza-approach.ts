import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { drawing } from "./engineering-axes.ts";
import { plazaSlab, plazaFace } from "./plaza-paving.ts";
import { drape, halves } from "./paving.ts";
import { MeshStandardMaterial } from "three";
const whiteLine = new MeshStandardMaterial({
  color: 0xece9de,
  roughness: 0.86,
});
const fadedLine = new MeshStandardMaterial({
  color: 0xc9a95a,
  roughness: 0.84,
});
import { PI, textures as t } from "./build.ts";
import {
  plazaDatum as P,
  engineeringDatum as E,
  sections,
  alleyGrade,
  fenceZ,
  plazaStair,
  stairSurface,
  alleyWalls,
} from "./plaza-grade.ts";

const steel = 0x8d9392,
  zinc = 0xa1a8a7,
  shadow = 0x4e524e,
  concrete = 0xb5ab99,
  ochre = 0xc9a95a;
const { start, toe, crest, end, depth, low, high, treads } = plazaStair;
function deck(
  b: Build,
  p: [number, number, number][] | [number[], number[], number[], number[]],
  m: MeshStandardMaterial,
  y = 0.017,
) {
  b.face(
    p.map(([x, h, z]) => [x, h + y, z]),
    m,
    p.map(([x, , z]) => [x, z]),
    [0, 2, 1, 0, 3, 2],
  );
}
function support(b: Build, x: number, z: number, base: number, top: number) {
  b.pole(x, (base + top) * 0.5, z, 0.053, top - base, steel);
  b.pole(x, base + 0.027, z, 0.116, 0.058, shadow);
  b.pole(x, top + 0.012, z, 0.057, 0.023, zinc);
}
function walk(b: Build) {
  const rails = b.walls.between(E - 0.671, P + 1.53);
  for (let i = 1; i < sections.length; i++) {
    const l = sections[i - 1],
      r = sections[i],
      a = l[2][0],
      c = r[2][0];
    // One finish level across this panel keeps the path flush with the
    // concrete forecourt, the verge and the low end of each service bay.
    const panel = (k: number): [number[], number[], number[], number[]] => [
      l[k],
      r[k],
      r[k + 1],
      l[k + 1],
    ];
    const level = 0.025;
    const span = (k: number, m: MeshStandardMaterial) =>
      deck(b, panel(k), m, level);
    // Cut both triangles at the surveyed east edge of E7's concrete.
    const edge = ([x, , z]: number[]) => drawing(x, z)[0] - 1008;
    const court = panel(0);
    if (court.every((p) => edge(p) <= 0)) span(0, t.path);
    else if (court.every((p) => edge(p) >= 0))
      span(0, a > 509 ? t.grass : t.road);
    else {
      for (const i of [1, 2]) {
        const [road, path] = halves([court[0], court[i], court[i + 1]], edge);
        plazaFace(b, road, level, t.road);
        plazaFace(b, path, level, t.path);
      }
    }
    span(1, t.path);
    const towardsLab = a >= start && c <= end;
    if (!towardsLab)
      span(3, a >= 469.452 && a < 488.22 ? t.streambed : t.grass);
    span(4, a >= 488.22 ? t.grass : t.road);
    // The surrounding terrain finishes 18 mm below its survey grade.
    // Close the visible edges down to that terrain, including both returns.
    function lip(
      [x, y, z]: [number, number, number],
      [u, v, w]: [number, number, number],
    ) {
      const len = Math.hypot(u - x, w - z);
      b.face(
        [
          [x, y + level, z],
          [u, v + level, w],
          [u, v - 0.018, w],
          [x, y - 0.018, z],
        ],
        t.pebbled,
        [
          [0, level],
          [len, level],
          [len, -0.018],
          [0, -0.018],
        ],
      );
    }
    lip(l[0], r[0]);
    lip(r[5], l[5]);
    for (const k of [0, 1, 3, 4]) {
      if (i === 1) lip(l[k + 1], l[k]);
      if (i === sections.length - 1) lip(r[k], r[k + 1]);
    }
    if (a < 417.825 || c > 545.155 || towardsLab) continue;
    const [, loA, z0] = l[2],
      [, loB, z1] = r[2],
      [, hA] = l[3],
      [, hB] = r[3];
    b.face(
      [
        [c, loB - 0.04, z1],
        [a, loA - 0.04, z0],
        [a, hA + 0.079, z0],
        [c, hB + 0.079, z1],
      ],
      t.pebbled,
      [
        [c, loB],
        [a, loA],
        [a, hA],
        [c, hB],
      ],
    );
    const cap = (y: number) => y + 0.121;
    // Split block retaining face with a light cap and a two-rail pipe guard.
    const w = Math.hypot(c - a, z1 - z0),
      yaw = -Math.atan2(z1 - z0, c - a),
      tilt = Math.atan2(hB - hA, w);
    b.box(
      (a + c) * 0.5,
      (hA + hB) * 0.5 + 0.071,
      (z0 + z1) * 0.5 + 0.112,
      Math.hypot(w, hB - hA),
      0.129,
      0.353,
      concrete,
      yaw,
      0,
      tilt,
    );
    for (const y of [0.556, 1.021])
      b.tube(
        [a, cap(hA) + y, z0 + 0.081],
        [c, cap(hB) + y, z1 + 0.081],
        0.046,
        steel,
      );
    const count = Math.ceil(w / 2.748);
    for (let k = 0; k < count; k++) {
      const x = a + ((c - a) * k) / count,
        z = fenceZ(x),
        base = cap(hA + ((hB - hA) * k) / count);
      support(b, x, z + 0.081, base, base + 1.02);
      for (const y of [0.556, 1.021])
        b.pole(x, base + y, z + 0.081, 0.072, 0.064, steel);
    }
    if (c === start || c === 545.155)
      support(b, c, z1 + 0.081, cap(hB), cap(hB) + 1.02);
  }
  for (const [x, z, y] of [
    [416.98, 33.96, 3.149],
    [481.069, 32.071, P],
  ]) {
    b.pole(x, y + 0.111, z, 0.376, 0.366, concrete);
    b.pole(x, y + 3.849, z, 0.108, 7.612, steel);
    b.pole(x, y + 0.322, z, 0.133, 0.354, shadow);
    b.box(x - 0.315, y + 7.63, z, 0.723, 0.108, 0.291, shadow, 0.045);
    b.box(x - 0.441, y + 7.567, z, 0.382, 0.025, 0.211, 0xe6e3cd, 0.045);
    rails.add([x, z], [x, z], 0.161);
  }
  b.panel(
    419.226,
    3.809,
    fenceZ(419.226) + 0.13,
    0.913,
    0.663,
    0.036,
    (g, w, h) => {
      g.fillStyle = "#d7d6cf";
      g.fillRect(0, 0, w, h);
      g.strokeStyle = "#8a5348";
      g.lineWidth = 7;
      g.strokeRect(8, 8, w - 16, h - 16);
      g.fillStyle = "#974437";
      g.font = "bold 66px Arial";
      g.textAlign = "center";
      g.fillText("NO PARKING", w * 0.5, 97, w * 0.91);
      g.fillStyle = "#323032";
      g.font = "bold 43px Arial";
      g.fillText("SERVICE LANE", w * 0.5, 186);
      g.fillText("KEEP CLEAR", w * 0.5, 271);
    },
    512,
  );
}
function landing(b: Build) {
  const p = (x: number, h: number, v: number): [number, number, number] => [
    x,
    h,
    fenceZ(x) + v,
  ];
  const rail = (a: number, c: number, v: number, y: number, d = 0.044) =>
    b.tube(
      p(a, stairSurface(a) + y, v),
      p(c, stairSurface(c) + y, v),
      d,
      steel,
    );
  function pad(a: number, c: number, h: number) {
    deck(
      b,
      [p(a, h, 0), p(c, h, 0), p(c, h, depth), p(a, h, depth)],
      t.path,
      0.031,
    );
  }
  function wall(a: number, c: number, v: number) {
    b.face(
      [
        p(a, low - 0.052, v),
        p(c, low - 0.052, v),
        p(c, high + 0.047, v),
        p(a, high + 0.047, v),
      ],
      t.pebbled,
      [
        [a, 0],
        [c, 0],
        [c, 1.27],
        [a, 1.27],
      ],
    );
  }
  pad(start, toe, low);
  pad(crest, end, high);
  wall(start, crest, depth);
  wall(crest, end, 0);
  b.wall(
    [start, fenceZ(start)],
    [start, fenceZ(start) + depth],
    low - 0.021,
    high - low + 0.079,
    t.pebbled,
  );
  b.line(
    [start, fenceZ(start)],
    [start, fenceZ(start) + depth],
    high + 0.05,
    0.171,
    0.111,
    concrete,
  );
  b.line(
    [start, fenceZ(start) + depth],
    [crest, fenceZ(crest) + depth],
    high + 0.05,
    0.153,
    0.11,
    concrete,
  );
  for (let i = 0; i < treads; i++) {
    const a = toe + ((crest - toe) * i) / treads,
      c = toe + ((crest - toe) * (i + 1)) / treads;
    const y = stairSurface(c);
    pad(a, c, y);
    b.face(
      [
        p(a, stairSurface(a) + 0.014, 0),
        p(a, stairSurface(a) + 0.014, depth),
        p(a, y + 0.031, depth),
        p(a, y + 0.031, 0),
      ],
      t.pebbled,
      [
        [0, 0],
        [depth, 0],
        [depth, 0.182],
        [0, 0.182],
      ],
    );
    b.face(
      [p(c, low, 0), p(a, low, 0), p(a, y + 0.031, 0), p(c, y + 0.031, 0)],
      t.stone,
      [
        [c, 0],
        [a, 0],
        [a, y - low],
        [c, y - low],
      ],
    );
    b.line(
      [a + 0.024, fenceZ(a) + 0.062],
      [a + 0.024, fenceZ(a) + depth - 0.062],
      y + 0.035,
      0.035,
      0.006,
      concrete,
    );
  }
  for (const v of [0.058, depth - 0.058]) {
    for (const x of [toe + 0.092, crest - 0.079]) {
      support(
        b,
        x,
        fenceZ(x) + v,
        stairSurface(x) + 0.069,
        stairSurface(x) + 0.976,
      );
    }
    for (const d of [0.528, 0.972]) {
      rail(toe - 0.291, toe, v, d);
      rail(toe, crest, v, d);
      rail(crest, crest + 0.282, v, d);
    }
    for (const x of [toe - 0.291, crest + 0.282])
      support(
        b,
        x,
        fenceZ(x) + v,
        stairSurface(x) + 0.518,
        stairSurface(x) + 0.972,
      );
  }
  for (const [a, c, v] of [
    [start, crest, depth],
    [crest, end, 0],
  ]) {
    for (const y of [high + 0.615, high + 1.105])
      b.tube(p(a, y, v), p(c, y, v), 0.043, steel);
    for (const x of [a, c])
      support(b, x, fenceZ(x) + v, high + 0.057, high + 1.105);
  }
  for (const x of [start, end]) {
    for (const y of [high + 0.615, high + 1.105])
      b.tube(p(x, y, 0), p(x, y, depth), 0.043, steel);
  }
  support(b, end, fenceZ(end) + depth, high + 0.04, high + 1.105);
}

function refuse(b: Build, x: number, z: number, angle: number, flip: boolean) {
  const paint = 0x294c3a,
    dark = 0x14291d,
    lid = 0x41463f;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const at = (u: number, v: number): [number, number] => [
    x + c * u + s * v,
    z - s * u + c * v,
  ];
  const block = (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    m: number,
  ) => {
    const [a, r] = at(u, v);
    b.box(a, P + y, r, w, h, d, m, angle);
  };
  const p = (u: number, y: number, v: number): [number, number, number] => {
    const [x, z] = at(u, v);
    return [x, P + y, z];
  };
  block(0, 1.047, 0, 6.361, 1.843, 2.323, paint);
  block(0, 0.219, 0, 6.518, 0.178, 2.414, dark);
  block(0, 2.013, 0, 6.632, 0.119, 2.432, paint);
  for (const side of [-1, 1]) {
    for (const u of [
      -3.126, -2.244, -1.358, -0.454, 0.442, 1.344, 2.234, 3.121,
    ])
      block(u, 1.109, side * 1.173, 0.092, 1.66, 0.067, paint);
    for (const v of [-1.118, -0.559, 0, 0.559, 1.119])
      block(side * 3.211, 1.094, v, 0.079, 1.694, 0.091, paint);
    block(0, 0.093, side * 0.791, 6.768, 0.148, 0.121, shadow);
    for (const u of [-2.768, 2.779])
      block(u, 0.094, side * 1.092, 0.287, 0.151, 0.138, shadow);
    block(0, 1.926, side * 1.181, 6.613, 0.046, 0.044, dark);
  }
  for (const u of [-2.693, -1.605, -0.524, 0.538, 1.618, 2.717]) {
    block(u, 2.095, 0, 1.042, 0.077, 2.33, lid);
    for (const d of [-0.314, 0, 0.314])
      block(u + d, 2.14, 0, 0.067, 0.044, 2.25, lid);
  }
  const k = flip ? -1 : 1;
  b.tube(p(k * 3.27, 0.568, -0.955), p(k * 3.27, 1.492, -0.955), 0.041, zinc);
  const [a, r] = at(k * 3.273, 0);
  b.sign(
    a,
    P + 1.389,
    r,
    0.794,
    0.437,
    angle + (k * PI) / 2,
    "WM",
    "#c3c6b2",
    "#367049",
  );
  block(k * 3.256, 1.828, -0.831, 0.025, 0.13, 0.215, ochre);
  const loop = [
    at(-3.22, -1.211),
    at(3.22, -1.211),
    at(3.22, 1.211),
    at(-3.22, 1.211),
  ];
  loop.push(loop[0]);
  b.walls.below(P + 2.17).poly(loop);
  b.contact(x, z, 8.697, 3.99, P + 0.056, angle);
}
export function universityLane(b: Build, data: Campus) {
  walk(b);
  pavement(b);
  landing(b);
  alleyWalls(b.walls);
  refuse(b, 425.612, 37.922, 0.034, true);
  refuse(b, 461.14, 36.412, 0.067, false);
  data.trees.push(
    [392.201, 35.681, 1, 0.354, 0.278],
    [399.48, 35.479, 0, 0.324, -0.41],
    [405.126, 35.212, 1, 0.27, 0.153],
    [410.336, 34.88, 0, 0.24, -0.254],
    [423.462, 35.193, 1, 0.366, 0.319],
    [429.106, 34.907, 0, 0.35, 0.163],
    [441.794, 34.287, 1, 0.525, -0.292],
    [465.924, 33.856, 0, 0.38, -0.591],
    [487.805, 32.548, 1, 0.213, 0.288],
    [499.38, 32.015, 0, 0.249, 0.768],
    [504.874, 31.893, 1, 0.314, 0.237],
  );
}

function pavement(b: Build) {
  // Split the paint along the incline. The ground rises toward the stair,
  // by different amounts on the two sides of the service garage.
  const ground = (x: number, z: number) => alleyGrade(x, z) ?? E;
  const paint = (a: number[], c: number[], w = 0.092, m = ochre, h = 0.053) => {
    const dx = c[0] - a[0],
      dz = c[1] - a[1],
      d = Math.hypot(dx, dz);
    const nx = (-dz * w) / (2 * d),
      nz = (dx * w) / (2 * d);
    const xy = (t: number, k: number): [number, number] => [
      a[0] + t * dx + k * nx,
      a[1] + t * dz + k * nz,
    ];
    const n = Math.ceil(d / 0.419);
    for (let j = 0; j < n; j++) {
      const p = [
        xy(j / n, 1),
        xy((j + 1) / n, 1),
        xy((j + 1) / n, -1),
        xy(j / n, -1),
      ];
      b.face(
        p.map(([x, z]) => [x, ground(x, z) + h, z]),
        m === ochre ? fadedLine : whiteLine,
        p,
      );
    }
  };
  // Two white ladder crossings by the tank. The east one arrives at the notch.
  for (const [x, z, to, w, n] of [
    [461.221, 18.56, 29.51, 2.332, 11],
    [475.382, 23.653, 28.803, 2.351, 6],
  ]) {
    const at = (t: number, k: number): [number, number] => [
      x + (to - z) * t * 0.024 + k * w * 0.5,
      z + t * (to - z) - 0.024 * k * w * 0.5,
    ];
    for (const k of [-1, 1]) paint(at(0, k), at(1, k), 0.103, 0xeee8db, 0.054);
    for (let j = 0; j < n; j++)
      paint(at(j / (n - 1), -1), at(j / (n - 1), 1), 0.14, 0xeee8db, 0.057);
  }
  const { depth } = plazaStair;
  for (const x of [468.651, 470.946, 473.316, 475.628]) {
    const a = [x, fenceZ(x) + depth + 0.14],
      v = 41.82 - 0.043 * (x - 472);
    paint(a, [x + 0.337, v]);
  }
  paint([468.944, 41.972], [469.979, 43.649], 0.081);
  paint([469.577, 43.067], [472.094, 33.976], 0.083);
  paint([483.21, 32.948], [483.35, 36.648]);
  paint([489.312, 32.81], [489.453, 36.509]);
  paint([483.321, 36.651], [489.454, 36.508]);
  for (const x of [483.63, 484.73, 485.87, 486.99, 488.087]) {
    paint([x, 33.01], [x + 1.021, 36.559], 0.094);
  }
  // Cast iron drain, two rows of slots and a stained concrete apron.
  b.box(476.483, P + 0.033, 38.036, 1.214, 0.024, 0.937, 0x756b60, 0.043);
  b.box(476.483, P + 0.055, 38.036, 0.818, 0.031, 0.705, 0x29282a, 0.043);
  for (let i = -4; i <= 4; i++)
    b.box(
      476.483 + i * 0.088,
      P + 0.078,
      38.036 - 0.0038 * i,
      0.038,
      0.033,
      0.712,
      0x534b42,
      0.043,
    );
  for (const k of [-1, 0, 1])
    b.box(
      476.483 + 0.014 * k,
      P + 0.079,
      38.036 + 0.331 * k,
      0.842,
      0.034,
      0.044,
      0x514940,
      0.043,
    );
  // The service lane is asphalt right up to the return walls. The
  // narrow gravel edge continues between the rail and the parked cars.
  b.floor(
    [
      [417.163, 39.64],
      [469.838, 39.64],
      [469.78, 42.929],
      [419.621, 44.88],
    ],
    P + 0.031,
    t.road,
  );
  b.floor(
    [
      [467.85, 39.64],
      [481.02, 39.64],
      [481.45, 57.186],
      [470.985, 57.3],
      [470.493, 45.049],
      [469.832, 43.026],
    ],
    P + 0.033,
    t.road,
  );
  plazaSlab(
    b,
    [
      [487.887, 32.922],
      [489.838, 32.696],
      [490.716, 39.678],
      [487.34, 39.692],
    ],
    0.036,
    t.road,
  );
  drape(
    b,
    [
      [481.19, 39.64],
      [484.458, 39.64],
      [484.174, 53.378],
      [481.358, 54.016],
    ],
    0.031,
    t.road,
  );
  const grate = (x: number, z: number) => {
    b.box(x, P + 0.056, z, 0.641, 0.033, 0.598, 0x634e43, 0.04);
    for (let i = -3; i <= 3; i++)
      for (const k of [-1, 1])
        b.box(
          x + i * 0.077,
          P + 0.078,
          z + k * 0.134 - i * 0.0031,
          0.041,
          0.021,
          0.225,
          0x282423,
          0.04,
        );
  };
  grate(481.723, 53.59);
}
