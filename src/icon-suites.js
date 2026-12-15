import { PI, textures as t } from "./build.js";
import {
  Interior,
  finish,
  glazing,
  graphite,
  nickel,
  plaster,
  quarter,
} from "./icon-interior.js";
import { sofa, table, television, magazine } from "./icon-furniture.js";
import {
  bed,
  desk,
  wardrobe,
  laundry,
  shower,
  toilet,
  vanity,
} from "./icon-fixtures.js";
import { kitchen, fridge, breakfast } from "./icon-kitchen.js";

const depth = 8.84;
const end = depth / 2;
const tints = [0x6c928d, 0x374659, 0x9b503e, 0x827451];

// The public Bond and Rubix plans share a bedroom pair and bathroom.
// The same stack is handed the other way in the Quad.
class Suite extends Interior {
  baths = [];
  constructor(w, s) {
    // Scale the published plan horizontally to a 610 mm kitchen counter.
    super(w, depth, 2.66, null, 0.916);
    this.s = s;
    this.outlook("upper");
  }
  x = (u) => this.s * (u - this.w / 2);
  at(u, z, a = 0) {
    return this.frame(this.x(u), z, a * this.s);
  }
  wall(u, n, v, s) {
    const a = this.x(u),
      c = this.x(v);
    this.partition(Math.min(a, c), n, Math.max(a, c), s);
  }
  opening(u, z, w, a = 0) {
    const f = this.at(u, z, a);
    const head = 2.386;
    const { oak } = finish();
    f.box(0, (head + this.h) / 2, 0, w, this.h - head, 0.104, plaster);
    f.box(0, head - 0.023, 0, w, 0.046, 0.104, 0x3e3532, oak);
    for (const side of [-1, 1]) {
      const x = side * (w / 2 - 0.018);
      f.box(
        x,
        (head - 0.046) / 2,
        0,
        0.036,
        head - 0.046,
        0.104,
        0x393332,
        oak,
      );
      f.box(x - side * 0.021, 1.159, 0, 0.006, 2.318, 0.023, graphite);
    }
  }
  bath(u, n, v, s) {
    const a = this.x(u),
      c = this.x(v);
    const l = Math.min(a, c),
      r = Math.max(a, c);
    this.tile(l, n, r, s, t.tile);
    this.baths.push([
      [l, n],
      [l, s],
      [r, s],
      [r, n],
    ]);
    this.downlight((l + r) / 2, (n + s) / 2);
  }
  shell(windows, door) {
    const { w, h } = this;
    this.floor(
      [
        [-w / 2, -end],
        [w / 2, -end],
        [w / 2, end],
        [-w / 2, end],
      ],
      0,
      finish().walnut,
      this.baths,
    );
    for (const side of [-1, 1])
      this.box(side * (w / 2 + 0.054), h / 2, 0, 0.108, h, depth, plaster);
    this.box(0, h / 2, end + 0.054, w, h, 0.108, plaster);
    let from = 0;
    for (const [l, r] of windows) {
      this.box(
        this.x((from + l) / 2),
        h / 2,
        -end,
        l - from,
        h,
        0.196,
        plaster,
      );
      glazing(this.at((l + r) / 2, -end), 0, r - l, h, 3);
      from = r;
    }
    this.box(this.x((from + w) / 2), h / 2, -end, w - from, h, 0.196, plaster);
    const f = this.at(door, end, PI);
    const { oak } = finish();
    f.box(0, 1.113, 0.024, 1.069, 2.226, 0.048, graphite);
    f.box(0, 1.095, 0.054, 0.973, 2.181, 0.021, 0x4f3c37, oak);
    for (const y of [0.469, 1.713, 1.894])
      f.box(0, y, 0.066, 0.97, 0.006, 0.003, 0x302729);
    f.box(0.261, 2.081, 0.099, 0.304, 0.075, 0.069, nickel, t.zinc);
    f.box(-0.379, 1.04, 0.077, 0.086, 0.238, 0.025, nickel, t.zinc);
    f.pole(-0.379, 1.028, 0.111, 0.046, 0.043, nickel, t.zinc, quarter);
    f.box(-0.312, 1.028, 0.144, 0.158, 0.025, 0.023, nickel, t.zinc);
    f.pole(0, 1.521, 0.074, 0.024, 0.02, nickel, t.zinc, quarter);
    f.pole(0, 1.521, 0.087, 0.014, 0.006, graphite, t.glass, quarter);
    this.downlight(this.x(door), 3.578);
  }
}

