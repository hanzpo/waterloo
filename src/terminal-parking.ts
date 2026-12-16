import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import { terminalCourts } from "./terminal-courts.ts";
import { textures as t } from "./build.ts";
import { eastGrade } from "./east-grade.ts";
import { parkOnSlope } from "./parking-grade.ts";
import { zebra } from "./tutte-junction.ts";

// These old lot outlines have service roads painted on top. On
// the EC4 side there was no asphalt at all between the service roads.
export function terminalLot([[x, z]]: number[][]) {
  return (
    (x === 351.99 && z === -164.96) ||
    (x === 564.91 && z === -170.65) ||
    (x === 405.1 && z === -304.35) ||
    (x === 423.77 && z === -207.93)
  );
}
const internal = new Set([
  "366.14,-228.18",
  "383.87,-228.21",
  "550.82,-257.25",
  "332.86,-295.8",
  "349.88,-228.15",
  "567.75,-204.28",
  "452.1,-256.75",
  "332.06,-228.12",
  "397.57,-205.23",
  "508.28,-144.57",
  "421.02,-146.01",
  "360.68,-109.84",
  "421.68,-121.49",
  "399.99,-68.62",
  "380.94,-101.37",
  "446.61,-157.13",
  "447.31,-140.04",
  "447.67,-131.42",
  "443.99,-131.34",
  "436.48,-130.99",
  "427.97,-125.89",
  "356.77,-104.34",
  "428.06,-117.3",
  "421.49,-128.6",
  "397.35,-257.67",
  "414.94,-211.76",
  "435.33,-183.23",
  "425.5,-195.45",
  "388.13,-297.94",
  "400.67,-273.49",
  "428.05,-284",
  "434.94,-291",
  "435.55,-272.8",
  "436.38,-273.06",
  "425.75,-243.67",
  "535.24,-257.21",
  "489.82,-273.24",
  "445.57,-277.72",
  "444.61,-301.26",
  "478.64,-273.58",
]);
export function inTerminalLot(type: string, path: number[][], i: number) {
  const [x, z] = path[i - 1];
  // Keep the outer lengths toward Phillip Street, E5 and the north
  // end of campus. Their joints coincide with the new aprons.
  if (type === "service") {
    if (path[0][0] === 444.51) return z <= -86.82;
    if (path[0][0] === 441.73) return x < 578.94;
    if (path[0][0] === 442.28) return true;
    if (path[0][0] === 402.94) return z >= -319.86;
    if (path[0][0] === 563.81) return z === -271.05;
    if (path[0][0] === 529.37) return z === -272.06;
    if (path[0][0] === 498.38) return z === -291.12;
  }
  if (type === "footway" && x === 356.77 && z === -104.34) return true;
  return internal.has(path[0].join(","));
}

const poles = [
  // Retain the north court pairings, with their feet between stalls.
  [341.2, -211.51, 341.207, -211.314],
  [375.12, -211.14, 375.362, -211.238],
  [405.93, -210.18, 405.913, -210.143],
  [440.01, -209.81, 440.02, -209.744],
  [440.35, -246.37, 440.374, -246.281],
  [406.27, -246.66, 406.091, -246.667],
  [432.56, -272.78, 432.648, -272.817],
  [468.06, -267.08, 468.07, -267.072],
  [496.8, -266.76, 496.802, -266.867],
  [524.6, -266.82, 524.607, -266.635],
  [559.98, -253.03, 559.963, -253.07],
  [560.14, -207.25, 560.086, -207.39],
  [388.21, -136.37, 388.161, -135.627],
  [435.14, -151.11, 435.033, -151.139],
];
export const terminalLight = (x: number, z: number) =>
  poles.some(([u, v]) => u === x && v === z);
function twinLights(b: Build) {
  const metal = 0x494f52;
  for (const [, , x, z] of poles) {
    const y = eastGrade(x, z);
    b.pole(x, y! + 0.259, z, 0.522, 0.552, 0xadaaa0);
    b.box(x, y! + 4.482, z, 0.144, 7.92, 0.144, metal);
    b.box(x, y! + 8.281, z, 1.076, 0.087, 0.083, metal);
    for (const s of [-1, 1]) {
      b.box(x + 0.686 * s, y! + 8.296, z, 0.468, 0.113, 0.314, metal);
      b.box(x + 0.686 * s, y! + 8.229, z, 0.414, 0.028, 0.257, 0xe0d8ba);
    }
    b.walls.below(y! + 8.36).add([x, z], [x, z], 0.261);
  }
}

