import type { repeatPanel } from "./repeat-panel.ts";
// Original window illustrations for 160 University. Dimensions stop just
// short of the aluminium stops on the glazing, including the two returns.
import { arcadeLevel as L, upperWalk as H } from "./court-floor.ts";
import { pen, circle, meal, word, tile } from "./shop-panel.ts";
const side = Math.PI / 2,
  paper = "#ffebc6",
  milk = "#fffaf2",
  ink = "#251918",
  rouge = "#aa2621",
  yellow = "#ffd051",
  type = "bold @ Georgia,serif",
  brush = "italic 900 @ Georgia,serif";
function openSign(g: CanvasRenderingContext2D) {
  tile(g, 174, 78, "#080714b9");
  g.shadowBlur = 10;
  g.shadowColor = "#6d83ff";
  pen(g, "#7375ff", "M7 39C7 0 167 0 167 39C167 78 7 78 7 39Z", 4);
  g.shadowColor = "#e10c1b";
  word(g, "OPEN", 87, 43, 37, 118, "#ff645b", "italic bold @ Arial");
}
function xiangWindow(g: CanvasRenderingContext2D) {
  const back = g.createLinearGradient(0, 0, 0, 480);
  back.addColorStop(0, "#291514");
  back.addColorStop(0.43, "#622322");
  back.addColorStop(1, "#2a1615");
  for (let j = 0; j < 5; j++) {
    g.save();
    g.translate(j * 204, 0);
    tile(g, 204, 480, back);
    g.beginPath();
    g.rect(0, 0, 204, 480);
    g.clip();
    if (j === 2) {
      tile(g, 204, 480, "#321f1b");
      for (let k = 0; k < 4; k++)
        word(g, "火锅川菜"[k], 97, 56 + k * 113, 95, 152, paper, type);
    } else {
      const q = j > 2 ? 0 : 1;
      g.save();
      g.translate(100, 205);
      g.rotate((j - 1.5) * 0.14);
      for (let i = 0; i < 15; i++) {
        const x = ((i * 73 + 52 * j) % 220) - 104,
          y = ((i * 39 + 76 * j) % 376) - 170;
        g.save();
        g.translate(x, y);
        g.rotate(i * 1.478);
        pen(
          g,
          i % 2 ? "#bd3225" : "#8e1c16",
          "M-27 4Q-31 -17 19-8C31-4 27 12 17 12Q-17 18-27 4Z",
        );
        pen(g, "#e7987e", "M-17 8L-13 -7M-4 10L0 -7M10 9L15 -4", 2);
        g.restore();
      }
      g.scale(1, 1.21);
      meal(g, j === 0 ? 42 : -7, -75, j === 4 ? 117 : 102, q);
      meal(g, j === 3 ? 6 : 23, 78, 110, 1);
      g.restore();
      pen(g, "#121014bc", "M0 0H204V29H0Z");
      word(
        g,
        ["麻辣牛肉", "重庆火锅", "", "香辣鱼", "番茄锅"][j],
        99,
        15,
        18,
        124,
        milk,
        type,
      );
      pen(g, "#f4db77", "M0 386H204V456H0Z");
      pen(g, "#4bc3cb", "M0 416H204V457H0Z");
      word(g, "X I A N G    H O T P O T", 104, 402, 15, 181, ink, type);
      word(g, "香 满 楼   ·   川 菜", 104, 436, 20, 156, ink, type);
    }
    pen(g, "#251a14", "M0 0V480 M203 0V480", 8);
    g.restore();
  }
}
function nuriGlass(g: CanvasRenderingContext2D) {
  const names = [
    "石锅拌饭",
    "铁板牛肉",
    "辣炒猪肉",
    "嫩豆腐汤",
    "牛仔骨",
    "泡菜锅",
  ];
  for (let i = 0; i < 6; i++) {
    g.save();
    g.translate(i * 221, 0);
    tile(g, 221, 169, "#38221c");
    g.beginPath();
    g.rect(0, 0, 221, 169);
    g.clip();
    g.save();
    g.translate(106, 104);
    g.rotate((i - 3) * 0.083);
    if (i === 1 || i === 2 || i === 4) {
      pen(
        g,
        "#eab77b",
        "M-109-39Q-104-59-76-56H78Q119-59 111-37L105 52Q98 63 58 64H-88Q-105 66-106 50Z",
      );
      g.scale(1.263, 0.94);
    }
    meal(g, 0, 0, 104, i % 2 === 0 ? 0 : 1);
    g.restore();
    const c = [
      "#62385c",
      "#d76828",
      "#bc2835",
      "#34424b",
      "#83283e",
      "#b03533",
    ][i];
    pen(g, c, "M0 0H221V29H0Z");
    for (let j = 0; j < 4; j++) {
      circle(g, 63 + j * 31, 15, 13, paper);
      word(g, names[i][j], 63 + j * 31, 16, 19, 23, ink, type);
    }
    pen(g, "#181314", "M0 0V170 M220 0V170", 5);
    g.restore();
  }
}
function windowPrint(g: CanvasRenderingContext2D, i: number) {
  const accent = [rouge, "#ef8c29", rouge, "#2d7583"][i % 4];
  tile(g, 145, 228, "#eee5d8");
  if (i === 2) {
    tile(g, 145, 228, "#69c7cd");
    word(g, "d spot", 73, 41, 37, 116, "#163b46");
    word(g, "DESSERTS", 73, 66, 13, 91, ink);
    for (const [j, t] of ["Crepes", "Waffles", "Cakes", "Milkshakes"].entries())
      word(g, t, 72, 103 + j * 27, 18, 105, milk, type);
  } else {
    word(g, ["LUNCH", "MENU", "", "TAKEOUT"][i], 72, 21, 22, 127, accent);
    meal(g, 71, 93, 82, i === 0 ? 1 : 0);
    for (let j = 0; j < 5; j++)
      pen(
        g,
        j % 2 ? ink : accent,
        "M12 " + (163 + 11 * j) + "h" + (j % 2 ? 112 : 95),
        3,
      );
  }
}
export function glazing(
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
) {
  for (const [x, z, a, h, w] of [
    [488.088, 99.817, 0, L, 0.565],
    [497.047, 99.824, 0, L, 0.58],
    [505.124, 99.814, 0, L, 0.654],
    [519.159, 99.818, 0, L, 0.697],
    [540.664, 99.818, 0, L, 0.671],
    [575.46, 85.29, side, H, 0.365],
    [575.465, 93.796, side, H, 0.661],
  ])
    panel(x, h + 1.866, z, w, w * 0.481, a, 174, 78, openSign, 150);
  // The red band stops at the Chongqing door and resumes in the next pane.
  panel(
    523.828,
    L + 0.984,
    99.816,
    5.566,
    0.584,
    0,
    783,
    85,
    (g: CanvasRenderingContext2D) => {
      tile(g, 783, 85, "#ae3522e6");
      for (const [i, t] of ["重", "庆", "我", "家"].entries())
        word(g, t, [44, 145, 637, 734][i], 39, 57, 64, ink, brush);
      word(
        g,
        "Y U M M Y   •   C H O N G Q I N G",
        390,
        44,
        23,
        338,
        "#752116",
        type,
      );
    },
    512,
  );
  panel(
    518.673,
    L + 1.091,
    99.817,
    1.351,
    1.958,
    0,
    145,
    228,
    (g: CanvasRenderingContext2D) => windowPrint(g, 0),
    194,
  );
  panel(512.312, L + 0.707, 99.811, 7.213, 0.951, 0, 1326, 169, nuriGlass, 896);
  panel(
    512.406,
    L + 1.499,
    99.813,
    1.553,
    0.702,
    0,
    199,
    85,
    (g: CanvasRenderingContext2D) => {
      g.shadowColor = ink;
      g.shadowBlur = 5;
      circle(g, 96, 24, 21, rouge);
      pen(g, yellow, "M84 30L110 5M90 34L116 8", 3);
      word(g, "Nuri Village", 98, 59, 31, 173, milk, brush);
      word(g, "한식   ·   KOREAN RESTAURANT", 98, 79, 9, 133, milk);
    },
    210,
  );
  panel(
    517.369,
    L + 1.172,
    99.814,
    0.415,
    2.076,
    0,
    86,
    377,
    (g: CanvasRenderingContext2D) => {
      tile(g, 86, 377, "#2d1716");
      for (let j = 0; j < 4; j++) meal(g, 40, 59 + j * 87, 57, j % 2);
    },
    113,
  );
  panel(
    527.473,
    L + 1.123,
    99.819,
    0.669,
    0.948,
    0,
    145,
    228,
    (g: CanvasRenderingContext2D) => windowPrint(g, 1),
    142,
  );
  // A short row of notices on the clinic's vestibule and board at D Spot.
  panel(
    533.842,
    L + 1.423,
    99.82,
    0.756,
    0.41,
    0,
    238,
    129,
    (g: CanvasRenderingContext2D) => {
      tile(g, 238, 129, "#f1e9d2");
      word(g, "AKKILA", 119, 36, 28, 168, "#275775", type);
      word(g, "DENTAL CLINIC", 119, 66, 20, 184, "#245170", type);
      word(g, "519 888 9989", 119, 100, 25, 180, rouge);
    },
    184,
  );
  panel(
    538.732,
    L + 1.209,
    99.819,
    1.124,
    1.956,
    0,
    145,
    228,
    (g: CanvasRenderingContext2D) => windowPrint(g, 2),
    245,
  );
  panel(
    543.948,
    L + 1.365,
    105.633,
    5.326,
    2.41,
    -side,
    1020,
    480,
    xiangWindow,
    896,
  );
  for (const [i, z] of [100.365, 101.327].entries())
    panel(
      543.953,
      L + 1.389,
      z,
      0.706,
      1.136,
      -side,
      145,
      228,
      (g: CanvasRenderingContext2D) => windowPrint(g, i),
      152,
    );
  panel(
    545.361,
    L + 1.345,
    108.344,
    2.619,
    2.439,
    0,
    413,
    393,
    (g: CanvasRenderingContext2D) => {
      tile(g, 413, 393, "#dec9a3");
      for (let i = 0; i < 7; i++) {
        pen(
          g,
          "#91231b",
          "M0 " + 56 * i + "q57 5 49 60 M413 " + 56 * i + "q-57 5-49 60",
          14,
        );
      }
      for (let j = 0; j < 212; j++)
        circle(g, (j * 107) % 412, (j * 37) % 393, 1 + (j % 3), "#532e1923");
      circle(g, 207, 152, 51, "#592c20");
      pen(g, rouge, "M159 153 Q212 116 251 154L224 194H186Z");
      word(g, "香 满 楼", 204, 242, 44, 222, "#351718", type);
      word(g, "X I A N G  H O T P O T", 207, 286, 14, 189, rouge, type);
    },
    370,
  );
  panel(
    575.454,
    H + 1.298,
    83.611,
    0.416,
    1.729,
    side,
    104,
    393,
    (g: CanvasRenderingContext2D) => {
      tile(g, 104, 393, "#ffd86f");
      for (let j = 0; j < 3; j++) {
        word(
          g,
          ["Kismet", "LUNCH", "DINNER"][j],
          52,
          34 + 119 * j,
          19,
          88,
          rouge,
        );
        meal(g, 53, 83 + 119 * j, 54, j % 2);
      }
    },
    110,
  );
  panel(
    575.471,
    H + 0.798,
    93.981,
    1.113,
    1.113,
    side,
    280,
    280,
    (g: CanvasRenderingContext2D) => {
      tile(g, 280, 280, "#e6f1e7cc");
      word(g, "青 蔬", 138, 74, 56, 176, "#16412d", type);
      word(g, "麻 辣 烫", 139, 147, 48, 215, rouge, type);
      word(g, "Q I N G    S H U", 140, 210, 19, 230, "#16412d");
      word(g, "H O T    P O T", 140, 240, 18, 216, rouge);
    },
    213,
  );
}
