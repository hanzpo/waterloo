import type { lazeez } from "./directory.ts";
import type { Painter, Point, Store } from "./types.ts";
import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { PI, textures as t, canvas } from "./build.ts";
import { axes } from "./plan.ts";
import { checkout } from "./student-displays.ts";
import { nestedCups } from "./paper-cups.ts";

// Graphic faces are painted from the service names shared with the order
// screen. Use the game prices and keep a single texture per menu bank.
function food(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  topping: string,
  cone: string,
) {
  g.save();
  g.translate(x, y);
  g.scale(r, r);
  if (cone === "coffee") {
    g.fillStyle = "#9d191e";
    g.beginPath();
    g.moveTo(-0.58, -0.61);
    g.lineTo(0.58, -0.61);
    g.lineTo(0.426, 0.81);
    g.lineTo(-0.426, 0.81);
    g.fill();
    g.fillStyle = "#442626";
    g.fillRect(-0.65, -0.82, 1.3, 0.26);
    g.fillStyle = "#ebd0aa";
    g.fillRect(-0.391, -0.12, 0.782, 0.219);
  } else if (cone === "donut") {
    for (const [d, c] of [
      [0.797, "#894526"],
      [0.722, "#db8e42"],
      [0.256, "#eedbc5"],
    ] satisfies [number, string][]) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(0, 0, d, 0, 2 * PI);
      g.fill();
    }
  } else if (cone === "burger") {
    for (const [j, c] of [
      "#b6652f",
      "#efae56",
      "#438044",
      "#ffe165",
      "#804829",
      "#b7532e",
      "#ffae46",
    ].entries()) {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(
        0,
        -0.669 + j * 0.197,
        j === 0 ? 0.684 : 0.93,
        0.181,
        0,
        0,
        2 * PI,
      );
      g.fill();
    }
  } else if (cone) {
    g.fillStyle = "#cc813d";
    g.beginPath();
    g.moveTo(-0.62, -0.13);
    g.lineTo(0, 1);
    g.lineTo(0.62, -0.13);
    g.fill();
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? "#f3e2bc" : "#fff3de";
      g.beginPath();
      g.ellipse(
        0,
        -0.109 - i * 0.228,
        0.732 - 0.131 * i,
        0.198,
        -0.13,
        0,
        2 * PI,
      );
      g.fill();
    }
  } else {
    g.fillStyle = "#49342b";
    g.beginPath();
    g.ellipse(0, 0, 1, 0.71, 0, 0, 2 * PI);
    g.fill();
    g.fillStyle = "#ece1b7";
    g.beginPath();
    g.ellipse(0, -0.082, 0.936, 0.649, 0, 0, 2 * PI);
    g.fill();
    for (let i = 0; i < 16; i++) {
      g.fillStyle = i % 3 ? topping : "#739049";
      g.beginPath();
      g.ellipse(
        Math.sin(i * 1.19) * 0.603,
        Math.cos(i * 2.17) * 0.337 - 0.12,
        0.233,
        0.123,
        i,
        0,
        2 * PI,
      );
      g.fill();
    }
  }
  g.restore();
}
function menu(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  s: typeof lazeez,
) {
  const ice = s.name === "Smarty Pants",
    wrap = s.name === "Chaska",
    tim = s.kind === "tim";
  const light = ice || wrap || tim;
  const n = s.menu.length;
  g.textAlign = "center";
  for (const [i, { title, cost }] of s.menu.entries()) {
    g.fillStyle = ice
      ? i % 2
        ? "#fff2dd"
        : "#e986a7"
      : light
        ? "#f5edde"
        : "#282425";
    g.fillRect((i * w) / n + 1, 0, w / n - 2, h);
    const x = ((i + 0.5) * w) / n;
    g.fillStyle = tim ? s.paint : light ? "#331e18" : "#fbe6ce";
    g.font = "900 " + h * 0.145 + "px Arial";
    g.fillText(title.toUpperCase(), x, 0.211 * h, (w / n) * 0.89);
    food(
      g,
      x,
      0.557 * h,
      h * 0.319,
      tim ? "#bc7743" : i % 2 ? "#e5a351" : "#b74826",
      tim
        ? i < 2
          ? "coffee"
          : "donut"
        : title === "Smash burger"
          ? "burger"
          : ice
            ? "cone"
            : "",
    );
    g.fillStyle = wrap
      ? "#252125"
      : tim
        ? s.paint
        : light
          ? "#432521"
          : "#efa34b";
    g.font = "bold " + h * 0.127 + "px Arial";
    g.fillText("$" + cost.toFixed(2), x, 0.932 * h);
  }
}

