import type { MeshStandardMaterial } from "three";
import type { Build } from "./build.ts";
import { shield } from "./pac-art.ts";
import { textures as t } from "./build.ts";
import { balconyVoid, juice } from "./pac-atrium.ts";
import { upperNorth } from "./student-floor.ts";
import { pane } from "./door-joinery.ts";
import { maple } from "./door-panels.ts";

const dark = 0x262528,
  chalk = 0xf3f1ea,
  stainless = 0xaaa7a1,
  half = Math.PI / 2;

function menu(g: CanvasRenderingContext2D, w: number, h: number) {
  const cards = [
    ["CLASSIC SMOOTHIES", "Mango Magic", "Berry Banana", "Peanut Butter"],
    ["GREEN SMOOTHIES", "Green Glow", "Kale Aid", "Tropical Greens"],
  ];
  g.fillStyle = "#19191e";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 3; i++) {
    const d = w / 3,
      l = d * i;
    g.fillStyle = "#eeeafa";
    g.fillRect(l + 4, 3, d - 8, h - 6);
    if (i < 2) {
      g.fillStyle = i ? "#5a702b" : "#7b3364";
      g.font = "bold 10px Arial";
      g.fillText(cards[i][0], l + 12, 18, d - 24);
      for (let k = 0; k < 3; k++) {
        const y = k * 23 + 24;
        g.fillStyle = (
          i
            ? ["#548429", "#83a443", "#ecbd41"]
            : ["#ffa340", "#af346d", "#b6905f"]
        )[k];
        g.fillRect(l + 13, y, 9, 15);
        g.fillStyle = "#382c44";
        g.font = "bold 9px Arial";
        g.fillText(cards[i][k + 1], l + 29, y + 6);
        g.fillStyle = "#76688a";
        g.fillRect(l + 29, y + 10, d * 0.54, 1.4);
        g.fillRect(l + 29, y + 13, d * 0.41, 0.9);
      }
    } else {
      g.fillStyle = "#4c3156";
      g.font = "bold 13px Arial";
      g.fillText("COLLECTION", l + 13, 21);
      for (const [x, y, c] of [
        [37, 37, "#db4d64"],
        [74, 27, "#c14087"],
        [105, 35, "#9868ac"],
        [131, 40, "#7ba039"],
      ] satisfies [number, number, string][]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(l + x, y);
        g.lineTo(l + x + 22, y);
        g.lineTo(l + x + 18, y + 42);
        g.lineTo(l + x + 4, y + 42);
        g.fill();
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(l + x + 11, y + 16, 4, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
}

// White flush millwork runs into the black-tiled PAC column. The recessed
// cooler interrupts the ledge, with the register at the opposite end.
function kiosk(b: Build, tile: MeshStandardMaterial) {
  const { u, v, width } = juice;
  const mid = (a: number, z: number) => v + width / 2 - (a + z) / 2;
  const run = (
    a: number,
    c: number,
    front: number,
    back: number,
    lo: number,
    hi: number,
    color: number,
    material?: MeshStandardMaterial,
  ) => {
    b.box(
      u - (front + back) / 2,
      (lo + hi) / 2,
      mid(a, c),
      back - front,
      hi - lo,
      c - a,
      color,
      0,
      0,
      0,
      material,
    );
  };
  for (const [a, c] of [
    [0, 2.203],
    [3.744, width],
  ]) {
    run(a, c, 0.043, 0.684, 0.117, 1.037, chalk);
    run(a, c, 0.057, 0.621, 0.054, 0.116, 0x969492, t.zinc);
    run(a, c, 0, 0.745, 1.037, 1.069, 0xe6e0d9, t.painted);
  }
  run(2.203, 3.744, 0.047, 0.77, 0.075, 0.788, chalk);
  run(2.203, 3.744, 0.028, 0.786, 0.761, 0.783, dark);
  run(2.203, 3.744, 0.045, 0.787, 1.428, 1.495, stainless, t.zinc);
  // One pane per sheet, no overlapping tinted cubes at the edges.
  pane(
    b,
    u - 0.058,
    1.105,
    mid(2.2, 3.75),
    1.538,
    0.644,
    t.insideGlass,
    0xffffff,
    half,
  );
  pane(
    b,
    u - 0.111,
    1.377,
    mid(0.094, 2.202),
    2.108,
    0.617,
    t.insideGlass,
    0xffffff,
    half,
  );
  pane(
    b,
    u - 0.73,
    1.415,
    mid(4.914, 5.651),
    0.737,
    0.708,
    t.insideGlass,
    0xffffff,
    half,
  );
  b.wall([u - 2.943, v - width / 2], [u, v - width / 2], 0.052, 3.114, tile);
  b.wall(
    [u - 2.941, v + width / 2],
    [u - 2.941, v - width / 2],
    0.052,
    3.114,
    tile,
  );
  run(0, 3.818, 2.33, 2.944, 0.052, 0.927, stainless, t.zinc);
  run(0, 3.818, 2.287, 2.944, 0.927, 0.971, 0xddd8cd);
  b.walls.rect(u - 1.514, v, 3.049, width);
  // Side jamb, counter fascia, shutter channel and rolled edge.
  run(width + 0.012, width + 0.252, -0.3, 3.089, 0.053, 3.782, chalk);
  run(0, width, -0.285, 3, 2.965, 3.815, chalk);
  run(0.008, width - 0.008, -0.174, 0.068, 2.808, 2.977, 0xb0aaa0, t.zinc);
  run(0.03, width - 0.03, -0.193, -0.158, 2.794, 2.842, 0x636159, t.zinc);
  b.walls.add(
    [u - 3, v - width / 2 - 0.125],
    [u + 0.164, v - width / 2 - 0.125],
    0.125,
  );
  run(0.877, 3.706, 1.622, 1.707, 2.081, 2.608, dark);
  b.panel(u - 1.614, 2.346, mid(0.877, 3.706), 2.806, 0.509, half, menu);
  run(3.509, 5.612, -0.363, -0.222, 2.477, 3.081, 0x19181d);
  b.panel(u + 0.368, 2.78, mid(3.509, 5.612), 2.097, 0.594, half, (g, w, h) => {
    g.fillStyle = "#181719";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#e9e0f6";
    g.textBaseline = "middle";
    g.textAlign = "center";
    g.font = "500 " + Math.round(h * 0.79) + "px Arial";
    "JUGO JUICE".split("").forEach((letter, i) => {
      g.fillText(letter, w * (0.087 + i * 0.092), h * 0.556, w * 0.069);
    });
  });
  for (const d of [-2.52, -2.029, -1.538, -1.047, -0.556]) {
    b.box(u + 0.283, 3.432, v + d, 0.029, 0.728, 0.029, dark);
  }
  for (const d of [-1.976, -0.124, 1.851]) {
    b.pole(u - 0.417, 2.958, v + d, 0.215, 0.023, 0xf8f5ef, 0, 0, 0, t.lit);
  }
}

export function concourse(
  b: Build,
  tile: MeshStandardMaterial,
  ceramic: MeshStandardMaterial,
) {
  kiosk(b, ceramic);
  // The glass rail and the floor share the polygon in student-expansion.
  // The front drops below the joists, with a shadow line at the soffit.
  for (let i = 0; i + 1 < balconyVoid.length; i++) {
    const a = balconyVoid[i],
      c = balconyVoid[i + 1];
    const w = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const angle = Math.atan2(a[1] - c[1], c[0] - a[0]);
    const midU = (a[0] + c[0]) / 2,
      midV = (a[1] + c[1]) / 2;
    const bottom = 4.116;
    b.line(a, c, (upperNorth + bottom) / 2, 0.109, upperNorth - bottom, chalk);
    b.line(a, c, upperNorth + 0.026, 0.101, 0.051, stainless, t.zinc);
    b.line(a, c, upperNorth + 1.149, 0.047, 0.046, stainless, t.zinc);
    pane(
      b,
      midU,
      upperNorth + 0.589,
      midV,
      w - 0.004,
      1.082,
      t.insideGlass,
      0xffffff,
      angle,
    );
    const n = Math.ceil(w / 1.507);
    for (let k = 0; k < n; k++) {
      const f = k / n;
      b.box(
        a[0] + (c[0] - a[0]) * f,
        upperNorth + 0.589,
        a[1] + (c[1] - a[1]) * f,
        0.012,
        1.128,
        0.017,
        0xafc3bd,
        angle,
        0,
        0,
        t.zinc,
      );
    }
  }
  // The round piers flank the axial view. The tables wrap them and are
  // above head level for a seated visitor, below a standing camera.
  for (const [u, v, r, h] of [
    [52.515, -38.061, 0.36, 8.981],
    [59.378, -29.431, 0.361, 8.981],
    [41.674, -40.381, 0.347, 4.191],
  ]) {
    b.pole(u, (h + 0.052) / 2, v, 2 * r, h - 0.052, 0xe0dcd3);
    b.walls.add([u, v], [u, v], r);
    if (u < 47) continue;
    b.box(u, 1.094, v, 1.463, 0.233, 1.463, 0x2b2b2a);
    b.box(u, 1.229, v, 1.476, 0.042, 1.476, 0xb58c58, 0, 0, 0, maple());
    b.walls.rect(u, v, 1.47, 1.47, false);
    b.contact(u, v, 2.32, 2.32, 0.056);
  }
  // The shallow return at the top of the Jugo shutter and the white
  // jambs frame the overhang between the entrance and the washrooms.
  b.box(44.113, 4.497, -36.295, 6.081, 1.475, 6.176, chalk);
  b.box(46.818, 1.91, -33.324, 0.849, 3.735, 0.309, dark);
  b.walls.add([44.012, -33.299], [47.221, -33.299], 0.093);
  b.sign(
    47.263,
    1.592,
    -33.307,
    0.27,
    0.111,
    half,
    "PAC",
    "#242831",
    "#ffdb60",
  );
}

// A new river illustration for the acknowledgement panel. The original
// artwork at this location belongs to its artist, Kyle Joedicke.
function river(g: CanvasRenderingContext2D, w: number, h: number) {
  g.scale(w / 680, h / 600);
  g.fillStyle = "#201e20";
  g.fillRect(0, 0, 680, 600);
  g.fillStyle = "#24222b";
  g.fillRect(226, 0, 454, 600);
  g.save();
  g.beginPath();
  g.rect(226, 0, 454, 600);
  g.clip();
  const bg = g.createRadialGradient(472, 286, 14, 472, 286, 302);
  bg.addColorStop(0, "#ac9437");
  bg.addColorStop(0.6, "#315665");
  bg.addColorStop(1, "#1c2028");
  g.fillStyle = bg;
  g.fillRect(227, 0, 455, 600);
  const path = new Path2D(
    "M482 -29 C416 53 585 84 507 163 S271 250 400 284 Q630 333 507 393 C430 435 286 391 393 519 Q434 577 356 639",
  );
  for (const [r, c] of [
    [121, "#232f32"],
    [115, "#c8a054"],
    [107, "#353527"],
    [97, "#326259"],
    [79, "#d7ad51"],
    [77, "#354d52"],
    [67, "#1d2d44"],
    [65, "#387482"],
    [57, "#174256"],
    [47, "#658e86"],
    [32, "#36698b"],
    [5, "#5fa9b2"],
  ] satisfies [number, string][]) {
    g.lineWidth = r;
    g.strokeStyle = c;
    g.stroke(path);
  }
  g.strokeStyle = "#e5c479";
  g.lineWidth = 2.71;
  g.beginPath();
  g.arc(452, 302, 187, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = "#efe8e1";
  g.textAlign = "center";
  g.font = "600 39px Arial";
  const ring = (msg: string, a: number, l: number, rad: number, s: number) => {
    for (let i = 0; i < msg.length; i++) {
      g.save();
      g.translate(452, 302);
      g.rotate(a + (l * i) / (msg.length - 1));
      g.translate(0, -rad);
      g.rotate(s);
      g.fillText(msg[i], 0, 12);
      g.restore();
    }
  };
  ring("BLACK  &  GOLD", -1.02, 2.04, 226, 0);
  ring("WATERLOO", Math.PI + 0.641, -1.282, 231, Math.PI);
  g.restore();
  g.fillStyle = "#f4cc5e";
  g.font = "bold 16px Arial";
  g.textAlign = "center";
  g.fillText("TERRITORIAL", 114, 168);
  g.fillText("ACKNOWLEDGEMENT", 114, 187, 190);
  g.fillStyle = "#ebe8dc";
  g.font = "13px Arial";
  [
    "We acknowledge the",
    "Attawandaron (Neutral),",
    "Anishinaabeg and",
    "Haudenosaunee peoples",
    "on whose traditional",
    "territory we gather.",
    "",
    "Waterloo’s campus lies",
    "on the Haldimand Tract",
    "along the Grand River.",
  ].forEach((s, i) => g.fillText(s, 114, 223 + 20 * i, 192));
  g.fillStyle = "#f4cc5e";
  g.fillRect(67, 447, 94, 3);
}

export function partyWall(b: Build) {
  // UW's PAC tour shows the lift beyond the pair towards the gym.
  // SLC already owns the exterior leaves at u = 53.985.
  b.box(48.391, 2.655, -20.151, 7.803, 5.215, 0.144, chalk);
  b.walls.add([44.493, -20.214], [52.287, -20.214]);
  b.panel(
    49.181,
    1.922,
    -20.241,
    1.042,
    1.041,
    Math.PI,
    (g, w, h) => shield(g, w / 2, h / 2, w * 0.955),
    240,
  );
  b.box(48.467, 0.117, -20.231, 7.622, 0.129, 0.016, 0x999791);
  b.box(50.67, 4.721, -21.555, 12.016, 1.055, 2.596, chalk);
  b.box(51.177, 3.73, -20.875, 0.233, 0.118, 0.206, 0x272828);
  b.box(51.177, 4.295, -20.875, 0.038, 1.066, 0.038, stainless);
  b.box(56.727, 2.643, -20.146, 2.059, 5.204, 0.167, chalk);
  b.box(
    56.727,
    1.307,
    -20.253,
    1.835,
    2.508,
    0.109,
    stainless,
    0,
    0,
    0,
    t.zinc,
  );
  for (const sign of [-1, 1]) {
    b.box(
      56.727 + sign * 0.389,
      1.193,
      -20.317,
      0.77,
      2.274,
      0.042,
      0xb7b7bb,
      0,
      0,
      0,
      t.zinc,
    );
    b.box(
      56.727 + sign * 0.804,
      1.2,
      -20.358,
      0.062,
      2.301,
      0.123,
      0x858786,
      0,
      0,
      0,
      t.zinc,
    );
  }
  b.box(56.727, 2.434, -20.331, 0.31, 0.127, 0.021, dark);
  b.sign(
    56.727,
    2.436,
    -20.344,
    0.27,
    0.108,
    Math.PI,
    "1    ▲",
    "#171717",
    "#faead8",
  );
  b.box(56.086, 1.03, -20.354, 0.073, 0.204, 0.027, 0x66686a, 0, 0, 0, t.zinc);
  b.walls.add([55.697, -20.33], [57.686, -20.33]);
  b.panel(47.666, 2.059, -24.686, 2.754, 2.616, half, river, 608);
}
