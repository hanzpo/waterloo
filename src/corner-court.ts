import type { Material } from "three";
import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import { textures as t } from "./build.ts";
import {
  lowerRow,
  streetRow,
  lowerRegisters,
  upperRegisters,
} from "./corner-floor.ts";
import {
  shopPanels,
  circle,
  pen,
  meal,
  relief,
  tile,
  word,
} from "./shop-panel.ts";
import { marketPrint } from "./market-print.ts";
import { planWalls } from "./plan-walk.ts";
import { layers } from "./corner-walls.ts";
import { signs } from "./corner-signs.ts";
import { shopLot } from "./plaza-court.ts";

const chalk = "#f0ebe1",
  coal = "#222526",
  red = "#e4523d",
  orange = "#f79742",
  blue = "#1d3656",
  script = "bold italic @ Georgia, serif";
function specs(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  col: string,
) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  pen(
    g,
    col,
    "M-32 -5Q-23 -11 -6 -5L-3 -2L3 -2L6 -5Q23 -11 32 -5Q31 8 19 9Q7 11 4 0M-4 0Q-7 11 -19 9Q-31 8 -32 -5",
    2.6,
  );
  g.restore();
}
function paint(g: CanvasRenderingContext2D, W: number, H: number, key: string) {
  if (key.startsWith("menu") || key === "open" || key === "hours")
    return marketPrint(g, W, H, key);
  const w = (W * 100) / H,
    m = w / 2;
  g.scale(H / 100, H / 100);
  switch (key) {
    case "AK":
      relief(g);
      word(g, "AUNTY’S", 0.252 * w, 54, 80, 0.474 * w, red);
      word(g, "KITCHEN", 0.741 * w, 54, 80, 0.456 * w, chalk);
      return;
    case "CLK":
      relief(g);
      word(g, "Cluck Clucks", m, 36, 52, 0.943 * w, red, script);
      g.fillStyle = chalk;
      g.fillRect(w * 0.199, 69, w * 0.602, 23);
      word(g, "CHICKEN & WAFFLES", m, 81, 16, 0.55 * w, red);
      return;
    case "SP":
      relief(g);
      pen(g, "#ce6f45", "M13 15H62L41 81H31Z");
      pen(
        g,
        chalk,
        "M23 22L44 29L27 35L47 40L29 47L42 51L32 56M37 4V17M37 80V95",
        3,
      );
      word(g, "Shawerma", w * 0.399, 51, 73, w * 0.591, "#eee3c6");
      word(g, "Plus", w * 0.831, 52, 78, w * 0.243, "#6bb67b", script);
      return;
    case "lounge":
      word(g, "Hookah", w * 0.529, 34, 55, w * 0.726, "#89bf57", script);
      word(g, "HOUSE", w * 0.432, 78, 44, w * 0.621, red);
      return;
    case "dreamer":
      word(g, "Dreamer", m, 49, 74, w * 0.947, coal, script);
      return;
    case "halal":
      tile(g, w, 100, chalk);
      circle(g, m, 59, w * 0.44, "#64301a");
      word(g, "HALAL", m, 60, 14, w * 0.767, chalk);
      return;
    case "RF":
      word(
        g,
        "ROOSTERS",
        w * 0.589,
        39,
        58,
        w * 0.768,
        orange,
        "bold @ Georgia",
      );
      word(g, "Fried Chicken & More", w * 0.577, 79, 22, w * 0.704, chalk);
      circle(g, 47, 46, 41, "#ed9f28");
      pen(
        g,
        red,
        "M20 43Q22 18 32 24L31 10L42 18L53 6L56 18Q91 17 65 58L46 91L37 58Z",
      );
      circle(g, 36, 37, 4, coal);
      return;
    case "pizza":
      word(g, "STONE BAKED PIZZA", m, 53, 74, w * 0.919, chalk, script);
      return;
    case "round":
    case "medallion":
    case "power": {
      const tone =
        key === "medallion" ? "#9b3521" : key === "power" ? blue : "#cb5726";
      circle(g, m, 50, 49, coal);
      circle(g, m, 50, 45, chalk);
      circle(g, m, 50, 40, tone);
      word(
        g,
        key === "medallion" ? "TZ" : key === "power" ? "P" : "R",
        m,
        51,
        55,
        w * 0.701,
        chalk,
        script,
      );
      return;
    }
    case "UV":
      tile(g, w, 100, coal);
      specs(g, w * 0.103, 51, 1.317, chalk);
      word(
        g,
        "University Vision Centre",
        w * 0.569,
        53,
        55,
        w * 0.785,
        chalk,
        "bold @ Georgia",
      );
      return;
    case "TZ":
      tile(g, w, 100, coal);
      word(g, "Tandoori", w * 0.313, 54, 74, w * 0.536, "#ec6732");
      word(g, "Zaika", w * 0.778, 54, 74, w * 0.358, chalk);
      return;
    case "tower":
      relief(g);
      word(g, "POPEYE’S", m, 36, 71, 0.981 * w, blue, "900 @ Georgia");
      word(g, "SUPPLEMENTS", m, 83, 26, 0.816 * w, coal);
      return;
    case "PPS":
      tile(g, w, 100, blue);
      word(g, "POPEYE’S", m, 34, 73, 0.869 * w, chalk, "900 @ Georgia");
      word(
        g,
        "SUPPLEMENTS  LOWEST PRICES",
        m,
        83,
        19,
        0.802 * w,
        chalk,
        "bold italic @ Arial",
      );
      return;
    case "shelving":
      tile(g, w, 100, blue);
      word(
        g,
        "NUTRITION    •    SUPPLEMENTS    •    ACCESSORIES",
        m,
        53,
        47,
        w * 0.962,
        chalk,
      );
      return;
    case "frames":
      tile(g, w, 100, "#b9d3d7");
      for (let i = 0; i < 4; i++) {
        g.fillStyle = chalk;
        g.fillRect(0, 22 + 24 * i, w, 1.9);
        for (let j = 0; j < 10; j++)
          specs(
            g,
            ((j + 0.5) * w) / 10,
            14 + i * 24,
            0.419,
            [coal, "#783320", blue, "#8e6b36"][(2 * i + j) % 4],
          );
      }
      return;
    case "optical":
      word(g, "BEST VALUE OPTICAL", m, 21, 23, w * 0.911, chalk);
      specs(g, m, 48, 0.941, chalk);
      word(g, "EYE EXAMS", m, 81, 14, w * 0.729, chalk);
      return;
    case "eye":
      tile(g, w, 100, "#326182");
      specs(g, m, 35, 0.943, chalk);
      word(g, "VISION", m, 64, 17, w * 0.883, chalk);
      word(g, "CENTRE", m, 80, 14, w * 0.858, chalk);
      return;
    case "fitness": {
      tile(g, w, 100, "#163981");
      const n = w > 187 ? 5 : 1;
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) * w) / n;
        g.fillStyle = i % 2 ? "#28466e" : "#122454";
        g.fillRect(x - 17, 21, 34, 62);
        g.fillStyle = chalk;
        g.fillRect(x - 18, 15, 36, 8);
        g.fillStyle = i % 2 ? red : "#499cc2";
        g.fillRect(x - 17, 33, 34, 29);
        word(g, "SPORT", x, 49, 9, 29, chalk);
      }
      return;
    }
    default: {
      tile(
        g,
        w,
        100,
        key === "wings" ? "#ab2922" : key === "wrap" ? "#b53b29" : "#c86a2d",
      );
      word(
        g,
        key === "wings" ? "WINGS" : key === "wrap" ? "CHAAT" : "TANDOORI",
        m,
        17,
        18,
        w * 0.888,
        chalk,
        script,
      );
      meal(g, m, 59, Math.min(48, w * 0.484), key === "wrap" ? 1 : 0);
    }
  }
}

