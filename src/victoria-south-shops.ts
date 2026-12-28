import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import { stalls } from "./king-weber-lots.ts";
import {
  charcoal,
  flat,
  ivory,
  panel,
  plant,
  sign,
  upright,
  type Building,
} from "./victoria-south-block.ts";

const asphalt = 0.041;
const red = 0xa72024;

function verge(f: Frontage, l: number, r: number, d: number, h: number) {
  f.box(l, r, 0.012, h, d - 0.45, d + 0.45, "hedge", "hedge", true);
  f.stop(l, r, d, 0.4, 0, h);
}

function westmount(p: Building) {
  const coffee = p.address === "tims";
  const h = coffee ? 4.64 : 5.05;
  flat(p, h, coffee ? "clinker" : "brick", coffee ? 0xdeae99 : 0xcfad99);
  const edges = coffee ? [7, 9, 11, 2] : [15, 11, 16, 3];
  for (const i of edges) {
    const f = p.side(i),
      g = p.side(i, p.trim),
      w = f.length;
    const n = Math.max(1, Math.round(w / 3.24));
    f.bays(0.35, w - 0.35, 0.56, 2.92, n, 1, "glass", 0.038);
    g.box(0.09, w - 0.09, 2.93, 3.12, 0, 0.59, charcoal);
    f.bays(
      0,
      w,
      3.13,
      h - 0.16,
      n,
      1,
      coffee ? "clad" : "rib",
      0.025,
      coffee ? 0x97704e : 0x716762,
    );
    f.panel(0, w, 3.13, 3.26, red, 0.051);
    if (i === 9 || (i === 11 && coffee) || i === 16 || i === 15 || i === 7) {
      const width = Math.min(w - 0.62, coffee ? 6.46 : 5.21);
      panel(
        f,
        w / 2,
        width,
        3.32,
        coffee ? width / 5 : 1.47,
        coffee ? "tim" : "wendyWide",
        0.084,
      );
    }
  }
  if (coffee) {
    const f = p.side(9, p.trim);
    plant(f, 4.69, -8, h);
    plant(f, 4.69, -5, h);
    p.road.polygon(
      [
        [115, 3885],
        [149.6, 3886],
        [153.4, 3950],
        [146.3, 3950],
        [145.6, 3945],
        [139, 3946],
        [139, 3941],
        [122, 3941],
        [116.5, 3936],
      ],
      asphalt,
    );
    stalls(p.trim, [135.3, 3926.8], [135.7, 3903.6], 8, 5.1, asphalt);
    stalls(p.trim, [122.2, 3903.6], [121.8, 3926.2], 8, 5.1, asphalt);
    sign(p.main, [142.8, 3950], [143.5, 3951], 4.08, 2.86, 0.91, "tim", red);
    verge(p.trim.face([121, 3941], [129, 3949]), 0, 10, 0.1, 0.84);
  } else {
    p.road.polygon(
      [
        [111, 3824],
        [116, 3819],
        [150, 3819],
        [149.6, 3886],
        [115, 3885],
      ],
      asphalt,
    );
    stalls(p.trim, [114.5, 3875.5], [114, 3847], 10, 5.1, asphalt);
    stalls(p.trim, [147.5, 3847], [148, 3875.5], 10, 5.1, asphalt);
    const f = p.side(15, p.trim);
    plant(f, 4.68, -4, h, 2.12);
    plant(f, 10, -6, h, 2.34);
    f.box(10.42, 12.23, -0.025, h + 0.94, 0, 0.31, red);
    sign(
      p.main,
      [114.1, 3843.2],
      [114.9, 3843.3],
      3.4,
      2.64,
      2.72,
      "wendy",
      red,
    );
  }
  return h;
}

function shelter(p: Building) {
  const f = p.trim.face([658.4, 3950.8], [653.6, 3951.82]);
  p.path.polygon(
    [
      f.point(-0.57, -0.6),
      f.point(7, -0.6),
      f.point(7, 2.04),
      f.point(-0.57, 2.04),
    ],
    0.052,
  );
  f.box(-0.12, 4.35, 2.28, 2.43, -0.12, 1.47, charcoal, charcoal, true);
  f.bays(0.05, 4.17, 0.23, 2.24, 3, 1, "guard", 0.016);
  f.bays(4.17, 0.05, 0.23, 2.24, 3, 1, "guard", -0.016);
  for (const x of [0, 1.4, 2.8, 4.22]) upright(f, x, 2.28, 0, 0.041, charcoal);
  f.stop(0, 4.22, 0, 0.04, 0.06, 2.4);
  for (const x of [0, 4.22]) {
    upright(f, x, 2.28, 1.34, 0.041, charcoal);
    p.trim.wall(f.point(x, 0.04), f.point(x, 1.3), 0.23, 2.24, "guard");
    p.trim.wall(
      f.point(x + 0.017, 1.3),
      f.point(x + 0.017, 0.04),
      0.23,
      2.24,
      "guard",
    );
    p.trim.collision(f.point(x), f.point(x, 1.34), 0.04, 0, 2.4);
  }
  f.box(0.68, 3.55, 0.52, 0.61, 0.12, 0.53, 0x8b9394, charcoal, true);
  for (const x of [0.99, 3.24]) upright(f, x, 0.52, 0.35, 0.052, charcoal);
  f.stop(0.68, 3.55, 0.33, 0.17, 0.03, 0.61);
  for (const x of [5.2, 6.12]) {
    for (const u of [x - 0.33, x + 0.33])
      upright(f, u, 0.82, 0.17, 0.035, 0x68757a);
    f.box(
      x - 0.38,
      x + 0.38,
      0.82,
      0.884,
      0.13,
      0.21,
      0x68757a,
      0x68757a,
      true,
    );
    f.stop(x - 0.33, x + 0.33, 0.17, 0.035, 0, 0.88);
  }
}

