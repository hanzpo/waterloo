import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { PI, textures as t } from "./build.ts";
import { axes } from "./plan.ts";
import { maple } from "./door-panels.ts";
import { pane } from "./door-joinery.ts";
import { frame, chalk, white, taskLight, partition } from "./student-room.ts";
import { expansionTile } from "./student-studio.ts";

const side = PI / 2;
const face = side + 0.117;
const { point } = axes(-28.687, -161.592, face);
const oak = 0xe9c99d,
  metal = 0xb8b8b1;

export function blackGold(b: Build) {
  const box = (
    u: number,
    y: number,
    d: number,
    w: number,
    h: number,
    depth: number,
    c: number,
    m?: MeshStandardMaterial,
  ) => {
    const [x, z] = point(u, d);
    b.box(x, y, z, w, h, depth, c, face, 0, 0, m);
  };
  const foot = (l: number, r: number, d = 0) =>
    b.walls.add(point(l, d), point(r, d), 0.102);
  const far = 18.27;
  // The upper floor trims only the edge of this double height room.
  // Follow the folding partition with a lower soffit over the track.
  const a = point(0, 0),
    z = point(far, 0),
    w = point(far, -9.646),
    s = point(0, -11.049);
  partition(b, a, s, 4.27, 0xdfdfd8);
  partition(b, w, z, 4.27, 0xd8d6cd);
  partition(b, w, s, 4.27, 0xa8a7a1);
  partition(b, [-26.011, -158.337], [-26.011, -161.274], 3.449, oak);
  partition(b, [-26.011, -161.274], a, 3.453, oak);
  b.floor([a, s, w, z], 4.171, expansionTile, [], true);
  box(far / 2, 3.677, -1.453, far, 0.998, 0.142, chalk);
  box(far / 2, 3.299, -0.711, far, 0.119, 1.566, chalk);
  box(far / 2, 3.017, -0.039, far, 0.574, 0.212, chalk);
  box(far / 2, 2.727, -0.019, far, 0.088, 0.124, frame);
  for (const [l, r] of [
    [0, 0.479],
    [8.458, 8.864],
    [15.882, 16.32],
    [17.886, far + 0.019],
  ]) {
    box((l + r) / 2, 1.379, 0, r - l, 2.741, 0.289, oak, maple());
    foot(l, r);
  }
  // Three open door pairs break two banks of glass. One printed plane
  // per bank keeps the privacy film continuous where the panels meet.
  for (const [l, r, n] of [
    [2.73, 8.458, 5],
    [10.078, 15.882, 5],
  ]) {
    const width = r - l;
    const [x, v] = point((l + r) / 2, 0);
    pane(b, x, 1.369, v, width, 2.67, t.insideGlass, 0xe5f3f0, face);
    box((l + r) / 2, 0.041, 0, width, 0.081, 0.095, metal);
    foot(l, r);
    for (let i = 0; i <= n; i++)
      box(
        l + (i * width) / n,
        1.366,
        0,
        i === 0 || i === n ? 0.041 : 0.016,
        2.716,
        0.063,
        metal,
      );
    const [X, Z] = point((l + r) / 2, 0.019);
    b.panel(X, 1.434, Z, width, 1.399, face, flockFilm, 944);
  }
  // Sliding leaves are parked tight together at the clear ends of the track.
  for (const u of [2.651, 10.001, 15.932]) {
    box(u, 1.379, -0.266, 0.107, 2.741, 0.646, oak, maple());
    box(u, 1.386, 0.035, 0.115, 0.131, 0.057, frame);
    foot(u, u, -0.207);
  }
  const [sx, sz] = point(0.224, 0.169);
  b.panel(
    sx,
    1.511,
    sz,
    0.369,
    0.484,
    face,
    (g, W, H) => {
      g.fillStyle = "#252625";
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#efc951";
      g.fillRect(0, 0.747 * H, W, 0.014 * H);
      g.fillStyle = "#fff";
      g.font = "bold 31px Arial";
      g.fillText("Black & Gold", 12, 75, W - 23);
      g.fillText("Room", 12, 108);
      g.font = "bold 26px Arial";
      g.fillText("SLC 2144", 12, H - 27);
      g.font = "13px Arial";
      g.fillText("Waterloo Undergraduate Student Association", 12, 24, W - 24);
    },
    272,
  );
  // Pull-down projection screen, wall speakers and the dark roller blinds
  // lining the western windows. Leave the hall in its open configuration.
  box(0.145, 2.134, -5.651, 0.115, 2.718, 4.272, frame);
  box(0.227, 2.134, -5.651, 0.069, 2.537, 4.107, white);
  box(0.195, 3.495, -5.651, 0.213, 0.196, 4.523, metal);
  for (const d of [-8.326, -2.965])
    box(0.219, 2.592, d, 0.273, 0.581, 0.309, 0x252628);
  for (let i = 0; i < 8; i++) {
    const t0 = i / 8,
      t1 = (i + 1) / 8;
    const at = (p: number) => point(far * p, -10.842 + 1.403 * p);
    b.line(at(t0 + 0.003), at(t1 - 0.003), 2.145, 0.043, 3.971, 0x484745);
    b.line(at(t0 + 0.003), at(t1 - 0.003), 0.148, 0.055, 0.034, 0x8f918e);
  }
  for (let i = 0; i < 7; i++) {
    const u = 1.131 + i * 2.652;
    const width = 8.532 - u * 0.075;
    const [x, v] = point(u, -1.893 - width / 2);
    taskLight(b, x, 4.128, v, width, face - side);
  }
  seating(b);
}

