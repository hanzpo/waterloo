import type { Point } from "../src/types.ts";
import { north, shopDoors, registers } from "../src/plaza-floor.ts";
const row = (...pts: number[][]) =>
  pts.map((local) => {
    const p = north.point(...(local as [number]));
    return [...p, eastGrade(...p)];
  });
export const shopRoutes = shopDoors.slice(0, 5).map(({ building, u, v }) => {
  const [x, z, dir] = registers[building];
  return [
    "Plaza " + building,
    row(
      [u, 11.212],
      [u, 1.552],
      [u, v],
      [u, -3.217],
      [x + Math.sin(dir) * 1.32, z + Math.cos(dir) * 1.32],
    ),
  ];
});
shopRoutes.push([
  "Plaza patio from the Williams entrance",
  row(
    [33.615, 1.576],
    [33.615, -4.616],
    [33.615, -7.219],
    [34.246, -9.716],
    [35.926, -9.991],
    [37.195, -10.324],
    [42.655, -10.339],
    [45.73, -10.339],
    [45.73, -14.615],
  ),
]);
shopRoutes.push([
  "Plaza Lazeez dining room",
  row(
    [21.457, 0.873],
    [21.457, -2.076],
    [23.567, -2.076],
    [27.117, -2.076],
    [27.117, -11.463],
  ),
]);
shopRoutes.push([
  "Plaza south walk from the E6 alley",
  [
    [480.116, 56.346, eastGrade(480.116, 56.346)],
    [477.02, 60.689],
    [472.462, 61.001],
    ...row(
      [49.554, 1.404],
      [45.192, 1.381],
      [31.835, 1.462],
      [25.587, 1.357],
      [21.457, 1.341],
      [21.457, -5.646],
    ),
  ],
]);

import { pho, phoDoors, phoSurface, phoRegisters } from "../src/pho-floor.ts";
import { eastGrade } from "../src/east-grade.ts";
import { arrival, byId } from "../src/places.ts";
const diagonal = (...pts: (Point | number[])[]) =>
  pts.map((p) => {
    const [x, z] = pho.point(...(p as [number]));
    return [x, z, phoSurface(x, z) ?? eastGrade(x, z)];
  });
export const patioRoutes = phoDoors.map(({ building, u, v }) => {
  const { x, z } = arrival(byId[building]),
    start = pho.local(x, z);
  const [desk, y] = phoRegisters[building];
  const approach = (s: number): [number, number] => [
    u + ((s - v) * (start[0] - u)) / (start[1] - v),
    s,
  ];
  return [
    "Plaza " + building + " from lot",
    diagonal(start, approach(7.19), approach(4.14), [u, v], approach(-2.34), [
      desk,
      y + 1.36,
    ]),
  ];
});
patioRoutes.push(
  [
    "Plaza across the patio",
    diagonal(
      [10.23, 3.426],
      [12.346, 3.61],
      [14.133, 3.62],
      [15.834, 2.292],
      [17.04, 0.427],
    ),
  ],
  [
    "Plaza pavilion dining room",
    diagonal(
      [12.47, 1.027],
      [12.463, -1.834],
      [11.62, -3.397],
      [8.46, -3.342],
      [1.045, -3.344],
      [-1.159, -4.066],
      [-1.155, -7.769],
      [-0.413, -8.925],
      [8.106, -8.943],
    ),
  ],
);
shopRoutes.push(...patioRoutes);

import {
  strip,
  westDoors,
  westRegisters,
  westSurface,
  cash,
} from "../src/west-plaza-floor.ts";
const stripRoute = (...points: (number[] | Point)[]) =>
  points.map((p) => {
    const pt = strip.point(...(p as [number]));
    return [...pt, westSurface(...pt) ?? eastGrade(...pt)];
  });
