import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import type { Point } from "./types.ts";
import { textures as t } from "./build.ts";
import { planWalls } from "./plan-walk.ts";
import { layers } from "./cmh-walls.ts";
import { garden, millar, millarDoors, millarFloor } from "./cmh-floor.ts";
import { outlets } from "./directory.ts";

export interface Options {
  face?: number;
  store?: {
    name: string;
    kind: string;
    paint: string;
    ink: string;
    menu: { title: string; cost: number }[];
    subtitle: string;
  };
  message?: string;
  reach?: number;
}

export function millarHall(b: Build, p: ReturnType<typeof ringPaving>) {
  planWalls(b.walls, layers);
  for (const door of millarDoors) {
    const { x, z, angle } = door;
    b.sign(
      x + 0.26 * Math.sin(angle),
      3.35,
      z + 0.26 * Math.cos(angle),
      2.302,
      0.237,
      angle,
      "Claudette Millar Hall",
      "#34383a",
      "#f3f1ea",
    );
  }
  const walk = (points: number[][], width: number, y = 0.036) =>
    p.stripe(points, width, t.path, y);
  // The garden walk keeps the narrow turn between the two terrace ramps.
  // prettier-ignore
  {
    walk([[519.1,336.17],[522.55,335.43],[524.01,333.34],[529.49,331.24],[541.1,329.89]],2.41);
    walk([[519.1,336.17],[520.61,339.61]],2.51,.045);
    walk([[541.01,330.21],[541.82,325.74]],2.44,.044);
    walk([[577.02,360.17],[580.22,361.88],[582.48,366.2],[605.23,361.56],[614.3,361.77]],2.39);
    walk([[594.66,366.25],[601.18,364.78],[606.16,361.4]],2.34,.045);
    walk([[614.3,361.77],[613.37,366.39],[610.76,371.06],[607.55,374.88],[601.15,378.6],[599.61,385.07],[597.26,388.23],[590.7,389.32],[588.73,390.74],[587.9,394.8],[575.81,398.64]],2.21,.046);
    walk([[576.11,397.16],[575.81,398.64]],3.4,.038);
  }
  const sign = (
    u: number,
    v: number,
    y: number,
    w: number,
    h: number,
    yaw: number,
    text: string,
    bg = "#222529",
    fg = "#f7f3e9",
  ) => {
    const [x, z] = millar.point(u, v);
    b.sign(x, y, z, w, h, millar.angle + yaw, text, bg, fg);
  };
  const side = Math.PI / 2;
  sign(1.593, -20.41, 2.64, 2.541, 0.519, -side, "Reception   →");
  sign(4.908, -15.53, 2.989, 4.581, 0.651, side, "Campus Housing");
  sign(7.299, 13.88, 2.779, 2.657, 0.391, side, "Study rooms");
  sign(12.321, -11.029, 2.891, 2.371, 0.383, -side, "Dining hall");
  sign(12.321, 6.922, 2.891, 2.371, 0.383, -side, "The Market");
  sign(
    10.216,
    29.875,
    3.603,
    3.018,
    0.366,
    Math.PI,
    "Fitness   ↑     Laundry   →",
  );
  sign(
    18.186,
    1.726,
    3.273,
    3.974,
    0.54,
    0,
    "THE MARKET",
    "#66342b",
    "#f9dd8a",
  );
  for (const [i, name] of ["Pasta", "Salad", "Bowls"].entries())
    sign(28.257, -3.24 + 4.374 * i, 3.475, 3.781, 0.517, -side, name);

  function action([x, z]: Point, name: string, options: Options) {
    b.actions.push({ building: "CMH", x, y: millarFloor, z, name, ...options });
  }
  const store = outlets.CMH[0];
  action(millar.point(18.15, 1.65), "Order at " + store.name, {
    face: millar.angle,
    store,
  });
  action(millar.point(7.161, -15.624), "Ask at the front desk", {
    message:
      "The Market is across the hall. Follow the main corridor for the study rooms and gym.",
    reach: 1.79,
  });
  action(garden.point(-7.723, 11.731), "Study in the garden lounge", {
    reach: 1.833,
  });
  action(millar.point(3.463, 23.305), "Study in the group room", {
    reach: 1.661,
  });
}
