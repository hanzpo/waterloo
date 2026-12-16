import { byId } from "./places.ts";
import { word, pen, meal, circle, tile, relief } from "./shop-panel.ts";

const rice = "#f8ecd3",
  cream = "#fff6e0",
  black = "#211e1d",
  crimson = "#a2241f";
const script = "bold italic @ Georgia, serif",
  serif = "bold @ Georgia, serif";
const brush = "bold @ Kaiti SC, KaiTi, serif";

function bun(g: CanvasRenderingContext2D, x: number, y: number, d: number) {
  g.save();
  g.translate(x, y);
  g.scale(d / 100, d / 100);
  const skin = g.createRadialGradient(-15, -22, 4, 0, 2, 48);
  skin.addColorStop(0, "#fffdf0");
  skin.addColorStop(0.69, "#f8db9e");
  skin.addColorStop(1, "#ba5d23");
  pen(g, "#80361b", "M-44 5 Q-44 42 0 43Q45 41 43 4Z");
  pen(
    g,
    skin,
    "M-46 6Q-48 -17 -18 -27Q0 -40 17 -29Q51 -15 44 8C39 46 -44 43 -46 6Z",
  );
  pen(
    g,
    "#be7f49",
    "M-28 -9Q-11 -21 -3 -16L-9 8 M0 -15L13 4 M5 -20Q19 -16 27 -8 M-29 -17L-14 -20",
    2.4,
  );
  for (const [i, j] of [
    [-7, -13],
    [1, -21],
    [8, -18],
  ])
    circle(g, i, j, 3, "#4c6122");
  g.restore();
}

function posters(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  key: string,
) {
  const center = w / 2;
  const panel = g.createLinearGradient(0, 0, w, h);
  panel.addColorStop(0, cream);
  panel.addColorStop(0.58, "#e9b773");
  panel.addColorStop(1, "#a34020");
  tile(g, w, h, panel);
  const n = +key.at(-1)!;
  const title = ["老娘水煎包", "葱油饼", "招牌煎包"][n];
  if (w > h * 1.721) {
    word(
      g,
      title,
      center * 0.555,
      h * 0.37,
      h * 0.205,
      w * 0.478,
      black,
      brush,
    );
    word(
      g,
      "MOM’S",
      center * 0.54,
      h * 0.607,
      h * 0.13,
      w * 0.422,
      crimson,
      serif,
    );
    bun(g, w * 0.684, h * 0.483, 67);
    bun(g, w * 0.814, h * 0.65, 69);
    return;
  }
  word(g, title, center, h * 0.182, w * 0.171, w * 0.881, black, brush);
  word(
    g,
    n === 1 ? "SCALLION PANCAKE" : "PAN FRIED BUNS",
    center,
    h * 0.329,
    h * 0.083,
    w * 0.862,
    crimson,
  );
  g.save();
  g.translate(center, h * 0.742);
  g.scale(1, 0.68);
  circle(g, 0, 0, w * 0.491, "#50301c");
  circle(g, 0, 0, w * 0.422, "#ac6333");
  if (n === 1) {
    circle(g, 0, 0, w * 0.391, "#eab863");
    for (let i = 0; i < 23; i++) {
      g.rotate(2.238);
      circle(g, 3 + i, 1, i % 2 ? 1.965 : 2.411, i % 2 ? "#85611a" : "#567233");
    }
  }
  g.restore();
  if (n !== 1) {
    bun(g, center, h * 0.572, w * 0.482);
    bun(g, w * 0.293, h * 0.736, w * 0.514);
    bun(g, w * 0.683, h * 0.786, w * 0.517);
  }
}

