// 004PHY, sheets 01–04. The two wings have different grids. Stations
// along a wall are in metres on the campus axes, not fractions of a bay.
export const physicsLevels = [-0.25, 3.63, 7.51, 11.39];
const [g, two, three] = physicsLevels;

export const physicsOutline = [
  [155.984, 45.27],
  [177.63, 45.27],
  [177.63, 49.14],
  [191.135, 49.14],
  [191.135, 67.588],
  [183.471, 67.588],
  [183.471, 82.25],
  [177.63, 82.25],
  [177.63, 103.498],
  [184.173, 103.498],
  [184.173, 100.854],
  [187.9, 100.854],
  [187.9, 95.385],
  [192.33, 95.385],
  [192.33, 100.854],
  [190.72, 100.854],
  [190.72, 111.074],
  [177.63, 111.074],
  [177.63, 118.906],
  [192.495, 118.906],
  [192.495, 151.437],
  [177.63, 151.437],
  [177.63, 162.501],
  [155.984, 162.501],
  [155.984, 133.565],
  [110.29, 133.565],
  [110.29, 124.435],
  [129.67, 124.435],
  [129.67, 117.17],
  [129.077, 116.889],
  [128.664, 116.493],
  [128.41, 115.85],
  [128.41, 102.013],
  [128.659, 101.456],
  [129.175, 101.023],
  [129.79, 100.849],
  [142.149, 100.849],
  [142.817, 101.027],
  [143.33, 101.504],
  [143.59, 102.044],
  [143.59, 115.847],
  [143.37, 116.497],
  [142.892, 116.913],
  [142.227, 117.17],
  [142.227, 124.435],
  [155.984, 124.435],
  [155.984, 45.27],
];

export const physicsWalls: {
    across: boolean;
    y: number;
    at: string | number | ReturnType<typeof open>[];
    start: string | number | ReturnType<typeof open>[];
    end: string | number | ReturnType<typeof open>[];
    surface: string | number | ReturnType<typeof open>[];
    gaps: string | number | ReturnType<typeof open>[];
    thickness: number;
  }[] = [],
  physicsDoors: any[] = [];
const open = (
  name: string,
  centre: number,
  width: number,
  kind = "oak",
  direction = 1,
  properties: {
    outside?: boolean;
    banks?: number;
    swing: number;
    parallel?: boolean;
    hinge?: number;
  } = {} as any,
) => ({ name, centre, width, kind, direction, ...properties });
const fixed = (name: string, centre: number, width = 0.942, direction = 1) =>
  open(name, centre, width, "fixed", direction);
const through = (centre: number, width: number) =>
  open("", centre, width, "pass");
const lobby = (
  name: string,
  centre: number,
  width: number,
  direction = 1,
  extra: {
    outside?: boolean;
    banks?: number;
    swing: number;
    parallel?: boolean;
    hinge?: number;
  } = {} as any,
) => open(name, centre, width, "lobby", direction, extra);
function line(
  across: boolean,
  y: number,
  at: string | number | ReturnType<typeof open>[],
  start: string | number | ReturnType<typeof open>[],
  end: string | number | ReturnType<typeof open>[],
  surface: string | number | ReturnType<typeof open>[],
  gaps: any = [],
  thickness = 0.158,
) {
  gaps.sort((a: any, b: any) => a.centre - b.centre);
  const wall = { across, y, at, start, end, surface, gaps, thickness };
  physicsWalls.push(wall);
  for (const gap of gaps) {
    if (gap.kind === "pass" || gap.kind === "fixed") continue;
    const {
      name,
      width,
      centre,
      direction,
      banks,
      swing,
      kind,
      hinge,
      parallel,
    } = gap;
    const single = width < 1.48;
    physicsDoors.push({
      building: "PHY",
      name,
      kind: "physics",
      style: kind,
      internal: !gap.outside,
      storey: physicsLevels.indexOf(y) + 1,
      x: across ? centre : at,
      z: across ? at : centre,
      y,
      angle: (across ? 0 : -Math.PI / 2) + (direction === -1 ? Math.PI : 0),
      width,
      clear: width - (single ? 0.116 : 0.164),
      single,
      hinge,
      swing,
      banks,
      post: banks ? (parallel ? 0.059 : 0.076) : undefined,
      parallel,
    });
  }
}
function eastWest(...args: (ReturnType<typeof open>[] | number | string)[]) {
  (line as any)(
    true,
    ...(args as [
      string | number | ReturnType<typeof open>[],
      string | number | ReturnType<typeof open>[],
      string | number | ReturnType<typeof open>[],
      string | number | ReturnType<typeof open>[],
      string | number | ReturnType<typeof open>[],
    ] as any),
  );
}
function northSouth(...args: (number | string | ReturnType<typeof open>[])[]) {
  (line as any)(
    false,
    ...(args as [
      string | number | ReturnType<typeof open>[],
      string | number | ReturnType<typeof open>[],
      string | number | ReturnType<typeof open>[],
      string | number | ReturnType<typeof open>[],
      string | number | ReturnType<typeof open>[],
    ] as any),
  );
}