function frontage(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  s: typeof lazeez,
) {
  const { name, paint, ink } = s;
  const ice = name === "Smarty Pants",
    wrap = name === "Chaska";
  g.textAlign = "center";
  g.fillStyle = ice ? "#ffeece" : wrap ? "#202124" : paint;
  g.fillRect(0, 0, w, h);
  g.fillStyle = ice ? "#e46691" : wrap ? "#f6ebd9" : ink;
  if (name === "The Bomber") {
    g.font = "900 " + 0.173 * h + "px Arial";
    g.fillText("THE", 0.159 * w, 0.219 * h, 0.121 * w);
    g.font = "900 " + 0.869 * h + "px Arial";
    g.fillText("B", 0.167 * w, 0.864 * h, 0.134 * w);
    g.textAlign = "left";
    g.fillText("MBER", 0.379 * w, 0.864 * h, 0.563 * w);
    g.fillStyle = "#ffd345";
    g.beginPath();
    for (let i = 0; i < 20; i++) {
      const a = (i * PI) / 10,
        r = (i % 2 ? 0.261 : 0.433) * h;
      g.lineTo(w * 0.305 + Math.sin(a) * r, h * 0.538 + Math.cos(a) * r);
    }
    g.fill();
    g.fillStyle = paint;
    g.beginPath();
    g.arc(0.305 * w, 0.538 * h, 0.131 * h, 0, PI * 2);
    g.fill();
  } else if (ice || wrap) {
    g.font =
      (ice ? "italic 900 " : "900 ") +
      h * 0.672 +
      (ice ? "px Georgia" : "px Arial");
    g.fillText(ice ? "Smarty Pants" : "CHASKA", 0.5 * w, 0.631 * h, w * 0.94);
    g.fillStyle = ice ? "#39282a" : "#f3b72f";
    g.font = "900 " + h * 0.172 + "px Arial";
    g.fillText(
      ice ? "ICE CREAM & MORE" : "INDIAN STREET FOOD",
      w * 0.5,
      h * 0.883,
    );
  } else if (name === "Masala") {
    g.fillStyle = "#272129";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#88c6af";
    g.font = "bold " + h * 0.639 + "px Georgia";
    g.fillText("MASALA", w * 0.5, h * 0.659, w * 0.904);
    g.fillStyle = "#fcf4f3";
    g.font = "bold " + h * 0.167 + "px Arial";
    g.fillText("FLAVOURS OF INDIA", w * 0.5, h * 0.909, w * 0.829);
  } else if (name === "Pizza Pizza") {
    g.font = "900 " + h * 0.715 + "px Arial";
    g.fillText("pizza pizza", w * 0.5, h * 0.687, w * 0.893);
  } else {
    g.font =
      (s.kind === "tim" ? "italic bold " : "900 ") +
      h * 0.733 +
      (s.kind === "tim" ? "px Georgia" : "px Arial");
    g.fillText(name, w * 0.5, h * 0.739, w * 0.924);
  }
}
function streetPanels(g: CanvasRenderingContext2D, w: number, h: number) {
  // Hand-painted lettering blocks and repeated hot colours wrap the two
  // columns and return of Chaska. Keep the ad panels out of the glass.
  const tone = [
    "#bd4122",
    "#e3a629",
    "#253b4b",
    "#882d27",
    "#ce7137",
    "#366568",
  ];
  const signs = ["INDIA", "FRESH", "GO", "DELHI", "OK", "STREET", "CHASKA"];
  g.fillStyle = "#47282b";
  g.fillRect(0, 0, w, h);
  g.save();
  g.translate(-0.13 * w, -0.087 * h);
  g.rotate(-0.084);
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 3; j++) {
      const x = (j + (i % 2) * 0.16) * 0.416 * w,
        y = i * 0.178 * h;
      g.fillStyle = tone[(2 * i + j * 5) % 6];
      g.fillRect(x + 1, y + 1, w * 0.417 - 3, h * 0.18 - 3);
      g.fillStyle = (j + i) % 3 ? "#ffdfad" : "#391b24";
      g.font = "900 " + h * 0.091 + "px Arial";
      g.fillText(
        signs[(3 * i + j) % 7],
        x + w * 0.024,
        y + h * 0.119,
        w * 0.381,
      );
    }
  g.restore();
}