function mountains(g: CanvasRenderingContext2D, w: number, h: number) {
  tile(g, w, h, "#fffaf5");
  for (let j = 0; j < 5; j++) {
    const v = h * (0.39 + 0.13 * j);
    const m = g.createLinearGradient(0, v - h * 0.127, 0, v + h * 0.173);
    m.addColorStop(
      0,
      ["#eee5dc", "#e6dbcf", "#e6dccc", "#ccc3b7", "#96877b"][j],
    );
    m.addColorStop(1, "#fffdf9");
    g.fillStyle = m;
    g.beginPath();
    g.moveTo(0, h);
    for (let i = 0; i <= 56; i++) {
      const x = (i * w) / 56;
      g.lineTo(
        x,
        v +
          h *
            (0.041 * Math.sin(i * 0.143 + j * 2) +
              0.011 * Math.sin(i * 0.599 - j) -
              0.058 * Math.max(0, Math.cos(i * 0.25 + 0.371 * j)) ** 4),
      );
    }
    g.lineTo(w, h);
    g.closePath();
    g.fill();
  }
  for (const [x, y, a] of [
    [14, 33, 0.48],
    [23, 29, 0.79],
    [27, 35, 0.76],
    [39, 21, 1],
    [45, 28, 0.49],
    [56, 14, 0.74],
    [62, 21, 1.1],
    [75, 15, 0.53],
  ]) {
    g.save();
    g.translate((x * w) / 100, (y * h) / 100);
    g.scale(a, a);
    pen(g, "#52463d", "M-4 0Q-2 0 0 2Q1 -1 4 -2Q1 1 0 4Z");
    g.restore();
  }
}

function harp(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  k: number,
  colour: string,
) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  pen(
    g,
    colour,
    "M-32 -39Q-9 -12 24 -33L32 -43L35 -35Q25 5 15 38L7 39Q-25 19 -27 -23Z",
    4,
  );
  pen(
    g,
    colour,
    "M-31 -37Q-9 -59 24 -33 M-16 3Q-24 -23 -13 -28M13 33Q24 -14 32 -35",
    3,
  );
  for (let i = 0; i < 8; i++) {
    const u = -17 + i * 5;
    pen(
      g,
      colour,
      "M" + u + " " + (-24 - 0.011 * u * u) + "V" + Math.min(33, 18 + u * 1.11),
      1.1,
    );
  }
  g.restore();
}

