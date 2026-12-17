import type { MeshStandardMaterial } from "three";
import type { Build } from "./build.ts";
import { eastGrade } from "./east-grade.ts";
import { textures as tx } from "./build.ts";
import {
  elora,
  eloraPiers,
  eloraRegisters,
  eloraWalls,
  flowerBeds,
} from "./elora-floor.ts";
import { eloraFloor } from "./phillip-grade.ts";
import { shopPanels, pen } from "./shop-panel.ts";
import { firePlate } from "./residence-signs.ts";
import { drape } from "./paving.ts";

// Wordmarks sit on the transoms. The two larger signs stand above the
// copper elm coping on individual feet, in front of the graphite bays.
function lettering(
  g: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  w: number,
  face: string,
  colour: string,
  relief = 0,
) {
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = face;
  if (relief) {
    g.fillStyle = "#282e33";
    g.fillText(value, x + relief, y + relief, w);
    g.strokeStyle = "#292e32";
    g.lineWidth = relief * 0.72;
    g.strokeText(value, x, y, w);
  }
  g.fillStyle = colour;
  g.fillText(value, x, y, w);
}
function crown(g: CanvasRenderingContext2D) {
  g.fillStyle = "#a62a3c";
  g.fillRect(4, 7, 85, 69);
  lettering(g, "RO", 46, 35, 80, "bold 50px Arial", "#fefbf3");
  lettering(g, "REZ-ONE", 46, 65, 68, "bold 12px Arial", "#fff");
  lettering(
    g,
    "E L O R A   H O U S E",
    534,
    49,
    862,
    "bold 94px Arial",
    "#d5d9da",
    5,
  );
}
function hooland(g: CanvasRenderingContext2D) {
  lettering(
    g,
    "好 來 冰 室",
    280,
    62,
    503,
    "bold 110px sans-serif",
    "#e9eae4",
    6,
  );
  g.fillStyle = "#a04948";
  g.strokeStyle = "#f4eedd";
  g.lineWidth = 6;
  g.beginPath();
  g.roundRect(103, 119, 354, 43, 22);
  g.fill();
  g.stroke();
  lettering(
    g,
    "HOOLAND RESTAURANT",
    280,
    143,
    313,
    "bold 24px Arial",
    "#fff5d9",
  );
}
function heytea(g: CanvasRenderingContext2D) {
  g.shadowColor = "#fffff2";
  g.shadowBlur = 8;
  lettering(g, "H E Y T E A", 282, 71, 530, "bold 116px Arial", "#fafbf5", 5);
  lettering(g, "喜 茶", 663, 71, 176, "bold 91px sans-serif", "#fffef8", 4);
}
function yogurt(g: CanvasRenderingContext2D) {
  pen(
    g,
    "#fafff2",
    "M36 94 Q30 72 38 47 L13 23 Q42 24 54 38 Q71 23 90 26 L110 9 L107 46 Q134 74 101 112 L52 114 L40 135 L32 110 L12 110 Z",
  );
  for (const i of [60, 91]) {
    g.fillStyle = "#317c74";
    g.beginPath();
    g.arc(i, 68, 4.3, 0, Math.PI * 2);
    g.fill();
  }
  pen(g, "#319987", "M 70 87 Q 79 99 88 86", 4);
  g.shadowColor = "#b2fff2";
  g.shadowBlur = 9;
  g.font = "bold italic 110px Georgia";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineWidth = 11;
  g.strokeStyle = "#f4fff3";
  g.strokeText("Hi Yogurt", 395, 77, 473);
  g.fillStyle = "#13aca9";
  g.fillText("Hi Yogurt", 395, 77, 473);
}
function tahinis(g: CanvasRenderingContext2D) {
  lettering(
    g,
    "TAHINI’S",
    239,
    84,
    448,
    "bold 131px Impact, Arial",
    "#f3f2ea",
    9,
  );
  pen(
    g,
    "#bc202f",
    "M503 31 Q532 6 556 32 Q602 72 558 130 L527 159 L500 133 Q452 71 503 31Z",
  );
  for (let j = 0; j < 5; j++) {
    g.fillStyle = "#f8eee0";
    g.fillRect(502 + j * 3, 55 + j * 13, 51 - j * 6, 9);
  }
}
function directory(g: CanvasRenderingContext2D) {
  g.fillStyle = "#424347";
  g.fillRect(0, 0, 180, 416);
  lettering(g, "250", 90, 37, 130, "bold 40px Arial", "#eee6cf");
  const tenants = [
    "T A H I N I ’ S",
    "Hi Yogurt",
    "H E Y T E A",
    "好 來 冰 室",
    "ELORA HOUSE",
  ];
  for (const [n, tenant] of tenants.entries()) {
    g.fillStyle = "#e5e3de";
    g.fillRect(11, 72 + n * 67, 158, 62);
    lettering(
      g,
      tenant,
      90,
      104 + n * 67,
      146,
      n === 1 ? "italic bold 24px Georgia" : "bold 19px Arial",
      ["#9f2526", "#14827d", "#222324", "#743a35", "#515055"][n],
    );
  }
}
function menu(g: CanvasRenderingContext2D) {
  g.fillStyle = "#282c2e";
  g.fillRect(0, 0, 650, 213);
  for (const [j, flavour] of ["GRAPE", "STRAWBERRY", "MANGO"].entries()) {
    const x = j * 216 + 12;
    g.fillStyle = ["#d6c1da", "#efc4bf", "#efd193"][j];
    g.fillRect(x, 9, 194, 156);
    const y = g.createLinearGradient(0, 43, 0, 148);
    y.addColorStop(0, "#ffffef");
    y.addColorStop(0.3, "#eee3cc");
    y.addColorStop(1, ["#7b3667", "#b32b42", "#d66a19"][j]);
    pen(g, y, `M ${x + 62} 45 h70 l-6 95 h-58Z`);
    g.fillStyle = "#ffffed";
    g.fillRect(x + 59, 36, 76, 10);
    lettering(g, "HEYTEA", x + 97, 85, 51, "bold 10px Arial", "#222");
    lettering(g, flavour, x + 97, 189, 168, "bold 19px Arial", "#edeade");
  }
}
export function eloraHouse(b: Build) {
  eloraWalls(b.walls);
  eloraCourt(b);
  const sign = shopPanels(b, elora, eloraRegisters, eloraFloor);
  sign(
    52.263,
    4.258,
    -20.928,
    0.538,
    0.538,
    Math.PI,
    128,
    128,
    (g: CanvasRenderingContext2D) => firePlate(g, 250),
    128,
  );
  sign(46.443, 7.307, -23.838, 5.65, 0.525, Math.PI, 970, 90, crown);
  sign(
    46.443,
    5.786,
    -22.732,
    1.56,
    0.281,
    Math.PI,
    238,
    50,
    (g: CanvasRenderingContext2D) =>
      lettering(g, "2 5 0", 119, 26, 202, "bold 44px Arial", "#efebe4"),
    192,
  );
  sign(47.343, 8.804, 2.706, 10.972, 1.013, 0, 970, 90, crown, 768);
  sign(
    61.043,
    8.704,
    2.738,
    8.93,
    0.842,
    0,
    880,
    83,
    (g: CanvasRenderingContext2D) =>
      lettering(
        g,
        "250  P H I L L I P",
        437,
        46,
        862,
        "bold 84px Arial",
        "#ced3d3",
        5,
      ),
  );
  sign(35.192, 2.64, 0.146, 2.569, 0.782, 0, 562, 171, hooland);
  sign(44.333, 2.65, 0.159, 3.54, 0.659, 0, 780, 145, heytea);
  sign(48.994, 2.647, 0.168, 2.871, 0.692, 0, 655, 158, yogurt);
  sign(61.181, 2.654, 0.16, 2.761, 0.807, 0, 604, 176, tahinis);
  sign(62.037, 3.272, 7.821, 1.524, 3.521, 0, 180, 416, directory, 192);
  sign(43.768, 2.265, -8.354, 3.167, 1.036, 0, 650, 213, menu);
  sign(
    34.295,
    2.331,
    -9.354,
    4.913,
    1.043,
    0,
    764,
    162,
    (g: CanvasRenderingContext2D) => {
      g.fillStyle = "#2d4f43";
      g.fillRect(0, 0, 764, 162);
      g.strokeStyle = "#dfb987";
      g.lineWidth = 3;
      g.strokeRect(7, 7, 750, 148);
      lettering(
        g,
        "好 來 冰 室",
        382,
        48,
        432,
        "bold 54px sans-serif",
        "#f1ead6",
      );
      for (const [i, item] of [
        "PINEAPPLE BUN",
        "MILK TEA",
        "BEEF NOODLES",
      ].entries()) {
        const x = 136 + 246 * i;
        lettering(g, item, x, 119, 213, "bold 22px Arial", "#ece4cb");
        g.fillStyle = "#cfad89";
        g.fillRect(x - 69, 90, 138, 3);
      }
    },
  );
  sign(
    49.523,
    2.219,
    -8.342,
    3.692,
    0.761,
    0,
    604,
    125,
    (g: CanvasRenderingContext2D) => {
      for (const [i, item] of [
        "MANGO",
        "LYCHEE",
        "PURPLE RICE",
        "STRAWBERRY",
      ].entries()) {
        const x = i * 151;
        g.fillStyle = ["#ffe4a6", "#f8e7dc", "#ded0e3", "#f5cac4"][i];
        g.fillRect(x, 0, 151, 125);
        g.fillStyle = "#fffdf7";
        g.fillRect(x + 47, 18, 57, 6);
        pen(g, "#fffdf7", "M" + (x + 49) + " 28 h53 l-5 53 h-43 Z");
        lettering(
          g,
          "Hi",
          x + 75,
          54,
          36,
          "italic bold 25px Georgia",
          "#0f8c83",
        );
        lettering(g, item, x + 75, 103, 135, "bold 17px Arial", "#286264");
      }
    },
  );
  sign(
    53.287,
    1.667,
    -4.207,
    2.391,
    0.467,
    -Math.PI / 2,
    538,
    108,
    (g: CanvasRenderingContext2D) => {
      lettering(
        g,
        "Hi Yogurt",
        269,
        52,
        511,
        "italic bold 94px Georgia",
        "#f2f1db",
        4,
      );
    },
    384,
  );
  sign(
    58.975,
    2.217,
    -8.855,
    6.217,
    0.976,
    0,
    916,
    144,
    (g: CanvasRenderingContext2D) => {
      g.fillStyle = "#191e2a";
      g.fillRect(0, 0, 916, 144);
      for (const [i, item] of [
        "CHICKEN",
        "GYRO",
        "FALAFEL",
        "SHAWARMA",
      ].entries()) {
        const x = i * 229;
        g.fillStyle = "#233c6e";
        g.fillRect(x + 4, 4, 221, 136);
        lettering(g, item, x + 114, 31, 186, "bold 28px Arial", "#fffdeb");
        g.fillStyle = "#ba3244";
        g.fillRect(x + 28, 55, 172, 3);
        for (const [j, type] of ["WRAPS", "BOWLS"].entries()) {
          lettering(
            g,
            type,
            x + 114,
            84 + j * 33,
            158,
            "bold 21px Arial",
            "#f9e0d1",
          );
        }
      }
    },
  );
  const local = b.raised(eloraFloor);
  const box = (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    c: number,
    m?: MeshStandardMaterial,
  ) => {
    const [x, z] = elora.point(u, v);
    local.box(x, y, z, w, h, d, c, elora.angle, 0, 0, m);
  };
  for (const u of [
    42.425, 44.125, 46.815, 49.509, 52.165, 57.382, 60.583, 64.777,
  ])
    box(u, 8.401, 2.455, 0.041, 0.214, 0.364, 0x39373b);
  box(62.037, 3.274, 7.649, 1.586, 3.571, 0.251, 0x3b4148);
  box(62.037, 0.901, 7.666, 0.469, 1.214, 0.189, 0x655955);
  for (const [u, v] of eloraPiers)
    local.contact(...elora.point(u, v), 1.23, 1.15, 0.021, elora.angle);
  // A continuous walk between the tree beds and the entrances, including
  // a south return around the corner of Tahini's. Keep slabs out of shops.
  const pave = (l: number, r: number, v: number, w: number) =>
    drape(
      b,
      (
        [
          [l, v],
          [r, v],
          [r, w],
          [l, w],
        ] satisfies [number, number][]
      ).map((p) => elora.point(...p)),
      0.009,
      tx.path,
    );
  pave(26.2, 66.94, 0, 9.22);
  pave(26.2, 29.02, -2.371, 0);
  pave(63.77, 66.94, -2.99, 0);
  for (const [a, c, n, f] of flowerBeds) {
    const width = c - a,
      span = f - n;
    box((a + c) / 2, -0.005, (n + f) / 2, width, 0.546, span, 0xaca398);
    box(
      (a + c) / 2,
      0.295,
      (n + f) / 2,
      width - 0.22,
      0.07,
      span - 0.213,
      0x473c30,
    );
    for (const v of [n + 0.06, f - 0.06])
      box((a + c) / 2, 0.303, v, width, 0.069, 0.125, 0xcac1b3);
    for (const u of [a + 0.06, c - 0.06])
      box(u, 0.303, (n + f) / 2, 0.118, 0.069, span - 0.254, 0xcac1b3);
  }
}

