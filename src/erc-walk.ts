import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
// The mapped south door is in the stair wall, nearly three metres west of
// the vestibule. Replace the old stubs and their joins as one continuous
// court, leaving the Lot L stair, M3 entrance steps and east lane intact.
export function ercWalk(
  type: string,
  points: string | (number[] | undefined)[] | (string | number[] | undefined)[],
) {
  const [x, z] = points[0]!;
  if (
    (x as number) < 85 ||
    (x as number) > 127 ||
    (z as number) < -300 ||
    (z as number) > -245
  )
    return false;
  if (type === "path") return x === 87.9 && z === -298.48;
  if (type === "steps") return x === 85.57 && z === -252.01;
  return (
    type === "footway" &&
    ((x === 87.91 && z === -294.33) ||
      (x === 126.83 && z === -298.46) ||
      (x === 85.55 && z === -258.32) ||
      (x === 85.56 && z === -253.88) ||
      (x === 85.58 && z === -245.91) ||
      (x === 97.68 && z === -253.87))
  );
}

export function ercWalks(b: Build, t: Record<string, MeshStandardMaterial>) {
  const pad = (points: number[][]) => b.floor(points, 0.03, t.path);
  const lane = (
    points: [
      number[],
      number[],
      number[],
      number[],
      number[],
      number[],
      number[]?,
      number[]?,
      number[]?,
      number[]?,
      number[]?,
      number[]?,
      number[]?,
      number[]?,
      number[]?,
      number[]?,
    ],
  ) => b.floor(points as any, 0.022, t.road);
  // Use the actual west edge of the long walk down from Lot L.
  const east = (z: number): [number, number] => [
    125.6011 + (z + 298.71112) * 0.0149813,
    z,
  ];
  const lower = (z: number): [number, number] => [
    126.127854 + (z + 263.6533) * 0.0393,
    z,
  ];
  // Lot L entrance, service lay-by and loading lane to the east.
  pad([
    [86.67562, -299.2877],
    [89.12561, -299.2933],
    [89.31, -299.2933],
    [89.91, -298.749],
    [89.91, -297.105],
    [89.64, -296.843],
    [89.64, -292.817],
    [86.615, -292.817],
    [86.615, -296.84],
    [85.21, -296.999],
    [85.21, -298.227],
    [86.629, -299.2877],
  ]);
  lane([
    [89.91, -298.749],
    east(-298.71112),
    east(-296.834),
    [105.13, -296.859],
    [104.946, -296.64],
    [104.946, -294.147],
    [102.749, -294.147],
    [102.749, -296.826],
    [89.91, -297.105],
  ]);
  lane([
    [124.125, -284.772],
    east(-284.772),
    east(-273.77),
    [120.387, -273.77],
    [120.387, -281.937],
    [124.125, -281.937],
  ]);
  // West desire line. The exposed dirt rounds the stair projection and
  // stops at the edge of the concrete, clear of both door leaves.
  b.floor(
    [
      [85.21, -298.227],
      [85.21, -296.999],
      [84.522, -296.462],
      [83.776, -295.316],
      [83.101, -292.297],
      [82.698, -288.794],
      [82.272, -277.373],
      [82.047, -268.009],
      [81.336, -265.538],
      [79.058, -263.785],
      [78.653, -262.655],
      [78.23, -260.218],
      [78.752, -258.852],
      [80.027, -258.113],
      [83.89, -257.37],
      [83.89, -256.368],
      [81.248, -256.923],
      [79.313, -257.575],
      [77.766, -258.671],
      [77.447, -260.11],
      [77.616, -261.397],
      [78.074, -263.373],
      [79.197, -264.884],
      [80.495, -265.955],
      [81.173, -268.164],
      [81.608, -277.391],
      [81.883, -288.867],
      [82.314, -292.519],
      [82.76, -295.425],
      [83.466, -296.925],
    ],
    0.015,
    t.humus,
  );
  // South approach. Keep the bike terrace clear of the turning route from
  // the M3 north steps and leave a lawn between the doors and return path.
  pad([
    [83.89, -257.54],
    [85.738, -257.54],
    [85.738, -258.862],
    [90.011, -258.862],
    [90.011, -255.916],
    [91.46, -255.916],
    [91.46, -253.984],
    [87.103, -253.984],
    [87.031, -244.566],
    [84.955, -244.566],
    [84.955, -244.685],
    [78.38, -244.685],
    [78.38, -252.195],
    [83.237, -252.195],
    [83.237, -247.139],
    [84.828, -247.139],
    [84.766, -252.514],
    [83.89, -253.783],
  ]);
  lane([
    [91.46, -255.916],
    [98.191, -255.916],
    [98.191, -257.497],
    [100.197, -257.497],
    [100.197, -255.916],
    [122.208, -255.887],
    [124.26, -256.521],
    [125.117, -257.361],
    lower(-259.183),
    [126.460935, -255.17829],
    [126.533456, -254.5715],
    [126.701342, -253.984],
    [126.960339, -253.4306],
    [124.36, -253.964],
    [122.215, -253.985],
    [91.46, -253.984],
  ]);
}
