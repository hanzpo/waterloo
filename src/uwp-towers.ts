import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import { textures as t } from "./build.ts";
import { planWalls } from "./plan-walk.ts";
import { towerFrame } from "./uwp-floor.ts";
import { layers } from "./uwp-towers-walls.ts";

export function towerApproaches(b: Build, p: ReturnType<typeof ringPaving>) {
  const { point } = towerFrame;
  planWalls(b.walls, layers, point);
  const walk = (points: number[][], width: number, y = 0.038) =>
    p.stripe(
      points.map(([u, v]) => point(u, v)),
      width,
      t.path,
      y,
    );

  // Low mulch pockets run up to the raised walk.
  for (const bed of [
    [
      [1.42, -15.85],
      [8.155, -15.87],
      [8.136, -16.652],
      [7.327, -17.014],
      [5.26, -17.522],
      [3.841, -17.581],
      [2.129, -18.156],
      [1.42, -18.117],
    ],
    [
      [-8.318, -15.849],
      [-1.607, -15.848],
      [-1.607, -18.122],
      [-2.362, -18.095],
      [-3.842, -17.334],
      [-6.684, -17.026],
      [-8.317, -16.833],
    ],
  ])
    p.slab(
      bed.map(([u, v]) => point(u, v)),
      t.humus,
      0.017,
    );

  // Match the feet of the three concrete ramps. The Beck asphalt walk
  // ends at the edge of the parking aisle beside the curved tree island.
  // prettier-ignore
  {
    walk([[-.579,-31.35],[-.387,-24.558],[-.101,-21.58]],2.874);
    walk([[14.227,-14.317],[18.249,-13.835],[30.524,-8.391],[30.546,-7.797]],2.35,.046);
    walk([[15.756,-30.684],[18.249,-13.835]],2.311);
    walk([[19.498,20.272],[27.031,23.46],[33.581,25.967],[46.045,25.624],[46.947,43.922]],2.38);
    walk([[46.045,25.624],[46.045,21.1]],2.25,.031);
    walk([[45.49,14.822],[47.692,11.733],[54.429,11.213]],2.25,.031);
  }
}
