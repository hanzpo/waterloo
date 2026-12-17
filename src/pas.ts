import { rect } from "./plan.ts";
import type { Build } from "./build.ts";
import {
  plate,
  partitions,
  office,
  stepGuard,
  sign,
  liftDoor,
} from "./health-detail.ts";
import { textures as t } from "./build.ts";
import { staircase } from "./staircase.ts";
import { stairEdges } from "./levels.ts";
import {
  ground,
  bridge,
  court,
  upper,
  pasLevels,
  pasHeights,
  pasOutlines,
  patio2,
  patio3,
  openCourt,
  lanterns,
  twoRoom,
  colloquium,
  room4032,
  pasDoors,
  A,
  W,
  N,
  S,
} from "./pas-plan.ts";
import {
  activeTurns,
  pasTurns,
  star,
  stairPad,
  stairHalf,
  starWell,
} from "./pas-floor.ts";
import { pasStudies } from "./pas-study.ts";

const sea = 0x627c77,
  sand = 0xb5a693;
const outlines = (
  q: number[][],
  fn: (p: number[], b: number[], j: number) => void,
) => q.forEach((p: number[], j: number) => fn(p, q[(j + 1) % q.length], j));

function mainSlabs(b: Build) {
  for (const [i, y] of pasLevels.entries()) {
    const top = pasHeights[i] - 0.266;
    const walls = partitions(b, pasDoors, y, top);
    const holes = activeTurns(y).map((q) => q.q);
    if (i === 1) holes.push(starWell);
    if (i === 3) holes.push(openCourt);
    plate(b, pasOutlines[i], y, holes, 0.257, t.terrazzo);
    outlines(pasOutlines[i], (a: number[], c: number[]) =>
      walls.line(a, c, null, 0.239),
    );
    if (i > 1)
      outlines(openCourt, (a: number[], c: number[]) =>
        walls.line(a, c, null, 0.238),
      );
    if (i === 0) lower(b, walls);
    else if (i === 1) lectureFloor(b, walls);
    else officeFloors(b, walls, y);
    if (i > 0) {
      for (const point of [
        [-91.532, 438.528],
        [-54.271, 466.261],
        [-82.99, 433.46],
        [-49.908, 423.068],
      ]) {
        const [x, z] = point;
        b.pole(x, y + 1.786, z, 0.121, 3.584, sand);
        b.walls.between(y - 0.1, top).add(point, point, 0.119);
      }
    }
  }
  for (const d of pasDoors) {
    if (!d.internal || d.kind === "glass") continue;
    const a = d.angle;
    sign(
      b,
      d.x + Math.sin(a) * 0.154,
      d.y + 2.699,
      d.z + Math.cos(a) * 0.154,
      a,
      d.name.split(" ")[0],
      0.636,
      sea,
    );
  }
}
function stairwells(b: Build) {
  for (const shaft of pasTurns) {
    const { q, pad, p, levels, runs, width, length, depth } = shaft;
    const y0 = levels[0],
      top = pasHeights[pasLevels.indexOf(levels.at(-1)!)] - 0.283;
    const walls = partitions(b, [], y0, top);
    for (let i = 0; i < 3; i++) walls.line(q[i], q[i + 1], sand, 0.119);
    for (const run of runs) {
      plate(b, pad, run.m, [], 0.164);
      for (const f of run.flights) {
        staircase(b, f);
        stairEdges(b.walls, f, false);
      }
      const lamp = [length, length + depth].map((u) => p(u, 0.17 - width));
      b.line(
        lamp[0],
        lamp[1],
        run.m + 2.67,
        0.231,
        0.066,
        0xfff8d0,
        t.sidelight,
      );
    }
  }
  plate(b, stairPad, stairHalf, [], 0.186, t.stone);
  for (const s of star) {
    if (s.flight) {
      const f = s.flight;
      staircase(b, f);
      stairEdges(b.walls, f, false);
      // The glass guard is part of the flight. Mount the wood rail
      // on the aisle side, clear of the panels and their uprights.
      for (const side of [-1, 1]) {
        const v = (f.width / 2) * side;
        const p = (u: number, offset: number): [number, number, number] => {
          const [x, z] = f.at(u, v - side * offset);
          return [x, f.surface(u) + 0.902, z];
        };
        b.tube(p(0, 0.067), p(f.run, 0.067), 0.051, 0xd19842);
        const bays = Math.ceil(f.run / 1.31);
        for (let j = 0; j <= bays; j++) {
          const u = (j * f.run) / bays;
          b.tube(p(u, 0), p(u, 0.067), 0.019, 0x83898c);
        }
      }
    } else stepGuard(b, s.at(1.453, -0.598), s.at(1.453, 0.598), stairHalf);
    for (let i = 1; i < s.path.length; i++)
      if (!s.next || i !== 3) stepGuard(b, s.path[i - 1], s.path[i], bridge);
  }
}
// Closed banks of staff suites keep the corridor widths from each plan.
function block(
  w: ReturnType<typeof partitions>,
  l: number,
  r: number,
  n: number,
  s: number,
  m?: number,
) {
  outlines(rect(l, r, n, s), (a: number[], c: number[]) => w.line(a, c, m));
}
function lower(b: Build, w: ReturnType<typeof partitions>) {
  const { x, z, line } = w;
  z(368.55, -78.088, -72.611);
  x(-72.611, 365.541, 373.967);
  z(374.034, -72.612, -54.76);
  x(-78.022, 369.086, 371.993);
  z(372.013, -78.086, -72.707);
  for (const [l, r] of [
    [-77.989, -72.512],
    [-70.369, -54.746],
  ])
    block(w, l, r, 376.267, 405.813);
  block(w, -77.971, -72.487, 408.124, 422.132);
  block(w, -70.323, -59.441, 408.129, 422.136);
  block(w, -57.352, -43.787, 408.164, 422.114);
  x(-54.225, 387.237, 405.754);
  z(405.761, -54.225, -34.498);
  x(-78.058, 410.045, 414.321);
  x(-78.058, 416.831, 418.96);
  x(-81.286, 410.053, 419.973);
  z(420.033, -81.286, -79.292);
  x(-79.292, 420.033, 422.112);
  x(-84.219, 414.213, 417.916);
  z(417.916, -104.016, -84.219);
  x(-87.96, 418.021, 431.978);
  x(-84.219, 420.231, 426.262);
  x(-81.249, 424.013, 434.975);
  block(w, -79.314, -56.575, 424.116, 434.922);
  block(w, -81.215, -56.774, 437.116, 442.178);
  block(w, -81.151, -65.48, 442.291, 446.057);
  block(w, -81.233, -73.911, 447.786, 451.371);
  block(w, -62.421, -56.681, 444.859, 460.866);
  for (const [n, s] of [
    [424.102, 437.118],
    [437.309, 449.473],
    [449.689, 461.902],
  ])
    block(w, -54.476, -43.245, n, s);
  x(-41.313, 424.889, 459.141);
  z(459.141, -41.313, -38.372);
  for (const [z0, id] of [
    [426.445, 1228],
    [428.034, 1230],
    [430.772, 1232],
    [434.054, 1234],
    [436.118, 1236],
    [440.163, 1238],
    [444.782, 1240],
    [449.511, 1242],
    [456.319, 1244],
  ])
    office(b, -41.393, ground, z0, W, String(id), 0.969);
  for (const z0 of [424.918, 437.103, 449.41, 459.153])
    b.box(
      -42.269,
      ground + 3.643,
      z0,
      0.801,
      0.079,
      1.366,
      0xeaf1f0,
      0,
      0,
      0,
      t.sidelight,
    );
  sign(
    b,
    -43.095,
    ground + 1.951,
    431.503,
    A,
    "PAS 1229   ·   1237   ·   1241",
    2.163,
  );
  // Vehicle vestibule to the east lift and the 1118 cross corridor.
  z(468.622, -44.373, -35.034);
  z(471.22, -40.961, -35.033);
  x(-37.131, 468.622, 471.22, "glass");
  x(-41.596, 459.407, 468.571);
  x(-43.755, 465.043, 468.622);
  z(465.034, -57.952, -50.771);
  z(465.034, -46.485, -43.755);
  x(-53.332, 465.097, 471.651);
  liftDoor(b, -51.883, ground, 464.952, N);
  x(-55.882, 465.124, 471.651);
  z(468.012, -53.153, -44.638);
  x(-44.638, 468.012, 471.649);
  z(473.631, -78.347, -41.027);
  x(-41.027, 471.219, 473.631);
  z(478.16, -78.259, -31.227);
  x(-78.223, 478.16, 481.998);
  // The Arts Computing rooms and lounge meet at the diagonal corridor.
  block(w, -68.863, -62.012, 465.03, 471.802);
  block(w, -75.951, -69.089, 465.03, 471.802);
  block(w, -82.453, -76.158, 461.098, 467.33);
  x(-75.15, 460.934, 464.772);
  z(460.934, -77.865, -76.384);
  block(w, -82.453, -77.107, 468.238, 473.451);
  x(-84.181, 432.089, 454.682);
  x(-86.462, 432.068, 457.513);
  z(434.696, -101.397, -86.476);
  z(444.72, -101.346, -89.421);
  x(-89.431, 444.727, 460.916);
  line([-89.431, 460.916], [-86.775, 463.532]);
  line([-86.413, 468.991], [-82.331, 473.072]);
  sign(b, -54.644, ground + 2.272, 455.394, W, "Lecture rooms   →", 1.709);
}
function lectureFloor(b: Build, w: ReturnType<typeof partitions>) {
  const { x, z, line } = w;
  // The Arts Undergraduate Office opens into 2803 at the bridge landing.
  x(-67.547, 367.473, 411.784);
  z(367.473, -72.67, -67.547);
  z(411.784, -77.935, -67.547);
  x(-65.082, 365.444, 411.872);
  z(371.627, -65.082, -54.738);
  z(377.815, -65.082, -54.738);
  x(-62.588, 365.463, 371.627);
  x(-60.133, 371.627, 377.815);
  x(-62.429, 405.96, 414.296);
  z(405.96, -62.429, -54.709);
  z(403.193, -65.082, -54.588);
  z(405.851, -65.082, -62.571);
  x(-78.031, 412.39, 414.18);
  z(414.175, -78.025, -73.151);
  x(-73.151, 414.184, 422.096);
  x(-70.848, 414.184, 422.096);
  z(414.175, -70.848, -63.013);
  x(-63.013, 414.184, 418.775);
  z(417.928, -78.151, -73.231);
  for (let i = 0; i < 10; i++) {
    const q = 379.499 + i * 3.277;
    office(b, -67.457, bridge, q, A, String(2408 + i * 2));
    office(b, -65.179, bridge, q, W, String(2446 + i * 2), 0.934, 0xb9a68f);
  }
  sign(
    b,
    -65.237,
    bridge + 1.753,
    373.577,
    W,
    "Arts Undergraduate Office",
    1.701,
    0x9a4c31,
  );
  for (const x0 of [-70.271, -69.295])
    b.box(
      x0,
      bridge + 1.178,
      365.743,
      0.821,
      2.178,
      0.624,
      x0 < -70 ? 0xa43f38 : 0x393f45,
    );
  x(-78.036, 418.986, 422.028);
  z(422.028, -78.036, -73.151);
  z(422.028, -70.848, -43.648);
  block(w, -81.156, -43.24, 424.135, 433.934);
  z(435.997, -81.214, -58.928);
  z(439.544, -81.231, -58.937);
  x(-81.227, 435.997, 439.544);
  x(-58.937, 435.997, 439.544);
  x(-41.175, 424.598, 461.235);
  block(w, -58.767, -43.221, 436.057, 461.215);
  outlines(twoRoom, (a: number[], c: number[]) => line(a, c));
  // The 2084 and 2085 seminar rooms divide the octagonal footprint.
  outlines(lanterns[0], (a: number[], c: number[], i: number) => {
    if (i !== 7) line(a, c);
  });
  line([-80.687, 450.221], [-73.961, 443.495]);
  x(-72.572, 444.822, 449.006);
  outlines(lanterns[1], (a: number[], c: number[]) => line(a, c));
  z(461.234, -68.355, -64.366);
  x(-58.829, 445.933, 461.387);
  x(-84.243, 430.819, 453.886);
  line([-84.232, 453.887], [-81.727, 456.392]);
  line([-82.064, 459.495], [-79.541, 462.019]);
  z(465.018, -71.365, -54.01);
  z(465.018, -53.337, -50.803);
  x(-53.518, 465.089, 470.634);
  z(473.418, -79.179, -44.129);
  z(470.749, -72.807, -53.55);
  liftDoor(b, -52.198, bridge, 464.972, N);
  x(-91.274, 435.976, 454.825);
  x(-93.108, 435.976, 456.427);
  line([-93.108, 456.427], [-89.509, 460.026]);
  x(-91.274, 423.094, 433.967);
  x(-93.108, 423.094, 433.967);
  z(434.002, -91.274, -86.985);
  z(434.028, -98.918, -93.123);
  line([-89.428, 460.023], [-86.011, 463.433]);
  line([-86.707, 469.33], [-77.931, 478.191]);
  for (let i = 0; i < 4; i++)
    office(b, -43.146, bridge, 425.531 + i * 2.37, A, String(2231 + i * 2));
}
function officeFloors(b: Build, w: ReturnType<typeof partitions>, y: number) {
  const { x, z, line } = w,
    top = y === upper;
  const n = top ? 4 : 3;
  for (const [l, r] of [
    [-81.09, -69.055],
    [-66.98, -43.216],
  ])
    block(w, l, r, 424.118, 433.971);
  z(422.277, -78.183, -43.066);
  z(436.011, -81.257, -59.022);
  x(-81.257, 436.011, 439.507);
  x(-59.023, 436.011, 439.476);
  x(-41.154, 424.467, 459.853);
  block(w, -58.663, -43.271, 436.103, 456.83);
  x(-43.28, 456.868, 461.142);
  z(461.249, -56.596, -43.295);
  x(-56.567, 458.932, 461.241);
  z(465.015, -56.799, -50.825);
  z(465.015, -46.468, -45.233);
  x(-53.473, 465.089, 470.79);
  liftDoor(b, -52.094, y, 464.953, N);
  z(472.864, -77.862, -45.331);
  z(470.941, -77.941, -53.515);
  x(-84.108, 437.108, 454.721);
  x(-86.005, 435.974, 452.614);
  x(-91.408, 436.179, 455.463);
  z(446.178, -91.408, -86.006);
  z(450.755, -91.408, -86.006);
  x(-93.363, 426.209, 455.668);
  z(434.164, -91.408, -86.986);
  x(-91.408, 425.372, 434.183);
  const q = top ? room4032 : colloquium;
  outlines(q, (a: number[], c: number[]) => line(a, c));
  line([-92.988, 456.224], [-85.911, 463.301]);
  line([-86.24, 469.231], [-78.26, 477.211]);
  for (let j = 0; j < 13; j++) {
    // The fourth bay ends beside the open cross-corridor.
    const u = j === 4 ? -69.817 : -79.925 + j * 2.904;
    office(b, u, y, 424.023, N, String(n * 1000 + 206 + j));
    office(b, u, y, 433.996, S, String(n * 1000 + 287 - j));
  }
  for (let j = 0; j < 8; j++) {
    const v = 426.063 + j * 4.261;
    office(b, -41.052, y, v, A, String(n * 1000 + 229 + j * 2));
  }
  sign(
    b,
    -81.306,
    y + 1.803,
    428.094,
    W,
    top ? "Psychology   ·   04" : "Psychology   ·   03",
    1.994,
  );
}
function terraces(b: Build) {
  for (const [p, q] of [
    [
      [-84.118, 418.969],
      [-84.118, 414.218],
    ],
    [
      [-84.118, 414.218],
      [-78.169, 414.218],
    ],
    [
      [-54.52, 387.247],
      [-38.23, 387.247],
    ],
  ])
    stepGuard(b, p, q, bridge);
  b.floor(rect(-54.515, -38.201, 387.272, 403.186), bridge + 0.023, t.grass);
  b.floor(
    [
      [-49.259, 403.178],
      [-49.246, 398.719],
      [-44.073, 398.716],
      [-42.133, 403.132],
    ],
    bridge + 0.041,
    t.path,
  );
  b.floor(rect(-54.53, -40.681, 405.963, 413.675), bridge + 0.021, t.grass);

  for (const [q, y, open] of [
    [patio2, bridge, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]],
    [patio3, court, [0, 1, 2, 3, 4, 5, 6, 7]],
  ] as [number[][], number, number[]][]) {
    plate(b, q, y, [], 0.265, t.path);
    outlines(q, (a: number[], c: number[], i: number) => {
      if (
        !(open as number[]).includes(i) ||
        (Math.abs(a[1] - 482.279) < 0.02 && Math.abs(c[1] - 482.279) < 0.02)
      )
        return;
      stepGuard(b, a, c, y as number);
    });
  }
  for (const [n] of lanterns.entries()) {
    const [x, z] = n ? [-66.294, 457.91] : [-77.323, 446.864];
    for (const [u, v] of [
      [-1.82, -1.671],
      [1.806, -1.462],
      [0.088, 1.498],
    ]) {
      const X = x + u,
        Z = z + v;
      b.box(X, court + 0.796, Z, 2.182, 0.126, 0.936, 0xb98554);
      for (const k of [-1, 1]) {
        b.box(X, court + 0.479, Z + 0.732 * k, 2.013, 0.089, 0.261, 0x895330);
        b.box(X + k * 0.618, court + 0.394, Z, 0.148, 0.728, 0.627, 0x534b3f);
      }
      b.walls
        .between(court - 0.106, court + 0.833)
        .add([X - 0.993, Z], [X + 0.993, Z], 0.739, false);
    }
  }
}
export function psychology(b: Build) {
  mainSlabs(b);
  stairwells(b);
  terraces(b);
  pasStudies(b);
}
