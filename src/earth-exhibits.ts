import type { Build } from "./build.ts";
// Original wall illustrations. The map is drawn in the same order as
// the successive drops in the Great Lakes water feature beneath it.
const lakes = [
  [
    [2, 44],
    [6, 30],
    [11, 24],
    [15, 14],
    [22, 17],
    [31, 29],
    [28, 36],
    [24, 32],
    [17, 37],
    [11, 36],
    [8, 44],
  ],
  [
    [19, 43],
    [24, 45],
    [26, 57],
    [26, 70],
    [23, 86],
    [20, 91],
    [17, 88],
    [15, 75],
    [18, 58],
  ],
  [
    [31, 42],
    [36, 47],
    [40, 57],
    [38, 67],
    [34, 70],
    [31, 63],
    [28, 60],
    [29, 56],
    [27, 49],
  ],
  [
    [39, 73],
    [43, 70],
    [49, 64],
    [55, 62],
    [53, 69],
    [44, 78],
    [38, 78],
  ],
  [
    [52, 55],
    [59, 49],
    [65, 48],
    [71, 45],
    [67, 51],
    [59, 57],
    [55, 59],
  ],
];

function landscape(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  index: number,
) {
  const colours = [
    ["#99b4c3", "#637e94", "#38555f", "#24383c", "#d8cfae"],
    ["#d9ab85", "#ab745f", "#814833", "#583523", "#f3ce85"],
    ["#d6d7bd", "#849c8c", "#516c61", "#2f4947", "#efe8c4"],
    ["#7896b9", "#a6bdcf", "#566d87", "#303c51", "#dac3a0"],
    ["#dbc1a3", "#af8c73", "#6c6663", "#383938", "#f2d496"],
  ][index % 5];
  const [sky, ...layers] = colours;
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  g.fillStyle = layers[3];
  g.beginPath();
  g.arc(w * 0.725, h * 0.25, h * 0.128, 0, Math.PI * 2);
  g.fill();
  for (let j = 0; j < 3; j++) {
    g.beginPath();
    g.moveTo(0, h);
    for (let i = 0; i <= 34; i++) {
      const a = i / 34;
      const ridge =
        Math.sin(13 * a - index - 6 * j) * 0.073 +
        Math.cos(25 * a + j) * 0.037 +
        Math.sin(41 * a + j) * 0.023 +
        Math.abs(Math.sin(80 * a + j)) * 0.037;
      g.lineTo(a * w, h * (0.287 + j * 0.19 + ridge));
    }
    g.lineTo(w, h);
    g.fillStyle = layers[j];
    g.fill();
  }
  g.fillStyle = layers[1];
  g.fillRect(0, h * 0.842, w, h * 0.16);
  for (let i = 0; i < 28; i++) {
    g.fillStyle = i % 4 ? layers[2] : layers[3];
    g.fillRect(
      (0.5 + 0.477 * Math.sin(i * 7.313)) * w,
      h * (0.849 + i * 0.0055),
      w * (0.016 + i * 0.002),
      h * 0.006,
    );
  }
}

