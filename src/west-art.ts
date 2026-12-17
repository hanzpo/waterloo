import type { ShopPanel } from "./shop-panel.ts";
import type { repeatPanel } from "./repeat-panel.ts";
import {
  lowRow as L,
  teaRow as H,
  bbqLanding as B,
  cash,
} from "./west-plaza-floor.ts";
import { word, pen, tile, circle, meal } from "./shop-panel.ts";
const E = Math.PI / 2,
  W = -E;
const milk = "#f1ebde",
  ink = "#191c1f",
  gold = "#e8af53",
  red = "#bc1e22",
  white = "#f5f3ed";
const serif = "bold @ Georgia, serif",
  regular = "@ Arial",
  plain = "@ Georgia, serif";
function arcLabel(
  g: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  r: number,
  a: number,
  b: number,
  h: number,
  c: string,
) {
  g.save();
  g.translate(x, y);
  for (const [i, ch] of [...s].entries()) {
    g.save();
    g.rotate(a + ((i + 0.5) * (b - a)) / s.length);
    word(g, ch, 0, -r, h, Math.abs((r * (b - a)) / s.length) * 1.22, c);
    g.restore();
  }
  g.restore();
}
// Independent painted sections of the Sweet Dreams window. A clear
// centre, curling waves, pearl cup and a folded paper bird.
function pearls(g: CanvasRenderingContext2D) {
  const line = "#2c2231",
    sky = "#94bdd3";
  const base =
    "M3 5H297V291H3Z M68 121C76 173 83 207 139 202C208 205 227 172 227 102C226 7 57 58 68 121Z";
  g.fillStyle = "#9fcee190";
  g.fill(new Path2D(base), "evenodd");
  const wave =
    "M-3 5Q18 -5 49 7C79 22 109 -23 143 4S197 17 227 1S272 18 309 2L309 15C244 30 259 4 221 19Q183 38 149 19C107 -5 82 45 41 19Q22 12 -3 25Z";
  for (const y of [7, 24, 215, 236, 255, 274]) {
    g.save();
    g.translate(y > 25 ? -11 : 0, y);
    g.scale(1.1, 1);
    pen(g, y % 2 ? "#b8ddebcc" : "#80acd3cb", wave);
    pen(g, line, wave, 1.93);
    g.restore();
  }
  const surf =
    "M4 207C35 210 66 172 37 171C16 170 20 197 35 188Q25 189 35 182C49 177 44 192 25 193C11 201 3 192 2 209ZM-9 229C29 226 54 199 88 216Q117 231 136 223Q84 255 60 230Q48 222 -9 237Z M2 46Q25 20 70 50Q31 39 12 62L2 77Z";
  for (const side of [1, -1]) {
    g.save();
    g.translate(side === 1 ? 0 : 300, 0);
    g.scale(side, 1);
    pen(g, sky, surf);
    pen(g, line, surf, 2.2);
    g.restore();
  }
  const cup = "M223 177Q251 181 284 174L275 251Q254 260 233 254Z";
  pen(g, line, "M260 183L269 148", 10);
  pen(g, "#aed8e8", cup);
  pen(g, line, cup, 3.3);
  for (const [x, y, r] of [
    [243, 239, 5],
    [257, 245, 5],
    [268, 238, 5],
    [252, 229, 5],
    [268, 218, 4],
    [249, 208, 4],
    [262, 205, 3],
  ])
    circle(g, x, y, r, line);
  pen(g, line, "M237 190Q250 197 276 187L274 193Q252 203 237 190Z");
  arcLabel(g, "BUBBLE TEA & GAMES", 145, 147, 99, -1.28, 1.28, 18, line);
  arcLabel(g, "SINCE 1999", 143, 97, -95, 0.76, -0.76, 18, milk);
}
function bulb(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.save();
  g.translate(x, y);
  g.scale(r / 12, r / 12);
  const path = "M-3 -10L-3 -4C-11 0 -10 12 0 12C10 12 11 0 3 -4L3 -10Z";
  pen(g, "#ffe6a6", path, 1);
  pen(g, milk, "M-3 -7L3 -7 M-3 -5L3 -5 M-5 3Q-3 9 0 8Q4 9 4 5", 1);
  g.restore();
}
function flowers(
  g: CanvasRenderingContext2D,
  crane: (g: CanvasRenderingContext2D, ink: string) => void,
) {
  const tone = ["#d58980", "#e6b642", "#e0ddc1", "#8dbbc1", "#b486a6"];
  for (const [i, [x, y, r]] of [
    [22, 33, 17],
    [48, 29, 23],
    [76, 40, 20],
    [103, 30, 19],
    [63, 13, 17],
    [73, 68, 15],
    [24, 67, 16],
    [110, 62, 12],
    [11, 16, 13],
  ].entries()) {
    for (let k = 0; k < 6; k++) {
      const a = x + Math.cos((k * Math.PI) / 3) * r * 0.61,
        b = y + Math.sin((k * Math.PI) / 3) * r * 0.61;
      circle(g, a, b, r * 0.52, ink);
      circle(g, a, b, r * 0.45, tone[i % tone.length]);
    }
    circle(g, x, y, r * 0.325, gold);
    circle(g, x, y, r * 0.193, ink);
  }
  g.save();
  g.translate(18, 35);
  g.scale(1.266, 1.216);
  g.shadowColor = milk;
  g.shadowBlur = 4;
  crane(g, ink);
  g.restore();
  for (const [i, s] of ["GO LOCAL", "GROW LOCAL"].entries()) {
    g.strokeStyle = milk;
    g.lineWidth = 3.1;
    g.font = "900 21px Arial";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.strokeText(s, 61, 114 + i * 27, 114);
    word(g, s, 61, 114 + i * 27, 21, 114, ink, "900 @ Arial");
  }
  word(g, "sweet dreams teashop", 61, 176, 11, 114, milk, plain);
  word(g, "W A T E R L O O", 62, 192, 7, 97, milk);
  word(g, "BUBBLE TEA  •  GAMES", 61, 219, 9, 112, milk);
}
function rxNotice(g: CanvasRenderingContext2D, i: number) {
  tile(g, 230, 152, i === 1 ? "#efe8df" : "#ae0d33");
  if (i === 1) {
    word(g, "Transferring your", 113, 26, 22, 202, ink);
    word(g, "prescriptions is", 108, 53, 22, 191, ink);
    word(g, "quick & easy", 104, 82, 27, 186, "#9b1831");
    word(g, "eCare", 167, 119, 21, 92, "#9b1831", "italic bold @ Arial");
    g.fillStyle = "#ae0d33";
    g.fillRect(0, 142, 230, 11);
  } else {
    pen(
      g,
      milk,
      "M-8 123L11 127L7 96L25 108L31 93L45 118L36 73L58 81L70 50L79 90L95 87L77 139L101 122L115 128L123 119L112 156",
      2.2,
    );
    if (i === 0) {
      word(g, "thank you", 109, 39, 37, 201, white);
      word(
        g,
        "for supporting",
        121,
        76,
        22,
        179,
        milk,
        "italic @ Georgia,serif",
      );
      word(g, "LOCAL", 159, 109, 34, 127, milk);
    } else {
      word(g, "All student", 133, 37, 26, 182, white);
      word(g, "drug plans", 146, 72, 27, 157, white);
      word(g, "accepted", 151, 108, 28, 142, white);
    }
  }
}
function clinicWindow(g: CanvasRenderingContext2D, i: number) {
  const deep = "#133660",
    steel = "#476780";
  const c = i === 0 ? steel : "#f3f2eb";
  tile(g, 222, 165, c);
  if (i === 0) {
    g.fillStyle = "#325692";
    g.fillRect(0, 26, 222, 139);
    word(g, "WALK-IN CLINIC", 111, 45, 24, 208, milk);
    word(g, "OPEN", 110, 93, 72, 199, white, "900 @ Arial");
    word(g, "No Appointment Necessary", 111, 148, 13, 202, milk, regular);
  } else {
    // Simplified doctor portraits for the original poster positions.
    for (const [x, y, r, hair, t] of i === 1
      ? ([
          [49, 68, 27, "#362221", "#c4886b"],
          [137, 79, 26, "#4d372c", "#da9a73"],
          [95, 108, 21, "#6b422a", "#e7a686"],
        ] satisfies [number, number, number, string, string][])
      : ([
          [91, 66, 37, "#9f9b88", "#cc976e"],
          [161, 73, 32, "#453632", "#ebb591"],
        ] satisfies [number, number, number, string, string][])) {
      g.save();
      g.translate(x, y);
      g.scale(r / 30, r / 30);
      circle(g, 0, -6, 31, hair);
      pen(g, "#c8dcea", "M-68 138V63Q-62 33 -16 20H15Q60 31 68 63V138Z");
      pen(g, "#2b445b", "M-14 20L0 79L17 20Z");
      circle(g, 0, 1, 25, t);
      pen(g, hair, "M-25 -2Q-27 -39 10 -30Q27 -26 25 1L12 -13L-20 -8Z");
      pen(g, hair, "M-16 0H-9 M9 0H16", 2);
      pen(g, milk, "M-11 10Q-1 24 11 10Z");
      pen(g, ink, "M-17 24Q-39 63 -21 80M15 24Q41 47 24 69", 2);
      g.restore();
    }
  }
  pen(g, deep, "M0 0H223V25H0Z");
  word(g, "Waterloo Walk-In Clinic", 111, 13, 16, 204, milk);
}
function neon(g: CanvasRenderingContext2D, c: string) {
  g.save();
  g.shadowColor = c;
  g.shadowBlur = 4;
  word(g, "OPEN", 60, 17, 27, 101, c, "bold @ Arial");
  g.restore();
}
function groceryWindow(g: CanvasRenderingContext2D, i: number) {
  tile(g, 157, 244, ["#d49712", "#0c6caa", "#139881"][i]);
  for (let j = 0; j < 85; j++) {
    const x = (j * 53 + 11) % 157,
      y = (j * 33 + 17) % 251;
    g.save();
    g.translate(x, y);
    g.rotate(j * 0.71);
    g.globalAlpha = 0.59;
    if (i === 0) {
      circle(g, 0, 0, 12, "#eeb431");
      circle(g, 3, 1, 8, "#e69617");
      pen(g, "#6f7824", "M-9 -3L-17 -12L-7 -9L4 -16L7 -8Z");
    } else if (i === 1) {
      pen(g, "#92c7d4", "M-5 -20H6V-10L11 -3V17Q0 23 -11 17V-3L-5 -10Z");
      pen(g, "#2f91c3", "M-10 -2H10V9H-10Z");
    } else {
      pen(g, "#9da870", "M0 -20C24 -24 14 22 0 22C-17 19 -17 -23 0 -20Z");
      pen(g, "#177953", "M-3 -11L7 -8 M-4 -3L6 1 M-4 5L6 9", 2);
    }
    g.restore();
  }
  g.fillStyle = "#e7efe389";
  g.fillRect(0, 97, 157, 53);
  if (!i) word(g, "Fresh", 76, 109, 22, 141, ink);
  word(
    g,
    ["Produce", "Beverages", "Bakery"][i],
    77,
    i ? 123 : 135,
    25,
    139,
    ink,
  );
}
export function foodWindows(
  panel: ShopPanel,
  crane: (g: CanvasRenderingContext2D, c: string) => void,
) {
  const frost = (a: number, b: number, s: string) => {
    panel(
      (a + b) / 2,
      L + 0.62,
      0.033,
      b - a,
      0.853,
      0,
      355,
      106,
      (g: CanvasRenderingContext2D) => {
        tile(g, 355, 106, "#e5e4ddbd");
        word(
          g,
          s,
          177,
          56,
          s === "HAKKA NATION" ? 24 : 19,
          289,
          "#20212b",
          s === "HAKKA NATION" ? "900 @ Arial" : plain,
        );
      },
      320,
    );
  };
  for (const [a, b] of [
    [2.182, 3.698],
    [5.978, 7.762],
    [7.847, 9.186],
  ])
    frost(a, b, "HAKKA NATION");
  for (const [a, b] of [
    [12.773, 14.534],
    [14.606, 16.419],
    [16.88, 18.292],
    [19.582, 21.158],
    [21.231, 22.84],
  ])
    frost(a, b, "indian sweet master");
  for (const [x, c] of [
    [6.859, "LUNCH"],
    [8.528, "SPECIALS"],
    [9.924, "HAKKA"],
  ] satisfies [number, string][]) {
    panel(
      x,
      L + 1.879,
      0.036,
      0.975,
      1.115,
      0,
      115,
      142,
      (g: CanvasRenderingContext2D) => {
        tile(g, 115, 142, "#1a1416d8");
        word(g, c, 57, 23, 21, 101, gold);
        meal(g, 57, 78, 50, x > 8 ? 1 : 0);
        word(g, "HAKKA NATION", 57, 133, 11, 97, milk);
      },
      174,
    );
  }
  // Farah's three colourful banners continue beneath the western fascia.
  for (let i = 0; i < 3; i++)
    panel(
      23.814 + 1.535 * i,
      L + 1.339,
      0.038,
      1.467,
      2.381,
      0,
      157,
      244,
      (g: CanvasRenderingContext2D) => groceryWindow(g, i),
      218,
    );
  panel(
    29.16,
    L + 0.805,
    0.034,
    1.42,
    1.119,
    0,
    183,
    151,
    (g: CanvasRenderingContext2D) => {
      tile(g, 183, 151, "#11518a");
      word(g, "BMO", 63, 49, 39, 99, milk, serif);
      circle(g, 145, 47, 26, "#d52927");
      pen(g, white, "M126 50L135 40L145 51L155 40L164 50", 5);
      word(g, "ATM", 91, 107, 32, 139, white);
    },
    192,
  );
  panel(
    36.416,
    L + 1.361,
    0.033,
    1.704,
    2.336,
    0,
    163,
    225,
    (g: CanvasRenderingContext2D) => {
      tile(g, 163, 225, red);
      pen(g, "#232b5e", "M0 0H165V62H45Z");
      for (let i = 0; i < 4; i++) circle(g, 12 + i * 14, 9 + i * 15, 6, gold);
      word(g, "Lotto", 107, 14, 18, 91, milk);
      word(g, "Centre", 109, 32, 18, 87, milk);
      word(g, "de Lotto", 111, 49, 16, 91, milk);
      for (const [i, t] of [
        "Lotto Tickets",
        "Fast Cash ATM",
        "Phone Cards",
        "Stamps",
      ].entries())
        word(g, t, 82, 88 + 29 * i, 20, 148, "#ffdd76");
    },
    256,
  );
  for (const [u, h, c] of [
    [38.154, L, "#b8e5fc"],
    [50.882, B, "#d0fa93"],
    [57.106, H, "#ff2924"],
    [64.284, H, "#b9ffb7"],
    [72.639, H, "#ff514a"],
    [80.242, H, "#f21521"],
  ] satisfies [number, number, string][])
    panel(
      u,
      h + 2.313,
      0.041,
      0.713,
      0.21,
      0,
      120,
      35,
      (g: CanvasRenderingContext2D) => neon(g, c),
      156,
    );
  panel(
    42.218,
    L + 1.477,
    0.041,
    0.694,
    0.731,
    0,
    100,
    100,
    (g: CanvasRenderingContext2D) => {
      circle(g, 50, 50, 48, "#f4ecda22");
      word(g, "THE", 50, 37, 15, 61, milk, regular);
      word(g, "ALLEY", 50, 58, 21, 89, milk, serif);
    },
    128,
  );
  for (const [x, w, i] of [
    [72.728, 1.553, 0],
    [74.022, 0.902, 1],
    [76.914, 2.221, 2],
  ])
    panel(
      x,
      H + 0.812,
      0.035,
      w,
      1.26,
      0,
      230,
      152,
      (g: CanvasRenderingContext2D) => rxNotice(g, i),
      271,
    );
  panel(
    78.517,
    H + 1.264,
    0.034,
    0.352,
    2.243,
    0,
    73,
    423,
    (g: CanvasRenderingContext2D) => {
      tile(g, 73, 423, "#394751");
      word(g, "WALK-IN", 36, 87, 21, 67);
      word(g, "CLINIC", 36, 114, 22, 67);
      pen(g, red, "M7 129H65V135H7Z");
      word(g, "Reception", 37, 213, 14, 67);
    },
    80,
  );
  for (let i = 0; i < 3; i++)
    panel(
      80.582 + i * 1.702,
      H + 0.849,
      0.036,
      1.624,
      1.358,
      0,
      222,
      165,
      (g: CanvasRenderingContext2D) => clinicWindow(g, i),
      284,
    );
  panel(
    88.03 + (90.515 - 88.03) / 2,
    H + 1.349,
    0.039,
    2.487,
    2.393,
    0,
    300,
    296,
    pearls,
    442,
  );
  panel(
    86.349,
    H + 1.354,
    0.039,
    0.913,
    2.376,
    0,
    126,
    252,
    (g: CanvasRenderingContext2D) => flowers(g, crane),
    201,
  );
  panel(
    85.484,
    H + 1.337,
    0.039,
    0.843,
    2.349,
    0,
    100,
    278,
    (g: CanvasRenderingContext2D) => {
      const brewing = "M18 71L27 133Q48 148 75 134L83 71Z";
      for (const [i, y] of [11, 136].entries()) {
        g.save();
        g.translate(2, y);
        g.scale(0.96, 0.87);
        pen(g, ink, "M60 82L69 25", 8);
        pen(g, i ? "#a9ceeb" : "#f1d1c2", brewing);
        pen(g, ink, brewing, 4);
        for (const [x, y] of [
          [41, 122],
          [53, 128],
          [51, 115],
          [66, 121],
          [36, 109],
        ])
          circle(g, x, y, 4, ink);
        pen(g, ink, "M34 90L40 89M62 92L67 89M49 96Q52 102 56 96", 3);
        g.restore();
      }
      for (const [x, y] of [
        [8, 18],
        [30, 38],
        [66, 152],
        [19, 167],
        [84, 144],
        [15, 119],
        [84, 66],
        [75, 223],
      ]) {
        circle(g, x, y, 8, gold);
        circle(g, x, y, 5, milk);
      }
    },
    158,
  );
  const bank = (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    draw: (g: CanvasRenderingContext2D) => void,
  ) => {
    const [x, z] = cash.point(u, v);
    panel(x, y, z, w, h, cash.angle, 160, 84, draw, 186);
  };
  bank(-2.569, 3.534, -1.957, 0.596, 0.404, (g: CanvasRenderingContext2D) => {
    word(g, "BMO", 76, 22, 24, 106, milk, serif);
    word(g, "Welcome   Bienvenue", 82, 56, 15, 151, milk);
  });
  bank(-1.116, 3.107, 0.658, 0.562, 0.129, (g: CanvasRenderingContext2D) => {
    tile(g, 160, 84, "#194484");
    word(g, "W A T E R L O O", 80, 44, 47, 143, white);
  });
  grillPosters(panel);
}
function burger(g: CanvasRenderingContext2D, x: number, y: number, s: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.shadowBlur = 7;
  g.shadowOffsetY = 5;
  g.shadowColor = "#1e170edb";
  pen(g, "#d07f2c", "M4 66H108L101 81Q49 93 10 80Z");
  g.shadowColor = "transparent";
  pen(g, "#522413", "M2 53L14 48H103L109 63L94 74L5 68Z");
  for (let i = 0; i < 17; i++)
    circle(
      g,
      9 + 5.53 * i,
      58 + 4 * Math.cos(i * 4),
      4.2,
      i % 3 ? "#793921" : "#4c2618",
    );
  pen(g, "#f6b223", "M-1 49L25 44L114 47L103 60H81L63 68L46 56L8 55Z");
  pen(g, "#ce3f18", "M6 43L106 39L103 52L15 50Z");
  pen(
    g,
    "#699521",
    "M3 27L102 27L113 46L94 41L85 47L79 42L68 47L51 43L45 52L32 49L19 44L8 51L-2 42Z",
  );
  const glaze = g.createLinearGradient(40, 4, 49, 46);
  glaze.addColorStop(0, "#ffb442");
  glaze.addColorStop(0.37, "#ba5917");
  glaze.addColorStop(1, "#ffd884");
  pen(g, glaze, "M4 34Q4 0 58 1Q104 2 107 33Q91 47 4 36");
  for (let i = 0; i < 32; i++) {
    g.fillStyle = "#ffe6a4";
    g.beginPath();
    g.ellipse(
      56 + 38 * Math.cos(i * 2.44),
      19 + 13 * Math.sin(i * 1.39),
      2,
      0.96,
      i,
      0,
      7,
    );
    g.fill();
  }
  g.restore();
}
function grillPosters(
  panel: (
    a: number,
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
  // Kabob Hut has its tall menu to the left of the three-pane frontage.
  panel(
    54.019,
    H + 1.462,
    0.035,
    1.286,
    1.832,
    0,
    164,
    230,
    (g: CanvasRenderingContext2D) => {
      tile(g, 164, 230, "#dcd6c7");
      word(g, "Kabob Hut", 82, 19, 27, 152, "#ab1f33", serif);
      word(g, "PERSIAN CUISINE", 82, 41, 11, 148, ink);
      for (const [i, s] of [
        "Koobideh",
        "Joojeh",
        "Soltani",
        "Vaziry",
      ].entries()) {
        meal(g, 39, 69 + 43 * i, 27, i % 2);
        word(g, s, 110, 68 + 43 * i, 15, 71, ink, serif);
      }
    },
    220,
  );
  panel(
    60.389,
    H + 1.26,
    0.038,
    1.013,
    1.621,
    0,
    155,
    247,
    (g: CanvasRenderingContext2D) => {
      tile(g, 155, 247, "#76a380");
      word(g, "A BEAUTIFUL", 76, 39, 19, 145, milk);
      word(g, "THING", 76, 77, 49, 143, milk);
      burger(g, 5, 98, 1.29);
      word(g, "HARVEY’S", 77, 228, 27, 141, ink);
    },
    194,
  );
  panel(
    64.954,
    H + 1.176,
    0.036,
    1.093,
    0.854,
    0,
    186,
    148,
    (g: CanvasRenderingContext2D) => {
      tile(g, 186, 148, ink);
      word(g, "HARVEY’S", 93, 30, 32, 166, white);
      burger(g, 40, 53, 0.927);
    },
    213,
  );
  for (const [j, x] of [66.742, 70.045, 71.195].entries()) {
    panel(
      x,
      H + 1.353,
      0.036,
      0.947,
      2.178,
      0,
      106,
      251,
      (g: CanvasRenderingContext2D) => {
        tile(g, 106, 251, ["#e9b645", "#b66746", "#d7aa58"][j]);
        meal(g, 54, 101, 48, j % 2);
        meal(g, 49, 190, 49, 1 - (j % 2));
        word(g, "소 원", 53, 24, 22, 85, ink);
        word(
          g,
          ["Rice bowls", "Korean chicken", "Taste of Korea"][j],
          53,
          49,
          17,
          97,
          ink,
          serif,
        );
        word(g, "S O W O N", 53, 235, 13, 95, ink);
      },
      168,
    );
  }
}
// Hand-lettered menu boards. Based on the view at the counter and the
// merchants' menu categories. Avoid fixed prices on the wall art.
function cup(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  tone: string,
) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const shade = g.createLinearGradient(0, 0, 70, 0);
  shade.addColorStop(0, "#6d4839");
  shade.addColorStop(0.21, tone);
  shade.addColorStop(0.32, "#ffffff88");
  shade.addColorStop(0.59, tone);
  shade.addColorStop(1, "#885d49");
  pen(g, shade, "M0 21H71L62 99Q33 108 6 99Z");
  pen(g, white, "M-4 22Q30 15 75 22L74 28Q34 24 -4 28Z");
  pen(g, "#2e1f21", "M42 23L51 -11", 7);
  for (let i = 0; i < 18; i++)
    circle(
      g,
      13 + (i % 6) * 8.1,
      91 - Math.floor(i / 6) * 6 + 2 * Math.sin(i),
      4,
      ink,
    );
  pen(g, ink, "M26 39L42 46L36 62L23 58L14 48L33 54ZM33 41L54 35L46 54Z");
  g.restore();
}
function rice(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  i: number,
) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.shadowBlur = 6;
  g.shadowColor = "#201408a8";
  g.shadowOffsetY = 6;
  pen(g, "#c7b087", "M-61 -1Q-51 52 0 49Q52 52 62 -1Z");
  g.shadowColor = "transparent";
  g.beginPath();
  g.ellipse(0, 0, 62, 37, 0, 0, 7);
  g.fillStyle = "#faf1d7";
  g.fill();
  pen(g, "#4b631e", "M0 -16C4 -38 48 -35 35 -25C55 -23 40 -6 20 9Z");
  pen(g, "#86a837", "M8 -9L22 -30L15 -10L37 -25L23 -7Z");
  const glaze = ["#7c210a", "#a11d0e", "#ab6117", "#83240d"][i];
  for (const [j, z] of [-48, -31, -14, 2, 17, 30].entries()) {
    g.save();
    g.translate(z, 10 + 8 * Math.sin(j * 0.45));
    g.rotate(j * 0.108 - 0.588);
    pen(g, glaze, "M-6 -24Q-3 -29 14 -20L10 7L-4 9Z");
    pen(g, i === 2 ? "#f1d4a1" : "#e67c45", "M-5 -13L11 -11L9 6L-4 7Z");
    pen(g, "#ffc87c", "M-5 -21L5 -19M-2 -3L9 1", 1.9);
    g.restore();
  }
  g.restore();
}
function picture(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  slot: number,
) {
  if (/Joojeh|Koobideh|Lamb shank|Barg|Soltani|Vaziry/.test(label)) {
    g.save();
    g.translate(x, y);
    g.shadowColor = "#1c0b03af";
    g.shadowBlur = 7;
    g.shadowOffsetY = 5;
    g.beginPath();
    g.ellipse(0, 0, 72, 43, 0, 0, 7);
    g.fillStyle = milk;
    g.fill();
    g.shadowColor = "transparent";
    pen(g, "#e2c680", "M-24 28L-5 -36Q45 -39 54 4Q45 36 -24 28Z");
    const meat = label === "Joojeh" ? "#dd842b" : "#663218";
    for (const d of [-16, 1, 19]) {
      g.save();
      g.translate(d, -1);
      g.rotate(1.143);
      pen(g, "#877f68", "M-46 0H59", 2.7);
      for (let k = -3; k <= 3; k++) {
        circle(g, k * 10, 0, 7, meat);
        pen(
          g,
          slot ? "#f5b95b" : "#bb6f41",
          "M" + (k * 10 - 4) + " -2l7 -2",
          2,
        );
      }
      g.restore();
    }
    circle(g, 39, -23, 11, red);
    circle(g, 54, -9, 10, "#ac2b14");
    g.restore();
    return;
  }
  if (/Gulab|Sweets|Samosa|Chole|Chaat/.test(label)) {
    g.save();
    g.translate(x, y);
    g.fillStyle = "#f8e9c9";
    g.beginPath();
    g.ellipse(0, 1, 69, 40, 0, 0, 7);
    g.fill();
    if (label.startsWith("Samosa") || label === "Chaat") {
      for (const [u, v] of [
        [0, -9],
        [-25, 18],
        [18, 22],
      ]) {
        g.save();
        g.translate(u, v);
        pen(g, "#bd7327", "M-28 8Q-19 -17 -4 -33Q9 -26 26 7Q10 19 -28 8Z");
        pen(g, "#f5ae55", "M-27 6L-4 -32L-1 -11Z");
        pen(g, "#854b1f", "M-4 -30L-1 -11L24 7", 2);
        g.restore();
      }
      circle(g, 43, -8, 12, "#6c7a2b");
    } else {
      for (const [u, v] of [
        [0, -15],
        [-30, -10],
        [30, -4],
        [-16, 12],
        [15, 17],
      ]) {
        circle(g, u, v, 17, slot ? "#db9733" : "#6c220d");
        circle(g, u - 4, v - 5, 10, slot ? "#f3c842" : "#a64517");
        circle(g, u - 7, v - 9, 3.2, milk);
      }
    }
    g.restore();
    return;
  }
  if (/Poké|Salmon|Bibimbap|bibimbap/.test(label)) meal(g, x, y, 69, 0);
  else meal(g, x, y, 69, slot);
}
function menuPair(
  g: CanvasRenderingContext2D,
  c: string[],
  title: string,
  items: string[],
  font = serif,
) {
  tile(g, 340, 204, c[0]);
  pen(g, c[2], "M11 36H329M11 174H329", 2.2);
  word(g, title, 170, 19, 21, 301, c[1], font);
  for (const [i, item] of items.entries()) {
    const x = i === 0 ? 85 : 251;
    picture(g, x, 98, item, i);
    word(g, item, x, 153, 17, 149, c[1], font);
  }
}
function teaBoards(
  panel: (
    a: number,
    b: number,
    c: number,
    d: number,
    e: number,
    E: number,
    g: number,
    h: number,
    v8: (g: CanvasRenderingContext2D) => void,
    v9: number,
  ) => void,
  stag: (g: CanvasRenderingContext2D, b: string) => void,
) {
  // The Alley. Shadow play on the mural carries onto the tree.
  panel(
    41.583,
    L + 1.681,
    -3.186,
    5.402,
    3.194,
    E,
    582,
    322,
    (g: CanvasRenderingContext2D) => {
      pen(
        g,
        milk,
        "M301 330L336 251L379 220L401 172L461 184L492 253L527 328L449 299L455 325Z",
      );
      g.save();
      g.translate(257, -28);
      g.scale(2.791, 2.137);
      stag(g, "#e5e6d8");
      g.restore();
      word(g, "It's time for tea", 170, 155, 27, 247, milk, regular);
      pen(g, "#dbc78b", "M58 178H281", 2);
      word(g, "T H E    A L L E Y", 170, 211, 17, 198, milk);
    },
    635,
  );
  panel(
    43.706,
    L + 0.644,
    -7.849,
    1.251,
    0.231,
    0,
    240,
    49,
    (g: CanvasRenderingContext2D) =>
      word(g, "THE ALLEY", 120, 26, 34, 218, ink, "bold @ Arial"),
    241,
  );
  for (const [i, x] of [43.416, 45.589, 46.632].entries()) {
    panel(
      x,
      L + 2.596,
      -10.303,
      i === 2 ? 0.757 : 1.844,
      0.956,
      0,
      i === 2 ? 119 : 285,
      147,
      (g: CanvasRenderingContext2D) => {
        tile(g, 285, 148, "#dbc0a5");
        if (i === 2) {
          word(g, "DEERIOCA", 60, 22, 15, 101, ink);
          cup(g, 30, 42, 0.791, "#af6836");
        } else {
          word(g, i ? "FRESH TEA" : "MILK TEA", 74, 19, 14, 126, ink);
          for (let j = 0; j < 5; j++)
            cup(
              g,
              144 + j * 26,
              7,
              0.274,
              ["#684435", "#c98042", milk, "#e8b674", "#90634a"][j],
            );
          for (const [k, s] of (i
            ? [
                "Peach oolong",
                "Black tea",
                "Snow velvet",
                "Oolong tea",
                "Green tea",
              ]
            : [
                "Trio milk tea",
                "Brown sugar milk",
                "Royal No. 9",
                "Deerioca Fever",
                "Tapioca",
              ]
          ).entries()) {
            word(g, s, 67, 54 + k * 19, 12, 119, ink, regular);
            pen(g, "#9b7662", "M142 " + (53 + k * 19) + "h128", 0.69);
          }
        }
      },
      i === 2 ? 145 : 314,
    );
  }
  // Sweet Dreams’ six tall chalk panels hang in a line above the flags.
  const chalk = [
    ["STEP ONE", "HOT", "COLD", "FROZEN"],
    ["STEP TWO", "PICK A FLAVOUR", "MILK TEA", "FRUIT"],
    ["STEP THREE", "PERSONALIZE", "SUGAR", "TOPPINGS"],
    ["SPECIALTY DRINKS", "KYOTO MILK TEA", "TARO MILK TEA", "MILK TEA"],
    ["LOOSE LEAF TEA", "BLACK", "GREEN", "OOLONG"],
    ["FOOD MENU", "GRILLED CHEESE", "SNACKS", "DESSERTS"],
  ];
  for (const [i, list] of chalk.entries()) {
    panel(
      85.978 + i * 0.875,
      H + 2.861,
      -10.779,
      0.79,
      1.191,
      0,
      175,
      270,
      (g: CanvasRenderingContext2D) => {
        tile(g, 175, 270, "#271f20");
        if (i < 3) pen(g, "#ece0d1", "M2 6H111L102 16L111 29H2Z");
        word(
          g,
          list[0],
          i < 3 ? 53 : 85,
          18,
          16,
          i < 3 ? 93 : 165,
          i < 3 ? ink : milk,
        );
        for (let j = 0; j < 3; j++) {
          const y = 48 + j * 73;
          word(g, list[j + 1], 76, y, 15, 134, white, regular);
          for (let k = 0; k < 6; k++) {
            const h = y + 11 + k * 7;
            g.fillStyle = "#ded5c6c6";
            for (let m = 0; m < 4; m++)
              g.fillRect(
                11 + m * 24,
                h,
                14 + 7 * Math.sin(i + j + k * m + 1),
                2.67,
              );
            g.fillRect(136, h, 10, 2.59);
            g.fillRect(151, h, 12, 2.59);
          }
        }
      },
      182,
    );
  }
  panel(
    88.904,
    H + 1.944,
    -10.728,
    0.553,
    0.347,
    0,
    99,
    68,
    (g: CanvasRenderingContext2D) => {
      word(g, "ORDER", 50, 19, 24, 91, milk);
      word(g, "HERE", 50, 47, 24, 88, milk);
    },
    117,
  );
}
function northMenus(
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
  ) => ReturnType<typeof repeatPanel>,
) {
  // Harvey's overhead boards reflect the dog-leg at the topping station.
  const list = [
    "Flame-grilled",
    "Angus",
    "Original",
    "Chicken",
    "Fries",
    "Drinks",
  ];
  for (const [i, x] of [
    60.434, 61.47, 62.527, 63.573, 64.642, 65.576,
  ].entries()) {
    panel(
      x,
      H + 2.296,
      -13.351,
      0.939,
      0.878,
      0,
      175,
      165,
      (g: CanvasRenderingContext2D) => {
        tile(g, 175, 165, i === 0 ? "#231a17" : "#f3efe5");
        const c = i === 0 ? white : ink;
        word(g, list[i].toUpperCase(), 88, 19, 21, 157, c);
        pen(g, "#cf682d", "M14 35H162", 2);
        if (i < 4) {
          burger(g, 27, 48, 1.069);
          word(g, "HARVEY’S", 82, 150, 14, 131, "#d55224");
        }
        if (i === 4) {
          meal(g, 88, 85, 60, 0);
          word(g, "POUTINE", 88, 145, 16, 147, ink);
        }
        if (i === 5)
          for (const [j, x] of [13, 62, 114].entries()) {
            cup(g, x, 58, 0.689, ["#d9431c", "#9a6642", "#efa940"][j]);
          }
      },
      205,
    );
  }
  for (const [i, v] of [-11.4, -12.392].entries()) {
    panel(
      60.029,
      H + 2.296,
      v,
      0.91,
      0.876,
      E,
      160,
      160,
      (g: CanvasRenderingContext2D) => {
        word(g, i ? "FLAME" : "CANADIAN", 80, 25, 24, 146, milk);
        burger(g, 17, 45, 1.113);
      },
      192,
    );
  }
  for (const v of [-2.243, -4.765]) {
    panel(
      60.045,
      H + 2.143,
      v,
      0.554,
      0.554,
      E,
      113,
      113,
      (g: CanvasRenderingContext2D) => {
        circle(g, 56, 56, 55, "#da692c");
        circle(g, 56, 56, 49, "#c95c26");
        word(g, "H", 56, 59, 83, 83, "#1a2336", serif);
      },
      162,
    );
  }
  const green = ["#16332d", "#ecebe1", "#b3894f"];
  const cream = ["#f2e8cd", "#39251f", "#b57635"];
  const put = (
    x: number,
    y: number,
    v: number,
    w: number,
    h: number,
    t: string,
    a: string,
    b: string,
    c: string[],
  ) =>
    panel(
      x,
      y,
      v,
      w,
      h,
      0,
      340,
      204,
      (g: CanvasRenderingContext2D) => menuPair(g, c, t, [a, b]),
      256,
    );
  put(
    8.21,
    L + 2.11,
    -14.034,
    1.869,
    1.078,
    "H A K K A   N A T I O N",
    "Hakka noodles",
    "Chilli chicken",
    ["#18161a", white, "#fe8522"],
  );
  for (const [i, x] of [17.462, 18.971, 20.481, 21.973].entries()) {
    const [a, b] = [
      ["Samosa chaat", "Chole bhature"],
      ["Samosa", "Chaat"],
      ["Curry", "Thali"],
      ["Gulab jamun", "Sweets"],
    ][i];
    put(x, L + 2.471, -12.084, 1.363, 0.764, "indian sweet master", a, b, [
      "#541a27",
      "#ffe4bb",
      "#d99157",
    ]);
  }
  for (const [i, x] of [36.309, 37.886, 39.478].entries()) {
    const [a, b] = [
      ["Salmon", "Poké"],
      ["Bulgogi", "Bibimbap"],
      ["Poké", "Rice bowls"],
    ][i];
    put(x, L + 2.411, -9.764, 1.41, 0.853, "IZNA POKÉ PLUS", a, b, green);
  }
  for (const [i, x] of [48.405, 49.689, 50.932, 52.094].entries()) {
    panel(
      x,
      B + 2.646,
      -9.391,
      0.996,
      0.781,
      0,
      204,
      161,
      (g: CanvasRenderingContext2D) => {
        tile(g, 204, 161, i % 2 ? "#922121" : "#f3e7d5");
        word(g, "華 記 燒 臘", 102, 18, 19, 163, i % 2 ? milk : red);
        rice(g, 100, 81, 1.185, i);
        word(
          g,
          ["Roast duck", "Barbecue pork", "Roast pork", "Combo"][i],
          102,
          146,
          19,
          182,
          i % 2 ? milk : ink,
        );
      },
      216,
    );
  }
  for (const [i, x] of [55.872, 57.165, 58.458].entries()) {
    const [a, b] = [
      ["Koobideh", "Joojeh"],
      ["Barg", "Vaziry"],
      ["Soltani", "Lamb shank"],
    ][i];
    put(x, H + 2.49, -13.003, 1.19, 0.613, "KABOB HUT", a, b, cream);
  }
  for (const [i, x] of [67.241, 68.939, 70.633].entries()) {
    const [a, b] = [
      ["Bulgogi", "Mushroom stew"],
      ["Japchae", "Beef bibimbap"],
      ["Fried chicken", "Rice bowls"],
    ][i];
    put(x, H + 2.356, -13.896, 1.547, 0.903, "소 원    S O W O N", a, b, [
      "#f1e4cb",
      "#3f2520",
      "#bf4e2c",
    ]);
  }
}
// Photostrips in the long banquette at Sweet Dreams. Original two-tone
// silhouettes stand in for the people in the shop's photo collection.
function memoryWall(g: CanvasRenderingContext2D) {
  const paper = "#e3ded3",
    char = "#272329",
    grey = "#9a9997";
  tile(g, 890, 166, paper);
  const couple =
    "M3 28Q5 20 13 20V17C8 15 11 7 15 7Q22 7 20 15L18 19L24 22L28 19Q23 9 31 8Q37 9 35 15L33 19Q42 22 41 31L2 31Z";
  const group =
    "M2 27L9 17Q3 9 11 7Q18 8 14 17L17 21L21 15C11 5 31 -1 28 12L25 16L29 21L32 18C29 9 39 8 39 16L37 20L44 27V32H3Z";
  const street =
    "M0 23L10 17V9L25 4L44 6V10H27V16H44V29H0ZM3 25L16 14V12H19V17L8 26Z";
  const party =
    "M0 28L6 17L13 15L13 11Q10 2 17 3Q24 4 18 14L23 17L28 14Q26 5 32 4Q40 5 34 14L40 20L45 19V29Z";
  const sequence = [
    couple,
    group,
    party,
    street,
    group,
    couple,
    party,
    street,
    group,
    party,
    street,
    group,
    party,
  ];
  for (const [j, y] of [1, 28, 53, 81, 110, 140].entries()) {
    let x = [0, -13, -29, -6, -17, -3][j];
    for (let i = 0; x < 890; i++) {
      const k = (j * 5 + i) % sequence.length;
      const w = [39, 44, 48, 29, 42, 30, 51, 47, 37, 44, 38, 49, 50][k];
      g.save();
      g.translate(x, y);
      g.scale(w / 45, [0.854, 0.79, 0.911, 0.941, 0.962, 0.92][j]);
      tile(g, 44, 30, [char, grey, paper, grey, "#464445"][k % 5]);
      g.fillStyle = k % 3 === 1 ? paper : grey;
      g.fillRect(8, 3, 13, 13);
      g.fillRect(26, 3, 11, 12);
      pen(g, k === 0 || k === 5 ? paper : char, sequence[k]);
      if (sequence[k] !== street)
        for (const X of [15, 31]) circle(g, X, 13, 3.7, k === 0 ? char : paper);
      g.restore();
      x += w;
    }
  }
}
function framed(
  g: CanvasRenderingContext2D,
  i: number,
  crane: (g: CanvasRenderingContext2D, c: string) => void,
) {
  tile(g, 119, 164, "#ebe6db");
  const c = [ink, "#6e674e", "#523122", "#c6964c"][i];
  if (i === 1) {
    circle(g, 60, 77, 42, c);
    circle(g, 60, 77, 40, white);
    pen(g, c, "M26 72Q77 6 85 64Q87 43 51 114L76 38", 2);
  } else if (i === 2) {
    pen(
      g,
      c,
      "M16 143C54 66 31 27 109 11 M23 134Q23 117 5 96 M33 106L66 97 M46 67Q59 43 89 51",
      2.5,
    );
    for (const [x, y] of [
      [38, 104],
      [32, 88],
      [66, 94],
      [73, 50],
      [91, 29],
      [91, 52],
      [104, 16],
      [18, 107],
    ]) {
      circle(g, x, y, 7, "#e7aea0");
      circle(g, x, y, 2.9, c);
    }
  } else {
    pen(
      g,
      c,
      i
        ? "M6 123Q40 117 62 137Q102 142 114 104Q94 154 26 150Z"
        : "M28 99C39 112 66 132 83 92Q94 103 89 113C77 126 51 124 28 99Z",
    );
    circle(g, 79, 46, 18, i ? "#b54e42" : "#c5a04c");
  }
  g.save();
  g.translate(18, 35 + i * 8);
  g.scale(1.15, 1.08);
  crane(g, c);
  g.restore();
}
function river(g: CanvasRenderingContext2D, w: number) {
  const sky = g.createLinearGradient(0, 0, 0, 122);
  sky.addColorStop(0, "#798fae");
  sky.addColorStop(0.62, "#e3d6c7");
  sky.addColorStop(0.72, "#a8a5a4");
  sky.addColorStop(1, "#8197b0");
  tile(g, w, 122, sky);
  const hills =
    "M-1 71L59 53L84 57L112 48L193 65L254 58L272 62L331 51L390 69L464 57L482 63L501 57L579 51L624 54L708 42L803 56L863 45L913 59L945 58L980 47L1077 47L1210 57V81H-1Z";
  const skyline =
    "M0 81L0 72H19V60H33V64H45V39H56V27H68V65H81V59H111V62H141V49H153V38H186V47H195V71H208V55H218V64H275V38H286V64H291V37H305V60H316V44H330V62H372V64H398V38H412V54H431V44H451V61H462V72H560V56H593V63H605V58H621V67H641V73H748V46H777V68H801V51H808V30H831V68H843V49H851V40H876V48H901V60H913V44H928V64H970V39H990V61H1020V41H1045V26H1053V53H1077V34H1104V67H1123V59H1157V55H1212V83Z";
  pen(g, "#778098", hills);
  pen(g, "#34384e", skyline);
  g.save();
  g.translate(0, 124);
  g.scale(1, -0.52);
  g.globalAlpha = 0.35;
  pen(g, ink, skyline);
  g.restore();
  pen(
    g,
    "#9c9286",
    "M461 77L722 62L765 71 M570 68L576 85 M698 63L702 82 M735 66V82",
    3,
  );
  for (let i = 0; i < 283; i++) {
    const x = (i * 47) % 1199;
    g.fillStyle = i % 3 ? "#f7dfbd91" : "#48547594";
    g.fillRect(x, 83 + ((i * 31) % 41), 10 + (i % 37), 1);
    if (i % 3) circle(g, x, 78, 1.15, milk);
  }
}
function wallArt(
  panel: (
    a: number,
    b: number,
    v: number,
    d: number,
    e: number,
    W: number,
    g: number,
    h: number,
    v8: (g: CanvasRenderingContext2D) => void,
    v9: number,
  ) => void,
  crane: (g: CanvasRenderingContext2D, c: string) => void,
) {
  for (const [j, v] of [-2.019, -5.667].entries()) {
    panel(
      22.642,
      L + 1.942,
      v,
      0.734,
      0.817,
      W,
      124,
      146,
      (g: CanvasRenderingContext2D) => {
        for (const a of [1, -1]) {
          g.save();
          g.translate(62, 73);
          g.scale(a, a);
          pen(g, "#872e30", "M-8 0Q-49 3 -45 -49C16 -55 28 -19 -8 0Z");
          pen(g, "#b58a3d", "M-9 -11Q-56 -19 -23 -39Q6 -31 -10 -11Z");
          pen(g, "#204439", "M11 -4Q28 -38 48 -13Q45 37 11 -4Z");
          g.restore();
        }
        circle(g, 62, 73, 19, j ? "#ca943d" : "#5c1b26");
        circle(g, 62, 73, 9, milk);
      },
      129,
    );
  }
  // Two portrait food cards and a larger grid, seen through the right
  // hand pane in the September 2026 BBQ House photo.
  for (const [j, v] of [-1.639, -2.711, -4.587].entries()) {
    panel(
      52.701,
      B + 1.743,
      v,
      j === 2 ? 1.393 : 0.719,
      j === 2 ? 1.419 : 1.164,
      W,
      140,
      180,
      (g: CanvasRenderingContext2D) => {
        tile(g, 140, 180, j === 2 ? "#561c19" : "#ede2bf");
        if (j === 2) {
          for (const [k, t] of ["叉燒", "燒鴨", "燒肉", "雙拼"].entries()) {
            const x = k % 2 ? 103 : 36,
              y = k < 2 ? 37 : 117;
            rice(g, x, y, 0.451, k);
            word(g, t, x, y + 32, 14, 56, milk);
          }
        } else {
          word(g, j ? "叉 燒" : "燒 鴨", 70, 29, 27, 108, red, serif);
          rice(g, 70, 90, 0.919, j);
          word(g, "華 記 燒 臘", 70, 155, 16, 121, red);
        }
      },
      182,
    );
  }

  panel(85.092, H + 2.017, -4.967, 8.177, 1.515, E, 890, 166, memoryWall, 981);
  for (const [i, v] of [-2.336, -4.194, -6.076, -7.912].entries())
    panel(
      85.23,
      H + 2.017,
      v,
      0.69,
      0.921,
      E,
      119,
      164,
      (g: CanvasRenderingContext2D) => framed(g, i, crane),
      132,
    );
  panel(
    41.145,
    L + 1.974,
    -2.602,
    4.92,
    1.739,
    W,
    580,
    202,
    (g: CanvasRenderingContext2D) => {
      for (const [i, x] of [
        167, 183, 207, 231, 252, 275, 298, 322, 355, 379, 402, 418,
      ].entries()) {
        const y = [27, 19, 19, 28, 17, 21, 25, 22, 23, 17, 21, 22][i];
        pen(g, milk, "M" + x + " 0V" + y, 1);
        bulb(g, x, y + 5, 9);
      }
      word(g, "I Z N A", 290, 58, 32, 147, milk, serif);
      pen(g, "#a84032", "M293 75H328V90H293Z");
      word(g, "POKÉ PLUS", 287, 82, 14, 81, milk);
      // Narrow single-line chalk lettering on the serving ledge.
      pen(
        g,
        "#eee0c4",
        "M149 105L155 165L167 112L177 165L186 105 M225 104L199 105V164H226M199 133H220M238 105L239 164H266M304 112C267 75 267 194 305 158 M327 104C303 103 309 168 327 166C351 166 348 100 327 104 M359 166V105L376 147L392 105L394 166 M438 105H409V165H438 M410 135H434",
        1.81,
      );
      pen(g, "#c7ba9a", "M465 47H549V136H465Z", 2);
      word(g, "LIVE", 506, 80, 13, 61, milk, plain);
      word(g, "SIMPLY", 506, 105, 13, 63, milk, plain);
      word(g, "Eat", 85, 79, 39, 92, "#ffb289", "italic @ Georgia,serif");
    },
    593,
  );
  // Opposite the brick ledge is the sepia strip above Harvey’s banquette.
  panel(
    65.954,
    H + 2.057,
    -5.521,
    10.784,
    1.637,
    W,
    1060,
    162,
    (g: CanvasRenderingContext2D) => {
      const shade = "#693e28",
        paper = "#d8b48d";
      tile(g, 1060, 162, paper);
      pen(
        g,
        shade,
        "M0 141L0 119H82V37L168 12H324L397 41H389V50H374V134H705V39H720V21H732V39H852V31H888V52H917V137H1060V142Z",
      );
      pen(
        g,
        paper,
        "M101 53H362V120H101Z M722 56H906V119H722Z M149 22H333V47H149Z",
      );
      for (const x of [
        115, 168, 189, 218, 244, 263, 290, 333, 752, 775, 807, 844, 879,
      ]) {
        pen(g, shade, "M" + x + " 52v86", 4);
        pen(g, shade, "M" + x + " 65l16 -6 M" + x + " 85l25 -16", 1);
      }
      word(g, "HARVEY’S", 241, 35, 27, 167, shade);
      word(g, "HARVEY’S", 540, 68, 72, 264, shade, serif);
      word(g, "SINCE   1959", 543, 112, 24, 230, shade);
      for (const [x, y] of [
        [79, 124],
        [350, 124],
        [692, 125],
        [931, 122],
      ]) {
        g.save();
        g.translate(x, y);
        pen(
          g,
          "#94715a",
          "M-64 14V-7L-30 -18L-12 -33L32 -32L50 -19L81 -11V14Z",
        );
        pen(g, paper, "M-22 -17L-8 -30H10V-17ZM14 -30H29L43 -17H14Z");
        for (const r of [-33, 54]) {
          circle(g, r, 12, 14, shade);
          circle(g, r, 12, 7, paper);
        }
        g.restore();
      }
    },
    893,
  );
  panel(
    71.516,
    H + 2.322,
    -5.848,
    11.18,
    1.144,
    W,
    1200,
    122,
    (g: CanvasRenderingContext2D) => river(g, 1200),
    986,
  );
  for (const v of [-3.304, -7.836])
    panel(
      53.151,
      H + 2.157,
      v,
      1.682,
      0.94,
      E,
      248,
      144,
      (g: CanvasRenderingContext2D) => {
        tile(g, 248, 144, "#e8dbba");
        pen(
          g,
          "#b1a888",
          "M-4 87L28 57L52 65L97 28L132 47L175 39L213 58L254 53V124H-5Z",
        );
        pen(g, "#988573", "M-3 106Q55 53 104 77T255 69V138H-3Z");
        for (const x of [11, 35, 59, 83, 107, 131, 155, 179, 203, 227]) {
          pen(g, "#cba573", "M" + x + " 96q0 -26 21 0v34h-21Z");
          pen(g, ink, "M" + (x + 5) + " 113q4 -17 12 0v17h-12Z");
        }
        pen(g, "#5c7775", "M2 130H245V143H2Z");
        if (v < -6) circle(g, 171, 32, 18, "#ce8852");
      },
      226,
    );
  panel(
    59.334,
    H + 1.904,
    -5.746,
    2.408,
    1.413,
    W,
    307,
    180,
    (g: CanvasRenderingContext2D) => {
      tile(g, 307, 180, "#c7b89b");
      for (const [x, y] of [
        [37, 34],
        [77, 75],
        [189, 39],
        [113, 55],
        [153, 93],
        [268, 78],
        [232, 39],
      ]) {
        pen(g, "#6e5238", "M" + (x - 12) + " 165V" + y + "l13 -11l11 12V165Z");
        pen(g, "#b09a77", "M" + x + " " + (y + 14) + "h10v96h-10Z");
      }
      pen(g, "#928167", "M0 172L83 144L224 151L310 131V180H-1Z");
    },
    307,
  );
  panel(
    75.062,
    H + 2.512,
    -11.155,
    5.84,
    0.431,
    0,
    580,
    47,
    (g: CanvasRenderingContext2D) => {
      tile(g, 580, 47, "#a71c38");
      word(g, "CAMPUS   PHARMASAVE", 290, 25, 37, 496, milk);
    },
    480,
  );
  for (const [x, v, w, a] of [
    [78.59, -3.529, 1.141, E],
    [79.854, -6.612, 1.319, 0],
  ])
    panel(
      x,
      H + 2.163,
      v,
      w,
      0.558 * w,
      a,
      160,
      90,
      (g: CanvasRenderingContext2D) => {
        tile(g, 160, 90, "#85a5ba");
        pen(g, milk, "M15 9H29V23H43V36H29V49H15V36H1V23H15Z");
        word(g, "Waterloo", 99, 22, 18, 96, ink);
        word(g, "Walk-In Clinic", 95, 42, 13, 102, ink);
        pen(g, "#184775", "M1 62H159V89H1Z");
        word(g, "Welcome", 80, 75, 14, 133, milk);
      },
      159,
    );
  panel(
    78.541,
    H + 1.964,
    -1.337,
    1.264,
    0.852,
    E,
    149,
    99,
    (g: CanvasRenderingContext2D) => {
      const sky = g.createLinearGradient(0, 0, 0, 99);
      for (const [i, t] of [
        "#382c6d",
        "#997aa5",
        "#fcc879",
        "#603b6c",
        "#392855",
      ].entries())
        sky.addColorStop(i / 4, t);
      tile(g, 149, 99, sky);
      circle(g, 47, 47, 10, "#ffeaa2");
      pen(g, "#422d51", "M0 46L22 52L49 56L79 50L127 46L150 39V57H0Z");
    },
    171,
  );
}
export function westMenus(
  panel: (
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
  stag: (g: CanvasRenderingContext2D, c: string) => void,
  crane: (g: CanvasRenderingContext2D, c: string) => void,
) {
  teaBoards(panel, stag);
  northMenus(panel);
  wallArt(panel, crane);
}
