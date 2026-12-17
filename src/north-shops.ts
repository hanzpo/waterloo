import type { repeatPanel } from "./repeat-panel.ts";
// University Plaza signs and counter graphics, drawn in local elevation metres.
import type { Build } from "./build.ts";
import {
  north,
  registers,
  northWalls,
  redTables,
  grillTables,
  stripeTables,
  boothTables,
  terrace,
  cafeRounds,
} from "./plaza-floor.ts";
import { plazaDatum } from "./plaza-grade.ts";
import {
  pen,
  word,
  tile,
  relief,
  circle,
  meal,
  shopPanels,
} from "./shop-panel.ts";
import { PI } from "./build.ts";
const white = "#efebe4",
  red = "#be2e22",
  navy = "#1b1e25";
// The proportions below follow the 2024 storefronts, including the narrow
// script, tapered C and the shoulders of the rooster above the sign box.
function williams(g: CanvasRenderingContext2D) {
  const ink =
    "M14 40 L33 110 Q37 119 42 106 L63 39 L79 96 C93 59 107 25 133 6 M111 70 Q105 85 108 101 M116 52l-1 4 M148 27Q129 71 132 109 M166 38 Q149 67 152 102 M177 61 L170 99 M181 48l1 -2 M211 57C194 50 181 96 194 98 Q202 101 211 61 Q208 92 218 100 M230 61 Q236 74 235 97 Q239 57 251 61 L254 94 C258 56 270 50 271 68 Q271 87 278 94 M311 49 C294 50 275 76 295 76 C329 72 305 119 274 98";
  const leaf = "M102 124Q95 149 59 139 Q63 110 102 124 M64 136 Q86 136 108 114";
  for (const [delta, c, w] of [
    [5, "#19191c", 16],
    [0, "#f4f1ed", 9],
  ] satisfies [number, string, number][]) {
    g.save();
    g.translate(0, delta);
    pen(g, c, ink, w);
    word(
      g,
      "Fresh Cafe",
      187,
      130,
      38,
      177,
      delta ? c : "#6cbd6b",
      "bold @ Georgia",
    );
    pen(g, delta ? c : "#62ae5c", leaf);
    pen(g, delta ? c : "#284e2b", "M64 136Q88 136 106 114", 3);
    g.restore();
  }
}
function rani(g: CanvasRenderingContext2D, returnWall = false) {
  tile(g, 400, 108, "#191b23");
  relief(g);
  if (returnWall) g.scale(1, 0.88);
  pen(
    g,
    "#db101f",
    "M95 30 C53 1 8 60 75 82 Q103 84 106 74 C53 98 12 68 29 27 Q52 -2 91 14Z",
  );
  pen(
    g,
    "#70a142",
    "M82 20 Q95 16 89 9 Q101 6 101 18 L110 24 L103 31 L88 27 Z",
  );
  word(g, "Rani", 293, 25, 42, 164);
  word(g, "hettinad", 240, 60, 57, 289, white, "bold @ Trebuchet MS,Arial");
  word(g, "The Indian Kitchen", 253, 92, 18, 253, "#e23b37");
  pen(g, "#e82e2b", "M166 32 C169 17 194 17 197 32Z");
  pen(g, white, "M180 22 C171 17 199 14 179 4", 2);
}
function soul(g: CanvasRenderingContext2D) {
  tile(g, 570, 107, "#1b1c23");
  relief(g);
  const bird =
    "M54 90Q34 72 19 80 Q1 68 22 60 Q-4 56 12 26Q24 5 37 21 L64 52Q86 52 91 29 Q99 13 114 18L110 27l7 8l-11 3Q104 84 76 91L81 100 63 99L62 93 47 101Z";
  pen(g, white, bird, 4);
  pen(g, "#355aa2", bird);
  pen(
    g,
    "#d53c48",
    "M15 44 Q16 13 31 22 L63 54 Q91 56 97 23L112 24 L104 30 L108 51 Q91 77 77 68 Q50 51 15 44",
  );
  for (let i = 0; i < 5; i++)
    pen(
      g,
      "#f0deda",
      "M" + (16 + i * 4) + " " + (43 - i * 5) + "Q42 54 73 " + (83 - i * 4),
      1.4,
    );
  word(g, "SE", 179, 48, 47, 65);
  word(g, "UL S", 311, 48, 47, 117);
  word(g, "UL", 460, 48, 47, 69);
  pen(
    g,
    "#d13942",
    "M217 55 C203 22 261 9 252 58 Q238 46 233 53 Q225 61 217 55",
  );
  pen(
    g,
    "#ffc64d",
    "M381 45 Q395 53 403 45 Q412 36 420 44 C427 79 373 84 381 45",
  );
  word(g, "Korean Restaurant", 362, 87, 14, 154);
  word(g, "519.884.6059", 486, 87, 14, 100);
}
function potato(g: CanvasRenderingContext2D) {
  tile(g, 510, 90, "#d8d6cf");
  relief(g);
  pen(
    g,
    "#bf2625",
    "M28 47 Q50 20 57 32 L45 67 L61 54 Q59 74 36 76 Q20 76 39 40Z M43 20 L39 12 L47 13 L46 5 L55 11 L62 3 L63 14 L72 10 L68 20 L76 21 L54 29Z",
  );
  g.strokeStyle = "#57321a";
  g.lineWidth = 3;
  word(g, "POTATO", 289, 50, 78, 406, "#4c281d", "bold @ Georgia,serif");
  g.strokeText("POTATO", 289, 50, 406);
  g.shadowColor = "transparent";
  word(g, "POTATO", 288, 49, 78, 406, "#f8c442", "bold @ Georgia,serif");
}
function lazeez(g: CanvasRenderingContext2D, second: boolean) {
  tile(g, 712, 94, "#c93421");
  g.strokeStyle = "#e98153";
  g.lineWidth = 3;
  g.strokeRect(2, 2, 708, 90);
  const x = second ? 653 : 48;
  circle(g, x, 47, 36, white);
  circle(g, x, 47, 32, red);
  pen(
    g,
    white,
    "M" + (x + 4) + " 15 l19 26 -15 25 -13 -10 3 -9 -13 -5 3 -8 -11 -5Z",
  );
  const origin = second ? 422 : 92;
  g.save();
  g.translate(origin, 1);
  word(g, "Lazeez", 92, 43, 61, 183, white, "italic bold @ Georgia,serif");
  pen(g, white, "M8 75 Q59 62 178 74 L164 78 Q91 73 8 84Z");
  g.restore();
  word(
    g,
    second ? "FALAFEL · WRAPS · SALADS" : "MEDITERRANEAN GRILL",
    second ? 214 : 493,
    51,
    37,
    second ? 396 : 408,
  );
}
function openSign(g: CanvasRenderingContext2D) {
  g.shadowColor = "#e42121";
  g.shadowBlur = 7;
  word(g, "OPEN", 80, 40, 38, 132, "#ff6852", "italic @ Arial");
  g.beginPath();
  g.ellipse(80, 39, 73, 33, -0.05, 0, PI * 2);
  g.strokeStyle = "#6c95fd";
  g.lineWidth = 3;
  g.stroke();
}
function ipWindow(g: CanvasRenderingContext2D) {
  // Wood cutouts across the lower glass, with the little fringe of fire.
  for (let i = 0; i < 3; i++) {
    g.fillStyle = ["#ac7440", "#d29758", "#c5814e"][i];
    g.fillRect(0, 77 + 34 * i, 404, 32);
  }
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]) {
    g.save();
    g.translate(30 * i, 77);
    g.scale(1, 0.66 + Math.sin(i * 7.82) * 0.23);
    pen(
      g,
      "#ef922c",
      "M0 0 Q-1 -26 13 -39 Q17 -47 11 -54 Q32 -46 25 -27 L33 -36 Q42 -3 30 0Z",
    );
    pen(g, "#ffce53", "M7 0 Q19 -8 11 -22 Q36 -19 22 0Z");
    g.restore();
  }
  word(
    g,
    "SANDWICHES     POUTINE      FRIES",
    202,
    103,
    18,
    395,
    "#5e1912",
    "900 @ Georgia",
  );
  word(
    g,
    "WRAPS           FALAFEL         BURGERS",
    202,
    141,
    17,
    395,
    "#611b16",
    "900 @ Georgia",
  );
}
export function northShops(b: Build) {
  northWalls(b.walls);
  const panel = shopPanels(b, north, registers, plazaDatum);
  panel(4.837, 3.357, 1.163, 4.068, 1.049, 0, 400, 108, rani, 640);
  panel(
    1.171,
    3.203,
    -0.326,
    3.762,
    0.764,
    -PI / 4,
    400,
    108,
    (g: CanvasRenderingContext2D) => rani(g, true),
  );
  panel(10.005, 3.342, 1.181, 5.796, 1.049, 0, 570, 107, soul, 768);
  panel(15.864, 3.27, 1.179, 4.808, 0.842, 0, 510, 90, potato, 720);
  panel(
    21.622,
    3.281,
    1.187,
    5.023,
    0.713,
    0,
    712,
    94,
    (g: CanvasRenderingContext2D) => lazeez(g, false),
    896,
  );
  panel(
    27.737,
    3.281,
    1.187,
    5.541,
    0.713,
    0,
    712,
    94,
    (g: CanvasRenderingContext2D) => lazeez(g, true),
    896,
  );
  panel(37.248, 4.405, 1.785, 4.068, 2.13, 0, 331, 158, williams, 704);
  for (const [u, y] of [
    [6.128, 2.103],
    [11.948, 2.512],
    [14.941, 2.19],
    [25.79, 2.204],
  ])
    panel(u, y, -0.542, 0.547, 0.28, 0, 160, 80, openSign, 160);
  panel(16.436, 0.794, -0.566, 3.97, 1.177, 0, 404, 176, ipWindow);
  for (const [x, y, title] of [
    [15.243, 1.818, "NOW OPEN"],
    [17.66, 1.919, "OPENING SPECIAL"],
  ] satisfies [number, number, string][]) {
    panel(
      x,
      y,
      -0.557,
      1.663,
      0.697,
      0,
      160,
      65,
      (g: CanvasRenderingContext2D) => {
        g.translate(80, 31);
        g.rotate(-0.275);
        word(g, title, 0, 0, 24, 149, "#e7e0d1", "bold @ Georgia");
      },
      224,
    );
  }
  for (const [x, z] of [
    ...redTables,
    ...grillTables,
    ...stripeTables,
    ...boothTables,
    ...cafeRounds,
    ...terrace,
  ]) {
    const [u, v] = north.point(x, z);
    b.contact(u, v, 2.53, 2.683, x > 43 ? 0.058 : 0.052, north.angle);
  }
  cafeGraphics(panel);
}

