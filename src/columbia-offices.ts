import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import type { MeshStandardMaterial } from "three";
import { textures as t } from "./build.ts";
import { planWalls } from "./plan-walk.ts";
import { layers } from "./columbia-offices-walls.ts";
import { columbiaSteps } from "./columbia-rooms.ts";
import { eastGrade } from "./east-grade.ts";
import { parkOnSlope } from "./parking-grade.ts";

// Street trees sit on the narrow lawns between the offices and Columbia.
// prettier-ignore
export const officeTrees = [
  [463.72,-464.391,0,.503,2.66], [472.85,-464.21,1,.453,.53],
  [483.45,-464.286,0,.462,3.58], [500.02,-469.156,1,.502,.146],
  [497.861,-482.713,0,.685,1.123], [502.33,-493.112,1,.514,3.572],
  [519.88,-487.871,0,.518,.768], [543.3,-464.1,0,.584,1.93],
  [550.46,-463.88,1,.593,1.31], [566.468,-465.618,0,.619,4.169],
  [575.87,-503.61,0,.843,.441], [574.193,-508.66,2,.709,1.766],
  [573.03,-514.915,2,.754,1.717], [573,-531.241,0,.761,3.088],
  [573.2,-544.034,0,.652,.834], [607.17,-527.14,0,.653,.592],
  [608.412,-540.433,1,.663,3.726], [618.486,-523.54,0,.284,1.43],
  [661.91,-479.163,0,.583,1.442], [668.56,-461.311,1,.51,1.64],
  [676.982,-461.642,0,.484,1.533], [684.42,-461.77,1,.484,.36],
  [691.647,-461.117,0,.463,.695], [715.017,-460.198,1,.434,.414],
];

// prettier-ignore
export const officeHedges = [
  [468.631,-461.829,471.488,-462.379,4,.829],
  [469.059,-462.654,471.368,-462.761,5,.646],
  [481.816,-466.436,486.361,-466.185,7,.847],
  [524.623,-466.354,527.916,-465.11,5,.839],
  [537.651,-465.547,540.643,-464.999,5,1.023],
  [524.741,-465.252,528.252,-464.655,4,.78],
  [536.809,-464.949,540.541,-465.453,6,.943],
  [544.321,-465.293,548.156,-465.151,5,.941],
  [552.432,-465.94,558.532,-465.866,6,.819],
  [568.496,-478.514,568.661,-486.476,8,.602],
  [612.614,-524.56,616.534,-524.242,5,.86],
  [665.428,-470.11,665.28,-480.133,8,.818],
  [666.149,-462.754,670.742,-462.624,6,.882],
  [680.813,-462.794,686.533,-462.462,7,.843],
  [689.045,-462.862,693.774,-462.856,6,.774],
];

function stoop(
  b: Build,
  {
    x,
    z,
    r,
    landing = r,
    y,
    top,
    run,
    tread,
    rise,
    length,
  }: {
    x: number;
    z: number;
    r: number;
    landing?: number;
    y: number;
    top: number;
    run: number;
    tread: number;
    rise: number;
    length: number;
  },
) {
  const edge = (v: number, height?: number, half = r) =>
    [x - half, x + half].map((u) => [
      u,
      height ?? eastGrade(u, z + v)! + 0.053,
      z + v,
    ]);
  const face = (
    points: number[][],
    material: MeshStandardMaterial,
    uv = points.map(([a, , c]) => [a, c]),
  ) => b.face(points, material, uv, [0, 2, 1, 0, 3, 2]);
  function panel(a: number[][], c: number[][]) {
    face([a[0], a[1], c[1], c[0]], t.path);
    for (const side of [0, 1]) {
      const i = a[side],
        j = c[side];
      const low = ([u, , v]: number[]): [number, number, number] => [
        u,
        eastGrade(u, v)! - 0.086,
        v,
      ];
      const sideWall = [i, j, low(j), low(i)];
      if (!side) sideWall.reverse();
      face(
        sideWall,
        t.stone,
        sideWall.map(([, y, z]) => [z, y]),
      );
    }
  }
  let high = edge(run, top);
  const lip = edge(run, top, landing);
  panel(edge(0, y, landing), lip);
  if (landing > r) {
    const base = ([u, , v]: number[]): [number, number, number] => [
      u,
      eastGrade(u, v)! - 0.086,
      v,
    ];
    for (const [a, c] of [
      [lip[0], high[0]],
      [high[1], lip[1]],
    ]) {
      const wing = [a, c, base(c), base(a)];
      face(
        wing,
        t.stone,
        wing.map(([x, y]) => [x, y]),
      );
    }
  }
  for (let k = 0; k < 3; k++) {
    const d = run + tread * (k + 0.5);
    const a = edge(d, top - k * rise),
      c = edge(d, top - (k + 1) * rise);
    panel(high, a);
    const riser = [a[0], a[1], c[1], c[0]];
    face(
      riser,
      t.stone,
      riser.map(([x, y]) => [x, y]),
    );
    high = c;
  }
  const foot = edge(run + 3 * tread, top - 3 * rise);
  panel(high, foot);
  panel(foot, edge(length));
}

