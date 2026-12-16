import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { atZ, interpolate, ringPaving } from "./ring-paving.ts";
import { quadGrade } from "./quad-ring-grade.ts";
import {
  plazaOutline,
  rampFrame,
  eastWalk,
  westWalk,
} from "./science-court-floor.ts";
import { ringLamp } from "./north-fixtures.ts";

// Endpoints identify the legacy segments that reach the new kerb line.
const links = new Set([
  "-55.71,23.64",
  "-54.69,10.51",
  "-57.48,-34.74",
  "-69.73,-46.29",
  "-26.94,-33.92",
  "-47.38,11.64",
  "-47.09,15.59",
  "-47.24,19.74",
  "-47.36,26.83",
  "-50.7,40.37",
  "-67.19,44.38",
  "-59.87,55.39",
  "-32.73,58.57",
  "-82.5,52.91",
  "-70.36,65.33",
  "-50.2,47.23",
  "-59.46,138.14",
  "-54.69,139.35",
  "-55.04,146.41",
  "-60.47,148.04",
  "-69.31,162.4",
]);
export function quadPath(
  type: string,
  p:
    | number[][]
    | string
    | (number[] | undefined)[]
    | (string | number[] | undefined)[],
  i: number,
) {
  const [x, z] = p[0]!;
  if (x === 11.18 && z === 522.76 && type === "unclassified") return i >= 32;
  if (x === -98.42 && z === -56.55) return i >= 2 && i <= 17;
  if (x === -9.45 && z === 70.15) return i <= 22;
  if (x === -89.94 && z === 198.96) return i <= 2;
  if (x === -163.5 && z === 254.53) return i >= 4;
  if (x === -69.73 && z === -46.29 && p[1]![0] === -57.85) return i === 1;
  if (x === -55.77 && z === -60.83) return i === 4;
  return links.has(x + "," + z);
}
const rev = (p: number[][]) => p.slice().reverse();
function quantum(b: Build, p: ReturnType<typeof ringPaving>) {
  const { slab, band, curb, line, stripe, yellow } = p;
  // Angled sections at the SLC become normal to Ring Road at QNC.
  // Each row gives the west curb, centre stripe and east curb.
  // prettier-ignore
  const rows=[
 [-76.901266,-41.314645,-74.34,-43.7,-71.778734,-46.085355],
 [-73.83,-37.54,-70.95,-40.06,-68.01,-42.52],
 [-70.98,-33.83,-67.87,-36.06,-64.75,-38.38],
 [-68.51,-30.55,-65.28,-32.75,-61.98,-34.93],
 [-65.69,-26.12,-62.36,-27.85,-58.84,-29.69],
 [-62.59,-19.76,-58.95,-21.17,-55.22,-22.54],
 [-59.83,-12.24,-55.98,-13.16,-52.18,-14.07],
 [-58.87,-7.56,-54.9,-8.13,-51.16,-8.68],
 [-58.31,-1.53,-54.11,-1.78,-50.38,-2.04],
 [-58.18,3.96,-54.13,4.15,-50.32,4.35],
 [-58.42,8.73,-54.41,8.96,-50.81,10.625]];
  const [w, m, e] = [0, 2, 4].map((i) => rows.map((r) => r.slice(i, i + 2)));
  band(w, e);
  stripe([interpolate(m[0], m[1], 0.002), ...m.slice(1)]);
  const walk = (q: number[][]) => slab(q, t.court, 0.034);
  // Bike racks straddle the broad apron just north of the black planter.
  walk([
    e[0],
    [-70.779958, -45.603819],
    [-69.064968, -47.353479],
    [-58.919329, -59.325585],
    [-57.154544, -57.626163],
    [-66.81, -45.15],
    [-66.49, -43.92],
    [-60.23, -38.01],
    [-58.34, -37.47],
    [-57.292719, -40.039736],
    [-54.844843, -40.141731],
    [-54.68, -36.837],
    [-56.081, -36.837],
    [-62.19, -37.513],
    [-58.159, -31.13],
    [-53.669, -29.631],
    [-51.41, -29.533],
    [-51.69, -26.82],
    [-49.25, -12.017],
    [-48.221, 0.867],
    [-49.266, 0.986],
    [-50.81, 10.625],
    ...rev(e.slice(1, -1)),
  ]);
  // The hatch ends where the arc turns into the SLC carriageway.
  const edge = [
    [-72.13, -39.44],
    [-69.12, -35.61],
    [-66.51, -31.81],
    [-63.81, -27.27],
    [-60.95, -21.52],
    [-58.33, -14.32],
  ];
  stripe(edge, 0.097);
  for (let j = 0; j < edge.length - 1; j++) {
    const a = edge[j],
      c = edge[j + 1],
      n = j < 3 ? 2 : 3;
    for (let i = 0; i < n; i++) {
      const q = interpolate(a, c, (i + 0.11) / n);
      line([q[0] - 0.11, q[1]], [q[0] - 1.88, q[1] - 0.32], 0.07, yellow);
    }
  }
  curb(e.slice(0, -1), 1);
  const entrance = [
    e.at(-2),
    [-50.41, 6.33, 0.065],
    [-50.45, 7.48, 0.047],
    [-50.6, 9.56, 0.051],
    e.at(-1),
  ];
  // Last skew face of the loading driveway is level with the QNC apron.
  const south = [
    plazaOutline[0],
    [-48.291, 16.74, 0.062],
    [-48.814, 20.886],
    [-50.579, 36.036],
    [-51.174, 38.138],
    [-51.99, 39.422],
    [-53.855, 42.69],
    [-54.071, 44.153, 0.064],
    [-53.669, 45.927, 0.047],
    [-52.493, 47.013, 0.047],
    [-50.734, 47.744, 0.048],
    [-48.522, 48.441, 0.061],
    rampFrame.point(-16, eastWalk),
  ];
  // The threshold has a different finish from Ring and stays clear of
  // the gate bar leading to the reserved parking along the west facade.
  const lane = [
    e.at(-1),
    [-14.768, 11.283],
    [-14.818, 15.221],
    plazaOutline[1],
    plazaOutline[0],
  ];
  slab(lane, t.road);
  const west = [
    w.at(-1),
    [-58.83, 12.82],
    [-59.43, 20.35],
    [-61.68, 39.91],
    [-62.22, 43.48, 0.051],
    [-62.76, 46.94, 0.049],
    [-63.66, 54.58],
    [-64.94, 64.12, 0.049],
    [-65.37, 67.61, 0.047],
    [-65.62, 70.11],
  ];
  const lower = [
    rampFrame.point(-16, westWalk),
    [-51.439, 59.944],
    [-53.08, 61.3],
    [-54.83, 63.19, 0.059],
    [-55.85, 64.82, 0.047],
    [-56.91, 67.69, 0.051],
    [-57.61, 70.97],
  ];
  slab([...west, ...rev(lower), ...rev(south), e.at(-1)]);
  curb(entrance, 1);
  curb(south, 1);
  // Continue both paver walks on the two sides of the D parking ramp.
  const gate = rampFrame.point(-16, 16.84);
  slab(
    [...plazaOutline.slice(14, 21), rampFrame.point(-16, eastWalk)],
    t.herring,
    0.037,
  );
  slab(
    [
      ...lower,
      [-55.31, 71.212],
      [-54.52, 68.96],
      [-53.29, 66.54],
      [-52.17, 64.69],
      gate,
    ],
    t.herring,
    0.037,
  );
  stripe([
    m.at(-1),
    [-54.56, 11.52],
    [-55.46, 20.88],
    [-57.22, 36.03],
    [-57.91, 41.851],
  ]);
  // Light diagonal marks across the passenger bay have a gap for the doors.
  for (let i = 0; i < 13; i++) {
    const z = 16.66 + i * 1.707,
      x = atZ(south, z)[0];
    line([x - 0.45, z], [x - 2.634, z - 0.996], 0.073, yellow);
  }
  // Outer multi-use path peels away from the road by the bridge. Keep
  // the two short stubs to the curb either side of the planted strip.
  const path = (q: number[][] | (number[] | undefined)[]) =>
    slab(q, t.path, 0.034);
  const verge = [
    [-71.750091, -32.755548],
    [-67.26, -26.54],
    [-63.47, -19.42],
    [-61.28, -13.13],
    [-60.38, -8.62],
    [-60.33, -3.09],
    [-60.56, 2.32],
    [-61.02, 7.79],
    [-61.29, 11.11],
    [-62.51, 22.52],
    [-64.83, 40.63],
  ];
  const lake = [
    [-74.183379, -30.239776],
    [-70.58, -24.61],
    [-66.86, -17.67],
    [-64.71, -11.26],
    [-63.82, -7.73],
    [-63.66, -1.92],
    [-63.93, 2.08],
    [-64.41, 7.39],
    [-64.7, 10.52],
    [-65.95, 22.19],
    [-68.12, 40.18],
  ];
  band(verge, lake, t.path, 0.034);
  path([w[0], w[1], w[2], w[3], w[4], verge[1], verge[0]]);
  path([verge[7], [-58.42, 8.73], [-58.68, 11.27], verge[8]]);
  const start = [...w, ...west.slice(1)];
  curb(start, -1);
  // Three zebras leave a clear central box. The side crossing links the
  // bike line on the north to the narrow sidewalk on the south.
  crossing(p, [-62.31, 45.18], [-53.29, 46.481], 6);
  crossing(p, [-65.03, 65.88], [-56.15, 67.22], 6);
  crossing(p, [-51.96, 48.26], [-54.36, 64.86], 13);
  line([-62.465, 42.214], [-58.19, 42.877], 0.379);
  line([-61.62, 69.49], [-57.664, 70.027], 0.389);
  line([-49.49, 48.844], [-49.99, 52.639], 0.251);
  // The plaza fans out around the two bollards of the existing bridge.
  const v = [-68.98, 69.91],
    u = [-72.19, 69.52];
  path([
    ...lake.slice(-1),
    [-69.71, 47.79],
    [-70.95, 50.04],
    [-72.85, 51.68],
    [-74.35, 52.03],
    [-78.429, 51.842],
    [-76.97, 55.739],
    [-73.72, 57.33],
    [-72.05, 59.48],
    [-71.56, 61.35],
    u,
    v,
    [-68.37, 67.78],
    west[8],
    west[7],
    [-67.72, 63.55],
    [-66.35, 48.16],
    west[5],
    west[4],
    verge.at(-1),
  ]);
  return { w: west.at(-1), e: lower.at(-1), u, v };
}
function crossing(
  p: ReturnType<typeof ringPaving>,
  a: number[],
  c: number[],
  n: number,
) {
  const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
  const tip = (t: number, d: number): [number, number] => {
    const [x, z] = interpolate(a, c, t);
    return [x + ((c[1] - a[1]) * d) / len, z - ((c[0] - a[0]) * d) / len];
  };
  for (const k of [-1, 1])
    p.line(tip(0.01, k * 1.491), tip(0.99, k * 1.491), 0.129);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    p.line(tip(t, -1.417), tip(t, 1.417), 0.403);
  }
}