function greatLakes(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#1c3744";
  g.fillRect(0, 0, w, h);
  const x = (u: number) => w * (0.041 + 0.00814 * u),
    y = (u: number) => (h * u) / 100;
  g.strokeStyle = "#3c5362";
  g.lineWidth = 1;
  for (let i = 1; i < 42; i++) {
    g.beginPath();
    g.moveTo((i * w) / 42, 0);
    g.lineTo((i * w) / 42, h);
    g.stroke();
  }
  for (let i = 1; i < 9; i++) {
    g.beginPath();
    g.moveTo(0, (i * h) / 9);
    g.lineTo(w, (i * h) / 9);
    g.stroke();
  }
  for (const lake of lakes) {
    g.beginPath();
    for (const [u, v] of lake) g.lineTo(x(u), y(v));
    g.closePath();
    g.fillStyle = "#75acb6";
    g.fill();
    g.strokeStyle = "#a9d9db";
    g.lineWidth = 1.22;
    g.stroke();
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "600 " + h * 0.067 + "px Arial";
  g.fillStyle = "#f4eddb";
  for (const [u, v, name] of [
    [16, 9, "Superior"],
    [8, 68, "Michigan"],
    [40, 40, "Huron"],
    [52, 81, "Erie"],
    [62, 34, "Ontario"],
  ] satisfies [number, number, string][])
    g.fillText(name, x(u), y(v));
  g.textAlign = "left";
  g.fillStyle = "#ecd085";
  g.font = "bold " + h * 0.083 + "px Arial";
  g.fillText("EARTH SCIENCES MUSEUM", w * 0.663, h * 0.281, w * 0.3);
  g.fillStyle = "#f8f1df";
  g.font = "bold " + h * 0.196 + "px Georgia";
  g.fillText("The Great Lakes", w * 0.661, h * 0.503, w * 0.309);
  g.font = h * 0.092 + "px Arial";
  g.fillStyle = "#bfd9da";
  g.fillText(
    "Follow the water to the St. Lawrence",
    w * 0.663,
    h * 0.754,
    w * 0.29,
  );
}

function assayPanel(title: string, sub: string[], index: number) {
  return (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = "#e2dbbf";
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(0.03 * w, 0.072 * h);
    landscape(g, 0.383 * w, 0.856 * h, index);
    g.restore();
    g.fillStyle = "#80643d";
    g.fillRect(w * 0.448, h * 0.104, w * 0.085, h * 0.052);
    g.textBaseline = "middle";
    g.fillStyle = "#363632";
    g.font = "bold " + h * 0.16 + "px Georgia";
    g.fillText(title, w * 0.448, h * 0.362, w * 0.518);
    g.font = h * 0.103 + "px Arial";
    for (const [i, line] of sub.entries())
      g.fillText(line, w * 0.448, h * (0.573 + 0.144 * i), w * 0.51);
  };
}

// A separate illustration for the upper gallery. Draw in mural units
// so the outlines and stippling stay in register on smaller textures.
function mastodon(g: CanvasRenderingContext2D, w: number, h: number) {
  g.save();
  g.scale(w / 960, h / 320);
  const sky = g.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, "#9caeb6");
  sky.addColorStop(0.62, "#e4ceb0");
  sky.addColorStop(1, "#755d43");
  g.fillStyle = sky;
  g.fillRect(0, 0, 960, 320);
  g.beginPath();
  g.arc(708, 88, 36, 0, Math.PI * 2);
  g.fillStyle = "#eed7a6";
  g.fill();
  for (const [i, tint] of ["#8a9393", "#616f66", "#435754"].entries()) {
    const line = (x: number) =>
      148 + i * 29 + Math.sin(x * 0.013 + i) * 23 + Math.cos(x * 0.038) * 4;
    g.fillStyle = tint;
    g.beginPath();
    g.moveTo(0, 320);
    for (let x = 0; x <= 965; x += 5) g.lineTo(x, line(x));
    g.lineTo(965, 320);
    g.fill();
    for (let j = 0; j < 86; j++) {
      const x = 6 + j * 11.4 + 3 * Math.cos(j * 8.29),
        y = line(x) + 5;
      const m =
        (43 + 23 * Math.sin(13.3 * j) + 24 * Math.cos(j * 0.238)) *
        (0.85 + i * 0.155);
      g.beginPath();
      g.moveTo(x - m * 0.208, y);
      g.lineTo(x, y - m);
      g.lineTo(x + m * 0.208, y);
      g.fill();
    }
  }
  g.fillStyle = "#978362";
  g.fillRect(0, 231, 960, 89);
  for (let j = 0; j < 166; j++) {
    g.fillStyle = ["#61543e", "#c3ad83", "#806744"][j % 3];
    g.fillRect(
      13 + ((j * 37) % 952),
      231 + ((j * 61) % 85),
      4 + (j % 18),
      0.68 + (j % 3),
    );
  }
  function herd(x: number, y: number, s: number, colour: string) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.fillStyle = colour;
    g.beginPath();
    g.moveTo(-125, -97);
    g.bezierCurveTo(-112, -188, 8, -160, 48, -175);
    g.bezierCurveTo(99, -184, 117, -140, 129, -107);
    g.bezierCurveTo(152, -69, 129, -25, 169, -19);
    g.bezierCurveTo(150, -4, 131, -18, 125, -44);
    g.lineTo(103, -93);
    g.lineTo(82, -77);
    g.lineTo(91, -14);
    g.lineTo(103, -8);
    g.lineTo(100, 0);
    g.lineTo(55, 0);
    g.lineTo(44, -67);
    g.lineTo(19, -7);
    g.lineTo(-17, -7);
    g.lineTo(13, -65);
    g.lineTo(-46, -69);
    g.lineTo(-36, -19);
    g.lineTo(-23, -11);
    g.lineTo(-24, -4);
    g.lineTo(-61, -3);
    g.lineTo(-89, -64);
    g.lineTo(-103, -12);
    g.lineTo(-91, -1);
    g.lineTo(-135, -1);
    g.lineTo(-122, -88);
    g.lineTo(-142, -54);
    g.closePath();
    g.fill();
    g.fillStyle = "#9b7154";
    g.beginPath();
    g.ellipse(57, -124, 23, 29, -0.41, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(107, -86);
    g.quadraticCurveTo(174, -68, 191, -105);
    g.quadraticCurveTo(179, -58, 110, -73);
    g.fillStyle = "#eddbab";
    g.fill();
    g.fillStyle = "#1c2625";
    g.fillRect(96, -116, 6, 5);
    g.restore();
  }
  herd(779, 247, 0.554, "#554335");
  herd(864, 251, 0.293, "#634938");
  herd(527, 284, 1.106, "#4a392e");
  g.fillStyle = "#263b39";
  g.fillRect(0, 0, 324, 320);
  g.fillStyle = "#f2cc86";
  g.font = "bold 15px Arial";
  g.fillText("EARTH SCIENCES MUSEUM", 31, 58, 258);
  g.fillStyle = "#efdfc7";
  g.font = "bold 46px Georgia";
  g.fillText("Ice Age", 30, 139);
  g.fillText("Ontario", 30, 191);
  g.font = "19px Georgia";
  g.fillText("The American mastodon", 32, 261);
  g.restore();
}

