import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { ringPaving, interpolate } from "./ring-paving.ts";
import { westGrade } from "./west-ring-grade.ts";
import { crossingSign } from "./north-laurel-trim.ts";
import { ringLamp } from "./north-fixtures.ts";

// Map-trace seams are chosen at full-width sections away from corners.
const replacements = new Set([
  "-89.67,-67.3",
  "-107.52,-85.26",
  "-116.83,-127.02",
  "-185.02,-162.66",
  "-232.05,-292.76",
  "-235.33,-280.93",
  "-222.88,-272.73",
  "-214.4,-176.52",
  "-99.39,-45.19",
  "-242.86,-282.09",
]);
export function westPath(
  type: string,
  p:
    | number[][]
    | string
    | (number[] | undefined)[]
    | (string | number[] | undefined)[],
  i: number,
) {
  const [x, z] = p[0] as any;
  if (type === "unclassified" && x === -54.69 && z === 10.51) return i >= 14;
  if (type === "service") {
    if (x === -95.81 && z === -269.08) return i >= 6;
    if (x === -226.1 && z === -283.46) return i <= 3;
  }
  if (x === -239.93 && z === -289.63) return i === 1;
  if (x === -235.33 && z === -280.93 && p[1]![0] === -242.86) return i <= 2;
  if (x === -374.52 && z === -246.09) return i === 23;
  if (x === -266.36 && z === -209.44 && p[1]![0] === -258.01) return i === 2;
  if (x === -243.76 && z === -219.74) return i === 1;
  if (x === -82.93 && z === -74.38) return true;
  if (x === -75.46 && z === -62.11) return i === 1;
  if (x === -266.36 && z === -209.44 && p[1]![0] === -257.47) return i === 3;
  if (x === -184.08 && z === -242.44) return i >= 5;
  if (x === -220.77 && z === -279.17) return i === 1;
  if (x === -181.78 && z === -358.73) return i === 9;
  if (x === -218.61 && z === -287.74) return i === 1;
  if (x === -378.3 && z === -210.83) return i >= 10;
  if (x === -9.45 && z === 70.15) return i >= 23;
  if (x === -98.42 && z === -56.55) return i === 1;
  if (x === -126.78 && z === -104.28) return i <= 3;
  return replacements.has(x + "," + z);
}

