import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import {
  landing,
  plaza,
  rise,
  stairCount,
  terrace,
  tread,
} from "./breithaupt-grade.ts";
import { charcoal, pier } from "./breithaupt-site.ts";

const metal = 0x898c8c,
  limestone = 0xbcb5aa;
function steps(
  mesh: FrontageMesh,
  f: Frontage,
  l: number,
  r: number,
  edge: number,
) {
  for (let i = 0; i <= stairCount; i++) {
    const d = edge + i * tread,
      y = landing - i * rise;
    f.panel(l, r, i === stairCount ? 0 : y - rise, y, "sill", d, 0xe1e3e1);
    if (i === stairCount) break;
    f.deck(l, r, d, d + tread, y - rise, "concrete", 0xddd8d1);
    for (const x of [l, r]) {
      const a = f.point(x, d),
        b = f.point(x, d + tread);
      mesh.wall(x === l ? a : b, x === l ? b : a, 0, y - rise, limestone);
    }
  }
  for (const x of [l + 0.11, r - 0.11]) {
    const arm = mesh.face(
      f.point(x, edge - 0.28),
      f.point(x, edge + tread * stairCount + 0.21),
    );
    for (const u of [0, arm.length])
      arm.box(
        u - 0.024,
        u + 0.024,
        0.02,
        u ? 0.94 : 1.64,
        -0.024,
        0.024,
        metal,
        metal,
        true,
      );
    for (const [a, b] of [
      [0, arm.length],
      [arm.length, 0],
    ]) {
      arm.panel(
        a,
        b,
        a ? [0.918, 1.618] : [1.618, 0.918],
        a ? [1.661, 0.961] : [0.961, 1.661],
        metal,
        a ? -0.021 : 0.021,
      );
    }
    mesh.quad(
      arm.point(0, -0.021),
      arm.point(0, 0.021),
      arm.point(arm.length, 0.021),
      arm.point(arm.length, -0.021),
      1.661,
      0.961,
      0xd2d3ce,
    );
    arm.stop(0, arm.length, 0, 0.04, 0, 1.5);
  }
}

function racks(f: Frontage, trim: FrontageMesh) {
  for (const x of [29.52, 32.28, 35.02, 37.83]) {
    const r = 0.44,
      d = 0.298;
    f.box(
      x - 0.155,
      x + 0.155,
      0.03,
      0.137,
      d - 0.087,
      d + 0.087,
      0xaa603f,
      0xa05333,
      true,
    );
    f.stop(x - r, x + r, d, 0.066, -0.03, 1.04);
    const count = 16;
    function ring(angle: number, radius: number) {
      return [x + radius * Math.sin(angle), 0.559 - radius * Math.cos(angle)];
    }
    for (let i = 0; i < count; i++) {
      const a = (i * 2 * Math.PI) / count,
        b = ((i + 1) * 2 * Math.PI) / count;
      const [l, y] = ring(a, r + 0.019),
        [u, h] = ring(b, r + 0.019);
      const [v, p] = ring(a, r - 0.019),
        [w, q] = ring(b, r - 0.019);
      for (const sign of [1, -1]) {
        const depth = d + 0.017 * sign;
        const points = [l, u, w, v].map((t) => f.point(t, depth));
        const heights = [y, h, q, p];
        if (sign < 0) {
          points.reverse();
          heights.reverse();
        }
        trim.quad(
          points[0],
          points[1],
          points[2],
          points[3],
          heights.slice(0, 2),
          heights.slice(2),
          charcoal,
        );
      }
      trim.quad(
        f.point(l, d + 0.017),
        f.point(l, d - 0.017),
        f.point(u, d - 0.017),
        f.point(u, d + 0.017),
        y,
        h,
        charcoal,
      );
    }
  }
}

export function northPlaza(
  main: FrontageMesh,
  front: Frontage,
  trim: FrontageMesh,
) {
  const { width, rear, edge } = plaza;
  front.deck(0, width, rear - 0.07, edge, landing, "concrete", 0xd7d6cf);
  main.wall(
    front.point(0, rear),
    front.point(0, edge),
    -0.04,
    landing,
    limestone,
  );
  steps(main, front, 0, width, edge);
  front.deck(-3, 40.35, -1.31, 4.98, 0.034, "concrete", 0xf1efea);
  for (const x of [4.4, 10.9, 17.4]) {
    front.deck(x, x + 0.044, rear, edge, landing + 0.006, metal);
  }
  front.box(
    -0.51,
    -0.037,
    -0.04,
    0.97,
    rear - 2.19,
    edge,
    limestone,
    limestone,
    true,
  );
  front.stop(0, 0, 0, 0.1, 0, 0.98);
  main.collision(
    front.point(-0.26, rear - 2.19),
    front.point(-0.26, edge),
    0.235,
    -0.1,
    0.97,
  );
  front.box(
    7.4,
    12.98,
    landing - 0.05,
    1.094,
    rear + 0.53,
    rear + 1.27,
    limestone,
    limestone,
    true,
  );
  front.box(
    7.31,
    13.09,
    1.097,
    1.182,
    rear + 0.47,
    rear + 1.32,
    0x745139,
    0x674934,
    true,
  );
  front.stop(7.4, 12.98, rear + 0.87, 0.39, 0, 1.19);
  front.deck(26.03, 27.62, 1.71, 3.31, 0.043, "grate");
  racks(front, trim);
}

