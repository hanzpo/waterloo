import type { FrontageMesh } from "./king-student-mesh.ts";
import type { TownTile } from "./types.ts";

const planting: Record<string, number[][]> = {
  "5_2": [
    [2299.1, 1057.9, 0.86, 0],
    [2304.1, 1057.4, 0.82, 0],
    [2335.1, 1052.9, 1.04, 0],
    [2341.9, 1051.4, 0.88, 0],
    [2319.8, 1079.9, 0.54, 3],
    [2337.6, 1086.4, 0.82, 0],
    [2372.7, 1081.4, 1.07, 0],
    [2378.6, 1079.3, 0.83, 1],
    [2391.4, 1033.4, 0.84, 2],
    [2394.2, 1027.8, 0.75, 2],
    [2391.9, 1020.6, 0.74, 2],
    [2365, 990.7, 0.82, 2],
    [2354.7, 981.5, 0.98, 0],
  ],
  "6_2": [
    [2405.7, 1071.5, 0.82, 0],
    [2436.5, 1067.2, 0.93, 0],
    [2472.5, 1087.4, 0.86, 0],
    [2476.3, 1094, 0.78, 1],
    [2501.2, 1048.7, 0.57, 0],
    [2518.6, 1045.8, 0.97, 1],
    [2535.7, 1052.5, 0.83, 0],
    [2539.4, 1056.4, 0.94, 0],
  ],
};

export function lincolnTrees(key: string, town?: TownTile) {
  if (!town?.trees || !planting[key]) return town;
  const [ox, oz] = key.split("_").map((n) => Number(n) * 400);
  const trees = town.trees.slice();
  for (const [x, z, size, kind] of planting[key])
    trees.push(
      Math.round((x - ox) * 10),
      Math.round((z - oz) * 10),
      Math.round(size * 100),
      kind,
    );
  return { ...town, trees };
}

const poles = [
  [2297.2, 1077.8],
  [2336.2, 1072.4],
  [2371.8, 1067.1],
  [2408.1, 1061.9],
  [2447.6, 1056.1],
  [2489.7, 1044.4],
  [2525.9, 1024.3],
];

export function hydro(key: string, main: FrontageMesh, trim: FrontageMesh) {
  for (const [i, [x, z]] of poles.entries()) {
    if (key !== (x < 2400 ? "5_2" : "6_2")) continue;
    const f = main.face([x - 1, z], [x + 1, z]);
    const at = (angle: number, r: number) => [
      x + r * Math.cos(angle),
      z + r * Math.sin(angle),
    ];
    for (let k = 0; k < 7; k++) {
      const a = (-k * 2 * Math.PI) / 7,
        b = (-(k + 1) * 2 * Math.PI) / 7;
      main.quad(
        at(a, 0.156),
        at(b, 0.156),
        at(b, 0.103),
        at(a, 0.103),
        -0.06,
        11.98,
        "concrete",
        0x93887b,
      );
    }
    main.cap(
      Array.from({ length: 7 }, (_, k) => at((-k * 2 * Math.PI) / 7, 0.103)),
      11.98,
      0x908174,
    );
    f.stop(1, 1, 0, 0.16, -0.2, 11.98);
    const arm = trim.face([x, z - 1.36], [x, z + 1.36]);
    arm.box(0, 2.72, 10.82, 10.97, 0.061, 0.207, 0x746650, undefined, true);
    for (const d of [-1.15, 0, 1.15]) {
      const u = 1.36 + d;
      arm.box(
        u - 0.056,
        u + 0.056,
        10.96,
        11.22,
        0.076,
        0.192,
        0xc1b6a4,
        undefined,
        true,
      );
      if (!poles[i + 1]) continue;
      const [nx, nz] = poles[i + 1];
      const point = (t: number) => [
        x - 0.134 + (nx - x) * t,
        z + d + (nz - z) * t,
      ];
      const height = (t: number) => 11.21 - 3.25 * t * (1 - t);
      for (let k = 0; k < 5; k++) {
        const a = k / 5,
          b = (k + 1) / 5,
          y = height(a),
          h = height(b);
        trim.wall(point(a), point(b), [y, h], [h + 0.028, y + 0.028], 0x323334);
        trim.wall(point(b), point(a), [h, y], [y + 0.028, h + 0.028], 0x323334);
      }
    }
  }
  if (key === "5_2") {
    const cabinet = main.face([2352.3, 1069.86], [2350.87, 1070.06]);
    cabinet.box(0, 1.44, 0.06, 1.2, -0.38, 0.38, 0x2c5852, undefined, true);
    cabinet.box(
      -0.07,
      1.51,
      -0.06,
      0.071,
      -0.45,
      0.45,
      "concrete",
      undefined,
      true,
    );
    cabinet.box(
      -0.035,
      1.476,
      1.18,
      1.24,
      -0.41,
      0.41,
      0x436763,
      undefined,
      true,
    );
    cabinet.stop(0, 1.44, 0, 0.42, -0.2, 1.24);
  }
}