// All service edges use the same coordinate frame as collision. Custom
// fixtures below replace the universal shop box behind the old SLC bays.
export function studentCounter(
  b: Build,
  s: Store,
  x: number,
  z: number,
  w: number,
  a: number,
) {
  const { point } = axes(x, z, a);
  const box = (
    u: number,
    y: number,
    d: number,
    W: number,
    H: number,
    D: number,
    c: number,
    m?: MeshStandardMaterial,
  ) => {
    const [X, Z] = point(u, d);
    b.box(X, y, Z, W, H, D, c, a, 0, 0, m);
  };
  const label = (
    u: number,
    y: number,
    d: number,
    W: number,
    H: number,
    paint: Painter,
    px = 384,
  ) => {
    const [X, Z] = point(u, d);
    b.panel(X, y, Z, W, H, a, paint, px);
  };
  const ice = s.name === "Smarty Pants",
    chaska = s.name === "Chaska",
    pub = s.name === "The Bomber";
  const tim = s.kind === "tim";
  const wrapped = chaska || ice,
    kitchen = ["Pizza Pizza", "Shawarma Hub", "Masala"].includes(s.name);
  // Teriyaki, Quesada and Subway already share the continuous front
  // beam, white kick panels and tiled piers of the curved gallery.
  const arcade = ["Quesada", "Teriyaki Experience", "Subway"].includes(s.name);
  const backing = tim
    ? 0x704836
    : ice
      ? 0xe5bda6
      : chaska
        ? 0x25242a
        : pub
          ? 0x3d2b22
          : kitchen
            ? 0x392729
            : 0x64594c;
  const fascia = pub ? 0x443127 : ice ? 0xf7dfcd : tim ? 0x5e3d2c : 0x2b292b;
  box(0, 1.71, -2.411, w, 3.417, 0.178, backing);
  box(0, 3.323, -1.047, w, 0.141, 3.019, fascia);
  for (const d of [-1, 1])
    box(d * (w * 0.5 - 0.068), 1.648, -1.055, 0.132, 3.295, 2.996, backing);
  if (!arcade) {
    box(0, 3.003, 0.196, w, 0.814, 0.528, fascia);
    label(
      0,
      2.989,
      0.475,
      Math.min(w - 0.529, 4.821),
      0.673,
      (g, W, H) => frontage(g, W, H, s),
      576,
    );
  }
  box(0, 2.595, -0.144, w - 0.342, 0.048, 0.125, 0xffebcf, t.lit);
  box(0, 0.492, -2.021, w - 0.23, 0.982, 0.652, 0x85817c);
  box(0, 1.019, -2.026, w - 0.21, 0.083, 0.751, 0xbcb9b3, t.zinc);
  box(0, 0.529, -0.03, w - 0.234, 1.047, 0.856, fascia);
  box(0, 1.051, -0.009, w - 0.192, 0.084, 0.903, 0xc0b5a8);
  box(0, 0.102, 0.421, w - 0.314, 0.163, 0.039, 0x323231);
  const span = Math.min(w - 0.763, pub ? 2.737 : 4.513);
  box(0, 2.079, -1.588, span + 0.074, 0.781, 0.125, 0x29272b);
  label(0, 2.079, -1.516, span, 0.698, (g, W, H) => menu(g, W, H, s), 480);
  const register = point(tim ? -0.183 : -0.159 * w, 0.063);
  checkout(b, register[0], 1.093, register[1], a);
  for (const u of [-0.29 * w, 0.29 * w]) {
    box(u, 1.333, -2.038, 0.55, 0.54, 0.515, 0x373738);
    box(u, 1.394, -1.768, 0.461, 0.246, 0.036, 0x171c21);
    box(u, 1.148, -1.691, 0.541, 0.041, 0.198, 0xaba69e);
  }
  if (chaska) {
    for (const side of [-1, 1]) {
      const u = side * (w * 0.5 - 0.581);
      box(u, 1.693, 0.464, 1.122, 3.386, 0.147, 0x45252b);
      label(u, 1.694, 0.548, 1.105, 3.367, streetPanels, 181);
    }
    box(-1.903, 1.694, 0.474, 1.544, 3.387, 0.123, 0x28262c);
    label(
      -1.903,
      1.699,
      0.547,
      1.493,
      3.292,
      (g, W, H) => {
        g.fillStyle = "#28272b";
        g.fillRect(0, 0, W, H);
        g.fillStyle = "#eedec0";
        g.font = "900 " + W * 0.224 + "px Arial";
        g.fillText("OUR", 0.081 * W, 0.165 * H);
        g.fillText("STORY", 0.081 * W, 0.281 * H);
        g.font = "bold " + W * 0.069 + "px Arial";
        g.fillText("INDIAN STREET FOOD", 0.076 * W, 0.337 * H, W * 0.851);
        for (let i = 0; i < 23; i++)
          g.fillRect(
            W * 0.084,
            H * (0.389 + i * 0.021),
            W * (i % 5 === 4 ? 0.469 : 0.822),
            H * 0.005,
          );
      },
      216,
    );
    box(0.411, 0.64, 0.451, 2.274, 0.952, 0.082, 0xf0b837);
    box(0.411, 0.432, 0.498, 0.651, 0.433, 0.027, 0xcb4022);
    for (const u of [-0.419, 1.243]) {
      box(u, 0.39, 0.509, 0.297, 0.179, 0.044, 0x221d1c);
      box(u, 0.39, 0.536, 0.254, 0.139, 0.024, 0xffe6bd, t.lit);
    }
    label(
      0.411,
      0.852,
      0.506,
      1.481,
      0.326,
      (g, W, H) => frontage(g, W, H, s),
      224,
    );
  } else if (ice) {
    for (const u of [-1.571, 1.713]) {
      box(u, 1.494, -0.133, 0.677, 0.802, 0.42, 0xb9b6ab, t.zinc);
      box(u, 1.472, 0.085, 0.552, 0.414, 0.069, 0x4a474b);
      for (const v of [-0.173, 0, 0.173])
        box(u + v, 1.361, 0.135, 0.053, 0.283, 0.047, 0xddd8cd);
    }
    box(0, 0.61, 0.419, w - 0.511, 0.805, 0.036, 0xe387a7);
  } else if (tim) {
    for (const i of [-1, 1]) {
      const [X, Z] = point(i * 2.192, -0.065);
      nestedCups(b, canvas, X, 1.094, Z, a, true, 10);
    }
    box(0, 0.602, 0.416, w - 0.388, 0.806, 0.029, 0xa97e53);
    for (let i = 0.292; i < w - 0.229; i += 0.146)
      box(i - 0.5 * w, 0.601, 0.443, 0.023, 0.804, 0.026, 0x694831);
    for (const side of [-1, 1]) bakeryCase(b, point, box, side * 3.901, a);
  } else if (kitchen) {
    for (let j = 0; j < 6; j++)
      box(0, 0.192 + j * 0.138, 0.409, w - 0.226, 0.008, 0.019, 0xb59b87);
    for (const u of [-1.68, 0, 1.68])
      box(u, 0.543, 0.411, 0.01, 0.936, 0.019, 0x898581);
  } else if (pub) {
    box(0, 0.603, 0.423, w - 0.287, 0.809, 0.043, 0x67402d);
    box(0, 0.948, 0.457, w - 0.293, 0.032, 0.021, 0xdeac73);
  }
  if (!wrapped && !tim && !pub) {
    const v = 0.231 * w;
    for (let j = 0; j < 3; j++) {
      box(
        v + (j - 1) * 0.383,
        1.138,
        -0.033,
        0.349,
        0.09,
        0.538,
        0x949494,
        t.zinc,
      );
      box(
        v + (j - 1) * 0.383,
        1.191,
        -0.033,
        0.306,
        0.063,
        0.491,
        [0x93502f, 0x577746, 0xcd904e][j],
      );
    }
    for (const d of [-0.589, 0.589])
      box(v + d, 1.364, 0.273, 0.031, 0.549, 0.035, 0x646367);
    box(v, 1.419, 0.28, 1.146, 0.475, 0.015, 0xc3c3be, t.insideGlass);
    box(v, 1.655, 0.087, 1.221, 0.023, 0.445, 0xb7b5a9);
  }
}
function bakeryCase(
  b: Build,
  point: (u: number, v: number) => Point,
  box: (
    u: number,
    y: number,
    d: number,
    W: number,
    H: number,
    D: number,
    c: number,
    m?: MeshStandardMaterial,
  ) => void,
  u: number,
  a: number,
) {
  box(u, 1.537, 0.018, 1.844, 0.903, 0.705, 0x252126);
  box(u, 1.537, 0.367, 1.731, 0.852, 0.035, 0x9a7652);
  for (let i = 0; i < 3; i++) {
    const y = 1.164 + i * 0.257;
    box(u, y, 0.404, 1.769, 0.028, 0.329, 0xaca69b);
    for (let j = -3; j <= 3; j++) {
      const [x, z] = point(u + j * 0.227, 0.429);
      b.pole(
        x,
        y + 0.061,
        z,
        0.174,
        0.092,
        [0xb77036, 0xd49d57, 0x87462e][(i + j + 3) % 3],
        a,
      );
    }
  }
  box(u, 1.547, 0.57, 1.746, 0.84, 0.012, 0xc8cbd0, t.insideGlass);
  box(u, 1.978, 0.413, 1.841, 0.047, 0.333, 0x493732);
}
