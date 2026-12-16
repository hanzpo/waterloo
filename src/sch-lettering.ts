import type { Build } from "./build.ts";
import type { Edge } from "./types.ts";
import {
  FrontSide,
  PlaneGeometry,
  BufferGeometry,
  Float32BufferAttribute,
} from "three";
import { outlets } from "./directory.ts";

function text(
  g: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  size: number,
  width: number,
  ink: string,
  font = "Arial",
) {
  g.font = "bold " + size + "px " + font;
  g.fillStyle = ink;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const ratio = width / g.measureText(value).width;
  g.save();
  g.translate(x, y);
  g.scale(ratio, 1);
  g.fillText(value, 0, 0);
  g.restore();
}

// North window film. It sits just inside the three lights, behind the
// silver verticals, so the reflections and shadows still reach the glass.
function storeWindow(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 800, h / 460);
  g.fillStyle = "#161b26";
  g.fillRect(0, 0, 800, 460);
  g.fillStyle = "#ffc82f";
  g.beginPath();
  for (const [x, y] of [
    [140, 130],
    [234, 36],
    [331, 133],
    [424, 40],
    [589, 204],
    [496, 297],
    [398, 202],
    [306, 295],
  ])
    g.lineTo(x, y);
  g.fill();
  g.beginPath();
  g.arc(604, 128, 72, 0, 2 * Math.PI);
  g.fill();
  text(g, "STORE", 400, 381, 144, 462, "#e5e5e1");
}

// A painted monogram and type on the cheek beside the main flight.
function roundel(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 480, h / 480);
  g.translate(240, 240);
  for (const radius of [217, 152, 142]) {
    g.strokeStyle = radius === 142 ? "#dea71d" : "#1e2024";
    g.lineWidth = radius === 142 ? 12 : 3;
    g.beginPath();
    g.arc(0, 0, radius, 0, 2 * Math.PI);
    g.stroke();
  }
  for (const base of [0, Math.PI]) {
    [..."BLACK AND GOLD"].forEach((c, i) => {
      g.save();
      g.rotate(base + (i - 6.5) * 0.202);
      text(g, c, 0, -184, 38, c === "I" ? 10 : 24, "#1c2126");
      g.restore();
    });
  }
  text(g, "WATERLOO", 0, -82, 20, 145, "#111619");
  text(g, "W", 0, 19, 212, 223, "#191f25", "Georgia");
  text(g, "W", 0, 12, 178, 197, "#f2b609", "Georgia");
}

function welcome(b: Build) {
  const black = "#191c20";
  b.panel(187.32, 0.94, 330.292, 2.047, 2.047, 0, roundel, 432);
  b.panel(
    190.979,
    -0.882,
    330.045,
    5.093,
    0.968,
    0,
    (g, W, H) => {
      text(g, "WELCOME", W / 2, H * 0.53, H * 0.988, W * 0.974, black);
    },
    864,
  );
  // Project both halves of one word onto the offset wall faces.
  const left = 186.848,
    joint = 188.394,
    right = 195.703;
  for (const [a, bound, z] of [
    [left, joint, 330.293],
    [joint, right, 330.035],
  ]) {
    b.panel(
      (a + bound) / 2,
      -2.054,
      z,
      bound - a,
      1.432,
      0,
      (g, w, h) => {
        const span = (w * (right - left)) / (bound - a);
        text(
          g,
          "WARRIORS",
          span * 0.5 - (w * (a - left)) / (bound - a),
          h * 0.532,
          h * 1.158,
          span * 0.999,
          black,
        );
      },
      Math.ceil(125 * (bound - a)),
    );
  }
}

function codeBoard(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 256, h / 548);
  g.fillStyle = "#1c1f23";
  g.fillRect(0, 0, 256, 548);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = ["#fff0a9", "#ffdd64", "#ffcb05", "#edab00"][i];
    g.fillRect(64 * i, 0, 64, 18);
  }
  text(g, "UNIVERSITY OF", 119, 65, 20, 181, "#f1eeea");
  text(g, "WATERLOO", 125, 94, 29, 193, "#f1eeea");
  text(g, "SCH", 128, 181, 96, 209, "#ffcb05");
  for (const [i, s] of ["SOUTH CAMPUS", "HALL", "MAIN ENTRANCE"].entries())
    text(
      g,
      s,
      108,
      i === 2 ? 361 : 258 + 27 * i,
      19,
      [171, 59, 185][i],
      "#f1eeea",
    );
  text(g, "→", 129, 461, 82, 114, "#ffcb05");
}