// The public stair between 250 and 256 ends above the retail frontage.
// Continue that landing around the rear canopy and down to the service lane.
function eloraCourt(b: Build) {
  const apron = (outline: number[][], material = tx.path, lift = 0.013) =>
    drape(b, outline, lift, material);
  apron([
    [615.335, 17.621],
    [652, 17.621],
    [652, 19.1],
    [646.31, 19.26],
    [643.81, 20.54],
    [643.35, 23.39],
    [640.82, 23.46],
    [640.91, 19.72],
    [631.85, 19.93],
    [631.9, 22.17],
    [628.82, 22.32],
    [628.72, 20.4],
    [620.21, 20.64],
    [620.37, 26.3],
    [615.53, 26.43],
  ]);
  apron(
    [
      [644.55, 18.04],
      [647.65, 18.35],
      [648.5, 42.18],
      [652, 44.64],
      [652, 48.161],
      [649.35, 49.62],
      [649.88, 66.3],
      [647.31, 66.35],
      [646.88, 50.44],
      [644.66, 50.47],
      [644.38, 41.78],
      [645.35, 41.75],
    ],
    tx.pavers,
    0.019,
  );
  apron(
    [
      [616.23, 66.54],
      [622.44, 66.42],
      [624.86, 66.85],
      [627.8, 67.54],
      [652, 66.215],
      [652, 72.786],
      [625.2, 73.4],
      [622.74, 73.21],
      [619.77, 72.91],
      [616.36, 73.17],
    ],
    tx.road,
    0.004,
  );
  apron([
    [616.36, 73.99],
    [652, 74.168],
    [652, 75.971],
    [616.41, 75.77],
  ]);
  // The rail follows the crest. Separate lengths keep the posts seated on
  // both grade breaks, even at the narrow foot of the drive.
  const fence = [
    [623.58, 76.22],
    [628.47, 76.22],
    [638.61, 76.22],
    [646.64, 76.22],
    [652, 76.22],
    [658, 76.21],
    [664.976, 76.171],
  ];
  const metal = 0x35383a;
  for (let j = 1; j < fence.length; j++) {
    const [x, z] = fence[j - 1],
      [u, v] = fence[j];
    const a = eastGrade(x, z),
      c = eastGrade(u, v);
    b.walls.below(Math.max(a!, c!) + 1.1).add([x, z], [u, v], 0.074);
    for (const y of [0.41, 1.063])
      b.tube([x, a! + y, z], [u, c! + y, v], 0.061, metal);
    const count = Math.ceil((u - x) / 2.86);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      b.box(
        x + (u - x) * t,
        a! + (c! - a!) * t + 0.485,
        z + (v - z) * t,
        0.077,
        1.21,
        0.077,
        metal,
      );
    }
  }
}