// The pale columns and pointed concrete heads stand in front of an
// independent curtain wall. Opening 101 faces the library, not the west.
eastWest(g, 133.565, 110.29, 155.984, "skin", [
  lobby("101", 145.039, 3.342, 1, { outside: true, banks: 2, swing: 1 }),
]);
eastWest(g, 124.435, 110.29, 129.67, "skin");
eastWest(g, 124.435, 142.227, 155.984, "skin");
northSouth(g, 110.29, 124.435, 133.565, "skin", [
  open("156", 132.035, 0.943, "grey", 1, { outside: true, swing: 1 }),
]);
// The west service stair and the two study rooms are separate from
// the teaching foyer. 151 is reached from 143, 153 from the entrance.
northSouth(g, 114.047, 124.51, 133.46, "block", [
  open("156 inner", 132.819, 0.927, "grey", -1),
]);
eastWest(g, 128.844, 110.44, 114.047, "block", [fixed("152", 111.231, 0.881)]);
northSouth(
  g,
  125.012,
  124.51,
  133.46,
  "brick",
  [open("150", 125.924, 1.716, "grey", -1, { swing: 1 })],
  0.251,
);
eastWest(g, 127.655, 125.139, 143.29, "block", [
  open("151", 127.1075, 0.915, "glazed", 1, { hinge: -1, swing: 1 }),
]);
northSouth(g, 132.314, 127.761, 133.46, "cream");
northSouth(
  g,
  143.244,
  127.655,
  133.46,
  "brick",
  [open("153", 128.571, 0.906, "glazed", 1, { hinge: 1, swing: 1 })],
  0.261,
);
northSouth(g, 142.142, 124.516, 127.604, "glass", [
  lobby("143", 125.993, 2.878, -1, {
    banks: 3,
    parallel: true,
    hinge: -1,
    swing: 1,
  }),
]);

// The corner radii and diagonal brick piers in 145 belong only to
// the projecting, single-storey hall. The two doors straddle 149.
northSouth(g, 129.736, 117.09, 124.435, "skin");
northSouth(g, 142.128, 117.09, 124.435, "skin");
eastWest(g, 116.142, 129.892, 141.993, "brick", [
  open("145 west", 131.3225, 1.709, "grey", 1, { swing: -1 }),
  open("145 east", 140.547, 1.715, "grey", 1, { swing: -1 }),
]);
northSouth(g, 132.873, 116.211, 120.166, "block", [
  fixed("149", 118.087, 0.886),
]);
northSouth(g, 138.95, 116.211, 120.166, "block", [
  fixed("144", 118.09, 0.886, -1),
]);
eastWest(g, 120.127, 132.874, 138.95, "oak");
eastWest(g, 100.849, 129.79, 142.149, "skin");
eastWest(g, 103.121, 133.301, 138.536, "brick");
for (const x of [131.735, 140.113]) northSouth(g, x, 101.042, 102.177, "block");

