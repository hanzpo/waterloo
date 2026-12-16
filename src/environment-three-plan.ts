// Facilities 057EV3, clockwise in campus coordinates. Offsets are unique
// to the four sheets. The stepped edge at 300.5 carries the open stair.
export const ev3Floors = [-2.769, 1.246, 6.205, 11.185];
export const ceiling = [0.618, 4.633, 9.998, 15.004];
export const ev3Doors: any[] = [];
export const partitions: any[] = [];
export const seals: any[] = [];
export const exterior: { n: number; a: number[]; b: number[]; d: number }[] =
  [];
const [g, m, t, f] = ev3Floors;
export const rect = (
  l: number,
  n: number,
  r: number,
  s: number,
): [[number, number], [number, number], [number, number], [number, number]] => [
  [l, n],
  [r, n],
  [r, s],
  [l, s],
];
const north = [
  [-108.311, 284.262],
  [-69.519, 284.262],
  [-69.519, 300.485],
  [-75.418, 300.485],
  [-75.418, 305.926],
];
const upper = [
  ...north,
  [-74.121, 305.926],
  [-74.121, 353.098],
  [-76.999, 353.098],
  [-76.999, 353.946],
  [-106.021, 353.946],
  [-106.021, 313.929],
  [-105.931, 305.95],
  [-105.931, 291.919],
];
export const plates = [
  [
    ...north,
    [-75.418, 307.402],
    [-105.917, 307.402],
    [-105.917, 293.945],
    [-108.311, 293.945],
  ],
  [
    ...north,
    [-75.418, 307.402],
    [-78.272, 307.402],
    [-78.272, 300.581],
    [-99.699, 300.581],
    [-99.699, 307.402],
    [-105.917, 307.402],
    [-105.917, 291.936],
  ],
  upper,
  upper,
];
// The 03 south service zone houses EV2's old roof and transfer structure.
// The two additional 04 atria are enclosed glazed wells.
export const openings: [
  [number, number],
  [number, number],
  [number, number],
  [number, number],
][][] = [
  [],
  [],
  [rect(-99.699, 300.578, -78.272, 305.991)],
  [
    rect(-99.699, 300.578, -78.272, 305.991),
    rect(-94.067, 314.756, -86.332, 320.209),
    rect(-94.975, 331.906, -86.332, 336.914),
  ],
];
// One cut controls both jambs, the moving hinge axis and the wall collider.
// X-increasing segments face south. Z-increasing segments face west.
function wall(
  n: number,
  a: number[],
  b: number[],
  finish: string,
  portals: any = [],
  d = 0.14,
) {
  const y = ev3Floors[n],
    vertical = a[0] === b[0],
    i = vertical ? 1 : 0;
  const ends = (v: number): [number, number] =>
    vertical ? [a[0], v] : [v, a[1]];
  const list = finish === "exterior" ? exterior : partitions;
  function strip(l: number, r: number, head = 0) {
    if (r - l > 0.001)
      list.push({ a: ends(l), b: ends(r), y, n, d, finish, head });
  }
  let from = a[i];
  for (const [name, p, width, kind, sign = 1, options = {}] of portals) {
    const l = p - width * 0.5,
      r = p + width * 0.5;
    strip(from, l);
    from = r;
    if (kind === "gap") continue;
    const [x, z] = ends(p);
    const single = width < 1.42;
    const e = {
      name,
      building: "EV3",
      x,
      z,
      y,
      width,
      single,
      clear: width - (single ? 0.102 : 0.111),
      angle: (vertical ? -Math.PI / 2 : 0) + (sign === -1 ? Math.PI : 0),
      internal: finish !== "exterior",
      swing: 1,
      kind,
      ...options,
    };
    if (kind === "closed") {
      if (
        finish === "oak" &&
        [-101.812, 349.757, 316.836, 309.36, 330.337].includes(a[1 - i])
      )
        e.angle += Math.PI;
      seals.push(e);
    } else ev3Doors.push(e);
    if (list === partitions)
      strip(
        l,
        r,
        options.crown ??
          (kind === "shop" ? 2.584 : kind === "vestibule" ? 2.473 : 2.241),
      );
  }
  strip(from, b[i]);
}
const X = (
  n: number,
  z: number,
  l: number,
  r: number,
  ...p: (
    | [
        string,
        number,
        number,
        string,
        number?,
        { crown?: number; hinge?: number }?,
      ][]
    | string
    | number
    | (string | number)[][]
  )[]
) =>
  (wall as any)(
    n,
    [l, z],
    [r, z],
    ...(p as [
      | string
      | number
      | (string | number)[][]
      | [
          string,
          number,
          number,
          string,
          (number | undefined)?,
          ({ crown?: number; hinge?: number } | undefined)?,
        ][],
    ] as any),
  );