// Row axes follow the individual paint joints. The west and north
// groups change pitch and angle around the East Campus service bays.
// Offsets are signed metres from the centre line, along a bay's length.
function paintRows(p: ReturnType<typeof ringPaving>) {
  const draw = (
    at: (k: number, lo: number) => number[],
    divisions: number[],
    lo: number,
    hi: number,
  ) => {
    for (const k of divisions) p.line(at(k, lo), at(k, hi), 0.092);
    if (lo < 0 && hi > 0)
      p.line(
        at(divisions[0], 0),
        at(divisions.at(-1)!, 0),
        0.102,
        p.white,
        0.032,
      );
  };
  return {
    across(
      x: number,
      z: number,
      a: number,
      divisions: number[],
      lo: number,
      hi: number,
    ) {
      draw(
        (u: number, v: number) => [u + a * v, z + v - (u - x) * a],
        divisions,
        lo,
        hi,
      );
    },
    along(
      x: number,
      z: number,
      a: number,
      divisions: number[],
      lo: number,
      hi: number,
    ) {
      draw(
        (v: number, u: number) => [x + u + (v - z) * a, v - a * u],
        divisions,
        lo,
        hi,
      );
    },
  };
}

export function terminalParking(b: Build, p: ReturnType<typeof ringPaving>) {
  const paint = paintRows(p);
  const west = engineeringLot(p, paint);
  eastHall(p, paint, west);
  terminalCourts(p, paint);
  twinLights(b);
}

