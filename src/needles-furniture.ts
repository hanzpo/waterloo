import type { Material } from "three";
import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { detail, sign, rect } from "./health-detail.ts";
import { chairShell, chairSled } from "./student-chair.ts";
import { needlesFrame, needlesLevels, needlesDoors } from "./needles-floor.ts";
import { nhTables, nhChairs } from "./needles-seats.ts";
const { point: p, angle: A } = needlesFrame;
const [lower, one, two, three] = needlesLevels;
const graphite = 0x2c3134,
  zinc = 0x999c9a,
  white = 0xe8e6df,
  oak = 0xc8a87a,
  walnut = 0x65412f;
const PI = Math.PI;

function at(
  x: number,
  z: number,
  a: number,
  offset: number,
  d: number,
): [number, number] {
  return [
    x + offset * Math.cos(a) + d * Math.sin(a),
    z - offset * Math.sin(a) + d * Math.cos(a),
  ];
}
function obstacle(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  w: number,
  d: number,
  h = 0.835,
) {
  const r = d * 0.458,
    v = w / 2 - r;
  b.walls
    .between(y - 0.11, y + h)
    .add(at(x, z, a, -v, 0), at(x, z, a, v, 0), r, false);
}
function boxAt(b: Build, x: number, y: number, z: number, a: number) {
  return (
    u: number,
    h: number,
    d: number,
    w: number,
    H: number,
    D: number,
    m: number,
    material?: Material,
  ) => {
    const [v, k] = at(x, z, a, u, d);
    b.box(v, y + h, k, w, H, D, m, a, 0, 0, material);
  };
}
function table(
  b: Build,
  {
    x,
    z,
    floor,
    angle: a,
    width: w,
    style,
  }: {
    x: number;
    z: number;
    floor: number;
    angle: number;
    width: number;
    style: string;
  },
) {
  const box = boxAt(b, x, floor, z, a);
  const exam = style === "exam",
    chamber = style === "senate";
  const d = exam ? 0.761 : 0.665;
  box(
    0,
    0.741,
    0,
    w,
    0.054,
    d,
    chamber ? walnut : style === "meeting" ? 0xd9cbb3 : oak,
  );
  if (chamber) {
    box(0, 0.376, 0.221, w - 0.052, 0.677, 0.101, 0x795038);
    box(0, 0.15, 0.291, w - 0.108, 0.041, 0.078, oak);
    for (const s of [-1, 1])
      box(s * (w / 2 - 0.113), 0.369, 0, 0.081, 0.694, 0.598, walnut);
  } else {
    for (const s of [-1, 1]) {
      const x = s * (w / 2 - 0.151);
      box(x, 0.384, 0, 0.044, 0.688, 0.085, zinc);
      box(x, 0.049, 0, 0.054, 0.071, d - 0.037, zinc);
    }
    box(0, 0.526, 0.151, w - 0.269, 0.224, 0.051, graphite);
    if (exam) box(-w / 2, 0.959, 0.042, 0.036, 0.781, d - 0.113, 0xd2cec1);
  }
  obstacle(b, x, floor, z, a, w, d);
}
function chair(
  b: Build,
  {
    x,
    z,
    floor,
    angle: a,
    style,
  }: { x: number; z: number; floor: number; angle: number; style: string },
) {
  const senate = style === "senate";
  b.shape(
    chairShell,
    x,
    floor + 0.009,
    z,
    1,
    1,
    1,
    style === "visitor" ? 0x45352d : graphite,
    a,
  );
  b.shape(
    chairSled,
    x,
    floor + 0.009,
    z,
    1,
    1,
    1,
    senate ? graphite : zinc,
    a,
    0,
    0,
    t.zinc,
  );
  b.walls
    .between(floor - 0.113, floor + 0.659)
    .add([x, z], [x, z], 0.193, false);
  if (!senate && style !== "exam") return;
  const box = boxAt(b, x, floor, z, a);
  if (senate) {
    box(0, 0.749, -0.248, 0.449, 0.348, 0.082, 0x2a2726);
    box(0, 0.794, 0.528, 0.237, 0.051, 0.146, graphite);
    const [u, v] = at(x, z, a, 0.036, 0.441);
    b.tube([u, floor + 0.812, v], [u, floor + 0.982, v], 0.018, graphite);
  } else {
    box(0, 0.797, 0.45, 0.43, 0.031, 0.152, graphite);
    box(0, 0.92, 0.826, 0.057, 0.291, 0.064, zinc);
    box(0, 1.12, 0.81, 0.568, 0.343, 0.047, graphite);
    box(0, 1.123, 0.784, 0.541, 0.304, 0.01, 0x1b2a35);
  }
}