export function southEntrance(main: FrontageMesh, f: Frontage, trim: Frontage) {
  const { left, right, edge, start, end, ramp } = terrace;
  f.deck(24.96, 60.21, 0, 4.31, 0.034, "concrete");
  f.deck(left, right, 0, edge, landing, "concrete", 0xe8e7e4);
  main.quad(
    f.point(right, 0),
    f.point(right, edge),
    f.point(ramp, edge),
    f.point(ramp, 0),
    landing,
    0.047,
    "concrete",
  );
  f.panel(right, ramp, 0, [0.047, landing], "concrete", edge);
  main.wall(f.point(left, 0), f.point(left, edge), 0, landing, limestone);
  main.collision(f.point(left, 0), f.point(left, edge), 0.06, 0, landing);
  steps(main, f, start, end, edge);
  for (const [a, b] of [
    [left, start],
    [end, right],
  ]) {
    f.panel(a, b, 0, landing, "concrete", edge, 0xd8cfc4);
    f.box(a, b, 1.716, 1.764, edge - 0.064, edge + 0.031, metal, metal, true);
    const n = Math.ceil((b - a) / 1.45);
    for (let i = 0; i <= n; i++) {
      const x = a + 0.074 + ((b - a - 0.148) * i) / n;
      trim.box(
        x - 0.019,
        x + 0.019,
        0.45,
        1.72,
        edge,
        edge + 0.044,
        0x9cb1b4,
        metal,
        true,
      );
    }
    f.stop(a, b, edge, 0.06, -0.04, 1.76);
  }
  for (const sign of [1, -1]) {
    f.panel(
      sign > 0 ? right : ramp,
      sign > 0 ? ramp : right,
      sign > 0 ? [1.72, 1.027] : [1.027, 1.72],
      sign > 0 ? [1.07, 1.763] : [1.763, 1.07],
      metal,
      edge + sign * 0.02,
    );
  }
  for (let i = 0; i <= 7; i++) {
    const x = right + ((ramp - right) * i) / 7;
    trim.box(
      x - 0.024,
      x + 0.024,
      0.02,
      1.741 - (0.693 * i) / 7,
      edge - 0.026,
      edge + 0.026,
      metal,
      metal,
      true,
    );
  }
  f.stop(right, ramp, edge, 0.063, 0, 1.7);
  f.box(
    29.83,
    33.39,
    0.029,
    2.15,
    edge - 0.092,
    3.28,
    "concrete",
    limestone,
    true,
  );
  f.panel(29.97, 31.93, 1.71, 2.117, "name", 3.31);
  f.stop(29.95, 33.21, 2.88, 0.412, 0, 2.15);
  f.bays(28.2, 35.22, 0, 10.85, 7, 1, "plate", 0.09, 0xe1e2e3);
  for (let i = 0; i < 3; i++) {
    for (const x of [28.44 + i * 0.53, 31 + i * 0.7, 33.7 - i * 0.27])
      f.panel(x, x + 0.28, i * 3.6, i * 3.6 + 3.59, "mirror", 0.11);
  }
  f.bays(35.22, 46.84, landing, 10.82, 3, 2, "tower", 0.09, 0xd3e5e2);
  f.panel(34.58, 37.48, landing, 4.02, "door", 0.167);
  f.panel(37.49, 45.36, landing, 4.06, "glass", 0.118);
  f.box(29.75, 57.25, 4.3, 4.76, 3.52, 3.69, "plate", 0x97999b, true);
  for (let i = 0; i <= 10; i++) {
    const x = 29.8 + i * 2.739;
    f.box(x - 0.045, x + 0.045, 4.31, 4.74, 0.04, 3.54, charcoal);
  }
  for (let i = 1; i < 6; i++) {
    const d = i * 0.594;
    f.box(
      29.85,
      57.14,
      4.335,
      4.72,
      d - 0.089,
      d + 0.089,
      charcoal,
      charcoal,
      true,
    );
  }
  for (const [x, d, y, h] of [
    [17.25, 2.59, 0.41, 9.27],
    [47.98, 3, 0.5, 4.39],
  ]) {
    f.box(
      x - 1.65,
      x + 1.73,
      0.019,
      y,
      d - 0.39,
      d + 0.39,
      "concrete",
      limestone,
      true,
    );
    for (const s of [-1, 1])
      pier(
        main,
        f.point(x + 0.25 * s, d),
        f.point(x + s * 1.01, d),
        y - 0.014,
        h,
        0.156,
        0x565860,
      );
    f.stop(x - 1.37, x + 1.49, d, 0.39, -0.05, y);
    f.stop(x - 0.32, x + 0.32, d, 0.19, y, h);
  }
  for (const [a, b] of [
    [0.32, 14.81],
    [61.5, 72.6],
  ]) {
    f.deck(a, b, 0, 1.26, 0.031, "roof", 0x795e49);
    const count = Math.floor((b - a) / 2.1);
    for (let i = 0; i < count; i++) {
      const l = a + i * 2.1;
      f.box(
        l,
        l + 1.91,
        0.035,
        0.38 + (i % 3) * 0.09,
        0.33,
        0.96,
        "hedge",
        "hedge",
        true,
      );
    }
  }
}
