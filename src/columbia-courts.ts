import type { ParkedPose } from "./types.ts";
import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import {
  bataviaGrounds,
  bataviaTrees,
  bataviaHedges,
} from "./columbia-batavia.ts";
import {
  crossingGrounds,
  crossingTrees,
  crossingHedges,
} from "./columbia-crossing.ts";
import { albertGrounds, albertTrees, albertHedges } from "./columbia-albert.ts";
import { hubGrounds, hubTrees, hubHedges } from "./columbia-hub.ts";
import { homeGrounds, homeTrees, homeHedges } from "./columbia-homes.ts";
import { textures as t } from "./build.ts";
import { planWalls } from "./plan-walk.ts";
import {
  officeGrounds,
  officeTrees,
  officeHedges,
} from "./columbia-offices.ts";
import { columbiaAprons } from "./columbia-rooms.ts";
import { layers } from "./columbia-station-walls.ts";
import { shopApron } from "./university-residences.ts";
import { parkOnSlope } from "./parking-grade.ts";
import { eastGrade } from "./east-grade.ts";

export const columbiaTrees = [
  ...hubTrees,
  ...albertTrees,
  ...crossingTrees,
  ...bataviaTrees,
  ...homeTrees,
  ...officeTrees,
  [630.46, -462.45, 0, 0.304, 2.737],
  [643.12, -462.18, 1, 0.326, 1.628],
  [608.19, -499.78, 0, 0.554, 0.712],
  [615.37, -501.21, 1, 0.482, 2.37],
  [639.54, -500.68, 0, 0.424, 1.42],
  [571.76, -475.69, 0, 0.607, 1.09],
  [571.14, -466.82, 1, 0.528, 2.13],
];

export function columbiaShrubs() {
  const shrubs: ParkedPose[] = [];
  for (const [x, z, x1, z1, n, scale] of [
    ...hubHedges,
    ...albertHedges,
    ...crossingHedges,
    ...bataviaHedges,
    ...homeHedges,
    ...officeHedges,
    [608.05, -466.71, 609.19, -464.24, 4, 0.86],
    [609.43, -463.94, 614.04, -461.92, 6, 0.91],
    [609.43, -466.14, 610.79, -471.97, 6, 0.57],
    [623.09, -434.28, 628.24, -434.21, 6, 0.63],
  ])
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      const u = x + f * (x1 - x) + 0.124 * Math.sin(3 * i);
      const v = z + f * (z1 - z) + 0.111 * Math.cos(3 * i);
      shrubs.push([
        u,
        v,
        1.381 * i,
        scale * (1 - 0.065 * (i % 3)),
        null,
        eastGrade(u, v)! + 0.017,
      ]);
    }
  return shrubs;
}

// The corresponding footprint stays available to the campus map.
export function columbiaSite([x, z]: number[]) {
  return (
    (z < -390 &&
      (x === 464.44 || x === 621.04 || x === 637.52 || x === 662.6)) ||
    (x === 722.45 && z === -384.11) ||
    (x === 724.18 && z === -314.01) ||
    (x === 729.62 && z === -305.06) ||
    (x === 745.94 && z === -274.17)
  );
}

function northDrive({
  band,
  slab,
  curb,
  line,
  stripe,
  white,
  yellow,
}: ReturnType<typeof ringPaving>) {
  // The concrete gutters narrow toward the continuation of Phillip.
  const west = [
    [589.3, -561],
    [584.33, -534.6],
    [583.16, -506.8],
    [583.14, -489.95],
  ];
  const east = [
    [597.3, -561],
    [600.5, -534.6],
    [600.24, -506.8],
    [600.27, -489.95],
  ];
  band(west, east, t.road, 0.013);
  band(
    [
      [587.25, -561],
      [582.28, -534.6],
      [581.09, -506.8],
      [581.07, -489.95],
    ],
    west,
    t.path,
    0.021,
  );
  band(
    east,
    [
      [599.58, -561],
      [603.07, -534.6],
      [603.42, -506.8],
      [603.45, -489.95],
    ],
    t.path,
    0.021,
  );
  curb(west, -1);
  curb(
    [
      [597.3, -561, 0.04],
      [600.5, -534.6],
      [600.18, -518.05],
      [600.2, -516.06, 0.04],
    ],
    1,
  );
  curb(
    [
      [600.21, -506.88, 0.04],
      [600.24, -504.12],
      [600.24, -498.92],
      [600.25, -496.94, 0.04],
    ],
    1,
  );
  stripe(
    [
      [593.29, -560.75],
      [591.36, -528.77],
      [590.93, -489.91],
    ],
    0.11,
    yellow,
  );
  line([588.34, -489.85], [588.42, -502.64], 0.117);
  stripe(
    [
      [586.26, -528.27],
      [585.99, -489.91],
    ],
    0.109,
    white,
  );
  stripe(
    [
      [598.1, -535.39],
      [597.58, -489.89],
    ],
    0.112,
    white,
  );
  stripe(
    [
      [599.82, -532.38],
      [599.72, -489.86],
    ],
    0.111,
    white,
  );
  slab(
    [
      [603.45, -489.95],
      [603.35, -494.55],
      [610.01, -495.78],
      [614.34, -497.82],
      [635.86, -497.92],
      [635.86, -499.47],
      [653.45, -499.48],
      [658.55, -478.47],
      [615.18, -479.21],
      [611.79, -478.65],
      [608.25, -479.16],
      [603.67, -481.45],
    ],
    t.road,
    0.007,
  );
}

