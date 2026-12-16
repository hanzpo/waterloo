import type { Build } from "./build.ts";
import { DoubleSide } from "three";
import { textures as t, PI } from "./build.ts";
import { eastGrade as grade } from "./east-grade.ts";
import { frame, turn } from "./north-fixtures.ts";
import { signalSet } from "./north-signals.ts";

const iron = 0x797f80;
function footprint(b: Build, x: number, z: number, r: number, h: number) {
  const y = grade(x, z);
  b.walls.between(y! - 0.15, y! + h).add([x, z], [x, z], r, false);
}
function shaft(
  b: Build,
  x: number,
  z: number,
  h: number,
  wood = false,
): [number, number] {
  const y = grade(x, z);
  turn(
    b,
    wood ? t.pebbled : t.zinc,
    x,
    y!,
    z,
    wood
      ? [
          [-0.13, 0.169],
          [h, 0.104],
        ]
      : [
          [-0.08, 0.137],
          [0.21, 0.13],
          [h, 0.081],
        ],
  );
  if (!wood) b.box(x, y! + 0.058, z, 0.376, 0.145, 0.376, 0x8a8b80);
  footprint(b, x, z, wood ? 0.169 : 0.14, h);
  return [x, z];
}
function lamp(b: Build, x: number, z: number, reach: number, h: number) {
  const y = grade(x, z)! + h;
  const tip = [x + 0.099, y + 1.14, z + reach];
  const bend = [x + 0.073, y + 1.15, z + reach * 0.76];
  b.tube([x, y, z], bend, 0.063, iron);
  b.tube(bend, tip, 0.059, iron);
  b.box(tip[0], tip[1] - 0.044, tip[2], 0.258, 0.137, 0.516, iron);
  b.box(tip[0], tip[1] - 0.119, tip[2], 0.219, 0.025, 0.421, 0xe0decc);
}

function phillipSignals(b: Build) {
  const { motor, pedestrian } = signalSet(b, "Phillip", "columbiaPhillip");
  // Seven independently placed masts. Long cantilevers serve turning
  // lanes. At the Shell corner the power poles carry two extra heads.
  const sw = shaft(b, 577.41, -433.69, 9.92);
  const west = shaft(b, 583.26, -426.17, 12.49, true);
  const south = shaft(b, 599.75, -424.31, 7.86);
  const se = shaft(b, 607.49, -435.15, 7.33);
  const ne = shaft(b, 610.76, -459.49, 12.87, true);
  const east = shaft(b, 601.68, -468.85, 13.12, true);
  const nw = shaft(b, 578.08, -461.44, 7.45);
  motor(0, se, [607.64, -448.82, 9.19], true);
  motor(0, ne, [609.82, -456.38, 9.24]);
  motor(1, sw, [577.28, -447.78, 9.04], true);
  motor(1, nw, [577.66, -458.17, 9.12]);
  motor(2, nw, [583.09, -462.16, 9.08], true);
  motor(2, east, [593.67, -468.48, 9.06]);
  motor(3, west, [586.49, -426.47, 8.96]);
  motor(3, south, [597.78, -424.82, 8.99]);
  for (const [dir, at, x, z] of [
    [0, se, 607.33, -435.93],
    [0, ne, 610.61, -458.74],
    [1, sw, 577.5, -434.41],
    [1, nw, 577.94, -460.67],
    [2, nw, 578.85, -461.62],
    [2, ne, 609.99, -459.64],
    [3, sw, 578.17, -433.58],
    [3, se, 606.74, -435.01],
  ] as [number, number[], number, number][])
    pedestrian(dir, at, [x, z], grade(...(at as [number, number]))! + 3.06);
  const [u, v] = sw,
    h = grade(u, v);
  b.tube([u, h! + 9.84, v], [u + 0.19, h! + 9.99, v], 0.059, iron);
  b.tube([u + 0.19, h! + 9.99, v], [u + 0.34, h! + 9.86, v], 0.059, iron);
  b.pole(u + 0.345, h! + 9.79, v, 0.132, 0.15, 0x4f5251);
  for (const [x, z] of [sw, se, nw, ne]) {
    const f = frame(x, z, Math.atan2(592 - x, -448 - z));
    const [a, c] = f(0, 0.169),
      angle = Math.atan2(a - x, c - z);
    b.box(a, grade(x, z)! + 1.075, c, 0.126, 0.237, 0.088, 0xcf972f, angle);
    b.pole(
      a + 0.054 * Math.sin(angle),
      grade(x, z)! + 1.075,
      c + 0.054 * Math.cos(angle),
      0.07,
      0.028,
      0x444543,
      angle,
      PI / 2,
    );
  }
  return { ne, east, west };
}