const Z = (n: number, x: number, a: number, b: number, ...p: any[]) =>
  wall(n, [x, a], [x, b], ...(p as [any]));
const out = "exterior";
const paired = { assist: true, crown: 2.333 };
X(
  0,
  284.296,
  -108.318,
  -69.492,
  out,
  [["1403A", -97.2375, 1.837, "cafe", -1, { crown: 2.996 }]],
  0.269,
);
Z(0, -108.301, 284.281, 293.971, out);
X(0, 293.971, -108.301, -105.899, out);
Z(0, -105.899, 293.969, 307.402, out, [
  ["1831", 303.3635, 1.851, "vestibule", 1, paired],
]);
Z(0, -75.409, 300.5, 307.402, out, [
  ["1834", 303.232, 1.846, "vestibule", -1, paired],
]);
Z(0, -69.736, 284.257, 300.474, out, [], 0.481);
X(0, 300.409, -75.423, -69.546, out);
for (let n = 1; n < 4; n++) {
  X(n, 284.369, -108.298, -69.529, out, [], 0.206);
  Z(n, -69.635, 284.289, 300.469, out, [], 0.288);
  X(n, 300.407, -75.413, -69.518, out, [], 0.207);
  Z(n, -75.437, 300.491, 305.974, out);
  exterior.push({
    n,
    a: [-108.301, 284.281],
    b: [-105.924, 291.907],
    d: 0.184,
  });
  Z(n, -105.922, 291.907, n === 1 ? 307.402 : 313.944, out);
  if (n === 1) Z(n, -75.419, 305.93, 307.402, out);
  else {
    X(n, 305.959, -75.42, -74.092, out);
    Z(n, -74.161, 305.97, 353.11, out);
    Z(
      n,
      -106.006,
      313.944,
      354.044,
      out,
      n === 2
        ? ([
            [
              "3229 terrace",
              342.987,
              0.941,
              "terrace",
              1,
              { hinge: 1, crown: 2.174 },
            ],
          ] as [
            string,
            number,
            number,
            string,
            number,
            { hinge: number; crown: number },
          ][])
        : [],
    );
    X(n, 353.873, -106.034, -77.024, out);
    X(n, 353.195, -75.084, -74.16, out);
  }
}
// A free-standing escape stair beyond the south row of columns. It has
// no doorway to EV2 at the intermediate return.
for (let n = 0; n < 4; n++) {
  Z(
    n,
    -76.974,
    353.151,
    360.214,
    out,
    n === 0
      ? ([["1832", 354.84, 1.049, "exit", 1, { hinge: -1 }]] as [
          string,
          number,
          number,
          string,
          number,
          { hinge: number },
        ][])
      : [],
  );
  Z(n, -73.504, 353.151, 360.214, out);
  X(n, 360.214, -76.974, -73.504, out);
  if (n < 2) X(n, 353.258, -76.974, -73.504, out);
  else X(n, 353.178, -74.176, -73.44, out);
}
// 01. Door centres stagger across the vestibule. The lecture room has
// two adjacent pairs and separate end-aisle emergency egress to north.
Z(0, -102.729, 300.81, 305.936, "glass", [
  ["1831 inner", 303.347, 1.85, "vestibule", 1, paired],
]);
Z(0, -77.888, 300.481, 305.956, "glass", [
  ["1834 inner", 303.3415, 1.851, "vestibule", -1, paired],
]);
X(0, 305.95, -105.909, -102.73, "tile");
Z(0, -102.73, 305.952, 307.41, "tile");
X(0, 305.974, -77.939, -75.42, "tile", [
  ["1409", -76.927, 1.038, "closed", -1],
]);
Z(0, -78.286, 305.974, 307.402, "tile");
X(0, 300.805, -105.857, -102.578, "linen");
Z(0, -102.45, 293.842, 300.939, "linen", [
  ["1843", 300.093, 1.027, "closed", -1],
]);
X(0, 293.885, -105.871, -102.372, "linen");
Z(0, -95.593, 284.368, 295.185, "tile");
X(0, 295.154, -95.57, -93.747, "linen");
Z(0, -93.705, 295.154, 297.871, "linen");
X(0, 297.818, -96.532, -93.76, "tile");
Z(0, -96.397, 295.188, 297.822, "tile", [["1403B", 296.515, 1.06, "closed"]]);
X(0, 295.18, -96.397, -95.578, "linen");
// Recessed WC passage opens between 1407 and the lift bank.
X(0, 297.836, -93.756, -87.817, "citron", [
  ["1842", -91.986, 1.1, "closed"],
  ["1841", -89.994, 1.105, "closed"],
]);
Z(0, -87.823, 294.988, 297.845, "citron");
X(0, 295.045, -93.708, -87.829, "linen");
Z(0, -85.723, 284.429, 300.411, "citron", [], 0.359);
X(0, 300.381, -85.821, -79.363, "ashlar", [
  ["1408 west", -84.1685, 1.969, "lecture"],
  ["1408 east", -81.7935, 1.969, "lecture"],
]);
X(0, 300.375, -79.413, -75.401, "ashlar", [["1833", -78.865, 1.031, "closed"]]);
Z(0, -79.771, 298.552, 300.357, "linen");
X(0, 298.599, -79.765, -69.901, "linen");
Z(0, -75.391, 297.082, 298.561, "linen");
X(0, 297.136, -75.393, -69.914, "linen");
Z(0, -88.061, 287.817, 295.063, "linen");
X(0, 287.844, -95.55, -88.061, "linen");
X(0, 287.987, -88.061, -85.93, "linen");

