import type { Point } from "./types.ts";
import type { Flight } from "./levels.ts";
import { rect } from "./plan.ts";
import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import {
  plate,
  partitions,
  office,
  liftDoor,
  stepGuard,
  detail,
  sign,
  ramp,
} from "./health-detail.ts";
import { staircase } from "./staircase.ts";
import { stairEdges } from "./levels.ts";
import {
  m3Levels,
  G,
  H,
  m3Doors,
  m3Plan,
  roof,
  well,
  E,
  W,
  S,
  N,
} from "./math-three-plan.ts";
import { approaches, bridges, m3Turns, grand } from "./math-three-floor.ts";
import { m3Teaching } from "./math-three-rooms.ts";

const white = 0xe5e5df,
  slate = 0x505e65,
  warm = 0xece2d5;
const loop = (
  q: number[][],
  fn: (a: number[], b: number[], i: number) => void,
) => q.forEach((a, i) => fn(a, q[(i + 1) % q.length], i));
function story(b: Build, q: number[][], y: number, holes: number[][][] = []) {
  b.floor(q, y, t.terrazzo, holes);
  b.floor(q, y - 0.257, t.painted, holes, true);
  for (const p of holes)
    loop(p, (a: number[], c: number[]) =>
      b.line(a, c, y - 0.1285, 0.02, 0.257, white),
    );
}
function stairs(b: Build) {
  // The dual entrance meets the MC walk. The side access from the west
  // follows the grass verge and the north edge of the field.
  b.floor(
    [
      [87.378, -195.265],
      [94.716, -195.265],
      [94.716, -189.862],
      [87.378, -189.862],
    ],
    0.042,
    t.path,
  );
  for (const z of [-235.426, -204.531])
    b.floor(
      [
        [78.138, z - 1.058],
        [79.777, z - 1.058],
        [79.777, z + 1.058],
        [78.138, z + 1.058],
      ],
      0.047,
      t.path,
    );
  for (const x of [93.405, 95.523])
    for (const z of [-216.8, -207.056]) {
      b.box(x, (G + H) / 2, z, 0.096, H - G, 0.105, 0x737b7d);
      b.walls.between(G, H).add([x, z], [x, z], 0.061);
    }

  for (const shaft of m3Turns) {
    const { q, pad, runs } = shaft;
    const p = partitions(b, [], G, roof - 0.271);
    for (let k of [0, 2]) p.line(q[k], q[k + 1], white, 0.089);
    p.line(q[1], q[2], null, 0.099);
    for (const run of runs) {
      plate(b, pad, run.m, [], 0.164);
      for (const f of run.flights) {
        staircase(b, f);
        stairEdges(b.walls, f, false);
      }
    }
  }
  for (const f of grand) {
    staircase(b, f);
    stairEdges(b.walls, f);
  }
  for (let i = 1; i < 4; i++) {
    const y = m3Levels[i],
      v = well[i]!,
      pads = bridges[i];
    function guard(p: number[], q: number[]) {
      stepGuard(b, p, q, y, y, true);
      b.walls.between(y - 0.308, y + 1.022).add(p, q, 0.044);
    }
    for (const a of pads) {
      plate(b, a, y, [], 0.185, t.painted);
      guard(a[0], a[3]);
      guard(a[1], a[2]);
    }
    loop(v, (p, q) => {
      const edge = p[1];
      const a = pads.find((d) => d[0][1] === edge || d[2][1] === edge);
      if (a && q[1] === edge) {
        guard([Math.min(p[0], q[0]), edge], [a[0][0], edge]);
        guard([a[1][0], edge], [Math.max(p[0], q[0]), edge]);
      } else guard(p, q);
    });
  }
  for (const [pad, f] of approaches) {
    if (pad) plate(b, pad as number[][], G, [], G + 0.048, t.painted);
    if ((f! as Flight).steps === 1) ramp(b, f as Flight);
    else staircase(b, f as Flight);
    stairEdges(
      b.walls,
      f as {
        at: (u: number, v: number) => Point;
        width: number;
        steps: number;
        run: number;
        surface: (u: number) => number;
      },
      false,
    );
  }
  for (const x of [87.471, 96.489]) {
    const a = [x, -198.388],
      q = [x, -196.66];
    stepGuard(b, a, q, G);
    b.walls.between(-0.2, G + 1.12).add(a, q, 0.054);
  }
}
function atrium(b: Build) {
  for (const x of [87.448, 96.61])
    for (const z of [-220.011, -211.462, -204.199]) {
      b.box(x, (G + roof) / 2, z, 0.307, roof - G, 0.307, white);
      b.walls.between(G, roof).add([x, z], [x, z], 0.183);
    }
  b.box(93.06, G + 3.281, -201.306, 2.872, 0.854, 0.157, slate);
  b.sign(
    93.06,
    G + 3.285,
    -201.392,
    2.759,
    0.706,
    N,
    "BRUCE WHITE ATRIUM",
    "#eff5f5",
    "#293e43",
  );
  sign(b, 92.069, G + 2.699, -198.263, 0, "MATHEMATICS 3", 2.861, slate);
  // Dark timber benches in the western bays have occasional coloured backs.
  const lounge = (
    x: number,
    z: number,
    a: number,
    n: number,
    colors: [
      number | null,
      number | null,
      number | null,
      (number | null)?,
      number?,
      null?,
    ],
  ) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) * 0.5) * 0.852;
      const X = x + c * u,
        Z = z - s * u;
      b.box(X, G + 0.359, Z, 0.844, 0.183, 0.702, 0x303437, a);
      if (colors[i])
        b.box(
          X - 0.28 * s,
          G + 0.638,
          Z - 0.28 * c,
          0.83,
          0.393,
          0.129,
          colors[i]!,
          a,
        );
      if (i % 2 == 0 || i === n - 1)
        b.box(X, G + 0.139, Z, 0.064, 0.27, 0.605, 0xaeb6b4, a);
    }
    const r = (n - 1) * 0.426;
    b.walls
      .between(G - 0.25, G + 0.718)
      .add([x - r * c, z + r * s], [x + r * c, z - r * s], 0.382, false);
  };
  const green = 0x9fba4d,
    blue = 0x42aec8;
  lounge(89.794, -214.808, S, 4, [blue, blue, null, green]);
  lounge(88.447, -216.688, E, 3, [green, green, null]);
  lounge(83.638, -231.633, E, 5, [null, green, null, null, white]);
  lounge(83.616, -208.295, E, 4, [green, null, white, green]);
  lounge(80.847, -217.514, E, 6, [null, blue, null, green, green, null]);
  for (let z of [-219.645, -217.361, -214.928]) {
    b.box(83.144, G + 0.733, z, 1.18, 0.072, 1.644, white);
    b.box(83.144, G + 0.356, z, 0.229, 0.712, 0.612, slate);
    b.walls
      .between(G - 0.1, G + 0.821)
      .add([83.144, z - 0.291], [83.144, z + 0.291], 0.559, false);
  }
  for (const [x, z] of [
    [87.882, -215.152],
    [85.113, -221.771],
  ]) {
    b.pole(x, G + 0.325, z, 0.386, 0.649, slate);
    b.pole(x, G + 1.574, z, 0.065, 2.096, 0x665849);
    for (let i = 0; i < 12; i++) {
      const a = i * 2.39996,
        h = G + 2.213 + 0.063 * i;
      const u = x + 0.451 * Math.cos(a),
        v = z + 0.462 * Math.sin(a);
      b.tube([x, h - 0.517, z], [u, h, v], 0.022, 0x605649);
      for (let k = 0; k < 4; k++) {
        const f = a + 0.914 * k;
        b.box(
          u + 0.198 * Math.cos(f),
          h + 0.1 * k,
          v + 0.194 * Math.sin(f),
          0.377,
          0.028,
          0.189,
          [0x536d48, 0x395338, 0x729157][(k + i) % 3],
          -f,
          0.137,
          0.468 - 0.128 * k,
        );
      }
    }
    b.walls.between(G - 0.2, G + 2.996).add([x, z], [x, z], 0.392);
  }
}
function core(
  b: Build,
  p: ReturnType<typeof partitions>,
  i: number,
  y: number,
) {
  p.z(-236.914, 87.273, 96.542);
  p.x(96.542, -236.914, -229.806);
  p.x(i === 3 ? 87.421 : 88.358, -236.914, -229.806);
  p.z(-229.806, 87.421, 96.542);
  p.x(87.421, -229.806, -224.214);
  p.z(-224.214, 87.421, 96.542);
  p.x(96.542, -229.806, -224.214);
  for (let x of [88.972, 91.782]) liftDoor(b, x, y, -224.131, S);
  for (const [j, z] of [-234.226, -231.716].entries())
    office(b, 96.624, y, z, E, i + 1 + "90" + (3 - j));
  sign(b, 94.786, y + 1.871, -224.111, S, "M3   " + (i + 1), 0.847, slate);
}
function lobby(b: Build, p: ReturnType<typeof partitions>) {
  p.z(-201.276, 87.451, 96.515, "glass");
  for (const x of [87.451, 96.515]) p.x(x, -201.276, -198.388, "glass");
  p.z(-239.323, 84.726, 87.218, "glass");
  for (const x of [84.726, 87.218]) p.x(x, -241.597, -239.323, "glass");
  p.z(-238.926, 87.218, 96.943, "glass");
  p.x(87.218, -241.597, -238.926);
  p.x(96.943, -241.597, -238.926);
  p.z(-200.984, 99.238, 117.835);
  for (const x of [99.238, 102.607, 106.131, 109.485, 112.503, 117.835])
    p.x(x, -200.984, -198.388);
  office(b, 115.861, G, -201.064, N, "1907");
  p.z(-237.021, 99.238, 119.812);
  p.z(-202.99, 99.238, 119.812);
  p.x(99.631, -236.976, -228.667, slate);
  p.x(99.631, -211.182, -203.148, slate);
  p.x(101.462, -237.039, -203.11, warm, 0.212);
  p.z(-228.667, 99.631, 101.456);
  p.z(-211.182, 99.631, 101.456);
  // Two fixed boards with an AV panel on the wall between the wing aisles.
  sign(b, 101.323, G + 2.837, -220.065, W, "M3  1006", 1.692, slate);
  for (const z of [-226.227, -214.877]) {
    b.box(101.331, G + 1.749, z, 0.104, 1.162, 1.95, 0x24343a);
    b.sign(
      101.27,
      G + 1.748,
      z,
      1.832,
      1.034,
      W,
      "MATHEMATICS 3",
      "#e5edef",
      "#333c4d",
    );
  }
}
function perimeter(
  b: Build,
  p: ReturnType<typeof partitions>,
  i: number,
  y: number,
) {
  // Room numbers follow the breaks in the perimeter offices rather than a
  // continuous sequence round the building.
  const north =
    i === 1
      ? [
          [2016, 2017, 2018],
          [2138, 2137, 2136, 2135, 2132, 2131],
        ]
      : i === 2
        ? [
            [3015, 3018, 3021],
            [3144, 3143, 3141, 3139, 3138, 3137],
          ]
        : [
            [4015, 4019, 4021],
            [4201, 4202, 4203, 4204, 4207, 4208],
          ];
  const south =
    i === 1
      ? [
          [2003, 2002, 2001],
          [2104, 2106, 2107, 2108, 2109, 2110],
        ]
      : i === 2
        ? [[3001], [3104, 3107, 3109, 3112, 3114, 3117]]
        : [[4001], [4111, 4112, 4114, 4115, 4116, 4117]];
  for (const [ids, z, a] of [
    [north, -238.926, S],
    [south, -201.224, N],
  ] as [number[][], number, number][])
    for (let j = 0; j < 2; j++) {
      const r = j ? 117.835 : 96.943,
        l = j ? 99.238 : 87.218;
      const rooms = (ids as number[][])[j],
        d = (r - l) / rooms.length;
      p.z(z, l, r, rooms.length === 1 ? "glass" : white);
      for (let k = 0; k <= rooms.length; k++) {
        const X = l + d * k;
        const outside = !k || k === rooms.length;
        p.x(
          X,
          Math.min(
            z as number,
            (z as number) - (outside ? 2.665 : 3.96) * Math.cos(a as number),
          ),
          Math.max(
            z as number,
            (z as number) - (outside ? 2.665 : 3.96) * Math.cos(a as number),
          ),
          white,
          0.108,
        );
        if (k < rooms.length && rooms.length > 1)
          office(
            b,
            X + (k % 2 ? 0.82 : d - 0.843),
            y,
            (z as number) + 0.087 * Math.cos(a as number),
            a,
            rooms[k],
          );
      }
    }
  const east = [
    null,
    [2129, 2128, 2126, 2124, 2122, 2121, 2118, 2116, 2114, 2113, 2111],
    [3136, 3134, 3132, 3131, 3129, 3125, 3126, 3124, 3123, 3122, 3119],
    [4212, 4213, 4215, 4217, 4218, 4223, 4225, 4228, 4231, 4234, 4236],
  ];
  const west = [
    null,
    [2014, 2012, 2011, 2009, 2008, 2007, 2006, 2004],
    [3017, 3016, 3014, 3013, 3012, 3011, 3008, 3007, 3006, 3004],
    [4017, 4016, 4014, 4013, 4012, 4011, 4009, 4008, 4007, 4006, 4004],
  ];
  for (const [rooms, X, a, breaks] of [
    [east[i], 119.644, W, null],
    [
      west[i],
      85.413,
      E,
      i === 1
        ? [
            -236.914, -233.128, -227.321, -224.212, -221.116, -212.014,
            -209.051, -205.989, -203.098,
          ]
        : null,
    ],
  ] as [number[], number, number, number[] | null][]) {
    const open = (rooms! as number[]).indexOf(2008);
    for (let k = 0; k <= (rooms! as number[]).length; k++) {
      const Z = breaks
        ? (breaks as number[])[k]
        : -236.914 + (k * 33.816) / (rooms! as number[]).length;
      const side =
        a === W ? 123.399 : Z >= -221.33 && Z <= -211.82 ? 80.299 : 81.463;
      p.z(
        Z,
        Math.min(X as number, side),
        Math.max(X as number, side),
        white,
        0.118,
      );
      if (k === (rooms! as number[]).length || k === open) continue;
      const r = (rooms! as number[])[k],
        end = breaks
          ? (breaks as number[])[k + 1]
          : -236.914 + ((k + 1) * 33.816) / (rooms! as number[]).length;
      p.x(X!, Z, end);
      office(
        b,
        (X! as number) + 0.084 * Math.sin(a as number),
        y,
        k % 2 ? Z + 0.813 : end - 0.83,
        a!,
        r,
      );
    }
  }
}

