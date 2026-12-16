import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import type { Point } from "./types.ts";
import { lindenRow, walnutRow } from "./lester-parking.ts";
import { textures as t } from "./build.ts";
import { planWalls } from "./plan-walk.ts";
import { stairEdges } from "./levels.ts";
import { layers as towers } from "./lester-walls.ts";
import { layers as mall } from "./linden-walls.ts";
import {
  linden,
  chamfer,
  lindenStair,
  walnut,
  porch,
} from "./university-retail.ts";

// Plate centres and angles in the Linden Village and Lester Towers models.
// prettier-ignore
const signs: [string, number, number, number, number, number, number][] = [
  ["202",846.1221,7.519,246.8956,1.072,0.37,4.9196],
  ["203",806.8958,7.87,196.7686,1.955,0.332,2.5639],
  ["coco",796.1476,6.938,195.8009,1.206,1.26,3.3493],
  ["menu0",796.1488,5.761,195.8067,1.779,0.219,3.3493],
  ["lamian",798.0322,6.938,195.4037,1.206,1.26,3.3493],
  ["menu1",798.0334,5.761,195.4096,1.779,0.219,3.3493],
  ["foodie",799.9168,6.938,195.0065,1.206,1.26,3.3493],
  ["menu2",799.918,5.761,195.0124,1.779,0.219,3.3493],
  ["chefz",801.8014,6.938,194.6094,1.206,1.26,3.3493],
  ["menu3",801.8026,5.761,194.6153,1.779,0.219,3.3493],
  ["coco",811.1604,6.939,201.6743,1.174,1.124,1.7785],
  ["lamian",811.5291,6.939,203.4239,1.174,1.124,1.7785],
  ["foodie",811.8978,6.939,205.1734,1.174,1.124,1.7785],
  ["chefz",812.2665,6.939,206.923,1.174,1.124,1.7785],
  ["dental",792.7249,6.469,194.7674,1.66,2.594,3.3493],
  ["nuri",788.3877,7.247,195.6886,1.976,0.861,3.3493],
  ["directory",794.5176,6.898,195.7867,0.945,2.183,3.3493],
  ["floor1",791.8766,7.491,205.1883,0.337,0.127,1.7785],
  ["floor2",791.8766,11.611,205.1883,0.337,0.127,1.7785],
  ["dental2",805.1279,9.854,203.2072,3.839,0.485,3.3493],
  ["tea",795.1963,7.976,209.0866,4.982,0.717,3.3493],
  ["prices",795.6277,6.914,211.1336,4.854,0.847,3.3493],
  ["noodles",800.2488,7.976,208.0218,4.801,0.717,3.3493],
  ["prices",800.6802,6.914,210.0688,4.673,0.847,3.3493],
  ["kitchen",804.9026,7.976,207.0411,4.155,0.717,3.3493],
  ["prices",805.334,6.914,209.0881,4.027,0.847,3.3493],
  ["dental2",809.4581,7.81,206.079,3.845,0.586,3.3493],
  ["nuri",794.1805,7.806,199.7831,3.122,0.672,1.7785],
  ["upper",795.9114,12.096,208.8889,6.433,0.717,3.3493],
  ["prices",796.3428,11.034,210.9359,6.305,0.847,3.3493],
  ["foodie",799.6743,10.929,209.6942,2.216,2.217,1.7785],
  ["sushi",801.8833,11.093,210.6227,0.961,1.192,3.3493],
  ["bowl",803.3148,11.093,210.321,0.961,1.192,3.3493],
  ["teaart",804.7464,11.093,210.0193,0.961,1.192,3.3493],
];

