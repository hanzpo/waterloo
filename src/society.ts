import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { textures as t } from "./build.ts";
import { drape } from "./paving.ts";
import { floorWalls } from "./plan.ts";
import {
  societyFrame as f,
  societyPoint as point,
  coffeeRegister,
  courtPiers,
  starbucks,
  societyWalls,
  cafePortal,
  vergeBeds,
} from "./society-floor.ts";
import { societyFloor, societyGrade } from "./society-grade.ts";
import { shopPanels, pen, word, relief, circle, tile } from "./shop-panel.ts";

function entrance(b: Build) {
  const sign = shopPanels(b, f, { [starbucks]: coffeeRegister }, societyFloor);
  sign(
    cafePortal,
    3.166,
    0.071,
    2.978,
    0.548,
    0,
    400,
    75,
    (g: CanvasRenderingContext2D) => {
      relief(g);
      word(g, "STARBUCKS", 200, 36, 54, 393, "#f5f1eb", "900 @ Arial");
    },
  );
  sign(
    -9.891,
    3.064,
    0.128,
    0.727,
    0.727,
    0,
    160,
    160,
    (g: CanvasRenderingContext2D) => {
      circle(g, 80, 80, 77, "#f1eee2");
      circle(g, 80, 80, 73, "#006345");
      const ink = "#f1eee2";
      pen(g, ink, "M53 58L46 34L65 46L80 28L95 46L114 34L107 58Q82 48 53 58Z");
      for (const k of [-1, 1]) {
        g.save();
        g.translate(80, 80);
        g.scale(k, 1);
        for (const off of [0, 11, 22]) {
          g.save();
          g.translate(0, off);
          pen(g, ink, "M9 9Q19 30 48 14L59 11", 5);
          g.restore();
        }
        pen(g, ink, "M27 -21C37 -14 28 -3 40 1Q51 4 57 -8", 5);
        g.restore();
      }
      word(g, "✶", 80, 75, 39, 59, ink);
    },
    128,
  );
  sign(
    3.742,
    2.982,
    0.037,
    1.158,
    0.189,
    0,
    320,
    52,
    (g: CanvasRenderingContext2D) => {
      word(g, "145  COLUMBIA  W", 160, 26, 32, 305, "#e6e3d5");
    },
    192,
  );
  sign(
    -3.647,
    2.633,
    -10.866,
    5.53,
    0.728,
    0,
    836,
    110,
    (g: CanvasRenderingContext2D) => {
      for (const [i, v] of ["ESPRESSO", "COLD BREW", "TEA"].entries()) {
        const x = 169 * i;
        tileAt(g, x, 0, 162, 110, "#303735");
        word(g, v, x + 81, 18, 15, 146);
        for (const [j, s] of [
          ["Caffè Latte", "Flat White", "Cappuccino", "Caffè Mocha"],
          [
            "Vanilla Sweet Cream",
            "Iced Coffee",
            "Nitro Cold Brew",
            "Iced Espresso",
          ],
          ["Matcha Latte", "Chai Tea Latte", "London Fog", "Earl Grey"],
        ][i].entries())
          word(g, s, x + 81, 41 + j * 16, 12, 132, "#eedfd3", "@ Arial");
      }
      // The last two cards are the pale seasonal drink and bakery prints.
      g.save();
      g.translate(507, 0);
      tile(g, 153, 110, "#f5eedc");
      word(g, "Iced matcha", 76, 18, 15, 135, "#304744", "bold @ Georgia");
      pen(g, "#9da85d", "M91 36L85 95L55 95L48 36Z");
      for (const [x, y] of [
        [52, 48],
        [70, 53],
        [56, 71],
        [73, 79],
      ])
        tileAt(g, x, y, 11, 10, "#c9d993a1");
      pen(g, "#e6e0bd", "M51 40L53 57Q65 52 89 53L90 40Z");
      pen(g, "#e5e6d6", "M77 42L89 25", 5);
      pen(g, "#6d7a63", "M47 39Q69 46 93 39L91 35Q70 30 49 34Z", 2);
      g.translate(169, 0);
      tile(g, 153, 110, "#f5eedc");
      word(g, "Butter croissant", 76, 18, 15, 135, "#402d22", "bold @ Georgia");
      pen(
        g,
        "#8b4821",
        "M35 74Q23 44 60 42Q107 22 127 62L117 85L104 88L91 74L64 78L44 93Z",
      );
      pen(
        g,
        "#d98b39",
        "M30 66L50 44L60 80L45 86Z M51 42L89 34L87 72L64 74Z M97 38Q118 42 124 62L111 79L91 71Z",
      );
      pen(g, "#fed790", "M43 57L48 67M61 50Q70 44 78 47M101 46L111 58", 5);
      g.restore();
    },
  );
  sign(
    -9.391,
    2.231,
    -5.564,
    2.219,
    2.017,
    Math.PI * 0.5,
    240,
    213,
    (g: CanvasRenderingContext2D) => {
      // Botanical print beside the bench, from the coffee-bar photograph.
      tile(g, 240, 213, "#405033");
      pen(g, "#493219", "M-5 171Q101 61 241 22M-5 202Q140 88 244 91", 8);
      for (const [x, y, k] of [
        [54, 107, -0.44],
        [79, 41, 0.69],
        [128, 105, 1.38],
        [169, 57, 1.064],
        [158, 182, -1.247],
        [201, 132, -1.46],
        [69, 175, 0.341],
      ]) {
        g.beginPath();
        g.ellipse(x, y, 38, 15, k, 0, 2 * Math.PI);
        g.fillStyle = y > 112 ? "#949f57" : "#718148";
        g.fill();
      }
      for (const [x, y] of [
        [87, 87],
        [66, 104],
        [126, 59],
        [141, 82],
        [132, 32],
        [187, 71],
        [105, 112],
        [102, 59],
        [153, 109],
        [153, 54],
        [175, 105],
        [88, 133],
        [123, 96],
      ]) {
        const c = g.createRadialGradient(x - 4, y - 6, 0, x, y, 14);
        c.addColorStop(0, "#edaaa1");
        c.addColorStop(0.36, "#b52628");
        c.addColorStop(1, "#641119");
        circle(g, x, y, 14, c);
      }
    },
    256,
  );
  sign(
    -5.377,
    1.912,
    -11.07,
    1.437,
    0.353,
    0,
    300,
    90,
    (g: CanvasRenderingContext2D) => {
      tile(g, 300, 90, "#0e6249");
      word(g, "ORDER HERE", 150, 45, 24, 241);
    },
    256,
  );
}
function tileAt(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c: string,
) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}
export function society(b: Build) {
  societyWalls(b.walls);
  const fence = floorWalls(b.walls.below(6.6), f);
  const patch = (pts: number[][], h = 0.009, m = t.path) =>
    drape(
      b,
      pts.map((q) => point(...(q as [number, number]))),
      h,
      m,
    );
  patch(
    [
      [-13.733, -4.144],
      [11.064, -4.144],
      [11.064, 3.781],
      [9.985, 3.781],
      [9.985, 0.18],
      [-10.302, 0.18],
      [-10.302, 7.35],
      [-13.764, 7.35],
    ],
    0.012,
    t.pavers,
  );
  // The dropped drive and the public walk share the same back edge.
  // Stop at the new curb, clear of Columbia's eastbound bicycle buffer.
  for (const [a, b0] of [
    [-13.889, -12.235],
    [9.411, 17.612],
  ])
    patch([
      [a, -5.962],
      [b0, -5.962],
      [b0, -4.144],
      [a, -4.144],
    ]);
  patch(
    [
      [11.064, -4.144],
      [17.612, -4.144],
      [17.915, 100.88],
      [13.54, 100.88],
      [13.117, 31.084],
      [12.474, 31.081],
      [12.474, 3.641],
      [11.064, 3.64],
    ],
    0.005,
    t.road,
  );
  patch([
    [-13.298, 6.574],
    [-9.239, 6.574],
    [-9.239, 30.601],
    [-11.648, 30.601],
    [-11.648, 100.351],
    [-9.239, 100.351],
    [-9.239, 125.783],
    [-13.28, 125.783],
  ]);
  // Open parking below the bridge. The circulation lane crosses the
  // narrow end of the podium at the north lobby and returns at the south.
  patch(
    [
      [-11.681, 30.52],
      [-5.91, 30.52],
      [-5.91, 31.69],
      [13.121, 31.69],
      [15.242, 38.019],
      [15.395, 101.583],
      [6.031, 101.583],
      [6.031, 100.383],
      [-11.681, 100.383],
    ],
    0.006,
    t.road,
  );
  patch(
    [
      [6.02, 30.537],
      [13.119, 30.537],
      [13.119, 33.246],
      [6.02, 33.246],
    ],
    0.013,
    t.path,
  );
  const paint = t.road.clone();
  paint.color.setRGB(7.12, 7.25, 7.31);
  for (let i = 0; i < courtPiers.length - 1; i++) {
    const z = (courtPiers[i] + courtPiers[i + 1]) / 2;
    patch(
      [
        [-5.172, z - 0.047],
        [5.319, z - 0.047],
        [5.319, z + 0.047],
        [-5.172, z + 0.047],
      ],
      0.018,
      paint,
    );
  }
  patch(
    [
      [-5.936, 98.938],
      [6.083, 98.938],
      [6.083, 100.365],
      [-5.936, 100.365],
    ],
    0.013,
    t.path,
  );
  patch(
    [
      [-5.951, 31.716],
      [6.094, 31.716],
      [6.094, 33.246],
      [-5.951, 33.246],
    ],
    0.013,
    t.path,
  );
  const plan = (
    u: number,
    v: number,
    w: number,
    d: number,
    h: number,
    off: number,
    c: number,
    m: MeshStandardMaterial,
  ) => {
    const [x, z] = f.point(u, v);
    b.box(x, societyGrade(x, z)! + off, z, w, h, d, c, f.angle, 0, 0, m);
  };
  const limestone = t.pebbled.clone();
  limestone.color.setRGB(2.632, 2.66, 2.76);
  limestone.aoMapIntensity = 0.54;
  limestone.normalScale.setScalar(0.143);
  for (const [u, v, w, d] of vergeBeds) {
    plan(u, v, w, d, 0.697, 0.253, 0xf5f1e6, limestone);
    plan(u, v, w + 0.024, d + 0.024, 0.087, 0.632, 0xfff8ef, limestone);
    plan(u, v, w - 0.27, d - 0.263, 0.06, 0.684, 0x837a51, t.grass);
  }
  plan(-0.786, 3.52, 1.676, 0.427, 0.105, 0.469, 0xa76b41, t.wood);
  for (const u of [-1.418, -0.153])
    plan(u, 3.52, 0.071, 0.407, 0.502, 0.212, 0x1e2226, t.zinc);
  // Two planked fences beside the narrow walk and the garage entrance.
  for (const [u, n, s] of [
    [-13.22, 3.372, 128.627],
    [17.673, 24.632, 30.339],
  ]) {
    const count = Math.ceil((s - n) / 2.705),
      pitch = (s - n) / count;
    for (let i = 0; i < count; i++) {
      const d = n + (i + 0.5) * pitch;
      plan(u, -d, 0.101, pitch + 0.006, 1.582, 0.676, 0xd4ac83, t.wood);
      for (const y of [0.358, 1.247])
        plan(u - 0.073, -d, 0.051, pitch, 0.089, y, 0xd5b895, t.wood);
      plan(u, -d, 0.123, pitch + 0.011, 0.089, 1.491, 0xb19579, t.wood);
      plan(u, -(n + i * pitch), 0.146, 0.144, 1.76, 0.703, 0x856b4f, t.wood);
    }
    fence.add([u, -n], [u, -s], 0.077);
  }
  // The three bicycle hoops stand clear of both vestibules.
  for (const u of [8.581, 9.176, 9.771]) {
    let prev!: number[];
    for (let i = 0; i <= 12; i++) {
      const theta = (i * Math.PI) / 12,
        v = 1.833 + 0.428 * Math.cos(theta);
      const [x, z] = f.point(u, v),
        p = [x, societyGrade(x, z)! + 0.84 * Math.sin(theta), z];
      if (prev) b.tube(prev, p, 0.048, 0xb7bbb9);
      prev = p;
    }
  }
  fence.rect(9.176, 1.833, 1.257, 0.923, false);
  entrance(b);
}
