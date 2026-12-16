import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import type { Frame } from "./plan.ts";
import type { Point } from "./types.ts";
import { textures as t } from "./build.ts";
import { planWalls } from "./plan-walk.ts";
import { gradeFace } from "./paving.ts";
import { eastGrade } from "./east-grade.ts";
import { layers } from "./university-residence-walls.ts";
import {
  pizzaPlot,
  pizzaFloor,
  pizzaAprons,
  entryHeight,
} from "./university-retail.ts";

// Centres and outward normals of the sign panels in UniversityResidences.
const signs: [string, number, number, number, number, number, number][] = [
  ["131", 754.3496, 7.852, 196.577, 0.52, 1.318, 3.3581],
  ["pizza", 764.9885, 10.625, 194.2288, 4.018, 1.043, 3.3581],
  ["menu", 762.2075, 7.86, 204.5767, 1.956, 0.775, 3.3581],
  ["flatbread", 764.2848, 7.86, 204.1198, 1.956, 0.775, 3.3581],
  ["combo", 766.3622, 7.86, 203.6629, 1.956, 0.775, 3.3581],
  ["sides", 768.4395, 7.86, 203.206, 1.956, 0.775, 3.3581],
  ["pickup", 766.8339, 6.259, 199.8721, 1.53, 0.327, 3.3581],
  ["mural", 759.8288, 8.036, 199.1203, 4.831, 1.357, 1.7873],
  ["hours", 763.2107, 7.27, 194.6464, 0.566, 0.894, 3.3581],
  ["mural", 756.1502, 9.38, 201.8073, 5.212, 1.08, 3.3581],
  ["avenue", 736.9156, 7.808, 259.7186, 3.471, 0.259, 3.1426],
  ["number139", 688.266, 7.29, 193.0124, 2.9, 0.875, 3.1582],
];

const menu: Record<string, string[]> = {
  menu: ["PIZZA", "Cheese", "Pepperoni", "Vegetable"],
  flatbread: ["SPECIALTY", "Deluxe", "Hawaiian", "Supreme"],
  combo: ["COMBOS", "Pizza & wings", "Pizza & drinks", "Family meal"],
  sides: ["SIDES", "Garlic bread", "Wedges", "Dips"],
};
function lettering(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  key: string,
) {
  const fill = (
    color: string,
    left: number,
    top: number,
    width: number,
    height: number,
  ) => {
    g.fillStyle = color;
    g.fillRect(w * left, h * top, w * width, h * height);
  };
  const text = (
    value: string,
    y: number,
    size: number,
    colour: string,
    width = 0.955,
  ) => {
    g.font = "900 " + size * h + "px Arial";
    g.fillStyle = colour;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(value, w * 0.5, h * y, w * width);
  };
  if (menu[key]) {
    fill("#312322", 0, 0, 1, 1);
    fill("#ac2520", 0, 0, 1, 0.29);
    text(menu[key][0], 0.16, 0.215, "#f7e4b9");
    for (let j = 1; j <= 3; j++)
      text(menu[key][j], 0.199 + j * 0.211, 0.154, "#f7f2e8");
  } else if (key === "pizza") {
    fill("#3e2525", 0, 0, 1, 0.674);
    fill("#14633f", 0.024, 0.674, 0.952, 0.316);
    text("PIZZA DEPOT", 0.38, 0.612, "#451712");
    text("PIZZA DEPOT", 0.337, 0.612, "#de3530");
    text("PIZZA DEPOT", 0.319, 0.566, "#f3c0a3", 0.93);
    text("PIZZA DEPOT", 0.327, 0.542, "#db3229", 0.921);
    text("548-889-9711", 0.841, 0.274, "#fff5da");
  } else if (key === "131") {
    fill("#38414d", 0, 0, 1, 1);
    for (const [i, ch] of [...key].entries())
      text(ch, 0.21 + i * 0.297, 0.285, "#efece0");
  } else if (key === "pickup") {
    fill("#f7f2e5", 0, 0, 1, 1);
    text("ORDER PICKUP", 0.5, 0.583, "#af2926");
  } else if (key === "mural") {
    fill("#152945", 0, 0, 1, 1);
    fill("#c56444", 0, 0.783, 1, 0.102);
    fill("#f2e3c4", 0, 0.897, 1, 0.024);
    for (const [x, y, d] of [
      [0.04, 0.29, 0.085],
      [0.157, 0.049, 0.129],
      [0.326, 0.518, 0.128],
      [0.477, 0.343, 0.067],
      [0.578, 0.164, 0.054],
      [0.66, 0.36, 0.118],
      [0.826, 0.198, 0.128],
    ]) {
      fill("#485975", x, y, d, 0.782 - y);
      fill("#cf815d", x, y, d, 0.036);
      for (let j = 0; j < 3; j++)
        fill(
          "#f3dfba",
          x + 0.15 * d + j * d * 0.274,
          y + 0.058,
          d * 0.111,
          0.547 - y * 0.57,
        );
    }
  } else if (key === "hours") {
    fill("#eee7d9", 0, 0, 1, 1);
    fill("#bc3227", 0, 0, 1, 0.259);
    text("PIZZA", 0.15, 0.151, "#fff3df");
    text("SLICE", 0.421, 0.161, "#292929");
    text("+", 0.582, 0.109, "#a1362b");
    text("DRINK", 0.76, 0.143, "#292929");
    fill("#237445", 0, 0.89, 1, 0.11);
  } else if (key === "avenue") {
    fill("#242529", 0, 0, 1, 1);
    text("AVENUE APARTMENTS", 0.5, 0.576, "#eeeeed");
  } else {
    fill("#222527", 0, 0, 1, 1);
    text("139", 0.493, 0.59, "#eeeadd");
  }
}