const counters: Record<string, string[]> = {
  tea: ["CoCo", "FRESH TEA & JUICE", "#d95c21"],
  noodles: ["SONG'S", "LA MIAN", "#982721"],
  kitchen: ["Hey Chefz", "KITCHEN", "#452f29"],
  upper: ["foodie fruitie", "SUSHI  •  ROLLS  •  BENTO", "#206345"],
};
function lettering(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  key: string,
) {
  const rect = (colour: string, x = 0, y = 0, ww = 1, hh = 1) => {
    g.fillStyle = colour;
    g.fillRect(w * x, h * y, w * ww, h * hh);
  };
  function text(
    label: string,
    y: number,
    size: number,
    colour = "#fff",
    width = 0.935,
    x = 0.5,
    face = "bold",
  ) {
    g.fillStyle = colour;
    g.textBaseline = "middle";
    g.textAlign = "center";
    g.font = face + " " + size * h + "px Arial";
    g.fillText(label, x * w, y * h, w * width);
  }
  function disc(
    x: number,
    y: number,
    r: number,
    colour: string,
    stroke = false,
  ) {
    g.beginPath();
    g.arc(w * x, h * y, Math.min(w, h) * r, 0, 2 * Math.PI);
    if (stroke) {
      g.strokeStyle = colour;
      g.lineWidth = w * 0.019;
      g.stroke();
    } else {
      g.fillStyle = colour;
      g.fill();
    }
  }
  const ivory = "#fcf4db",
    leaf = "#6cb632",
    charcoal = "#211d1b";
  if (counters[key]) {
    const [name, kicker, colour] = counters[key];
    rect(colour);
    text(name, 0.381, 0.61, ivory, 0.868);
    text(kicker, 0.813, 0.206, ivory, 0.845, 0.5, "500");
  } else if (key === "foodie") {
    disc(0.5, 0.426, 0.311, leaf, true);
    disc(0.5, 0.475, 0.24, leaf);
    rect("#19211e", 0.226, 0.383, 0.551, 0.069);
    text("foodie fruitie", 0.853, 0.153);
    for (const x of [0.41, 0.5, 0.59]) {
      g.strokeStyle = leaf;
      g.lineWidth = 0.021 * w;
      g.beginPath();
      g.moveTo(x * w, 0.343 * h);
      g.quadraticCurveTo((x + 0.08) * w, 0.24 * h, x * w, 0.127 * h);
      g.stroke();
    }
  } else if (key === "coco") {
    disc(0.5, 0.352, 0.246, ivory);
    disc(0.581, 0.318, 0.206, "#232120");
    disc(0.447, 0.315, 0.038, ivory);
    text("CoCo", 0.738, 0.23, "#ff7034", 0.772, 0.5, "italic bold");
    text("FRESH TEA & JUICE", 0.911, 0.065);
  } else if (key === "lamian" || key === "chefz") {
    disc(0.5, 0.398, 0.309, ivory, true);
    text(
      key === "lamian" ? "宋" : "HEY",
      0.415,
      key === "lamian" ? 0.36 : 0.168,
      ivory,
      0.491,
    );
    text(key === "lamian" ? "SONG’S" : "Hey Chefz", 0.807, 0.146);
    if (key === "lamian") text("LA MIAN", 0.956, 0.063);
  } else if (key.startsWith("menu")) {
    text(
      ["FRESH TEA", "HAND PULLED NOODLES", "SUSHI & ROLLS", "HOT KITCHEN"][
        +key[4]
      ],
      0.5,
      0.55,
    );
  } else if (key.startsWith("dental")) {
    if (key === "dental") {
      rect("#e0e9eb");
      disc(0.5, 0.236, 0.277, "#245780");
      text("UD", 0.236, 0.14, ivory);
      text("UNIVERSAL", 0.53, 0.119, "#234764");
      text("DENTAL", 0.656, 0.105, "#234764", 0.74);
      rect("#30728c", 0, 0.781, 1, 0.219);
      text("203 LESTER", 0.89, 0.058);
    } else {
      rect("#504b49");
      text("UNIVERSAL DENTAL", 0.523, 0.613, "#faf7f1");
    }
  } else if (key === "nuri") {
    text("Andrew Nuri", 0.456, 0.407, "#ee4639", 0.967, 0.5, "italic bold");
    text("S T U D I O", 0.825, 0.169);
  } else if (key === "directory") {
    rect("#181b1c");
    text("LINDEN", 0.11, 0.097);
    text("V I L L A G E", 0.201, 0.058);
    for (const [i, row] of [
      "2   Foodie Fruitie",
      "1   Universal Dental",
      "1   Andrew Nuri",
      "1   CoCo",
      "1   Song’s La Mian",
      "1   Hey Chefz",
    ].entries()) {
      rect("#766b58", 0.08, 0.279 + i * 0.111, 0.84, 0.005);
      text(row, 0.336 + i * 0.111, 0.048, ivory, 0.839);
    }
  } else if (key === "prices") {
    rect("#342c28");
    for (const [i, [title, ...options]] of [
      ["CLASSICS", "House special", "Original", "Vegetarian", "Spicy"],
      ["SPECIALS", "Lunch combo", "Dinner special", "Family combo", "Take out"],
      ["DRINKS", "Oolong tea", "Green tea", "Soft drinks", "Water"],
    ].entries()) {
      const x = (i + 0.5) / 3;
      text(title, 0.163, 0.173, ivory, 0.262, x);
      rect("#f5b564", x - 0.135, 0.282, 0.27, 0.014);
      for (const [j, label] of options.entries())
        text(label, 0.388 + j * 0.165, 0.131, "#e4dac9", 0.268, x, "500");
    }
  } else if (key === "sushi" || key === "bowl" || key === "teaart") {
    const tea = key === "teaart",
      roll = key === "sushi";
    rect(tea ? "#dfa537" : roll ? "#18463e" : "#ab3028");
    disc(0.5, 0.568, 0.41, "#f8e2b9");
    if (tea) {
      rect("#b47545", 0.329, 0.362, 0.343, 0.427);
      rect("#f8e7c3", 0.289, 0.362, 0.423, 0.049);
      rect("#221817", 0.475, 0.245, 0.048, 0.121);
      for (let i = 0; i < 6; i++)
        disc(
          0.376 + 0.112 * (i % 3),
          0.685 + 0.068 * Math.floor(i / 3),
          0.038,
          "#352119",
        );
    } else if (roll) {
      for (const [x, y] of [
        [0.371, 0.462],
        [0.594, 0.539],
        [0.417, 0.663],
        [0.659, 0.714],
      ]) {
        disc(x, y, 0.127, "#202c26");
        disc(x, y, 0.093, "#fffaf2");
        disc(x, y, 0.041, "#f47c4f");
      }
    } else {
      disc(0.5, 0.566, 0.346, "#ab6932");
      for (let i = 0; i < 6; i++) {
        disc(
          0.34 + (i % 3) * 0.157,
          0.437 + 0.231 * Math.floor(i / 3),
          0.088,
          i % 2 ? "#8eb15a" : "#ffd490",
        );
      }
    }
    text(
      tea ? "MILK TEA" : roll ? "MAKI ROLLS" : "RICE BOWLS",
      0.119,
      0.096,
      ivory,
      0.85,
    );
  } else if (key.startsWith("floor")) {
    rect("#121419");
    text(key.slice(-1), 0.515, 0.923, "#f6b66d");
  } else if (key === "203") {
    text("203   LESTER", 0.503, 0.586, charcoal, 0.89);
  } else {
    text("202", 0.551, 0.934, "#544339");
    text("202", 0.495, 0.918);
  }
}

