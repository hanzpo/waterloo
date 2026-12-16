import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { axes, floorWalls } from "./plan.ts";

// Skén:nen Tsi Nón:we Tewaya’taróroks. The frame follows the two entrances,
// just off grid east–west in the City of Waterloo photograph.
const frame = axes(8, -206, -0.453);
const rakes = [0.182, 0.584, 0.987, 1.389];
const tables = [1, 3, -3, -1].map((quarter) =>
  axes(8, -206, frame.angle + (quarter * Math.PI) / 4),
);
const lights = [
  [-20.734, -0.064],
  [-19.662, -7.008],
  [-16.487, -14.099],
  [-9.02, -19.38],
  [-2.682, -21.679],
  [4.805, -20.718],
  [11.547, -18.269],
  [14.546, -14.44],
  [22.498, -5.129],
  [19.569, 1.605],
  [23.475, 1.308],
  [3.497, 19.471],
  [-5.139, 19.092],
  [-18.824, 8.009],
];

// Leave the map and the continuation of each through path in place. The
// clay, asphalt, gravel spurs and planting beds meet edge to edge in Blender.
export function gatheringPath(
  p: string | (number[] | undefined)[] | (string | number[] | undefined)[],
  i: number,
) {
  const [x, z] = p[0] as number[];
  return (
    (x === 79.27 && z === -314.22 && i >= 14 && i <= 17) ||
    (x === -24.61 && z === -254.63) ||
    (x === -28.93 && z === -247.32 && p[1]![0] === -24.61) ||
    (x === -20.99 && z === -260.74 && p.length === 3) ||
    (x === -20.01 && z === -246.33 && i === 1) ||
    (x === 4.78 && z === -228.96) ||
    (x === 1.44 && z === -209.89) ||
    (x === -19.39 && z === -213.29) ||
    (x === 14.48 && z === -203.75)
  );
}

export function gatheringGrounds(
  b: Build,
  data: Campus,
  shade: (
    b: any,
    x: number,
    z: number,
    width: number,
    depth: number,
    lift?: number,
    draw?: (
      b: any,
      points: any,
      h: any,
      m: any,
      cut: any,
      clipped?: boolean,
      offVerge?: boolean,
    ) => void,
    angle?: number,
  ) => void,
) {
  // Register individual posts, including the taller one beside the east
  // entrance. Between each pair the path is open in both directions.
  const posts = floorWalls(b.walls.between(-0.3, 4.69), frame);
  for (const u of [-1, 1])
    for (const v of [-1, 1])
      for (const a of rakes) {
        for (const r of [4.278, 7.744]) {
          const p = [u * r * Math.cos(a), v * r * Math.sin(a)];
          posts.add(p, p, 0.211);
          b.contact(...frame.point(...(p as [number])), 1.311, 1.175, 0.046);
        }
      }
  const pole = frame.point(10.826, -1.581);
  b.walls.between(-0.3, 9.134).add(pole, pole, 0.203);
  b.contact(...pole, 1.439, 1.311);

  for (const table of tables) {
    const bench = floorWalls(b.walls.between(-0.27, 0.476), table);
    for (const [r, half] of [
      [6.015, 1.542],
      [7.313, 1.328],
    ]) {
      const d = r - 0.058 * half * half;
      bench.add([-half + 0.137, d], [0, r], 0.176, false);
      bench.add([0, r], [half - 0.137, d], 0.176, false);
    }
    floorWalls(b.walls.between(-0.27, 0.803), table).add(
      [-1.327, 6.594],
      [1.327, 6.594],
      0.442,
      false,
    );
    b.contact(...table.point(0, 6.628), 4.067, 3.035, 0.048, table.angle);
  }

  const low = floorWalls(b.walls.between(-0.27, 0.892), frame);
  for (const p of lights) low.add(p, p, 0.095, false);
  low.add([-2.34, 15.686], [-1.506, 14.932], 0.277, false);
  low.add([1.513, 15.522], [2.521, 15.812], 0.295, false);
  // Move the older tree points onto the canopy centres in the photographed
  // beds. The two groups of three new conifers flank the eastern approach.
  data.trees = data.trees.filter(
    ([x, z]) =>
      !(x === -15.79 && z === -249.31) &&
      !(x === 25.02 && z === -202.29) &&
      !(x === 12.81 && z === -187.6) &&
      !(x === 31.5 && z === -209.93) &&
      !(x === 15.71 && z === -195.36),
  );
  for (const [u, v, species, size, angle] of [
    [11.79, 3.941, 0, 0.419, 1.945],
    [13.646, 15.374, 0, 0.488, 5.339],
    [18.185, -15.228, 0, 0.509, 3.171],
    [-31.296, -26.681, 0, 0.513, 1.088],
    [-6.599, -13.22, 1, 0.232, 2.217],
    [6.779, -12.884, 1, 0.247, 0.782],
    [12.282, -7.994, 2, 0.105, 4.044],
    [-11.194, -3.631, 2, 0.097, 1.46],
    [14.458, -1.538, 2, 0.086, 1.486],
    [15.235, -1.285, 2, 0.073, 2.684],
    [16.074, -1.212, 2, 0.084, 4.075],
    [8.044, 9.222, 2, 0.077, 2.484],
    [8.631, 10.012, 2, 0.084, 0.234],
    [9.34, 10.683, 2, 0.072, 3.432],
  ]) {
    const p = frame.point(u, v);
    data.trees.push([...p, species, size, angle]);
    if (shade && p[1] < -235) shade(b, ...p, 10.22 * size, 10.37 * size);
    else b.contact(...p, 10.22 * size, 10.37 * size);
  }
}

