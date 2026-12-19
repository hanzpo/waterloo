import type { BufferGeometry, Color, Material, Matrix4 } from "three";
import type { Build } from "./build.ts";
import type { Point } from "./types.ts";
import { MeshStandardMaterial } from "three";
import { PI, canvas, textures as t } from "./build.ts";
import { axes } from "./plan.ts";
import { mainLevel, flock } from "./student-floor.ts";
import { checkout, noticeboard } from "./student-displays.ts";
import { frame, chalk, taskLight } from "./student-room.ts";

const side = PI / 2;
const packs = [
  "#1b6684",
  "#bd2822",
  "#4c3834",
  "#dd8721",
  "#1b734a",
  "#402a73",
  "#d7ad2c",
  "#803423",
];
const titles = [
  "SALT",
  "BBQ",
  "CHOC",
  "SPICY",
  "HERB",
  "BERRY",
  "CORN",
  "ROAST",
];
const stock = new WeakMap<
  Map<
    string,
    {
      g: BufferGeometry;
      m: Material;
      list: [Matrix4, string | number | Color | undefined][];
    }
  >,
  MeshStandardMaterial
>();
function groceries(b: Build) {
  // A shared sheet for all the bottles, caps and bag fronts. Keep real
  // depth on each shelf and the crimped foil returns at eye height.
  const key = b.instances;
  if (stock.has(key)) return stock.get(key);
  const map = canvas(768, 384, (g) => {
    g.fillStyle = "#2c2b2e";
    g.fillRect(0, 0, 768, 384);
    g.textAlign = "center";
    packs.forEach((c, i) => {
      g.save();
      g.translate(i * 96, 0);
      const film = g.createLinearGradient(0, 0, 96, 0);
      for (const [u, v] of [
        [0, "#242324"],
        [0.21, c],
        [0.75, c],
        [1, "#181818"],
      ] satisfies [number, string][])
        film.addColorStop(u, v);
      g.fillStyle = film;
      g.fillRect(0, 0, 96, 159);
      g.fillStyle = "#f9d97a";
      g.beginPath();
      g.arc(49, 72, 29, 0, 2 * PI);
      g.fill();
      g.fillStyle = "#bb4126";
      g.fillRect(7, 51, 82, 25);
      g.fillStyle = "#fff2c8";
      g.font = "italic 900 20px Arial";
      g.fillText(titles[i], 48, 71, 71);
      for (let j = 0; j < 6; j++) {
        g.fillStyle = j % 2 ? "#f5cc68" : "#c68545";
        g.beginPath();
        g.ellipse(
          23 + (j % 3) * 22,
          107 + 17 * Math.floor(j / 3),
          15,
          9,
          0.6 * j + i * 0.3,
          0,
          2 * PI,
        );
        g.fill();
      }
      g.fillStyle = "#ffebc790";
      g.fillRect(7, 8, 82, 2);
      g.fillRect(7, 148, 82, 2);
      g.fillStyle = "#ffffff35";
      g.fillRect(9, 17, 3, 110);
      g.fillRect(80, 34, 5, 96);
      g.fillStyle = "#161719";
      g.fillRect(0, 160, 96, 224);
      g.fillStyle = i % 3 ? "#352523" : "#7ca0a9";
      g.beginPath();
      g.moveTo(32, 181);
      g.lineTo(64, 181);
      g.lineTo(64, 204);
      g.quadraticCurveTo(87, 226, 87, 249);
      g.lineTo(87, 363);
      g.quadraticCurveTo(86, 377, 68, 377);
      g.lineTo(26, 377);
      g.quadraticCurveTo(8, 377, 9, 364);
      g.lineTo(9, 249);
      g.quadraticCurveTo(8, 223, 32, 204);
      g.closePath();
      g.fill();
      g.fillStyle = c;
      g.fillRect(28, 166, 40, 19);
      g.fillRect(9, 253, 78, 76);
      g.fillStyle = "#f8f7df";
      g.font = "italic 900 17px Arial";
      g.fillText(["Cola", "TEA", "Pop", "ICE"][i % 4], 47, 292, 66);
      g.fillStyle = "#f8eed9";
      g.fillRect(23, 315, 50, 3);
      g.fillStyle = "#ffffff43";
      g.fillRect(17, 241, 5, 117);
      g.fillRect(42, 195, 4, 24);
      g.restore();
    });
  });
  const m = new MeshStandardMaterial({
    map,
    roughness: 0.53,
    emissiveMap: map,
    emissive: 0x67605a,
  });
  stock.set(key, m);
  return m;
}
function stockFace(
  b: Build,
  point: (u: number, v: number) => Point,
  y: number,
  v: number,
  u: number,
  w: number,
  h: number,
  id: number,
  bottle = false,
) {
  const l = (id + 0.021) / 8,
    r = (id + 0.979) / 8,
    top = bottle ? 0.577 : 0.998,
    bottom = bottle ? 0.011 : 0.593;
  const corners = [
    [u - w / 2, v],
    [u + w / 2, v],
    [u + w / 2 - 0.014, v - 0.028],
    [u - w / 2 + 0.014, v - 0.028],
  ];
  const uv = [
      [l, bottom],
      [r, bottom],
      [r, top],
      [l, top],
    ],
    tri = [0, 1, 2, 0, 2, 3];
  if (!bottle) {
    corners.push([u - w / 2 + 0.03, v - 0.122], [u + w / 2 - 0.03, v - 0.122]);
    uv.push([l + 0.006, bottom], [r - 0.006, bottom]);
    tri.push(0, 3, 4, 2, 1, 5, 2, 5, 4, 2, 4, 3);
  }
  b.face(
    corners.map(([x, z], i) => {
      const [X, Z] = point(x, z);
      return [X, y + (i === 2 || i === 3 ? h : 0), Z];
    }),
    groceries(b)!,
    uv,
    tri,
  );
}
export function cooler(
  b: Build,
  x: number,
  z: number,
  a: number,
  brand: string | null,
  color: string | null,
  index = 0,
) {
  const { point } = axes(x, z, a);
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
    const [X, Z] = point(u, v);
    b.box(X, y, Z, w, h, d, c, a, 0, 0, m);
  };
  box(0, 1, 0, 0.846, 2, 0.71, 0x292a2b);
  box(0, 1.11, 0.389, 0.722, 1.506, 0.082, 0x111517);
  for (const s of [-1, 1]) {
    box(s * 0.392, 1.128, 0.513, 0.048, 1.62, 0.246, 0x68686a);
    box(s * 0.353, 1.093, 0.53, 0.015, 1.468, 0.024, 0xeeeae2, t.lit);
  }
  for (let i = 0; i < 5; i++) {
    const y = 0.351 + i * 0.291;
    box(0, y, 0.527, 0.764, 0.035, 0.227, 0xc7c4b6);
    for (let j = 0; j < 6; j++)
      stockFace(
        b,
        point,
        y + 0.016,
        0.58,
        -0.297 + j * 0.118,
        0.119,
        0.268,
        (index + 3 * i + Math.floor(j / 3)) % 8,
        true,
      );
  }
  box(0, 1.078, 0.649, 0.745, 1.466, 0.016, 0xb4c7d4, t.insideGlass);
  box(0.301, 1.164, 0.691, 0.032, 0.583, 0.058, 0x505053);
  box(0, 1.938, 0.499, 0.842, 0.234, 0.302, 0x27262a);
  if (brand) {
    const [X, Z] = point(0, 0.661);
    b.sign(X, 1.935, Z, 0.78, 0.179, a, brand, color!);
  }
  b.walls.add(point(-0.411, 0.518), point(0.411, 0.518), 0.103);
}
function shelf(b: Build, x: number, z: number, count: number, a = 0) {
  const width = count * 0.221,
    half = width * 0.5;
  const back = axes(x, z, a).point;
  b.box(x, 0.713, z, width, 1.323, 0.153, 0x242327, a);
  b.contact(x, z, width + 0.88, 1.521, 0.016, a);
  b.walls.add(back(-half + 0.315, 0), back(half - 0.315, 0), 0.425, false);
  for (const [i, h] of [0.139, 0.46, 0.781, 1.102].entries()) {
    b.box(x, h, z, width + 0.018, 0.051, 0.813, 0x27272a, a);
    for (const angle of [a, a + PI]) {
      const { point } = axes(x, z, angle);
      const [X, Z] = point(0, 0.402);
      b.box(X, h + 0.022, Z, width, 0.074, 0.036, 0xb4332e, angle);
      const [l, r] = point(0, 0.173);
      b.box(l, h + 0.139, r, width - 0.037, 0.223, 0.223, 0x573932, angle);
      for (let j = 0; j < count; j++) {
        const u = 0.221 * (j + 0.5) - half;
        const k =
          (Math.floor(j / 2) +
            2 * i +
            Math.round(z * 13) +
            Math.round(angle * 3)) %
          8;
        stockFace(
          b,
          point,
          h + 0.041,
          0.357,
          u,
          0.215,
          0.215 + 0.031 * ((i + j) % 3),
          k,
        );
      }
    }
  }
}

