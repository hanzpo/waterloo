import { clubGaps, northClubs, southClubs } from "./stc-clubs.ts";
import { scienceFloors, biologyFloors } from "./science-levels.ts";
import { nhBridge } from "./stc-floors.ts";
import { lowerHalls } from "./teaching-plan.ts";
const [b, g, m, t, fourth, fifth] = scienceFloors;
const [, b2] = biologyFloors;
const roof = fifth + 4.721,
  { PI } = Math;
export interface StcDoor {
  name: string;
  x: number;
  z: number;
  angle: number;
  width: number;
  y: number;
  internal: boolean;
  building: string;
  kind: string;
  single: boolean;
  clear: number;
}
export const stcDoors: StcDoor[] = [],
  partitions: {
    a: number[];
    q: number[];
    y: number;
    top: number;
    openings: {
      l: number[];
      r: number[];
      width: number;
      name: string;
      kind: string;
      station: number;
    }[];
    face: string;
  }[] = [],
  closedRooms: [
    string | number,
    number,
    string | number,
    number,
    string | number,
  ][] = [];
// These are the same wall intervals removed from the Blender model.
// Scalar stations are measured along world X or Z. On the diagonal
// walls, the supplied point is projected onto the centre line.
// A break in a wall: its name, its place along the wall, its width, then
// the kind, the side it opens to and more about the door.
export type Gap = [
  name: string,
  at: number | number[],
  width: number,
  kind?: string,
  sign?: number,
  details?: object,
];

function wall(
  a: number[],
  q: number[],
  y: number,
  top: number,
  gaps: Gap[] = [],
  face = "ivory",
) {
  const [x, z] = a,
    dx = q[0] - x,
    dz = q[1] - z;
  const length = Math.hypot(dx, dz);
  const openings = gaps
    .map(([name, p, width, kind = "passage", sign = 1, details = {}]) => {
      const k =
        typeof p === "number"
          ? dx
            ? (p - x) / dx
            : (p - z) / dz
          : ((p[0] - x) * dx + (p[1] - z) * dz) / (length * length);
      const station = k * length;
      const angle = Math.atan2(-dz, dx) + (sign < 0 ? PI : 0);
      if (kind !== "gap") {
        const single = width < 1.48;
        stcDoors.push({
          name,
          x: x + dx * k,
          z: z + dz * k,
          angle,
          width,
          y,
          internal: true,
          building: "STC",
          kind,
          single,
          clear: width - (single ? 0.108 : 0.149),
          ...details,
        });
      }
      const l = (station - width * 0.5) / length,
        r = (station + width * 0.5) / length;
      return {
        l: [x + dx * l, z + dz * l],
        r: [x + dx * r, z + dz * r],
        width,
        name,
        kind,
        station,
      };
    })
    .sort((a, b) => a.station - b.station);
  partitions.push({ a, q, y, top, openings, face });
}
type Span = [y: number, top: number, gaps?: Gap[], face?: string];
const horizontal = (z: number, l: number, r: number, ...rest: Span) =>
  wall([l, z], [r, z], ...rest);
const vertical = (x: number, n: number, s: number, ...rest: Span) =>
  wall([x, n], [x, s], ...rest);