for (const { u, building } of westDoors) {
  const [a, v, dir] = westRegisters[building];
  const target = [a + 1.32 * Math.sin(dir), v + 1.32 * Math.cos(dir)];
  shopRoutes.push([
    "Plaza west " + building + " from parking aisle",
    stripRoute(
      [u, 11.763],
      [u, 3.749],
      [u, 2.426],
      [u, 0],
      [u, -1.477],
      target,
    ),
  ]);
}
shopRoutes.push(
  [
    "Plaza west full public walk",
    stripRoute(
      [3.474, 2.424],
      [12.993, 2.425],
      [47.11, 2.413],
      [49.891, 2.484],
      [57.173, 2.496],
      [87.421, 2.435],
      [87.421, -2.611],
    ),
  ],
  [
    "Plaza west covered bank shortcut",
    stripRoute([-2.991, 1.272], [1.647, 2.36], [4.36, 2.362], [4.351, -3.472]),
  ],
  [
    "Plaza west ATM",
    stripRoute(cash.point(-2.279, 0.885), cash.point(-2.279, -1.39)),
  ],
  [
    "Plaza west along Farah shelving",
    stripRoute(
      [31.728, 0.881],
      [31.728, -4.461],
      [31.727, -6.44],
      [32.323, -6.87],
      [32.323, -12.651],
      [28.06, -12.65],
      [27.92, -3.124],
    ),
  ],
  [
    "Plaza west behind the teashop",
    stripRoute(
      [87.421, -0.941],
      [87.432, -8.812],
      [89.662, -9.347],
      [88.014, -8.261],
      [87.859, -2.681],
    ),
  ],
);

import {
  courtDoors,
  courtRegisters,
  courtSurface,
} from "../src/court-floor.ts";
const courtWalk = (...pts: number[][]) =>
  pts.map(([x, z]) => [x, z, courtSurface(x, z) ?? eastGrade(x, z)]);
for (const { x, z, angle, building: id } of courtDoors) {
  const [a, v, dir] = courtRegisters[id];
  const at = (d: number): [number, number] => [
    x + d * Math.sin(angle),
    z + d * Math.cos(angle),
  ];
  const extra =
    id === "SUB" && x > 503.717
      ? [
          [x, 94.195],
          [502.809, 94.195],
        ]
      : id === "NV"
        ? [[x, 96.902]]
        : id === "CP"
          ? [[x, 97.796]]
          : [];
  const approach =
    id === "XI"
      ? [
          [539.221, 111.227],
          [539.221, 103.996],
        ]
      : id === "SW"
        ? [[x, 102.611]]
        : id === "HP"
          ? [
              [579.124, 102.876],
              [578.046, 102.876],
            ]
          : id === "KS"
            ? [[579.156, 84.493]]
            : [at(3.643)];
  shopRoutes.push([
    "Plaza court " + id + (id === "SUB" && x > 503.717 ? " east" : ""),
    courtWalk(...approach, at(0.812), [x, z], at(-1.462), ...extra, [
      a + 1.28 * Math.sin(dir),
      v + 1.28 * Math.cos(dir),
    ]),
  ]);
}
shopRoutes.push(
  [
    "Plaza stair at Xiang",
    courtWalk(
      [539.61, 102.362],
      [543.982, 102.362],
      [545.594, 102.362],
      [546.401, 102.014],
      [548.438, 102.014],
      [549.526, 102.014],
      [549.526, 92.323],
      [551.849, 92.323],
    ),
  ],
  [
    "Plaza dessert court to the high walk",
    courtWalk(
      [538.376, 104.804],
      [538.574, 109.061],
      [546.34, 109.145],
      [560.714, 109.161],
      [569.31, 109.207],
      [577.124, 109.269],
      [577.065, 101.871],
      [578.986, 101.737],
    ),
  ],
  [
    "Plaza walk from Campus Pizza to D Spot",
    courtWalk([489.038, 100.704], [541.615, 100.663], [541.7, 99.441]),
  ],
);