function pair(b) {
  const { s, x } = b;
  b.wall(0, -1.068, 1.942, -0.964);
  b.wall(0, 1.106, 1.942, 1.21);
  b.wall(1.838, 0.072, 1.942, 1.106);
  b.opening(1.89, -0.446, 1.036, quarter);
  b.bath(0, -0.964, 1.838, 1.106);
  shower(b, x(0), 1.106, s, -1);
  vanity(b.at(0, -0.449, quarter), 0.786);
  toilet(b.at(1.385, 1.106, PI));
  for (const rear of [false, true]) {
    const z = rear ? 1.21 : -1.068;
    const tint = tints[+rear];
    b.opening(2.472, z + (rear ? -0.052 : 0.052), 1.06);
    b.wall(
      3.002,
      Math.min(z, z + (rear ? -0.104 : 0.104)),
      3.597,
      Math.max(z, z + (rear ? -0.104 : 0.104)),
    );
    b.wall(3.597, rear ? 0.426 : -2.11, 3.701, rear ? 2.252 : -0.608);
    b.wall(3.299, rear ? 2.252 : -2.214, 3.701, rear ? 2.356 : -2.11);
    b.wall(3.299, rear ? 2.356 : -end, 3.403, rear ? end : -2.214);
    bed(b.at(0.842, z, rear ? 0 : PI), rear ? s : -s, tint);
    desk(b, x(3.299), rear ? 3.594 : -3.511, -s * quarter, tint);
    wardrobe(b.at(3.597, rear ? 1.731 : -1.589, -quarter), 1.04, b.h);
    b.fixture(x(1.987), rear ? 2.949 : -2.808);
  }
  const door = b.at(3.701, -1.244, quarter);
  const { oak } = finish();
  door.box(0, 1.203, 0.033, 1.063, 2.382, 0.066, 0x302725, oak);
  door.box(-0.584 * s, 2.449, 0.045, 2.163, 0.094, 0.09, 0x3e3532, oak);
  for (let i = 0; i < 4; i++)
    door.box(0, 0.313 + i * 0.586, 0.069, 0.893, 0.479, 0.006, 0x39302d, oak);
  door.pole(-0.447 * s, 1.037, 0.101, 0.051, 0.061, nickel, t.zinc, quarter);
  door.box(-0.38 * s, 1.037, 0.145, 0.157, 0.023, 0.027, nickel, t.zinc);
  const den = b.at(0, 2.815, quarter);
  const back = b.at(1.67, end, PI);
  for (let i = 0; i < 14; i++) {
    const y = 0.095 + i * 0.19;
    const c = [0x71584b, 0x6b5548, 0x826854, 0x775f52][i % 4];
    den.box(0, y, 0.008, 3.21, 0.188, 0.016, c, oak);
    back.box(0, y, 0.008, 3.258, 0.188, 0.016, c, oak);
  }
  television(back, 0.373 * s, 1.776, 0.018, 1.106);
  b.downlight(x(2.879), -0.008);
}

function living(b, u, wall) {
  const { s, x } = b;
  sofa(b, x(u), -3.102, -s * quarter);
  const tableU = (u + 3.405) / 2 - 0.138;
  table(b, x(tableU), -3.121, quarter, 1.036, 0.497, true);
  magazine(b.at(tableU, -3.121, quarter), 0.178, 0.426, 0.025, 0x596459, 0.201);
  const f = b.at(3.403, -3.19, quarter);
  const { oak } = finish();
  f.box(0, 1.33, 0.013, 1.945, 2.66, 0.026, 0x654b3a, oak);
  f.box(0, 2.53, 0.165, 1.945, 0.26, 0.278, plaster);
  f.box(0.519, 2.53, 0.309, 0.292, 0.106, 0.01, 0x9a9994);
  for (let i = 0; i < 6; i++)
    f.box(0.519, 2.492 + i * 0.015, 0.318, 0.268, 0.007, 0.008, 0x655f5a);
  television(f, 0, 1.39, 0.026, 1.083);
  for (const y of [0.388, 0.687])
    f.box(0, y, 0.171, 1.595, 0.037, 0.29, 0x444349, oak);
  for (const u of [-0.779, 0, 0.779])
    f.box(u, 0.5375, 0.163, 0.037, 0.262, 0.274, 0x353439, oak);
  magazine(f, 0.389, 0.407, 0.172, 0xb37b41, 0.17);
  f.box(-0.376, 0.451, 0.15, 0.461, 0.089, 0.219, 0x202024, t.painted);
  const gallery = b.at(wall, -3.056, -quarter);
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 3; i++)
      b.postcard(
        gallery,
        (i - 1) * 0.493,
        1.458 + 0.345 * j,
        0.129 + i * 0.241 + j * 0.085,
        0.421 - j * 0.102,
      );
  b.fixture(x(tableU), -3.407);
  b.downlight(x(tableU), -1.791);
}

function bathThree(b, l, n, r, s) {
  const { x } = b;
  b.bath(l, n, r, s);
  b.wall(l - 0.104, n, l, s);
  b.wall(l, n - 0.104, l + 0.126, n);
  b.opening(l + 0.651, n - 0.052, 1.05);
  b.wall(l + 1.176, n - 0.104, r, n);
  shower(b, x(r), s, -b.s, -1);
  vanity(b.at(l + 0.54, s, PI), 0.861);
  toilet(b.at(r, n + 0.496, -quarter));
}

