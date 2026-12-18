import type { ShopPanel } from "./shop-panel.ts";
import { circle, pen, tile, word } from "./shop-panel.ts";
import { arcadeLevel as L } from "./court-floor.ts";
const east = Math.PI / 2,
  cocoa = "#412322",
  ice = "#fff8ec",
  raspberry = "#cf3268",
  logoBlue = "#23677c",
  bold = "900 @ Arial",
  brush = "italic bold @ Georgia,serif";
function spot(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.save();
  g.translate(x, y);
  g.scale(r, r);
  circle(g, 0, 0, 57, "#13262c");
  circle(g, 0, 0, 47, "#7ed1de");
  word(g, "d", -1, 2, 84, 92, "#201b27", bold);
  word(g, "spot", 145, 0, 83, 176, "#211b27", bold);
  g.restore();
}
function icing(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c: string,
) {
  g.save();
  g.translate(x, y);
  g.scale(w / 348, h / 64);
  pen(
    g,
    c,
    "M0 0H348V15C311 9 345 35 309 34S291 18 275 19S274 53 257 53S254 19 242 22S237 37 228 33S223 17 212 19S206 26 196 28S182 18 171 18S168 60 149 60S142 13 128 19S126 42 111 42S108 20 92 20S79 52 65 51S65 23 56 19S41 37 29 29S27 12 0 17Z",
  );
  pen(
    g,
    "#fff6",
    "M62 34Q60 46 65 47M144 35Q143 51 149 55M261 33Q262 42 259 47",
    2.4,
  );
  g.restore();
}
function tart(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  i: number,
) {
  g.save();
  g.translate(x, y);
  g.rotate(0.43 * i - 0.31);
  g.scale(r / 90, r / 108);
  g.shadowColor = "#51162999";
  g.shadowBlur = 9;
  g.shadowOffsetY = 7;
  circle(g, 0, 0, 104, ice);
  g.shadowColor = "transparent";
  circle(g, 0, 0, 90, "#f4debe");
  if (i % 3 === 0) {
    // Golden waffle squares in relief.
    circle(g, -1, 1, 83, "#da8836");
    for (let x = -48; x < 73; x += 23)
      for (let y = -50; y < 71; y += 23) {
        if (Math.hypot(x, y) > 64) continue;
        g.fillStyle = "#ffbd60";
        g.fillRect(x - 9, y - 9, 22, 22);
        g.fillStyle = "#b36226";
        g.fillRect(x - 6, y - 6, 14, 14);
      }
  } else {
    circle(g, -2, 2, 72, i % 3 === 1 ? "#a15538" : "#e3bd82");
    for (let j = 0; j < 95; j++) {
      const a = 2.3999 * j,
        d = Math.sqrt(j) * 6.72;
      circle(
        g,
        d * Math.sin(a),
        d * Math.cos(a),
        0.85 + (j % 6),
        ["#713620", "#8c4b25", "#8f2e33", "#ffd499", "#fff2ca"][j % 5],
      );
    }
  }
  for (const [u, v] of [
    [-49, -12],
    [10, 43],
    [44, -49],
  ]) {
    const grad = g.createRadialGradient(u - 11, v - 11, 2, u, v, 29);
    grad.addColorStop(0, ice);
    grad.addColorStop(1, i % 2 ? "#e088a0" : "#ddbfaa");
    circle(g, u, v, 29, grad);
  }
  pen(
    g,
    i % 2 ? "#a41f4b" : cocoa,
    "M-88-32Q56-94 44-77C39-65-87-13-79-9Q-71-5 52-46Q125-62-26 0C-169 58 106-33 82-10Q53 11-43 48Q-67 59 63 18Q88 11 9 57Q-31 80 81 38",
    5,
  );
  pen(g, "#fff5", "M-76-35Q45-99 48-78M-17 38Q88 13 56 22", 2);
  g.restore();
}
function mural(g: CanvasRenderingContext2D) {
  tile(g, 1344, 379, "#b3d64a");
  pen(g, "#f5de61", "M902 0H1344V379H967L1013 263Z");
  pen(g, "#b68bda", "M352 0H1023Q911 174 994 379H304Q398 264 352 0");
  pen(g, "#6cdfdb", "M1116 0H1344V379H1284Z");
  for (const [x, y, r, i] of [
    [28, 241, 161, 0],
    [158, 19, 135, 3],
    [472, 61, 79, 4],
    [937, 29, 64, 3],
    [1112, 298, 124, 2],
    [1304, 55, 144, 1],
    [382, 346, 94, 0],
    [878, 369, 117, 2],
  ])
    tart(g, x, y, r, i);
  for (let j = 0; j < 26; j++) {
    const x = 251 + ((j * 139) % 744),
      y = (j * 87) % 308;
    if (x > 410 && x < 888 && y < 265) continue;
    g.save();
    g.translate(x, y);
    g.rotate(j * 5);
    g.shadowColor = "#2f180aa1";
    g.shadowBlur = 6;
    g.shadowOffsetY = 5;
    if (j % 3 === 0) circle(g, 0, 0, 8, raspberry);
    else pen(g, j % 2 ? ice : cocoa, "M-13-12Q-7-17 12-12V11Q-1 16-12 11Z");
    g.restore();
  }
  for (const [x, y, t, f] of [
    [249, 207, "Chocolate", brush],
    [279, 257, "UNITE!", bold],
    [792, 42, "TANGO", bold],
    [761, 82, "MANGO", brush],
    [1082, 143, "This is", brush],
    [1099, 187, "goooood!", brush],
  ] satisfies [number, number, string, string][]) {
    g.save();
    g.translate(x, y);
    g.rotate(x === 249 || x === 279 ? -0.25 : 0.15);
    word(g, t, 0, 0, f === bold ? 48 : 35, 218, ice, f);
    g.restore();
  }
  spot(g, 549, 182, 1.467);
}
function target(g: CanvasRenderingContext2D) {
  tile(g, 181, 312, "#fcda73");
  pen(g, "#9ae2ef", "M0 0H181V127Q100 110 0 143Z");
  pen(
    g,
    "#f8b3d4",
    "M181 143C-10 161 64 185 105 221Q160 264 24 312H62C255 242-26 185 181 164Z",
  );
  pen(g, "#874279", "M0 194L22 163L45 194Z");
  for (const x of [32, 128, 155, 7]) {
    circle(g, x, 22 + 18 * Math.sin(x), 12, "#e2f7fe");
    circle(g, x + 14, 22 + 18 * Math.sin(x), 9, ice);
  }
  for (const [x, y, h] of [
    [24, 133, 9],
    [60, 168, 7],
    [128, 125, 6],
    [160, 269, 10],
    [42, 275, 11],
    [87, 226, 7],
    [22, 222, 11],
  ]) {
    pen(g, cocoa, "M" + x + " " + y + "l-4 25 m4-25l6 25", 1.5);
    for (let i = 0; i < 5; i++)
      circle(
        g,
        x,
        y,
        (1 - i * 0.187) * h,
        [raspberry, ice, logoBlue, ice, cocoa][i],
      );
  }
  word(g, "Desserts", 89, 39, 21, 121, raspberry, brush);
  word(g, "that hit", 97, 59, 18, 99, raspberry, brush);
  g.shadowColor = ice;
  g.shadowBlur = 5;
  spot(g, 40, 87, 0.508);
  pen(
    g,
    cocoa,
    "M161 125Q108 175 163 213M154 133L130 169L157 205M92 165L148 170",
    3,
  );
  pen(
    g,
    raspberry,
    "M85 164L97 161V170ZM136 168L142 163L153 164L147 170L152 176H140Z",
  );
}
function screens(g: CanvasRenderingContext2D) {
  const topics = [
    "Funnel Poutine",
    "Croffles",
    "Crepes",
    "Waffles",
    "Stuffed Cookies",
    "Iced Coffee",
    "Milkshakes",
  ];
  const swatches = [
    "#fcdbb5",
    "#bb8fd4",
    "#f8d7db",
    "#efda62",
    "#acd5e5",
    "#956449",
    "#d4edf7",
  ];
  for (let j = 0; j < 7; j++) {
    g.save();
    g.translate(j * 154, 0);
    tile(g, 154, 268, "#281e20");
    g.translate(4, 4);
    tile(g, 146, 260, swatches[j]);
    g.save();
    g.beginPath();
    g.rect(0, 0, 146, 260);
    g.clip();
    word(g, topics[j], 73, 29, 25, 134, j % 2 ? ice : raspberry, brush);
    if (j >= 5) {
      for (let i = 0; i < 3; i++) {
        g.save();
        g.translate(i * 41 + 32, 94);
        pen(g, [cocoa, "#deaf75", raspberry][i], "M-17-37H17L13 36H-13Z");
        pen(g, ice, "M-17-37Q-16-61 0-59Q14-62 17-37Q1-34-17-37Z");
        pen(g, "#f6dce1", "M2-53L-2 29", 2);
        g.restore();
      }
    } else tart(g, 88, 105, 61, j);
    for (let k = 0; k < 4; k++) {
      word(
        g,
        ["Chocolate", "Strawberry", "Caramel", "Cookie dough"][k],
        67,
        176 + k * 22,
        11,
        117,
        j === 5 ? ice : cocoa,
        bold,
      );
      pen(g, "#473437", "M18 " + (183 + k * 22) + "h99", 1);
    }
    g.restore();
    g.restore();
  }
}
export function dessertArt(panel: ShopPanel) {
  panel(
    537.584,
    L + 1.624,
    94.373,
    10.531,
    2.969,
    east,
    1344,
    379,
    mural,
    1088,
  );
  panel(543.623, L + 1.567, 98.987, 1.473, 2.993, -east, 181, 312, target, 244);
  panel(
    543.559,
    L + 2.286,
    95.285,
    5.998,
    1.459,
    -east,
    1078,
    268,
    screens,
    896,
  );
  panel(
    543.613,
    L + 2.194,
    90.947,
    2.356,
    1.283,
    -east,
    338,
    185,
    (g: CanvasRenderingContext2D) => {
      g.shadowColor = "#cffbff";
      g.shadowBlur = 13;
      pen(g, "#140d0d", "M9 39Q10 6 45 9H291Q328 10 328 40V118H9Z");
      icing(g, 9, 110, 319, 69, "#140d0d");
      g.shadowColor = "transparent";
      circle(g, 72, 67, 54, ice);
      circle(g, 72, 67, 48, logoBlue);
      word(g, "d", 72, 69, 81, 81, ice, bold);
      word(g, "spot", 223, 63, 83, 186, ice, bold);
      word(g, "D E S S E R T S", 260, 106, 14, 102, ice);
    },
    400,
  );
  panel(
    542.009,
    L + 1.225,
    95.449,
    2.629,
    0.383,
    -east,
    510,
    81,
    (g: CanvasRenderingContext2D) => icing(g, 0, 0, 510, 81, cocoa),
    328,
  );
  panel(
    541.681,
    L + 2.983,
    93.598,
    9.028,
    0.266,
    -east,
    1242,
    42,
    (g: CanvasRenderingContext2D) => {
      for (let x = 0; x < 1242; x += 207) icing(g, x, 0, 207, 42, cocoa);
    },
    704,
  );
}