// The island beside the west exit has a ramp leading to a zebra,
// a narrow grass tongue, then a concrete walkway to the bike shelter.
function engineeringLot(
  p: ReturnType<typeof ringPaving>,
  { across, along }: ReturnType<typeof paintRows>,
) {
  const { slab, curb, line, decal } = p;
  const north = [350.67, -166.45],
    south = [413.18, -167.99],
    east = [425.003, -168.429],
    top = [425.491, -153.617],
    right = [431.186, -153.763],
    foot = [431.743, -131.139],
    end = [426.361, -131.032],
    lower = [427.581, -106.604],
    west = [352.804, -104.563];
  slab([north, south, east, top, end, lower, west]);
  slab([top, right, foot, end]);
  curb([[351.621, -166.473, 0.054], south, east, top, right, foot], 1);
  curb(
    [
      [350.978, -161.103, 0.052],
      [351.133, -159.694],
      [351.604, -146.84],
      [351.742, -145.342, 0.049],
      [351.974, -137.899, 0.049],
      [352.107, -136.381],
      [352.542, -117.844],
      [352.626, -116.897, 0.052],
      [...west, 0.049],
    ],
    -1,
  );
  // The internal road circles three rows, the last shortened to clear
  // the visitor gate. The west accessible row leaves a raised walk at
  // the two hatched aisles, clear of the pond slope.
  // prettier-ignore
  across(364,-153.224,.0233,[363.958,366.506,369.091,371.702,374.293,376.91,379.436,382.028,384.623,387.252,389.868,392.423,395.001,397.586,400.179,402.719,405.314,407.926,410.567,413.107,415.73,418.314],-5.89,5.703);
  // prettier-ignore
  across(364.27,-135.183,.0234,[364.271,366.911,369.526,372.111,374.691,377.218,379.817,382.424,385.032,387.628,390.171,392.789,395.372,397.959,400.55,403.166,405.772,408.382,410.986,413.547,416.174,418.753],-5.657,5.811);
  // prettier-ignore
  across(365.089,-116.749,.0245,[365.089,367.726,370.294,372.932,375.516,378.109,380.668,383.273,385.912,388.492,391.089,393.698,396.265,398.878,401.447,404.071,406.658,409.254,411.841],-5.792,5.702);
  // prettier-ignore
  along(350.885,-160.23,.0345,[-160.291,-157.731,-155.114,-152.584,-149.881,-147.36,-144.814,-142.285,-139.772,-137.154,-134.46,-131.894,-129.386,-126.719,-124.15,-121.587,-118.967,-116.429,-112.983,-111.361,-108.761,-106.145],.292,5.637);
  along(
    431.184,
    -153.49,
    0.024,
    [
      -153.52, -150.712, -147.943, -145.094, -142.332, -139.639, -136.78,
      -134.013, -131.411,
    ],
    -5.416,
    -0.305,
  );
  for (const z of [
    -159.225, -146.066, -143.579, -141.054, -138.452, -114.738, -110.053,
    -107.446,
  ])
    decal(
      355.787 + 0.0345 * (z + 160),
      z,
      Math.PI * 0.5 + 0.034,
      1.426,
      1.44,
      2,
    );
  for (const x of [351.416, 352.526, 353.726, 354.855, 355.917]) {
    const dx = Math.min(356.173 - x, 2.641);
    line([x, -165.754], [x + dx, -165.754 + dx * 1.893], 0.112);
  }
  for (const z of [-112.846, -106.069])
    for (const x of [353.664, 354.901, 356.112, 357.274])
      line([x, z + 1.201], [x + 0.843, z + 0.027], 0.107);

  const island = [
    [437.125, -159.304],
    [435.895, -157.466],
    [435.593, -155.941],
    [436.454, -131.261],
  ];
  const nose = [
    island.at(-1)!,
    [436.574, -127.307],
    [436.221, -126.411],
    [435.384, -125.735],
    [434.418, -125.518],
    [428.214, -125.322],
    [427.341, -125.623],
    [426.815, -126.428],
    end,
  ];
  const toe = [
    lower,
    [434.046, -106.799],
    [435.516, -107.164],
    [436.627, -108.138],
    [437.146, -109.218],
    [437.219, -110.486],
    [437.061, -115.839],
    [436.534, -116.789],
    [435.593, -117.339],
    [434.491, -117.529],
    [429.565, -117.398],
    [428.369, -116.902],
    [427.541, -115.806],
    [427.232, -114.56],
  ];
  // Rolled corners lead straight into a ladder crossing. The inside
  // edges split around turf, which continues to the back of each kerb.
  slab(
    [
      nose[0],
      foot,
      end,
      ...nose.slice(5, 8).reverse(),
      [428.67, -125.337],
      [428.495, -129.117],
      [436.509, -129.318],
    ],
    t.path,
    0.037,
  );
  slab(
    [
      lower,
      ...toe.slice(1, 4),
      [434.953, -107.741],
      [429.435, -107.319],
      [429.18, -117.238],
      ...toe.slice(11),
    ],
    t.path,
    0.037,
  );
  slab([...nose.slice(2).reverse(), ...toe.slice(7), lower]);
  curb(
    [
      ...island.slice(0, 3),
      [436.404, -132.66],
      [...nose[0]!, 0.046],
      [436.51, -129.264, 0.046],
      ...nose.slice(1, 5),
      [428.214, -125.322, 0.045],
      [427.341, -125.623, 0.045],
      ...nose.slice(7),
    ]!,
    -1,
  );
  curb(
    [
      [...toe[0], 0.045],
      [429.51, -106.662, 0.047],
      [430.513, -106.692],
      ...toe.slice(1, 10),
      [429.565, -117.398, 0.046],
      [428.369, -116.902, 0.047],
      ...toe.slice(12),
    ],
    1,
  );
  zebra(
    p,
    [426.887, -124.574],
    [427.12, -117.805],
    [428.838, -124.631],
    [429.083, -117.866],
    6,
    0.358,
  );
  const separator = [
    [429.748, -121.689],
    [430.119, -121.999],
    [435.099, -122.111],
    [435.56, -121.803],
    [435.468, -121.414],
    [435.086, -121.167],
    [430.184, -121.045],
    [429.756, -121.237],
  ];
  // Concrete median with two inset beds. It is low enough to roll
  // across at walking speed. The tactile plates are separate from the
  // white zebra stripes, on the dropped portions of the two curbs.
  slab(separator, t.stone, 0.081);
  slab(
    [
      [430.006, -121.711],
      [432.324, -121.786],
      [432.316, -121.198],
      [430.023, -121.174],
    ],
    t.herring,
    0.087,
  );
  slab(
    [
      [434.002, -121.871],
      [435.041, -121.921],
      [435.226, -121.603],
      [434.949, -121.359],
      [434.023, -121.318],
    ],
    t.herring,
    0.087,
  );
  for (const [x, z, dx, dz] of [
    [427.324, -126.834, 0.498, 1.01],
    [427.81, -115.223, 0.482, -1.006],
    [435.136, -106.275, 1.054, -0.582],
    [435.709, -130.701, 0.041, 1.087],
    [448.433, -130.295, 0.098, 1.073],
  ]) {
    const a = [x, z],
      d = [x + dx, z + dz];
    line(a, d, 0.342, t.herring, 0.053);
  }
  const street = [
    [435.906, -105.854],
    [434.312, -105.261],
    [358.375, -103.441],
  ];
  slab(
    [west, lower, ...toe.slice(1, 4), ...street, [355.389, -103.409]],
    t.path,
    0.038,
  );
  // Loading access stops against E5. The next pad belongs to the
  // Perkins&Will court, including its strip of contrasting pavers.
  const walk = [438.94489, -98.75613];
  const bend = [street[1], [436.044, -103.814], [437.593, -101.426], walk];
  slab([
    street[2],
    ...bend,
    [393.85517, -97.72782],
    [372.534, -97.233],
    [372.793, -80.275],
    [367.372, -80.215],
    [367.11, -97.089],
    [359.481, -97.011],
  ]);
  curb(
    [
      [395, -97.754],
      [397.439, -97.812],
      [398.459, -97.832, 0.043],
      [404.77, -97.976, 0.055],
      [405.838, -98.001],
      [436.777, -98.665],
      walk,
    ],
    -1,
  );
  return [
    ...island,
    ...nose.slice(1, 3),
    ...toe.slice(3, 8).reverse(),
    street[0],
    ...bend,
  ];
}