function script(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  word: string,
  ink: string,
) {
  g.save();
  g.translate(0.48 * w, 0.505 * h);
  g.transform(1, -0.018, -0.115, 1, 0, 0);
  g.font =
    "italic bold " +
    0.865 * h +
    "px 'Brush Script MT', 'URW Chancery L', cursive";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.scale((0.93 * w) / g.measureText(word).width, 1);
  for (const [offset, c] of [
    [0.052 * h, "#361b1a"],
    [0.023 * h, "#921215"],
    [0, ink],
  ] as [number, string][]) {
    g.fillStyle = c;
    g.fillText(word, 0, offset);
  }
  g.restore();
}

function coffeeBar(b: Build) {
  const coffee = outlets.SCH[0];
  (
    b.panel(
      190.935,
      3.636,
      323.226,
      2.796,
      0.532,
      Math.PI,
      (g, w, h) => {
        script(g, w, h, coffee.name, "#ff252a");
      },
      640,
    ).material as any
  ).side = FrontSide;
  b.panel(
    194.363,
    2.863,
    320.522,
    1.237,
    1.392,
    Math.PI,
    (g, w, h) => {
      g.scale(w / 200, h / 225);
      g.beginPath();
      for (const [x, y] of [
        [100, 3],
        [122, 43],
        [145, 32],
        [138, 89],
        [168, 66],
        [173, 86],
        [196, 79],
        [186, 118],
        [197, 127],
        [146, 170],
        [153, 187],
        [105, 180],
        [105, 212],
        [95, 212],
        [95, 180],
        [47, 187],
        [54, 170],
        [3, 127],
        [14, 118],
        [4, 79],
        [27, 86],
        [32, 66],
        [62, 89],
        [55, 32],
        [78, 43],
      ])
        g.lineTo(x, y);
      g.closePath();
      g.lineWidth = 6;
      g.fillStyle = "#cd121b";
      g.strokeStyle = "#31181a";
      g.stroke();
      g.fill();
      g.translate(14, 75);
      script(g, 174, 82, "Tims", "#fffaee");
    },
    320,
  );
  b.panel(
    190.954,
    3.551,
    325.872,
    4.68,
    0.633,
    Math.PI,
    (g, w, h) => {
      const size = w / 4;
      g.fillStyle = "#292526";
      g.fillRect(0, 0, w, h);
      coffee.menu.slice(0, 4).forEach((item, i) => {
        g.save();
        g.translate(i * size, 0);
        g.fillStyle = i % 2 ? "#ededec" : "#c8e8f5";
        g.fillRect(4, 3, size - 8, h - 6);
        text(
          g,
          ["HOT COFFEE", "COLD DRINKS", "FRESH BAKERY", "TO SHARE"][i],
          size * 0.48,
          h * 0.213,
          h * 0.134,
          size * 0.515,
          "#9b1a21",
        );
        text(
          g,
          item.title,
          size * 0.51,
          h * 0.457,
          h * 0.184,
          size * 0.756,
          "#362829",
        );
        text(
          g,
          "$" + item.cost.toFixed(2),
          size * 0.49,
          h * 0.739,
          h * 0.173,
          size * 0.224,
          "#782326",
        );
        g.restore();
      });
    },
    1024,
  );
}

// Bend the type around the chest and cap. Keep the ink on the fabric
// even when the display is viewed from the side on the way to the café.
function jersey(
  b: Build,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  ink: string,
  legend: string,
  cap = false,
) {
  const radius = cap ? 0.139 : 0.269;
  const centre = cap ? 0.134 : 0.162;
  const map = b.panel(
    x - centre,
    y,
    z,
    width,
    height,
    -Math.PI / 2,
    (g, w, h) => {
      if (cap)
        return text(
          g,
          legend,
          w / 2,
          h * 0.51,
          h * 0.836,
          w * 0.926,
          ink,
          "Georgia",
        );
      text(g, "UNIVERSITY OF", w * 0.5, h * 0.144, h * 0.146, w * 0.566, ink);
      text(
        g,
        "WATERLOO",
        w * 0.5,
        h * 0.489,
        h * 0.486,
        w * 0.968,
        ink,
        "Georgia",
      );
      text(g, legend, w * 0.5, h * 0.862, h * 0.229, w * 0.339, ink, "Georgia");
    },
    cap ? 96 : 240,
  );
  (map.material as any).side = FrontSide;
  map.geometry.dispose();
  map.geometry = new PlaneGeometry(width, height, 10, 4);
  const p = map.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / radius,
      v = p.getY(i);
    p.setZ(
      i,
      (centre - 0.012) * (Math.sqrt(1 - u * u) - 1) -
        (cap ? 0.42 : 0.094) * Math.max(0, v),
    );
  }
  map.userData.range = 21;
}

