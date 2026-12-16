import type { Material } from "three";
import type { repeatPanel } from "./repeat-panel.ts";
import type { Build } from "./build.ts";
import {
  strip,
  westRegisters,
  westWalls,
  cash,
  lowRow,
} from "./west-plaza-floor.ts";
import { shopPanels, word, pen, tile, relief, circle } from "./shop-panel.ts";
import { westPark } from "./west-parking.ts";
import { foodWindows, westMenus } from "./west-art.ts";
const milk = "#f7f0df",
  crimson = "#b21021",
  night = "#1b1c22";
const serif = "bold @ Georgia,serif";
function crane(g: CanvasRenderingContext2D, c: string) {
  // Folded paper, including the long left wing and two negative folds.
  pen(
    g,
    c,
    "M1 24L8 23L31 41L27 46L6 28Z M19 19L27 10L32 38L21 29Z M27 46L38 34L68 28L56 41L47 46Z M29 10L37 0L35 34L32 38Z M39 3L47 19L37 34Z M48 20L53 29L40 31Z",
  );
}
function teaAwning(g: CanvasRenderingContext2D) {
  const wash = g.createLinearGradient(0, 0, 0, 103);
  wash.addColorStop(0, "#8a7765");
  wash.addColorStop(0.37, "#d7c4ac");
  wash.addColorStop(1, "#ccb99f");
  tile(g, 590, 103, wash);
  for (let i = 0; i < 180; i++) {
    g.fillStyle = i % 2 ? "#7a553013" : "#ffcfa819";
    g.fillRect(
      1 + 516 * (0.5 + 0.5 * Math.sin(i * 0.29)),
      (i * 37) % 103,
      122,
      0.83,
    );
  }
  g.save();
  g.translate(14, 10);
  g.scale(1.56, 1.76);
  crane(g, night);
  g.restore();
  const ink =
    "M154 23C139 12 128 27 141 35S152 50 145 55Q140 59 137 55 M163 21Q159 86 175 32Q172 69 187 36Q195 16 186 22 M202 42Q224 26 212 24Q197 29 199 50Q205 63 221 41 M225 43Q248 28 235 25Q219 32 222 49Q225 63 246 39 M261 11L251 49Q256 55 266 45 M244 28L274 26 M295 43C289 23 313 17 309 34Q303 62 296 53Q290 48 310 35L317 9Q307 55 314 52L325 39 M329 25L327 52Q336 20 346 27 M353 43Q377 28 365 25Q350 29 349 49Q353 66 372 42 M392 29Q382 19 375 41C365 65 389 54 393 29Q388 72 405 40 M410 28L407 54Q429 0 422 54Q444 -5 439 51Q442 58 453 38 M476 24C460 13 450 29 464 37Q483 55 456 55";
  relief(g);
  g.save();
  g.translate(-9, -1);
  g.scale(1.21, 1.07);
  pen(g, night, ink, 5.9);
  g.restore();
  g.shadowColor = "transparent";
  word(g, "• t • e • a • s • h • o • p •", 355, 81, 22, 266, night, serif);
}
function clinic(g: CanvasRenderingContext2D) {
  tile(g, 552, 94, "#e5e8ed");
  pen(g, crimson, "M12 13H108M25 24H88L85 35M84 42V47", 3.1);
  pen(
    g,
    crimson,
    "M108 9H121L118 23H133L131 33H116L113 47H99L102 33H91L94 23H105Z",
  );
  word(g, "Waterloo", 308, 25, 45, 331, night, "italic 900 @ Arial");
  word(g, "Walk-In Clinic", 268, 69, 49, 510, night, "italic 900 @ Arial");
}
function pharmacy(g: CanvasRenderingContext2D) {
  tile(g, 564, 89, "#f3efe8");
  pen(g, crimson, "M13 10H391V79H13Z");
  word(g, "PHARMASAVE", 201, 46, 51, 364, milk, "900 @ Arial");
  word(g, "Campus", 466, 29, 30, 144, night);
  word(g, "Pharmacy", 472, 60, 29, 145, night);
}
function kabob(g: CanvasRenderingContext2D) {
  const stroke =
    "M17 21L17 92M19 67L48 43M23 64L50 92 M54 52C62 32 100 36 96 68L96 90C39 112 43 63 71 64L94 64 M104 34L124 34C173 34 145 64 119 60C164 57 174 101 117 95L111 95L111 34 M205 59Q164 33 163 78C168 122 229 92 205 59 M224 29L224 97C280 117 267 33 226 62 M55 109L55 169 M91 109L91 169 M55 132L91 132M182 109L232 109 M207 109L207 169";
  const edge =
    "M74 26C93 41 144 -2 176 14Q197 18 225 48Q183 4 145 27C115 38 83 39 74 26";
  const smile = "M110 119L121 116Q148 209 173 118L184 119Q151 222 110 119";
  g.save();
  g.translate(4, 4);
  g.shadowColor = "#28120f";
  g.shadowBlur = 7;
  pen(g, "#542a24", stroke, 15);
  pen(g, "#432a25", edge, 4);
  pen(g, "#281d1d", smile, 5);
  g.restore();
  pen(g, "#e0c1ae", stroke, 13.3);
  pen(g, "#a70b23", stroke, 11.5);
  pen(g, "#cc1533", edge, 3.75);
  pen(g, "#bd142c", edge);
  pen(g, "#f6e9d3", smile, 3.1);
  pen(g, "#344450", smile);
  for (const x of [133, 187]) {
    circle(g, x, 76, 12.3, "#bad5db");
    circle(g, x, 76, 10.7, "#1c2f3e");
    circle(g, x + 1, 73, 2.9, milk);
    circle(g, x + 5, 77, 1.1, milk);
  }
}
function stag(g: CanvasRenderingContext2D, c: string) {
  // Antlers extend past the light box. Keep the two outside branches
  // sufficiently wide for the lettering to read across the drive aisle.
  const left =
    "M49 50L30 37Q9 34 6 7Q11 21 22 23L21 4L26 18L30 12L28 28L43 35L36 14L41 2L40 20L44 23L47 14L48 31L54 45L57 38L57 57Z";
  const ear =
    "M54 58Q42 43 24 50Q34 66 47 65L42 73L48 86L47 101L39 111L57 125L60 74Z";
  for (const a of [1, -1]) {
    g.save();
    g.translate(a === 1 ? 0 : 120, 0);
    g.scale(a, 1);
    pen(g, c, left, 2.8);
    pen(g, c, left);
    pen(g, c, ear);
    pen(g, c, ear, 2);
    pen(
      g,
      "#a5a39b",
      "M46 67L55 72L50 76Z M36 54L47 58L43 59Z M54 82L53 95L51 97Z",
    );
    g.restore();
  }
  pen(g, c, "M52 49H68L64 88L71 103L61 127L49 99L56 76Z");
  pen(g, "#aaa8a0", "M55 91Q60 88 65 91L62 95L60 101L58 95Z");
}
function izna(g: CanvasRenderingContext2D) {
  tile(g, 386, 89, "#eceadc");
  pen(g, "#aa231b", "M12 31H87Q83 69 65 69L63 74H34V69Q16 65 12 31");
  pen(g, "#eab972", "M28 5L47 32M43 4L53 31", 3);
  word(g, "IZNA", 49, 40, 12, 52);
  word(g, "POKÉ", 49, 55, 13, 44);
  word(g, "IZNA POKE PLUS", 236, 36, 35, 279, "#b22524");
  word(
    g,
    "POKE BOWLS AND KOREAN RICE BOWLS",
    236,
    63,
    11,
    267,
    night,
    "@ Arial",
  );
}
function farah(g: CanvasRenderingContext2D) {
  word(g, "FARAH", 282, 45, 69, 255, "#e3e2e1", serif);
  word(g, "FOODS", 512, 54, 48, 175, "#e3e2e1", serif);
  for (const x of [74, 676]) {
    g.beginPath();
    g.ellipse(x, 45, 63, 31, 0, 0, 7);
    g.fillStyle = "#e6e7ea";
    g.fill();
  }
  word(g, "24 Hrs", 74, 47, 28, 108, night);
  word(g, "7 Days a", 675, 39, 23, 100, night);
  word(g, "Week", 681, 58, 16, 81, night);
}
function hakka(g: CanvasRenderingContext2D) {
  relief(g);
  for (let [i, s] of ["HAKKA", "NATION"].entries()) {
    g.save();
    g.translate(i ? 298 : 18, 52);
    for (let j = 0; j < s.length; j++) {
      g.save();
      g.translate(j * (i ? 48 : 45), -3 * Math.sin(j * 2.9));
      g.rotate(-0.1 + 0.15 * Math.sin(i + j * 2));
      word(g, s[j], 23, 0, 73, i ? 53 : 48, "#e7e9ee", "900 @ Arial");
      g.restore();
    }
    g.restore();
  }
  pen(g, "#edac45", "M267 9L255 83 M281 9L267 83 M239 45L299 45", 6);
}
function bank(g: CanvasRenderingContext2D) {
  word(g, "BMO", 83, 51, 43, 123, "#f0eee5", serif);
  circle(g, 189, 49, 35, "#c31526");
  pen(
    g,
    "#ece7e6",
    "M163 54L174 41L187 53L200 41L214 54L214 46L201 33L187 44L175 32L163 45Z",
  );
  word(g, "Cash ATM", 342, 55, 45, 201, milk, "@ Arial");
}
function royal(g: CanvasRenderingContext2D) {
  g.strokeStyle = "#b4323e";
  g.lineWidth = 4;
  for (const r of [64, 58]) {
    g.beginPath();
    g.arc(70, 70, r, 0, Math.PI * 2);
    g.stroke();
  }
  // Palm shaped crest over the covered entrance.
  pen(
    g,
    "#b4323e",
    "M68 119Q74 72 52 51Q57 39 71 47Q84 29 94 41L80 49Q108 32 105 56L87 60Q111 65 109 77L88 71M65 48Q48 22 38 36L54 44Q27 39 30 58L50 52Q24 59 33 74L56 61M41 93Q36 109 55 104L51 92Q61 112 60 92M82 101L84 78Q101 73 97 89L83 87",
    3.4,
  );
}
function topSigns(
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
  panel(87.637, 5.788, 2.052, 5.276, 0.918, 0, 590, 103, teaAwning, 1024);
  panel(81.524, 5.828, 2.069, 5.439, 0.92, 0, 552, 94, clinic, 768);
  panel(74.929, 5.821, 2.07, 5.777, 0.891, 0, 564, 89, pharmacy, 768);
  panel(
    68.95,
    5.793,
    2.075,
    5.152,
    0.799,
    0,
    490,
    74,
    (g: CanvasRenderingContext2D) => {
      relief(g);
      word(g, "SOWON", 140, 40, 47, 230, "#ffe8c9", "900 @ Arial");
      word(g, "소 원", 376, 39, 40, 141, milk);
      word(g, "✦", 280, 37, 46, 39, "#ffc469");
    },
  );
  panel(
    62.972,
    5.854,
    1.991,
    5.433,
    0.913,
    0,
    561,
    96,
    (g: CanvasRenderingContext2D) => {
      const font = "900 81px Arial";
      relief(g);
      g.font = font;
      g.lineWidth = 6;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.strokeStyle = "#a3a29e";
      g.strokeText("HARVEY’S", 280, 50, 531);
      word(g, "HARVEY’S", 280, 50, 81, 531, "#ce4416", "900 @ Arial");
    },
    768,
  );
  panel(55.738, 7.092, 2.254, 3.242, 1.982, 0, 275, 176, kabob, 768);
  panel(
    56.041,
    5.746,
    2.207,
    4.424,
    0.789,
    0,
    464,
    78,
    (g: CanvasRenderingContext2D) => {
      relief(g);
      word(g, "Persian Cuisine", 229, 41, 56, 451, "#e4e8ec");
    },
  );
  panel(
    50.237,
    5.174,
    2.168,
    4.439,
    0.85,
    0,
    497,
    96,
    (g: CanvasRenderingContext2D) => {
      tile(g, 497, 96, "#f7f2e5");
      word(
        g,
        "華 記 燒 臘",
        173,
        52,
        64,
        305,
        crimson,
        "bold @ Kaiti SC,STKaiti,serif",
      );
      word(g, "Waterloo", 405, 31, 30, 143, crimson);
      word(g, "BBQ House", 405, 66, 30, 147, crimson);
    },
    768,
  );
  panel(
    45.627,
    5.207,
    2.215,
    2.57,
    0.838,
    0,
    349,
    121,
    (g: CanvasRenderingContext2D) => {
      relief(g);
      word(g, "THE ALLEY", 174, 48, 59, 306, night, "@ Arial");
      g.shadowColor = "transparent";
      word(g, "It’s time for tea", 229, 97, 18, 161, night, "@ Arial");
    },
  );
  panel(
    43.931,
    5.182,
    2.307,
    1.49,
    1.502,
    0,
    120,
    130,
    (g: CanvasRenderingContext2D) => {
      relief(g);
      stag(g, night);
    },
    384,
  );
  for (const d of [-1, 1])
    panel(
      47.537 + 0.111 * d,
      5.178,
      2.449,
      0.591,
      0.609,
      (d * Math.PI) / 2,
      120,
      130,
      (g: CanvasRenderingContext2D) => stag(g, night),
      192,
    );
  panel(38.203, 5.182, 2.062, 3.581, 0.832, 0, 386, 89, izna);
  panel(31.894, 5.166, 2.048, 7.154, 0.875, 0, 749, 92, farah, 1024);
  panel(
    25.892,
    5.157,
    2.043,
    4.824,
    0.836,
    0,
    482,
    84,
    (g: CanvasRenderingContext2D) => {
      g.fillStyle = "#f1eee8";
      g.beginPath();
      g.roundRect(45, -20, 392, 122, 65);
      g.fill();
      word(g, "6ix", 159, 43, 53, 73, "#424146");
      word(g, "Vape", 260, 43, 53, 132, "#c16130");
    },
  );
  panel(
    17.883,
    5.198,
    2.058,
    8.101,
    0.886,
    0,
    810,
    88,
    (g: CanvasRenderingContext2D) => {
      word(
        g,
        "indian sweet master",
        405,
        34,
        73,
        786,
        "#c03440",
        "@ Georgia,serif",
      );
      word(g, "AUTHENTIC INDIAN FLAVOURS", 405, 72, 16, 387, "#ff9981");
    },
    1024,
  );
  panel(10.921, 5.941, 2.513, 1.317, 1.317, 0, 140, 140, royal, 312);
  panel(6.104, 5.167, 2.059, 5.701, 0.858, 0, 591, 89, hakka, 768);
  for (const [u, v, a] of [
    [-2.711, 0.539, 0],
    [0.556, -2.807, Math.PI / 2],
  ])
    panel(...loc(u, 5.048, v), 4.281, 0.758, cash.angle + a, 477, 99, bank);
}
function loc(x: number, y: number, z: number): [number, number, number] {
  const [u, v] = cash.point(x, z);
  return [u, y, v];
}
export function westShops(b: Build) {
  westWalls(b.walls);
  const panel = shopPanels(b, strip, westRegisters, 0);
  topSigns(panel);
  foodWindows((...args) => {
    const mesh = panel(...args);
    // Window paint and frost are visible in reverse from the dining room.
    // The two ATM displays are mounted to opaque cabinets.
    if (args[5] === 0) (mesh.material as Material).side = 2;
    return mesh;
  }, crane);
  panel(
    10.379,
    lowRow + 2.311,
    -2.471,
    2.562,
    0.521,
    -Math.PI / 2,
    591,
    89,
    hakka,
    419,
  );
  westMenus(panel, stag, crane);
  westPark(b, panel);
  const [x, z] = strip.point(...cash.point(-2.279, -2.034));
  b.actions.push({
    building: "ATM",
    x,
    y: lowRow,
    z,
    name: "Check balance",
    balance: true,
  });
}
