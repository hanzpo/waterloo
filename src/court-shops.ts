import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { panelsInside } from "./court-prints.ts";
import { glazing } from "./court-glass.ts";
import { dessertArt } from "./dessert-art.ts";
import { takeawayArt } from "./court-art.ts";
import { courtPaving } from "./court-parking.ts";
import {
  court,
  courtWalls,
  courtRegisters,
  fascias,
  arcadeLevel as L,
  upperWalk as H,
} from "./court-floor.ts";
import {
  shopPanels,
  circle,
  pen,
  word,
  relief,
  meal,
  tile,
} from "./shop-panel.ts";
const cream = "#fff8e9",
  coal = "#242124",
  serif = "bold @ Georgia, serif",
  block = "900 @ Arial, sans-serif";
const script = "italic bold @ Georgia,serif";
const side = Math.PI / 2;
function riceDog(g: CanvasRenderingContext2D) {
  tile(g, 460, 141, "#ebe8de");
  relief(g);
  g.save();
  g.translate(363, 11);
  g.rotate(-0.225);
  pen(
    g,
    "#211c1e",
    "M-4 62V107H5V62ZM-20 22C-20-8 21-8 21 22V60C21 89-20 89-20 60Z",
  );
  pen(g, "#cc5130", "M-15 22C-15-2 15-2 15 22V60C15 82-15 82-15 60Z");
  pen(g, "#402020", "M-6 20L5 26L-7 35L6 42L-7 52L4 59", 5);
  g.restore();
  word(g, "ChungChun", 204, 61, 49, 248, coal, script);
  for (const [x, c] of [
    [144, "#ff9b20"],
    [220, "#c72124"],
  ] as [number, string][]) {
    circle(g, x, 31, 14, c);
    circle(g, x, 31, 11, c === "#ff9b20" ? "#e97822" : "#db2925");
    pen(g, cream, "M" + (x - 6) + " 31l4 4 8-8", 3);
  }
  word(g, "RICE HOTDOG", 217, 97, 25, 191, "#b4261b", block);
}
function campusPizza(g: CanvasRenderingContext2D) {
  tile(g, 463, 144, "#fddd3f");
  g.save();
  g.translate(24, 2);
  g.rotate(-0.063);
  g.strokeStyle = "#fff7cc";
  g.lineWidth = 6;
  g.lineJoin = "round";
  for (const [x, h, t, w] of [
    [139, 69, "Campus Pizza", 271],
    [168, 109, "747-9888", 146],
  ] as [number, number, string, number][]) {
    word(
      g,
      t,
      x,
      h,
      h === 69 ? 51 : 29,
      w,
      "#7a2924",
      h === 69 ? script : block,
    );
    g.strokeText(t, x, h, w);
    relief(g);
    g.fillText(t, x, h, w);
  }
  g.restore();
  word(g, "Always Fresh Always Right", 369, 28, 16, 158, "#27403c", script);
  pen(g, cream, "M337 56H439V121H337Z");
  pen(g, "#2e2b20", "M337 56H439V121H337Z", 2);
  word(g, "OPEN", 388, 77, 20, 85, coal, block);
  word(g, "LATE", 388, 101, 21, 85, "#bb2b26", block);
  word(g, "☎", 93, 101, 24, 26, "#a21816");
}
function shinwa(g: CanvasRenderingContext2D) {
  tile(g, 652, 104, "#263d4b");
  pen(g, "#be3a32", "M6 7H646V98H6Z");
  word(g, "神和", 52, 52, 49, 78, coal, serif);
  for (const [d, c] of [
    [2, "#f5ceac"],
    [0, "#22262c"],
  ] as [number, string][])
    word(g, "Shinwa Asian Cuisine", 364 + d, 43 + d, 55, 527, c, serif);
  word(g, "S H I N W A", 145, 83, 13, 111, "#f1c397", serif);
  word(g, "L.L.B.O.", 579, 81, 16, 90, "#482328", serif);
}
function sandwich(g: CanvasRenderingContext2D) {
  tile(g, 882, 135, "#12863a");
  relief(g);
  // Linked arrows with the tips cut into the S and Y.
  pen(
    g,
    "#f9c22d",
    "M222 87H253Q260 87 255 80L234 63C219 50 228 31 242 31H281V48H247L269 66Q289 87 268 101H222V111L204 94L222 77ZM288 31H306V80Q306 86 314 86H324Q331 86 331 80V31H349V84Q349 102 330 102H306Q288 102 288 84ZM357 31H397C420 31 419 57 412 64C422 72 422 102 398 102H357ZM375 47V58H393Q399 58 399 53Q399 47 393 47ZM375 74V86H395Q401 86 401 80Q401 74 395 74Z",
  );
  pen(
    g,
    cream,
    "M427 31H445V82Q445 87 454 85V31H472V85Q481 87 481 82V31H499V83Q499 103 480 103H447Q427 103 427 83ZM507 102V51Q507 31 530 31H545Q566 31 566 51V102H548V80H525V102ZM525 63H548V53Q548 47 542 47H531Q525 47 525 53ZM574 31H592V50Q592 57 604 57Q615 57 615 50V42Q615 31 627 31H653V21L671 39L653 57V48H635V55Q635 71 614 75V102H595V75Q574 72 574 55Z",
  );
}
function nuri(g: CanvasRenderingContext2D) {
  tile(g, 738, 125, "#f3dd43");
  g.save();
  g.translate(63, 65);
  g.rotate(0.36);
  pen(g, "#351f3d", "M-36 -19Q-32 -42-4-27Q30 -43 37 -20L29 18L5 33L-23 22Z");
  circle(g, 3, 0, 26, "#bb5269");
  pen(g, "#343430", "M-16 -2L36-47M-20 5L43 -35", 4);
  g.restore();
  word(g, "Nuri Village", 266, 57, 58, 295, "#28294a", script);
  word(g, "한식", 162, 22, 14, 44, "#5d463b");
  word(g, "KOREAN   RESTAURANT", 267, 102, 14, 228, "#53382d");
  word(g, "누리", 472, 47, 37, 87, "#292847", block);
  word(g, "빌리지", 526, 85, 32, 110, "#292847", block);
  meal(g, 658, 61, 83, 1);
}
function clinic(g: CanvasRenderingContext2D) {
  tile(g, 539, 139, "#1172b3");
  pen(
    g,
    "#eff4e8",
    "M51 40Q21 13 28 65C35 111 46 121 50 83C52 61 61 60 62 84C70 122 88 93 87 68Q116 10 70 40Q55 48 48 37",
    5,
  );
  pen(g, "#ef5152", "M12 32L31 39L46 56L24 51Z");
  pen(g, "#f4ea50", "M43 82L55 63L65 79L74 64", 3);
  word(g, "Dental Clinic", 328, 54, 52, 382, "#f8f4da");
  word(g, "519 · 888 · 9989", 327, 103, 30, 312, cream);
}
function dessert(g: CanvasRenderingContext2D) {
  tile(g, 512, 102, "#443537");
  relief(g);
  circle(g, 52, 51, 47, cream);
  circle(g, 52, 51, 39, "#168aa0");
  word(g, "d", 50, 54, 75, 69, "#fff", block);
  word(g, "spot", 162, 54, 61, 138, "#fff", block);
  word(g, "D E S S E R T S", 364, 56, 38, 261, cream, block);
}
function xiang(g: CanvasRenderingContext2D) {
  const fade = g.createLinearGradient(0, 4, 0, 96);
  fade.addColorStop(0, "#671a22");
  fade.addColorStop(0.4, "#b61e27");
  fade.addColorStop(1, "#841121");
  pen(g, fade, "M44 5H466A42 44 0 0 1 466 93H44A42 44 0 0 1 44 5Z");
  pen(g, "#ebb17b", "M44 7H466A40 42 0 0 1 466 91H44A40 42 0 0 1 44 7Z", 1.2);
  relief(g);
  circle(g, 46, 49, 39, "#5f1c1b");
  pen(g, "#e45c43", "M15 60Q46 37 77 60L62 84H26Z");
  circle(g, 43, 37, 20, "#f6d7ad");
  pen(g, "#241815", "M19 40Q16 6 44 11Q75 14 65 43Q57 35 54 22Q38 40 19 40");
  pen(g, "#6e1a16", "M37 48Q44 54 50 48", 2);
  circle(g, 36, 39, 2, coal);
  circle(g, 52, 39, 2, coal);
  word(g, "香 满 楼", 252, 40, 61, 284, cream, serif);
  word(
    g,
    "X I A N G   H O T P O T   &   S I C H U A N   C U I S I N E",
    258,
    78,
    12,
    296,
    cream,
    serif,
  );
  word(g, "火锅", 433, 33, 21, 53, cream, serif);
  word(g, "川菜", 433, 61, 21, 53, cream, serif);
  pen(
    g,
    "#e79657",
    "M461 17Q481 21 486 49Q476 33 459 29 M452 84Q491 76 493 51L489 83",
  );
}
const lettering: Record<
  string,
  | (number | ((g: any) => void))[]
  | [number, number, (g: CanvasRenderingContext2D) => void, number?]