function garageLot({
  line,
  slab,
  yellow,
  white,
  decal,
}: ReturnType<typeof ringPaving>) {
  for (const x of [657.27, 659.95, 662.63, 665.31, 667.99])
    line([x, -435.49], [x, -430.34], 0.085, yellow);
  for (const [x, d] of [
    [654.59, -1],
    [671.69, 1],
  ]) {
    const z = -432.46;
    slab(
      [
        [x - 0.49, z],
        [x, z + d * 0.955],
        [x + 0.49, z],
        [x + 0.128, z],
        [x + 0.127, z - d * 1.22],
        [x - 0.127, z - d * 1.22],
        [x - 0.128, z],
      ],
      yellow,
      0.026,
    );
  }
  for (const x of [
    615.69, 618.39, 621.09, 623.79, 626.49, 629.19, 631.89, 634.59,
  ])
    line([x, -398.27], [x, -403.38], 0.081, white);
  decal(617.04, -401.16, Math.PI, 1.13, 1.305, 2);
  for (const z of [-489.33, -486.57, -483.81, -481.05, -478.29])
    line([652.09, z], [657.32, z], 0.086, white);
}
export function columbiaCourts(b: Build, p: ReturnType<typeof ringPaving>) {
  planWalls(b.walls, layers);
  for (const { y, apron, r, length } of columbiaAprons)
    shopApron(b, apron, -r, r, y, length);
  officeGrounds(b, p);
  homeGrounds(b, p);
  hubGrounds(b, p);
  albertGrounds(b, p);
  crossingGrounds(b, p);
  bataviaGrounds(b, p);
  northDrive(p);
  garageLot(p);
  for (const [x, z, w, d] of [
    [626.55, -433.21, 2.38, 5.21],
    [626.55, -427.68, 2.38, 5.21],
    [626.55, -421.86, 2.38, 5.21],
    [624.34, -474.021, 5.21, 2.38],
    [633.324, -474.021, 5.21, 2.38],
    [642.411, -474.021, 5.21, 2.38],
  ])
    b.contact(x, z, w, d, eastGrade(x, z)! + 0.032);
  const drain = t.painted.clone();
  drain.color.setHex(0x4a4641);
  for (const [x, z] of [
    [639.42, -425.64],
    [650.81, -429.31],
    [624.13, -466.75],
    [651.23, -471.18],
  ]) {
    p.line([x - 0.418, z], [x + 0.418, z], 0.684, drain, 0.017);
    for (let i = -4; i <= 4; i++) {
      const u = x + 0.085 * i;
      p.line([u, z - 0.284], [u, z + 0.284], 0.031, t.zinc, 0.022);
    }
  }
}

export function columbiaBays() {
  const parked = [[], []];
  for (const row of [
    [1, 658.59, -432.67, Math.PI, 0x393b39],
    [0, 661.29, -432.76, 0, 0x974138],
    [1, 663.97, -432.67, Math.PI, 0xc5c9ce],
    [0, 619.76, -400.87, 0, 0x354150],
    [1, 622.44, -400.91, Math.PI, 0x713437],
    [0, 633.18, -400.81, 0, 0xaaa698],
    [0, 623.76, -427.68, Math.PI, 0x303c41],
    [1, 654.78, -485.19, -Math.PI / 2, 0x443534],
    [0, 654.65, -479.67, Math.PI / 2, 0x606465],
    [1, 642.44, -471.68, Math.PI / 2, 0x8d4031],
  ] satisfies [number, number, number, number, number][])
    parkOnSlope(parked, ...row);
  return parked;
}