// ECH has a wide truck apron. The two interrupted concrete islands
// separate the loading bays from the through road to Phillip Street.
function eastHall(
  p: ReturnType<typeof ringPaving>,
  { across, along }: ReturnType<typeof paintRows>,
  west: number[][],
) {
  const { slab, curb, line, decal } = p;
  const top = [442.257, -159.579];
  const walk = [
    [445.427, -157.09],
    [447.677, -157.128],
    [447.983, -165.131],
  ];
  const inlet = [
    top,
    [442.63, -157.973],
    [443.231, -156.659],
    [444.009, -156.159],
    [446.503, -156.157],
    [447.416, -156.446],
    walk[1],
  ];
  const outer = [
    [455.84, -165.19],
    [456.65, -138.76],
    [448.953, -138.696],
    [447.685, -138.233],
    [447.061, -137.322],
    [446.934, -136.314],
    [447.035, -131.775],
    [447.463, -130.151],
    [448.736, -128.349],
    [450.467, -127.091],
    [452.921, -126.489],
  ];
  slab(
    [walk[0], ...inlet.slice(3), walk[2], [447.756, -165.126]],
    t.path,
    0.037,
  );
  slab([...inlet, walk[2], ...outer, ...west.slice(0, 5).reverse()]!);
  curb([...inlet.slice(0, -1), [447.677, -157.128, 0.052], walk[2]], 1);

  slab(
    [
      outer[1],
      [479.83, -139.4],
      [479.878, -137.168],
      [476.807, -137.093],
      [477.071, -127.383],
      [475.059, -127.31],
      [474.793, -137.026],
      [448.317, -136.381],
      [448.438, -131.013],
      outer[6],
      ...outer.slice(2, 6).reverse(),
    ],
    t.path,
    0.036,
  );
  line([450.331, -165.056], [450.448, -159.671], 0.095);
  line([453.037, -165.125], [453.165, -159.747], 0.095);
  line([449.215, -144.742], [455.841, -144.96], 0.096);
  decal(451.503, -141.301, 1.608, 1.57, 1.592, 2);

  const dock = [
    [488.26, -106.27],
    [482.9, -97.6],
    [479.737, -97.884],
    [476.208, -99.053],
    [473.387, -100.98],
    [471.658, -103.396],
    [470.511, -106.129],
  ];
  const spur = [
    [488.26, -106.27],
    [488.396, -110.481],
    [488.78, -111.858],
    [489.549, -112.963],
    [490.683, -113.587],
    [492.018, -113.944],
    [509.125, -114.396],
    [510.531, -114.046],
    [511.782, -113.318],
    [512.583, -112.342],
    [513.014, -110.91],
    [513.174, -106.997],
  ];
  const elbow = [
    [439.221, -86.923],
    [444.89, -86.745],
    [447.214, -88.539],
    [450.609, -90.11],
    [453.744, -90.721],
    [459.406, -90.901],
    [465.845, -92.789],
    [470.477, -95.404],
    [473.592, -98.531],
    dock[3],
  ];
  // The west boundary follows the two grass noses and the paver court.
  slab([
    ...west.slice(4)!,
    ...elbow!,
    ...dock.slice(0, 3).reverse()!,
    ...spur.slice(1, 6)!,
    outer.at(-1)!,
  ]);
  curb(spur.slice(0, 6), 1);
  curb(spur.slice(6).reverse(), -1);
  curb(dock.slice(1), 1);
  slab([dock[0], [482.9, -97.6], [488.57, -97.78]], t.path, 0.033);
  const mouth = [
    [503.141, -127.867],
    [504.329, -128.123],
    [504.91, -128.872],
    [505.111, -130.227],
    [505.036, -135.456],
    [510.756, -135.606],
    [510.907, -130.118],
    [511.217, -129.105],
    [511.985, -128.427],
    [513.568, -128.166],
  ];
  const street = [
    outer.at(-1)!,
    ...mouth,
    [534.671, -128.984],
    [553.909, -131.721],
    [578.829, -130.6],
  ];
  const crossing = [
    [579.057, -125.583],
    [532.02, -120.094],
    [512.779, -119.341],
    spur[6],
    spur[5],
  ];
  slab([...street, ...crossing]!);
  curb([...outer.slice(2), ...street.slice(1, 6)]!, 1);
  curb(street.slice(6)!, 1);
  // ECH walk ties the two gaps in the truck apron to the loading doors.
  slab(
    [
      spur[6],
      [511.761, -114.472],
      [511.626, -117.647],
      crossing[2],
      [513.13, -114.511],
      [531.504, -115.201],
      [531.677, -116.061],
      [574.326, -117.388],
      [574.411, -115.947],
      [513.151, -113.079],
      [513.328, -110.447],
      ...spur.slice(7, 11).reverse(),
    ],
    t.path,
    0.034,
  );
  slab(
    [
      [500.258, -114.16],
      [502.579, -114.219],
      [502.73, -106.727],
      [500.461, -106.632],
    ],
    t.path,
    0.035,
  );
  const edge = [
    [483.304, -166.476],
    [565.843, -168.318],
    [566.294, -142.228],
    [546.827, -141.801],
    [545.981, -137.419],
    mouth[5],
    mouth[4],
    [484.051, -134.857],
  ];
  slab(edge);
  curb(edge.slice(0, 5), 1);
  curb([...edge.slice(6), edge[0]], 1);
  // Mixed fleet parking. The short centre pair and the row on the
  // high side are offset to leave a truck turning aisle at the throat.
  // prettier-ignore
  across(493.05,-166.55,.0233,[493.05,495.992,498.805,501.792,504.772,507.529,510.613,513.612,516.382,519.24,522.213,525.087,528.069,531.025,534.161,537.363,540.38,543.365,546.931,550.382,553.881,557.132],.318,5.932);
  across(
    514.451,
    -135.642,
    0.051,
    [
      514.451, 517.447, 520.541, 523.948, 526.989, 530.198, 533.231, 536.529,
      539.844, 543.251,
    ],
    -5.791,
    -0.211,
  );
  along(
    487.35,
    -154.858,
    0.025,
    [
      -156.416, -153.692, -150.556, -147.603, -144.285, -141.18, -138.103,
      -135.211,
    ],
    -2.951,
    2.957,
  );
  along(525.43, -153.18, 0.031, [-155.184, -152.392, -149.477], -8.89, 9.421);
  along(
    565.694,
    -153.84,
    0.026,
    [-157.061, -154.238, -151.12, -148.32],
    -5.48,
    -0.172,
  );
}
// The PSE group is busiest beside the bike canopy. Keep the terminal's
// designated transfer spaces open. The car models and occupancy are
// illustrative, with a small spread across the other three courts.
export function terminalBays() {
  const parking = [[], []];
  for (const [m, x, z, a, paint] of [
    [0, 365.187, -155.98, 0.025, 0xe9ebeb],
    [1, 372.947, -156.207, 3.144, 0x293643],
    [0, 388.516, -156.69, 0.038, 0x48515c],
    [0, 396.597, -138.889, 3.148, 0xccc9c1],
    [1, 412.307, -133.485, 0.048, 0xb88351],
    [0, 371.677, -114.059, 3.173, 0xdddcd9],
    [0, 376.867, -114.258, 0.039, 0xa1342b],
    [1, 397.493, -120.396, 0.018, 0x34373a],
    [0, 405.401, -115.017, 3.176, 0x9da6ae],
    // EC2, south-facing bays behind the long canopy and side aisles.
    [1, 342.012, -198.426, 3.193, 0x464d4e],
    [0, 364.051, -198.629, 0.022, 0xb43c2b],
    [0, 391.704, -199.264, 3.151, 0xdee4e1],
    [1, 355.842, -218.241, -1.53, 0x32607f],
    [0, 378.005, -218.226, -1.579, 0x889295],
    [0, 403.243, -227.158, 1.572, 0x292e37],
    // EC4 and the AVR service fleet.
    [1, 453.397, -220.228, 1.575, 0xcdcece],
    [0, 512.681, -209.321, 3.114, 0x454a50],
    [0, 545.239, -219.036, 1.558, 0xf0f0ed],
    [1, 500.081, -163.624, 0.035, 0xdce0dc],
    [1, 529.499, -164.192, 0.049, 0xe6e5e1],
  ])
    parkOnSlope(parking, m, x, z, a, paint);
  return parking;
}
