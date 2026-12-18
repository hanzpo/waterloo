import type { Walls } from "./motion.ts";
import type { BikePose, Campus } from "./types.ts";
import { DoubleSide, MeshStandardMaterial, Vector3 } from "three";
import { Build, texture, textures as t } from "./build.ts";
import { groundShade } from "./ground-shade.ts";
import { physicsGrade, physicsFinish } from "./physics-grade.ts";
import { courtBase } from "./coutts-grade.ts";

const metal = 0x777a78,
  post = 0x313336;
const grade = (x: number, z: number) =>
  physicsGrade(x, z) ?? courtBase(x, z) ?? 0;

// Wheel positions from the undercroft and the row facing the blank brick
// end wall. The offsets leave a straight passage opposite both entrances.
const physicsCycles = [
  [158.219, 164.492, -0.184, 0x374454],
  [160.679, 164.976, 2.972, 0x416647],
  [161.877, 164.433, 0.091, 0x352f2b],
  [165.856, 164.814, 0.22, 0x6b2c23],
  [166.752, 164.607, 3.042, 0xb7b8b4],
  [167.64, 164.356, -0.099, 0x334e68],
  [170.63, 164.712, 3.266, 0x28313b],
  [172.652, 164.511, 0.295, 0x476066],
  [173.558, 164.758, -0.122, 0x6f5740],
  [175.649, 164.633, 0.053, 0x384653],
  [176.392, 164.818, -0.127, 0x376571],
  [179.334, 158.495, -0.176, 0x32485c],
  [180.196, 158.287, -3.089, 0x774339],
  [181.389, 158.412, 0.193, 0x1e2323],
  [182.929, 158.418, -0.219, 0x484d27],
  [183.895, 158.232, 0.033, 0x342d2e],
  [182.483, 154.217, -0.078, 0x2e4f57],
  [183.249, 154.387, 0.177, 0x682c2d],
  [186.286, 154.255, -0.164, 0x647681],
  [189.734, 153.448, 0.113, 0x29323b],
  [190.437, 153.129, 3.23, 0x5b3742],
  [152.198, 141.813, 1.678, 0x383c46],
  [152.604, 143.179, -1.534, 0x596971],
  [152.269, 144.119, 1.438, 0x2a4552],
  [152.967, 147.318, 1.859, 0x3a3029],
];
export const physicsBikePoses = (): BikePose[] => {
  return physicsCycles.map(([x, z, a, color]) => {
    const h = grade(x, z);
    const u = Math.sin(a) * 0.553,
      v = Math.cos(a) * 0.553;
    const slope = (grade(x + u, z + v) - grade(x - u, z - v)) / 1.106;
    const normal = new Vector3(
      -Math.sin(a) * slope,
      1,
      -Math.cos(a) * slope,
    ).normalize();
    return [x, z, a, 0.952, color, h + 0.018, normal];
  });
};
function rack(
  b: Build,
  wall: Walls,
  x: number,
  z: number,
  length: number,
  a = 0,
) {
  const c = Math.cos(a),
    s = Math.sin(a),
    d = length * 0.5;
  const at = (u: number, v: number): [number, number] => [
    x + u * c + v * s,
    z - u * s + v * c,
  ];
  const h = (u: number, v: number) => grade(...at(u, v));
  const foot = (u: number, v: number, w: number, l: number) => {
    const [p, q] = at(u, v);
    b.box(p, h(u, v) + 0.043, q, w, 0.064, l, metal, a, 0, 0, t.zinc);
  };
  for (const side of [-1, 1]) {
    foot(0, side * 0.202, length + 0.037, 0.055);
    foot(d * side, 0, 0.057, 1.13);
  }
  // The two top tubes lean toward one another as on the old galvanized racks.
  for (let i = 0; i <= Math.round(length / 0.426); i++) {
    const u = (length * i) / Math.round(length / 0.426) - d;
    const [p, q] = at(u, 0);
    const y = grade(p, q);
    b.box(p, y + 0.244, q, 0.027, 0.462, 0.034, steel, a);
    if (i === 0 || i === Math.round(length / 0.426)) {
      for (const side of [-1, 1]) {
        const [t, w] = at(u, side * 0.231);
        b.box(t, y + 0.267, w, 0.044, 0.643, 0.035, metal, a, -side * 0.709);
      }
    }
  }
  const steelH = grade(x, z) + 0.499;
  b.box(
    x,
    steelH,
    z,
    length + 0.057,
    0.048,
    0.046,
    steel,
    a,
    0,
    (h(d, 0) - h(-d, 0)) / length,
  );
  wall.add(at(0.152 - d, 0), at(d - 0.152, 0), 0.246, false);
}
const steel = 0x949895;
function sign(b: Build, walls: Walls) {
  const x = 140.151,
    z = 144.251,
    y = grade(x, z),
    a = 0.427;
  const c = Math.cos(a),
    s = Math.sin(a);
  b.box(x, y + 1.433, z, 1.071, 2.878, 0.112, 0x1d2021, a);
  for (const side of [-0.538, 0.538]) {
    b.box(x + side * c, y + 1.446, z - side * s, 0.026, 2.908, 0.139, post, a);
  }
  // The low, perforated black panel carries the yellow faculty code.
  for (const side of [-1, 1]) {
    b.panel(
      x + side * 0.059 * s,
      y + 1.466,
      z + side * 0.059 * c,
      1.061,
      2.771,
      a + (side < 0 ? Math.PI : 0),
      (g, w, h) => {
        g.fillStyle = "#18191b";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#383934";
        for (let i = 0; i < 23; i++)
          for (let j = 0; j < 66; j++) {
            if (j >= 11 && j < 33) continue;
            g.beginPath();
            g.arc(
              (w * (i + 0.279 + 0.436 * (j % 2))) / 23,
              (h * (j + 0.5)) / 66,
              w * 0.014,
              0,
              Math.PI * 2,
            );
            g.fill();
          }
        g.font = "bold " + w * 0.202 + "px Arial";
        g.fillStyle = "#ffdc54";
        g.fillText("PHY", w * 0.124, h * 0.282);
        g.font = "bold " + w * 0.084 + "px Arial";
        g.fillStyle = "#f7f6ee";
        g.fillText("Physics", w * 0.129, h * 0.367);
      },
      180,
    );
  }
  walls.add([x - 0.53 * c, z + 0.53 * s], [x + 0.53 * c, z - 0.53 * s], 0.06);
}
function ivy(b: Build) {
  // Two leaf clusters baked from the separate Blender study. The rooted
  // sheet hugs the brick. The second folds forward at the garden corner.
  const mat = new MeshStandardMaterial({
    map: texture("art/Physics-ivy"),
    color: 0xbed0b1,
    alphaTest: 0.394,
    side: DoubleSide,
    roughness: 0.858,
  });
  function drape(
    x1: number,
    x2: number,
    y0: number,
    y1: number,
    sag: number,
    depth: number,
    tilt = 0,
    trail = false,
    flip = false,
  ) {
    const verts: number[][] = [],
      uv: number[][] = [];
    for (const [v, out] of [
      [0, 0.34],
      [0.516, 1],
      [1, 0.471],
    ]) {
      for (const [u, f] of [
        [0, 0.367],
        [0.53, 1],
        [1, 0.441],
      ]) {
        const left = flip ? 1 - u : u;
        verts.push([
          x1 + (x2 - x1) * u + tilt * v,
          y0 + (y1 - y0) * v + sag * (u - 0.5) * v,
          162.669 + depth * (0.219 + 0.777 * f * out),
        ]);
        uv.push([(trail ? 0.503 : 0.006) + left * 0.489, 0.005 + 0.989 * v]);
      }
    }
    b.face(
      verts,
      mat,
      uv,
      [0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4, 3, 4, 7, 3, 7, 6, 4, 5, 8, 4, 8, 7],
    );
  }
  drape(155.945, 158.589, 0.086, 3.098, -0.512, 0.303);
  drape(156.122, 158.618, 2.118, 5.371, -1.072, 0.426, -0.35, false, true);
  drape(157.683, 160.523, 0.282, 3.769, -0.711, 0.362, 0.067, false, true);
  drape(159.151, 161.573, 0.763, 3.397, 0.434, 0.26, -0.271);
  drape(160.691, 163.743, 0.385, 3.548, -0.534, 0.32, 0.037, false, true);
  drape(162.382, 165.221, 1.347, 3.054, -0.726, 0.238, 0.299);
  drape(166.652, 169.113, 0.485, 3.407, 0.821, 0.323, 0.072);
  drape(168.217, 171.299, 0.376, 3.779, 0.291, 0.394, 0.174, false, true);
  drape(169.589, 172.397, 1.966, 5.637, 2.196, 0.315, 0.32);
  drape(170.573, 173.559, 3.462, 7.219, 0.569, 0.331, 0.151, false, true);
  drape(170.771, 173.864, 0.438, 4.327, 0.716, 0.286);
  drape(172.584, 175.107, 2.294, 6.103, -2.255, 0.389, -0.194);
  drape(172.131, 175.332, 0.228, 3.106, -0.593, 0.37, -0.458, false, true);
  drape(174.323, 176.856, 1.207, 3.984, -0.834, 0.286, 0.152);
  drape(175.054, 177.538, 0.224, 2.428, -0.647, 0.35);
  drape(155.968, 158.648, 0.391, 4.48, -0.455, 0.679, 0.248, true);
  drape(158.52, 160.868, 0.237, 3.441, -0.865, 0.523, -0.129, true, true);
  drape(161.087, 164.003, -0.073, 3.127, -0.739, 0.622, 0.342, true);
  drape(164.414, 165.993, 0.463, 2.734, -0.811, 0.47, -0.275, true, true);
  drape(167.228, 169.682, 0.673, 3.411, -0.747, 0.694, 0.098, true);
  drape(169.234, 172.187, 0.243, 4.791, 1.979, 0.684, -0.12, true);
  drape(170.724, 173.552, 1.777, 6.527, 0.399, 0.719, 0.436, true, true);
  drape(172.554, 175.422, 0.216, 4.769, -1.536, 0.591, -0.418, true);
  drape(175.096, 177.246, 0.178, 3.551, -0.847, 0.517, 0.122, true, true);
}
export function physicsYard(b: Build, data: Campus) {
  data.benches = data.benches.filter(
    ([x, z]) => !(x >= 108 && x < 139 && z > 136 && z < 149),
  );
  data.trees.push(
    [110.853, 143.277, 1, 0.752, 2.295],
    [114.242, 140.89, 1, 0.688, 0.924],
    [121.011, 139.241, 0, 0.946, 2.92],
    [130.177, 139.812, 0, 1.083, 0.704],
    [127.47, 145.353, 0, 0.748, 1.845],
    [120.318, 149.303, 1, 0.769, -0.751],
    [133.011, 161.213, 0, 0.378, -0.288],
    [152.658, 145.786, 1, 0.557, 0.76],
    [153.276, 157.648, 0, 0.632, 1.647],
  );
  data.lights.push(
    [122.011, 139.221],
    [153.213, 162.526],
    [101.771, 133.774],
    [108.352, 155.456],
  );
  const wall = b.walls.between(-1.221, 2.869);
  const pieces = new Build(Infinity);
  sign(pieces, wall);
  ivy(pieces);
  // Low bed behind the bicycle row. Slope the curb with the RCH pavers.
  const bed = [
    [156.308, 162.591],
    [177.132, 162.591],
    [177.132, 163.546],
    [156.308, 163.546],
  ];
  pieces.face(
    bed.map(([x, z]) => [x, grade(x, z) + 0.086, z]),
    t.grass,
    bed,
    [0, 2, 1, 0, 3, 2],
  );
  pieces.box(
    166.721,
    0.044,
    163.567,
    20.903,
    0.145,
    0.092,
    0x928981,
    0,
    0,
    0,
    t.stone,
  );
  for (const x of [156.273, 177.169])
    pieces.box(
      x,
      0.047,
      163.055,
      0.08,
      0.121,
      0.961,
      0x998c81,
      0,
      0,
      0,
      t.stone,
    );
  for (const [x, z, a] of physicsCycles) {
    const u = Math.sin(a) * 0.62,
      v = Math.cos(a) * 0.62;
    wall.add([x - u, z - v], [x + u, z + v], 0.153, false);
    if (physicsGrade(x, z) !== undefined)
      groundShade(pieces, x, z, 1.145, 2.354, 0.047, physicsFinish, a);
    else pieces.contact(x, z, 1.145, 2.354, grade(x, z) + 0.047, a);
  }
  for (const [x, z, w] of [
    [159.996, 164.454, 4.885],
    [166.017, 164.471, 5.057],
    [171.229, 164.483, 4.936],
    [175.658, 164.486, 3.424],
    [181.538, 158.242, 5.283],
    [182.881, 154.234, 1.728],
    [186.554, 154.16, 1.133],
    [190.13, 153.326, 2.681],
  ])
    rack(pieces, wall, x, z, w);
  rack(pieces, wall, 152.298, 142.968, 3.713, Math.PI * 0.5);
  rack(pieces, wall, 152.815, 147.416, 2.218, Math.PI * 0.5);
  const group = pieces.finish();
  group.name = "PHY · courtyard";
  group.userData = { center: new Vector3(157, 0.64, 149), range: 96 };
  b.group.add(group);
}
