import { rect } from "./plan.ts";
// Facilities 056. X and Z are registered independently for the four sheets.
// Only the entrance floor extends over the full depth of the lecture theatre.
export const m3Levels = [0.592, 5.274, 9.601, 13.835];
export const [G, L, U, H] = m3Levels;
export const roof = 18.177;
export const N = Math.PI,
  E = N / 2,
  W = -E,
  S = 0;
export const m3Plan = m3Levels.map((y, i) =>
  [
    [81.107, -243.277],
    [84.726, -243.277],
    [84.726, -241.597],
    [87.218, -241.597],
    [87.218, -243.227],
    [96.943, -243.227],
    [96.943, -241.597],
    [99.238, -241.597],
    [99.238, -243.227],
    [117.835, -243.227],
    [117.835, -241.597],
    [120.148, -241.597],
    [120.148, -243.277],
    [123.714, -243.277],
    [123.714, -237.102],
    ...(!i
      ? [
          [126.64, -237.102],
          [126.64, -203.072],
        ]
      : []),
    [123.714, -203.072],
    [123.714, -196.645],
    [120.148, -196.645],
    [120.148, -198.388],
    [117.835, -198.388],
    [117.835, -196.772],
    [99.238, -196.772],
    [99.238, i === 2 ? -196.608 : -198.388],
    [96.943, i === 2 ? -196.608 : -198.388],
    [96.943, i ? -196.772 : -198.388],
    [87.218, i ? -196.772 : -198.388],
    [87.218, -198.388],
    [84.726, -198.388],
    [84.726, -196.645],
    [81.107, -196.645],
    [81.107, -203.34],
    ...(!i
      ? [
          [82.829, -203.34],
          [82.829, -211.743],
        ]
      : [[81.107, -211.743]]),
    [79.989, -211.743],
    [79.989, -221.433],
    ...(!i
      ? [
          [82.829, -221.433],
          [82.829, -236.495],
        ]
      : [[81.107, -221.433]]),
    [81.107, -236.495],
  ].filter((p, j, q) => !j || p[0] !== q[j - 1][0] || p[1] !== q[j - 1][1]),
);
export const hall = rect(101.462, 126.64, -237.102, -203.072);
// Stop the lawn at the wall centre lines. An inset cut crosses the
// theatre carpet on both inclined wings below the lobby.
export const m3Cut = hall;
export const hallZ = -219.934;
export const wing = (z: number) =>
  Math.max(0, Math.abs(z - hallZ) - 7.71) * 0.365;
export const hallHeight = (x: number, z = hallZ) =>
  G - Math.max(0, Math.min(1, (x - 103.106 - wing(z)) / 16.389)) * 1.62;
export const apron = rect(87.451, 96.515, -198.388, -196.66);
export interface M3Door {
  building: string;
  name: string;
  x: number;
  z: number;
  angle: number;
  width: number;
  y: number;
  kind: string;
  internal: boolean;
  single: boolean;
  clear: number;
  swing: number;
}
export const m3Doors: M3Door[] = [];
function door(
  name: string | number,
  x: number,
  z: number,
  angle: number,
  width: number,
  y: number,
  kind = "lecture",
  internal = true,
  swing = -1,
) {
  const single = width < 1.408;
  m3Doors.push({
    building: "M3",
    name: String(name),
    x,
    z,
    angle,
    width,
    y,
    kind,
    internal,
    single,
    clear: width - (single ? 0.127 : 0.163),
    swing,
  });
}
for (const [x, name] of [
  [90.715, "west"],
  [93.205, "east"],
] satisfies [number, string][]) {
  door("1801 " + name, x, -198.388, S, 2.041, G, "glass", false, 1);
  door("1801 inner " + name, x, -201.276, S, 2.041, G, "glass", true, 1);
}
door("1809", 85.99, -241.597, N, 1.418, G, "glass", false, 1);
door("1809 inner", 85.99, -239.323, N, 1.418, G, "glass", true, 1);
door("1811 north", 82.829, -235.426, W, 1.934, G, "glass", false, 1);
door("1811 south", 82.829, -204.531, W, 1.943, G, "glass", false, 1);
door("1006", 101.462, -221.078, W, 1.937, G, "lecture", true, 1);
door("1006 south", 101.462, -219.039, W, 1.937, G, "lecture", true, 1);
door("1008", 89.218, -238.926, S, 1.318, G, "glass", true, 1);
door("1008 east", 95.626, -238.926, S, 1.318, G, "glass", true, 1);
for (const [room, x] of [
  [1001, 101.081],
  [1002, 103.417],
  [1003, 108.864],
  [1004, 110.191],
])
  door(room, x, -200.984, N, 1.107, G);
for (const [room, x, z, a] of [
  [2134, 105.747, -236.914, N],
  [2127, 117.573, -232.324, E],
  [2101, 99.441, -227.178, W],
  [2123, 117.573, -223.406, E],
  [2102, 99.441, -218.353, W],
  [2119, 108.459, -218.084, W],
  [2103, 99.441, -205.847, W],
  [2117, 117.573, -214.37, E],
  [2112, 117.573, -208.78, E],
]) {
  door(room, x, z, a, 1.143, L);
}
door("2103A", 111.828, -206.336, N, 1.118, L);
door("2103B", 106.107, -206.336, N, 1.118, L);
door("3001", 95.6, -201.224, N, 1.264, U, "glass");
door("3101", 100.843, -228.093, S, 1.188, U);
door("3133", 117.573, -229.674, E, 1.187, U);
door("3127", 117.573, -224.447, E, 1.362, U);
door("3127 north", 109.583, -225.911, N, 1.404, U);
door("3102", 99.441, -226.674, W, 1.144, U);
door("3103", 99.441, -216.309, W, 1.122, U);
door("3121", 117.573, -207.323, E, 1.121, U);
door("4001", 95.59, -201.224, N, 1.208, H, "glass");
door("4206", 106.589, -236.914, N, 1.156, H);
door("4107", 99.441, -210.932, W, 1.156, H);
door("4209", 109.438, -235.315, W, 1.172, H);
export const well = [
  null,
  [
    [87.589, -215.183],
    [92.767, -218.238],
    [96.25, -218.238],
    [96.25, -204.341],
    [87.589, -204.341],
  ],
  rect(87.589, 96.25, -219.767, -204.341),
  rect(87.589, 96.25, -219.767, -204.341),
];