function run(y: number, top: number, points: number[][], face?: string) {
  for (let i = 1; i < points.length; i++)
    wall(points[i - 1], points[i], y, top, [], face);
}
const outside = { internal: false, assist: true };
const pair = (
  id: string,
  p: number[] | number,
  sign = 1,
  more: object = {},
): Gap => [id, p, 2.045, "lecture", sign, more];
// 1801 follows the old B2 south wall. The two independent banks on
// each side of the vestibule have a structural mullion between them.
for (const [x, outer] of [
  [-18.38, true],
  [-12.795, false],
] satisfies [number, boolean][]) {
  vertical(
    x,
    40.05,
    46.131,
    g,
    m,
    [
      [
        (outer ? "1801" : "1803") + " N",
        42.232,
        2.07,
        "glass",
        1,
        outer ? outside : { assist: true },
      ],
      [
        (outer ? "1801" : "1803") + " S",
        44.606,
        2.07,
        "glass",
        1,
        outer ? outside : { assist: true },
      ],
    ],
    "vestibule",
  );
}
run(
  g,
  m,
  [
    [-20.044, 46.134],
    [-11.294, 46.134],
    [-11.294, 51.016],
    [-20.044, 51.016],
  ],
  "slate",
);
vertical(
  -20.044,
  46.134,
  51.016,
  g,
  m,
  [["1815", 47.439, 2.084, "passage", 1, { internal: false }]],
  "outside",
);
horizontal(50.856, -26.224, -20.044, g, g + 3.827, [], "outside");
run(
  g,
  m,
  [
    [-18.015, 51.016],
    [-18.015, 60.615],
    [10.302, 79.457],
  ],
  "outside",
);
horizontal(
  79.457,
  10.302,
  23.321,
  g,
  m,
  [["1804A", 17.528, 2.077, "glass", 1, outside]],
  "outside",
);
vertical(23.321, 79.457, 89.153, g, m, [], "outside");
horizontal(89.153, 23.321, 34.045, g, m, [], "outside");
vertical(
  34.045,
  89.153,
  95.676,
  g,
  m,
  [["1824", 90.092, 1.185, "passage", 1, { internal: false }]],
  "outside",
);
run(
  g,
  m,
  [
    [34.045, 95.676],
    [40.493, 95.676],
    [40.493, 93.54],
  ],
  "outside",
);
for (const [z, outer] of [
  [93.54, true],
  [90.753, false],
] satisfies [number, boolean][]) {
  horizontal(
    z,
    40.493,
    46.96,
    g,
    m,
    [
      [
        "1822 " + (outer ? "outside" : "inside"),
        43.853,
        2.032,
        "glass",
        1,
        outer ? outside : { assist: true },
      ],
    ],
    "vestibule",
  );
}
vertical(46.96, 84.352, 93.54, g, m, [], "slate");
run(
  g,
  m,
  [
    [46.96, 84.352],
    [53.271, 84.352],
    [53.271, 88.19],
    [46.96, 88.19],
  ],
  "slate",
);
vertical(46.96, 40.05, 84.352, b, t + 3.643, [], "brick");
vertical(40.493, 88.527, 95.676, g, m, [], "slate");
horizontal(88.527, 34.045, 40.493, g, m);
horizontal(92.463, 34.045, 40.493, g, m);
run(g, m, [
  [34.045, 89.153],
  [34.045, 86.112],
  [37.801, 86.112],
  [37.801, 84.856],
]);
horizontal(84.856, 37.801, 40.549, g, m, [], "slate");
// The front lobbies wrap around the chalk rail with the second door
// pair on a different axis. The rear has a six-door sound lock.
for (const [s, letter] of [
  [-1, "B"],
  [1, "C"],
] satisfies [number, string][]) {
  const p = (x: number, r: number): [number, number] => [x, 60.445 + s * r];
  wall(
    p(-1.021, 6.954),
    p(0.278, 4.975),
    g,
    m,
    [pair("1012" + letter, p(-0.355, 5.944), s)],
    "walnut",
  );
  wall(p(-1.021, 6.954), p(5.528, 11.117), g, m, [], "walnut");
  wall(
    p(0.278, 4.975),
    p(9.725, 11.039),
    g,
    t,
    [pair("1012 " + letter + " inner", p(4.21, 7.504), s)],
    "oak",
  );
  wall(p(5.528, 11.117), p(19.981, 11.117), g, t, [], "oak");
  wall(p(19.981, 11.117), p(29.543, 11.117), m, t, [], "oak");
  wall(p(6.482, 11.117), p(7.376, 9.536), g, m, [], "oak");
}
vertical(1.302, 54.813, 66.077, g, t, [], "board");
vertical(19.981, 49.328, 71.562, g, g + 2.967, [], "concrete");
vertical(27.214, 53.867, 67.023, m, t, [pair("1012 rear", 60.445, -1)], "oak");
horizontal(
  53.867,
  27.214,
  29.543,
  m,
  t,
  [pair("1012 upper N", 28.384, 1)],
  "oak",
);
horizontal(
  67.023,
  27.214,
  29.543,
  m,
  t,
  [pair("1012 upper S", 28.384, -1)],
  "oak",
);
vertical(
  29.543,
  49.328,
  71.562,
  m,
  t,
  [
    pair("2012 N", 57.771, -1),
    pair("2012", 60.445, -1),
    pair("2012 S", 63.119, -1),
  ],
  "walnut",
);
// 1814 passes beneath the rear tiers. The two single 1019 doors
// occupy opposite ends of the room's west wall.
vertical(23.493, 49.328, 71.567, g, g + 2.967, [
  ["1019 north", 59.193, 1.073, "lecture", 1, { swing: -1 }],
  ["1019 south", 63.766, 1.073, "lecture", 1, { swing: -1, hinge: 1 }],
]);
horizontal(49.328, 23.493, 31.583, g, g + 2.967, [
  ["1013", 27.731, 1.941, "glass", -1],
]);
// L-shaped glazed study space. The store and kitchenette are separate.
horizontal(55.374, 23.493, 27.215, g, g + 2.967);
vertical(27.215, 55.374, 58.494, g, g + 2.967);
closedRooms.push(["1013B", 24.203, 55.274, g, PI]);
horizontal(58.494, 23.493, 32.424, g, g + 2.967);
horizontal(64.384, 23.493, 40.547, g, g + 2.967);
vertical(32.424, 55.374, 64.384, g, m);
vertical(31.583, 49.328, 55.374, g, m);
vertical(34.228, 49.622, 55.374, g, m);
horizontal(53.783, 31.583, 34.228, g, m);
horizontal(55.374, 31.583, 40.547, g, m);
horizontal(71.567, 23.493, 40.547, g, g + 2.967, clubGaps(northClubs, 1));
for (const x of [29.12, 34.678]) vertical(x, 64.384, 71.567, g, m);
vertical(
  40.547,
  49.593,
  84.856,
  g,
  m,
  [["1819 reveal", 72.494, 1.798, "gap"]],
  "slate",
);
vertical(23.493, 73.424, 81.984, g, m);
horizontal(73.424, 19.659, 23.493, g, m, [], "walnut");
vertical(25.972, 71.567, 73.424, g, m, [
  ["1819 west", 72.312, 1.061, "glass", 1, { swing: 1 }],
]);
for (const x of [30.123, 33.531, 37.03]) vertical(x, 73.424, 77.976, g, m);
vertical(39.112, 71.567, 73.424, g, m, [
  ["1819 east", 72.735, 1.061, "glass", -1, { swing: 1 }],
]);
closedRooms.push(["1024", 25.031, 73.322, g, PI]);
horizontal(73.424, 23.493, 40.547, g, m, clubGaps(southClubs, -1));
vertical(26.734, 73.424, 77.976, g, m);
horizontal(77.976, 26.734, 40.547, g, m);
vertical(26.734, 77.976, 81.984, g, m);
horizontal(81.984, 23.493, 26.734, g, m);

