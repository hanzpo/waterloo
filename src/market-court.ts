import type { Material } from "three";
import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import { textures as t } from "./build.ts";
import {
  market,
  molly,
  marketRegisters,
  mollyRegisters,
} from "./market-floor.ts";
import { marketStripe } from "./market-parking.ts";
import { shopPanels } from "./shop-panel.ts";
import { planWalls } from "./plan-walk.ts";
import { layers as shops } from "./market-walls.ts";
import { layers as pub } from "./molly-walls.ts";
import { signs } from "./market-signs.ts";
import { cornerCourt } from "./corner-court.ts";
import { marketPrint } from "./market-print.ts";

export function marketCourt(b: Build, p: ReturnType<typeof ringPaving>) {
  cornerCourt(b, p);
  planWalls(b.walls, shops);
  planWalls(b.walls, pub);
  shopPanels(b, market, marketRegisters, 0);
  shopPanels(b, molly, mollyRegisters, 0);
  for (const [key, x, y, z, w, h, a] of signs) {
    const sheet = b.panel(
      x,
      y,
      z,
      w,
      h,
      a,
      (g, W, H) => marketPrint(g, W, H, key),
      w < 1 ? 96 : w < 2.41 ? 192 : w > 5 ? 512 : 320,
    );
    if (key === "mountain") sheet.rotation.set(Math.PI / 2, a, 0, "YXZ");
    (sheet.material as Material).side = 0;
    (sheet.material as Material).depthWrite = false;
    sheet.renderOrder = 3;
  }
  // The eastbound aisle used to stop short of the restaurant windows.
  // Follow both halves of the uphill walk, including the change of grade.
  const m = market.point;
  p.slab(
    [m(-4.32, 2.807), m(80.61, 2.807), m(80.61, 12.611), m(-4.32, 12.611)],
    t.road,
    0.016,
  );
  for (let i = 0; i <= 28; i++) {
    const u = marketStripe(i);
    // The end bay meets the rounded nose of the footway by Molly’s.
    p.line(
      m(u, i === 28 ? 8.822 : 5.548),
      m(u, 11.002),
      0.093,
      p.yellow,
      0.037,
    );
  }
  for (const u of [2.782, 77.044])
    p.decal(...m(u, 9.961), market.angle + Math.PI, 1.388, 1.495, 2, 0.039);
  // Two spaces by the outdoor seating and a service court behind the kitchens.
  p.slab(
    [
      [483.126, 41.01],
      [484.933, 37.482],
      [489.568, 36.13],
      [490.431, 37.476],
      [491.103, 46.928],
      [485.196, 49.665],
      [482.834, 46.31],
    ],
    t.road,
    0.018,
  );
  for (const z of [38.566, 41.321, 44.09])
    p.line([484.118, z], [489.48, z - 0.26], 0.093, p.yellow, 0.04);
  p.slab(
    [
      [489.298, 33.738],
      [566.398, 31.112],
      [586.682, 31.036],
      [589.734, 34.391],
      [589.989, 36.115],
      [576.121, 36.084],
      [576.428, 50.833],
      [575.449, 57.855],
      [570.553, 58.701],
      [570.194, 34.632],
      [489.519, 38.393],
    ],
    t.road,
    0.015,
  );
  const edge = [
    [568.965, 53.412],
    [569.002, 55.127],
    [569.21, 55.825],
    [569.843, 56.355],
    [570.526, 56.361],
    [571.021, 56.008],
    [571.399, 55.371],
    [571.369, 53.14],
  ];
  p.slab(edge, t.path, 0.097);
  p.curb(edge, -1, 0.147);
}