function poster(g: CanvasRenderingContext2D, index: number) {
  tile(g, 180, 270, index === 1 ? "#1f2325" : "#ece4d8");
  if (index === 1) {
    word(g, "SEOUL", 90, 32, 24, 158);
    word(g, "SOUL", 90, 58, 24, 158);
    meal(g, 71, 148, 84, 1);
    word(g, "KOREAN RESTAURANT", 90, 238, 11, 143);
  } else {
    const soup = index % 2 === 0;
    word(
      g,
      soup ? "SOFT TOFU" : "BIBIMBAP",
      91,
      38,
      23,
      159,
      soup ? "#832825" : "#473525",
      "bold @ Georgia",
    );
    word(g, soup ? "STEW" : "STONE BOWL", 91, 61, 14, 145, "#483228");
    meal(g, 84, 145, 96, soup ? 1 : 0);
    word(g, "SEOUL SOUL", 90, 243, 13, 138, "#68251b");
  }
}
const boards = [
  [
    "PLATTERS",
    "Chicken shawarma",
    "Falafel",
    "Beef shawarma",
    "Mixed shawarma",
    "SALADS",
    "Greek",
    "Caesar",
    "Garden",
  ],
  [
    "WRAPS",
    "Chicken wrap",
    "Beef wrap",
    "Falafel wrap",
    "Mixed wrap",
    "POUTINES",
    "Chicken",
    "Beef",
    "Mixed",
  ],
  [
    "ON THE ROCKS",
    "Chicken + rice",
    "Beef + rice",
    "Mixed + rice",
    "Falafel + rice",
    "ON THE STICKS",
    "Chicken + fries",
    "Beef + fries",
    "Mixed + fries",
  ],
  [
    "SIDES",
    "Hummus",
    "Fries",
    "Rice",
    "Extra sauce",
    "DRINKS",
    "Pop",
    "Water",
    "Juice",
  ],
  [
    "SANDWICHES",
    "Chicken",
    "Beef",
    "Mixed",
    "Falafel",
    "WRAPS",
    "Chicken wrap",
    "Falafel wrap",
    "Beef wrap",
  ],
  [
    "POUTINE",
    "Chicken",
    "Beef",
    "Fries",
    "Mixed",
    "PLATES",
    "Chicken",
    "Beef",
    "Falafel",
  ],
  [
    "ESPRESSO",
    "Americano",
    "Flat white",
    "Cappuccino",
    "Caffè latte",
    "HOT DRINKS",
    "Brewed coffee",
    "Chai latte",
    "Hot chocolate",
  ],
  [
    "BREAKFAST",
    "Belgian waffle",
    "Breakfast wrap",
    "Bagel",
    "Toast",
    "FRESH BAKING",
    "Croissant",
    "Muffin",
    "Cookie",
  ],
  [
    "SANDWICHES",
    "Grilled cheese",
    "Turkey club",
    "Chicken Caesar",
    "BLT",
    "SALADS",
    "Garden",
    "Caesar",
    "Greek",
  ],
  [
    "COLD DRINKS",
    "Iced coffee",
    "Iced tea",
    "Iced latte",
    "Cold brew",
    "SMOOTHIES",
    "Strawberry",
    "Mango",
    "Berry",
  ],
];
function menu(g: CanvasRenderingContext2D, n: number) {
  const cafe = n > 5,
    potato = n === 4 || n === 5;
  const accent = cafe
    ? "#b5c798"
    : potato
      ? "#b93422"
      : n === 2
        ? "#791714"
        : "#d43728";
  const bg = cafe ? "#202528" : potato ? "#ece5cf" : "#f5ebdb",
    fg = cafe ? "#ebe7df" : "#322724";
  tile(g, 420, 238, bg);
  for (const side of [0, 1]) {
    g.save();
    g.translate(side * 205 + 8, 11);
    if (!cafe) {
      g.fillStyle = potato ? "#e49e34" : accent;
      g.fillRect(-3, 0, 194, 32);
    }
    g.fillStyle = fg;
    g.textAlign = "left";
    g.textBaseline = "middle";
    for (let i = 0; i <= (side ? 3 : 4); i++) {
      g.font = i === 0 ? "900 22px Arial" : "bold 14px Arial";
      g.fillStyle = i === 0 ? (cafe ? accent : white) : fg;
      g.fillText(boards[n][side * 5 + i], 6, i ? 22 + i * 22 : 17, 177);
    }
    g.restore();
  }
  if (cafe) {
    if (n === 7 || n === 9) {
      g.fillStyle = n === 7 ? "#9ac8d2" : "#4786a5";
      g.fillRect(205, 0, 215, 238);
      word(
        g,
        n === 7 ? "WAFFLES" : "SMOOTHIES",
        313,
        46,
        28,
        194,
        "#ece6c3",
        "bold @ Georgia",
      );
      if (n === 7) {
        circle(g, 317, 144, 73, white);
        circle(g, 317, 144, 62, "#bc7c42");
        for (let j = -2; j < 3; j++) {
          const r = Math.sqrt(3400 - j * j * 460);
          pen(
            g,
            "#714324",
            "M" +
              (317 + j * 21) +
              " " +
              (144 - r) +
              "v" +
              2 * r +
              " M" +
              (317 - r) +
              " " +
              (144 + j * 21) +
              "h" +
              2 * r,
            5,
          );
        }
        for (const [x, y] of [
          [296, 97],
          [319, 132],
          [343, 160],
          [304, 175],
        ])
          circle(g, x, y, 11, "#b8241e");
      } else
        for (const [x, c] of [
          [251, "#d47f29"],
          [317, "#bd3452"],
          [381, "#8aa84b"],
        ] satisfies [number, string][]) {
          pen(g, c, "M" + (x - 28) + " 113h56l-5 82h-46Z");
          circle(g, x, 116, 28, "#f0e7d2");
          pen(g, white, "M" + (x - 28) + " 123h56", 5);
          pen(g, navy, "M" + x + " 99l12 -24", 4);
        }
      word(g, "Fresh Cafe", 95, 187, 24, 161, white, "bold @ Georgia");
      return;
    }
    pen(
      g,
      "#e5be8c",
      "M25 164 h96 l-8 53 h-80 Z M122 173 Q150 172 135 190 L118 194",
      7,
    );
    pen(g, "#bc6036", "M32 176 h82 l-7 33 h-66Z");
    word(g, "Williams", 282, 187, 38, 186, white, "italic bold @ Georgia");
  } else {
    meal(g, 87, 179, 76, n === 3 ? 1 : 0);
    word(
      g,
      potato ? "iPOTATO" : "Lazeez",
      272,
      169,
      42,
      184,
      accent,
      "bold italic @ Georgia",
    );
    word(g, potato ? "WRAPS   •   PLATES" : "SHAWARMA", 282, 207, 18, 171, fg);
  }
}
function cafeGraphics(
  panel: (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    a: number,
    dw: number,
    dh: number,
    draw:
      | ((g: CanvasRenderingContext2D) => void)
      | ((g: CanvasRenderingContext2D, returnWall?: boolean) => void),
    res?: number,
  ) => ReturnType<typeof repeatPanel>,
) {
  // Case screens sit on the actual front edges of the cabinets.
  for (const [i, x] of [19.542, 20.921, 22.301, 23.682].entries())
    panel(
      x,
      2.133,
      -8.762,
      1.325,
      0.741,
      0,
      420,
      238,
      (g: CanvasRenderingContext2D) => menu(g, i),
      416,
    );
  for (const [i, x] of [31.703, 33.087, 34.473, 35.859].entries())
    panel(
      x,
      2.195,
      -13.175,
      1.329,
      0.771,
      0,
      420,
      238,
      (g: CanvasRenderingContext2D) => menu(g, 6 + i),
      416,
    );
  for (const [i, z] of [-8.558, -10.124].entries())
    panel(
      16.382,
      2.103,
      z,
      1.491,
      0.881,
      -PI / 2,
      420,
      238,
      (g: CanvasRenderingContext2D) => menu(g, 4 + i),
      448,
    );
  panel(
    30.877,
    2.227,
    -9.802,
    2.735,
    0.646,
    PI / 2,
    534,
    126,
    (g: CanvasRenderingContext2D) => {
      tile(g, 534, 126, "#342e2b");
      word(
        g,
        "Fresh every day",
        261,
        39,
        36,
        491,
        white,
        "italic bold @ Georgia",
      );
      word(g, "COFFEE       SOUP       SANDWICHES", 267, 95, 20, 484);
    },
  );
  panel(
    23.757,
    2.061,
    -7.389,
    0.509,
    0.518,
    0,
    140,
    140,
    (g: CanvasRenderingContext2D) => {
      const sign = "M8 7H132V90H113L70 134L28 90H8Z";
      pen(g, "#f7f0d8", sign, 8);
      pen(g, "#b52018", sign);
      word(g, "PICK-UP", 70, 35, 28, 117);
      word(g, "HERE", 70, 64, 26, 118);
    },
    160,
  );
  panel(
    19.232,
    1.329,
    -7.676,
    0.491,
    0.419,
    0,
    200,
    172,
    (g: CanvasRenderingContext2D) => {
      tile(g, 200, 172, "#dbe09a");
      word(g, "Student", 100, 32, 31, 168, "#842316");
      word(g, "Special", 102, 67, 39, 157, "#c33123", "bold italic @ Georgia");
      meal(g, 112, 124, 59);
    },
    192,
  );
  // Red multilingual feature wall behind the long side of the dining room.
  panel(
    30.385,
    1.847,
    -8.053,
    9.651,
    1.781,
    -PI / 2,
    1360,
    251,
    (g: CanvasRenderingContext2D) => {
      tile(g, 1360, 251, "#ae291c");
      g.save();
      for (const [i, title] of [
        "Delicious    Masarap   Délicieux    Lazeez      Delizioso",
        "Lecker    Delicious    Heerlijk     Rico   Smakelijk",
        "Lazeez     Delizioso    Вкусно    Delicious     Lazeez",
        "Délicieux     Lezzetli     Delicioso    Tasty   Masarap",
        "Smakelijk     Rico    Lecker      Lazeez     Delicious",
      ].entries())
        word(g, title, 678, 26 + i * 48, 49, 1382, "#762119");
      g.restore();
      for (const x of [316, 1074]) {
        g.save();
        g.translate(x, 124);
        g.rotate(0.7854);
        g.fillStyle = "#b5c988";
        g.fillRect(-76, -76, 152, 152);
        g.restore();
        g.fillStyle = "#c8d78b";
        g.fillRect(x - 75, 49, 150, 149);
        word(g, "Lazeez", x, 104, 36, 141, "#b02c1a", "bold italic @ Georgia");
        word(g, "SHAWARMA", x, 136, 17, 131, "#342d20");
      }
      g.fillStyle = "#56161b";
      g.fillRect(524, 39, 312, 173);
      word(g, "MIDDLE EASTERN", 680, 102, 28, 262);
      word(g, "PROUDLY CANADIAN", 680, 138, 23, 261);
    },
    1200,
  );
  panel(
    13.197,
    1.894,
    -6.781,
    7.775,
    1.256,
    PI / 2,
    927,
    151,
    (g: CanvasRenderingContext2D) => {
      tile(g, 927, 151, "#ece8df");
      word(g, "i POTATO", 453, 67, 68, 764, "#aa3015", "italic bold @ Georgia");
      word(
        g,
        "SANDWICHES     •     WRAPS     •     POUTINE",
        453,
        122,
        22,
        813,
        "#69554b",
      );
    },
    720,
  );
  for (const [x, w, i] of [
    [8.171, 2.168, 3],
    [11.556, 1.956, 0],
  ])
    panel(
      x,
      1.267,
      -0.546,
      w,
      2.102,
      0,
      180,
      270,
      (g: CanvasRenderingContext2D) => poster(g, i),
      320,
    );
  for (const [x, dir] of [
    [7.167, PI / 2],
    [12.764, -PI / 2],
  ]) {
    for (const [i, z] of [
      -2.651, -3.363, -5.313, -7.326, -8.017, -9.619, -10.358,
    ].entries())
      panel(
        x,
        1.618,
        z,
        0.568,
        0.869,
        dir,
        180,
        270,
        (g: CanvasRenderingContext2D) => poster(g, i % 3),
        128,
      );
  }
  panel(
    12.692,
    2.161,
    -5.071,
    1.032,
    0.578,
    -PI / 2,
    220,
    124,
    (g: CanvasRenderingContext2D) => {
      tile(g, 220, 124, navy);
      word(g, "SEOUL", 111, 47, 40, 201);
      word(g, "SOUL", 111, 90, 33, 162, "#e1644d");
    },
    224,
  );
  panel(4.581, 2.139, -12.91, 3.769, 0.699, 0, 540, 97, rani);
  panel(9.78, 2.083, -13.727, 3.351, 0.634, 0, 570, 107, soul);
}