function lawrence(p: Building) {
  const h = 5.34;
  flat(p, h, "clinker", 0x976958);
  const f = p.side(3),
    g = p.side(3, p.trim),
    w = f.length;
  for (const [l, r] of [
    [0.52, 12.43],
    [12.96, 19.14],
    [19.65, w - 0.54],
  ]) {
    f.bays(l, r, 0.25, 3, Math.round((r - l) / 3.25), 1, "glass", 0.05);
    if (l < 10 || l > 18)
      panel(f, (l + r) / 2, 1.58, 0.05, 2.54, "entry", 0.076);
  }
  f.box(0.04, w - 0.04, 3.11, 5.09, 0.01, 1.13, ivory, ivory);
  g.box(0.09, w - 0.09, 3.03, 3.17, 0.025, 1.19, charcoal);
  panel(f, 6.42, 9.25, 3.2, 1.8, "hasty", 1.16);
  panel(f, 24.6, 3.12, 3.14, 1.92, "papa", 1.16);
  panel(g, 3.91, 1.21, 1.16, 0.61, "fed", 0.084);
  for (const x of [1.1, 10.18, 20.3, 28.83]) plant(g, x, -7.7, h);
  f.deck(-0.6, w + 0.5, 0, 1.97, 0.053, "paving");
  p.road.polygon(
    [
      [645.6, 3953.4],
      [655.1, 3951.4],
      [653.3, 3944.2],
      [661.6, 3942.5],
      [663.1, 3949.4],
      [689, 3944],
      [695.4, 3975.7],
      [682.4, 3978.5],
      [679, 3966.4],
      [649.3, 3972.6],
    ],
    asphalt,
  );
  stalls(p.trim, f.point(4.56, 2.2), f.point(29.77, 2.2), 9, 5.03, asphalt);
  stalls(p.trim, [675.5, 3947.7], [686.8, 3945.3], 4, 5, asphalt);
  const side = p.side(0);
  stalls(
    p.trim,
    side.point(0.63, 0.7),
    side.point(11.79, 0.7),
    4,
    5.08,
    asphalt,
  );
  shelter(p);
  return h;
}

function bowling(p: Building) {
  const h = 6.24;
  flat(p, h, "stone", 0xf0dcbb, 0xe9dec7);
  const f = p.side(5),
    w = f.length;
  for (const i of [5, 4, 2, 6]) {
    const g = p.side(i, p.trim);
    g.bays(
      0,
      g.length,
      h - 0.72,
      h - 0.09,
      Math.ceil(g.length / 4.6),
      1,
      "shingle",
      0.067,
      0x975836,
    );
    g.panel(0, g.length, h - 0.73, h - 0.62, 0x6f422c, 0.077);
  }
  f.panel(0.79, w - 0.79, 2.3, 5.37, 0x12519a, 0.072);
  panel(f, w / 2, 5.77, 2.43, 2.81, "bowl", 0.091);
  const e = p.side(p.entry),
    x = p.door;
  e.box(x - 4.2, x + 4.2, 2.89, 3.24, 0, 1.49, 0x215c92, charcoal);
  panel(e, x, 4.93, 0.21, 2.64, "glass", 0.05);
  panel(e, x, 3.17, 3.4, 1.57, "bowl", 0.062);
  const g = p.side(5, p.trim);
  verge(g, 1.1, w - 0.6, 1.41, 1.17);
  const lane = p.side(4, p.trim);
  verge(lane, 0.52, lane.length - 1.2, 1.06, 0.85);
  for (const d of [-14, -35, -54]) plant(g, 9.22, d, h, 2.83);
  p.road.polygon(
    [
      [1390, 3853.8],
      [1413.5, 3840],
      [1449.7, 3900],
      [1458.5, 3919.6],
      [1433, 3923.3],
    ],
    asphalt,
  );
  stalls(p.trim, [1414.7, 3846.3], [1448.1, 3901], 22, 5.1, asphalt);
  const rail = p.trim.face([1451.5, 3903.4], [1413.1, 3839.9]);
  rail.box(0.34, rail.length, 0.59, 0.9, -0.09, 0.09, 0xaaa69f, 0xbdbbb9, true);
  rail.stop(0.34, rail.length, 0, 0.105, 0.01, 0.91);
  for (let i = 0.51; i < rail.length; i += 3.65)
    upright(rail, i, 0.59, 0, 0.09, 0x817764);
  return h;
}