function needlesApproach(
  p: ReturnType<typeof ringPaving>,
  { w, e, u, v }: any,
) {
  const { slab, band, curb, stripe, line, yellow, decal } = p;
  // Between the two NH entrances Ring acquires parallel parking on the
  // creek side and a recessed bus-only lane alongside the older block.
  // prettier-ignore
  const rows=[
 [85.38,-67.77,-63.71,-59.89,-70.14,-73.24],
 [95.98,-69.15,-65.06,-61.19,-71.44,-74.49],
 [102.79,-70.10,-65.91,-62.05,-72.22,-75.26],
 [105.11,-70.42,-66.20,-62.35,-72.51,-75.61],
 [112.93,-71.54,-67.21,-63.27,-73.67,-76.73],
 [114.05,-71.65,-67.35,-63.42,-73.83,-76.86],
 [117.11,-72.13,-67.78,-63.83,-74.18,-77.24],
 [120.62,-73.63,-68.24,-64.20,-74.71,-77.78],
 [124.02,-75.06,-68.68,-64.37,-75.15,-78.19],
 [126.66,-75.55,-69.01,-64.14,-75.76,-78.79],
 [129.91,-76.05,-69.49,-63.74,-76.27,-79.34],
 [134.39,-76.83,-70.22,-64.04,-77.08,-80.22],
 [139.23,-77.99,-71.27,-65.03,-78.31,-81.45],
 [143.02,-79.02,-72.32,-66.02,-79.43,-82.45],
 [147.13,-80.31,-73.46,-67.14,-80.61,-83.73],
 [151.92,-81.74,-74.82,-68.65,-82.06,-85.13],
 [159.92,-84.18,-77.17,-71.16,-84.55,-87.62],
 [164.39,-85.56,-78.48,-72.79,-85.91,-88.97],
 [167.86,-86.31,-79.62,-74.53,-86.93,-89.98],
 [171.44,-86.55,-80.78,-76.28,-88.05,-91.08],
 [177.42,-86.98,-82.69,-78.61,-89.90,-92.97],
 [188.82,-90.48,-86.35,-82.16,-93.33,-96.44],
 [195.07,-92.66,-88.37,-84.28,-95.53,-98.70],
 [197.83,-93.68,-89.28,-85.21,-96.53,-99.61],
 [202.91,-95.46,-91.07,-86.96,-98.16,-101.23],
 [210.31,-98.02,-93.67,-89.67,-101.04,-104.07],
 [217.43,-100.63,-96.46,-92.28,-103.39,-106.39],
 [226.14,-103.49,-99.48,-95.36,-106.52,-109.55],
 [235.15,-106.57,-102.59,-98.68,-109.88,-112.87],
 [241,-108.313,-104.608,-100.903,-111.33,-114.014]];
  const [west, centre, east, inside, outside] = [1, 2, 3, 4, 5].map((i) =>
    rows.map((q) => [q[i], q[0]]),
  );
  const W = [w, ...west],
    E = [e, ...east];
  band(W, E);
  stripe([[-61.72, 70.43], ...centre]);
  const set = (edge: number[][], z: number) => {
    const a = edge.find((q) => q[1] === z)!;
    a[2] = 0.046;
  };
  for (const z of [
    102.79, 105.11, 112.93, 114.05, 143.02, 147.13, 195.07, 197.83,
  ])
    set(east, z);
  for (const z of [195.07, 197.83]) set(west, z);
  E.at(-1)[2] = 0.039;
  W.at(-1)[2] = 0.039;
  curb(W, -1);
  curb(E, 1);
  const walk = (q: number[][]) => slab(q, t.herring, 0.031);
  // The west lawn of NH is bounded by the plan cut at x = −58.
  walk([
    ...east.slice(1, 16),
    [-61.47, 151.91],
    [-58, 151.905],
    [-58, 96.01],
    [-59.78, 95.98],
  ]);
  walk([
    e,
    east[0],
    east[1],
    [-59.78, 95.98],
    [-58, 96.01],
    [-56.75, 90.28],
    [-55.31, 71.212],
  ]);
  const fork = [
    [-69.69, 165.15],
    [-68.51, 168.11],
    [-66.17, 174.07],
    [-61.66, 185.81],
    [-58.52, 193.783],
  ];
  walk([
    ...east.slice(15, 18),
    fork[0],
    [-68.18, 159.21],
    [-65.41, 152.06],
    [-61.47, 151.91],
  ]);
  // The branch to the ML lawn bends away from the straight inner walk.
  walk([
    ...fork,
    [-56.03, 193.802],
    [-59.09, 184.16],
    [-64.26, 170.85],
    [-66.33, 165.35],
    [-65.51, 162.61],
    [-65.24, 160.11],
    [-62.73, 154.18],
    [-61.47, 151.91],
    [-65.41, 152.06],
    [-68.18, 159.21],
  ]);
  // Separate narrowing painted areas show the two limits of the bay.
  const bus = (z: number, offset = 0): [number, number] => [
    atZ(east, z)[0] - offset,
    z,
  ];
  stripe(
    [
      bus(130.22, 2.392),
      bus(134.39, 2.392),
      bus(139.23, 2.392),
      bus(143.02, 2.392),
      bus(147.13, 2.392),
      bus(151.92, 2.392),
      bus(159.92, 2.392),
      bus(164.39, 2.018),
      bus(169.13, 0.69),
    ],
    0.095,
  );
  for (const z of [
    130.4, 131.94, 133.48, 135.02, 136.56, 138.1, 147.69, 149.23, 150.77,
    152.31, 159.18, 160.72, 162.26, 163.8, 165.28, 166.76,
  ]) {
    const w = z > 165 ? 1.03 : z > 162 ? 1.686 : 2.25;
    line(bus(z, 0.416), bus(z + 1.625, w), 0.087, yellow);
  }
  decal(...bus(156.06, 1.316), 2.842, 1.672, 3.265, 0);
  decal(...bus(143.83, 1.267), 2.858, 1.693, 3.342, 1);
  const parking = (z: number, d: number): [number, number] => [
    atZ(west, z)[0] + d,
    z,
  ];
  for (const z of [125.83, 132.51, 139.28, 146.15, 152.93, 159.91, 166.94]) {
    const x = parking(z, 2.393);
    line(parking(z - 0.581, 0.43), x, 0.084, yellow);
    line(parking(z + 0.075, 2.389), parking(z + 1.19, 2.385), 0.089, yellow);
    line(parking(z - 0.973, 2.395), parking(z - 0.085, 2.388), 0.089, yellow);
  }
  for (const [z, d] of [
    [119.8, 0.58],
    [121.406, 1.147],
    [123, 1.789],
  ])
    line(parking(z, 0.391), parking(z + 0.94, d), 0.077, yellow);
  // The creek-side walk opens out at the diagonal path to United College.
  band(
    [v, ...inside.slice(0, 24)],
    [u, ...outside.slice(0, 24)],
    t.path,
    0.034,
  );
  const outer = outside.slice(23),
    inner = inside.slice(23);
  slab(
    [
      ...outer.slice(0, 2),
      [-102.87, 206.23],
      [-108.18, 211.73],
      [-121.79, 223.07],
      [-139.858, 240.21],
      [-138.064, 241],
      [-115.9, 221.41],
      [-107.49, 214.19],
      [-105.23, 212.45],
      [-105.61, 214.07],
      ...outer.slice(3),
      ...rev(inner),
    ],
    t.path,
    0.034,
  );
  slab([inside[22], west[22], west[23], inside[23]], t.path, 0.034);
  // Pull the walk off the asphalt for the long lawn before EV3.
  const plaza = [
    [-74.836898, 193.612295],
    [-74.862074, 196.062166],
  ];
  const front = [
    [-73.83, 168.71],
    [-75.38, 174.15],
    [-79.55, 188.32],
    [-80.3, 191.71],
  ];
  const land = [
    east[17],
    ...front,
    [-79.93, 192.81],
    plaza[0],
    plaza[1],
    [-79.69, 196.45],
    [-81.22, 197.03],
    [-84.27, 206.46],
    [-86.92, 214.34],
    [-90.81, 225.93],
    [-95.723, 241],
  ];

  walk([
    ...east.slice(17, 24),
    [-84.16, 202.17],
    [-86.7, 206.81],
    [-89.58, 214.94],
    [-93.25, 225.97],
    [-98.163, 241],
    ...rev(land.slice(1)),
  ]);
}
function quantumFlag(b: Build) {
  // The flag is in the grass beside the paved landing, set back from
  // the stop lane. Its double-sided blade faces along the direction of travel.
  const x = -47.144,
    z = 27.049,
    a = 0.153;
  b.pole(x, 1.562, z, 0.062, 3.146, 0x282b2b);
  b.pole(x, 0.113, z, 0.114, 0.224, 0x363737);
  b.walls.between(-0.122, 3.14).add([x, z], [x, z], 0.067, false);
  const px = x + 0.176;
  b.box(px, 2.684, z, 0.295, 0.802, 0.017, 0xced3cc, a);
  for (const k of [0, Math.PI]) {
    const h = k + a;
    b.panel(
      px + Math.sin(h) * 0.012,
      2.696,
      z + Math.cos(h) * 0.012,
      0.312,
      0.962,
      h,
      (g, w, h) => {
        g.fillStyle = "#164293";
        g.beginPath();
        g.arc(w * 0.5, w * 0.5, w * 0.49, Math.PI, 2 * Math.PI);
        g.lineTo(w * 0.99, h - 7);
        g.lineTo(w * 0.01, h - 7);
        g.fill();
        g.fillStyle = "#eeeee4";
        g.fillRect(0, h * 0.213, w, h * 0.651);
        g.fillRect(w * 0.261, h * 0.062, w * 0.478, h * 0.112);
        g.fillStyle = "#25529f";
        g.fillRect(w * 0.322, h * 0.084, w * 0.356, h * 0.053);
        g.textAlign = "center";
        g.fillStyle = "#1c2231";
        g.font = "bold " + Math.floor(w * 0.64) + "px Arial";
        g.fillText("30", w * 0.5, h * 0.414, w * 0.93);
        g.font = "bold " + Math.floor(w * 0.14) + "px Arial";
        g.fillText("Ring Road", w * 0.5, h * 0.51, w * 0.9);
        g.fillStyle = "#fff";
        g.fillText("2530", w * 0.5, h * 0.94, w * 0.9);
      },
      128,
    );
  }
  // The refuse station stands on a small pad north of the waiting area.
  const box = (
    y: number,
    w: number,
    h: number,
    d: number,
    color: number,
    offset = 0,
    face = 0,
  ) => b.box(-46.895 + face, y, 23.53 + offset, w, h, d, color);
  box(0.061, 0.83, 0.046, 2.224, 0xbcb7a6);
  box(0.491, 0.664, 0.871, 1.64, 0x151d20);
  box(0.987, 0.709, 0.134, 1.721, 0x232827);
  for (let i = -1; i <= 1; i++) {
    box(
      0.489,
      0.024,
      0.694,
      0.486,
      [0x353838, 0x235493, 0x313739][i + 1],
      i * 0.532,
      -0.341,
    );
    box(0.801, 0.022, 0.149, 0.351, 0x121616, i * 0.532, -0.37);
    box(0.642, 0.023, 0.05, 0.334, 0xabb4af, i * 0.532, -0.37);
  }
  b.walls
    .between(-0.04, 1.08)
    .add([-46.9, 22.943], [-46.9, 24.136], 0.326, false);
}
export function quadRoad(b: Build) {
  const p = ringPaving(b, quadGrade);
  needlesApproach(p, quantum(b, p));
  quantumFlag(b);
  for (const [x, z, a] of [
    [-66.94, -22.71, 0.52],
    [-62.83, -0.83, 0.13],
    [-78.8, 119.62, -0.164],
    [-87.66, 156.25, -0.303],
    [-90.46, 182.23, -0.323],
    [-101.22, 214.78, -0.292],
  ]) {
    ringLamp(b, x, z, a, quadGrade(x, z));
  }
}