// A row is shared by the parking line painter and the vehicle batch.
// The last list identifies occupied spaces from the orthophoto.
// prettier-ignore
const lots: [number, number, number, number, number, number[]][]=[
  [506.521,-503.613,6,2.699,0,[0,2,3,5]],
  [506.521,-509.563,6,2.699,Math.PI,[1,4]],
  [506.521,-520.387,6,2.699,0,[0,2,5]],
  [506.521,-526.224,6,2.699,Math.PI,[0,3,4]],
  [508.141,-470.072,5,2.647,0,[1,3]],
  [609.174,-506.232,9,2.842,0,[2,4,6]],
  [609.174,-518.409,5,2.842,Math.PI,[0,3,4]],
  [627.473,-518.407,3,2.842,Math.PI,[0,1]],
  [667.132,-497.586,17,2.787,0,[0,2,5,10,14]],
  [668.37,-540.415,17,2.757,Math.PI,[2,5,6,9,13,16]],
  [669.429,-534.607,10,2.79,Math.PI/2,[0,3,5,8]],
  [683.312,-534.607,10,2.79,-Math.PI/2,[0,2,3,6,9]],
  [688.828,-534.607,10,2.79,Math.PI/2,[1,6,7,9]],
  [702.598,-534.607,10,2.79,-Math.PI/2,[0,2,5,9]],
  [708.197,-534.607,10,2.79,Math.PI/2,[3,5,6,9]],
];

export function officeParking() {
  const parked = [[], []];
  const paint = [
    0x7e3029, 0x424648, 0xb2b2a9, 0x313536, 0xbfc1c3, 0x535965, 0x253752,
    0xd3d3cd,
  ];
  let j = 1;
  for (const [x, z, , pitch, a, cars] of lots) {
    for (const k of cars) {
      const v = (k + 0.5) * pitch;
      const along = Math.abs(Math.sin(a)) > 0.5;
      parkOnSlope(
        parked,
        j % 3 === 0 ? 1 : 0,
        x + (along ? 0 : v),
        z + (along ? v : 0),
        a,
        paint[j++ % paint.length],
      );
    }
  }
  return parked;
}

export function officeGrounds(b: Build, p: ReturnType<typeof ringPaving>) {
  planWalls(b.walls, layers);
  for (const entry of columbiaSteps) stoop(b, entry);
  const pad = (a: number, c: number, i: number, j: number, path = false) =>
    p.slab(
      [
        [a, i],
        [c, i],
        [c, j],
        [a, j],
      ],
      path ? t.path : t.road,
      path ? 0.019 : 0.008,
    );
  // 160 and 156 share the service drive. The visitor lot stops short
  // of the planted bed on the south side of the workshop.
  pad(487.144, 522.491, -540.416, -493.84);
  pad(469.311, 496.242, -566.324, -540.416);
  pad(469.311, 487.144, -540.416, -535.183);
  pad(488.391, 495.326, -493.84, -464.539);
  pad(495.326, 507.929, -478.727, -473.822);
  pad(507.929, 521.683, -485.167, -466.862);
  pad(502.78, 507.662, -593.12, -540.416);
  pad(522.481, 529.429, -493.805, -479.288);
  pad(462.611, 464.424, -488.911, -468.986);
  pad(460.511, 487.144, -535.183, -530.217);
  pad(468.816, 473.781, -468.752, -467.249, true);
  pad(477.33, 488.748, -468.703, -466.624, true);
  pad(521.631, 523.788, -466.901, -464.37, true);
  pad(534.044, 563.798, -468.134, -466.363, true);
  // Recessed 368 Phillip parking, with a single driveway to Phillip.
  pad(603.278, 635.988, -521.248, -503.029);
  for (let i = 0; i < 9; i++) {
    const z = -515.846 + i * 1.071;
    p.line([600.984, z], [602.877, z], 0.312, p.white, 0.031);
  }
  pad(635.988, 662.714, -507.745, -503.036);
  pad(656.592, 662.714, -542.632, -507.745);
  pad(603.114, 662.714, -548.486, -542.637);
  pad(614.144, 639.376, -525.314, -523.528, true);
  pad(637.643, 639.481, -523.528, -507.791, true);
  // The north parking field returns to a narrow drive along 140.
  pad(665.284, 723.058, -544.389, -491.586);
  pad(719.047, 729.124, -491.586, -478.502);
  pad(723.058, 729.619, -544.389, -491.586);
  pad(729.619, 780.68, -544.389, -527.143);
  pad(666.264, 692.466, -464.548, -462.942, true);
  pad(709.613, 719.097, -464.493, -462.923, true);
  for (const [l, r, n, s] of [
    [467.812, 472.681, -463.116, -461.348],
    [523.788, 528.905, -466.917, -464.373],
    [535.781, 541.682, -466.364, -464.097],
    [543.441, 548.997, -466.363, -464.423],
    [551.816, 559.291, -466.363, -464.733],
    [612.178, 617.892, -525.131, -523.225],
    [664.394, 665.955, -482.248, -465.672],
    [666.124, 671.119, -462.941, -461.856],
    [679.869, 686.938, -462.941, -461.973],
  ])
    p.slab(
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      t.humus,
      0.012,
    );
  for (const [x, z, n, pitch, a] of lots) {
    const east = Math.abs(Math.sin(a)) > 0.5;
    for (let i = 0; i <= n; i++) {
      const d = i * pitch;
      if (east) p.line([x - 2.581, z + d], [x + 2.581, z + d], 0.081, p.white);
      else p.line([x + d, z - 2.581], [x + d, z + 2.581], 0.081, p.white);
    }
  }
  p.decal(520.022, -470.34, 0, 1.17, 1.264, 2);
  p.decal(624.134, -506.193, 0, 1.18, 1.297, 2);
}