// Survey grid in campus metres. At the pedestrian crossing, s increases
// towards STC and v increases towards the lake.
const point = (s: number, v: number): [number, number] => [
  -189.38 + 0.70236 * s - 0.711822 * v,
  -158.74 + 0.711822 * s + 0.70236 * v,
];
const rev = (a: number[][] | (number[] | undefined)[]) => a.slice().reverse();
function bend(p: ReturnType<typeof ringPaving>) {
  const { curb, band, slab, line, stripe, yellow } = p;
  const walk = (a: number[][]) => slab(a, t.court, 0.034);
  // Both sides of the Village 1 throat curve out from the main road.
  // The hatched walk crosses the side road, clear of through traffic.
  const north = [
    [-225.123617, -295.184896],
    [-225.81, -293.93],
    [-226.84, -292.84],
    [-228.12, -292.19],
    [-229.42, -291.91, 0.07],
    [-230.71, -291.79, 0.047],
    [-232.89, -291.91, 0.046],
    [-234.06, -292.08, 0.051],
    [-235.02, -292.21],
    [-236.55, -292.91],
    [-240.61, -295.11],
    [-244.85, -297.63],
    [-256.387088, -304.35319],
  ];
  const back = [
    [-259.274936, -300.271483],
    [-251.01, -294.51],
    [-250.19, -293.83],
    [-250.11, -293.44],
    [-250.68, -293.15],
    [-252.26, -293.03],
    [-262.256702, -293.027634],
  ];
  const south = [
    [-262.44407, -288.031145],
    [-254.43, -286.94],
    [-242.41, -285.71],
    [-235.88, -284.72],
    [-234.21, -284.52, 0.05],
    [-231.91, -284.02, 0.045],
    [-230.36, -283.63, 0.051],
    [-229.32, -282.95, 0.05],
    [-229.24, -282.06, 0.047],
    [-229.14, -281.13, 0.05],
    [-229.27, -279.14, 0.054],
    [-229.56, -277.24],
  ];
  const east = [
    [-218.636383, -292.555104],
    [-219.99, -287.96],
    [-220.8, -285.25, 0.051],
    [-221.91, -281.29, 0.047],
    [-222.62, -277.81],
  ];
  slab([...north, ...back, ...south, ...rev(east)]);
  curb(north, -1);
  curb(back, -1);

  walk([
    ...north.slice(0, 10),
    [-239.88, -295.39],
    [-239.8, -296.53],
    [-238.31, -298.92],
    [-236.21, -297.61],
    [-237.57, -295.57],
    [-235.26, -294.32],
    [-232.88, -293.68],
    [-230.79, -293.54],
    [-229.059496, -295.784619],
    [-227.88721, -293.633283],
  ]);
  walk([
    ...south,
    [-230.61, -277.92],
    [-236.18, -279.31],
    [-239.78, -279.91],
    [-241.32, -279.33],
    [-245.06, -279.86],
    [-246.11, -280.77],
    [-262.541667, -283.75882],
    [-262.185073, -286.18273],
  ]);
  walk([
    ...east,
    [-222.36, -276.42],
    [-222.12, -275.78],
    [-211.536, -273.284],
    [-211.536, -278.132],
    [-218.59, -279.31],
    [-218.54, -281.29],
    [-217.82, -285.44],
    [-216.01, -290.35],
    [-214.692953, -294.192711],
    [-216.965833, -295.107323],
  ]);
  const a = [-234.021, -292.05],
    c = [-230.92, -291.83],
    e = [-234.93, -284.65],
    g = [-231.72, -284.01];
  line(a, e, 0.099, yellow);
  line(c, g, 0.099, yellow);
  for (let j = 0; j <= 6; j++) {
    const f = (j + 0.11) / 6.25;
    const u = interpolate(a, e, f),
      v = interpolate(c, g, f);
    line(interpolate(u, v, 0.0188), interpolate(v, u, 0.0188), 0.092, yellow);
  }
  // Rows run across the crown into the back of the PAC-side walk.
  // The V1 path on the far side leaves the kerb and climbs the berm.
  // prettier-ignore
  const rows=[
 [-229.56,-277.24,-226.09,-277.52,-222.62,-277.81,-220.1,-274.96],
 [-230.66,-272.01,-226.95,-271.83,-223.36,-271.70,-220.42,-271.52],
 [-231.93,-263.92,-228.28,-263.76,-224.66,-263.6,-221.72,-263.44],
 [-232.95,-255.22,-229.32,-255.12,-225.62,-255.03,-222.28,-254.93],
 [-233.21,-245.54,-229.47,-245.61,-225.82,-245.69,-222.57,-245.77],
 [-232.89,-237.65,-229.10,-238.01,-225.41,-238.37,-222.08,-238.70],
 [-231.83,-228.93,-228.14,-229.50,-224.46,-230.10,-221.11,-230.66],
 [-230.19,-221.94,-226.58,-222.71,-223.02,-223.46,-219.86,-224.19],
 [-228.22,-213.98,-224.50,-215,-220.93,-215.97,-217.97,-216.95],
 [-225.59,-206.01,-221.97,-207.32,-218.44,-208.58,-215.72,-209.84],
 [-222.44,-198.54,-218.99,-200.06,-215.55,-201.52,-212.74,-203.04],
 [-219,-191.74,-215.59,-193.48,-212.25,-195.18,-209.32,-196.89],
 [-214.50,-184.51,-211.29,-186.57,-208.2,-188.54,-205.23,-190.44],
 [-211.97,-180.95,-208.85,-183.09,-205.80,-185.17,-202.88,-187.26]];
  const [outer, centre, inner, edge] = [0, 2, 4, 6].map((k) =>
    rows.map((r) => r.slice(k, k + 2)),
  );
  band(outer, inner);
  stripe([
    [-221.88, -293.87],
    [-224.22, -287.65],
    [-225.12, -283.18],
    ...centre,
  ]);

  band(inner.slice(1), edge.slice(1), t.court, 0.034);
  walk([
    inner[0],
    inner[1],
    edge[1],
    edge[0],
    [-222.12, -275.78],
    [-222.36, -276.42],
  ]);
  return {
    outer: [...south, ...outer.slice(1)],
    inner: [...east, ...inner.slice(1)],
    centre: centre.at(-1),
    edge: edge.at(-1),
  };
}