// Narrow dark ribbons keep the overhead span legible at eye level. A
// shallow sag between the secured ends preserves the pole sightline.
export function utilitySpan(b: Build, elevation = grade) {
  const cable = t.painted.clone();
  cable.color.set(0x27282a);
  cable.side = DoubleSide;
  function span(
    a: number[],
    c: number[],
    h: number,
    offset: number,
    thickness: number,
  ) {
    const dir = Math.atan2(c[1] - a[1], c[0] - a[0]);
    const sag = Math.min(0.68, Math.hypot(c[0] - a[0], c[1] - a[1]) * 0.012);
    let last!: number[][];
    for (const k of [0, 0.5, 1]) {
      const x = a[0] + k * (c[0] - a[0]) - Math.sin(dir) * offset;
      const z = a[1] + k * (c[1] - a[1]) + Math.cos(dir) * offset;
      const y =
        h +
        elevation(...(a as [number, number]))! * (1 - k) +
        elevation(...(c as [number, number]))! * k -
        sag * 4 * k * (1 - k);
      const pair = [
        [x, y, z],
        [
          x - thickness * Math.sin(dir),
          y + thickness,
          z + thickness * Math.cos(dir),
        ],
      ];
      if (last)
        b.face([...last, pair[1], pair[0]], cable, [
          [0, 0],
          [0, 1],
          [1, 1],
          [1, 0],
        ]);
      last = pair;
    }
  }
  return span;
}

function utilities(
  b: Build,
  {
    ne,
    east,
    west,
  }: { ne: [number, number]; east: [number, number]; west: [number, number] },
) {
  const span = utilitySpan(b);
  const pole = (x: number, z: number) => shaft(b, x, z, 12.74, true);
  const north = [
    pole(521.95, -460.31),
    pole(564.62, -458.78),
    ne,
    pole(641.31, -458.02),
    pole(673.27, -457.15),
    pole(712.06, -456.35),
    pole(744.86, -455.69),
    pole(786.53, -455.08),
    pole(822.49, -454.67),
  ];
  const south = [
    west,
    pole(609.92, -434.96),
    pole(647.74, -434.27),
    pole(676.57, -434.55),
    pole(712.22, -435.18),
    pole(745.25, -435.17),
    pole(785.61, -434.72),
    pole(825.74, -434.41),
  ];
  for (const [x, z] of north) {
    const y = grade(x, z);
    b.box(x, y! + 12.16, z, 0.128, 0.113, 2.17, 0x80705c);
    for (const v of [-0.91, 0, 0.91])
      b.pole(x, y! + 12.32, z + v, 0.105, 0.207, 0x696960);
  }
  for (let i = 1; i < north.length; i++) {
    for (const v of [-0.91, 0, 0.91])
      span(north[i - 1], north[i], 12.41, v, 0.014);
    span(north[i - 1], north[i], 8.14, 0, 0.031);
    span(north[i - 1], north[i], 7.74, 0, 0.019);
  }
  for (let i = 1; i < south.length; i++)
    span(south[i - 1], south[i], 8.33, 0, 0.023);
  span(east, ne, 12.24, 0, 0.017);
  span(east, ne, 7.74, 0, 0.026);
  span(ne, south[1], 8.04, 0, 0.021);
  span(north[7], south[6], 7.83, 0, 0.027);
  for (const i of [0, 1, 3, 5, 7]) lamp(b, ...north[i], 3.74, 8.76);
  for (const i of [1, 2, 3, 4, 5, 6]) lamp(b, ...south[i], -3.89, 8.41);
  for (const [x, z] of [north[0], north[3], north[7], south[1]]) {
    const y = grade(x, z);
    b.pole(x + 0.363, y! + 9.08, z, 0.57, 0.894, 0x989b92);
    b.pole(x + 0.363, y! + 9.556, z, 0.63, 0.06, 0x626662);
  }
  // The short mast at the mouth of Lester carries its own arm.
  shaft(b, 805.03, -433.81, 8.81, true);
  lamp(b, 805.03, -433.81, -3.51, 7.27);
}