// 02. The campus plans show a wide open throat on each side of the lift
// and a short glazed return overlooking the stair in the design studio.
for (let n = 1; n < 4; n++) {
  Z(n, -102.457, 293.945, 300.722, "linen", [
    [n + 1 + "843", 298.96, 1.012, "closed", -1],
  ]);
  X(n, 293.934, -105.814, -102.457, "linen");
  X(n, 300.763, -105.854, -102.457, "linen");
  Z(n, -76.565, 297.162, 300.43, "linen", [
    [n + 1 + "833", 298.907, 1.01, "closed"],
  ]);
  X(n, 297.159, -76.571, -69.806, "linen");
  X(n, 300.385, -76.58, -75.403, "linen");
}
X(1, 297.795, -100.118, -95.635, "glass");
X(1, 297.795, -83.116, -78.619, "glass");
Z(1, -95.618, 294.927, 297.822, "ashlar");
X(1, 294.981, -95.59, -83.177, "linen", [
  ["2402A", -83.897, 1.043, "closed", -1],
]);
Z(1, -83.192, 294.991, 297.886, "linen");
X(1, 297.841, -93.814, -83.166, "citron", [
  ["2842", -91.994, 1.089, "closed"],
  ["2841", -90.004, 1.098, "closed"],
]);
Z(1, -93.794, 294.993, 297.859, "linen");