// Five rooms below the concourse. Three follow the diagonal site boundary.
// The two end rooms are clipped against retaining walls at the corners.
const lowerLine = (
  a: number[],
  q: number[],
  ...more: [gaps?: Gap[], face?: string]
) => wall(a, q, b, g, ...more);
for (const room of lowerHalls) {
  const {
    name,
    frame: { point: p },
  } = room;
  if (name === "0050" || name === "0060") {
    const z = name === "0050" ? 75.758 : 58.275;
    vertical(
      28.163,
      z - 7.77,
      z + 7.77,
      b,
      g,
      [pair(name, z - 6.705, 1)],
      "board",
    );
    horizontal(z - 7.77, 28.163, 44.551, b, g, [], "acoustic");
    if (name === "0050") {
      horizontal(z + 7.77, 28.163, 41.636, b, g, [], "acoustic");
      horizontal(
        z + 7.77,
        41.636,
        44.551,
        b + 1.68,
        g,
        [["0050 upper", 43.529, 1.171, "lecture"]],
        "acoustic",
      );
    } else horizontal(z + 7.77, 28.163, 44.551, b, g, [], "acoustic");
    vertical(44.551, z - 7.77, z + 7.77, b, g, [], "oak");
  } else {
    const first = name === "0010",
      end = name === "0040";
    const left = first ? [-8.487, 47.077] : p(0, 7.77);
    const right = end ? [25.786, 70.197] : p(0, -7.77);
    lowerLine(
      right,
      left,
      [pair(name, p(0, 5.876 * (name === "0040" ? 1 : -1)), -1)],
      "board",
    );
    if (end) {
      lowerLine(right, [25.786, 77.181], [], "acoustic");
      lowerLine([25.786, 77.181], p(16.281, -7.77), [], "acoustic");
      run(
        b,
        g,
        [
          [25.786, 77.181],
          [25.786, 84.404],
          [20.921, 84.404],
        ],
        "ivory",
      );
    } else lowerLine(right, p(16.281, -7.77), [], "acoustic");
    if (first) {
      lowerLine(left, [-11.45, 47.077], [], "ivory");
      lowerLine([-11.45, 47.077], [-17.833, 56.613], [], "acoustic");
      vertical(-17.833, 56.613, 60.428, b, g, [], "acoustic");
      lowerLine([-17.833, 60.428], p(16.281, -7.77), [], "oak");
    } else {
      lowerLine(left, p(16.281, 7.77), [], "acoustic");
      lowerLine(p(16.281, -7.77), p(16.281, 7.77), [], "oak");
    }
  }
}
horizontal(40.224, -17.919, 46.81, b, g);
vertical(-17.916, 40.224, 46.321, b, g);
vertical(-19.997, 46.232, 50.992, b, g);
horizontal(46.232, -19.997, -17.916, b, g);
horizontal(50.992, -19.997, -17.916, b, g);
run(
  b,
  g,
  [
    [46.816, 40.224],
    [46.816, 95.496],
    [34.074, 95.496],
    [34.074, 88.963],
    [23.36, 88.963],
    [23.36, 85.869],
    [19.864, 85.869],
    [7.021, 77.218],
  ],
  "concrete",
);
run(
  b,
  g,
  [
    [28.163, 50.505],
    [28.163, 46.071],
    [34.239, 46.071],
  ],
  "ivory",
);
run(b, g, [
  [28.163, 66.045],
  [28.163, 67.988],
]);
run(b, g, [
  [44.551, 50.505],
  [44.551, 46.74],
  [46.816, 46.74],
]);
vertical(44.551, 66.045, 67.988, b, g);
horizontal(85.941, 23.36, 44.598, b, g);
vertical(44.589, 83.528, 85.942, b, g);
run(b, g, [
  [26.835, 85.941],
  [26.835, 84.447],
  [25.785, 84.447],
]);
// Small preparation rooms form the projecting nib behind the 0020 board.
run(
  b,
  g,
  [
    [4.458, 55.712],
    [6.424, 52.902],
    [14.825, 58.596],
    [14.808, 60.799],
    [13.96, 62.084],
  ],
  "walnut",
);
// Glazed balustrade over the basement. The east and west fire stairs
// have different door positions at each floor.
horizontal(46.232, -17.916, -12.808, b, g, [["0802", -13.846, 1.661]]);
vertical(-12.808, 46.232, 49.131, b, g);
vertical(34.239, 46.069, 49.931, b, g);
horizontal(49.931, 34.239, 44.551, b, g);
horizontal(46.166, 34.239, 40.52, b, g, [["0813", 39.58, 1.343]]);
vertical(40.52, 46.166, 49.931, b, g);
horizontal(46.132, 31.411, 40.526, g, m, [
  ["1813", 39.639, 1.345, "passage", -1],
]);
vertical(40.526, 46.132, 49.622, g, roof, [], "slate");
vertical(34.228, 46.132, 49.622, g, m);
vertical(31.411, 46.132, 49.622, g, m);
horizontal(49.622, 31.411, 40.526, g, m);
for (const [i, y] of [m, t, fourth, fifth].entries()) {
  const next = [t, fourth, fifth, roof][i],
    floor = i + 2;
  horizontal(
    46.08,
    -19.95,
    28.924,
    y,
    next,
    y === m
      ? ([["2809", 25.838, 2.122, "passage", -1]] satisfies [
          string,
          number,
          number,
          string,
          number,
        ][])
      : [],
    "north",
  );
  vertical(-19.948, 46.08, 51.113, y, next, [], "outside");
  vertical(
    -11.294,
    46.08,
    51.113,
    y,
    next,
    y === m
      ? ([["2802", 47.618, 1.345, "passage", -1]] satisfies [
          string,
          number,
          number,
          string,
          number,
        ][])
      : [],
  );
  horizontal(
    51.113,
    -19.948,
    -12.608,
    y,
    next,
    y === t || y === fourth
      ? ([[floor + "802", -13.579, 1.295]] satisfies [string, number, number][])
      : [],
  );
  horizontal(51.113, -12.608, -11.294, y, next);
  horizontal(46.08, 31.293, 40.536, y, next, [], "slate");
  if (y >= fourth) horizontal(46.08, 28.924, 31.293, y, next, [], "north");
  vertical(31.299, 46.08, 49.648, y, next);
  vertical(34.228, 46.08, 49.648, y, next);
  horizontal(49.648, 31.299, 40.521, y, next, [[floor + "813", 35.114, 1.356]]);
  vertical(
    40.565,
    49.648,
    84.224,
    y,
    next,
    y === m
      ? ([["2826", 80.22, 2.059, "passage", -1]] satisfies [
          string,
          number,
          number,
          string,
          number,
        ][])
      : [],
    y === m ? "blue" : "outside",
  );
  horizontal(88.654, 33.954, 40.565, y, next, [
    [floor + "824", 39.565, 1.281, "passage", -1],
  ]);
  run(
    y,
    next,
    [
      [33.954, 88.654],
      [33.954, 92.479],
      [40.565, 92.479],
      [40.565, 88.654],
    ],
    "outside",
  );
}
vertical(41.849, 40.05, 46.08, b2, t + 3.553, [], "vestibule");
horizontal(46.08, 40.549, 41.849, b2, t + 3.553, [], "vestibule");
horizontal(46.08, 28.924, 29.55, b2, t + 3.553);
vertical(29.541, 46.08, 46.991, m, t);
vertical(29.541, 46.08, 49.838, t, fourth);
horizontal(49.838, 29.541, 31.299, t, fourth, [
  ["3814", 30.408, 1.262, "passage"],
]);

