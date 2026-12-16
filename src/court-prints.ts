import type { ShopPanel } from "./shop-panel.ts";
import { pen, word, tile, circle, meal } from "./shop-panel.ts";
import { arcadeLevel as L, upperWalk as H } from "./court-floor.ts";
const side = Math.PI / 2,
  red = "#ab2f21",
  ink = "#241d1d",
  white = "#fbf6df",
  leaf = "#176033",
  gold = "#edb348",
  teal = "#224743",
  script = "italic bold @ Georgia,serif",
  book = "bold @ Georgia,serif";

function bread(g: CanvasRenderingContext2D, x: number, y: number, s: number) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.27);
  g.scale(s, s);
  pen(g, "#ce7026", "M-66 8H66Q68 32 39 30H-46Q-63 28-66 8Z");
  pen(g, "#79361c", "M-67 0Q-58-7-16-3L57-1L65 12L55 17H-55Z");
  pen(g, "#f6dc71", "M-79-2L-54 16L-27-2L-4 16L23-2L46 15L73-4Z");
  pen(
    g,
    "#9cbe49",
    "M-80-14Q-85 10-56 3Q-35 14-23 4Q-10 14 14 0Q24 13 45 3Q60 19 79 5L69-14Z",
  );
  for (const x of [-52, -15, 25, 52]) {
    g.save();
    g.translate(x, -6);
    g.scale(1, 0.374);
    circle(g, 0, 0, 21, red);
    circle(g, 0, -3, 16, "#eb5e2a");
    g.restore();
  }
  pen(g, "#ecac4a", "M-71-10C-70-52 68-51 70-10Q59-2-71-10Z");
  pen(g, "#fff0aa", "M-41-29L-30-14M-9-33L-2-17M20-32L29-17", 4);
  g.restore();
}
function subwayArt(
  panel: (
    a: number,
    b: number,
    z: number,
    d: number,
    e: number,
    side: number,
    g: number,
    h: number,
    v8: (g: CanvasRenderingContext2D) => void,
    v9: number,
  ) => void,
) {
  for (const [i, z] of [94.106, 95.243, 96.363, 97.448, 98.579].entries()) {
    panel(
      499.725,
      L + 1.832,
      z,
      0.715,
      0.986,
      side,
      118,
      165,
      (g: CanvasRenderingContext2D) => {
        if (i === 0) bread(g, 59, 85, 0.548);
        if (i === 1) {
          circle(g, 38, 83, 17, white);
          circle(g, 38, 83, 10, gold);
          circle(g, 82, 83, 17, white);
          circle(g, 82, 83, 10, gold);
        }
        if (i === 2) {
          pen(
            g,
            gold,
            "M51 40Q39 44 40 67V110Q41 130 57 128Q73 128 72 104L72 63Q70 37 51 40Z",
          );
          pen(g, white, "M46 61L64 69M46 78L64 87M46 94L64 103", 4);
        }
        if (i === 3)
          pen(
            g,
            white,
            "M63 99Q35 88 46 57L58 72Q69 47 84 49Q81 83 63 85L83 87Q72 101 63 99M57 81L40 103",
            4,
          );
        if (i === 4) bread(g, 56, 82, 0.317);
      },
      115,
    );
  }
  panel(
    503.774,
    L + 2.344,
    91.549,
    5.993,
    0.759,
    0,
    960,
    122,
    (g: CanvasRenderingContext2D) => {
      for (const [i, label] of [
        "CLASSICS",
        "SUBWAY SERIES",
        "CHICKEN",
        "VEGGIE",
        "WRAPS",
      ].entries()) {
        g.save();
        g.translate(i * 192 + 3, 4);
        tile(g, 186, 114, i % 2 ? leaf : white);
        word(g, label, 94, 18, 18, 162, i % 2 ? "#ffe05f" : leaf);
        bread(g, 91, 62, 0.74);
        word(g, "6 INCH   •   FOOTLONG", 92, 102, 10, 146, i % 2 ? white : ink);
        g.restore();
      }
    },
    896,
  );
  for (const [i, x] of [501.037, 506.971, 507.882].entries())
    panel(
      x,
      L + 1.096,
      99.817,
      0.762,
      1.098,
      0,
      151,
      213,
      (g: CanvasRenderingContext2D) => {
        tile(g, 151, 213, i === 0 ? "#e9f0d4" : i === 1 ? leaf : "#f9cf4e");
        const fg = i === 1 ? white : leaf;
        word(g, ["FRESH", "NEW", "SUBWAY"][i], 77, 24, 28, 134, fg);
        word(g, ["BAKED", "SERIES", "COOKIES"][i], 77, 52, 23, 134, fg);
        if (i < 2) {
          bread(g, 83, 119, 1.143);
          bread(g, 75, 155, 1.32);
        } else
          for (let k of [0, 1]) {
            circle(g, 51 + k * 41, 107 + k * 38, 43, "#ba6420");
            for (let j = 0; j < 16; j++) {
              const r = Math.sqrt(j) * 9;
              circle(
                g,
                52 + k * 41 + r * Math.cos(j * 2.389),
                103 + k * 38 + r * Math.sin(j * 2.389),
                4,
                "#632517",
              );
            }
          }
      },
      154,
    );
}
// Wall prints, service menus and the freezer cards are hand-lettered at
// their own aspect ratios. Group adjacent screens into one texture.
function riceBowl(g: CanvasRenderingContext2D, s: number) {
  g.save();
  g.rotate(-s * 0.042);
  meal(g, 0, 0, 73, s % 2);
  if (s === 1 || s === 3) {
    pen(
      g,
      "#e3aa78",
      "M-26-42Q-4 32 7-21T39 8M-28-25Q-25-8-51-17T0 32M-16-12Q27 38 37-10M-31 8Q43 34 29 10",
      3.2,
    );
  }
  g.restore();
}
function feature(
  g: CanvasRenderingContext2D,
  i: number,
  label: string,
  bg: string,
  fg: string,
) {
  tile(g, 213, 148, bg);
  word(g, label, 106, 21, 18, 189, fg, book);
  g.save();
  g.translate(105, 87);
  riceBowl(g, i);
  g.restore();
}
function takeawayMenus(
  panel: (
    x: number,
    b: number,
    c: number,
    d: number,
    e: number,
    f: number,
    g: number,
    h: number,
    v8: (g: CanvasRenderingContext2D) => void,
    v9: number,
  ) => void,
) {
  for (const [i, x] of [496.825, 497.839, 498.856].entries())
    panel(
      x,
      L + 2.27,
      88.796,
      0.856,
      0.571,
      0,
      213,
      148,
      (g: CanvasRenderingContext2D) =>
        feature(
          g,
          i + 1,
          ["Hakka noodles", "Chilli chicken", "Fried rice"][i],
          "#251c23",
          gold,
        ),
      182,
    );
  for (const [i, x] of [491.313, 493.615, 497.143].entries())
    panel(
      x,
      L + 1.321,
      99.699,
      0.599,
      0.711,
      0,
      130,
      147,
      (g: CanvasRenderingContext2D) => {
        tile(g, 130, 147, white);
        word(g, "SHINWA", 65, 18, 23, 111, rouge(i));
        if (i !== 1) {
          meal(g, 65, 72, 61, i === 0 ? 1 : 0);
          word(g, i === 0 ? "LUNCH" : "TAKE OUT", 66, 126, 14, 105, red);
        } else
          for (const [j, t] of [
            "Dine in",
            "Takeout",
            "Lunch",
            "Dinner",
          ].entries())
            word(g, t, 65, 45 + 21 * j, 14, 95, ink);
      },
      158,
    );
  panel(
    521.285,
    L + 2.492,
    88.131,
    4.453,
    0.685,
    0,
    900,
    140,
    (g: CanvasRenderingContext2D) => {
      tile(g, 900, 140, "#321715");
      for (const [i, t] of [
        "麻辣香锅",
        "重庆小面",
        "酸辣粉",
        "水煮牛肉",
        "麻辣烫",
      ].entries()) {
        g.save();
        g.translate(4 + i * 179, 4);
        g.scale(0.819, 0.875);
        feature(g, i, t, i % 2 ? "#c2392e" : "#8d251e", white);
        g.restore();
      }
    },
    720,
  );
  for (const [i, x] of [
    518.135, 518.729, 524.014, 524.691, 525.346, 526.024,
  ].entries())
    panel(
      x,
      L + 1.442,
      88.152,
      0.382,
      1.33,
      0,
      64,
      217,
      (g: CanvasRenderingContext2D) => {
        for (let j = 0; j < 4; j++)
          word(
            g,
            [
              "麻辣鲜香",
              "重庆我家",
              "麻辣牛肉",
              "江湖川菜",
              "家常小炒",
              "重庆小面",
            ][i][j],
            32,
            32 + j * 51,
            36,
            48,
            red,
            book,
          );
      },
      90,
    );
  for (const x of [517.99, 526.584])
    for (const [i, z] of [90.682, 93.307, 95.671, 97.874].entries()) {
      panel(
        x,
        L + 1.879,
        z,
        0.662,
        0.862,
        x < 520 ? side : -side,
        167,
        208,
        (g: CanvasRenderingContext2D) => {
          tile(g, 167, 208, "#e2c38b");
          word(
            g,
            ["重庆", "香锅", "江北", "川菜"][i],
            86,
            32,
            38,
            133,
            ink,
            book,
          );
          pen(g, red, "M13 59H154M13 179H154", 2);
          g.save();
          g.translate(84, 118);
          riceBowl(g, i);
          g.restore();
        },
        122,
      );
    }
  for (const [i, z] of [92.208, 94.366, 96.644, 98.642].entries())
    panel(
      527.119,
      L + 1.729,
      z,
      0.437,
      0.643,
      side,
      148,
      206,
      (g: CanvasRenderingContext2D) => {
        word(
          g,
          ["雞排", "牛肉麵", "炒飯", "滷肉飯"][i],
          72,
          28,
          28,
          114,
          red,
          book,
        );
        meal(g, 75, 107, 72, i % 2);
        word(g, "Taiwan", 74, 177, 21, 125, ink, script);
      },
      125,
    );
  for (const [i, z] of [92.278, 93.18, 94.067, 95.176].entries())
    panel(
      531.072,
      L + 1.962,
      z,
      0.598,
      0.481,
      -side,
      213,
      148,
      (g: CanvasRenderingContext2D) =>
        feature(
          g,
          i,
          ["Noodles", "Dumplings", "Chicken", "Tofu"][i],
          white,
          red,
        ),
      122,
    );
  for (const [i, z] of [88.245, 89.326, 90.407].entries())
    panel(
      517.344,
      L + 1.723,
      z,
      0.544,
      0.767,
      -side,
      141,
      194,
      (g: CanvasRenderingContext2D) => {
        tile(g, 141, 194, white);
        word(g, ["비빔밥", "볶음밥", "불고기"][i], 71, 25, 20, 116, ink, book);
        meal(g, 72, 97, 67, i % 2);
        word(g, "Nuri Village", 73, 164, 17, 112, rouge(i), script);
      },
      132,
    );
}
function rouge(i: number) {
  return i % 2 ? red : "#853124";
}
function clinic(
  panel: (
    x: number,
    b: number,
    c: number,
    d: number,
    e: number,
    f: number,
    g: number,
    h: number,
    v8: (g: CanvasRenderingContext2D) => void,
    v9: number,
  ) => void,
) {
  for (const [i, x] of [532.798, 533.594, 534.321].entries())
    panel(
      x,
      L + 0.871,
      95.205,
      0.285,
      0.377,
      0,
      132,
      176,
      (g: CanvasRenderingContext2D) => {
        tile(g, 132, 176, "#f5f2ed");
        word(
          g,
          ["Appointments", "Akkila Dental", "Office hours"][i],
          66,
          28,
          17,
          113,
          "#334752",
        );
        if (i === 1) {
          circle(g, 66, 92, 37, "#487b8f");
          pen(
            g,
            white,
            "M66 76C47 50 36 77 53 108Q57 119 63 106L67 93L73 109Q81 123 88 92C94 71 81 64 66 76Z",
          );
        } else
          for (let j = 0; j < 9; j++)
            pen(
              g,
              "#6c8287",
              "M13 " + (54 + j * 10) + "h" + (98 - ((j * 27) % 37)),
              3,
            );
      },
      94,
    );
}
export function panelsInside(panel: ShopPanel) {
  subwayArt(panel);
  takeawayMenus(panel);
  clinic(panel);
  diningRooms(panel);
}
function souper(g: CanvasRenderingContext2D, i: number) {
  const c = i === 0 ? "#951828" : i === 1 ? teal : "#ecd2a3";
  tile(g, 241, 220, c);
  if (i === 0) {
    word(g, "ROSE", 118, 61, 81, 226, "#ffefdd", book);
    meal(g, 111, 137, 98, 1);
    pen(g, gold, "M24 70Q4 14 88 68T194 61Q213 6 194 38", 6);
  } else if (i === 1) {
    word(g, "Select Your Broth", 117, 38, 23, 209, white, book);
    for (let k = 0; k < 4; k++)
      meal(g, 60 + (k % 2) * 119, 88 + 75 * (k >> 1), 54, 1);
  } else {
    word(g, "TEA", 120, 72, 79, 217, teal, book);
    for (let j = 0; j < 4; j++) {
      g.save();
      g.translate(44 + 49 * j, 154);
      pen(
        g,
        ["#f38153", teal, "#ea9680", "#faaf27"][j],
        "M-18-44H18L13 41H-13Z",
      );
      for (let k = 0; k < 5; k++)
        circle(g, k * 4 - 8, 31 - 4 * (k % 2), 2, ink);
      pen(g, white, "M-16-40H15M0-63L-1-33", 6);
      g.restore();
    }
  }
}
function landscape(g: CanvasRenderingContext2D, i: number) {
  const sky = g.createLinearGradient(0, 0, 0, 132);
  sky.addColorStop(0, i % 2 ? "#476782" : "#5784a8");
  sky.addColorStop(0.72, i % 2 ? "#efbd72" : "#ffe2bc");
  sky.addColorStop(1, "#9d9781");
  tile(g, 214, 116, sky);
  circle(g, 89, 45, 21, "#ffebbd");
  pen(g, "#506956", "M0 73L29 33L54 58L71 40L141 68L196 36L217 57V132H0Z");
  pen(g, "#386d75", "M0 85H214V127H0Z");
  pen(g, "#c9cd9a", "M11 101L84 99L139 101L70 102Z M67 93H174L108 97Z");
  if (i === 0) {
    pen(
      g,
      "#e4dfcc",
      "M44 85V47H53V85H62V55H86C78 34 106 30 107 17C110 32 137 39 128 55H153V84H162V43H171V85Z",
    );
    pen(
      g,
      "#833b2b",
      "M41 47Q48 24 56 47ZM159 43Q167 22 174 43ZM93 84V65Q106 43 121 65V84Z",
    );
    pen(g, "#524635", "M23 84H197", 3);
  } else {
    pen(
      g,
      "#b96d2c",
      "M39 47Q33 22 48 37Q68 35 74 49Q96 74 123 53Q163 29 176 59L173 99H163L157 74L95 76L76 98H67L75 58L57 49L44 57Z",
    );
    pen(
      g,
      "#462f28",
      "M49 50L59 46M87 58L99 69M110 56L121 71M135 49L144 63M167 52L178 69M116 62L119 70",
      5,
    );
  }
}
function diningRooms(
  panel: (
    a: number,
    b: number,
    z: number,
    d: number,
    e: number,
    side: number,
    g: number,
    h: number,
    v8: (g: CanvasRenderingContext2D) => void,
    v9: number,
  ) => void,
) {
  for (const [i, z] of [91.16, 92.658, 94.15].entries())
    panel(
      567.617,
      H + 2.393,
      z,
      1.395,
      0.625,
      side,
      274,
      123,
      (g: CanvasRenderingContext2D) => {
        tile(g, 274, 123, white);
        word(
          g,
          ["Pick your bowl", "Choose a broth", "Make it spicy"][i],
          94,
          41,
          21,
          151,
          teal,
          book,
        );
        word(
          g,
          ["自选食材", "选择汤底", "青蔬麻辣烫"][i],
          91,
          76,
          22,
          137,
          red,
          book,
        );
        meal(g, 212, 62, 68, i % 2);
      },
      277,
    );
  for (const [i, z] of [99.284, 100.538, 101.789].entries())
    panel(
      564.457,
      H + 2.528,
      z,
      1.184,
      0.751,
      side,
      221,
      141,
      (g: CanvasRenderingContext2D) => {
        tile(g, 221, 141, i === 1 ? red : teal);
        word(
          g,
          ["Curry Laksa", "Tom Yum", "Shabu Shabu"][i],
          111,
          19,
          20,
          187,
          white,
          book,
        );
        meal(g, 113, 83, 85, 1);
      },
      214,
    );
  for (const [i, z] of [103.256, 105.143, 106.879].entries())
    panel(
      564.693,
      H + 1.486,
      z,
      1.165,
      1.073,
      side,
      241,
      220,
      (g: CanvasRenderingContext2D) => souper(g, i),
      219,
    );
  for (const [i, z] of [80.767, 89.776].entries())
    for (const [j, x] of [567.361, 570.598, 573.797].entries()) {
      panel(
        x,
        H + 2.039,
        z,
        1.438,
        0.801,
        i === 0 ? 0 : Math.PI,
        214,
        119,
        (g: CanvasRenderingContext2D) => landscape(g, (i + j) % 2),
        245,
      );
    }
  for (const [i, z] of [87.003, 87.662, 88.321, 88.98].entries())
    panel(
      565.767,
      H + 1.989,
      z,
      0.399,
      0.589,
      side,
      120,
      180,
      (g: CanvasRenderingContext2D) => {
        tile(g, 120, 180, white);
        word(g, "Kismet", 60, 23, 23, 103, ink, script);
        meal(g, 60, 84, 58, i % 2);
        word(
          g,
          ["Butter Chicken", "Aloo Gobi", "Naan", "Curry"][i],
          60,
          148,
          14,
          101,
          red,
          book,
        );
      },
      131,
    );
  panel(
    565.409,
    H + 2.268,
    84.262,
    2.638,
    0.637,
    side,
    680,
    165,
    (g: CanvasRenderingContext2D) => {
      const list = [
        ["Starters", "Samosa", "Pakora", "Chaat", "Soup"],
        ["Tandoor", "Chicken tikka", "Paneer", "Kebab", "Tandoori"],
        ["Chicken", "Butter chicken", "Korma", "Tikka masala", "Vindaloo"],
        ["Vegetables", "Chana masala", "Aloo gobi", "Dal", "Palak paneer"],
        ["Rice & breads", "Basmati rice", "Naan", "Biryani", "Paratha"],
      ];
      for (let i = 0; i < list.length; i++) {
        for (let j = 0; j < 5; j++)
          word(
            g,
            list[i][j],
            68 + 136 * i,
            17 + j * 31,
            j === 0 ? 17 : 15,
            120,
            j === 0 ? red : ink,
            book,
          );
        pen(g, white, "M" + i * 136 + " 0v165", 4);
      }
    },
    469,
  );
}