function hydrant(b: Build, x: number, z: number) {
  const y = grade(x, z);
  b.pole(x, y! + 0.379, z, 0.221, 0.778, 0xd7a01e);
  b.pole(x, y! + 0.719, z, 0.286, 0.081, 0xe9b525);
  b.pole(x, y! + 0.809, z, 0.171, 0.129, 0x24476b);
  b.pole(x, y! + 0.55, z, 0.132, 0.373, 0x244769, 0, 0, PI / 2);
  footprint(b, x, z, 0.137, 0.897);
}

export function columbiaFurniture(b: Build) {
  utilities(b, phillipSignals(b));
  westShelter(b);
  markers(b);
  for (const [x, z] of [
    [574.36, -433.06],
    [606.74, -435.39],
    [709.69, -435.43],
    [784.86, -434.79],
  ])
    hydrant(b, x, z);
}

// Long clear shelter between the two trees opposite EC1. The landing
// follows the sidewalk, while the canopy and seat rail stay level.
function westShelter(b: Build) {
  const left = 557.34,
    right = 562.74,
    mid = (left + right) / 2;
  const back = -460.88,
    front = -459.55,
    z = (back + front) / 2;
  const sill = grade(mid, z),
    y = sill! + 2.105;
  const walls = b.walls.between(sill! - 0.26, y + 0.19);
  function panel(a: number[], c: number[]) {
    const side = (v: number[], h: number): [number, number, number] => [
      v[0],
      h,
      v[1],
    ];
    b.face(
      [side(a, sill! + 0.147), side(c, sill! + 0.147), side(c, y), side(a, y)],
      t.insideGlass,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    );
    b.line(a, c, sill! + 1.211, 0.026, 0.035, 0xd0b370);
    b.line(a, c, sill! + 0.143, 0.061, 0.065, iron);
    walls.add(a, c, 0.035);
  }
  const slat = 0xa4a39b;
  for (const x of [left, mid, right]) {
    const base = grade(x, back);
    b.box(x, (y + base!) / 2, back, 0.061, y - base! + 0.119, 0.062, slat);
    b.box(x, y, z, 0.065, 0.095, 1.41, slat);
  }
  for (const x of [left, right]) {
    const base = grade(x, front);
    b.box(x, (y + base!) / 2, front, 0.073, y - base! + 0.12, 0.077, slat);
    panel([x, back], [x, front]);
  }
  panel([left, back], [mid, back]);
  panel([mid, back], [right, back]);
  b.box(mid, y, front, 5.49, 0.154, 0.072, slat);
  b.box(mid, y, back, 5.49, 0.154, 0.072, slat);
  b.box(mid, y + 0.079, z, 5.54, 0.088, 1.471, 0xb9b9af);
  const seat = mid - 0.18;
  for (const x of [seat - 1.46, seat, seat + 1.46]) {
    b.box(x, sill! + 0.268, back + 0.361, 0.064, 0.431, 0.085, iron);
    b.box(x, sill! + 0.682, back + 0.158, 0.053, 0.511, 0.041, iron, 0, -0.159);
  }
  b.box(seat, sill! + 0.487, back + 0.36, 3.43, 0.052, 0.409, 0x767e74);
  b.box(
    seat,
    sill! + 0.806,
    back + 0.133,
    3.43,
    0.255,
    0.046,
    0x777f76,
    0,
    -0.159,
  );
  walls.add(
    [seat - 1.711, back + 0.343],
    [seat + 1.711, back + 0.343],
    0.212,
    false,
  );
  const x = 563.32,
    bin = -459.61,
    h = grade(x, bin);
  turn(
    b,
    t.zinc,
    x,
    h!,
    bin,
    [
      [-0.02, 0.257],
      [0.624, 0.241],
      [0.66, 0.251],
      [0.725, 0.214],
    ],
    10,
  );
  b.pole(x, h! + 0.748, bin, 0.441, 0.111, 0x303437);
  b.pole(x, h! + 0.823, bin, 0.515, 0.046, 0x636964);
  footprint(b, x, bin, 0.258, 0.88);
}