// Second floor. The advising corridor follows the diagonal from the
// west stair to the conference suite. Its east entrance leads to 2062.
run(
  m,
  t,
  [
    [-17.975, 51.113],
    [-17.975, 60.778],
    [19.891, 85.956],
    [33.911, 85.956],
  ],
  "outside",
);
run(m, t, [
  [33.911, 85.956],
  [33.911, 88.654],
]);
run(
  m,
  t,
  [
    [40.565, 88.654],
    [40.565, 93.656],
    [53.229, 93.656],
    [53.229, 84.13],
    [46.918, 84.13],
  ],
  "outside",
);
vertical(-12.057, 51.113, 58.572, m, t);
for (const z of [54.114, 57.014]) horizontal(z, -17.975, -12.057, m, t);
horizontal(48.752, -11.294, 0.792, m, t, [
  ["2804", -10.041, 1.927, "glass", -1],
]);
vertical(-9.108, 48.752, 49.747, m, t);
horizontal(49.747, -9.108, 0.792, m, t);
vertical(0.792, 48.752, 55.645, m, t);
horizontal(49.328, 0.792, 5.528, m, t);
const officeFront = [-11.623, 58.866],
  officeBack = [13.879, 75.861];
wall(officeFront, officeBack, m, t);
for (const [u, label] of [
  [0.103, "2032"],
  [3.037, "2034"],
  [5.879, "2036"],
  [8.707, "2038"],
  [11.517, "2042"],
  [14.318, "2044"],
  [17.139, "2046"],
  [19.975, "2048"],
  [22.775, "2052"],
  [25.597, "2054"],
  [28.359, "2056"],
] satisfies [number, string][]) {
  const x = officeFront[0] + u * 0.8321,
    z = officeFront[1] + u * 0.5546;
  wall([x, z], [x - 3.071, z + 4.613], m, t);
  closedRooms.push([label, x + 1.386, z + 1.042, m, -2.554]);
}
run(
  m,
  t,
  [
    [-10.246, 57.583],
    [-10.246, 55.23],
    [-4.23, 55.23],
    [-4.23, 53.573],
    [0.792, 53.573],
  ],
  "ivory",
);
wall([-10.246, 57.583], [0.792, 64.909], m, t);
wall([0.792, 64.909], [0.792, 55.645], m, t);
run(m, t, [
  [16.315, 71.562],
  [16.315, 75.973],
  [16.361, 75.973],
]);
horizontal(75.973, 16.315, 29.543, m, t, [
  ["2062", 22.118, 1.085, "lecture", 1],
]);
vertical(22.842, 71.562, 75.973, m, t);
horizontal(77.841, 13.865, 29.543, m, t, [
  ["2002 north", 21.417, 1.093, "lecture", -1, { swing: -1 }],
]);
vertical(13.865, 75.861, 81.932, m, t);
vertical(18.845, 77.841, 85.338, m, t);
vertical(29.543, 71.562, 85.956, m, t, [
  ["2822", 76.781, 2.041, "glass", -1],
  ["2002 east", 85.18, 1.076, "lecture", -1],
]);
run(
  m,
  t,
  [
    [34.725, 52.074],
    [38.147, 52.074],
    [38.147, 49.648],
  ],
  "ivory",
);
run(m, t, [
  [31.277, 52.074],
  [34.725, 52.074],
  [34.725, 55.02],
  [40.565, 55.02],
]);
run(m, t, [
  [31.277, 52.074],
  [31.277, 55.02],
  [34.725, 55.02],
  [34.725, 63.615],
  [40.565, 63.615],
]);
horizontal(84.131, 36.971, 40.565, m, t, [["2823", 39.067, 2.052, "passage"]]);
run(m, t, [
  [33.911, 85.956],
  [37.079, 85.956],
  [37.079, 84.131],
]);
// Third, fourth and fifth floor teaching laboratories. Doors along the
// hall face the occupants, including the second exits at the outer ends.
function lab(
  id: string,
  p: number,
  sign = 1,
  w = 1.94,
): [string, number, number, string, number, { swing: number }] {
  return [id, p, w, "lecture", sign, { swing: -1 }];
}
for (const [y, next, level] of [
  [t, fourth, 3],
  [fourth, fifth, 4],
  [fifth, roof, 5],
]) {
  const end = level === 5 ? 58.98 : 60.83;
  run(
    y,
    next,
    [
      [-17.975, 51.113],
      [-17.975, end],
    ],
    "outside",
  );
  if (level === 5) {
    run(
      y,
      next,
      [
        [-17.975, end],
        [0.817, end],
        [0.817, 65.137],
        [10.343, 65.137],
        [10.343, 70.352],
        [19.843, 70.352],
      ],
      "outside",
    );
  } else {
    horizontal(60.83, -17.975, -8.602, y, next, [], "outside");
    vertical(-8.602, 60.83, 64.853, y, next, [], "outside");
    horizontal(
      64.853,
      -8.602,
      0.817,
      y,
      next,
      level === 3
        ? ([["NH", -5.895, 3.011, "gap"]] satisfies [
            string,
            number,
            number,
            string,
          ][])
        : [],
      "outside",
    );
    run(
      y,
      next,
      [
        [0.817, 64.853],
        [0.817, 71.192],
        [10.343, 71.192],
        [10.343, 77.363],
        [19.843, 77.363],
      ],
      "outside",
    );
  }
  const corner = level === 5 ? 70.352 : 77.363;
  run(
    y,
    next,
    [
      [19.843, corner],
      [19.843, 83.887],
      [28.94, 83.887],
      [28.94, 85.493],
      [33.911, 85.493],
    ],
    "outside",
  );
  run(y, next, [
    [33.911, 85.493],
    [37.875, 85.493],
    [37.875, 88.654],
    [33.954, 88.654],
  ]);
  vertical(40.565, 84.224, 88.654, y, next, [], "outside");
}
for (const [y, next, level] of [
  [t, fourth, 3],
  [fourth, fifth, 4],
]) {
  vertical(-14.327, 51.113, 58.667, y, next);
  horizontal(54.501, -17.975, -14.327, y, next);
  horizontal(58.667, -17.975, -14.327, y, next);
  vertical(-12.218, 46.132, 57.689, y, next);
  horizontal(57.689, -12.218, -11.283, y, next);
  vertical(-11.283, 57.689, 58.667, y, next);
  horizontal(
    58.667,
    -11.283,
    28.454,
    y,
    next,
    level === 3
      ? [
          lab("3039 west", -10.741, 1, 1.019),
          lab("3039 east", -0.883),
          lab("3029 west", 2.621),
          lab("3029 east", 13.059),
          lab("3019 west", 17.198),
          lab("3019 east", 27.635, 1, 1.237),
        ]
      : [
          lab("4029 west", -10.449, 1, 1.172),
          lab("4029 east", 5.681),
          lab("4019 west", 12.399),
          lab("4019 east", 27.547, 1, 1.159),
        ],
  );
  vertical(28.454, 46.131, 58.667, y, next);
  if (level === 3) {
    for (const x of [0.837, 15.049]) vertical(x, 46.131, 58.667, y, next);
  } else {
    for (const x of [6.899, 10.846]) vertical(x, 46.131, 58.667, y, next);
    for (const z of [48.629, 55.306]) horizontal(z, 6.899, 10.846, y, next);
  }
  for (const x of [-5.118, -1.998]) vertical(x, 60.83, 64.853, y, next);
  // Office doors are closed. The entrance to 4028 is at its east end,
  // unlike the western single and paired eastern leaves on level three.
  closedRooms.push(
    [level + "038", -2.839, 60.728, y, PI],
    [level + "036", 0.215, 60.728, y, PI],
  );
  if (level === 4) closedRooms.push(["4042", -5.851, 60.728, y, PI]);
  horizontal(60.83, -8.602, 28.94, y, next, [
    ...(level === 3
      ? [
          lab("3028", 2.223, -1, 1.064),
          lab("3028 east", 14.077, -1, 1.681),
          lab("3018", 27.517, -1, 1.69),
        ]
      : [
          lab("4028", 9.754, -1, 1.679),
          lab("4018 west", 11.972, -1, 1.714),
          lab("4018", 18.711, -1, 1.2),
        ]),
    ...(level === 3
      ? ([["3100", -6.783, 2.204, "gap"]] satisfies [
          string,
          number,
          number,
          string,
        ][])
      : []),
  ]);
  vertical(0.817, 60.83, 64.853, y, next);
  run(y, next, [
    [31.389, 53.207],
    [40.565, 53.207],
  ]);
  vertical(31.389, 53.207, 61.114, y, next);
  horizontal(61.114, 31.389, 40.565, y, next);
}
vertical(15.048, 60.83, 77.363, t, fourth, [
  lab("3028A east", 75.562, 1, 1.681),
]);
horizontal(71.192, 10.343, 15.048, t, fourth, [
  lab("3028A", 13.104, -1, 1.688),
]);
vertical(28.94, 60.83, 83.887, t, fourth, [
  lab("3018 south", 75.706, -1),
  lab("3014", 78.937, -1, 1.743),
]);
horizontal(77.711, 19.843, 28.94, t, fourth);
// Three small internal rooms off 3012 and the two booths at 3002A.
for (const x of [34.68, 37.62]) vertical(x, 79.984, 83.454, t, fourth);
horizontal(79.984, 31.551, 40.565, t, fourth);
for (const x of [33.197, 36.141, 39.081])
  closedRooms.push(["3012", x, 79.882, t, PI]);
