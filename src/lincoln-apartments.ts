import type { Frontage } from "./king-student-mesh.ts";
import type { Site } from "./lincoln-site.ts";
import { balconies, entrance, plantRoom, side } from "./lincoln-site.ts";

const cream = 0xe2d8c5;
const bronze = 0x423632;

function penthouse(site: Site) {
  const roof = 32;
  const f = side(site, 1);
  const center = f.length / 2;
  plantRoom(f, center, -9, roof, 6.9, 2.9, 0xac514a);
  for (const x of [2.1, f.length - 2.1])
    plantRoom(f, x, -8.9, roof, 3.36, 1.35, 0xaa9487);
  const m = site.trim.face(f.point(0), f.point(f.length));
  for (const x of [center - 5.9, center - 4.37]) {
    plantRoom(m, x, -9, roof, 1.21, 1.16, "vent");
  }
}

export function parkProperty(site: Site) {
  const { ring, main, path } = site;
  const number = ring[0][0] === 2354.7 ? 130 : 140;
  for (const i of [1, 3]) {
    const f = side(site, i),
      w = f.length;
    const gap = w * 0.055,
      bay = (w - 6 * gap) / 6;
    const center = w / 2;
    f.bays(0, w, -0.08, 3.56, 12, 1, "plinth", 0, 0xc5c3bb);
    f.panel(0, w, 3.56, 3.75, bronze);
    f.panel(0, w, 31.21, 32, "flutes", 0, 0x88766b);
    const step = (31.21 - 3.75) / 9;
    let x = 0;
    for (let j = 0; j < 6; j++) {
      for (let k = 0; k < 9; k++) {
        const y = 3.75 + k * step;
        f.panel(
          x,
          x + bay,
          y,
          y + step,
          "park" + ((7 * j + k + (i === 1 ? 0 : 2)) % 3),
        );
      }
      x += bay;
      if (j === 5) break;
      const count = j === 2 ? 2 : 1;
      balconies(site, f, x, x + gap * count, 3.75, 31.21, 9, count, "silver");
      x += gap * count;
    }
    entrance(f, center, 5.52, "entry", 3);
    if (i === 1) {
      f.box(
        center - 3.6,
        center + 3.6,
        2.89,
        3.89,
        0,
        2.52,
        0xa55053,
        0x87393e,
      );
      f.panel(center - 0.68, center + 0.68, 3.04, 3.72, String(number), 2.537);
      f.deck(center - 3.73, center + 3.73, 0, 3.3, 0.041, "concrete");
      for (const a of [center - 3.48, center + 3.48]) {
        f.box(
          a - 0.075,
          a + 0.075,
          -0.06,
          2.898,
          2.05,
          2.21,
          bronze,
          bronze,
          true,
        );
        f.stop(a, a, 2.13, 0.085, -0.2, 2.9);
      }
    } else {
      f.box(center - 1.45, center + 1.45, 2.99, 3.25, 0, 1.12, bronze);
    }
  }
  for (const i of [0, 2]) {
    const f = side(site, i),
      w = f.length;
    f.bays(0, w, -0.06, 3.75, 5, 1, "column");
    for (const a of [0, w / 2 + 1.31]) {
      const b = a + w / 2 - 1.31;
      const left = a === 0;
      f.bays(
        left ? a : a + 2.81,
        left ? b - 2.81 : b,
        3.75,
        31.21,
        2,
        9,
        "column",
      );
      f.bays(
        left ? b - 2.81 : a,
        left ? b : a + 2.81,
        3.75,
        31.21,
        1,
        9,
        "end",
      );
    }
    f.bays(w / 2 - 1.31, w / 2 + 1.31, 3.75, 31.21, 1, 9, "stair");
    f.panel(0, w, 31.21, 32, bronze);
    entrance(f, w / 2, 1.26);
  }
  main.cap(ring, 32, "concrete", 0xd5c9bd);
  penthouse(site);
  if (number === 130) {
    path.polygon(
      [
        [2294.5, 1044.55],
        [2357.7, 1034.25],
        [2358.1, 1036.74],
        [2294.9, 1047.04],
      ],
      0.036,
    );
    path.polygon(
      [
        [2324.1, 1039.7],
        [2328.2, 1039],
        [2331.9, 1060.1],
        [2328, 1060.8],
      ],
      0.038,
    );
  } else {
    path.polygon(
      [
        [2348.6, 969.57],
        [2411.1, 960.17],
        [2411.5, 962.8],
        [2349, 972.2],
      ],
      0.036,
    );
  }
}