function freezer(b: Build, z: number, name: string, bg: number) {
  // Chests sit in the alcove alongside 1502, beyond the shop opening.
  b.box(9.042, 0.433, z, 0.73, 0.845, 0.981, bg);
  b.box(9.041, 0.861, z, 0.765, 0.07, 0.969, chalk);
  b.box(9.041, 0.909, z, 0.612, 0.032, 0.823, 0x889997);
  b.box(9.047, 0.922, z, 0.041, 0.029, 0.794, frame);
  b.walls.rect(9.041, z, 0.754, 0.97);
  b.panel(
    9.412,
    0.437,
    z,
    0.921,
    0.651,
    side,
    (g, w, h) => {
      g.fillStyle = "#" + bg.toString(16).padStart(6, "0");
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 3; i++) {
        g.save();
        g.translate(w * (0.25 + i * 0.251), h * 0.61);
        g.rotate(0.29 * i - 0.28);
        g.fillStyle = "#d89548";
        g.beginPath();
        g.moveTo(-0.121 * w, 0);
        g.lineTo(0.121 * w, 0);
        g.lineTo(0, h * 0.334);
        g.closePath();
        g.fill();
        g.fillStyle = ["#e7c9a7", "#664131", "#f0c0b1"][i];
        g.beginPath();
        g.arc(0, 0, 0.119 * w, 0, PI * 2);
        g.fill();
        g.restore();
      }
      g.fillStyle = "#fcf1cf";
      g.textAlign = "center";
      g.font = "italic 900 " + h * 0.194 + "px Georgia";
      g.fillText(name, w * 0.5, h * 0.269, w * 0.9);
    },
    192,
  );
}