function utility(p: Building) {
  const h = 8.09;
  flat(p, h, "buff", 0xf7e5c8, 0xbab9ae);
  for (const i of [0, 1, 2, 16, 17]) {
    const f = p.side(i),
      g = p.side(i, p.trim),
      w = f.length;
    const n = Math.round(w / 4.53);
    f.bays(0.1, w - 0.1, 4.51, 6.42, n, 1, "strip", 0.06);
    f.bays(0.1, w - 0.1, 1.06, 2.92, n, 1, "strip", 0.06);
    for (let j = 0; j <= n; j++) {
      const x = 0.52 + (j * (w - 1.04)) / n;
      g.box(x - 0.176, x + 0.176, 0.035, h - 0.24, 0.011, 0.316, 0x694632);
    }
    f.panel(0, w, 6.49, 6.66, 0x775d4b, 0.055);
  }
  const front = p.side(1);
  panel(front, front.length / 2, 4.34, 3.11, 1.21, "enova", 0.37);
  front.box(
    front.length / 2 - 2.34,
    front.length / 2 + 2.34,
    3.05,
    4.39,
    0.02,
    0.345,
    ivory,
  );
  sign(p.main, [1294, 3950.9], [1293, 3951], 4.14, 0.91, 1.18, "enova");
  for (const i of [4, 6, 14]) {
    const f = p.side(i);
    for (let u = 3.7; u < f.length - 2.08; u += 7.42) {
      if (i !== 14 || Math.abs(u - p.door) > 3.5)
        panel(f, u, 4.71, 0.04, 4.39, "garage", 0.078);
    }
  }
  const g = p.side(14, p.trim);
  for (let j = 0; j < 7; j++)
    for (let k = 0; k < 4; k++) {
      const x = 2.3 + k * 14.5,
        d = -2.1 - j * 6.52;
      if ((j === 1 || j === 4) && k === 2) plant(g, x + 6, d - 2, h, 3.92);
      else g.deck(x, x + 13.75, d - 5.74, d, h + 0.11, "solar");
    }
  plant(p.side(1, p.trim), 12.59, -11, h, 2.78);
  p.road.polygon(
    [
      [1239, 3957.9],
      [1261, 3952.7],
      [1287, 3952.8],
      [1290, 3959],
      [1296.3, 3958.2],
      [1303.5, 3987.6],
      [1282, 3995],
      [1285, 4018],
      [1253, 4025],
      [1242, 4001],
      [1233.4, 4003.7],
      [1231.6, 3997.3],
      [1247, 3993.8],
    ],
    asphalt,
  );
  stalls(p.trim, [1262.8, 3953.3], [1285, 3953.5], 8, 5.4, asphalt);
  stalls(p.trim, [1247.7, 3991.9], [1239.9, 3959.2], 12, 5.15, asphalt);
  stalls(p.trim, [1259.4, 3968.6], [1264.3, 3990], 8, 5.1, asphalt);
  stalls(p.trim, [1264.3, 3990], [1259.4, 3968.6], 8, 5.1, asphalt);
  stalls(p.trim, [1295.7, 3960], [1300.6, 3979.9], 7, 5, asphalt);
  return h;
}