export function exhibitArt(b: Build) {
  const west = -Math.PI / 2,
    north = Math.PI;
  b.panel(157.394, 3.232, 5.282, 5.293, 1.751, 0, mastodon, 1024);
  b.panel(
    165.086,
    -0.767,
    13.821,
    1.852,
    0.987,
    -west,
    assayPanel("Dino Room", ["See the fossils from", "the next corridor."], 2),
    384,
  );
  b.panel(
    157.591,
    -1.116,
    18.234,
    3.151,
    1.176,
    north - 0.215,
    assayPanel(
      "Earth Sciences Museum",
      ["Dino Room    /    Water Room", "Mineral Room    /    Mine Tunnel"],
      4,
    ),
    512,
  );
  for (const y of [1.514, 5.53]) {
    b.sign(
      171.869,
      y + 1.508,
      41.898,
      0.9,
      0.681,
      north,
      "EIT    " + (y < 2 ? "02" : "03"),
      "#285953",
    );
    b.panel(
      161.033,
      y + 1.561,
      41.899,
      3.198,
      0.841,
      north,
      assayPanel(
        "Earth Sciences Museum",
        ["Gallery stairs to the exhibit floor", "Mine Tunnel on level one"],
        y < 2 ? 2 : 3,
      ),
    );
  }
  b.panel(169.319, -0.07, 13.549, 5.666, 0.915, west, greatLakes, 1024);
  for (let i = 0; i < 5; i++)
    b.panel(
      169.309,
      -1.158,
      11.273 + i * 1.138,
      0.917,
      0.557,
      west,
      (g, w, h) => landscape(g, w, h, i),
      192,
    );
  for (const [x, y, z, w, h, a, title, sub, i] of [
    [
      133.519,
      -1.043,
      39.391,
      1.621,
      0.759,
      0,
      "Silver from Cobalt",
      ["The silver mines of", "northern Ontario"],
      3,
    ],
    [
      139.113,
      -1.003,
      39.391,
      2.397,
      0.759,
      0,
      "A mine in the 1960s",
      ["Rail cars carried ore", "out of the workings."],
      1,
    ],
    [
      142.741,
      -1.017,
      39.391,
      2.84,
      0.756,
      0,
      "The Cobalt mine tunnel",
      ["Look for the ore carts", "and mineral specimens."],
      4,
    ],
    [
      156.979,
      -1.035,
      37.825,
      1.708,
      0.78,
      north,
      "Geology in the field",
      ["A geologist’s office", "and a mine tunnel"],
      2,
    ],
    [
      158.883,
      -1.035,
      37.825,
      1.708,
      0.78,
      north,
      "Mining in Ontario",
      ["Cobalt and the", "silver rush"],
      0,
    ],
    [
      160.785,
      -1.035,
      37.825,
      1.708,
      0.78,
      north,
      "Granite gneiss",
      ["Look up through the", "openings in the floor."],
      1,
    ],
  ] satisfies [
    number,
    number,
    number,
    number,
    number,
    number,
    string,
    string[],
    number,
  ][])
    b.panel(x, y, z, w, h, a, assayPanel(title, sub, i), 384);
  for (const [i, title] of [
    "Prospecting",
    "Ore samples",
    "The assay office",
    "Silver",
  ].entries()) {
    b.panel(
      [149.674, 150.824, 151.965, 153.233][i],
      -0.985,
      36.122,
      0.997,
      0.683,
      0,
      (g, w, h) => {
        landscape(g, w, h, i + 1);
        g.fillStyle = "#f4e8c6";
        g.font = "bold " + h * 0.098 + "px Georgia";
        g.fillText(title, w * 0.065, h * 0.743, w * 0.889);
      },
      256,
    );
  }
  for (const [x, z, a, label] of [
    [158.691, 9.312, -west, "Albertosaurus"],
    [158.289, 7.281, -west, "Dimetrodon"],
    [156.049, 6.112, 0, "Cave bear"],
  ] satisfies [number, number, number, string][])
    b.sign(
      x + 0.021 * Math.sin(a),
      -2.438,
      z + 0.021 * Math.cos(a),
      0.432,
      0.193,
      a,
      label,
      "#b09a67",
      "#221c17",
    );
  b.sign(
    164.699,
    -1.978,
    28.748,
    1.47,
    0.254,
    -west,
    "Tyrannosaurus rex",
    "#632e20",
    "#ffe2b0",
  );
  b.sign(
    157.081,
    -1.676,
    36.111,
    1.587,
    0.244,
    0,
    "Granite gneiss    •    9 m",
    "#393530",
    "#f4e4c4",
  );
  for (const [i, title] of [
    "The fossil record",
    "Dinosaur tracks",
    "Ancient seas",
  ].entries()) {
    b.panel(
      [157.589, 158.561, 159.523][i],
      -1.53,
      4.694,
      0.789,
      1.391,
      0,
      (g, w, h) => {
        g.fillStyle = "#d7cba5";
        g.fillRect(0, 0, w, h);
        g.save();
        g.translate(0.044 * w, 0.219 * h);
        landscape(g, 0.912 * w, 0.317 * h, 3 - i);
        g.restore();
        g.fillStyle = "#333027";
        g.font = "bold " + h * 0.063 + "px Georgia";
        g.fillText(title, w * 0.046, h * 0.135, w * 0.911);
        g.fillStyle = "#654b32";
        g.lineWidth = h * 0.009;
        for (let j = 0; j < 2; j++) {
          g.beginPath();
          for (let k = 0; k < 156; k++) {
            const theta = 0.144 * k,
              r = 0.0041 * w * k * 0.337;
            g.lineTo(
              0.5 * w + r * Math.cos(theta) + 0.061 * j * w,
              0.747 * h + r * Math.sin(theta),
            );
          }
          g.strokeStyle = j ? "#b79865" : "#63482d";
          g.stroke();
        }
      },
      192,
    );
  }
}