export function shopAisle(hall: Build) {
  const b = hall.raised(flock - mainLevel);
  const ceiling = 3.014 + mainLevel - flock;
  b.floor(
    [
      [-0.843, 17.398],
      [8.634, 17.398],
      [8.634, 25.632],
      [-0.843, 25.632],
    ],
    0,
    t.quartz,
  );
  b.box(-0.927, 1.946, 21.528, 0.182, 4.443, 8.356, 0xb99e80);
  b.walls.add([-0.842, 17.392], [-0.842, 25.649], 0.052);
  b.box(3.899, 0.351, 25.657, 9.552, 0.702, 0.124, 0x916d4c);
  b.walls.add([-0.875, 25.613], [8.652, 25.613], 0.079);
  b.box(8.628, 1.812, 22.744, 0.163, 3.691, 5.856, 0x5b493d);
  b.walls.add([8.626, 19.741], [8.626, 25.643], 0.081);
  b.box(8.666, 1.818, 24.175, 0.221, 3.686, 4.806, 0x65534a);
  b.box(9.559, 1.863, 21.804, 1.942, 3.812, 0.128, 0x564738);
  b.walls.add([8.628, 21.794], [10.55, 21.794], 0.065);
  // Glazed return toward 1504. Clear vision above the counter lets the
  // display lights read from the slope and the landing.
  b.box(3.937, 0.58, 17.4, 9.507, 1.163, 0.146, 0x635043);
  b.walls.add([-0.828, 17.399], [8.622, 17.399], 0.076);
  b.box(3.928, 3.37, 17.403, 9.525, 0.71, 0.133, 0x7d5641);
  b.box(
    3.932,
    2.088,
    17.4,
    9.467,
    1.881,
    0.025,
    0xc3cfca,
    0,
    0,
    0,
    t.insideGlass,
  );
  for (let i = 0; i <= 7; i++)
    b.box(-0.775 + i * 1.339, 2.112, 17.405, 0.052, 1.925, 0.123, 0x292b2b);

  // Recessed roller shutter, red sign rail and thin framed ads.
  b.box(8.617, 3.053, 18.622, 0.22, 1.155, 2.474, 0xc52927);
  b.box(8.639, 2.474, 18.637, 0.231, 0.093, 2.454, 0xa6a4a1);
  b.panel(
    8.736,
    2.921,
    18.607,
    2.296,
    0.729,
    side,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      g.fillStyle = "#ac2121";
      g.fillRect(0, 0, w, h);
      for (const [i, title] of ["24/7", "Flock Stop", "FAIR TRADE"].entries()) {
        const width = i === 1 ? w * 0.46 : w * 0.205,
          x = w * [0.128, 0.5, 0.872][i];
        g.fillStyle = i === 1 ? "#f5ddbb" : "#252526";
        g.fillRect(x - width / 2, h * 0.092, width, h * 0.816);
        g.fillStyle = i === 1 ? "#232025" : "#fff0d1";
        g.textAlign = "center";
        g.font = "900 " + h * (i === 1 ? 0.226 : 0.141) + "px Arial";
        g.fillText(title, x, h * 0.573, width * 0.906);
        g.fillStyle = i === 1 ? "#e4ad23" : "#a9a5a1";
        g.fillRect(x - width * 0.217, h * 0.658, width * 0.434, h * 0.027);
      }
    },
    384,
  );
  for (const z of [17.496, 19.81])
    b.box(8.624, 1.25, z, 0.121, 2.501, 0.085, frame);
  b.box(9.481, ceiling + 0.046, 19.589, 2.236, 0.226, 4.396, chalk);
  b.box(3.888, 2.889, 21.527, 9.593, 0.127, 8.409, chalk);
  for (const v of [18.498, 20.491, 22.414, 24.386]) {
    taskLight(b, 2.103, 2.797, v, 1.534);
    taskLight(b, 6.456, 2.797, v, 1.534);
  }

  for (let i = 0; i < 7; i++)
    cooler(b, -0.364, 24.771 - i * 0.901, side, null, null, i);
  b.box(-0.059, 2.323, 22.045, 0.76, 0.52, 6.419, 0xede5d8);
  b.sign(
    0.333,
    2.322,
    22.082,
    3.716,
    0.43,
    side,
    "Cold Beverages",
    "#e4ded4",
    "#282827",
  );
  for (let i = 0; i < 5; i++)
    cooler(b, 3.17 + i * 0.905, 24.969, PI, null, null, 2 * i);
  b.box(4.991, 2.329, 24.473, 4.51, 0.538, 0.343, 0xbf2b2b);
  b.sign(4.98, 2.335, 24.288, 2.202, 0.295, PI, "Grab & Go", "#ac2022");
  shelf(b, 4.463, 21.369, 21);
  shelf(b, 4.411, 23.106, 20);
  shelf(b, 7.353, 21.562, 6, side);
  // Staff side on the right, beverage cases on the left, clear aisle
  // through to the wall coolers and past the end of both gondolas.
  b.box(4.987, 0.509, 18.882, 4.638, 1.018, 0.676, 0x744e36);
  b.box(4.987, 1.052, 18.882, 4.795, 0.09, 0.808, 0x302c2a);
  b.walls.rect(4.987, 18.882, 4.794, 0.81);
  checkout(b, 4.291, 1.099, 18.943, 0);
  checkout(b, 6.136, 1.099, 18.943, 0);
  b.box(2.845, 1.832, 17.542, 2.336, 1.347, 0.105, 0x42352c);
  b.box(2.845, 2.471, 17.668, 2.441, 0.172, 0.328, 0xbd2726);
  const front = axes(4.988, 19.309, 0).point,
    back = axes(2.845, 17.705, 0).point;
  for (let i = 0; i < 3; i++) {
    const y = 0.137 + i * 0.288;
    b.box(4.988, y, 19.309, 4.619, 0.032, 0.157, frame);
    for (let j = 0; j < 19; j++)
      stockFace(
        b,
        front,
        y + 0.014,
        0.037,
        (j - 9) * 0.24,
        0.231,
        0.217,
        (i + j) % 8,
      );
    b.box(2.845, 1.39 + i * 0.31, 17.705, 2.303, 0.021, 0.34, frame);
    for (let j = 0; j < 10; j++)
      stockFace(
        b,
        back,
        1.404 + i * 0.31,
        0.144,
        (j - 4.5) * 0.231,
        0.221,
        0.256,
        (i * 4 + Math.floor(j / 3)) % 8,
      );
  }
  freezer(b, 20.295, "Ice Cream", 0x85361c);
  freezer(b, 21.294, "Drumstick", 0x234e89);
  b.panel(
    8.75,
    1.693,
    20.833,
    1.733,
    1.377,
    side,
    (g: CanvasRenderingContext2D, w: number, h: number) =>
      noticeboard(g, w, h, 4, 2, "#423733"),
    224,
  );
}