function warehouse(p: Building) {
  const h = 6.76;
  flat(p, h, "rib", 0xd8c6aa, 0x988f83);
  const f = p.side(5),
    g = p.side(4),
    w = f.length;
  f.bays(0, w, 0, h + 0.64, 3, 2, "brick", 0.045);
  f.panel(0.02, w - 0.02, h + 0.55, h + 0.73, ivory, 0.065);
  f.panel(1.68, w - 1.68, h + 0.64, h + 1.41, "brick", 0.051);
  f.panel(1.63, w - 1.63, h + 1.31, h + 1.48, ivory, 0.083);
  f.bays(0.34, w - 0.34, 0.42, 2.73, 4, 1, "glass", 0.067);
  for (const x of [1.83, 4.72, 7.53, 10.39]) {
    panel(f, x, 1.41, 4.46, 1.67, "pair1", 0.073);
    panel(f, x, 1.72, 6.17, 0.14, ivory, 0.087);
  }
  f.box(0.1, w - 0.1, 2.8, 3.04, 0.02, 0.83, charcoal);
  f.box(w / 2 - 1.66, w / 2 + 1.66, 2.95, 4.6, 0.05, 0.84, ivory);
  panel(f, w / 2, 3.24, 2.98, 1.58, "dans", 0.866);
  g.bays(0, 9.41, 0, h, 2, 2, "brick", 0.033);
  g.bays(0.6, 8.85, 0.47, 2.8, 3, 1, "glass", 0.058);
  panel(g, 4.72, 4.5, 3.25, 2.25, "dans", 0.08);
  for (const x of [16.25, 29.94, 38.4]) panel(g, x, 4.76, 0.05, 3.97, "garage");
  p.road.polygon(
    [
      [1732.5, 3833],
      [1753.3, 3821],
      [1772.2, 3861.3],
      [1759.1, 3868.4],
      [1748.5, 3865.7],
    ],
    asphalt,
  );
  stalls(p.trim, [1747.5, 3862.8], [1733.8, 3833.6], 11, 5.2, asphalt);
  stalls(p.trim, g.point(5, 0.84), g.point(13.49, 0.84), 3, 5, asphalt);
  return h + 1.48;
}

function corner(p: Building) {
  const west = p.address === "west",
    works = p.address === 200;
  const h = works ? 5.2 : p.address === 256 ? 4.57 : 6.39;
  flat(
    p,
    h,
    works ? "rib" : west ? "clinker" : "brick",
    works ? 0xacaa97 : 0xd2b89c,
    0xa19d91,
  );
  for (let i = 0; i < p.ring.length; i++) {
    const f = p.side(i),
      w = f.length;
    if (w < 4.4) continue;
    const n = Math.max(1, Math.floor(w / 3.2));
    if (i === p.street || i === p.entry || (west && i === 0)) {
      f.bays(0.42, w - 0.42, 0.57, 2.69, n, 1, "glass", 0.045);
      f.box(
        0.11,
        w - 0.11,
        2.81,
        3.28,
        0.025,
        west ? 0.98 : 0.55,
        works ? charcoal : red,
      );
      if (works && w > 10) panel(f, w - 2.67, 4.45, 0.06, 3.71, "garage", 0.09);
    } else f.bays(0.74, w - 0.74, 1.34, 2.46, n, 1, "strip", 0.04);
    if (h > 6)
      for (let j = 0; j < n; j++)
        panel(f, ((j + 0.5) * w) / n, 1.64, 4.01, 1.53, "pair0");
  }
  plant(p.side(p.street, p.trim), 3.49, -3.26, h);
  return h;
}

export function businesses(p: Building) {
  const a = p.address;
  const h =
    a === "wendys" || a === "tims"
      ? westmount(p)
      : a === 517
        ? lawrence(p)
        : a === 280
          ? bowling(p)
          : a === 301
            ? utility(p)
            : a === 199
              ? warehouse(p)
              : corner(p);
  panel(p.side(p.entry), p.door, 1.69, 0.047, 2.35, "entry", 0.104);
  return h;
}

export function roadside(key: string, main: FrontageMesh, trim: FrontageMesh) {
  if (key !== "0_9") return;
  const f = main.face([193.51, 3980.4], [116.2, 3977.2]);
  const w = f.length;
  f.bays(0, w, 0.021, 1.18, 18, 1, "fence");
  f.bays(w, 0, 0.021, 1.18, 18, 1, "fence", -0.021);
  f.stop(0, w, 0, 0.045, 0, 1.18);
  for (const [a, b] of [
    [0, 44],
    [51, 66.4],
  ]) {
    const wall = trim.face([115, 3978.3], [116.4, 4044.7]);
    wall.bays(a, b, 0.019, 1.14, Math.round((b - a) / 3.9), 1, "fence");
    wall.stop(a, b, 0, 0.045, 0, 1.14);
  }
  const east = trim.face([191.8, 3984], [194.5, 4038]);
  verge(east, 0.13, east.length, 0.1, 1.62);
  const stones = trim.face([121.5, 3981.3], [181.9, 3984.1]);
  for (let j = 0; j < 9; j++) {
    const d = j * 4.12;
    for (let k = 0; k < 19; k++) {
      if (k === 7 || k === 13 || (k + 2 * j) % 13 === 0) continue;
      const x = k * 3.36,
        h = 0.49 + ((k * 7 + j * 3) % 9) * 0.054;
      stones.box(
        x - 0.36,
        x + 0.36,
        0,
        h,
        d - 0.122,
        d + 0.122,
        (j + k) % 2 ? "stone" : "grey",
        0x969491,
        true,
      );
      stones.stop(x - 0.36, x + 0.36, d, 0.104, 0, h);
    }
  }
}