function pub(g: CanvasRenderingContext2D, w: number, h: number, key: string) {
  const green = "#1d4531",
    gold = "#e1be71",
    ink = "#242928";
  const mid = w / 2;
  switch (key) {
    case "molly": {
      relief(g);
      word(g, "Molly Bloom’s", mid, 30, 39, w * 0.971, "#f0e9da", serif);
      word(g, "Molly Bloom’s", mid - 1, 28, 39, w * 0.971, "#413730", serif);
      word(g, "Irish Pub", mid, 76, 31, w * 0.686, rice, script);
      word(g, "Irish Pub", mid - 1, 75, 31, w * 0.686, "#44342a", script);
      circle(g, mid - 48, 55, 11, "#8a261c");
      pen(g, gold, "M" + (mid - 37) + " 53h74", 2.4);
      return;
    }
    case "harp":
      tile(g, w, h, "#bfae95");
      harp(g, mid, 45, 0.879, ink);
      word(g, "IRISH PUB", mid, 91, 10, w * 0.83, ink, serif);
      return;
    case "number":
      word(g, "170", mid, 54, 82, w * 0.89, gold, serif);
      return;
    case "stage":
      tile(g, w, h, green);
      harp(g, mid, 31, 0.48, gold);
      word(g, "Molly Bloom’s", mid, 63, 23, w * 0.932, cream, serif);
      word(g, "LIVE MUSIC", mid, 84, 12, w * 0.85, gold);
      return;
    case "score":
      tile(g, w, h, "#437239");
      for (let i = 0; i < 6; i++) {
        g.fillStyle = "#54833f";
        g.fillRect((w * i) / 6, 0, w / 12, h);
      }
      g.lineWidth = 1.4;
      g.strokeStyle = rice;
      g.strokeRect(6, 7, w - 12, h - 14);
      g.strokeRect(6, 28, 19, 44);
      g.strokeRect(w - 25, 28, 19, 44);
      g.beginPath();
      g.arc(mid, 50, 13, 0, 2 * Math.PI);
      g.stroke();
      g.fillStyle = cream;
      g.fillRect(mid, 7, 1.4, 86);
      for (let j = 0; j < 14; j++)
        circle(
          g,
          21 + ((j * 19) % (w - 42)),
          24 + ((j * 23) % 59),
          2.613,
          j % 2 ? cream : "#b42118",
        );
      g.fillStyle = ink;
      g.fillRect(8, 8, 56, 12);
      word(g, "1   –   0", 34, 14, 9, 47, cream);
      return;
    case "photo":
      tile(g, w, h, rice);
      g.fillStyle = "#cebf95";
      g.fillRect(5, 5, w - 10, 90);
      g.fillStyle = "#4f503d";
      g.fillRect(5, 73, w - 10, 22);
      for (let i = 0; i < 8; i++) {
        const u = w * (0.08 + 0.117 * i),
          y = 26 + (i % 3) * 11;
        g.fillStyle = i % 2 ? "#686249" : "#7d6c50";
        g.fillRect(u, y, w * 0.107, 76 - y);
        g.fillStyle = "#e5d7b2";
        g.fillRect(u + 4, y + 6, 5, 11);
        g.fillRect(u + 4, y + 28, 6, 11);
      }
      return;
    default: {
      const wall = g.createLinearGradient(0, 0, w, 0);
      for (const [s, c] of [
        [0, "#92654e"],
        [0.274, "#357951"],
        [0.626, "#42914c"],
        [0.803, "#886428"],
        [1, "#22472f"],
      ] as [number, string][])
        wall.addColorStop(s, c);
      tile(g, w, h, wall);
      for (const [i, col] of [
        [0, "#7f241d"],
        [1, "#355238"],
        [2, "#ede6d9"],
        [3, "#527893"],
      ] as [number, string][]) {
        const u = 33 + 49 * i;
        g.fillStyle = col;
        g.fillRect(u, 7, 16, 36);
        g.fillRect(u - 12, 38, 41, 62);
        g.fillStyle = cream;
        g.fillRect(u - 10, 48, 37, 36);
        circle(g, u + 8, 66, 11, green);
        harp(g, u + 8, 66, 0.187, gold);
      }
      word(g, "Molly Bloom’s", mid, 28, 42, w * 0.372, cream, script);
      word(g, "FOOD AND BEVERAGE", mid, 59, 17, w * 0.398, cream);
      word(g, "SPECIALS DAILY", mid, 82, 18, w * 0.336, rice);
      for (const [x, col] of [
        [w * 0.744, black],
        [w * 0.806, "#d99622"],
      ] as [number, string][]) {
        g.fillStyle = col;
        g.fillRect(x - 22, 21, 44, 76);
        g.fillStyle = rice;
        g.fillRect(x - 24, 14, 48, 14);
        harp(g, x, 55, 0.36, gold);
      }
      circle(g, w * 0.912, 50, 45, green);
      harp(g, w * 0.912, 50, 0.787, gold);
      return;
    }
  }
}
function dishes(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  key: string,
) {
  const menu = key.startsWith("menu");
  if (menu) {
    const { store } = byId[key.slice(4)];
    tile(g, w, h, key === "menuMB" ? "#683824" : "#232320");
    const step = w / store.menu.length;
    store.menu.forEach(
      ({ title, cost }: { title: string; cost: any }, i: number) => {
        const x = step * (i + 0.5);
        if (i) {
          g.fillStyle = "#dac698";
          g.fillRect(x - step * 0.5, 11, 0.757, 77);
        }
        if (key === "menuMB") bun(g, x, 33, 57);
        else meal(g, x, 31, 30.8, i % 2);
        word(g, title, x, 66, 14.1, step * 0.899, cream);
        word(g, "$" + cost, x, 83, 12, step * 0.882, "#efab5f");
      },
    );
    return;
  }
  if (key === "wokmenu") {
    tile(g, w, h, "#e3cdaa");
    const cols = w > 170 ? 4 : 3;
    for (let i = 0; i < cols * 2; i++) {
      const x = (w * ((i % cols) + 0.5)) / cols,
        z = i < cols ? 21 : 68;
      meal(g, x, z, Math.min(22, w / (2.21 * cols)), i % 2);
      word(
        g,
        ["鸡肉", "牛肉", "米饭", "面条"][i % 4],
        x,
        z + 19,
        7.4,
        w / (1.34 * cols),
        black,
        brush,
      );
    }
    return;
  }
  const [c, a, name] = {
    spice: ["#881f24", "#ed9f3f", "DINE STINATION"],
    rice: ["#472515", "#d9a032", "黄焖鸡米饭"],
    grill: ["#552520", "#f2c561", "GRILLED"],
    chicken: ["#34201e", "#f2aa3b", "Baba Grill"],
    clouds: ["#952425", cream, "云尚米线"],
    smash: ["#f2e9d9", "#217874", "Slap Burgers"],
    fresh: ["#294525", "#d4da6f", "FRESH BURRITO"],
  }[key]!;
  tile(g, w, h, c);
  const wide = w > 165;
  if (wide) {
    meal(g, w * 0.14, 49, 46, 1);
    meal(g, w * 0.86, 49, 46, 0);
  } else meal(g, w * 0.5, 57, 46, 1);
  word(
    g,
    name,
    w * 0.5,
    wide ? 51 : 14,
    wide ? 37 : 17,
    w * (wide ? 0.514 : 0.926),
    a,
    key === "smash" ? script : serif,
  );
}