// 103 runs between the 1001 transfer lobby and the EIT junction.
// Alternating groups of door recesses, not one double-loaded module.
northSouth(
  g,
  164.478,
  45.47,
  162.313,
  "cream",
  [
    fixed("130", 50.836),
    fixed("131", 55.043),
    fixed("132", 65.35),
    fixed("133", 67.01),
    fixed("103H", 70.068, 0.807),
    fixed("134", 73.28),
    fixed("134A", 77.137),
    fixed("135", 85.064),
    fixed("136", 87.213),
    fixed("137A", 100.006),
    fixed("137", 101.504),
    fixed("139", 112.653),
    fixed("140", 116.055),
    fixed("103F", 119.176, 0.845),
    fixed("141", 122.531),
    through(131.188, 3.281),
    fixed("104", 133.571),
    fixed("105", 137.897),
    fixed("106", 144.282),
    fixed("107", 147.462),
    fixed("108", 155.187),
    fixed("109", 158.777, 0.865),
  ],
  0.208,
);
eastWest(g, 129.488, 156.331, 164.455, "block", [fixed("142", 163.583, 0.875)]);
eastWest(g, 132.842, 156.331, 164.455, "block");
northSouth(
  g,
  156.311,
  129.43,
  132.842,
  "brick",
  [lobby("102", 131.238, 1.724, 1, { swing: 1 })],
  0.172,
);
northSouth(
  g,
  167.223,
  45.47,
  162.313,
  "cream",
  [
    through(47.12, 2.332),
    fixed("128", 54.36, 0.916),
    fixed("127", 66.01, 0.94),
    fixed("126", 68.686, 0.962),
    fixed("126B", 81.41),
    through(83.738, 2.06),
    fixed("125", 86.45),
    fixed("124A", 89.302),
    fixed("124", 92.397),
    fixed("120", 103.345),
    fixed("119", 112.724),
    fixed("118", 116.84),
    fixed("117", 128.733),
    fixed("115", 136.017),
    fixed("113", 138.04, 1.834),
    fixed("112", 146.91),
    lobby("111", 149.413, 1.698),
    fixed("110", 155.226),
  ],
  0.206,
);
eastWest(g, 82.175, 167.255, 177.438, "block");
eastWest(g, 85.512, 167.255, 177.438, "block");
eastWest(g, 147.681, 167.316, 177.54, "block");
eastWest(g, 154.73, 167.316, 177.54, "block");
northSouth(
  g,
  177.55,
  147.681,
  151.352,
  "block",
  [lobby("1001", 149.426, 1.675)],
  0.213,
);
northSouth(g, 181.429, 147.442, 151.352, "block", [
  fixed("1801", 149.426, 1.656),
]);
eastWest(
  g,
  151.323,
  177.63,
  192.495,
  "buff",
  [lobby("East court", 178.737, 1.802, 1, { outside: true, swing: 1 })],
  0.208,
);
eastWest(g, 147.498, 177.63, 192.495, "block", [
  open("1002 south", 180.058, 1.741, "grey"),
]);
eastWest(g, 118.995, 177.63, 192.495, "skin", [
  lobby("1002A", 182.587, 1.918, -1, { outside: true, swing: 1 }),
  open("1802", 187.086, 1.012, "grey", -1, { outside: true, swing: 1 }),
]);
eastWest(g, 121.646, 177.63, 192.495, "cream", [
  open("1002 north", 182.568, 1.641, "grey", -1),
  open("1802 inner", 187.086, 1.012, "grey"),
]);
northSouth(g, 185.881, 119.22, 121.521, "block");
northSouth(g, 192.45, 118.995, 151.323, "skin");
northSouth(g, 177.63, 45.27, 147.628, "skin", [
  lobby("Service court", 83.859, 1.645, -1, { outside: true, swing: 1 }),
]);
northSouth(g, 177.63, 151.352, 162.5, "skin", [
  lobby("Bike court", 153.07, 1.642, -1, { outside: true, swing: 1 }),
]);
northSouth(g, 155.984, 45.27, 124.435, "skin");
northSouth(g, 155.984, 133.565, 162.5, "skin");
eastWest(g, 162.5, 155.984, 177.63, "skin");
eastWest(g, 45.27, 155.984, 177.63, "skin");
eastWest(g, 49.129, 164.59, 177.476, "block", [lobby("129", 165.719, 1.736)]);
eastWest(g, 158.297, 164.588, 167.121, "cream", [
  fixed("109A", 166.617, 0.846),
]);
// Corridor 103 stops at the 109 store. The open space around 111
// has a south door under the projecting offices as well as the 1001 door.
northSouth(g, 187.313, 144.696, 147.411, "block");
eastWest(g, 144.634, 187.284, 192.286, "block");

