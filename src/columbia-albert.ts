import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import { textures as t } from "./build.ts";
import { planWalls } from "./plan-walk.ts";
import { layers } from "./columbia-albert-walls.ts";
import { albertPoint as point } from "./columbia-albert-rooms.ts";
import { parkOnSlope } from "./parking-grade.ts";

// Young pears along Albert and the raised beds on the pedestrian walk.
// prettier-ignore
export const albertTrees = [
  [931.71,-503.65,1,.247,1.94],[942.247,-503.663,0,.344,2.126],
  [946.531,-508.53,1,.319,3.14],[958.735,-509.36,0,.296,1.618],
  [972.451,-502.69,1,.291,.747],[970.55,-496.074,1,.337,2.25],
  [906.36,-498.776,0,.286,.671],[913.263,-515.04,1,.389,1.391],
  [999.41,-495.367,0,.305,.516],[999.729,-498.418,0,.273,2.978],
  [999.567,-516.414,1,.339,4.137],[999.565,-519.686,0,.31,2.596],
  [998.15,-536.378,1,.805,1.511],[991.831,-536.273,0,.524,4.395],
  [984.078,-536.265,0,.737,3.987],[971.876,-536.658,1,.466,.855],
  [966.197,-535.174,0,.417,3.946],[952.794,-536.367,1,.399,1.936],
  [926.351,-535.864,0,.462,2.732],[911.894,-539.274,1,.573,2.197],
].map(([x,z,...rest])=>[...point(x,z),...rest]);

// prettier-ignore
export const albertHedges = [
  [925.125,-491.837,944.985,-492.15,18,.856],
  [960.74,-492.525,965.447,-492.647,6,.958],
  [971.195,-537.176,982.693,-537.31,9,1.309],
  [984.864,-537.12,990.656,-537.32,6,1.209],
  [925.638,-534.623,937.347,-534.921,11,1.93],
  [965.54,-536.55,970.23,-536.609,5,1.017],
];
const pitch = 2.746;
const north = -557.984,
  south = -542.741;
const rear = (i: number, z: number): [number, number] => [
  912.524 + pitch * (i + 0.5),
  z - i * 0.036,
];
export function albertBays() {
  const parked = [[], []];
  const paint = [0xe0dcd7, 0x485069, 0x494844, 0x8a3a24, 0xcbcbc9, 0x525255];
  for (const [j, k] of [
    2, 4, 6, 7, 10, 11, 13, 16, 20, 21, 23, 26, 27,
  ].entries()) {
    parkOnSlope(
      parked,
      j % 3 === 1 ? 1 : 0,
      ...rear(k, j % 4 === 0 ? south : north),
      j % 2 ? Math.PI + 0.013 : 0.013,
      paint[j % paint.length],
    );
  }
  return parked;
}

export function albertGrounds(b: Build, p: ReturnType<typeof ringPaving>) {
  planWalls(b.walls, layers);
  const clay = t.path.clone();
  clay.color.setRGB(1.062, 0.869, 0.705);
  const sand = t.path.clone();
  sand.color.setRGB(1.25, 1.098, 0.935);
  const ash = t.path.clone();
  ash.color.setRGB(0.861, 0.927, 0.984);
  const patch = (
    l: number,
    r: number,
    n: number,
    s: number,
    m = t.path,
    h = 0.019,
  ) => p.slab([point(l, n), point(r, n), point(r, s), point(l, s)], m, h);
  const west = 919.555,
    east = 979.129;
  // Rejoin the west plaza on two different axes as the walk climbs.
  p.slab(
    [
      [900.312, -524.71],
      point(west, -525.344),
      point(west, -511.792),
      [900.312, -520.468],
    ],
    clay,
    0.019,
  );
  p.slab(
    [
      [900.312, -520.468],
      point(west, -511.792),
      point(west, -500.456),
      [900.312, -506.12],
    ],
    sand,
    0.019,
  );
  p.slab(
    [
      [898.15, -506.12],
      [900.312, -506.12],
      point(west, -500.456),
      point(west, -493.67),
      [898.15, -493.2],
    ],
    clay,
    0.019,
  );
  p.slab(
    [
      [900.301, -518.273],
      point(west, -507.965),
      point(west, -503.915),
      [900.301, -513.195],
    ],
    ash,
    0.024,
  );
  patch(west, east, -513.096, -509.766, clay);
  patch(west, east, -502.694, -499.274, clay);
  patch(965.692, east, -499.274, -493.67, sand);
  patch(west, 920.39, -499.274, -493.67, sand);
  const run = (east - west) / 9;
  for (let i = 0; i < 9; i++) {
    const a = west + i * run,
      c = a + run;
    const turn = i % 2 ? 1.109 : -1.109;
    p.slab(
      [
        point(a, -509.766),
        point(c, -509.766),
        point(i === 8 ? east : c + turn, -502.694),
        point(i === 0 ? west : a - turn, -502.694),
      ],
      i % 2 ? sand : clay,
      0.019,
    );
  }
  patch(west, east, -507.965, -503.915, ash, 0.024);
  patch(east, 996.893, -511.394, -500.697, sand);
  patch(996.893, 1000.988, -521.94, -493.782);
  patch(995.415, 996.893, -522.019, -511.394);
  patch(995.415, 996.893, -500.697, -493.768);
  patch(998.61, 1000.988, -499.015, -494.184, t.humus, 0.023);
  patch(998.61, 1000.988, -520.877, -515.521, t.humus, 0.023);
  patch(920.39, 965.692, -493.67, -491.211, t.humus, 0.008);
  // The service driveway and garage apron cross the outer walk at grade.
  patch(995.36, 1006.95, -531.82, -522.591, t.road, 0.009);
  patch(1000.988, 1006.95, -511.394, -500.697, t.path, 0.022);
  patch(1000.988, 1004.66, -517.723, -515.593, t.path, 0.022);
  patch(1000.988, 1004.66, -496.235, -494.076, t.path, 0.022);
  // Keep the existing through drive. The rear stalls run approximately
  // north-south, along the private road rather than the skewed towers.
  p.slab(
    [
      [905.1, -558.5],
      [909.081, -560.43],
      [991.377, -561.376],
      [991.595, -540.956],
      [909.378, -539.855],
      [905.369, -541.411],
    ],
    t.road,
    0.007,
  );
  for (let i = 0; i <= 28; i++) {
    const x = 912.524 + pitch * i;
    for (const v of [north, south]) {
      const z = v - i * 0.036;
      p.line([x - 0.036, z - 2.429], [x + 0.036, z + 2.443], 0.081);
    }
  }
}