function shopFront(b: Build) {
  const west = -Math.PI / 2;
  jersey(b, 190.619, 2.526, 318.628, 0.389, 0.185, "#fcf6de", "DAD");
  jersey(b, 190.597, 2.876, 318.628, 0.151, 0.051, "#fcf6de", "DAD", true);
  jersey(b, 190.278, 2.406, 317.705, 0.291, 0.129, "#f9bd32", "ALUM");
  jersey(b, 190.337, 2.308, 303.791, 0.363, 0.154, "#fff8ed", "MOM");
  jersey(b, 190.62, 2.603, 304.605, 0.35, 0.169, "#fbd648", "1957");
  b.sign(
    191.306,
    3.949,
    315.968,
    1.462,
    0.235,
    0,
    "WSTORE.CA",
    "#19191c",
    "#efede1",
  );
  b.sign(
    193.629,
    3.965,
    311.184,
    1.867,
    0.228,
    -west,
    "CHECKOUT",
    "#19191c",
    "#efede1",
  );
  b.panel(
    189.958,
    2.177,
    318.521,
    0.239,
    0.269,
    west,
    (g, w, h) => {
      text(g, "WITH LOVE", w * 0.5, h * 0.224, h * 0.108, w * 0.872, "#191b20");
      text(g, "FOR DAD", w * 0.5, h * 0.412, h * 0.109, w * 0.724, "#b16813");
      text(
        g,
        "W",
        w * 0.5,
        h * 0.736,
        h * 0.249,
        w * 0.251,
        "#292924",
        "Georgia",
      );
    },
    96,
  );
  b.panel(
    189.878,
    2.249,
    304.361,
    0.197,
    0.181,
    west,
    (g, w, h) => {
      text(g, "GIFTS", w * 0.5, h * 0.234, h * 0.272, w * 0.81, "#181921");
      text(
        g,
        "FOR EVERYONE",
        w * 0.5,
        h * 0.687,
        h * 0.117,
        w * 0.888,
        "#262921",
      );
    },
    96,
  );
  for (const [x, y, z, title, sub] of [
    [190.073, 2.141, 317.381, "ON US", "FREE GIFT WRAP"],
    [190.102, 2.264, 303.501, "NEW IN", "DRINKWARE"],
  ] as [number, number, number, string, string][]) {
    b.panel(
      x,
      y,
      z,
      0.159,
      0.145,
      west,
      (g, w, h) => {
        text(g, title, w / 2, h * 0.311, h * 0.206, w * 0.744, "#272930");
        text(g, sub, w / 2, h * 0.65, h * 0.105, w * 0.904, "#73493a");
      },
      96,
    );
  }
  for (const [z, title, body, small] of [
    [310.18, "SHOP ONLINE", "WSTORE.CA", "DELIVERY & PICKUP"],
    [311.18, "PAY HERE", "WATCARD", "WELCOME"],
    [312.18, "NEED A HAND?", "RETURNS", "ASK OUR TEAM"],
  ] as [number, string, string, string][]) {
    b.panel(
      189.057,
      2.746,
      z,
      0.62,
      0.846,
      -west,
      (g, w, h) => {
        text(
          g,
          title,
          w * 0.5,
          h * 0.213,
          h * 0.065,
          w * 0.711,
          z === 311.18 ? "#fbf1de" : "#222629",
        );
        text(g, body, w * 0.5, h * 0.468, h * 0.098, w * 0.832, "#171819");
        text(g, small, w * 0.5, h * 0.612, h * 0.044, w * 0.782, "#2d3034");
        text(
          g,
          "W",
          w * 0.5,
          h * 0.828,
          h * 0.133,
          w * 0.162,
          "#d39719",
          "Georgia",
        );
      },
      176,
    );
  }
  b.sign(
    198.563,
    3.633,
    302.62,
    2.105,
    0.193,
    0,
    "CAMPUS COLLECTION",
    "#191b20",
    "#f5f2ec",
  );
  for (const [z, title] of [
    [304.957, "GIFTS  +  DRINKWARE"],
    [311.03, "SCHOOL SUPPLIES"],
    [319.697, "COURSE MATERIALS"],
    [324.137, "BOOKS"],
  ] as [number, string][])
    b.sign(201.976, 3.566, z, 2.187, 0.302, west, title, "#19181b", "#fff9e7");
  (
    b.panel(188.696, 2.53, 311.183, 2.923, 1.681, west, storeWindow, 544)
      .material as any
  ).side = FrontSide;
  for (const [z, word] of [
    [316.656, "ENTRANCE"],
    [305.747, "EXIT"],
  ] as [number, string][]) {
    b.panel(
      186.179,
      2.467,
      z,
      0.32,
      1.474,
      west,
      (g, w, h) => {
        g.fillStyle = "#191d22";
        g.fillRect(0, 0, w, h);
        [...word].forEach((c, i) => {
          text(
            g,
            c,
            w / 2,
            h * (0.5 + (i - (word.length - 1) / 2) * 0.116),
            w * 0.547,
            w * (c === "I" ? 0.145 : 0.407),
            "#ffcb37",
          );
        });
      },
      88,
    );
    b.panel(186.18, 3.795, z, 0.333, 0.193, west, storeWindow, 128);
  }
}

