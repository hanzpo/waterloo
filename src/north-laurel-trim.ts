import type { Build } from "./build.ts";
import { PI, textures as t } from "./build.ts";
import { offsetLine, interpolate } from "./ring-paving.ts";
import { ringLamp, turn, frame } from "./north-fixtures.ts";

const zinc = 0x828f95;
// The steelwork comes in alternating left and right runs. Each bay has
// its own slope. Stop before the two larger framed basket recesses.
function rails(
  b: Build,
  p: any,
  edge: (number[] | [number, number, number | undefined])[],
  grade: (...args: any[]) => any,
) {
  const rail = offsetLine(edge, 0.379);
  // Number of panels between surveyed joints, starting at the crosswalk.
  const bays = [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 4, 3];
  const points = [[...interpolate(rail[0], rail[1], 0.261)]];
  for (let i = 0; i < bays.length; i++)
    for (let j = 1; j <= bays[i]; j++)
      points.push(interpolate(rail[i], rail[i + 1], j / bays[i]));
  function leg(x: number, z: number, a: number) {
    const y = grade(x, z);
    b.box(x, y + 0.593, z, 0.058, 1.012, 0.058, zinc, a);
    b.box(x, y + 0.129, z, 0.192, 0.047, 0.148, 0x738087, a);
  }
  function panel(a: number[], c: number[], dir: number) {
    const [x, z] = a,
      [X, Z] = c,
      Y = grade(x, z),
      H = grade(X, Z),
      rot = -Math.atan2(Z - z, X - x);
    const L = Math.hypot(X - x, Z - z),
      at = frame(x, z, rot);
    function rib(
      u: number,
      v: number,
      l: number,
      h: number,
      w: number,
      d: number,
    ) {
      const [p, q] = at((u + l) / 2),
        rise = h - v + ((H - Y) * (l - u)) / L;
      b.box(
        p,
        Y + (v + h) / 2 + ((H - Y) * (u + l)) / (2 * L),
        q,
        Math.hypot(l - u, rise),
        w,
        d,
        zinc,
        rot,
        0,
        Math.atan2(rise, l - u),
      );
    }
    rib(0.016, 0.201, L - 0.016, 0.201, 0.049, 0.045);
    rib(0.016, 1.069, L - 0.016, 1.069, 0.056, 0.054);
    if (dir === 1) {
      rib(0.029, 0.517, 0.603, 1.061, 0.038, 0.037);
      rib(0.584, 0.205, 1.523, 1.053, 0.038, 0.037);
      rib(1.541, 0.205, 2.444, 1.053, 0.038, 0.037);
      rib(L - 0.54, 0.21, L - 0.021, 0.682, 0.038, 0.037);
    } else {
      rib(0.029, 0.724, 0.603, 0.216, 0.038, 0.037);
      rib(0.584, 1.055, 1.523, 0.209, 0.038, 0.037);
      rib(1.541, 1.055, 2.444, 0.209, 0.038, 0.037);
      rib(L - 0.54, 1.062, L - 0.021, 0.602, 0.038, 0.037);
    }
    b.walls
      .between(Math.min(Y, H) - 0.115, Math.max(Y, H) + 1.104)
      .add(a, c, 0.035, false);
  }
  // The square planter boxes interrupt the rail. Retain a visible
  // recessed top and rolled rim on each, using a single instance family.
  function basket(x: number, z: number, a: number) {
    const y = grade(x, z);
    b.box(x, y + 0.49, z, 0.684, 0.791, 0.547, 0x4a4f51, a);
    b.box(x, y + 0.892, z, 0.692, 0.038, 0.558, 0x676b6a, a);
    b.box(x, y + 0.915, z, 0.614, 0.016, 0.475, 0x2a3026, a);
    b.walls.between(y - 0.079, y + 0.97).add([x, z], [x, z], 0.35, false);
  }
  // Square bypass around the service hatch by the COM entrance.
  const front = points[20],
    back = points[22];
  const right = [283.764, -291.059],
    left = [283.589, -284.16];
  const pocket = [front, right, [283.686, -287.68], left, back];
  p.slab([front, right, left, back], t.pebbled, 0.072);
  for (let j = 0; j < 4; j++) {
    if (j === 1 || j === 2) panel(pocket[j], pocket[j + 1], j === 1 ? -1 : 1);
    else {
      const a = pocket[j],
        c = pocket[j + 1],
        y = (grade(...a) + grade(...c)) / 2;
      for (const h of [0.201, 1.069]) b.line(a, c, y + h, 0.046, 0.049, zinc);
      b.walls.between(y - 0.19, y + 1.109).add(a, c, 0.033, false);
    }
    leg(...(pocket[j + 1] as [number, number]), 0);
  }
  for (let i = 1; i < points.length; i++) {
    if (i === 21 || i === 22) continue;
    const a = points[i - 1],
      c = points[i];
    const angle = -Math.atan2(c[1] - a[1], c[0] - a[0]);
    const terminal = [4, 9, 13, 16, 19, 23, 27, 31].includes(i);
    const previous = [5, 10, 14, 17, 20, 24, 28, 32].includes(i);
    const start = previous ? interpolate(a, c, 0.119) : a;
    const end = terminal ? interpolate(a, c, 0.879) : c;
    if (i === 1 || previous) leg(...(start as [number, number]), angle);
    panel(start, end, i % 2 ? -1 : 1);
    leg(...(end as [number, number]), angle);
    if (terminal) basket(...(c as [number, number]), angle);
  }
}
export function crossingSign(
  b: Build,
  x: number,
  z: number,
  a: number,
  y: number,
) {
  const at = frame(x, z, a);
  b.box(x, y + 1.339, z, 0.052, 2.821, 0.062, 0x858985, a);
  b.box(x, y + 2.106, z, 0.563, 1.115, 0.025, 0x868a89, a);
  const [u, v] = at(0, 0.047);
  b.panel(
    u,
    y + 2.106,
    v,
    0.554,
    1.114,
    a,
    (g, w, h) => {
      g.fillStyle = "#eeeee7";
      g.fillRect(0, 0, w, h);
      g.lineWidth = 3;
      g.strokeStyle = "#191d21";
      g.strokeRect(4, 4, w - 8, h * 0.67);
      g.strokeRect(4, h * 0.714, w - 8, h * 0.262);
      g.beginPath();
      g.arc(74, 27, 12, 0, 2 * PI);
      g.fillStyle = "#121820";
      g.fill();
      g.lineCap = "round";
      g.lineWidth = 12;
      for (const [x, y, X, Y] of [
        [68, 43, 57, 88],
        [67, 43, 44, 56],
        [44, 56, 32, 82],
        [66, 47, 79, 73],
        [79, 73, 95, 81],
        [56, 84, 35, 126],
        [57, 86, 72, 102],
        [72, 102, 87, 135],
      ]) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(X, Y);
        g.stroke();
      }
      g.fillRect(14, 151, w - 28, 7);
      g.font = "bold 20px Arial";
      g.textAlign = "center";
      g.fillText("STOP FOR", w / 2, h * 0.812, w - 13);
      g.fillText("PEDESTRIANS", w / 2, h * 0.927, w - 13);
    },
    128,
  );
  b.walls.between(y - 0.12, y + 2.75).add([x, z], [x, z], 0.047, false);
}
export function trailFurniture(
  b: Build,
  p: any,
  outer: (number[] | [number, number, number | undefined])[],
  grade: (x: any, z: any) => any,
  cross: (
    u: number,
    v: number,
    h?: number,
  ) => [number, number, number | undefined],
) {
  rails(b, p, outer, grade);
  for (const k of [-1, 1]) {
    const [x, z] = cross(k * 2.824, -k * 5.232);
    crossingSign(b, x, z, k < 0 ? -2.248 : 0.894, grade(x, z));
  }
  const [x, z] = cross(2.33, -4.891);
  b.pole(x, grade(x, z) + 0.581, z, 0.117, 0.974, 0x252b2f);
  b.walls
    .between(grade(x, z) - 0.096, grade(x, z) + 1.068)
    .add([x, z], [x, z], 0.067, false);
  for (const [X, Z, A] of [
    [263.76, -397.09, -1.618],
    [278.79, -420.04, -0.738],
    [284.34, -308.5, -3.119],
    [283.95, -263.01, 3.11],
  ])
    ringLamp(b, X, Z, A, grade(X, Z));
  for (const [u, v] of [
    [242.936, -347.763],
    [260.374, -367.838],
    [278.731, -391.944],
    [262.914, -311.326],
    [271.289, -281.072],
  ]) {
    const y = grade(u, v);
    turn(
      b,
      t.stone,
      u,
      y,
      v,
      [
        [-0.11, 0.314],
        [0.241, 0.252],
      ],
      6,
    );
    b.pole(u, y + 2.448, v, 0.1, 4.64, 0x2b3135);
    b.pole(u, y + 4.678, v, 0.54, 0.067, 0x35383a);
    b.pole(u, y + 4.634, v, 0.429, 0.05, 0xe7e6de);
    b.walls.between(y - 0.2, y + 4.752).add([u, v], [u, v], 0.17, false);
  }
}