function villageTrail(p: ReturnType<typeof ringPaving>) {
  const trail = (a: (number[] | undefined)[]) => p.slab(a, t.path, 0.034);
  // The crossing approach divides into two forks, with narrow trails
  // branching uphill to the residence court rather than joining the road.
  const left = [
    [-245.06, -279.86],
    [-245.32, -256.7],
    [-245.87, -244.74],
    [-246.44, -241.44],
    [-246.691418, -240.510246],
    [-248.480293, -238.836201],
    [-246.7, -235.43],
    [-246.19, -231.2],
    [-245.86, -226.14],
    [-247.58, -223.69],
    [-249.669292, -225.833266],
    [-251.570837, -224.288395],
    [-247.48, -220.64],
    [-247.22, -219.61],
    [-247.92, -218.67],
    [-251.12214, -216.783849],
    [-249.945134, -214.635092],
    [-246.47, -216.17],
    [-244.65, -216.48],
    [-243.62, -215.64],
    [-240.77, -206.82],
    [-240.69, -204.44],
    [-241.74, -204.28],
    [-257.504169, -208.907776],
    [-257.98742, -206.505909],
    [-243.13, -201.73],
    [-240, -200.92],
    [-236.89, -199.08],
    [-232.37, -195.22],
    [-226.31, -188.62],
    [-219.52, -181.15],
    [-219.53, -180.22],
    [-220.49, -179.84],
    [-232.973116, -182.951233],
    [-234.033042, -179.615583],
    [-222.26, -175.56],
    [-218.04, -173.27],
    [-213.75, -169.97],
    point(-17.34, 9.48),
  ];
  const right = [
    [-241.32, -279.33],
    [-242.06, -248.79],
    [-242.14, -230.03],
    [-241.82, -221],
    [-240.36, -215.53],
    [-237.02, -206.09],
    [-233.92, -200.16],
    [-229.24, -194.97],
    [-215.58, -179.62],
    [-214.18, -179.58],
    [-211.97, -180.95],
  ];
  trail([
    ...left,
    point(-17.34, 4.44),
    [-206.72, -173.35],
    [-209.73, -177.61],
    ...rev(right),
  ]);
}
function pacApproach(
  b: Build,
  p: ReturnType<typeof ringPaving>,
  drive: ReturnType<typeof bend>,
) {
  const { centre, edge } = drive,
    inner = drive.inner.at(-1),
    outer = drive.outer.at(-1);
  const { curb, slab, line, stripe, white, yellow } = p;
  const paving = (a: (number[] | undefined)[]) => slab(a, t.court, 0.034);
  // This flared throat is the driveway to the north PAC parking area.
  // Its stop line is on one lane of the access only.
  const left = [
    inner,
    [-204.57, -183.82],
    [-203.08, -182.81],
    [-201.38, -182.58, 0.048],
    [-198.92, -182.92, 0.047],
    [-196.07, -183.92],
    [-190.36, -186.55],
    [-181.08, -191.25],
    [-173.77, -194.96],
    [-168.214653, -198.826295],
  ];
  const right = [
    [-165.009639, -194.988602],
    [-170.98, -190.45],
    [-178.22, -185.86],
    [-188.32, -180.94],
    [-194.11, -177.98, 0.054],
    [-195.93, -176.58, 0.047],
    [-196.41, -175.12, 0.047],
    [-195.73, -173.63, 0.056],
    point(-17.34, -4.13),
  ];
  const trail = [
    outer,
    [-209.73, -177.61, 0.056],
    [-206.72, -173.35, 0.05],
    point(-17.34, 4.44),
  ];
  slab([...left, ...right, ...rev(trail)]);
  curb([...drive.inner, ...left.slice(1)], 1);
  paving([...left.slice(0, 5), [-199.71, -183.84], edge]);
  slab(
    [
      left[4],
      [-198.31, -186.03],
      [-193.223902, -194.434444],
      [-191.004283, -193.39724],
      [-195.3, -185.41],
      left[5],
    ],
    t.path,
    0.034,
  );
  line([-201.01, -181.56], [-197.96, -178.13], 0.306);
  line([-199.23, -180.03], [-192.07, -183.84], 0.086, yellow);
  const west = [
    trail.at(-1),
    point(-4.72, 4.11),
    [...point(-2.84, 4.09), 0.06],
    [...point(-2.05, 4.11), 0.043],
    [...point(2.05, 4.07), 0.043],
    point(3.12, 4.07),
    point(16.21, 4.03),
  ];
  const east = [
    right.at(-1),
    point(-4.72, -4.01),
    point(-2.84, -4.01),
    [...point(-2.05, -4.01), 0.043],
    [...point(2.05, -4.01), 0.043],
    point(3.12, -4.01),
    point(16.21, -4.05),
  ];
  p.band(west, east);
  stripe([
    centre,
    [-206.6, -179.94],
    [-204.21, -175.25],
    point(-16.27, -0.054),
    point(-2.22, 0),
  ]);
  stripe([point(2.22, 0), point(16.21, -0.05)]);
  slab(
    [
      ...west,
      point(16.21, 9.05),
      point(-3.05, 9.09),
      point(-13.66, 9.4),
      point(-17.34, 9.48),
    ],
    t.path,
    0.034,
  );
  // Spur crossing the PAC corner into the paved court at the climbing wall.
  paving([
    ...right.slice(4, -1),
    ...east,
    point(16.21, -7.36),
    point(5.75, -7.51),
    point(5.46, -8.09),
    [-176.91, -157.74],
    [-172.04, -154.49],
    [-169.77516, -154.033889],
    [-171.572038, -155.72133],
    [-174.04, -157.39],
    [-176.31, -161.28],
    [-179.51, -163.1],
    [-182.23, -164.11],
    [-186.76, -167.76],
    [-193.06, -174.38],
    [-193.41, -176.01],
  ]);
  // School-style zebra between paired white transverse bars. The approach
  // teeth face opposite ways and only span the traffic entering each side.
  for (const k of [-1, 1]) {
    line(point(k * 2.041, -3.693), point(k * 2.041, 3.756), 0.158);
    const [x, z] = point(k * 2.878, -k * 4.76);
    crossingSign(b, x, z, k > 0 ? 0.779 : -2.363, 0);
    for (const v of [0.636, 1.473, 2.31, 3.147]) {
      slab(
        [
          point(k * 6.59, -k * v - 0.287),
          point(k * 6.59, -k * v + 0.287),
          point(k * 7.41, -k * v),
        ],
        white,
        0.025,
      );
    }
  }
  for (const v of [-3.39, -2.26, -1.13, 0, 1.13, 2.26, 3.39])
    line(point(-1.956, v), point(1.956, v), 0.328);
  // The speed table is downstream of the crossing. Leave the slot in the
  // middle of the chevrons clear of the longitudinal paint.
  for (const k of [-1, 1]) {
    const a = 16.21 - k * 1.66;
    line(point(a, k * 0.091), point(a, k * 3.675), 0.105, yellow);
    for (const v of [1.08, 3.01])
      slab(
        [
          point(a + k * 0.088, k * v - 0.346),
          point(a + k * 0.088, k * v + 0.346),
          point(a + k * 1.091, k * v),
        ],
        yellow,
        0.024,
      );
  }
  return {
    west: [...drive.outer, ...trail.slice(1), ...west.slice(1)],
    east: [...right, ...east.slice(1)],
  };
}

