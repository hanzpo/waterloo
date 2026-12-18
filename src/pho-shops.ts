import type { Build } from "./build.ts";
import {
  pho,
  phoRegisters,
  phoWalls,
  diningLevel,
  booths,
  fourTops,
  banquette,
} from "./pho-floor.ts";
import { pen, word, tile, relief, meal, shopPanels } from "./shop-panel.ts";
const white = "#fff9e7",
  red = "#c5072c";
function marquee(g: CanvasRenderingContext2D) {
  // The left of the P curves down into the lower hook. Join the h but
  // keep the tilde well clear of the u on small phone screens.
  const letters =
    "M13 34 C17 19 62 16 77 28 C95 43 68 69 37 60 M55 36 L22 85 M18 85 L31 82 M111 27 L78 84 Q108 51 119 54 Q123 54 112 73 C108 84 114 88 128 79 M145 46 C129 56 119 92 145 84 C155 82 166 61 151 52 Q138 47 140 63 Q162 59 163 44 M140 39 C155 37 164 32 158 26 M202 46 C202 30 216 22 236 26 C229 36 201 102 179 81 M235 26 Q231 85 245 83 M195 60 L240 60 M250 58 Q271 32 257 83 Q298 19 291 65 C284 84 293 87 302 76 M310 83 Q315 22 340 29 L320 51 Q306 84 330 56 C356 27 341 76 341 76 Q341 89 358 77 M376 33 C398 -5 410 69 407 86 Q420 55 437 30 L426 32 M440 57 Q457 35 451 61 C433 117 481 64 484 49 C474 94 487 88 496 75 M458 39 C462 25 475 48 482 33";
  const top = g.createLinearGradient(0, 19, 0, 90);
  top.addColorStop(0, "#ffcc22");
  top.addColorStop(0.61, "#f4a810");
  top.addColorStop(1, "#ffcc0d");
  g.save();
  g.shadowColor = "#28201cac";
  g.shadowOffsetY = 8;
  g.shadowOffsetX = 4;
  g.shadowBlur = 7;
  pen(g, "#322a22", letters, 10.4);
  g.restore();
  g.save();
  g.translate(1, -2);
  pen(g, "#9e5a01", letters, 9.1);
  pen(g, top, letters, 7.42);
  g.restore();
}
function bakery(g: CanvasRenderingContext2D) {
  relief(g);
  word(g, "BANH MI SAIGON", 185, 33, 48, 349, red, "bold @ Georgia,serif");
  word(g, "Vietnamese Sub  |  Mini-Baguette", 423, 44, 12.5, 116, "#a41a2d");
}
function greeting(g: CanvasRenderingContext2D) {
  const wall = g.createLinearGradient(0, 0, 187, 319);
  wall.addColorStop(0, "#6c0c1c");
  wall.addColorStop(0.55, "#a61228");
  wall.addColorStop(1, "#751321");
  tile(g, 212, 331, wall);
  g.save();
  g.translate(106, 137);
  for (const [i, l] of Array.from("BANH MI SAIGON").entries()) {
    g.save();
    g.rotate((i - 6.5) * 0.133);
    word(g, l, 0, -88, 16, 13, white, "bold @ Georgia");
    g.restore();
  }
  g.restore();
  const chef =
    "M67 135 L62 107 L67 95 M76 102 L74 130 L91 121 L106 99 L138 128 L136 100 M150 139 L146 101 M75 126 L106 110 L136 126 M104 128 Q99 126 98 130 M112 127 L116 127 M105 131 L104 136 L108 136 M103 141 Q109 145 115 140 M92 121 C90 157 125 159 121 119 M62 132 Q56 145 89 162 L91 177 M150 137 Q152 146 127 162 L125 178 M89 168 Q91 158 116 151 M101 180 C101 159 120 163 118 148 M58 96 Q55 83 64 82 L151 82 L153 97 Q112 99 58 96 M59 88 Q66 91 71 86 T82 86 T93 86 T105 86 T116 86 T126 86 T137 86 T150 86 M59 80 C59 55 143 51 151 81 Z M69 70 L78 74 M79 65 L89 72 M100 63 L111 70 M123 63 L134 70";
  pen(g, white, chef, 2.23);
  pen(g, white, "M92 126L79 147L93 154Z M121 132L128 151L112 157Z");
  word(
    g,
    "VIETNAMESE SUB  |  MINI-BAGUETTE",
    106,
    197,
    9,
    171,
    white,
    "bold @ Georgia",
  );
  word(
    g,
    "ĐẶC BIỆT BÁNH MÌ BAGUETTE",
    106,
    213,
    8.7,
    144,
    white,
    "bold @ Georgia",
  );
  word(g, "Hello Waterloo!", 106, 267, 26, 190, white, "bold @ Georgia");
}
function sub(g: CanvasRenderingContext2D, x: number, y: number, k = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.13 + 0.1 * Math.sin(k));
  const crust = g.createLinearGradient(0, -38, 1, 32);
  for (const [h, c] of [
    [0, "#8f411d"],
    [0.3, "#df822e"],
    [0.42, "#fed171"],
    [0.82, "#f6c358"],
    [1, "#ad550f"],
  ] satisfies [number, string][])
    crust.addColorStop(h, c);
  relief(g);
  pen(
    g,
    crust,
    "M-86 6Q-89 -24 -49 -28 C8 -35 80 -34 84 -10 Q96 22 51 27 C-18 34 -77 39 -86 6Z",
  );
  g.shadowColor = "transparent";
  pen(g, "#f5dfaa", "M-83 1Q10 13 81 -8 Q78 13 45 16 L-63 20Z");
  pen(g, "#572f16", "M-75 -5L76 -9L68 5L-71 16Z");
  for (let n = 0; n < 66; n++) {
    const dx = ((n % 22) - 10.5) * 6.917;
    g.save();
    g.translate(dx, -5 + 0.084 * -dx + 6.5 * Math.cos(n * 1.978));
    g.rotate(Math.sin(n * 4.91 + k) * 1.01);
    g.fillStyle = [
      "#753724",
      "#853518",
      "#ac7a48",
      "#f6c680",
      "#92ab25",
      "#3d751a",
      "#e2611c",
      "#f5e1c6",
    ][(n * 7 + k) % 8];
    g.beginPath();
    g.ellipse(0, 0, 11, 1.37 + ((n * 7) % 3), 0, 0, 7);
    g.fill();
    g.restore();
  }
  pen(
    g,
    "#ffe792",
    "M-53 -21L-44 -15M-27 -26L-15 -18M11 -26L27 -18M38 -27L54 -20",
    3.3,
  );
  g.restore();
}
function baguettes(g: CanvasRenderingContext2D) {
  tile(g, 212, 331, "#991526");
  for (const [i, y] of [32, 81, 136, 184, 238, 293].entries())
    sub(g, i % 2 ? 48 : 159, y, i);
}
function neon(g: CanvasRenderingContext2D) {
  g.shadowColor = "#19b4ff";
  g.shadowBlur = 14;
  word(g, "OPEN", 91, 30, 57, 175, "#c1fdff", "@ Arial");
}
function riceBowls(g: CanvasRenderingContext2D, i: number) {
  tile(g, 450, 143, "#d3d5cc");
  for (let j = 0; j < 3; j++) meal(g, 78 + j * 145, 54, 62, (j + i) % 2);
  tileStrip(g, i % 2 ? "#eac583" : "#64ada3");
  word(
    g,
    [
      "VIETNAMESE CUISINE",
      "PHỞ ANH VŨ",
      "BEEF NOODLE SOUP",
      "RICE & VERMICELLI",
      "FRESH ROLLS",
      "HOUSE SPECIALS",
    ][i],
    224,
    125,
    22,
    399,
    "#372d23",
    "bold @ Georgia",
  );
}
function tileStrip(g: CanvasRenderingContext2D, c: string) {
  g.fillStyle = c;
  g.fillRect(0, 106, 450, 37);
}
export function phoShops(b: Build) {
  phoWalls(b.walls);
  const panel = shopPanels(b, pho, phoRegisters, diningLevel);
  panel(14.782, 4.759, 3.435, 4.986, 1.079, 0, 510, 109, marquee, 1024);
  panel(
    17.656,
    3.791,
    3.317,
    1.098,
    0.607,
    0,
    154,
    89,
    (g: CanvasRenderingContext2D) => {
      relief(g);
      for (const [i, line] of ["Authentic", "Vietnamese", "Cuisine"].entries())
        word(g, line, [65, 76, 51][i], 17 + i * 27, 25, 149);
    },
  );
  panel(20.72, 3.583, 0.081, 4.818, 0.588, 0, 489, 62, bakery, 1024);
  panel(20.681, 1.874, -0.633, 1.564, 2.417, 0, 212, 331, greeting, 384);
  panel(22.313, 1.874, -0.633, 1.564, 2.417, 0, 212, 331, baguettes, 384);
  for (const [x, y] of [
    [12.158, 2.739],
    [18.914, 2.883],
  ])
    panel(x, y, -0.644, 0.594, 0.181, 0, 182, 60, neon, 256);
  for (let i = 0; i < 6; i++)
    panel(
      0.7049 + 1.94 * i,
      0.967,
      -0.623,
      1.881,
      0.577,
      0,
      450,
      143,
      (g: CanvasRenderingContext2D) => riceBowls(g, i),
      384,
    );

  for (const [i, [x, z]] of [...fourTops, ...booths, ...banquette].entries()) {
    const v = z + (i < 5 ? 0.243 : i < 9 ? 0.431 : i < 13 ? -0.441 : -0.244);
    panel(
      x + (i < 5 || i >= 13 ? 0.297 : 0.251),
      0.944,
      v + 0.017,
      0.14,
      0.224,
      0,
      84,
      137,
      (g: CanvasRenderingContext2D) => {
        tile(g, 84, 137, "#44261a");
        word(
          g,
          "Phở Anh Vũ",
          42,
          14,
          13,
          80,
          "#f2ba61",
          "italic bold @ Georgia",
        );
        word(g, "TABLE", 42, 39, 12, 76);
        word(g, String(i + 9), 42, 75, 43, 79);
        tile(g, 84, 3, "#efc893");
        word(g, "WELCOME", 42, 113, 11, 70);
      },
      96,
    ).userData.range = 8.5;
  }
  function placard(
    a: number[],
    b: number[],
    f: number,
    y: number,
    d: number,
    w: number,
    h: number,
    draw: (g: CanvasRenderingContext2D) => void,
  ) {
    const u = b[0] - a[0],
      v = b[1] - a[1],
      angle = Math.atan2(-v, u);
    panel(
      a[0] + u * f + Math.sin(angle) * d,
      y,
      a[1] + v * f + Math.cos(angle) * d,
      w,
      h,
      angle,
      112,
      169,
      draw,
      192,
    );
  }
  placard(
    [3.038, -19.188],
    [-6.437, -9.534],
    0.977,
    1.898,
    0.154,
    0.518,
    0.805,
    (g: CanvasRenderingContext2D) => {
      tile(g, 112, 169, "#f1eee6");
      for (const [i, s] of [
        "PARKING",
        "UNIVERSITY",
        "SHOPS PLAZA",
        "ONLY",
        "PRIVATE PROPERTY",
      ].entries())
        word(
          g,
          s,
          56,
          [17, 47, 69, 95, 132][i],
          [12, 17, 16, 18, 11][i],
          107,
          "#161e2a",
        );
      g.fillStyle = "#222a37";
      g.fillRect(7, 113, 98, 3);
    },
  );
  placard(
    [23.129, -0.675],
    [29.963, -7.182],
    0.85,
    2.884,
    0.19,
    0.261,
    0.394,
    (g: CanvasRenderingContext2D) => {
      tile(g, 112, 169, "#ebe9e6");
      word(g, "P", 56, 51, 62, 79, "#171b1d");
      g.strokeStyle = red;
      g.lineWidth = 8;
      g.beginPath();
      g.arc(56, 48, 38, 0, 7);
      g.stroke();
      pen(g, red, "M31 20L81 76", 7);
      word(g, "FIRE", 56, 111, 26, 98, "#151819");
      word(g, "ROUTE", 56, 143, 26, 93, "#151819");
    },
  );
}
