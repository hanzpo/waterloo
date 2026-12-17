import { physicsLevels } from "./physics-plan.ts";

const [g, two, three] = physicsLevels;
export const phyRooms = [
  {
    id: "145",
    base: g,
    bounds: [128.654, 101.87, 143.377, 116.13],
    views: [[127, 100, 144, 121]],
  },
  {
    id: "150",
    base: g,
    bounds: [114.139, 124.527, 124.895, 133.49],
    views: [[108, 110, 133, 148]],
  },
  {
    id: "151",
    base: g,
    bounds: [125.139, 127.755, 132.238, 133.505],
    views: [[119, 124, 136, 149]],
  },
  {
    id: "153",
    base: g,
    bounds: [132.406, 127.755, 143.092, 133.487],
    views: [[124, 124, 155, 151]],
  },
  {
    id: "235",
    base: two,
    bounds: [156.066, 108.691, 164.49, 124.421],
    views: [[136, 104, 168, 129]],
  },
  {
    id: "313",
    base: three,
    bounds: [167.239, 132.842, 177.508, 143.885],
    views: [[164, 128, 189, 147]],
  },
];
export const phyBanks: { room: string; points: number[][] }[] = [];
interface PhySeat {
  x: number;
  z: number;
  y: number;
  angle: number;
  id: string;
  room: string;
  approach: number[] | undefined;
}
export const phySeats: PhySeat[] = [];
function chair(
  room: string,
  x: number,
  z: number,
  angle: number,
  approach: number[] | undefined,
) {
  const { base } = phyRooms.find((r) => r.id === room)!;
  phySeats.push({
    x,
    z,
    y: base + (room === "145" || room === "150" ? 0.479 : 0.453),
    angle,
    id: "PHY/" + room + "/" + phySeats.length,
    room,
    approach: approach && [...approach, base],
  });
}

// 145. Leave the two outer aisles aligned to the two rear doorways.
// Front row has two shorter banks with clear floor at the outside ends.
function curve145(x: number) {
  return -0.0177 * (x - 135.956) ** 2;
}
function curvedRow(l: number, r: number, z: number, n: number) {
  const angle = (x: number) => Math.atan(0.0354 * (x - 135.956));
  const points: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const x = l + (i / n) * (r - l);
    points.push([x, z + curve145(x), angle(x)]);
  }
  phyBanks.push({ room: "145", points });
  for (let i = 0; i < n; i++) {
    const x = l + ((i + 0.5) / n) * (r - l),
      a = angle(x);
    const sx = x + 0.489 * Math.sin(a),
      sz = z + curve145(x) + 0.489 * Math.cos(a);
    const end = i === 0 ? l - 0.486 : i === n - 1 ? r + 0.486 : null;
    chair("145", sx, sz, Math.PI + a, end === null ? undefined : [end, sz]);
  }
}
curvedRow(131.419, 135.313, 105.929, 6);
curvedRow(136.596, 141.124, 105.929, 7);
for (const z of [107.178, 108.438, 109.695, 110.953, 112.211, 113.47]) {
  curvedRow(130.192, 135.313, z, 8);
  curvedRow(136.596, 141.719, z, 8);
}
// The 150 room is wider than it is deep across the entrance. Face the
// western wall, leaving a cross aisle on the east side. 313 faces north.
for (const x of [
  116.849, 117.913, 118.978, 120.042, 121.107, 122.171, 123.236,
]) {
  for (const [l, r, n] of [
    [125.746, 128.427, 4],
    [129.492, 132.672, 5],
  ]) {
    phyBanks.push({
      room: "150",
      points: [
        [x, l, -Math.PI / 2],
        [x, r, -Math.PI / 2],
      ],
    });
    for (let i = 0; i < n; i++)
      chair(
        "150",
        x + 0.469,
        l + ((r - l) * (i + 0.5)) / n,
        -Math.PI / 2,
        i === 0
          ? [x + 0.469, l - 0.472]
          : i === n - 1
            ? [x + 0.469, r + 0.444]
            : undefined,
      );
  }
}
for (const z of [
  135.589, 136.615, 137.641, 138.667, 139.693, 140.719, 141.745, 142.771,
]) {
  for (const [l, r] of [
    [168.549, 171.817],
    [172.976, 176.241],
  ]) {
    phyBanks.push({
      room: "313",
      points: [
        [l, z, 0],
        [r, z, 0],
      ],
    });
    for (let i = 0; i < 5; i++)
      chair(
        "313",
        l + ((r - l) * (i + 0.5)) / 5,
        z + 0.467,
        Math.PI,
        i === 0
          ? [l - 0.49, z + 0.467]
          : i === 4
            ? [r + 0.49, z + 0.467]
            : undefined,
      );
  }
}