export function lesterStreet(b: Build, p: ReturnType<typeof ringPaving>) {
  planWalls(b.walls, towers);
  planWalls(b.walls, mall);
  stairEdges(b.walls, lindenStair);
  for (const [key, x, y, z, w, h, a] of signs)
    b.panel(
      x,
      y,
      z,
      w,
      h,
      a,
      (g, W, H) => lettering(g, W, H, key),
      w < 1.29 ? 160 : w > 3.9 ? 448 : 288,
    );
  const pad = (
    rim: [
      number[] | Point,
      number[] | Point,
      number[] | Point,
      number[] | Point,
      (number[] | Point)?,
      Point?,
      (number[] | Point)?,
      (number[] | Point)?,
      Point?,
      Point?,
      Point?,
      Point?,
      Point?,
    ],
    y = 0.04,
  ) => p.slab(rim, t.path, y);
  const l = linden.point,
    d = chamfer.point,
    v = walnut.point,
    e = porch.point;
  // Chamfered plinth and the walk from the intersection to the lower riser.
  // prettier-ignore
  pad([[788.63,189.44],[791.51,189.49],[791.49,192.47],l(6.38,-2.512),
      l(-1.621,-2.512),l(-1.49,5.802),[785.79,202.39],[785.03,199.12]]);
  // prettier-ignore
  pad([[795.84,189.49],[811.47,189.51],[813.25,190.38],[814.45,194.91],
      [815.81,201.17],l(23.629,9.35),d(9.083,-3.562),d(8.872,-3.562),
      d(8.872,-5.114),d(.238,-5.114),d(.238,-3.562),d(0,-3.562),l(9.114,-2.51)]);
  // Aisle beside the salon. Match the cut on the avenue and wrap the
  // service drive around the south face of the tower to Lester.
  // prettier-ignore
  p.slab([[782.95,199],[787.45,199],l(-1.48,16.97),l(-.022,18.116),l(-.021,65.147),
     l(21.11,65.147),[824.85,257.12],[828.04,259.16],[834.22,257.92],[835.59,263.88],
     [829.48,265.26],[826.38,267.5],[811.023,270.67],[810.937,273.12],
     [793.73,277.24],[776.58,199.51]],t.road,.014);
  p.curb(
    [
      [776.58, 199.51],
      [793.73, 277.24],
      [810.937, 273.12],
    ],
    -1,
  );
  for (let i = 0; i <= 26; i++)
    p.line(lindenRow(i, 0), lindenRow(i, 1), 0.082, p.white, 0.034);
  p.line(lindenRow(10, 1), lindenRow(25, 1), 0.088, p.white, 0.034);
  // The city road and both walks continue south of the signal. Match
  // the seven-metre section and lower the edge at the two car entrances.
  // prettier-ignore
  p.curb([[822.81,220.55],[831.92,254.091],[832.944,257.772,.04],
    [834.51,263.951,.044],[835.198,266.3],[837.49,276.744]],-1);
  p.curb(
    [
      [845.06, 276.276],
      [840.963, 259.29],
      [830.18, 219.03],
    ],
    1,
  );
  // West porch at 202, the two walk-ups and the lower gravel drives.
  pad([
    e(20.736, -10.45),
    e(24.254, -10.45),
    e(24.992, -5.172),
    e(23.931, -3.718),
    e(19.903, -4.069),
  ]);
  pad(
    [v(-0.014, 0.053), v(-0.014, 45.256), v(-1.614, 45.256), v(-1.608, 0.053)],
    0.038,
  );
  // prettier-ignore
  p.slab([[828.216,210.25],[852.37,209.04],[856.9,204.98],[867.01,205.04],
      [870.81,212.54],[875.11,213.09],[889.73,274.29],[874.694,278.243],
      [872.094,267.431],v(20.935,45.456),v(20.93,.013),v(-.04,.017),
      [838.894,221.189],[835.598,222.488],[829.828,217.918]],t.road,.014);
  // Lone row on the fence line leaves a full aisle between the cars and the east wall.
  for (let i = 0; i <= 17; i++)
    p.line(walnutRow(i, 0), walnutRow(i, 1), 0.085, p.white, 0.034);
  p.curb(
    [
      [875.11, 213.09],
      [889.73, 274.29],
      [874.694, 278.243],
    ],
    1,
  );
  // Dual driveway curb cuts correspond to the paired stoops and the bungalow.
  // prettier-ignore
  for(const [x,r,z] of [[861.07,864.1,187.87],[874.42,876.96,187.83],[893.71,901.18,187.77]]){
   pad([[x,185.856],[r,185.856],[r,z],[x,z]]);
 }
  // prettier-ignore
  for(const rim of [
 [[855.45,189.794],[862.58,189.788],[862.683,206.72],[855.756,207.822]],
 [[874.95,189.78],[879.532,189.817],[879.56,207.649],[875.086,208.424]],
 [[891.434,189.845],[902.963,189.578],[902.821,205.351],[891.313,205.98]]
 ])p.slab(rim,t.road,.017);
  for (const [x, z] of [
    [863.812, 195.767],
    [873.872, 195.767],
    [884.864, 194.579],
  ])
    p.stripe(
      [
        [x, 189.781],
        [x + 0.079, z],
      ],
      1.132,
      t.path,
      0.04,
    );
  pad([
    [903.244, 189.55],
    [911.27, 189.379],
    [911.165, 190.932],
    [903.281, 191.36],
  ]);
}