// Student zone. 3406 faces the windows at the north end of 3839 and
// 3408 opens at its opposite end. These rooms are combined on floor 04.
for (let n = 2; n < 4; n++) {
  const prefix = n + 1;
  X(n, 288.095, -100.477, -87.814, "slats", [], 0.619);
  X(n, 297.804, -100.473, -93.712, "linen");
  X(n, 297.837, -93.72, -87.821, "citron", [
    [prefix + "842", -91.988, 1.103, "closed"],
    [prefix + "841", -89.998, 1.085, "closed"],
  ]);
  Z(n, -95.625, 287.974, 297.843, "linen");
  Z(n, -87.791, 287.981, 297.873, "linen");
  Z(
    n,
    -85.941,
    284.459,
    297.807,
    "linen",
    n === 2
      ? ([
          ["3406", 285.546, 1.036, "class", 1, { hinge: -1 }],
          ["3408", 297.168, 1.039, "class", 1, { hinge: -1 }],
        ] as [string, number, number, string, number, { hinge: number }][])
      : [],
  );
  if (n === 2) {
    Z(n, -100.455, 287.961, 297.788, "linen", [
      ["3403", 292.53, 0.931, "meeting"],
      ["3401", 293.815, 0.93, "meeting", 1, { hinge: 1 }],
    ]);
    X(n, 293.18, -100.472, -95.64, "linen");
  } else {
    Z(n, -100.455, 287.961, 297.788, "linen", [
      ["4407", 288.95, 0.942, "meeting"],
      ["4403", 292.173, 0.938, "meeting"],
      ["4401", 295.386, 0.951, "meeting"],
    ]);
    X(n, 291.556, -100.472, -95.64, "linen");
    X(n, 294.781, -100.472, -95.64, "linen");
  }
}
X(2, 291.058, -85.818, -78.41, "linen");
X(2, 297.802, -85.924, -78.434, "linen");
Z(2, -78.357, 284.354, 297.914, "linen", [], 0.221);
X(2, 297.165, -78.365, -76.581, "linen", [
  ["3412", -77.177, 1.014, "class", 1, { hinge: 1 }],
]);
Z(3, -77.817, 284.443, 295.946, "linen", [], 0.214);
X(3, 295.865, -79.061, -76.577, "linen", [["4412", -77.071, 0.999, "class"]]);
Z(3, -79.113, 295.84, 297.766, "linen", [
  ["4408", 296.531, 1.025, "class", -1, { hinge: 1 }],
]);
X(3, 297.806, -85.927, -79.104, "linen");

// South of the atrium, keep offices behind their corridor fronts. The
// third-storey lounge connects directly to a glazed door onto the patio.
const closed = (rows: number[][]) =>
  rows.map(([id, p]) => [String(id), p, 0.952, "closed"]);
for (let n = 2; n < 4; n++) {
  Z(
    n,
    -101.812,
    307.82,
    n === 2 ? 338.556 : 344.424,
    "oak",
    closed(
      n === 2
        ? [
            [3207, 309.832],
            [3209, 315.977],
            [3211, 317.163],
            [3213, 323.383],
            [3217, 324.603],
            [3219, 327.486],
            [3221, 330.968],
            [3223, 334.189],
            [3227, 337.749],
          ]
        : [
            [4217, 309.473],
            [4219, 314.898],
            [4221, 315.951],
            [4271, 322.475],
            [4277, 323.624],
            [4279, 326.777],
            [4281, 330.988],
            [4223, 334.211],
            [4229, 337.775],
            [4231, 338.966],
            [4237, 344.041],
          ],
    ),
  );
  X(n, 307.914, -105.911, -101.819, "linen");
  X(n, n === 2 ? 338.479 : 344.413, -105.927, -101.812, "linen");
  Z(
    n,
    -101.812,
    346.222,
    348.046,
    "oak",
    closed([[n === 2 ? 3237 : 4238, 347.355]]),
  );
  X(n, 346.262, -105.978, -101.809, "linen");
  X(
    n,
    349.757,
    -105.903,
    -76.899,
    "oak",
    closed(
      n === 2
        ? [
            [3239, -102.438],
            [3241, -99.084],
            [3243, -98.039],
            [3247, -92.181],
            [3249, -90.825],
            [3253, -85.032],
            [3257, -79.933],
          ]
        : [
            [4239, -99.194],
            [4241, -96.09],
            [4243, -92.783],
            [4247, -91.567],
            [4249, -87.544],
            [4251, -85.941],
            [4253, -80.498],
            [4257, -77.691],
          ],
    ),
  );
  Z(n, -76.864, 349.77, 353.503, "linen");
}
// 03. Two rows of enclosed faculty offices across a daylit central hall.
X(2, 306.104, -99.735, -78.291, "atrium");
X(
  2,
  310.922,
  -99.668,
  -78.284,
  "oak",
  closed([
    [3302, -98.014],
    [3304, -96.211],
    [3306, -92.195],
    [3308, -88.783],
    [3312, -85.044],
    [3314, -84.073],
    [3316, -80.787],
  ]),
);
Z(2, -99.761, 306.132, 310.932, "linen");
Z(2, -78.286, 306.152, 310.933, "linen");
X(
  2,
  316.836,
  -99.705,
  -74.345,
  "oak",
  closed([
    [3301, -93.883],
    [3303, -92.633],
    [3307, -88.969],
    [3309, -85.468],
    [3311, -84.052],
    [3313, -80.824],
    [3317, -77.432],
  ]),
);
Z(2, -99.683, 316.843, 338.046, "linen");
Z(
  2,
  -99.683,
  338.052,
  348.054,
  "oak",
  closed([
    [3232, 338.836],
    [3234, 341.492],
    [3236, 345.147],
  ]),
);
X(2, 347.959, -99.787, -91.812, "linen");
Z(2, -91.718, 337.967, 348.023, "linen");
X(2, 338.051, -91.744, -74.216, "linen");
X(2, 347.971, -87.539, -74.212, "oak", closed([[3256, -79.332]]));
Z(2, -87.522, 338.072, 347.919, "linen");