function lamp(
  b: Build,
  x: number,
  y: number,
  z: number,
  a = 0,
  w = 1.658,
  d = 0.251,
) {
  b.box(x, y + 0.028, z, w, 0.071, d, 0xcac9c2, a);
  b.box(
    x,
    y - 0.019,
    z,
    w - 0.061,
    0.027,
    d - 0.041,
    0xfffdf4,
    a,
    0,
    0,
    t.sidelight,
  );
}
function fitOut(b: Build, room: number) {
  for (const d of nhTables) if (d.room === room) table(b, d);
  for (const d of nhChairs) if (d.room === room) chair(b, d);
}
function meetingSuite(b: Build) {
  const place = (u: number, v: number) => {
    const [x, z] = p(u, v);
    return boxAt(b, x, three, z, A);
  };
  const light = (u: number, v: number, a = 0, w = 1.618) => {
    const [x, z] = p(u, v);
    lamp(b, x, three + 3.381, z, A + a, w);
  };
  for (const room of [3407, 3308, 3318]) fitOut(b, room);
  for (const q of [
    rect(1.455, 10.767, 2.669, 15.086),
    rect(1.455, 10.767, 15.411, 20.169),
    rect(-22.748, -3.445, -0.921, 19.834),
  ]) {
    b.floor(
      q.map((k) => p(...k)),
      three + 0.008,
      t.broadloom,
    );
  }
  // Bench backs, portraits, and the dark ribbon of the suspended ceiling.
  for (const v of [1.828, 5.494, 8.018, 10.853, 13.379, 16.973]) {
    const box = place(-12.171, v);
    const centre = v > 4 && v < 14;
    if (centre) box(0, 3.555, 0, 20.18, 0.181, 2.504, 0x684533);
    for (let i = 0; i < 6; i++)
      light(-20.205 + 3.232 * i, v, 0, centre ? 2.154 : 1.449);
  }
  const panel = place(-12.079, 19.665);
  panel(0, 1.788, 0, 17.314, 3.564, 0.198, 0x80583a);
  for (let j = 0; j < 7; j++) {
    const u = (j - 3) * 2.282;
    panel(u, 1.938, -0.125, 0.827, 1.071, 0.069, 0xd0ac6c);
    panel(u, 1.938, -0.162, 0.752, 0.991, 0.026, 0x483229);
    panel(u, 1.899, -0.187, 0.471, 0.557, 0.034, j % 2 ? 0x868177 : 0x6c655e);
    panel(u, 2.146, -0.212, 0.212, 0.245, 0.019, 0xb39478);
  }
  const end = place(-1.579, 9.399);
  end(0, 1.861, 0, 0.15, 3.693, 12.93, 0x815035);
  end(-0.124, 1.82, 0, 0.097, 2.044, 3.769, graphite);
  end(-0.18, 1.83, 0, 0.033, 1.929, 3.622, 0xdddcd3);
  for (const [u, v, a] of [
    [6.142, 2.754, 0],
    [10.56, 18.932, -PI / 2],
  ]) {
    const [x, z] = p(u, v),
      screen = boxAt(b, x, three, z, A + a);
    screen(0, 1.763, 0, 3.262, 1.786, 0.042, graphite);
    screen(0, 1.777, 0.031, 3.179, 1.681, 0.038, 0xe5e4dd);
  }
  for (const v of [4.897, 8.912, 12.796, 17.352, 20.236]) {
    for (const u of [3.996, 8.116]) light(u, v);
  }
  for (const v of [6.272, 11.981, 18.812]) {
    const box = place(6.096, v);
    box(0, 3.272, 0, 0.359, 0.159, 0.284, white);
    box(0, 3.487, 0, 0.08, 0.422, 0.08, graphite);
  }
}
function reception(b: Build) {
  const [x, z] = p(-4.997, 23.038);
  const desk = boxAt(b, x, one, z, A - PI / 2);
  desk(0, 0.436, 0, 3.571, 0.865, 0.821, 0xd2cbc2);
  desk(0, 0.918, 0, 3.715, 0.082, 1.05, white);
  for (const u of [-0.821, 0.821]) {
    desk(u, 1.107, 0.113, 0.067, 0.284, 0.091, graphite);
    desk(u, 1.251, 0.102, 0.533, 0.311, 0.049, graphite);
  }
  obstacle(b, x, one, z, A - PI / 2, 3.65, 0.941);
  for (const room of [1441, 1403]) fitOut(b, room);
  for (const v of [6.788, 10.934, 16.286])
    for (const u of [-7.865, -3.544]) {
      const [a, c] = p(u, v);
      lamp(b, a, one + 3.337, c, A);
    }
}
function counters(b: Build) {
  const a = -Math.atan2(14.038, 14.126);
  for (let i = 0; i < 6; i++) {
    const [x, z] = at(-34.804, 133.307, a, 1.836 + i * 2.913, 0.457);
    const box = boxAt(b, x, one, z, a);
    box(0, 0.416, 0, 2.007, 0.81, 0.718, 0xd3bc96);
    box(0, 0.849, 0, 2.091, 0.063, 0.823, 0xf1efe9);
    box(0.251, 1.038, 0.105, 0.057, 0.304, 0.052, zinc);
    box(0.251, 1.167, 0.121, 0.469, 0.312, 0.046, graphite);
    box(-0.468, 0.942, 0.164, 0.236, 0.121, 0.182, graphite);
    box(0, 2.811, -0.349, 2.424, 0.451, 0.189, graphite);
    box(0, 2.562, -0.349, 2.423, 0.046, 0.188, 0xffbe00);
    const [u, v] = at(x, z, a, 0, -0.239);
    b.sign(
      u,
      one + 2.806,
      v,
      2.316,
      0.339,
      a,
      [
        "01   The Centre",
        "02   Student Services",
        "03   Student Services",
        "04   WatCard",
        "05   WatCard",
        "06   Student Services",
      ][i],
    );
    obstacle(b, x, one, z, a, 2.035, 0.801);
  }
  for (const z of [137.8, 142.729, 146.978])
    for (const x of [-34.87, -30.412, -26.149]) lamp(b, x, one + 3.371, z);
  for (let i = 0; i < 4; i++) {
    const x = -34.032 + 1.381 * i;
    b.pole(x, one + 0.486, 147.398, 0.047, 0.975, zinc);
    b.pole(x, one + 0.023, 147.398, 0.286, 0.043, graphite);
    if (i)
      b.box(x - 0.691, one + 0.847, 147.398, 1.363, 0.117, 0.029, graphite);
  }
  b.walls
    .between(one - 0.132, one + 0.906)
    .add([-34.023, 147.398], [-29.885, 147.398], 0.132, false);
}
function registrar(b: Build) {
  for (const z of [127.423, 132.368, 137.312])
    for (const x of [-42.117, -37.345, -32.51]) {
      if (x > -33 && z < 132) continue;
      const box = boxAt(b, x, two, z, 0);
      box(0, 0.769, 0, 3.468, 1.516, 0.134, 0xa89e93);
      for (const side of [-1, 1]) {
        box(side * 1.681, 0.739, 0.039, 0.11, 1.46, 2.458, 0xbfb7ab);
        box(0, 0.723, side * 0.456, 3.233, 0.061, 0.766, 0xdfcfb5);
        box(0.433 * side, 0.959, side * 0.313, 0.596, 0.348, 0.051, graphite);
        box(-1.308, 0.369, side * 0.442, 0.599, 0.691, 0.623, 0xb69c7a);
      }
      lamp(b, x, two + 3.037, z);
      obstacle(b, x, two, z, 0, 3.384, 2.211, 1.393);
    }
  b.box(-36.178, two + 3.131, 142.315, 5.419, 1.117, 0.189, 0x1c466e);
  b.box(-31.199, two + 1.843, 144.26, 0.18, 3.659, 3.604, 0x557688);
  b.box(-42.653, two + 1.821, 146.203, 2.119, 3.63, 0.199, 0x5f3f6f);
}
function publicAreas(b: Build) {
  const labels: Record<string, string> = {
    1401: "1401  ·  AccessAbility Services",
    1441: "1441   Exam Centre",
    1403: "1403   Exam Centre",
    2447: "2447",
    "3407 north": "3407  Board and Senate Chambers",
    "3407 south": "3407  Board and Senate Chambers",
    3308: "3308",
    3318: "3318",
    1801: "Ira G. Needles Hall  ·  NH",
    1831: "Needles Hall North",
    2100: "Ira G. Needles Hall  ·  NH",
    1809: "Needles Hall",
    2101: "2101",
    3088: "Roof patio",
    "3841 · Science Teaching Complex": "Needles Hall  ·  03",
  };
  for (const d of needlesDoors) {
    const label = labels[d.name];
    if (!label) continue;
    const [x, z] = at(d.x, d.z, d.angle, 0, d.internal ? 0.123 : 0.177);
    sign(
      b,
      x,
      d.y + 2.685,
      z,
      d.angle,
      label,
      Math.min(2.422, Math.max(0.781, label.length * 0.078)),
    );
  }
  for (const y of [one, two, three]) {
    for (const z of [109.72, 113.147, 116.993, 121.867])
      lamp(b, -33.094, y + 3.311, z, -PI / 2);
    for (const x of [
      -36.332, -32.139, -27.954, -23.546, -19.956, -15.98, -11.963, -8.49,
    ])
      lamp(b, x, y + 3.315, 158.719);
    for (const [u, v] of [
      [0, 2.876],
      [0, 7.332],
      [0, 11.687],
      [0, 16.68],
      [-1.038, 21.748],
      [-2.179, 25.725],
      [-4.324, 28.971],
      [-9.155, 29.008],
      [-13.378, 29.033],
    ]) {
      const [x, z] = p(u, v);
      lamp(b, x, y + 3.331, z, A + PI / 2);
    }
  }
  for (const z of [126.964, 134.174, 141.479])
    for (const x of [-40.324, -33.26, -25.956])
      if (x <= z - 155.17) lamp(b, x, lower + 3.108, z);
  for (const z of [153.238, 158.363, 164.047])
    for (const x of [-45.277, -49.446, -16.473, -11.338])
      if (z >= 158 || x < -44) lamp(b, x, one + 3.367, z);
}
export function needlesFurniture(b: Build) {
  detail(b, "NH · Public halls", -26.525, 6.291, 122.202, 76, publicAreas);
  detail(b, "NH · Service counters", -30, one + 1.216, 140.741, 31, counters);
  detail(b, "NH · Registrar", -37, two + 1.313, 133.029, 34, registrar);
  detail(
    b,
    "NH · Meeting suite",
    -23.327,
    three + 1.111,
    83.047,
    45,
    meetingSuite,
  );
  detail(b, "NH · Exam Centre", -27.473, one + 1.113, 92.565, 32, reception);
  detail(b, "NH · 2447", -27.381, two + 1.181, 94.613, 30, (g) =>
    fitOut(g, 2447),
  );
}