> = {
  CC: [460, 141, riceDog] as [
    number,
    number,
    (g: CanvasRenderingContext2D) => void,
  ],
  CP: [463, 144, campusPizza] as [
    number,
    number,
    (g: CanvasRenderingContext2D) => void,
  ],
  SW: [652, 104, shinwa],
  SUB: [882, 135, sandwich, 896],
  NV: [738, 125, nuri, 704] as [
    number,
    number,
    (g: CanvasRenderingContext2D) => void,
    number,
  ],
  YC: [
    462,
    88,
    (g: CanvasRenderingContext2D) => {
      tile(g, 462, 88, "#2f2226");
      word(g, "重 庆 我 家", 119, 47, 49, 214, cream, "italic @ Georgia,serif");
      word(g, "YUMMY", 329, 32, 24, 159, cream, script);
      word(g, "CHONG-QING", 342, 59, 23, 184, cream, script);
    },
  ],
  HG: [
    414,
    85,
    (g: CanvasRenderingContext2D) => {
      tile(g, 414, 85, "#f0ece6");
      word(g, "家", 23, 25, 32, 31, "#93353a", serif);
      word(g, "園", 23, 57, 32, 31, "#93353a", serif);
      word(g, "Home", 98, 25, 36, 109, "#8d2334", serif);
      word(g, "Garden", 113, 57, 36, 145, "#8d2334", serif);
      word(g, "Taste of Taiwan", 298, 27, 22, 175, "#897474", "@ Georgia");
      word(g, "台灣小吃", 302, 58, 31, 175, "#ad6260", serif);
    },
  ],
  AD: [539, 139, clinic],
  DS: [512, 102, dessert],
  DS2: [512, 102, dessert],
  KS: [
    485,
    86,
    (g: CanvasRenderingContext2D) => {
      tile(g, 485, 86, "#161b2c");
      word(g, "Kismet", 130, 45, 68, 225, cream, "italic 900 @ Arial");
      pen(g, "#e8ac37", "M83 24L90 12L99 23L91 32Z");
      word(
        g,
        "M O D E R N  I N D I A N  T A S T E",
        360,
        58,
        17,
        212,
        "#f6bd42",
        block,
      );
    },
  ],
  QS: [
    520,
    87,
    (g: CanvasRenderingContext2D) => {
      tile(g, 520, 87, "#d6dad6");
      relief(g);
      word(g, "青蔬", 71, 48, 56, 122, "#254037");
      word(g, "麻辣烫", 227, 48, 48, 152, "#b12c27");
      word(g, "Q I N G   S H U", 403, 35, 23, 176, "#1e3037", block);
      word(g, "HOT POT (MALATANG)", 403, 60, 15, 173, "#ba271c", block);
    },
  ],
};
export function courtShops(b: Build, data: Campus) {
  courtWalls(b.walls);
  const panel = shopPanels(b, court, courtRegisters, 0);
  const inside = (...args: any[]) => {
    const mesh = (panel as any)(...args);
    mesh.userData.range = 22.5;
    return mesh;
  };
  courtPaving(b, data, panel);
  takeawayArt(inside);
  dessertArt(inside);
  panelsInside(inside);
  glazing(panel);
  for (const [id, x, y, z, w, h, angle, d] of fascias) {
    const bump = d * 0.5 + 0.031;
    panel(
      x + Math.sin(angle) * bump,
      y,
      z + Math.cos(angle) * bump,
      w - 0.013,
      h - 0.013,
      angle,
      ...(lettering[id] as [any, any, any]),
    );
  }
  panel(541.573, 7.726, 105.426, 5.685, 0.978, -side, 512, 99, xiang);
  panel(542.177, 10.949, 105.523, 4.794, 0.894, 0, 512, 99, xiang);
  panel(
    577.862,
    8.914,
    101.163,
    3.759,
    1.39,
    side,
    360,
    127,
    (g: CanvasRenderingContext2D) => {
      relief(g);
      word(g, "SOUPER", 180, 29, 57, 317, "#f7e49b", block);
      word(g, "大  铜  锅", 180, 74, 32, 175, "#f3d880", serif);
      pen(g, "#f1dc8e", "M31 70H60L90 105H269L301 70H328", 5);
      word(g, "HOT POT & TEA", 180, 97, 15, 172, "#f0d794");
      word(g, "SOUP IT EVERY DAY", 180, 119, 11, 172, "#f0d794");
    },
  );
}