function brickTower(f: Frontage, l: number, r: number, index: number) {
  const step = 3.14;
  for (let i = 0; i < 12; i++) {
    const y = 3.14 * i;
    f.panel(
      l,
      r,
      i === 0 ? -0.08 : y,
      y + step,
      "victorian" + (i >= 8 ? 2 : (index + i) % 2),
    );
  }
}

export function victorian(site: Site) {
  const { main, trim, ring, path } = site;
  for (let i = 0; i < 8; i++) {
    const f = side(site, i),
      w = f.length;
    f.panel(0, w, 37.68, 38.2, cream);
    if (i % 2 === 0) {
      f.bays(
        0,
        w,
        -0.08,
        37.68,
        Math.ceil(w / 5),
        12,
        "brickSide",
        0,
        0xe3d7cf,
      );
      if (w > 10)
        for (const t of [0, 0.32, 0.66, 0.982]) {
          f.box(t * w, t * w + 0.26, -0.09, 38.16, 0, 0.17, cream);
        }
      continue;
    }
    const wide = w > 28,
      n = wide ? 5 : 4;
    const cuts = wide
      ? [0, 0.163, 0.375, 0.586, 0.79, 1]
      : [0, 0.232, 0.493, 0.757, 1];
    for (let j = 0; j < n;) {
      const a = cuts[j] * w;
      if (j === 1 || (wide && j === 4)) {
        const pair = j === 1;
        j += pair ? 2 : 1;
        const b = cuts[j] * w;
        balconies(site, f, a, b, 3.14, 37.68, 11, pair ? 2 : 1, "guard");
        f.bays(a, b, -0.06, 3.14, pair ? 2 : 1, 1, "suite1");
        if (pair) {
          for (let k = 0; k < 2; k++) {
            const x = a + ((b - a) * k) / 2;
            if (i === 1 && k === 1) continue;
            const end = x + (b - a) / 2;
            f.panel(x, end, 0.022, 1.08, "guard", 0.36);
            f.panel(end, x, 0.022, 1.08, "guard", 0.36);
            f.stop(x, end, 0.33, 0.05, -0.1, 1.08);
          }
        }
      } else {
        brickTower(f, a, w * cuts[j + 1], j);
        j++;
      }
    }
    for (const t of [0, 1]) {
      const x = t * w;
      f.box(x - 0.092, x + 0.092, -0.05, 38.23, 0, 0.122, cream);
    }
  }
  const front = side(site, 1);
  entrance(front, 14.47, 2.65, "lobby", 2.6);
  const x = front.length - 3.31;
  entrance(front, x, 6.12, "entry", 3.04);
  front.box(x - 3.34, x + 3.42, 2.97, 3.96, 0, 5.12, cream);
  front.panel(x - 3.25, x + 3.32, 3.144, 3.8, "victorian", 5.136);
  front.panel(x - 0.54, x + 0.54, 2.48, 2.939, "125", 0.082);
  for (const u of [x - 2.96, x + 3]) {
    front.box(
      u - 0.175,
      u + 0.175,
      -0.07,
      2.997,
      4.33,
      4.68,
      cream,
      cream,
      true,
    );
    front.stop(u, u, 4.52, 0.2, -0.2, 3);
  }
  path.polygon(
    [
      front.point(x - 3.5),
      front.point(x + 3.5),
      [2320.3, 1086.5],
      [2327.3, 1086.5],
    ],
    0.037,
  );
  main.cap(ring, 38.2, "roof", 0xcbc4bd);
  const roof = trim.face(ring[2], ring[1]);
  plantRoom(roof, 26, -8, 38.2, 7, 3.4, cream);
  for (const x of [3, 15, 23, 36, 47, 53]) {
    const d = x > 33 ? -5 : -10;
    roof.box(
      x - 0.065,
      x + 0.065,
      38.15,
      42.52,
      d,
      d + 0.13,
      0x656667,
      undefined,
      true,
    );
    roof.box(
      x - 0.23,
      x + 0.23,
      40.74,
      42.44,
      d - 0.14,
      d + 0.01,
      0xaba69c,
      undefined,
      true,
    );
  }
}