const seats = tables.flatMap((table, i) =>
  [6.015, 7.313].flatMap((r, side) =>
    [-0.942, -0.314, 0.314, 0.942].map((u, j) => {
      const d = r - 0.058 * u * u;
      const [x, z] = table.point(u, d);
      return {
        id: `BMH Green/${i}/${side}/${j}`,
        x,
        z,
        y: 0.481,
        angle: table.angle + side * Math.PI + Math.atan(0.116 * u),
        approach: [...table.point(u, d + (side ? 0.864 : -0.776)), 0],
      };
    }),
  ),
);
export function pavilionSeatNear(x: number, z: number, y: number) {
  if (Math.abs(y) > 0.27 || Math.abs(x - 8) > 9 || Math.abs(z + 206) > 9)
    return;
  let nearest!: {
    id: string;
    x: number;
    z: number;
    y: number;
    angle: number;
    approach: number[];
  };
  let range = 0.478 ** 2;
  for (const seat of seats) {
    const [u, v] = seat.approach;
    const distance = (u - x) ** 2 + (v - z) ** 2;
    if (distance < range) {
      range = distance;
      nearest = seat;
    }
  }
  return nearest;
}

// Low plugs sit in groups alongside the screenings, out of the two arcs
// of accessible paving. These are the same two meshes as the creek bank.
export function gatheringPlanting(
  set: (
    model: any,
    width: number,
    points: number[][],
    range: number,
    tint?: number[],
  ) => void,
  sedge: any,
  blooms: any,
) {
  function placed(points: number[][]) {
    return points.map(([u, v, a, size]) => [
      ...frame.point(u, v),
      a,
      size,
      -0.048,
    ]);
  }
  set(
    sedge,
    1.136,
    placed([
      [-12.65, -4.582, 0.35, 1.11],
      [-14.773, -4.14, 1.64, 0.91],
      [-15.55, -2.9, -0.81, 0.67],
      [-14.488, 4.126, 2.54, 0.98],
      [-12.612, 3.25, -0.61, 0.85],
      [-10.784, 6.584, 1.114, 0.89],
      [-6.87, 8.296, -1.34, 0.98],
      [-8.623, 12.373, 2.54, 1.149],
      [-4.091, 14.266, 1.224, 0.87],
      [-2.944, 10.591, -2.31, 0.816],
      [3.816, 10.339, 0.141, 0.686],
      [5.281, 14.224, 1.448, 1.043],
      [6.782, 13.79, 0.27, 0.82],
      [7.852, 12.506, 1.044, 0.991],
      [10.914, 7.911, 1.88, 1.03],
      [15.629, 5.556, 1.331, 0.942],
      [16.984, -2.09, 2.68, 0.935],
      [18.984, -4.607, 0.953, 1.11],
    ]),
    74,
  );
  set(
    blooms,
    1.39,
    placed([
      [-14.914, -2.313, 1.018, 0.863],
      [-13.43, 6.733, 1.489, 0.651],
      [-9.441, 11.331, -0.935, 0.83],
      [-4.991, 14.041, -0.801, 0.75],
      [-1.119, 11.04, 0.217, 1.104],
      [4.148, 14.521, -1.431, 0.981],
      [8.718, 6.379, 1.684, 0.81],
      [14.155, 4.42, 0.938, 1.068],
      [17.898, -3.256, -1.023, 1.117],
    ]),
    65,
  );
}