// The glazed meeting room shares its long whiteboard with the working
// side of the lab. Draw the small marker annotations on one surface.
function velocity(b: Build) {
  const N = Math.PI,
    E = N / 2;
  const black = "#141618",
    field = "#f6f5e9";
  b.sign(
    190.522,
    7.426,
    309.642,
    1.905,
    0.334,
    N,
    "VELOCITY    /    228",
    black,
    field,
  );
  b.sign(208.49, 7.431, 309.731, 1.824, 0.333, N, "VELOCITY", black, field);
  b.sign(186.315, 7.415, 321.716, 1.775, 0.33, -E, "VELOCITY", black, field);
  b.sign(208.531, 7.343, 322.696, 1.801, 0.229, N, "228A    MEETING ROOM");
  (
    b.panel(
      196.735,
      6.325,
      308.981,
      5.518,
      2.119,
      0,
      (g, w, h) => {
        g.scale(w / 960, h / 366);
        const pencil = "#343736",
          pen = "#263d86",
          red = "#a54239";
        g.font = "italic 19px cursive";
        g.lineCap = "round";
        g.lineWidth = 2.1;
        function draw(ink: string, ...points: number[][]) {
          g.strokeStyle = ink;
          g.beginPath();
          for (const [x, y] of points) g.lineTo(x, y);
          g.stroke();
        }
        function note(
          x: number,
          y: number,
          s: string,
          ink = pencil,
          r = -0.04,
        ) {
          g.save();
          g.translate(x, y);
          g.rotate(r);
          g.fillStyle = ink;
          g.fillText(s, 0, 0);
          g.restore();
        }
        note(70, 71, "THURS   /   demo", pen);
        draw(pen, [61, 83], [108, 82], [231, 78]);
        note(83, 122, "1    power", pencil, 0.023);
        note(86, 156, "2    mounts");
        note(83, 195, "3    bring cable!", red);
        note(87, 228, "4    dry run");
        draw(pen, [238, 166], [227, 147], [251, 106], [319, 104]);
        draw(pen, [309, 100], [321, 104], [308, 110]);
        draw(pencil, [363, 79], [478, 82], [486, 157], [362, 150], [363, 79]);
        note(374, 122, "base");
        draw(pencil, [485, 107], [573, 105], [566, 111]);
        draw(pencil, [470, 141], [549, 181], [662, 175]);
        draw(pencil, [585, 76], [680, 77], [677, 135], [582, 136], [585, 75]);
        note(596, 114, "demo");
        note(663, 187, "v2", red);
        draw(red, [646, 154], [702, 152], [705, 195], [647, 199], [644, 163]);
        draw(pen, [781, 73], [774, 284], [901, 284]);
        g.strokeStyle = pen;
        g.beginPath();
        g.moveTo(776, 272);
        g.bezierCurveTo(795, 241, 864, 250, 898, 88);
        g.stroke();
        note(814, 70, "users", pen);
        note(342, 289, "Friday →  Feedback", pen);
        draw(pen, [332, 301], [512, 297], [552, 300]);
        note(550, 263, "What did we miss?", pencil, 0.05);
      },
      672,
    ).material as any
  ).side = FrontSide;
}

