import type { ringPaving } from "./ring-paving.ts";
import { westmountSections as sections } from "./westmount-survey.ts";
import { interpolate } from "./ring-paving.ts";
import { strip, type Strip } from "./street-joins.ts";

// Positive offsets point to campus. Both carriageways share one set of
// transverse sections. The surveyed islands can taper down to a nose
// before opening out for the turn lane or crossing.
function offset([, x, z, a]: number[], d: number): [number, number] {
  return [x + d * Math.cos(a), z - d * Math.sin(a)];
}
function tangent([, , , a]: number[], scale = 1): [number, number] {
  return [scale * Math.sin(a), scale * Math.cos(a)];
}

function lane(
  ribbons: Strip[],
  a: number[],
  b: number[],
  low: number,
  high: number,
) {
  const w = a[high] - a[low],
    v = b[high] - b[low];
  const width = Math.max(9, w, v);
  const r = strip(
    offset(a, (a[low] + a[high]) * 0.5),
    offset(b, (b[low] + b[high]) * 0.5),
    tangent(a, w / width),
    tangent(b, v / width),
    width,
    true,
    true,
  );
  // The section widths vary, but the clipping at side streets needs
  // the unit tangent. Lane paint follows the two through lanes below.
  r.da = tangent(a);
  r.paint = false;
  ribbons.push(r);
}

// Part of Old Post and the path north to the Village come from a second
// source outside campus.json. See westmount-city.ts for the tile joins.
// prettier-ignore
const oldPost = [
  [-890,-11.6],[-864.7,-20.9],[-830.1,-29],[-798.6,-36.41],
  [-780.5,-39.9],[-766.6,-40.72],[-753,-39.94],[-720.86,-36.07],
  [-707.34,-34.92],[-701.14,-35],[-695.12,-35.8],[-689.82,-35.97],
  [-684.39,-38.17],[-678.4,-43.3],[-674.38,-48.82],[-671.81,-54.32],
  [-661.31,-85.73],[-655.93,-104.17],
];
// prettier-ignore
const villageWalk = [
  [-808,-158.2],[-789.24,-149.06],[-766.7,-140.46],[-745.6,-133.41],
  [-708,-123.66],[-673.6,-114.68],[-647.9,-107.98],[-635.07,-105.9],
  [-629.15,-103.89],[-617.48,-96.28],[-599.33,-88.02],[-587.09,-82.87],
  [-569.71,-79.28],
];

export function westmountRoads(
  ribbons: Strip[],
  road: (ribbons: Strip[], p: number[][], t: string) => void,
) {
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1],
      b = sections[i];
    if (a[5] === a[6] && b[5] === b[6]) {
      lane(ribbons, a, b, 4, 7);
    } else {
      // The northbound tile ends 32 m before the southbound one.
      if (i > 1) lane(ribbons, a, b, 4, 5);
      lane(ribbons, a, b, 6, 7);
    }
  }
  road(ribbons, oldPost, "residential");
  road(ribbons, villageWalk, "footway");
  road(
    ribbons,
    [
      [-341.79, 461.97],
      [-336.03, 471.67],
      [-319.2, 500],
    ],
    "footway",
  );
  road(
    ribbons,
    [
      [-367.82, 474.14],
      [-360.5, 486.43],
      [-352, 500],
    ],
    "footway",
  );
}

// Interpolate along the same edges as the asphalt. The station value
// keeps the dash pitch continuous through all the short chords of a bend.
export function westmountAt(s: number, d: number) {
  let k = 1;
  while (k < sections.length - 1 && sections[k][0] < s) k++;
  const a = sections[k - 1],
    b = sections[k];
  return interpolate(offset(a, d), offset(b, d), (s - a[0]) / (b[0] - a[0]));
}

export function westmountPaint(finish: ReturnType<typeof ringPaving>) {
  const { white, line, stripe, slab } = finish;
  function run(from: number, to: number, d: number, width = 0.105) {
    const points = [westmountAt(from, d)];
    for (const row of sections)
      if (row[0] > from && row[0] < to) points.push(offset(row, d));
    points.push(westmountAt(to, d));
    stripe(points, width, white);
  }
  for (const [side, intervals] of [
    [
      -1,
      [
        [13, 132],
        [155, 329],
        [352, 397],
        [420, 793],
        [840, 1051],
      ],
    ],
    [
      1,
      [
        [-19, 133],
        [155, 334],
        [354, 400],
        [421, 816],
        [868, 1051],
      ],
    ],
  ] satisfies [number, number[][]][]) {
    for (const [from, to] of intervals) {
      for (let s = from; s < to - 1; s += 12)
        run(s, Math.min(s + 3, to), 7.04 * side);
      run(from, to, 10.51 * side);
    }
  }
  // Tapered turn pockets at Old Post, the college entry, The Lions Gate
  // and both approaches to Longfellow.
  for (const [from, to, lateral] of [
    [152, 198, 3.94],
    [353, 386, 4.02],
    [421, 474, 3.96],
    [782, 813, -3.96],
    [858.4, 891, 3.96],
  ])
    run(from, to, lateral, 0.132);

  // Hand-painted shaft, turning stem and broad directional arrowhead.
  for (const [s, d] of [
    [156, 3.24],
    [171, 3.26],
    [359, 3.13],
    [430, 2.87],
    [799, -2.69],
    [808, -2.56],
    [867, 2.54],
    [881, 2.69],
  ]) {
    const side = Math.sign(d);
    const p = (x: number, z: number) =>
      westmountAt(s + side * z, d - 0.74 * side * x);
    line(p(0, 2.34), p(0, -0.46), 0.215);
    line(p(-0.05, -0.4), p(0.72, -1.04), 0.215);
    slab([p(0.46, -0.24), p(1.21, -1.46), p(0.21, -1.53)], white, 0.025);
  }
  for (const [s, left, right] of [
    [813.7, -12.02, -1.27],
    [858.35, 1.33, 12.02],
  ])
    line(westmountAt(s, left), westmountAt(s, right), 0.435);

  // A refuge splits the marked pedestrian crossing on the south leg.
  for (const s of [836.54, 839.78]) {
    line(westmountAt(s, -11.85), westmountAt(s, -3.47), 0.128);
    line(westmountAt(s, 1.08), westmountAt(s, 12.06), 0.128);
  }
  for (const [a, b, w] of [
    [[-701.08, 70.57], [-696.94, 70.49], 0.406],
    [[-660.26, -75.87], [-664.16, -77.18], 0.387],
    [[-477.95, 70.66], [-476.09, 75.29], 0.404],
    [[-372.54, 476.25], [-371.28, 479.13], 0.38],
    [[-371.85, 472.21], [-369.08, 478.37], 0.132],
    [[-369.29, 471.13], [-366.56, 477.28], 0.132],
    [[-343.87, 460.43], [-341.68, 464.14], 0.132],
    [[-341.54, 459.16], [-339.36, 463.03], 0.132],
  ] satisfies [number[], number[], number][])
    line(a, b, w);
}