// Triangulate each entrance over the ramp the player actually walks on.
export function shopApron(
  b: Build,
  plot: Frame,
  l: number,
  r: number,
  h: number,
  len: number,
) {
  const a = plot.point(l, -len),
    c = plot.point(r, -len),
    d = plot.point(r, 0),
    e = plot.point(l, 0);
  const rim = [a, c, d, e];
  const face = rim.map(([x, z], i) => [
    x,
    i < 2 ? entryHeight(plot, i === 0 ? l : r, -len, h, len) : h,
    z,
  ]);
  gradeFace(b, face, t.path, rim, [0, 2, 1, 0, 3, 2]);
  for (const [k, j] of [
    [0, 3],
    [2, 1],
  ]) {
    const u = face[k],
      v = face[j];
    b.face(
      [
        u,
        v,
        [v[0], eastGrade(v[0], v[2]) - 0.09, v[2]],
        [u[0], eastGrade(u[0], u[2]) - 0.09, u[2]],
      ],
      t.stone,
      [
        [0, 0],
        [len, 0],
        [len, 0.51],
        [0, 0.51],
      ],
      [0, 1, 2, 0, 2, 3],
    );
  }
}

export function universityResidences(
  b: Build,
  p: ReturnType<typeof ringPaving>,
) {
  planWalls(b.walls, layers);
  for (const [label, x, y, z, w, h, a] of signs)
    b.panel(
      x,
      y,
      z,
      w,
      h,
      a,
      (g, W, H) => lettering(g, W, H, label),
      label === "131" ? 96 : 384,
    );
  const p131 = pizzaPlot.point;
  for (const [l, r] of pizzaAprons)
    shopApron(b, pizzaPlot, l, r, pizzaFloor, 3.16);
  const pad = (
    pts: [
      number[] | Point,
      number[] | Point,
      number[] | Point,
      number[] | Point,
      Point?,
      Point?,
      Point?,
      Point?,
      Point?,
      Point?,
      Point?,
    ],
    h = 0.041,
  ) => p.slab(pts, t.path, h);
  // Scored concrete and tree pits on either side of the crossed steel sculpture.
  // prettier-ignore
  pad([[742.29,189.35],[749.42,189.42],p131(.12,-3.05),p131(.23,0),
      p131(1.89,9.95),p131(6.634,9.95),p131(6.634,34.42),p131(17.342,34.42),
      p131(17.342,36.47),p131(-3.31,36.47),p131(-3.61,6.14)],.04);
  // prettier-ignore
  pad([[749.42,189.42],[768.82,189.38],p131(17.32,-2.69),p131(12.89,-2.19),
      p131(8.16,-3.14),p131(3.21,-3.08),p131(.12,-3.05)],.043);
  for (const [u, v] of [
    [4.11, 6.96],
    [13.23, 16.14],
  ]) {
    pad(
      [p131(u, -5.36), p131(v, -5.36), p131(v, -3.13), p131(u, -3.13)],
      0.046,
    );
  }
  pad(
    [p131(0.84, -0.81), p131(17.4, -0.81), p131(17.4, 0), p131(0.84, 0)],
    0.038,
  );
  p.curb([p131(-3.61, 6.14), p131(-3.31, 36.47), p131(17.342, 36.47)], -1);
  // A narrow driveway separates 139 from the apartment drop-off. The
  // second access splits around the oval before the canopy.
  // prettier-ignore
  p.slab([[710.71,189.04],[717.42,189.08],[718.85,215.74],[719.94,219.93],
   [721.63,221.88],[725.64,223.76],[729.42,226.44],[732.65,229.21],
   [735.6,233.14],[738.72,240.18],[741.43,249.1],[741.22,256.76],
   [739.63,263.96],[729.89,264.01],[734.42,257.34],[735.9,251.82],[735.28,245.78],
   [733.67,238.24],[731.47,233.99],[726.16,229.62],[722.29,227.28],
   [720.76,227.28],[720.41,250.89],[717.21,254.06],[711.41,254.75]],t.road,.014);
  // prettier-ignore
  p.slab([[710.91,249.13],[720.27,249.29],[721.1,251.34],[734.06,252.5],
   [735.67,255.48],[734.21,258.75],[724.99,258.65],[720.77,256.84],[713.22,257.06],
   [705.75,259.14],[703.07,263.64],[698.76,262.85],[698.36,252.28],[702.04,252.75],
   [706.84,252.76]],t.road,.013);
  // prettier-ignore
  p.slab([[704.11,258.21],[706.1,258.01],[705.01,283.09],[767.89,283.69],[768.04,293.06],
   [700.42,293.03],[699.03,261.52]],t.road,.012);
  // prettier-ignore
  p.curb([[717.42,189.08,.052],[718.85,215.74],[719.94,219.93],
   [721.63,221.88],[725.64,223.76],[729.42,226.44],[732.65,229.21],
   [735.6,233.14],[738.72,240.18],[741.43,249.1],[741.22,256.76],
   [739.63,263.96,.061]],1);
  // prettier-ignore
  p.curb([[720.41,250.89],[720.76,227.28],[722.29,227.28],[726.16,229.62],
   [731.47,233.99],[733.67,238.24],[735.28,245.78],[735.9,251.82]],-1);
  p.curb(
    [
      [710.71, 189.04, 0.053],
      [711.41, 249.13],
    ],
    -1,
  );
  for (let x = 705.73; x < 766.53; x += 2.68)
    p.line([x, 284.9], [x, 290.68], 0.083, p.white, 0.036);
  // North walk, entry apron and visitor drop at 139.
  pad([
    [683.43, 189.05],
    [689.1, 189.07],
    [689.22, 200.54],
    [683.62, 200.64],
  ]);
  pad([
    [689.12, 190.82],
    [703.71, 190.82],
    [703.68, 192.43],
    [689.12, 192.43],
  ]);
  p.slab(
    [
      [678.14, 238.44],
      [701.24, 238.86],
      [704.1, 241.95],
      [704.1, 246.48],
      [680.06, 246.06],
    ],
    t.road,
    0.014,
  );
}