function wayfinding(b: Build) {
  const north = Math.PI,
    east = north / 2;
  b.sign(153.87, 3.884, 321.978, 1.686, 0.321, east, "ARTS LECTURE HALL");
  b.sign(159.552, 3.864, 320.687, 1.881, 0.291, 0, "↑   ELEVATOR    /    123");
  b.sign(174.616, 3.972, 304.074, 2.03, 0.262, east, "↑    SECOND FLOOR");
  b.panel(
    176.398,
    2.687,
    306.335,
    1.629,
    0.826,
    north,
    (g, w, h) => {
      text(
        g,
        "SOUTH CAMPUS HALL",
        w * 0.5,
        h * 0.16,
        h * 0.146,
        w * 0.857,
        "#ffcd25",
      );
      for (const [i, line] of [
        "2    Student Success  /  The Write Spot",
        "2    Marketplace  /  Velocity",
        "1    W Store  /  Tim Hortons",
      ].entries())
        text(
          g,
          line,
          w * 0.49,
          h * (0.416 + 0.19 * i),
          h * 0.103,
          w * [0.895, 0.607, 0.669][i],
          "#fcf9ed",
        );
    },
    384,
  );
  b.sign(
    181.367,
    6.492,
    306.757,
    1.717,
    0.294,
    0,
    "THE WRITE SPOT",
    "#16161a",
    "#ffd836",
  );
  b.sign(
    188.473,
    6.477,
    303.283,
    2.148,
    0.322,
    -east,
    "WRITING & COMMUNICATION CENTRE",
    "#171719",
    "#ffce25",
  );
  b.sign(209.403, 6.302, 303.179, 1.346, 0.384, -east, "228F    WORKSHOPS");
  b.sign(
    189.147,
    7.127,
    307.75,
    1.705,
    0.281,
    east,
    "←  WRITING   /   DINING  ↑",
  );
  b.sign(
    189.085,
    7.127,
    307.75,
    1.705,
    0.281,
    -east,
    "BRIDGE   ↑       VELOCITY  →",
  );
  b.panel(
    179.201,
    6.664,
    303.242,
    1.894,
    1.243,
    -east,
    (g, w, h) => {
      text(
        g,
        "EVERY WRITER",
        w * 0.5,
        h * 0.196,
        h * 0.15,
        w * 0.744,
        "#49341b",
        "Georgia",
      );
      text(
        g,
        "HAS A STORY.",
        w * 0.5,
        h * 0.4,
        h * 0.117,
        w * 0.561,
        "#49341b",
        "Georgia",
      );
      text(
        g,
        "THE WRITE SPOT",
        w * 0.5,
        h * 0.765,
        h * 0.065,
        w * 0.459,
        "#241f1b",
      );
      text(
        g,
        "SCH   /   219",
        w * 0.5,
        h * 0.873,
        h * 0.049,
        w * 0.267,
        "#241f1b",
      );
    },
    320,
  );
  b.sign(173.866, 6.667, 299.811, 0.861, 0.368, 0, "LENDING LIBRARY");
  b.panel(
    169.89,
    6.669,
    299.436,
    3.133,
    1.041,
    north,
    (g, w, h) => {
      text(
        g,
        "Student Success Office",
        w * 0.5,
        h * 0.426,
        h * 0.242,
        w * 0.88,
        "#fffcf4",
      );
      text(
        g,
        "U N I V E R S I T Y    O F    W A T E R L O O",
        w * 0.5,
        h * 0.717,
        h * 0.084,
        w * 0.541,
        "#fed541",
      );
    },
    512,
  );
}