function third(b, l, r, s) {
  const { x } = b;
  b.wall(l - 0.104, -end, l, s - 1.093);
  b.opening(l - 0.052, s - 0.5465, 1.093, quarter);
  b.wall(l - 0.104, s, l + 0.934, s + 0.104);
  b.opening(l + 1.472, s + 0.052, 1.076);
  b.wall(l + 2.01, s, r, s + 0.104);
  bed(b.at(r, -3.265, -quarter), b.s, tints[2]);
  desk(b, x(r), s - 0.652, -b.s * quarter, tints[2]);
  b.downlight(x(l + 0.751), -2.027);
}

function bond(b) {
  pair(b);
  living(b, 6.077, b.w);
  laundry(b.at(3.403, 3.962, quarter), b.h);
  fridge(b.at(3.403, 3.065, quarter));
  kitchen(b.at(b.w, -0.088, -quarter), true);
  breakfast(b, b.x(5.74), -0.595, 0, true);
  b.downlight(b.x(4.921), 1.221);
  b.shell(
    [
      [0.403, 2.803],
      [3.728, 6.11],
    ],
    5.737,
  );
  return b.room([b.x(5.198), 2.16], [b.x(5.737), 3.956]);
}

function rubix(b) {
  pair(b);
  living(b, 6.498, 6.993);
  laundry(b.at(3.861, end, PI), b.h);
  third(b, 7.097, b.w, -0.817);
  bathThree(b, 8.031, 0.431, b.w, 2.84);
  b.wall(7.927, -0.713, 8.031, 0.431);
  b.wall(7.927, 2.84, b.w, 2.944);
  wardrobe(b.at(b.w, -0.194, -quarter), 1.032, b.h);
  kitchen(b.at(7.927, 0.144, -quarter), false);
  fridge(b.at(7.927, -0.282, -quarter));
  breakfast(b, b.x(5.573), 1.321, quarter);
  b.downlight(b.x(6.866), 1.263);
  b.downlight(b.x(6.801), 3.521);
  b.shell(
    [
      [0.413, 2.782],
      [3.64, 6.469],
      [7.268, 9.919],
    ],
    9.625,
  );
  return b.room([b.x(6.809), 3.532], [b.x(9.625), 3.956]);
}

function quad(b) {
  pair(b);
  living(b, 5.988, 6.459);
  third(b, 6.563, 9.694, -0.776);
  bathThree(b, 7.737, 0.609, 9.694, 2.931);
  b.wall(7.633, -0.672, 7.737, 0.609);
  b.wall(7.633, 2.931, 9.798, 3.035);
  b.wall(9.694, -end, 9.798, -0.986);
  b.wall(9.694, -0.986, 11.832, -0.882);
  b.wall(9.694, -0.882, 9.798, 2.931);
  b.wall(11.728, -0.882, 11.832, -0.129);
  b.opening(11.78, 0.344, 0.946, quarter);
  b.wall(9.798, 0.817, 11.832, 0.921);
  b.opening(11.78, 1.446, 1.05, quarter);
  b.wall(9.798, 1.971, 11.832, 2.075);
  b.bath(9.798, -0.882, 11.728, 0.817);
  shower(b, b.x(9.798), 0.817, b.s, -1);
  toilet(b.at(9.798, -0.473, quarter));
  vanity(b.at(11.267, -0.882), 0.763);
  bed(b.at(9.798, -3.316, quarter), -b.s, tints[3]);
  desk(b, b.x(9.798), -1.577, b.s * quarter, tints[3]);
  b.downlight(b.x(12.172), -2.341);
  wardrobe(b.at(9.798, 1.446, quarter), 1.048, b.h);
  laundry(b.at(10.675, 2.075), b.h);
  kitchen(b.at(7.633, 3.035, -quarter), false);
  fridge(b.at(7.633, -0.236, -quarter));
  breakfast(b, b.x(5.429), 1.736, -quarter);
  b.downlight(b.x(6.681), 1.32);
  b.downlight(b.x(8.855), 3.655);
  b.downlight(b.x(12.328), 0.877);
  b.shell(
    [
      [0.423, 2.776],
      [3.738, 6.371],
      [6.72, 9.38],
      [10.034, 12.621],
    ],
    12.197,
  );
  return b.room([b.x(12.354), 2.187], [b.x(12.197), 3.956]);
}

export function suite(key) {
  if (key === "bond") return bond(new Suite(6.56, 1));
  if (key === "rubix") return rubix(new Suite(10.3, 1));
  if (key === "quad") return quad(new Suite(12.91, -1));
}