horizontal(74.678, 31.551, 36.359, t, fourth);
for (const x of [33.95, 36.359]) vertical(x, 74.678, 77.845, t, fourth);
for (const x of [32.755, 35.152]) closedRooms.push(["3002A", x, 74.58, t, PI]);
vertical(31.551, 61.114, 83.454, t, fourth, [
  lab("3002 north", 63.931, 1, 1.142),
  lab("3002", 72.556, 1, 1.734),
  ["3012", 78.883, 1.712],
]);
for (const z of [77.845, 83.454]) horizontal(z, 31.551, 40.565, t, fourth);
vertical(10.708, 60.83, 71.192, fourth, fifth);
for (const z of [64.61, 67.886]) horizontal(z, 0.817, 7.936, fourth, fifth);
vertical(19.843, 60.83, 77.363, fourth, fifth, [
  lab("4018 east", 66.515, -1, 1.105),
]);
vertical(29.007, 60.83, 83.887, fourth, fifth, [
  lab("4003", 66.97, -1),
  lab("4009 north", 69.08, -1, 1.033),
  lab("4009 south", 79.253, -1, 1.803),
]);
horizontal(68.308, 19.843, 29.007, fourth, fifth);
vertical(31.389, 61.114, 83.454, fourth, fifth, [
  ["4001", 63.471, 1.689],
  lab("4008", 69.473, 1, 1.768),
]);
horizontal(66.861, 31.389, 40.565, fourth, fifth);
horizontal(83.454, 31.389, 40.565, fourth, fifth, [
  lab("4008 south", 35.606, 1.0, 1.031),
]);
// Level 5 is largely plant and support rooms. A single corridor
// alongside the outer windows reaches the stair and 5002.
run(fifth, roof, [
  [-11.281, 51.147],
  [-8.28, 51.147],
  [-8.28, 58.98],
]);
closedRooms.push(["5802", -13.579, 51.009, fifth, PI]);
vertical(29.967, 46.081, 60.988, fifth, roof);
horizontal(60.988, 19.843, 35.583, fifth, roof);
vertical(19.843, 60.988, 70.352, fifth, roof);
run(fifth, roof, [
  [37.235, 49.648],
  [37.235, 58.044],
  [40.565, 58.044],
]);
vertical(31.389, 49.648, 60.988, fifth, roof);
horizontal(52.451, 31.389, 35.583, fifth, roof);
vertical(35.583, 52.451, 62.892, fifth, roof, [
  lab("5002 north", 62.154, -1, 1.096),
]);
for (const [id, z] of [
  ["5902", 50.491],
  ["5903", 53.143],
  ["5901", 56.591],
] satisfies [string, number][])
  closedRooms.push([id, 37.123, z, fifth, -PI / 2]);