export function schLettering(b: Build) {
  welcome(b);
  wayfinding(b);
  marketplace(b);
  velocity(b);
  shopFront(b);
  coffeeBar(b);
  (
    b.panel(184.021, 6.325, 292.668, 4.852, 2.721, Math.PI, storeWindow, 896)
      .material as any
  ).side = FrontSide;
  b.sign(
    184.027,
    3.99,
    323.207,
    2.321,
    0.283,
    0,
    "SOUTH CAMPUS HALL",
    "#181c20",
    "#efeada",
  );
  b.sign(
    187.892,
    3.727,
    292.413,
    2.304,
    0.294,
    Math.PI,
    "SOUTH CAMPUS HALL",
    "#181c20",
    "#efeada",
  );
  b.panel(187.412, 2.382, 292.418, 0.872, 1.927, Math.PI, codeBoard, 244);
  b.panel(181.74, 5.794, 328.137, 0.892, 1.986, Math.PI / 2, codeBoard, 244);
  b.panel(
    167.669,
    2.724,
    328.653,
    1.937,
    2.422,
    -Math.PI / 2,
    (g, w, h) => {
      g.fillStyle = "#505f34";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#7c9152";
      g.fillRect(0, h * 0.1, w, h * 0.252);
      text(
        g,
        "visitors",
        w * 0.485,
        h * 0.215,
        h * 0.184,
        w * 0.929,
        "#f7edc9",
      );
      text(
        g,
        "C E N T R E",
        w * 0.507,
        h * 0.406,
        h * 0.061,
        w * 0.632,
        "#ffffe1",
      );
      text(g, "NOW AT", w * 0.48, h * 0.633, h * 0.052, w * 0.366, "#fffef3");
      text(
        g,
        "Tatham Centre",
        w * 0.5,
        h * 0.715,
        h * 0.082,
        w * 0.831,
        "#fffef3",
      );
      text(g, "←", w * 0.5, h * 0.869, h * 0.148, w * 0.207, "#ffdc57");
    },
    384,
  );
  b.sign(
    178.287,
    3.884,
    322.522,
    2.32,
    0.355,
    Math.PI,
    "102    STUDENT LOUNGE",
    "#181c20",
    "#eee9de",
  );
  b.panel(
    177.638,
    2.819,
    334.418,
    2.288,
    0.924,
    Math.PI,
    (g, w, h) => {
      text(
        g,
        "CONNECTION COLLECTIVE",
        w * 0.5,
        h * 0.354,
        h * 0.19,
        w * 0.935,
        "#ffd13e",
      );
      text(
        g,
        "CHILL SPACES     /     SCH 102",
        w * 0.5,
        h * 0.68,
        h * 0.104,
        w * 0.652,
        "#faf9ef",
      );
    },
    432,
  );
  b.sign(
    175.869,
    2.58,
    322.694,
    1.672,
    0.331,
    Math.PI,
    "VISITORS CENTRE    →    TC",
    "#fece35",
    "#1c1e20",
  );
}

// Each group of prints shares a texture and a draw, including the pairs
// facing in opposite directions. Front faces only, so text cannot mirror
// through a transom. Trim the outside texel to avoid bleeding at distance.
function sheet(
  b: Build,
  rows:
    | [number, number, number, number, number, number, string, string?][]
    | (string | number)[][],
  cols: number,
  pixelWidth: number,
  pixelHeight: number,
  draw: (g: any, w: any, h: any, value3: any, i: any) => void,
) {
  const [x, y, z] = rows[0];
  const n = Math.ceil(rows.length / cols);
  const print = b.panel(
    x as number,
    y as number,
    z as number,
    (cols * pixelWidth) / 192,
    (n * pixelHeight) / 192,
    0,
    (g, w, h) => {
      const width = w / cols,
        height = h / n;
      rows.forEach((entry, i) => {
        g.save();
        g.translate((i % cols) * width, Math.floor(i / cols) * height);
        g.beginPath();
        g.rect(0, 0, width, height);
        g.clip();
        draw(g, width, height, entry, i);
        g.restore();
      });
    },
    cols * pixelWidth,
  );
  const points: number[] = [],
    uv: number[] = [],
    faces: number[] = [];
  rows.forEach(([X, Y, Z, w, h, a], i) => {
    const r = Math.floor(i / cols),
      c = i % cols,
      j = points.length / 3;
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      const d = (w as number) * (u - 0.5);
      points.push(
        (X as number) - (x as number) + d * Math.cos(a as any),
        (Y as number) - (y as number) + (h as number) * (v - 0.5),
        (Z as number) - (z as number) - d * Math.sin(a as any),
      );
      uv.push((c + 0.004 + u * 0.992) / cols, 1 - (r + 0.992 - v * 0.984) / n);
    }
    faces.push(j, j + 1, j + 2, j, j + 2, j + 3);
  });
  print.geometry.dispose();
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.setIndex(faces);
  print.geometry = geometry;
  (print.material as any).side = FrontSide;
  print.userData.range = 37;
}