export function cornerCourt(b: Build, p: ReturnType<typeof ringPaving>) {
  planWalls(b.walls, layers);
  shopPanels(b, lowerRow, lowerRegisters, 0);
  shopPanels(b, streetRow, upperRegisters, 0);
  for (const [key, x, y, z, w, h, a] of signs) {
    const panel = b.panel(
      x,
      y,
      z,
      w,
      h,
      a,
      (g, W, H) => paint(g, W, H, key),
      w > 4 ? 448 : w > 1.3 ? 224 : 112,
    );
    (panel.material as Material).side = 0;
    (panel.material as Material).depthWrite = false;
    panel.renderOrder = 3;
  }
  // Lower lot and short west-facing row below the charcoal roof.
  shopLot(b, p);
  const l = lowerRow.point;
  for (let i = 0; i <= 12; i++) {
    const u = 1.452 + i * 2.696;
    p.line(l(u, 4.512), l(u, 9.764), 0.089, p.yellow, 0.036);
  }
  p.decal(
    ...l(32.441, 7.844),
    lowerRow.angle + Math.PI,
    1.318,
    1.522,
    2,
    0.041,
  );
  // Upper forecourt. The driveway opens only towards Phillip.
  p.slab(
    [
      [567.821, 122.179],
      [594.72, 121.953],
      [595.34, 126.625],
      [595.34, 135.311],
      [594.19, 136.382],
      [594.059, 141.063],
      [567.969, 141.075],
    ],
    t.road,
    0.015,
  );
  for (let i = 0; i <= 8; i++) {
    const x = 570.21 + 2.713 * i;
    p.line([x, 122.362], [x + 0.067, 127.691], 0.084, p.white, 0.036);
  }
  for (let i = 0; i <= 7; i++) {
    const x = 573.017 + i * 2.752;
    p.line([x, 134.897], [x + 0.046, 140.373], 0.083, p.yellow, 0.037);
  }
  p.decal(590.902, 136.076, Math.PI, 1.466, 1.583, 2, 0.042);
  p.curb(
    [
      [568.19, 139.722],
      [567.94, 123.178],
      [568.362, 122.427],
      [569.411, 122.083],
      [578.318, 122.049],
      [578.66, 122.048],
      [592.812, 121.994],
      [593.996, 122.429],
      [594.67, 123.017],
      [594.646, 125.205],
      [595.34, 126.625],
    ],
    1,
  );
  p.slab(
    [
      [570.336, 138.47],
      [570.758, 137.709],
      [571.511, 137.439],
      [572.388, 137.933],
      [572.833, 138.731],
      [572.91, 143.738],
      [570.385, 143.719],
    ],
    t.path,
    0.135,
  );
  // Short links from the two flights and the step-free corner to University.
  for (const [l, r, u, v] of [
    [577.65, 579.74, 577.819, 579.684],
    [584.13, 586.14, 584.251, 586.123],
    [592.19, 594.61, 591.713, 594.588],
  ]) {
    const end = l > 590 ? 156.517 : 157.728;
    p.slab(
      [
        [l, 160.38],
        [r, 160.38],
        [v, end],
        [u, end],
      ],
      t.path,
      0.043,
    );
  }
}