for (const [id, z] of [
  ["5906", 57.465],
  ["5904", 58.864],
] satisfies [string, number][])
  closedRooms.push([id, 35.688, z, fifth, PI / 2]);
vertical(32.525, 62.892, 83.748, fifth, roof, [
  lab("5002 via 5012", 63.708, -1, 1.098),
  lab("5002 via 5014", 71.914, -1, 1.851),
  lab("5002 via 5018", 76.557, -1, 1.852),
]);
vertical(38.719, 62.892, 83.748, fifth, roof, [
  lab("5012", 63.708, 1, 1.098),
  lab("5014", 71.914, 1, 1.854),
  lab("5018", 74.901, 1, 1.812),
]);
for (const z of [62.892, 66.058, 72.974, 83.748])
  horizontal(z, 32.525, 38.719, fifth, roof);
horizontal(62.688, -8.602, -5.118, t, fourth, [
  ["3100 NH", -6.545, 1.911, "glass", -1],
]);
wall([-7.412, 64.853], nhBridge[0], t, fourth, [], "outside");
wall([-4.359, 64.853], nhBridge[1], t, fourth, [], "outside");
for (const [i, j] of [
  [0, 3],
  [1, 2],
])
  wall(nhBridge[i], nhBridge[j], t, t + 3.719, [], "outside");
