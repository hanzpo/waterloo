import type { ringPaving } from "./ring-paving.ts";
import { textures as t, PI } from "./build.ts";
import {
  rampCrossing,
  e5Crossing,
  plazaCrossing,
  ringSteps,
} from "./east-grade.ts";
import { crossingFrame } from "./track-crossings.ts";
import { interpolate } from "./ring-paving.ts";

// Use the corners of the actual sloping crossing tables. The four
// approaches run on different bearings from the railway and each other.
export function landing(site: number[], side: number): [number[], number[]] {
  const { at } = crossingFrame(site);
  const u = (side * site[4]) / 2;
  return [at(u, -site[3] / 2), at(u, site[3] / 2)];
}

// West and east edges followed by paint position at each change in
// alignment. Survey and aerial are a better fit than a fixed offset,
// especially at the fan off the south ramp and at the bridge piers.
// prettier-ignore
const station=[
 [-163.543,292.844,296.383,294.577],
 [-161.08,293.3,296.896,295.081],
 [-153.76,294.513,298.024,296.327],
 [-149.412,294.756,298.254,296.53],
 [-140.32,294.671,298.172,296.49],
 [-135.997,294.891,298.389,296.707],
 [-130.82,295.421,298.91,297.208],
 [-122.61,296.42,299.96,298.248],
 [-109.47,298.594,302.112,300.31],
 [-99.27,300.773,304.353,302.57],
 [-91.03,302.99,306.613,304.779],
 [-82.471,305.412,309.027,307.214],
 [-80.03,306.106,309.661,307.861],
 [-74.412,307.43,310.988,309.18],
 [-73.44,307.628,311.149,309.344],
 [-57.75,310.493,313.991,312.317],
 [-48.899,312.597,316.15,314.395],
 [-42.18,313.978,317.596,315.829],
 [-38.062,314.941,318.457,316.77],
];
// prettier-ignore
const bridge=[
 [-25.032,317.108,320.707,318.938],
 [-21.02,318.082,321.59,319.872],
 [-13.61,319.706,323.332,321.536],
 [-10.231,320.418,323.968,322.178],
 [1.09,322.691,326.274,324.49],
 [9.879,324.624,328.239,326.43],
 [17.621,326.77,330.362,328.632],
 [23.74,328.643,332.344,330.515],
];
// prettier-ignore
const south=[
 [42.612,334.596,338.203,336.467],
 [45.38,335.432,339.122,337.295],
 [52.36,338.023,341.798,339.904],
 [64.76,342.551,346.251,344.417],
 [70.61,345.228,348.591,346.91],
];
const edge = (rows: number[][], i: number) =>
  rows.map(([z, ...xs]) => [xs[i], z]);
const mid = (a: number[], c: number[]) => interpolate(a, c, 0.5);
export function laurelTrail(p: ReturnType<typeof ringPaving>) {
  const asphalt = (ring: number[][] | (number[] | undefined)[]) =>
    p.slab(ring, t.road, 0.021);
  const pad = (ring: number[][]) => p.slab(ring, t.path, 0.037);
  const stripe = (line: number[][]) => p.stripe(line, 0.083, p.yellow, 0.034);
  function reach(
    rows: number[][],
    first?: number[][],
    last?: number[][],
  ): [number[][], number[][]] {
    const w = edge(rows, 0),
      e = edge(rows, 1);
    p.band(w, e, t.road, 0.021);
    if (first) asphalt([...first, e[0], w[0]]);
    if (last) asphalt([w.at(-1), e.at(-1), last[1], last[0]]);
    stripe([
      ...(first ? [mid(...(first as [number[], number[]]))] : []),
      ...edge(rows, 2),
      ...(last ? [mid(...(last as [number[], number[]]))] : []),
    ]);
    return [w, e];
  }
  // Laurel Trail curves into the north sidewalk. At the other fork
  // there is a small triangular planting bed beside the mast.
  reach([
    [-234.78, 286.731, 290.29, 288.514],
    [-211.84, 288.451, 291.933, 290.183],
    [-201.37, 289.727, 293.186, 291.431],
    [-196.611, 290.437, 293.918, 292.188],
  ]);
  pad([
    [290.437, -196.611],
    [293.918, -196.611],
    [293.667, -194.356],
    [293.251, -192.014],
    [291.725, -193.062],
    [289.676, -192.164],
    [288.614, -191.785],
    [289.868, -194.311],
  ]);
  pad([
    [284.981, -170.308],
    [290.871, -170.317],
    [294.892, -167.352],
    [295.966, -165.747],
    [296.383, -163.543],
    [292.844, -163.543],
    [291.972, -164.984],
    [290.301, -166.651],
  ]);
  const { crest, north, south: bottom } = ringSteps;
  const nw = [crest, north],
    ne = [318.834, -35.332],
    sw = [316.486, -28.26],
    se = [320.077, -28.281];
  const [, east] = reach(station, undefined, [nw, ne]);
  const [r0, r1] = landing(rampCrossing, -1);
  pad([
    east[11],
    [311.135, -81.267],
    [313.632, -81.228],
    r0,
    r1,
    [312.754, -76.018],
    east[13],
    east[12],
  ]);
  // At E5, the joint runs along the top landing of the steps. Keep
  // the concrete flush with the toes of the gates on both sides.
  const [e0, e1] = landing(e5Crossing, -1);
  pad([nw, ne, [322.215, -35.465], e0, e1, se, sw, [crest, bottom]]);
  reach(bridge, [sw, se]);
  // The width under the curved E3 skywalk includes the turn from
  // Ring Road as well as the path over to the Plaza. The gap between
  // these two concrete returns is a grass triangle, not a paved apron.
  const [w0, w1] = landing(plazaCrossing, -1);
  pad([
    [328.643, 23.74],
    [332.344, 23.74],
    [334.321, 29.863],
    [336.447, 33.372],
    w0,
    w1,
    [339.13, 40.817],
    [338.203, 42.612],
    [334.596, 42.612],
    [333.005, 37.444],
    [331.734, 34.324],
    [329.773, 32.378],
    [328.572, 31.247],
    [327.987, 31.474],
    [326.747, 27.93],
    [327.891, 27.713],
    [328.891, 26.567],
  ]);
  const [d0, d1] = landing(plazaCrossing, 1);
  pad([
    d0,
    [357.878, 32.403],
    [360.148, 32.241],
    [363.571, 33.684],
    [363.424, 36.912],
    [361.282, 36.978],
    d1,
  ]);
  reach(south);
  // North and south painted pairs face the direction of travel.
  for (const [x, z, a] of [
    [292.573, -199.554, PI + 0.135],
    [294.038, -161.26, 0.135],
    [336.804, 45.652, 0.359],
  ]) {
    p.decal(x, z, a, 1.287, 3.209, 3);
    const c = Math.cos(a),
      s = Math.sin(a);
    const pt = (u: number, v: number): [number, number] => [
      x + c * u + s * v,
      z - s * u + c * v,
    ];
    p.line(pt(0, 1.883), pt(0, 2.767), 0.135, p.white, 0.041);
    p.slab([pt(-0.264, 2.707), pt(0.264, 2.707), pt(0, 3.127)], p.white, 0.042);
  }
}
