import type { repeatPanel } from "./repeat-panel.ts";
import type { Build } from "./build.ts";
import { universityArcade } from "./university-arcade.ts";
import { word, tile, circle, relief, shopPanels, meal } from "./shop-panel.ts";
import {
  courtGrid,
  campusCourtWalls,
  till,
  pizzaLevel as P,
  marketLevel as M,
  counterWidths,
} from "./campus-court-floor.ts";
import { campusCourtPaving } from "./campus-court-lot.ts";
import { byId } from "./places.ts";

const S = 0,
  N = Math.PI,
  E = N / 2,
  W = -E;
const paper = "#f0eadc",
  coal = "#201e1d",
  red = "#bb2c24",
  blue = "#23619b",
  green = "#328450";
const lettering: Record<string, string[]> = {
  ac8: ["A C C O M M O D 8 U   <", "#653368", "#efd2e5"],
  brown: ["Brown Donkatsu", coal, paper],
  bingsu: ["The Bingsu Cafe", paper, "#5a3b30", "@ Georgia"],
  campusmart: ["CAMPUS CONVENIENCE   校園便利店", "#224389", paper],
  kabob: ["Kabob Shack", "#19191f", "#55ac60"],
  yehouse: [
    "Ye   House    ◉    Wonton  Dumpling    •    Fruit Tea",
    paper,
    coal,
    "@ Trebuchet MS",
  ],
  ye: ["小叶家  ◉     馄饨   饺子   水果茶", paper, coal],
  gols: [
    "蘭 州     ◉     Gol’s  lánzhōu  noodle",
    red,
    paper,
    "@ Trebuchet MS",
  ],
  mizu: ["御品黄焖鸡米饭", "#e09447", "#411d15"],
  mizuB: ["御品 • 美食", "#211d1e", paper],
  ipho: ["iPhở   ·   VIETNAMESE CUISINE", paper, coal, "italic bold @ Georgia"],
  asakusa: [
    "浅 草                  Asakusa",
    paper,
    coal,
    "italic bold @ Georgia",
  ],
  live150: ["LIVE SWITCHBOARD INC.     WORLDWIDE SHIPPING & CAFE", paper, coal],
  onnuri: ["◉  ONNURI        Korean Fusion / LLBO", "#dfc856", "#181715"],
  momoya: ["MOMOYA", coal, "#eeaba8"],
  central: [
    "WATERLOO CENTRAL SUPERMARKET & FOOD COURT",
    blue,
    paper,
    "italic bold @ Arial",
  ],
  centralZH: ["大百汇超級市場 • 美食坊", blue, paper],
};
// Elevations follow the eave returns, including the U around Burger King
// and the two diagonally sited clock faces on different street setbacks.
const fascia: [string, number, number, number, number][] = [
  ["nova", S, 157.853, 631.04, 643.02],
  ["ac8", S, 157.853, 643.18, 648.53],
  ["brown", S, 157.853, 648.72, 659.05],
  ["bingsu", S, 157.853, 659.2, 664.71],
  ["campusmart", S, 157.853, 664.88, 669.97],
  ["bk150", S, 157.853, 670.12, 688.57],
  ["bk150", E, 688.683, 135.91, 157.73],
  ["bkBack", N, 135.796, 670.04, 688.51],
  ["campusmart", N, 135.796, 665.79, 669.89],
  ["live150", E, 665.796, 125.98, 135.74],
  ["ipho", E, 665.796, 119.13, 125.76],
  ["gols", E, 665.796, 112.04, 118.98],
  ["asakusa", E, 665.796, 99.89, 111.78],
  ["mizuB", W, 641.076, 99.81, 106.91],
  ["mizu", W, 641.076, 107.12, 111.8],
  ["gols", W, 641.076, 112.06, 125.75],
  ["kabob", W, 641.076, 125.99, 130.1],
  ["kabob", N, 130.144, 637.41, 641.04],
  ["live150", N, 130.144, 634.31, 637.33],
  ["ye", N, 130.144, 628.44, 634.22],
  ["yehouse", W, 628.294, 130.29, 138.39],
  ["ye", W, 628.294, 138.57, 142.68],
  ["nova", W, 628.294, 142.78, 155.09],
  ["mels", W, 699.815, 98.51, 121.58],
  ["mels", S, 121.779, 699.98, 710.12],
  ["onnuri", S, 121.779, 710.35, 721.36],
  ["momoya", S, 121.779, 721.55, 726.95],
  ["centralZH", S, 121.779, 727.17, 729.85],
  ["centralZH", W, 729.83, 121.77, 130.72],
  ["central", W, 729.83, 130.93, 141.29],
  ["central", S, 144.216, 732.89, 742.76],
];
function shopFace(g: CanvasRenderingContext2D, id: string, dw: number) {
  const text = (
    s: string,
    x: number,
    y: number,
    h: number,
    w: number,
    c = paper,
    f = "bold @ Arial",
  ) => word(g, s, x * dw, y, h, w * dw, c, f);
  if (id === "bk150" || id === "bkBack") {
    tile(g, dw, 70, "#b8221e");
    g.fillStyle = "#731614";
    for (let u = 0; u < dw; u += 6) g.fillRect(u, 0, 1.3, 70);
    if (id === "bkBack") return;
    relief(g);
    text("BURGER KING", 0.48, 36, 62, 0.47, "#fff5e8", "900 @ Arial");
  } else if (id === "nova") {
    tile(g, dw, 70, green);
    for (const x of [0.135, 0.637]) {
      g.save();
      g.scale(1, 0.98);
      g.font = "bold 52px Georgia";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineWidth = 3;
      g.strokeStyle = "#fff3be";
      g.strokeText("PIZZA NOVA", dw * x, 37, 0.237 * dw);
      g.fillStyle = red;
      g.fillText("PIZZA NOVA", dw * x, 37, 0.237 * dw);
      g.restore();
    }
    text("SINCE 1963", 0.384, 35, 36, 0.155);
    text("310-33-00", 0.883, 35, 40, 0.182);
  } else if (id === "mels") {
    tile(g, dw, 70, "#d2cebf");
    g.fillStyle = "#ab3134";
    for (const h of [17, 34, 51])
      for (const u of [0, 0.819]) g.fillRect(u * dw, h, 0.181 * dw, 4.8);
    relief(g);
    text("Mel’s", 0.318, 34, 65, 0.229, "#d63e36", "italic bold @ Georgia");
    text("D I N E R", 0.615, 35, 60, 0.328, "#292329", "bold @ Georgia");
  } else {
    const [label, c, ink, f] = lettering[id];
    tile(g, dw, 70, c);
    if (id === "brown") {
      g.fillStyle = paper;
      g.fillRect(24, 9, 55, 52);
      text("炸豬", 0.049, 36, 19, 0.04, red);
      text("Brown Donkatsu", 0.388, 36, 54, 0.57, paper);
      text("ORIGINAL KOREAN DONKATSU HOUSE", 0.834, 40, 16, 0.28);
    } else if (id === "live150") {
      text(label, 0.5, 19, 31, 0.961, ink);
      text("DHL", 0.22, 50, 30, 0.23, "#d93022", "italic bold @ Arial");
      text("FedEx", 0.51, 50, 32, 0.23, "#58377e");
      text("Purolator", 0.78, 50, 28, 0.27, "#315083", "italic bold @ Arial");
    } else
      text(
        label,
        0.5,
        36,
        id === "bingsu" ? 40 : id === "gols" ? 47 : 53,
        0.914,
        ink,
        f,
      );
  }
}
function tower(
  sign: (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    a: number,
    dw: number,
    dh: number,
    draw: (g: CanvasRenderingContext2D) => void,
    res?: number,
  ) => ReturnType<typeof repeatPanel>,
  x: number,
  z: number,
  y: number,
  logo: boolean,
) {
  const r = -Math.PI / 4,
    offset = 1.52;
  sign(
    x - offset,
    y + 4.61,
    z + offset,
    1.66,
    1.746,
    r,
    256,
    265,
    (g: CanvasRenderingContext2D) => {
      tile(g, 256, 265, logo ? green : blue);
      if (logo) {
        g.strokeStyle = "#c5e7aa";
        g.lineWidth = 2;
        for (const h of [54, 194]) {
          g.beginPath();
          g.moveTo(24, h + 10);
          g.quadraticCurveTo(66, h - 26, 144, h);
          g.lineTo(209, h - 11);
          g.stroke();
        }
        word(g, "PIZZA NOVA", 128, 132, 45, 219, paper, "bold @ Georgia");
      } else {
        circle(g, 128, 69, 45, "#b83539");
        word(g, "大百汇", 128, 72, 27, 84);
        word(g, "Central", 128, 159, 41, 192, paper, "italic @ Georgia");
        word(g, "Supermarket", 128, 209, 33, 224, paper, "@ Georgia");
      }
    },
    192,
  );
  if (logo)
    sign(
      x - 1.405,
      y + 3.002,
      z + 1.405,
      0.84,
      0.402,
      r,
      150,
      72,
      (g: CanvasRenderingContext2D) => word(g, "150", 75, 35, 71, 149, coal),
      128,
    );
}
export function campusCourt(b: Build) {
  campusCourtWalls(b.walls);
  campusCourtPaving(b);
  universityArcade(b);
  const registers = Object.fromEntries(
    Object.entries(till).map(([id, [x, z, a]]) => [
      id,
      [x, z, a, x > 696 ? M : P],
    ]),
  );
  const sign = shopPanels(b, courtGrid, registers, 0);
  for (const [id, a, c, l, r] of fascia) {
    const u = (l + r) / 2,
      [x, z] = Math.abs(a) === E ? [c, u] : [u, c],
      w = r - l,
      dw = w * 100;
    sign(
      x,
      (x > 696 ? M : P) + 2.991,
      z,
      w,
      0.643,
      a,
      dw,
      70,
      (g: CanvasRenderingContext2D) => shopFace(g, id, dw),
      w > 12 ? 768 : w < 5 ? 320 : 512,
    );
  }
  tower(sign, 630.99, 155.14, P, true);
  tower(sign, 732.67, 141.48, M, false);
  sign(
    715.81,
    M + 5.367,
    121.768,
    4.53,
    2.73,
    S,
    453,
    273,
    (g: CanvasRenderingContext2D) => {
      circle(g, 226, 68, 44, "#565272");
      word(g, "♨", 226, 66, 52, 63, "#e6ce83");
      word(g, "ONNURI", 226, 165, 89, 427, coal, "900 @ Arial");
      word(g, "━━━━ & PUB", 226, 234, 50, 418, coal);
    },
    320,
  );
  // Lit boards are visible through the entrance, above the back counter.
  for (const [id, [x, z, a]] of Object.entries(till)) {
    const w = counterWidths[id] - 0.16,
      height = x > 696 ? M : P;
    const store = byId[id].store!;
    sign(
      x - (id === "campusmart" ? 1.101 : 2.491) * Math.sin(a),
      height + 2.006,
      z - 2.491 * Math.cos(a),
      w,
      0.621,
      a,
      580,
      102,
      (g: CanvasRenderingContext2D) => {
        tile(g, 580, 102, store.paint);
        const list = store.menu;
        if (!list.length) {
          word(g, store.name, 290, 51, 66, 500, store.ink);
          return;
        }
        const step = 580 / list.length;
        for (const [i, item] of list.entries()) {
          const u = (i + 0.5) * step;
          word(g, item.title, u, 24, 24, step - 20, store.ink);
          if (store.kind === "kitchen")
            meal(g, u - 26, 66, 33, id === "gols" || id === "ipho" ? 1 : 0);
          word(
            g,
            "$" + item.cost,
            u + (store.kind === "kitchen" ? 33 : 0),
            68,
            27,
            65,
            store.ink,
          );
        }
      },
      384,
    );
  }
  // Noodle-window posters leave reciprocal sightlines at both doors.
  for (const [z, id, course] of [
    [102.93, "mizu", 0],
    [109.67, "mizu", 0],
    [113.37, "gols", 1],
    [123.83, "gols", 1],
  ] satisfies [number, string, number][]) {
    sign(
      642.762,
      P + 1.462,
      z,
      1.214,
      1.75,
      W,
      170,
      240,
      (g: CanvasRenderingContext2D) => {
        tile(g, 170, 240, coal);
        meal(g, 85, 141, 81, course);
        word(g, id === "gols" ? "蘭 州" : "御品黄焖鸡", 85, 45, 26, 142);
      },
      144,
    );
  }
}