// 2025 CTE description and the post-renovation UW room photo. Four
// screens between the west windows and four on the opposite wall.
// The pods stop short of both sides of the corridor door.
export const pods: { x: number; z: number; side: number }[] = [];
for (const [side, x] of [
  [1, 156.219],
  [-1, 164.389],
]) {
  for (const z of side === 1
    ? [110.984, 114.626, 118.268, 121.912]
    : [110.825, 114.285, 118.943, 122.397]) {
    pods.push({ x, z, side });
    for (const edge of [-1, 1]) {
      for (const u of [0.612, 1.356])
        chair("235", x + side * u, z + edge * 1.034, edge > 0 ? Math.PI : 0, [
          x + side * u,
          z + edge * 1.586,
        ]);
      chair(
        "235",
        x + side * 2.518,
        z + edge * 0.436,
        (-side * Math.PI) / 2 - edge * side * 0.391,
        [x + side * 3.062, z + edge * 0.429],
      );
    }
  }
}
export const studyTables: [string, number, number, number, number, number][] = [
  ["151", 126.864, 131.793, 1.658, 0.852, 2],
  ["151", 129.39, 131.643, 1.526, 0.841, 2],
  ["151", 130.41, 129.127, 1.821, 0.883, 2],
  ["153", 134.203, 131.712, 1.889, 0.987, 2],
  ["153", 137.065, 131.761, 2.068, 1.002, 3],
  ["153", 140.282, 131.726, 2.042, 1.097, 3],
  ["153", 135.141, 129.083, 2.117, 0.987, 3],
  ["153", 138.667, 129.136, 2.179, 1.045, 3],
];
for (const [id, x, z, w, d, n] of studyTables) {
  for (const edge of [-1, 1])
    for (let i = 0; i < n; i++) {
      const v = z + edge * (d / 2 + 0.302);
      chair(
        id,
        x + ((i + 0.5 - n / 2) * w) / n,
        v,
        edge === 1 ? Math.PI : 0,
        i === 0
          ? [x - w / 2 - 0.459, v]
          : i === n - 1
            ? [x + w / 2 + 0.459, v]
            : undefined,
      );
    }
}
const active = phyRooms.map((room) => ({
  ...room,
  targets: phySeats.filter(
    (s): s is PhySeat & { approach: number[] } =>
      s.room === room.id && s.approach !== undefined,
  ),
}));
export function physicsSeatNear(x: number, z: number, y: number) {
  if (x < 114 || x > 178 || z < 101 || z > 144) return;
  let best = 0.577 ** 2,
    found!: {
      room: string;
      id: string;
      x: number;
      z: number;
      y: number;
      angle: number;
      approach: number[];
    };
  if (y < 0.026 && y > -0.441 && x > 129 && x < 156.09 && z > 120 && z < 133.44)
    for (const seat of lobbySeats) {
      const [a, b] = seat.approach;
      const d = (x - a) ** 2 + (z - b) ** 2;
      if (d < best) {
        found = seat;
        best = d;
      }
    }
  for (const {
    bounds: [l, n, r, s],
    base,
    targets,
  } of active) {
    if (x < l || x > r || z < n || z > s || Math.abs(y - base) > 0.146)
      continue;
    for (const seat of targets) {
      const [a, b] = seat.approach;
      const d = (x - a) ** 2 + (z - b) ** 2;
      if (d < best) {
        found = seat;
        best = d;
      }
    }
  }
  return found;
}

// The coloured pierced seats are not all pushed straight under the
// tables. Keep each sitting pose on its own chair axis.
const orange = 0xe36120,
  coral = 0xb52e55;
export const cafeTables: [number, number, number[][]][] = [
  [
    150.386,
    129.452,
    [
      [0.102, coral],
      [1.839, coral],
      [3.263, coral],
      [-1.199, orange],
    ],
  ],
  [
    153.066,
    129.674,
    [
      [0.503, orange],
      [1.447, coral],
      [3.415, coral],
      [-1.414, coral],
    ],
  ],
];
export const lobbySeats: {
  room: string;
  id: string;
  x: number;
  z: number;
  y: number;
  angle: number;
  approach: number[];
}[] = [];
function spot(
  room: string,
  x: number,
  z: number,
  angle: number,
  offset: number,
  cushion: number,
) {
  lobbySeats.push({
    room,
    id: "PHY/" + room + "/" + lobbySeats.length,
    x,
    z,
    y: g + cushion,
    angle,
    approach: [x + Math.sin(angle) * offset, z + Math.cos(angle) * offset, g],
  });
}
for (const x of [
  148.289, 148.901, 149.513, 150.125, 153.512, 154.124, 154.736, 155.348,
])
  spot("101", x, 132.869, Math.PI, 0.756, 0.451);
for (const [x, z, chairs] of cafeTables)
  for (const [a] of chairs)
    spot(
      "101",
      x - Math.sin(a) * 0.684,
      z - Math.cos(a) * 0.684,
      a,
      -0.676,
      0.451,
    );
for (const x of [133.657, 134.955, 136.871, 138.169])
  spot("143", x, 122.097, Math.PI, -0.739, 0.449);
