import type { ShopPanel } from "./shop-panel.ts";
import { pen, word, circle, tile } from "./shop-panel.ts";
import { arcadeLevel as L, upperWalk as H } from "./court-floor.ts";
const side = Math.PI / 2;
const gold = "#f6c539",
  cream = "#fef3d9",
  red = "#bd2616",
  iron = "#2f1d17",
  sage = "#2e6147",
  serif = "bold @ Georgia, serif",
  thick = "900 @ Arial",
  script = "italic bold @ Georgia,serif";
function pizzaMenu(g: CanvasRenderingContext2D) {
  tile(g, 827, 217, "#dfad32");
  pen(
    g,
    "#c8522e",
    "M10 47Q10 18 34 17H214Q237 17 237 36V171Q237 195 217 195H34Q10 195 10 171Z",
  );
  pen(g, cream, "M256 103H571V161Q571 193 542 193H285Q256 193 256 161Z");
  pen(g, "#215640", "M256 109V62Q256 16 294 16H531Q571 16 571 62V109Z");
  pen(g, "#135544", "M696 15H819V199H696Z");
  word(g, "PIZZA", 124, 39, 24, 186, cream, serif);
  word(g, "Pizza Menu", 416, 39, 24, 253, cream, script);
  word(g, "MEDIUM     LARGE     X-LARGE", 416, 69, 14, 267, cream);
  word(g, "12″             14″            16″", 416, 94, 14, 267, cream);
  for (const [j, t] of [
    "CHEESE",
    "PEPPERONI",
    "HAWAIIAN",
    "VEGETARIAN",
    "CAMPUS SPECIAL",
  ].entries())
    word(g, t, 125, 69 + j * 25, 16, 194, "#49211a", serif);
  for (const [j, t] of [
    "MUSHROOMS    •    PEPPERS    •    OLIVES",
    "HAM    •    TOMATO    •    EXTRA CHEESE",
    "PINEAPPLE    •    ONIONS    •    BACON",
  ].entries())
    word(g, t, 413, 128 + j * 22, 13, 284, iron);
  circle(g, 615, 119, 26, red);
  circle(g, 609, 112, 6, "#fd805a");
  pen(g, sage, "M612 78L622 101L603 94L617 107L636 101L620 98Z");
  pen(g, cream, "M643 63L654 18Q688 28 689 44L665 72Z");
  pen(
    g,
    iron,
    "M643 63L654 18Q688 28 689 44L665 72Z M645 54L661 61L687 38",
    2.4,
  );
  word(g, "Campus Pizza", 632, 174, 18, 116, "#9d1824", script);
  word(g, "Cold Drinks", 758, 67, 19, 102, gold, script);
  word(g, "Hot Sauce", 758, 95, 21, 102, gold, serif);
  word(g, "Pizza Dip", 758, 142, 24, 102, cream, thick);
}
function snack(g: CanvasRenderingContext2D, i: number) {
  g.save();
  g.rotate(-0.659);
  pen(g, "#c58333", "M-55 -3H-1V3H-55Z");
  pen(g, "#8c411d", "M-22-14H28C49-14 49 14 28 14H-22C-40 14-40-14-22-14");
  pen(
    g,
    [gold, "#e49330", "#be6020", "#e1b370"][i % 4],
    "M-22-14H28C44-14 44 10 28 10H-22C-38 10-38-14-22-14",
  );
  for (let j = 0; j < 50; j++)
    circle(
      g,
      ((j * 51) % 60) - 25,
      Math.sin(2.3 * j) * 9.3,
      1 + (j % 3),
      ["#a65a23", "#f4c75b", "#f5df9f"][j % 3],
    );
  pen(
    g,
    [red, cream, "#5c241a", cream][i % 4],
    "M-26-6L-19 6L-12-7L-4 7L2-7L10 7L18-7L26 6L31-5",
    3,
  );
  g.restore();
}
function riceMenu(g: CanvasRenderingContext2D) {
  tile(g, 932, 154, "#f1ede4");
  for (const [i, name] of [
    "Original",
    "Rice cake",
    "Mozzarella",
    "Gamsung",
    "Ramen",
    "Cheddar",
    "Squid ink",
    "Chicken",
    "Double",
    "Sweet potato",
  ].entries()) {
    g.save();
    g.translate(50 + i * 92, 72);
    snack(g, i);
    g.restore();
    word(g, name, 50 + i * 92, 122, 13, 81, iron, serif);
    word(
      g,
      i === 0 || i === 3 || i === 7
        ? "★ " + ["Chicken", "", "", "Potato", "", "", "", "Cheese"][i]
        : "•",
      50 + i * 92,
      18,
      14,
      90,
      "#862513",
    );
    word(g, "CHUNGCHUN", 49 + i * 92, 141, 8, 78, red);
  }
}
function festival(g: CanvasRenderingContext2D) {
  // Original paper-cut procession for the painted wall above the upper booths.
  const paper = g.createLinearGradient(0, 0, 0, 236);
  paper.addColorStop(0, "#e2bf96");
  paper.addColorStop(1, "#bc875c");
  tile(g, 1400, 236, paper);
  for (let j = 0; j < 135; j++) {
    const x = (j * 241) % 1400;
    pen(g, j % 2 ? "#ffd9a316" : "#5e362e13", "M" + x + " 0l-1 225", 1.4);
  }
  pen(
    g,
    "#633529",
    "M-30 13Q135 42 127 6M77 16Q229 28 329 88M1398 55Q1296 100 1163 55M1280 80Q1183 89 1098 116",
    6,
  );
  for (const [x, y] of [
    [106, 28],
    [191, 45],
    [276, 64],
    [1164, 57],
    [1229, 76],
    [1353, 70],
  ]) {
    pen(g, "#5e2519", "M" + x + " " + y + "v65", 2.8);
    circle(g, x, y + 37, 26, "#a42616");
    circle(g, x - 4, y + 35, 21, "#cf4932");
    word(g, "福", x - 4, y + 37, 22, 36, gold, serif);
  }
  for (let j = 0; j < 52; j++) {
    const x = (j * 71) % 1400,
      y = 140 + Math.cos(j * 0.6) * 24;
    pen(g, "#6d7d43", "M" + x + " 238q-5 -54 34 -94q-39 58 -31 94Z");
    circle(
      g,
      x,
      y,
      6 + (j % 13),
      ["#753829", "#9f3320", "#d66331", "#316953"][j % 4],
    );
    circle(g, x, y, 5, "#e8b34d");
  }
  for (const [x, y, s, c] of [
    [242, 142, 0.79, "#8a2518"],
    [304, 147, 0.6, "#457753"],
    [998, 153, 0.67, "#34614d"],
    [918, 105, 1.06, "#b62e1c"],
    [1084, 162, 0.584, "#b63020"],
  ] satisfies [number, number, number, string][]) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    pen(
      g,
      c,
      "M-28 15Q-87 33-69 77L-45 66L-51 117L57 117L43 58L85 43L68 14L43 30Z",
    );
    pen(g, gold, "M-42 48L0 67L38 36M-39 96Q6 110 41 94", 5);
    circle(g, 1, -17, 53, iron);
    circle(g, -41, -51, 22, iron);
    circle(g, 39, -54, 23, iron);
    circle(g, 1, -9, 46, "#f0c592");
    pen(
      g,
      iron,
      "M-44-28Q-11-92 45-33Q5-20 1-45Q-7-24-44-19Z M-16 4Q0 27 16 4Q0 14-16 4Z",
    );
    circle(g, -18, -11, 4, iron);
    circle(g, 17, -11, 4, iron);
    circle(g, 26, -2, 6, "#cf6242");
    circle(g, -28, 0, 6, "#cf6242");
    g.restore();
  }
  word(g, "香 滿 樓", 626, 72, 75, 357, "#602822", "italic @ Georgia,serif");
  word(
    g,
    "重 慶     •     川 味     •     火 鍋",
    620,
    129,
    23,
    329,
    "#913321",
    serif,
  );
}
export function takeawayArt(panel: ShopPanel) {
  panel(488.147, L + 2.495, 96.026, 4.163, 1.023, 0, 827, 217, pizzaMenu, 864);
  panel(
    488.037,
    L + 0.719,
    96.168,
    2.327,
    0.262,
    0,
    522,
    62,
    (g: CanvasRenderingContext2D) => {
      tile(g, 522, 62, gold);
      word(g, "CAMPUS  PIZZA   747-9888", 261, 32, 36, 494, red, thick);
    },
  );
  panel(
    487.195,
    L + 2.066,
    97.693,
    3.1,
    0.259,
    side,
    464,
    46,
    (g: CanvasRenderingContext2D) => {
      tile(g, 464, 46, red);
      word(
        g,
        "I C E    C O L D    D R I N K S",
        232,
        24,
        24,
        414,
        cream,
        script,
      );
    },
    384,
  );
  panel(483.614, L + 2.553, 94.54, 3.778, 0.644, 0, 932, 154, riceMenu, 896);
  for (const [i, z] of [95.578, 97.023, 98.36].entries())
    panel(
      485.62,
      L + 1.91,
      z,
      0.804,
      0.928,
      -side,
      231,
      265,
      (g: CanvasRenderingContext2D) => {
        const bg = [gold, "#de4c23", "#f6dbaf"][i];
        tile(g, 231, 265, bg);
        word(
          g,
          ["POTATO", "ORIGINAL", "MOZZARELLA"][i],
          116,
          32,
          27,
          207,
          iron,
          thick,
        );
        g.save();
        g.translate(123, 135);
        g.scale(2.777, 2.97);
        snack(g, i + 1);
        g.restore();
        word(g, "CHUNGCHUN", 116, 226, 18, 176, iron);
        word(g, "쌀핫도그", 116, 246, 13, 106, cream);
      },
      225,
    );
  panel(
    485.623,
    L + 1.702,
    99.82,
    0.944,
    0.371,
    0,
    175,
    64,
    (g: CanvasRenderingContext2D) => {
      tile(g, 175, 64, "#271724be");
      g.shadowBlur = 8;
      g.shadowColor = red;
      word(g, "OPEN", 87, 36, 40, 134, "#ff654b", script);
    },
    160,
  );
  // The mural is visible around the corner from the lower room.
  panel(
    555.357,
    H + 1.965,
    99.244,
    13.496,
    2.398,
    -side,
    1400,
    236,
    festival,
    1024,
  );
  panel(
    544.929,
    L + 1.218,
    100.419,
    1.072,
    0.219,
    0,
    340,
    61,
    (g: CanvasRenderingContext2D) => {
      g.shadowColor = "#4d210d";
      g.shadowBlur = 4;
      g.shadowOffsetY = 3;
      word(g, "WELCOME", 170, 32, 52, 323, cream, serif);
    },
    256,
  );
}