// The west office link is reached by the prominent stair in 101.
// The stair changes direction twice before the third-floor landing.
for (const y of [two, three]) {
  const lo = y === two;
  eastWest(
    y,
    129.376,
    156.34,
    164.56,
    "cream",
    lo ? [fixed("239M", 157.61, 0.91, -1)] : [fixed("350", 157.613, 0.93, -1)],
  );
  eastWest(y, 132.995, 156.34, 164.649, "cream");
  northSouth(
    y,
    156.298,
    129.43,
    132.926,
    "brick",
    [lobby(lo ? "201" : "301", 131.223, 1.74)],
    0.21,
  );
  northSouth(y, 152.436, 122.845, 135.214, "brick", [
    open(lo ? "240" : "351", 130.535, 1.052, "glazed", -1),
  ]);
  eastWest(y, 124.437, 152.537, 155.984, "skin");
  eastWest(y, 133.569, 152.537, 155.984, "skin");
  eastWest(y, 122.711, 108.563, 152.436, "skin");
  eastWest(y, 135.215, 108.563, 152.436, "skin");
  northSouth(y, 108.563, 122.711, 135.215, "skin");
  northSouth(y, 155.984, 45.272, 124.414, "skin");
  northSouth(y, 155.984, 133.644, 162.5, "skin");
  eastWest(y, 162.5, 155.984, 177.63, "skin");
  eastWest(y, 45.272, 155.984, 177.63, "skin");
  northSouth(y, 177.63, 45.272, 162.5, "skin", [
    lobby(lo ? "2801" : "3801", 152.718, lo ? 1.714 : 1.754, -1),
  ]);
  eastWest(y, 147.698, 167.213, 177.5, "cream");
  eastWest(y, 151.052, 167.213, 177.5, "cream", [through(170.677, 1.831)]);
  northSouth(y, 169.743, 151.13, 153.02, "cream");
  eastWest(y, 153.02, 169.743, 175.233, "cream");
  northSouth(y, 175.233, 153.02, 153.917, "cream");
  eastWest(y, 153.917, 175.233, 177.5, "cream");
  eastWest(y, 118.995, 180.917, 192.495, "skin");
  eastWest(y, 155.512, 180.917, 192.495, "skin");
  northSouth(y, 180.917, 118.995, 143.911, "skin");
  northSouth(y, 180.917, 146.249, 155.512, "skin");
  eastWest(y, 144.039, 177.73, 186.94, "cream");
  northSouth(y, 179.251, 144.113, 151.502, "block");
  eastWest(y, 151.514, 177.721, 179.258, "block", [
    fixed(lo ? "2901" : "3901", 178.561, 0.91),
  ]);
  eastWest(y, 154.51, 177.71, 180.917, "glass");
  northSouth(
    y,
    192.473,
    118.995,
    155.512,
    "skin",
    lo ? [] : [through(145.165, 2.55)],
  );
  northSouth(y, 186.961, 121.99, 155.33, "cream", [
    fixed(lo ? "2022" : "3019", 124.245),
    fixed(lo ? "2019" : "3017", 125.838),
    fixed(lo ? "2017" : "3014", 129.059),
    fixed(lo ? "2015" : "3012", 132.257),
    fixed(lo ? "2012" : "3010", 138.46),
    fixed(lo ? "2009" : "3008", 141.681),
    fixed(lo ? "2007" : "3006", 142.927),
    through(145.165, 2.217),
    fixed(lo ? "2905" : "3905", 147.899),
    fixed(lo ? "2003" : "3003", 150.012),
    fixed(lo ? "2001" : "3001", 152.532),
  ]);
  northSouth(y, 188.49, 121.99, 155.33, "cream", [
    fixed(lo ? "2023" : "3021", 122.844),
    fixed(lo ? "2021" : "3020", 124.638),
    fixed(lo ? "2018" : "3018", 127.845),
    fixed(lo ? "2016" : "3016", 131.062),
    fixed(lo ? "2013" : "3013", 134.157),
    fixed(lo ? "2011" : "3011", 137.341),
    fixed(lo ? "2008" : "3009", 140.597),
    fixed(lo ? "2006" : "3007", 143.262),
    ...(lo ? [] : [through(145.165, 2.217)]),
    fixed(lo ? "2004" : "3004", 148.494),
    fixed(lo ? "2002" : "3002", 151.67),
  ]);
  eastWest(y, 121.938, 180.99, 192.409, "cream", [
    open(lo ? "2804" : "3804", 187.693, 1.01, "grey"),
  ]);
  eastWest(y, 146.249, 180.98, 186.94, "cream");
  eastWest(y, 152.443, 187.055, 188.404, "block");
  northSouth(y, 186.549, 119.073, 121.872, "block");
  if (!lo) {
    eastWest(y, 144.025, 188.564, 191.35, "cream");
    eastWest(y, 146.303, 188.564, 191.35, "cream");
  }
}