function upper(
  b: Build,
  p: ReturnType<typeof partitions>,
  i: number,
  y: number,
) {
  perimeter(b, p, i, y);
  const west = 99.441,
    east = 117.573,
    mid = 108.459,
    n = -236.914,
    s = -203.104;
  p.z(n, west, east);
  p.z(s, west, east);
  for (const x of [west, east]) p.x(x, n, s);
  if (i === 1) {
    p.x(mid, n, -211.421);
    p.z(-227.921, west, east);
    p.z(-218.862, west, east);
    p.z(-211.421, west, 114.02, "glass");
    p.x(114.02, -214.966, s);
    p.z(-214.966, 114.02, east);
    p.z(-211.908, 114.02, east);
    p.z(-209.246, 114.02, east);
    p.z(-206.336, 105.044, 114.02, "glass");
    p.x(105.044, -206.336, s);
    p.x(109.765, -206.336, s);
  } else if (i === 2) {
    p.x(mid, n, -206.956);
    p.z(-228.093, west, mid);
    p.z(-225.911, west, east);
    p.z(-216.91, west, mid);
    p.z(-211.94, mid, east);
    p.z(-206.956, west, east);
    for (let k = 0; k < 6; k++) {
      const x = west + ((east - west) * k) / 6;
      if (k) p.x(x, -206.956, s);
      office(
        b,
        x + 1.17,
        y,
        s + 0.081,
        S,
        [3106, 3105, 3111, 3113, 3116, 3115][k],
      );
    }
    // The third-floor link has a temporary barrier at the M4 site.
    p.z(-196.938, 96.962, 99.217, slate);
    for (const x of [97.531, 98.624])
      office(b, x, y, -197.013, N, null, 1.081, 0x6f7d80);
    sign(b, 98.083, y + 1.498, -197.292, N, "BRIDGE CLOSED", 1.684, 0x9d553b);
    sign(b, 98.083, y + 2.642, -197.044, N, "MC   /   DC", 1.752);
  } else {
    const a = 107.491,
      c = 109.438;
    p.x(a, n, s);
    p.x(c, n, s);
    p.z(-230.704, west, a);
    p.z(-233.488, c, east);
    p.z(-215.355, west, a);
    p.z(-209.131, west, a);
    // Graduate offices and the short cross-corridors on 04.
    const sides: [number, number, number, number[], number[]][] = [
      [
        west,
        a,
        -230.704,
        [4101, 4102, 4103, 4104, 4105],
        [4136, 4135, 4129, 4127, 4126],
      ],
      [west, a, -209.131, [4108, 4109], [4113, 4118]],
      [
        c,
        east,
        -233.488,
        [4137, 4134, 4132, 4131, 4125, 4124, 4123, 4122, 4121, 4119],
        [4214, 4216, 4219, 4221, 4224, 4226, 4227, 4229, 4232, 4235],
      ],
    ];
    for (const [l, r, z, A, B] of sides) {
      let end = z === -230.704 ? -215.355 : s,
        m = (l + r) / 2;
      p.x(m, z, end);
      for (let j = 0; j < A.length; j++) {
        const Z = z + ((end - z) * j) / A.length;
        if (j) p.z(Z, l, r);
        office(b, l - 0.081, y, Z + 1.634, W, A[j]);
        office(b, r + 0.081, y, Z + 1.29, E, B[j]);
      }
    }
  }
}
export function mathematicsThree(b: Build) {
  for (const [i, y] of m3Levels.entries()) {
    const top = (m3Levels[i + 1] ?? roof) - 0.255,
      p = partitions(b, m3Doors, y, top);
    const footprint = m3Plan[i];
    if (!i) {
      // The auditorium slopes into the east plinth. Remove its footprint
      // from the level floor instead of overlaying the inclined deck.
      const q = footprint.flatMap((a) =>
        a[0] !== 126.64 ? [a] : [[101.462, a[1]]],
      );
      story(b, q, y);
    } else {
      story(b, footprint, y, [well[i]!, ...m3Turns.map((q) => q.q)]);
    }
    loop(footprint, (a: number[], c: number[]) => p.line(a, c, null, 0.276));
    core(b, p, i, y);
    if (!i) lobby(b, p);
    else upper(b, p, i, y);
    detail(
      b,
      "M3 · Gallery lights " + (i + 1),
      101,
      y,
      -219.983,
      44,
      (g) => {
        for (const x of [86.533, 98.036, 118.625]) {
          for (let k = 0; k < 9; k++) {
            let z = -234.902 + 3.755 * k;
            if (x === 118.625 && !i) continue;
            if (!i && x === 86.533 && z > -224.7) continue;
            g.box(x, top - 0.043, z, 0.267, 0.078, 1.436, 0xfff7df);
          }
        }
        for (let z of [-237.922, -202.181])
          for (let j = 0; j < 9; j++)
            g.box(
              86.401 + 4.037 * j,
              top - 0.044,
              z,
              1.46,
              0.077,
              0.286,
              0xfff5e1,
            );
      },
      y - 0.023,
      top + 0.17,
    );
  }
  plate(
    b,
    m3Plan[3],
    roof,
    [rect(83.829, 96.134, -220.861, -203.85)],
    0.258,
    t.painted,
  );
  stairs(b);
  atrium(b);
  m3Teaching(b);
  for (const d of m3Doors) {
    if (!d.internal || d.kind === "glass" || d.name.startsWith("1006"))
      continue;
    sign(
      b,
      d.x + Math.sin(d.angle) * 0.086,
      d.y + 2.717,
      d.z + Math.cos(d.angle) * 0.086,
      d.angle,
      d.name,
      0.666,
      slate,
    );
  }
}