// Short trapezoidal sides and a cantilevered skid distinguish the chairs
// outside 2144 from the sled chairs on the desks beyond the corner.
function seating(b: Build) {
  const x = -24.737;
  const rug = [
    "gggggbbgg",
    "gyyggbbbg",
    "ggbgggggg",
    "gbbbggyyg",
    "gggggbbgg",
    "bgggggggb",
    "bbyygggbb",
    "gggggbbgg",
    "gbbggbbgg",
    "gbbgggbyg",
    "gbbbggbgg",
    "ggggbggbb",
    "byygggggb",
    "bggggbbgg",
    "ggbbggyyg",
    "gbbgggbbg",
  ];
  const tones: Record<string, MeshStandardMaterial> = {};
  for (const [k, r, g, d] of [
    ["g", 1.37, 1.358, 1.372],
    ["y", 3.82, 2.33, 0.169],
    ["b", 0.112, 0.121, 0.112],
  ] satisfies [string, number, number, number][]) {
    const m = (tones[k] = t.broadloom.clone());
    m.color.setRGB(r, g, d);
  }
  for (const [i, row] of rug.entries()) {
    let l = x - 2.7;
    const z = -174.121 - i * 0.6;
    for (const band of row.match(/(.)\1*/g)!) {
      const r = l + band.length * 0.6;
      b.floor(
        [
          [l, z],
          [r, z],
          [r, z - 0.6],
          [l, z - 0.6],
        ],
        0.009,
        tones[band[0]],
      );
      l = r;
    }
  }
  for (let i = 0; i < 3; i++) {
    const z = -175.815 - i * 3.113;
    for (const s of [-1, 1]) {
      for (const k of [-1, 1]) {
        const a = -s * side + s * k * 0.159;
        const u = x + s * 1.097,
          v = z + k * 0.581;
        const gold = (s === k) !== (i === 1);
        const color = gold ? 0xd2a449 : 0x45474a;
        const { point: p } = axes(u, v, a);
        const slab = (
          d: number,
          y: number,
          h: number,
          w: number,
          H: number,
          D: number,
          c: number,
          roll = 0,
          pitch = 0,
        ) => {
          const [X, Z] = p(d, h);
          b.box(X, y, Z, w, H, D, c, a, pitch, roll);
        };
        slab(0, 0.286, 0, 0.723, 0.282, 0.737, frame);
        slab(0, 0.428, 0.073, 0.606, 0.133, 0.602, 0x515354);
        slab(0, 0.526, -0.327, 0.826, 0.733, 0.126, color, 0, -0.159);
        for (const j of [-1, 1]) {
          slab(j * 0.335, 0.413, 0.017, 0.109, 0.531, 0.719, color, -0.151 * j);
          slab(j * 0.301, 0.092, 0.006, 0.042, 0.062, 0.707, metal);
          slab(j * 0.301, 0.139, -0.308, 0.042, 0.15, 0.057, metal);
        }
        b.walls.add(p(0, -0.144), p(0, 0.135), 0.381, false);
        b.contact(u, v, 1.428, 1.349, 0.021, a);
      }
    }
    b.box(x, 0.558, z, 0.532, 0.046, 0.945, 0xcea67c);
    b.box(x, 0.278, z, 0.07, 0.521, 0.07, frame);
    b.box(x, 0.051, z, 0.446, 0.051, 0.754, frame);
    b.walls.rect(x, z, 0.532, 0.945, false);
  }
}

// Frosted film on the Black & Gold Room's folding glass wall. The
// illustrated geese are original motifs, drawn in alternating profiles.
function flockFilm(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "rgba(223,224,218,.62)";
  g.fillRect(0, 0, w, h);
  for (let r = 0; r < 5; r++)
    for (let j = 0; j < 20; j++) {
      const i = j + 7 * r;
      g.save();
      g.translate(((j + 0.5) * w) / 20, ((r + 0.51) * h) / 5);
      g.rotate(
        [0.32, -0.341, 0.04, -0.256, 0.126, -0.212, 0.153, -0.035][i % 8],
      );
      g.scale((j + r) % 2 ? -1 : 1, 1);
      g.fillStyle = ["#4c5150", "#544d4a", "#453933", "#655748", "#343735"][
        i % 5
      ];
      g.beginPath();
      g.moveTo(-15, 14);
      g.bezierCurveTo(-10, 1, -19, -13, -5, -16);
      g.bezierCurveTo(3, -18, 8, -12, 10, -7);
      g.lineTo(19, -2);
      g.lineTo(11, 0);
      g.bezierCurveTo(5, 2, -4, -4, -3, 5);
      g.lineTo(1, 15);
      g.fill();
      g.fillStyle = "#eee6ce";
      g.beginPath();
      g.ellipse(-4, -5, 5, 3, 0.422, 0, 2 * PI);
      g.fill();
      g.beginPath();
      g.arc(2, -10, 1.62, 0, 2 * PI);
      g.fill();
      if (i % 7 === 3 || i % 11 === 8) {
        g.fillStyle = i % 11 === 8 ? "#bf7a6b" : "#8c9baa";
        g.fillRect(-14, -15, 23, 3);
        g.fillRect(-10, -19, 15, 5);
      }
      g.restore();
    }
}