// Reference designs are drawn in a 100-unit-high space. The actual canvas
// dimensions are rounded for mobile, so derive the aspect at paint time.
export function marketPrint(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  key: string,
) {
  const w = (100 * W) / H,
    h = 100,
    mid = w / 2;
  g.scale(H / 100, H / 100);
  if (key.startsWith("menu")) return dishes(g, w, h, key);
  if (
    ["molly", "number", "patio", "stage", "photo", "score", "harp"].includes(
      key,
    )
  )
    return pub(g, w, h, key);
  if (["bun0", "bun1", "bun2"].includes(key)) return posters(g, w, h, key);
  switch (key) {
    case "MB":
      tile(g, w, h, "#992a24");
      bun(g, w * 0.063, 55, 104);
      word(g, "老娘水煎包", w * 0.321, 54, 69, w * 0.366, rice, brush);
      word(
        g,
        "Mom’s Pan Fried Bun",
        w * 0.745,
        51,
        53,
        w * 0.449,
        cream,
        serif,
      );
      return;
    case "bunlogo":
      word(g, "老娘水煎包", mid, 38, 46, w * 0.9, crimson, brush);
      word(g, "MOM’S PAN FRIED BUN", mid, 77, 23, w * 0.895, "#512e20");
      return;
    case "PX":
    case "phoenix":
      tile(g, w, h, "#263834");
      g.save();
      g.translate(w * 0.204, 47);
      pen(
        g,
        "#cec697",
        "M0 39L-41 -24Q-9 -18 0 6Q9 -18 41 -24ZM-11 -14L0 -37L11 -14L0 0Z",
      );
      g.restore();
      word(g, "PHOENIX", w * 0.596, 39, 52, w * 0.524, "#ded6a7", serif);
      word(g, "C A N N A B I S", w * 0.591, 78, 21, w * 0.493, rice);
      return;
    case "BG":
      tile(g, w, h, "#26181b");
      relief(g);
      word(g, "快烧美", w * 0.129, 48, 51, w * 0.221, "#ed8a45", brush);
      word(g, "Baba", w * 0.381, 58, 72, w * 0.217, "#ee4942", script);
      word(g, "B", w * 0.528, 53, 85, w * 0.165, "#f7c74b", script);
      word(g, "Grill", w * 0.676, 54, 68, w * 0.259, "#ef5148", script);
      word(g, "CHICKEN", w * 0.897, 76, 19, w * 0.147, "#e69a62");
      return;
    case "UCV":
      tile(g, w, h, "#a42021");
      g.fillStyle = cream;
      g.fillRect(8, 15, w * 0.134, 71);
      word(g, "U", w * 0.084, 52, 54, w * 0.113, "#174683", serif);
      word(g, "CONVENIENCE", w * 0.567, 52, 79, w * 0.803, rice);
      word(g, "CONVENIENCE", w * 0.567, 48, 79, w * 0.803, "#f7bd32");
      return;
    case "FB":
      tile(g, w, h, "#221e1c");
      circle(g, 48, 49, 41, "#639e25");
      circle(g, 48, 49, 34, "#e6ac2b");
      word(g, "Fresh", 48, 48, 25, 65, "#992921", script);
      word(g, "FRESH", w * 0.332, 34, 58, w * 0.318, "#9ecb48");
      word(g, "BURRITO", w * 0.735, 34, 58, w * 0.456, cream);
      word(
        g,
        "Burritos · Bowls · Tacos · Quesadillas",
        w * 0.483,
        78,
        21,
        w * 0.564,
        rice,
      );
      word(g, "MEXICAN GRILL", w * 0.867, 78, 17, w * 0.186, "#ec4a3c");
      return;
    case "SB":
      relief(g);
      word(g, "Slap Burgers", mid + 2, 57, 87, w * 0.957, "#29514e", script);
      word(g, "Slap Burgers", mid, 53, 87, w * 0.957, "#277a76", script);
      return;
    case "DSN":
      tile(g, w, h, "#212129");
      circle(g, 77, 51, 39, "#c84d28");
      circle(g, 77, 51, 32, cream);
      word(g, "DS", 77, 51, 32, 54, black, script);
      word(g, "DINE  STINATION", w * 0.566, 43, 46, w * 0.686, cream, serif);
      word(g, "INDIAN STREET FOOD", w * 0.57, 79, 16, w * 0.62, "#ec9837");
      return;
    case "YR":
      tile(g, w, h, black);
      pen(
        g,
        rice,
        "M14 15Q53 20 75 49Q92 79 138 50Q103 95 58 75L41 87L48 63L17 70L36 51Q-3 30 27 25Z",
      );
      word(g, "云 尚 米 线", w * 0.589, 34, 52, w * 0.681, "#ffead0", brush);
      word(g, "云 尚 米 线", w * 0.593, 31, 51, w * 0.681, "#cd4946", brush);
      word(
        g,
        "YUNSHANG RICE NOODLE",
        w * 0.593,
        77,
        26,
        w * 0.712,
        cream,
        serif,
      );
      return;
    case "YB":
      tile(g, w, h, "#271911");
      word(g, "黄焖鸡米饭", mid, 33, 53, w * 0.91, "#ffbf3e", brush);
      word(
        g,
        "YANG’S BRAISED CHICKEN RICE",
        mid,
        79,
        21,
        w * 0.945,
        "#f0be56",
        serif,
      );
      return;
    case "FV":
    case "counterfv":
      tile(g, w, h, "#18437e");
      word(g, "The Friendly Vapor", mid, 44, 63, w * 0.949, cream);
      g.fillStyle = rice;
      g.fillRect(w * 0.73, 81, w * 0.254, 9);
      return;
    case "FW":
      tile(g, w, h, "#f2eee3");
      g.fillStyle = crimson;
      g.fillRect(12, 8, 57, 85);
      word(g, "东方", 41, 51, 31, 50, rice, brush);
      word(g, "知味餐厅", w * 0.386, 51, 65, w * 0.514, crimson, brush);
      word(g, "Fantastic", w * 0.818, 32, 41, w * 0.312, black, serif);
      word(g, "WOK", w * 0.829, 75, 43, w * 0.236, black);
      return;
    case "open":
      tile(g, w, h, "#271e28");
      g.strokeStyle = "#6f77ff";
      g.lineWidth = 5;
      g.beginPath();
      g.ellipse(mid, 50, mid - 7, 43, -0.04, 0, 2 * Math.PI);
      g.stroke();
      word(g, "OPEN", mid, 54, 53, w * 0.686, "#ff5265", script);
      return;
    case "cash":
      tile(g, w, h, "#1f376d");
      word(g, "CHECKOUT", mid, 52, 63, w * 0.881, rice);
      return;
    case "hours":
      tile(g, w, h, "#f7f4e9");
      word(g, "HOURS", mid, 14, 11, w * 0.877, crimson);
      for (let i = 0; i < 7; i++) {
        g.fillStyle = black;
        g.fillRect(9, 27 + i * 9, 16, 3);
        g.fillRect(31, 27 + i * 9, 32, 3);
      }
      return;
    case "accessible":
      tile(g, w, h, "#2e5f9d");
      circle(g, 29, 16, 6, cream);
      pen(
        g,
        cream,
        "M29 23L34 47H48L57 67H61M31 33H44M24 36C2 46 14 83 41 66L46 60",
        4,
      );
      word(g, "P", mid, 85, 22, w * 0.71, cream);
      return;
    case "permit":
      tile(g, w, h, cream);
      word(g, "PRIVATE PROPERTY", mid, 18, 22, w * 0.92, black);
      word(g, "PARKING FOR", mid, 39, 16, w * 0.9, black);
      word(g, "PLAZA CUSTOMERS", mid, 58, 16, w * 0.91, black);
      g.fillStyle = "#22599a";
      g.fillRect(0, 71, w, 29);
      word(g, "ONLY", mid, 86, 22, w * 0.693, cream);
      return;
    case "mountain":
      return mountains(g, w, h);
    default:
      return dishes(g, w, h, key);
  }
}