// 203S → 238 → 203A. The lab openings on either side are staggered.
// The double doors at each core sit behind a shallow reveal.
northSouth(
  two,
  164.578,
  45.47,
  154.88,
  "cream",
  [
    fixed("226", 46.39),
    fixed("227", 52.52),
    fixed("228", 53.86),
    fixed("229", 58.082),
    fixed("229A", 64.719),
    fixed("229B", 66.93),
    fixed("230", 72.652),
    fixed("231", 78.986),
    fixed("232", 87.207),
    fixed("233", 93.823),
    fixed("234", 101.787),
    fixed("203F", 108.467),
    open("235", 116.915, 1.117, "glazed", -1, { hinge: 1, swing: 1 }),
    fixed("237", 125.251),
    fixed("239", 127.466),
    through(131.186, 3.361),
    fixed("202", 133.45),
    fixed("203B", 138.474),
    fixed("204", 141.206),
    fixed("205", 149.143),
    fixed("206", 152.913),
  ],
  0.149,
);
northSouth(two, 167.161, 49.273, 162.423, "cream", [
  fixed("224", 52.175),
  fixed("223", 53.689),
  fixed("222", 59.525),
  fixed("203Q", 60.896),
  fixed("221", 71.776),
  fixed("220", 73.39),
  through(83.86, 1.74),
  fixed("218", 86.42),
  fixed("216A", 93.072),
  fixed("216", 97.215),
  fixed("216H", 106.918),
  fixed("265", 109.41),
  fixed("214", 111.779),
  fixed("214 south", 122.654),
  fixed("212", 132.541),
  fixed("211A", 135.158),
  fixed("211", 138.237),
  fixed("210", 143.631),
  fixed("210A", 146.937),
  through(149.408, 2.34),
  fixed("208", 151.993),
  fixed("208 south", 160.009),
]);
eastWest(two, 108.617, 156.098, 164.492, "cream");
eastWest(two, 124.509, 156.098, 164.492, "cream");
eastWest(two, 154.952, 155.997, 167.083, "block", [fixed("207", 166.317)]);
northSouth(three, 164.629, 45.47, 162.346, "cream", [
  fixed("332", 46.309),
  fixed("333", 51.376),
  fixed("334", 55.019),
  fixed("335", 65.331),
  fixed("336", 68.981),
  fixed("337", 76.266),
  fixed("338", 79.909),
  fixed("339", 87.193),
  fixed("340", 91.442),
  fixed("341", 101.771),
  fixed("342", 106.012),
  through(112.91, 3.586),
  fixed("345", 116.94),
  fixed("347", 119.155),
  fixed("348", 124.03),
  fixed("349", 127.47),
  through(131.186, 3.36),
  through(134.973, 3.512),
  fixed("306", 138.802),
  fixed("307", 144.468),
  fixed("308", 151.94),
  fixed("309E", 158.912),
]);
northSouth(three, 167.161, 49.273, 162.346, "cream", [
  fixed("330", 52.228),
  fixed("328", 55.019),
  fixed("326", 62.271),
  fixed("325", 65.897),
  fixed("324", 71.854),
  fixed("323", 79.909),
  through(83.813, 1.759),
  fixed("321", 90.836),
  fixed("318", 95.085),
  fixed("318 south", 103.191),
  fixed("317", 105.486),
  fixed("343", 109.452),
  fixed("316", 117.546),
  fixed("315", 121.245),
  fixed("314", 130.149),
  open("313 north", 133.9455, 0.923, "oak", -1, { hinge: 1, swing: 1 }),
  open("313 south", 141.8375, 0.907, "oak", -1, { hinge: -1, swing: 1 }),
  fixed("312", 144.487),
  through(149.366, 2.432),
  fixed("309K", 153.072),
  fixed("309", 155.421),
]);
// The door leaves are on the corridor line, with the remainder
// of the 313 wall backed by a half-metre service chase.
northSouth(three, 167.468, 134.504, 141.287, "cream", [], 0.402);
northSouth(three, 167.468, 142.388, 143.876, "cream", [], 0.402);
northSouth(three, 167.468, 132.835, 133.386, "cream", [], 0.402);
eastWest(three, 132.748, 167.245, 177.503, "cream");
eastWest(three, 143.963, 167.245, 177.503, "cream");
eastWest(three, 158.573, 164.708, 167.064, "cream", [
  fixed("309E", 166.612, 0.82),
]);