function bikeCentre(
  b: Build,
  p: ReturnType<typeof ringPaving>,
  drive: { west: (number[] | undefined)[]; east: (number[] | undefined)[] },
) {
  const a = drive.west.at(-1),
    c = drive.east.at(-1);
  const { slab, curb, line, stripe } = p;
  const walk = (q: (number[] | undefined)[] | number[][]) =>
    slab(q, t.court, 0.034);
  // Preserve the existing incised service ramp to the Bike Centre.
  // The dark asphalt meets its mouth. The walk rejoins the other edge.
  const west = [a, point(73.81, 4.01)];
  const north = [
    c,
    point(62.43, -4.17),
    point(64.71, -4.21),
    [...point(67.28, -4.5), 0.049],
    [...point(69.18, -5.04), 0.047],
    [-135.771, -112.697],
  ];
  const south = [
    [-130.75, -107.982],
    [...point(78.05, -5.51), 0.057],
    [...point(79.51, -4.71), 0.048],
    point(81.52, -4.29),
    point(84.81, -4.24),
  ];
  const road = point(84.81, 3.98);
  slab([...west, road, ...rev(south), ...rev(north)]);
  curb([...drive.east, ...north.slice(1)], 1);
  stripe([point(16.21, -0.05), point(73.81, -0.112), point(84.81, -0.134)]);

  slab(
    [...west, road, point(84.81, 8.77), point(65, 8.91), point(16.21, 9.05)],
    t.path,
    0.034,
  );
  walk([
    ...north,
    point(68.62, -7.49),
    point(64.1, -7.47),
    point(16.21, -7.36),
  ]);
  walk([
    interpolate(point(16.21, -7.36), point(64.1, -7.47), 0.287),
    interpolate(point(16.21, -7.36), point(64.1, -7.47), 0.342),
    [-157.943468, -142.922795],
    [-159.874473, -144.736195],
  ]);
  walk([
    ...south,
    point(84.81, -7.4),
    point(81.39, -7.25),
    [-128.171, -105.56],
  ]);
  line(point(70.34, -5.31), point(73.35, -5.31), 0.23);
  const [x, z] = point(79.44, -5.78);
  b.box(x, 1.174, z, 0.054, 2.367, 0.047, 0x787671, -2.46);
  b.box(x, 0.251, z, 0.49, 0.498, 0.46, 0x9f9c8e, -2.46);
  b.box(x, 2.11, z, 0.848, 0.506, 0.035, 0x606164, -2.46);
  b.panel(
    x - 0.03,
    2.11,
    z - 0.036,
    0.834,
    0.494,
    -2.46,
    (g, w, h) => {
      g.fillStyle = "#edece4";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#191919";
      g.font = "bold 36px Arial";
      g.textAlign = "center";
      for (const [i, label] of ["NO", "PEDESTRIAN", "ACCESS"].entries())
        g.fillText(label, w / 2, h * (0.3 + i * 0.286), w * 0.92);
    },
    256,
  );
  b.walls.between(-0.1, 2.35).add([x, z], [x, z], 0.204, false);
  return { west: [...drive.west, west[1], road], east: south };
}
function lake(
  p: ReturnType<typeof ringPaving>,
  drive: { west: (number[] | undefined)[]; east: number[][] },
) {
  const west = drive.west.at(-1),
    east = drive.east.at(-1);
  const { slab, curb, line, stripe, band, yellow } = p;
  const front = [
    east,
    point(98, -4.36),
    point(111, -4.43),
    point(134.8, -4.68),
    point(154, -5.01),
    point(160, -5.06),
    [-71.778734, -46.085355],
  ];
  const bank = [
    west,
    point(98, 3.94),
    point(111, 3.83),
    point(134.8, 3.54),
    point(154, 3.15),
    point(160, 2.98),
    [-76.901266, -41.314645],
  ];
  band(front, bank);
  curb([...drive.east, ...front.slice(1)], 1);
  curb([...drive.west, ...bank.slice(1)], -1);
  stripe([
    point(84.81, -0.134),
    point(111, -0.305),
    point(134.8, -0.583),
    point(154, -0.947),
    [-74.34, -43.7],
  ]);
  // Faded exclusion markings, a narrow strip inside each kerb.
  for (const dir of [-1, 1]) {
    const at = (s: number, v: number) =>
      point(s, -0.204 - 0.015 * (s - 102) + dir * v);
    line(at(102, 2.931), at(156, 2.931), 0.083, yellow);
    for (let i = 102; i < 156; i += 2.22)
      line(at(i, 2.998), at(i + 0.86, 3.781), 0.074, yellow);
  }
  // Back of the east landing bows into the lawn at both ends,
  // enclosing separate planted islands at the SLC door.
  const walk = (a: (number[] | undefined)[]) => slab(a, t.court, 0.034);
  const inlet = point(105.2, -7.53),
    exit = point(158.7, -8.46);
  walk([
    ...front,
    [-70.779958, -45.603819],
    [-69.064968, -47.353479],
    exit,
    point(154.2, -8.76),
    point(149.21, -8.42),
    point(138.02, -8.19),
    [-81.17, -72.782],
    [-84.464, -75.876],
    point(132.38, -8.13),
    point(112.7, -7.81),
    inlet,
    point(94.8, -7.62),
    point(84.81, -7.4),
  ]);
  walk([
    inlet,
    point(112.7, -7.81),
    point(117.82, -10.47),
    point(122.59, -12.76),
    point(128.46, -14.14),
    interpolate(point(132.38, -8.13), [-84.464, -75.876], 0.738),
    interpolate(point(132.38, -8.13), [-84.464, -75.876], 0.957),
    point(128.08, -16.07),
    point(121.13, -15.25),
    point(114.26, -11.89),
    point(108.72, -8.91),
  ]);
  walk([
    interpolate(point(138.02, -8.19), [-81.17, -72.782], 0.797),
    [-79.92, -69.14],
    [-77.42, -65.45],
    [-76.56, -62.15],
    [-75.86, -59.44],
    [-75.48, -57.2],
    [-75.42, -55.85],
    point(154.2, -8.76),
    exit,
    [-72.63, -52.9],
    [-72.96, -57.85],
    [-72.19, -59.37],
    [-68.034768, -58.800757],
    [-67.51181, -61.194293],
    [-73.64, -62.93],
    [-74.9, -65.27],
    [-77.03, -69.62],
    [-80.48, -73.32],
    interpolate(point(138.02, -8.19), [-81.17, -72.782], 0.966),
  ]);
  slab(
    [
      ...bank,
      [-71.750091, -32.755548],
      [-74.183379, -30.239776],
      [-83.02, -38.86],
      [-92.22, -48.43],
      [-94.38, -49.37],
      [-96.06, -49.61],
      [-97.18, -48.76],
      [-97.642, -45.107],
      [-101.137, -45.273],
      [-100.69, -55.06],
      [-100.86, -56.93],
      [-101.91, -58.38],
      point(107.03, 8.62),
      point(84.81, 8.77),
    ],
    t.path,
    0.034,
  );
}

// Carry the curb traces through the changes of surface. Mitres stay
// continuous even where one end of a section turns onto a side road.
export function westRoad(b: Build) {
  const p = ringPaving(b, westGrade);
  const drive = bend(p);
  villageTrail(p);
  const pac = pacApproach(b, p, drive);
  const ramp = bikeCentre(b, p, pac);
  lake(p, ramp);
  for (const [x, z, a] of [
    [-236.19, -285.99, 0.23],
    [-236.61, -263.49, -0.16],
    [-237.49, -234.76, 0.13],
    [-231.74, -208.47, 0.39],
    [-211.82, -175.83, 0.67],
    [-196.64, -159.19, 0.77],
    [-177.97, -139.83, 0.781],
    [-159.01, -120.52, 0.781],
    [-140.99, -102.03, 0.77],
    [-121.7, -82.65, 0.78],
    [-104.63, -65.03, 0.77],
    [-86.94, -47.43, 0.8],
  ]) {
    ringLamp(b, x, z, a, westGrade(x, z));
  }
}
