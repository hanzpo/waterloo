import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import { textures as t } from "./build.ts";
import { planWalls } from "./plan-walk.ts";
import { layers as south } from "./columbia-hub-walls.ts";
import { layers as square } from "./columbia-square-walls.ts";
import { parkOnSlope } from "./parking-grade.ts";

// The first few trees are in the three islands facing Columbia.
// The others line the pedestrian street behind the arch.
// prettier-ignore
export const hubTrees = [
  [805.546,-459.523,1,.19,4.013],[809.82,-458.931,0,.24,.49],
  [818.183,-459.391,0,.297,1.572],[823.497,-459.349,1,.239,.919],
  [831.89,-459.218,0,.232,2.316],[839.663,-458.879,0,.269,3.854],
  [845.565,-472.892,1,.538,2.224],[844.811,-481.979,0,.518,.661],
  [811.633,-517.515,0,.314,1.376],[817.666,-517.244,1,.454,.99],
  [825.714,-518.012,0,.327,.831],[834.831,-518.136,1,.367,3.129],
  [847.736,-511.32,1,.399,2.198],[859.769,-511.641,0,.32,4.527],
  [871.558,-511.531,1,.392,1.318],[890.721,-512.176,0,.321,4.712],
  [887.316,-518.511,1,.281,.883],[897.456,-517.39,1,.388,2.426],
];

// prettier-ignore
export const hubHedges = [
  [805.317,-460.507,810.534,-460.487,6,.674],
  [816.233,-460.421,822.781,-460.38,7,.711],
  [832.427,-460.264,840.899,-460.242,10,.592],
  [806.218,-507.897,822.365,-507.214,17,.791],
  [846.315,-491.109,859.73,-491.111,12,1.11],
  [860.189,-491.188,875.277,-491.197,14,.998],
  [876.325,-491.213,895.924,-491.241,19,.931],
];
const pitch = 2.735;
const rear = -540.083;
const rowX = (i: number) => 788.34 + 0.023 * pitch * i;
export function hubBays() {
  const parked = [[], []];
  const paint = [
    0x5f6568, 0xe0e1dd, 0xc2c8c4, 0x334149, 0x4a4a4d, 0x9c503d, 0x8e989f,
    0x404357, 0x443f3b, 0xc4ccd0, 0x2e2d32,
  ];
  for (const [j, k] of [
    1, 5, 6, 8, 9, 12, 13, 17, 18, 21, 23, 24, 25, 26,
  ].entries())
    parkOnSlope(
      parked,
      j % 5 === 3 ? 1 : 0,
      rowX(k),
      rear + (k + 0.5) * pitch,
      j % 3 ? Math.PI / 2 : -Math.PI / 2,
      paint[j % paint.length],
    );
  return parked;
}

export function hubGrounds(b: Build, p: ReturnType<typeof ringPaving>) {
  planWalls(b.walls, south);
  planWalls(b.walls, square);
  const patch = (
    l: number,
    r: number,
    n: number,
    s: number,
    m = t.path,
    h = 0.019,
  ) =>
    p.slab(
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      m,
      h,
    );
  // Planted boulevard at the three sidewalk connections.
  patch(802.517, 845.961, -463.762, -460.828);
  for (const [l, r, z] of [
    [802.604, 804.7, -455.268],
    [812.317, 814.821, -455.243],
    [825.128, 828.832, -455.185],
    [842.131, 845.961, -455.104],
  ])
    patch(l, r, -460.828, z);
  for (const [l, r] of [
    [804.7, 812.317],
    [814.821, 825.128],
    [828.832, 842.131],
  ])
    patch(l, r, -460.828, -458.853, t.humus, 0.012);
  patch(841.34, 845.961, -479.838, -463.762);
  patch(841.518, 897.959, -493.203, -490.271, t.humus, 0.012);

  // West drive. Connect to the existing Lester approach at its first
  // full-width line, then follow the slight bend to the north.
  p.slab(
    [
      [792.42, -484.51],
      [791.321, -541.256],
      [791.227, -553.914],
      [801.117, -553.914],
      [801.136, -540.288],
      [801.94, -484.62],
    ],
    t.road,
    0.007,
  );
  p.slab(
    [
      [792.93, -464.1],
      [785.627, -464.116],
      [784.308, -541.194],
      [791.321, -541.256],
      [792.42, -484.51],
    ],
    t.road,
    0.008,
  );
  for (let i = 0; i <= 27; i++) {
    const z = rear + i * pitch;
    p.line([rowX(i) - 2.668, z], [rowX(i) + 2.624, z], 0.079);
  }
  p.slab(
    [
      [801.94, -484.62],
      [802.49, -464.17],
      [802.55, -464.17],
      [802.55, -484.339],
      [810.248, -484.339],
      [810.248, -493.438],
      [809.698, -493.438],
      [802.903, -500.145],
      [802.903, -503.83],
      [802.038, -506.12],
      [801.626, -506.12],
    ],
    t.path,
    0.018,
  );
  // Three short striped crossings and the tactile curb strips on the
  // service side of the shops.
  for (let i = 0; i < 10; i++) {
    const x = 793.742 + i * 0.855;
    p.line([x, -464.052], [x, -461.904], 0.39);
    if (i < 8) {
      const z = -493.448 + i * 0.853;
      p.line([799.53, z], [801.676, z], 0.395);
    }
    if (i < 6) {
      const z = -511.613 + i * 0.863;
      p.line([799.138, z], [801.19, z], 0.388);
    }
  }
  p.line([798.661, -512.094], [798.661, -506.899], 0.263, p.yellow);
  p.line([799.072, -493.852], [799.072, -487.211], 0.263, p.yellow);

  // A sawtooth of warm and cool concrete crosses the central walk.
  const clay = t.path.clone();
  clay.color.setRGB(1.062, 0.869, 0.705);
  const buff = t.path.clone();
  buff.color.setRGB(1.25, 1.098, 0.935);
  const ash = t.path.clone();
  ash.color.setRGB(0.861, 0.927, 0.984);
  patch(801.09, 900.312, -524.71, -520.468, clay);
  patch(801.472, 900.312, -507.772, -506.12, buff);
  patch(842.1, 891.756, -506.12, -504.843, t.path);
  for (let j = 0; j < 2; j++) {
    const z = j ? -514.12 : -520.468;
    const end = j ? -507.772 : -514.12;
    for (let i = 0; i < 14; i++) {
      const x = 801.302 + i * 7.072;
      const next = x + 7.072;
      const left = x + (i % 2 ? -1.2 : 1.2);
      const right = next + (i % 2 ? 1.2 : -1.2);
      const a = i ? left : 801.385;
      const c = i === 13 ? next : right;
      p.slab(
        [
          [x, z],
          [next, z],
          [c, end],
          [a, end],
        ],
        (i + j) % 2 ? buff : clay,
        0.019,
      );
    }
  }
  p.slab(
    [
      [801.345, -510.394],
      [801.345, -514.683],
      [900.301, -518.273],
      [900.301, -513.195],
    ],
    ash,
    0.024,
  );
}