for (const y of [two, three]) {
  const lo = y === two;
  eastWest(y, 49.129, 167.044, 177.53, "block");
  northSouth(y, 168.645, 45.448, 49.13, "block", [
    lobby(lo ? "225" : "331", 47.472, 1.631),
  ]);
  eastWest(y, 82.149, 167.223, 177.476, "block");
  eastWest(y, 85.508, 167.223, 177.476, "block");
  northSouth(y, 167.786, 82.228, 85.431, "block", [
    lobby(lo ? "219" : "322", 83.849, 1.779),
  ]);
  northSouth(y, lo ? 167.836 : 169.103, 147.793, 150.986, "block", [
    lobby(lo ? "209" : "311", 149.412, 1.692),
  ]);

  // Outer offices follow the paired piers. The old library wing has
  // a dog-leg, with the turn one room earlier on the third floor.
  eastWest(
    y,
    126.987,
    108.714,
    143.118,
    "cream",
    lo
      ? [
          fixed("252", 110.79, 0.906),
          fixed("251", 114.787, 0.906),
          fixed("250", 119.796, 0.906),
          fixed("249", 124.348, 0.914),
          fixed("248", 127.989, 0.915),
          fixed("247", 131.631, 0.914),
          fixed("246", 135.272, 0.915),
          fixed("245", 138.914, 0.914),
          fixed("244", 142.555, 0.914),
        ]
      : [
          fixed("363", 109.778, 0.906),
          fixed("362", 113.42, 0.906),
          fixed("361", 117.061, 0.906),
          fixed("360", 120.702, 0.906),
          fixed("359", 124.344, 0.906),
          fixed("358", 127.985, 0.906),
          fixed("357", 131.627, 0.906),
          fixed("356", 135.268, 0.906),
          fixed("355", 138.91, 0.906),
          fixed("354", 142.551, 0.906),
        ],
    0.106,
  );
  eastWest(
    y,
    128.904,
    108.714,
    lo ? 143.058 : 144.116,
    "cream",
    lo
      ? [
          fixed("253", 109.475, 0.914),
          open("266", 113.299, 0.967, "grey"),
          fixed("254", 114.917, 0.906),
          fixed("255", 118.886, 0.914),
          fixed("256", 120.201, 0.906),
          fixed("257", 124.244, 0.914),
          fixed("258", 125.765, 0.914),
          fixed("259", 129.81, 0.914),
          fixed("260", 131.125, 0.906),
          fixed("261", 133.856, 0.914),
          fixed("262", 138.137, 0.946),
        ]
      : [
          fixed("364", 109.471, 0.906),
          open("365", 113.374, 0.969, "grey"),
          fixed("366", 116.155, 0.906),
          fixed("367", 118.882, 0.922),
          fixed("368", 120.201, 0.906),
          fixed("369", 124.166, 0.906),
          fixed("370", 127.079, 0.906),
          fixed("371", 129.814, 0.906),
          fixed("372", 131.125, 0.906),
          fixed("373", 133.86, 0.906),
          fixed("374", 136.587, 0.908),
        ],
    0.106,
  );
  eastWest(
    y,
    126.987,
    143.118,
    lo ? 144.808 : 144.407,
    "cream",
    [fixed(lo ? "243" : "353", 143.87, 0.887)],
    0.106,
  );
  const turn = lo ? 144.834 : 144.49;
  northSouth(y, turn, 122.866, 128.99, "cream");
  eastWest(
    y,
    129.043,
    turn,
    152.364,
    "cream",
    lo
      ? [fixed("242", 147.106), fixed("241", 150.591)]
      : [fixed("352", 147.697)],
  );
  eastWest(
    y,
    131.034,
    lo ? 144.182 : 144.158,
    152.38,
    "cream",
    lo ? [fixed("264", 148.43)] : [fixed("377", 148.321)],
  );
  northSouth(
    y,
    lo ? 144.182 : 144.158,
    lo ? 130.86 : 128.958,
    134.998,
    "cream",
    [fixed(lo ? "262A" : "376", 131.659)],
  );
  if (lo)
    northSouth(y, 143.059, 128.872, 130.78, "cream", [
      fixed("262 side", 129.863, 0.833),
    ]);
  if (lo) eastWest(y, 130.781, 143.026, 144.214, "cream");
  northSouth(y, 111.463, 128.973, 135.167, "block");
  northSouth(y, 114.074, 128.973, 135.167, "block");
}
// The terminal storey is a narrow mechanical enclosure between the two
// short stair returns, with a separate roof surrounding it on all sides.
const four = physicsLevels[3];
for (const y of [three, four]) {
  eastWest(y, 111.051, 161.902, 164.563, "block");
  eastWest(y, 114.975, 161.902, 164.563, "block");
  if (y === three) northSouth(y, 162.013, 111.196, 114.905, "block");
  northSouth(y, 164.359, 111.121, 114.912, "block", [
    open(y === three ? "344" : "411", 111.949, 0.976, "grey", -1),
  ]);
  eastWest(y, 133.106, 161.902, 164.563, "block");
  eastWest(y, 136.947, 161.902, 164.563, "block");
  if (y === three) northSouth(y, 162.013, 133.18, 136.856, "block");
  northSouth(y, 164.359, 133.159, 136.841, "block", [
    open(y === three ? "304" : "401", 136.105, 0.947, "grey", -1),
  ]);
}
northSouth(four, 161.934, 107.371, 137.052, "skin");
northSouth(four, 170.385, 107.371, 137.052, "skin");
eastWest(four, 107.371, 161.934, 170.385, "skin", [
  fixed("410", 165.94, 0.933),
]);
eastWest(four, 137.052, 161.934, 170.385, "skin", [
  fixed("405", 165.94, 0.937),
]);
eastWest(four, 111.052, 164.544, 170.214, "cream", [through(165.817, 1.15)]);
eastWest(four, 114.962, 164.544, 170.214, "cream", [
  open("409", 165.891, 0.977, "grey"),
]);
eastWest(four, 121.977, 162.079, 170.214, "cream", [through(165.93, 1.855)]);
eastWest(four, 129.244, 162.079, 170.214, "cream", [through(165.93, 1.855)]);
eastWest(four, 133.051, 164.603, 170.214, "cream", [through(165.93, 1.855)]);
northSouth(four, 166.434, 129.285, 136.971, "cream", [fixed("403", 135.606)]);