function marketplace(b: Build) {
  const north = Math.PI,
    { menu } = outlets.SCH[2];
  const vendors: [
    number,
    number,
    number,
    number,
    number,
    number,
    string,
    string,
  ][] = [
    [175.083, 7.047, 310.396, 2.184, 0.605, 0, "Pizza Pizza", "#dc5816"],
    [177.901, 7.047, 310.396, 2.74, 0.605, 0, "Shawarma Hub", "#8c2820"],
    [180.369, 7.047, 319.178, 2.281, 0.605, north, "The Pasta Lab", "#384f45"],
    [
      183.097,
      7.047,
      319.178,
      2.563,
      0.605,
      north,
      "The Whet Noodle",
      "#20536d",
    ],
  ];
  sheet(
    b,
    vendors,
    2,
    444,
    116,
    (
      g: CanvasRenderingContext2D,
      w: number,
      h: number,
      [, , , , , , name, accent]: [any, any, any, any, any, any, string, any],
      i: number,
    ) => {
      const item = menu[i];
      g.fillStyle = "#232327";
      g.fillRect(0, 0, w, h);
      g.fillStyle = accent;
      g.fillRect(0, 0, w, h * 0.567);
      text(
        g,
        name,
        w * 0.5,
        h * 0.299,
        h * 0.456,
        w * [0.593, 0.698, 0.73, 0.812][i],
        "#fff8e2",
        i < 2 ? "Arial" : "Georgia",
      );
      text(
        g,
        item.title,
        w * 0.323,
        h * 0.786,
        h * 0.237,
        w * 0.486,
        "#f9f1dc",
      );
      text(
        g,
        "$" + item.cost.toFixed(2),
        w * 0.829,
        h * 0.79,
        h * 0.265,
        w * 0.238,
        "#fadc94",
      );
    },
  );
  sheet(
    b,
    [
      [
        180.529,
        7.511,
        308.682,
        1.92,
        0.489,
        north,
        "SOUTH SIDE",
        "marketplace",
      ],
      [
        180.519,
        7.559,
        310.767,
        1.873,
        0.434,
        0,
        "EXIT",
        "STUDENT SUCCESS   /   W STORE",
      ],
      [175.911, 6.771, 319.593, 2.39, 0.224, north, "C O L D   D R I N K S"],
      [
        186.053,
        6.472,
        320.499,
        1.313,
        1.053,
        north,
        "SOUTH SIDE",
        "marketplace",
      ],
      [187.507, 6.472, 320.499, 1.322, 1.043, north, "ORDER HERE", ""],
    ],
    1,
    384,
    127,
    (
      g: CanvasRenderingContext2D,
      w: number,
      h: number,
      [, , , , , , title, sub]: [any, any, any, any, any, any, string, string],
      i: number,
    ) => {
      const dark = i === 1 || i >= 3,
        ink = dark ? "#faf5e5" : "#502c18";
      g.fillStyle = dark ? "#222326" : "#f9f0d8";
      g.fillRect(0, 0, w, h);
      if (i === 2) {
        text(g, title, w * 0.5, h * 0.5, h * 0.547, w * 0.836, "#9e1b11");
      } else if (i === 4) {
        text(g, title, w * 0.5, h * 0.184, h * 0.234, w * 0.851, "#ffdd7a");
        menu.forEach(({ title, cost }, j) => {
          text(
            g,
            title,
            w * 0.34,
            h * (0.392 + 0.13 * j),
            h * 0.099,
            w * 0.427,
            ink,
          );
          text(
            g,
            "$" + cost.toFixed(2),
            w * 0.795,
            h * (0.392 + 0.13 * j),
            h * 0.091,
            w * 0.198,
            ink,
          );
        });
      } else {
        text(
          g,
          title,
          w * 0.499,
          h * 0.322,
          h * 0.46,
          i === 1 ? w * 0.411 : w * 0.726,
          ink,
        );
        text(
          g,
          sub,
          w * 0.501,
          h * 0.732,
          h * (i === 1 ? 0.159 : 0.294),
          w * 0.814,
          i === 1 ? "#ffd132" : dark ? "#a3c575" : "#526839",
          "Georgia",
        );
      }
    },
  );
}