export function transitFlag(
  b: Build,
  x: number,
  z: number,
  heading: number,
  stop: string,
  route: string[] | string,
) {
  const y = grade(x, z);
  const at = frame(x, z, heading),
    [u, v] = at(0, 0.197);
  b.box(u, y! + 2.421, v, 0.331, 0.731, 0.025, 0xc3c7bd, heading);
  const [r, s] = at(0, 0.214);
  b.panel(
    r,
    y! + 2.421,
    s,
    0.314,
    0.707,
    heading,
    (g, w, h) => {
      g.scale(w / 96, h / 216);
      g.fillStyle = "#f4f4ed";
      g.fillRect(0, 0, 96, 216);
      g.fillStyle = "#163c81";
      g.fillRect(0, 0, 96, 51);
      g.fillRect(0, 171, 96, 45);
      g.fillStyle = "#f7fafc";
      g.textAlign = "center";
      g.font = "italic 900 33px Arial";
      g.fillText("GRT", 47, 37, 84);
      g.font = "bold 29px Arial";
      g.fillText(stop, 48, 203, 88);
      g.fillStyle = "#192134";
      g.font = "bold 48px Arial";
      if (Array.isArray(route)) {
        g.font = "bold 30px Arial";
        route.forEach((number, i) => g.fillText(number, 48, 82 + i * 31, 81));
      } else g.fillText(route, 48, 111);
      g.fillStyle = "#237bb0";
      g.fillRect(8, 153, 80, 2);
    },
    72,
  );
}

function markers(b: Build) {
  // The eastbound Lester flag is strapped to the wooden service pole.
  transitFlag(b, 825.74, -434.41, -1.718, "2522", "31");
  transitFlag(b, 822.49, -454.67, 1.262, "2514", "31");
  transitFlag(b, 521.95, -460.31, 1.314, "1093", "9");
  const sx = 574.16,
    sz = -429.35,
    sy = grade(sx, sz),
    a = -0.582;
  const plinth = frame(sx, sz, a);
  b.box(sx, sy! + 1.677, sz, 1.255, 3.441, 0.232, 0x191d20, a);
  for (const [angle, off] of [
    [a, 0.119],
    [a + PI, -0.119],
  ]) {
    const [x, z] = plinth(0, off);
    b.panel(
      x,
      sy! + 1.735,
      z,
      1.21,
      3.18,
      angle,
      (g, w, h) => {
        g.scale(w / 160, h / 420);
        g.fillStyle = "#18191a";
        g.fillRect(0, 0, 160, 420);
        g.fillStyle = "#cbab53";
        for (let j = 0; j < 420; j += 5)
          for (let i = 0; i < 160; i += 5)
            if (j <= 89 - i * 0.23 || j > 301 - i * 0.21)
              g.fillRect(i, j, 3.4, 3.4);
        g.fillStyle = "#faf9f4";
        g.textAlign = "center";
        g.font = "bold 9px Arial";
        g.fillText("UNIVERSITY OF", 80, 164);
        g.font = "bold 18px Arial";
        g.fillText("WATERLOO", 80, 181);
        g.fillStyle = "#e8b928";
        g.beginPath();
        g.moveTo(61, 186);
        g.lineTo(99, 186);
        g.lineTo(97, 206);
        g.lineTo(80, 218);
        g.lineTo(63, 206);
        g.fill();
        g.fillStyle = "#2b2d30";
        for (let z = 189; z < 204; z += 6) g.fillRect(63, z, 34, 2.5);
      },
      148,
    );
  }
  b.walls
    .between(sy! - 0.15, sy! + 3.401)
    .add(plinth(-0.565), plinth(0.565), 0.121, false);
  function street(
    x: number,
    z: number,
    a: number,
    text: string,
    width: number,
  ) {
    const y = grade(x, z)! + 3.392;
    const at = frame(x, z, a),
      [u, v] = at(width / 2 + 0.115);
    b.box(u, y, v, width, 0.273, 0.039, 0x346952, a);
    const [s, r] = at(width / 2 + 0.115, 0.022);
    b.panel(
      s,
      y,
      r,
      width - 0.022,
      0.255,
      a,
      (g, w, h) => {
        g.fillStyle = "#217050";
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "#ebefe8";
        g.lineWidth = 1.8;
        g.strokeRect(1, 1, w - 2, h - 2);
        g.fillStyle = "#f7f9e9";
        g.font = "bold " + Math.round(h * 0.76) + "px Arial";
        g.textAlign = "center";
        g.fillText(text, w * 0.5, h * 0.777, w * 0.903);
      },
      184,
    );
  }
  street(583.26, -426.17, PI * 0.485, "PHILLIP ST", 1.18);
  street(607.49, -435.15, -0.017, "COLUMBIA ST W", 1.68);
}
