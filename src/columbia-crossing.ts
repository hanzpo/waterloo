import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import { textures as t } from "./build.ts";
import { planWalls } from "./plan-walk.ts";
import { parkOnSlope } from "./parking-grade.ts";
import { layers } from "./columbia-crossing-walls.ts";
import { crossingPlots as plots } from "./columbia-crossing-rooms.ts";

// The drive around the clipped corner tower reaches the back path of
// The Hub. Both passages through 112 and 118 are kept clear.
// prettier-ignore
export const crossingTrees=[
 [852.21,-458.314,0,.413,4.371],[850.429,-483.697,0,.79,5.63],
 [856.232,-458.613,0,.483,2.113],[870.16,-461.128,1,.365,4.761],
 [880.624,-460.031,0,.624,.694],[883.184,-487.873,0,.707,4.867],
 [901.648,-463.692,0,.332,2.3],[913.115,-463.898,1,.484,1.563],
 [913.994,-469.038,1,.402,3.624],[921.528,-462.221,0,.601,3.1],
 [926.175,-462.292,1,.727,3.76],[932.315,-484.787,0,.629,.484],
 [936.993,-459.153,0,.496,1.014],[941.714,-458.422,1,.291,3.23],
 [952.23,-461.415,1,.512,2.622],[977.315,-458.714,1,.482,1.973],
 [988.164,-458.619,0,.451,2.378],[997.497,-465.173,1,.244,3.881],
 [997.664,-476.29,1,.352,4.221],[997.026,-489.152,0,.594,1.719],
];
// prettier-ignore
export const crossingHedges=[
 [880.451,-465.183,884.941,-465.727,6,.95],
 [903.322,-466.839,903.587,-464.456,4,1.4],
 [912.811,-463.971,915.454,-466.175,6,1.571],
 [937.041,-460.588,942.072,-459.962,7,1.547],
 [951.929,-459.98,952.419,-465.952,8,1.523],
 [972.374,-459.751,979.384,-460.094,9,1.084],
 [985.376,-460.004,992.721,-460.032,9,.921],
 [993.821,-460.631,996.412,-464.179,6,.887],
 [997.191,-466.593,997.651,-476.175,10,.959],
 [902.412,-488.323,903.995,-471.423,13,1.572],
];
const stallZ = (i: number) => -463.891 - i * 2.86;
export function crossingBays() {
  const parked = [[], []];
  const paint = [
    0x353644, 0xc4c6c4, 0x8c231f, 0xd8d9db, 0x252b31, 0xc0b9af, 0x4c5054,
  ];
  for (const [j, i] of [0, 1, 2, 3, 5, 7, 8].entries()) {
    parkOnSlope(
      parked,
      j % 3 === 1 ? 1 : 0,
      968.113 - 0.09 * i,
      stallZ(i),
      j % 3 ? Math.PI / 2 : -Math.PI / 2,
      paint[j],
    );
  }
  for (const [j, i] of [1, 4, 6].entries())
    parkOnSlope(
      parked,
      j % 2,
      956.791 - 0.097 * i,
      stallZ(i),
      j % 2 ? -Math.PI / 2 : Math.PI / 2,
      paint[(j + 4) % 7],
    );
  for (const [no, x, z, colour, car] of [
    [120, -3.329, 4.718, 0x41454a, 1],
    [114, 4.192, 3.67, 0x303137, 0],
    [122, 7.455, -0.681, 0xafb4b2, 1],
  ]) {
    const frame = plots[no as keyof typeof plots];
    parkOnSlope(
      parked,
      car,
      ...(frame.point(x, z) as [number, number]),
      frame.angle + Math.PI,
      colour,
    );
  }
  return parked;
}

export function crossingGrounds(b: Build, p: ReturnType<typeof ringPaving>) {
  planWalls(b.walls, layers);
  const patch = (
    no: number,
    l: number,
    r: number,
    n: number,
    s: number,
    m = t.path,
    h = 0.017,
  ) => {
    const { point } = plots[no as keyof typeof plots];
    p.slab([point(l, n), point(r, n), point(r, s), point(l, s)], m, h);
  };
  const drive = (no: number, l: number, r: number, n: number, m = t.path) => {
    const frame = plots[no as keyof typeof plots];
    const tip = (u: number) =>
      frame.point(u, (-452.74 - frame.point(u, 0)[1]) / Math.cos(frame.angle));
    p.slab([frame.point(l, n), frame.point(r, n), tip(r), tip(l)], m, 0.012);
  };
  // Older driveways and the shared garage and side entrance walk.
  drive(122, 5.16, 9.827, -7.963);
  patch(122, -1.889, 5.16, 1.563, 2.391);
  drive(120, -6.205, 0.493, -0.031);
  drive(118, -5.288, -2.104, -21.116, t.road);
  patch(118, -5.084, 4.618, -28.067, -20.552, t.road, 0.009);
  patch(118, -1.968, 0.273, -0.941, 6.593);
  patch(118, 0.269, 4.655, 0.218, 3.155, t.humus, 0.018);
  patch(118, -3.85, 4.678, 3.155, 4.563);
  drive(116, 7.766, 10.971, -15.409);
  patch(116, 4.268, 7.766, -1.136, 0.34);
  patch(116, 2.516, 7.766, -15.643, -10.084);
  drive(114, 2.331, 6.484, -0.033);
  patch(114, 0.496, 2.342, 0.397, 2.297);
  drive(112, 2.531, 5.69, -21.385, t.road);
  patch(112, -6.123, 5.693, -27.983, -21.385, t.road, 0.01);
  patch(112, -1.906, 2.517, 2.492, 6.429);
  for (let i = 0; i < 10; i++) {
    const u = 2.591 + i * 0.308;
    p.line(
      plots[112].point(u, -0.341),
      plots[112].point(u + 0.099, -0.64),
      0.132,
      p.yellow,
      0.029,
    );
  }
  // Main Columbia Crossing entrance and the two rows of parking stalls.
  patch(110, -3.87, 0.298, -0.782, 5.241);
  patch(110, -11.363, -4.041, 0.24, 2.397, t.humus, 0.009);
  patch(110, 0.668, 8.172, 0.133, 2.256, t.humus, 0.009);
  p.slab(
    [
      [953.084, -488.947],
      [970.051, -489.457],
      [971.112, -460.639],
      [954.023, -460.125],
    ],
    t.road,
    0.009,
  );
  p.slab(
    [
      [959.183, -460.638],
      [965.375, -460.682],
      [965.573, -452.84],
      [959.472, -452.86],
    ],
    t.road,
    0.011,
  );
  p.slab(
    [
      [966.48, -493.18],
      [968.116, -493.193],
      [968.268, -489.336],
      [964.668, -488.347],
      [962.057, -486.688],
      [961.282, -487.92],
      [966.311, -490.585],
    ],
    t.path,
    0.019,
  );
  for (let i = 0; i <= 9; i++) {
    const z = stallZ(i) + 1.43;
    for (const x of [956.791 - 0.097 * i, 968.113 - 0.09 * i])
      p.line([x - 2.507, z + 0.062], [x + 2.455, z - 0.062], 0.08);
  }
}