// 04. Two internal meeting rooms daylight the northern and southern
// landings. Public paths form a loop, outside the glazed rooflight wells.
X(
  3,
  309.36,
  -99.732,
  -81.04,
  "oak",
  closed([
    [4301, -97.021],
    [4303, -95.848],
    [4307, -92.685],
    [4309, -89.247],
    [4311, -85.638],
    [4313, -84.412],
  ]),
);
Z(3, -99.718, 309.348, 325.635, "linen");
Z(3, -81.039, 309.348, 325.635, "linen");
X(
  3,
  325.659,
  -99.742,
  -81.068,
  "oak",
  closed([
    [4322, -98.371],
    [4324, -96.584],
    [4365, -91.517],
    [4367, -89.886],
    [4369, -86.737],
    [4371, -83.714],
  ]),
);
Z(
  3,
  -79.027,
  310.531,
  348.141,
  "oak",
  closed([
    [4281, 311.178],
    [4279, 314.869],
    [4277, 317.862],
    [4273, 322.698],
    [4271, 325.183],
    [4269, 326.428],
    [4267, 330.759],
    [4265, 333.039],
    [4263, 335.224],
    [4261, 339.112],
    [4259, 342.977],
  ]),
);
X(3, 310.576, -79.017, -74.132, "linen");
X(3, 348.007, -79.011, -74.159, "linen");
X(
  3,
  330.337,
  -99.713,
  -81.048,
  "oak",
  closed([
    [4322, -97.081],
    [4327, -90.667],
    [4368, -81.747],
  ]),
);
Z(3, -99.72, 330.39, 338.39, "linen");
Z(3, -81.041, 330.391, 338.389, "linen");
X(3, 338.376, -99.698, -81.04, "linen");
Z(3, -99.661, 342.092, 347.999, "linen");
X(3, 342.084, -99.692, -92.013, "linen");
Z(3, -91.968, 342.086, 348.024, "linen");
X(
  3,
  348.034,
  -99.653,
  -92.016,
  "oak",
  closed([
    [4315, -98.632],
    [4318, -95.859],
    [4312, -93.036],
  ]),
);
Z(3, -89.238, 341.692, 348.018, "linen");
X(3, 341.723, -89.241, -81.071, "linen");
X(3, 348.036, -89.232, -81.047, "linen");
Z(3, -81.041, 341.703, 348.023, "oak", closed([[4256, 344.63]]));
