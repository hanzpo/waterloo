import type { Material } from "three";
import type { ringPaving } from "./ring-paving.ts";
import type { Build } from "./build.ts";
import { DoubleSide, MeshStandardMaterial } from "three";
import { PI, texture, textures as t } from "./build.ts";
import { post, turn } from "./north-fixtures.ts";
import { northGrade } from "./north-grade.ts";

// UW primary sign type A1.1-FN. A perforated gold sheet spans the two
// steel fins. Its upper cut follows the rake, high at the Columbia end.
function screen(g: CanvasRenderingContext2D, w: number, h: number) {
  const drop = w * 0.254;
  const field = g.createLinearGradient(0, 0, w * 0.16, h);
  field.addColorStop(0, "#ce9f42");
  field.addColorStop(0.63, "#ab8035");
  field.addColorStop(1, "#c59845");
  g.fillStyle = field;
  function strip(a: number, b: number, d = drop) {
    g.beginPath();
    g.moveTo(0, a);
    g.lineTo(w, a + drop);
    g.lineTo(w, b + d);
    g.lineTo(0, b);
    g.closePath();
    g.fill();
  }
  strip(0, h * 0.108);
  strip(h * 0.425, h, 0);
  g.globalCompositeOperation = "destination-out";
  const pitch = w / 32;
  g.beginPath();
  for (let j = 0; j < h / (pitch * 0.86); j++) {
    const y = (j + 0.5) * pitch * 0.86;
    for (let i = 0; i < 32; i++) {
      const x = pitch * (i + (j % 2 ? 0.74 : 0.24));
      if (y < h * 0.412 + x * 0.254 && y > h * 0.117 + x * 0.254) continue;
      g.moveTo(x + pitch * 0.331, y);
      g.arc(x, y, pitch * 0.331, 0, 2 * PI);
    }
  }
  g.fill();
  g.globalCompositeOperation = "source-over";
}

function mark(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#eeeae2";
  g.textAlign = "center";
  g.font = "bold " + w * 0.076 + "px Arial";
  g.fillText("U N I V E R S I T Y   O F", w * 0.5, h * 0.129, w * 0.816);
  g.font = "bold " + w * 0.164 + "px Arial";
  g.fillText("WATERLOO", w * 0.5, h * 0.337, w * 0.974);
  g.translate(w * 0.5, h * 0.391);
  g.scale(w * 0.154, h * 0.558);
  g.beginPath();
  g.moveTo(-1, 0);
  g.lineTo(1, 0);
  g.bezierCurveTo(1, 0.47, 0.821, 0.798, 0, 1);
  g.bezierCurveTo(-0.821, 0.798, -1, 0.47, -1, 0);
  g.fillStyle = "#eebe4f";
  g.fill();
  g.strokeStyle = "#f8ecd2";
  g.lineWidth = 0.053;
  g.stroke();
  g.beginPath();
  g.moveTo(-0.94, 0.353);
  g.lineTo(0, 0.128);
  g.lineTo(0.94, 0.353);
  g.lineTo(0.86, 0.509);
  g.lineTo(0, 0.304);
  g.lineTo(-0.86, 0.509);
  g.fillStyle = "#332d28";
  g.fill();
  // Three small rampant lions above and below the two chevrons.
  g.beginPath();
  g.moveTo(-0.875, 0.448);
  g.lineTo(0, 0.238);
  g.lineTo(0.875, 0.448);
  g.lineWidth = 0.032;
  g.strokeStyle = "#eabe52";
  g.stroke();
  g.fillStyle = "#b43635";
  const lion = [
    [-0.214, -0.095],
    [-0.075, -0.121],
    [0.024, -0.089],
    [0.036, -0.031],
    [0.109, -0.003],
    [0.207, -0.047],
    [0.172, -0.083],
    [0.241, -0.066],
    [0.251, -0.027],
    [0.146, 0.022],
    [0.207, 0.077],
    [0.218, 0.107],
    [0.086, 0.108],
    [0.052, 0.065],
    [-0.078, 0.079],
    [-0.159, 0.122],
    [-0.24, 0.105],
    [-0.142, 0.057],
    [-0.065, 0.019],
    [-0.209, 0.026],
    [-0.308, -0.021],
    [-0.235, -0.025],
    [-0.119, -0.001],
    [-0.066, -0.045],
    [-0.217, -0.049],
  ];
  for (const [x, y] of [
    [-0.574, 0.166],
    [0.574, 0.166],
    [0, 0.594],
  ]) {
    g.beginPath();
    for (const [u, v] of lion) g.lineTo(x + u, y + v);
    g.closePath();
    g.fill();
  }
}
function pylon(b: Build) {
  const x = 13.413,
    z = -435.957,
    a = -PI * 0.5;
  const y = northGrade(x, z)! - 0.027;
  const finish = 0x161a1b;
  const pitch = Math.atan(0.557 / 2.222);
  // Columns, bottom rail and sloping top cap all close against the
  // correct edge of the fine mesh. Keep the far face readable too.
  for (const side of [-1, 1]) {
    const height = side < 0 ? 5.596 : 5.069;
    b.box(
      x,
      y + height * 0.5 - 0.087,
      z + side * 1.063,
      0.096,
      height + 0.173,
      0.141,
      finish,
      a,
    );
  }
  b.box(x, y + 5.294, z, 2.284, 0.086, 0.146, finish, a, 0, -pitch);
  b.box(x, y + 0.131, z, 2.034, 0.297, 0.126, finish, a);
  const plate = b.panel(x, y + 2.907, z, 2.045, 5.248, a, screen, 224);
  (plate.material as Material).transparent = false;
  (plate.material as Material).alphaTest = 0.47;
  plate.userData.range = 135;
  // The central band is solid. It backs the two faces, blocking the
  // mirrored impression that would show through a transparent sheet.
  const band = t.painted.clone();
  band.color.set(finish);
  const f = [
    [-1.024, 3.284],
    [-1.024, 4.967],
    [1.024, 4.454],
    [1.024, 2.771],
  ];
  const uv = [
    [0, 0],
    [0, 1],
    [1, 1],
    [1, 0],
  ];
  for (const side of [-1, 1]) {
    const v = f.map(([u, h]) => [x + side * 0.051, y + h, z + u]);
    b.face(side > 0 ? v : v.reverse(), band, uv);
  }
  const face = b.panel(x - 0.058, y + 3.86, z, 1.421, 1.038, a, mark, 160);
  face.userData.range = 116;
  const back = face.clone();
  back.position.x = x + 0.058;
  back.rotation.y = -a;
  back.userData.center = back.position;
  b.group.add(back);
  b.walls
    .between(y - 0.52, y + 5.614)
    .add([x, z - 1.074], [x, z + 1.074], 0.084, false);
}
function doubleLamp(b: Build, x: number, z: number) {
  const y = northGrade(x, z)!;
  turn(b, t.pebbled, x, y, z, [
    [-0.12, 0.185],
    [7.069, 0.1],
  ]);
  b.box(x, y + 7.41, z, 0.087, 0.791, 0.084, 0x777a78);
  for (const s of [-1, 1]) {
    function arm(u: number, v: number, h: number, k: number, w: number) {
      b.box(
        x + (s * (u + v)) / 2,
        y + (h + k) / 2,
        z,
        Math.hypot(v - u, k - h) + 0.007,
        w,
        w,
        0x717573,
        0,
        0,
        s * Math.atan2(k - h, v - u),
      );
    }
    arm(0.021, 1.33, 7.465, 7.764, 0.061);
    arm(1.33, 2.793, 7.764, 7.777, 0.052);
    arm(0.028, 0.798, 7.107, 7.614, 0.039);
    b.box(
      x + s * 2.987,
      y + 7.69,
      z,
      0.639,
      0.138,
      0.287,
      0x777a78,
      0,
      0,
      -0.057 * s,
    );
    b.box(
      x + s * 2.994,
      y + 7.613,
      z,
      0.523,
      0.041,
      0.199,
      0xd7ded9,
      0,
      0,
      -0.057 * s,
    );
  }
  post(b, x, z, 0.181, 7.934);
}
// The west and east verge each have two beds. On the central island the
// garden behind the pylon broadens around the light, has a turf break,
// then ends in a narrower round return around the mature tree.
function beds(p: ReturnType<typeof ringPaving>) {
  const soil = (pts: number[][]) => p.slab(pts, t.humus, 0.004);
  soil([
    [12.669, -437.944],
    [14.339, -437.892],
    [15.318, -437.134],
    [15.684, -435.183],
    [15.408, -433.071],
    [15.206, -432.192],
    [16.843, -431.387],
    [16.881, -418.082],
    [10.954, -418.062],
    [9.961, -420.392],
    [9.941, -430.986],
    [11.703, -432.522],
    [11.526, -435.306],
    [11.794, -437.064],
  ]);
  soil([
    [13.563, -411.128],
    [16.608, -411.236],
    [17.11, -409.541],
    [16.88, -390.263],
    [16.174, -388.778],
    [15.173, -388.191],
    [13.521, -388.565],
    [12.703, -389.442],
    [12.387, -391.087],
    [12.483, -409.928],
  ]);
  soil([
    [-4.986, -428.807],
    [-1.473, -428.796],
    [-1.297, -428.186],
    [-1.376, -406.225],
    [-5.394, -406.091],
    [-5.18, -428.343],
  ]);
  soil([
    [-5.389, -399.467],
    [-1.299, -399.325],
    [-1.408, -388.688],
    [-2.277, -387.95],
    [-4.802, -388.052],
    [-5.626, -388.753],
  ]);
  soil([
    [31.537, -428.873],
    [35.116, -428.752],
    [35.401, -428.153],
    [35.238, -406.165],
    [31.022, -406.131],
    [31.23, -428.31],
  ]);
  soil([
    [31.129, -399.246],
    [35.252, -399.347],
    [35.064, -388.812],
    [34.325, -388.052],
    [32.194, -387.991],
    [31.013, -388.774],
  ]);
}

// Four plant groups baked from the planting arrangements in Hagey.blend.
// Bend each across the crown. The reverse side and both slopes of the
// crown meet on the same centre fold, with no hidden horizontal cards.
function groups(b: Build) {
  const m = new MeshStandardMaterial({
    map: texture("art/Hagey-bed"),
    name: "Hagey perennial beds",
    alphaTest: 0.347,
    roughness: 0.913,
    side: DoubleSide,
  });
  function plant(
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    a: number,
    row: number,
    col: number,
    shelf: number,
  ) {
    const pts: number[][] = [],
      uv: number[][] = [],
      idx: number[] = [];
    const c = Math.cos(a),
      s = Math.sin(a);
    const sections = [
      [0.666, -0.117, 0.041],
      [1, 0.447, 0.316],
      [0.078, 0.977, 0.551],
      [-0.948, 0.524, 0.364],
      [-0.68, -0.117, 0.063],
    ];
    const profile = [
      [-0.962, 0.478, -0.166],
      [-0.497, 0.997, -0.041],
      [0.022, 1, 0.048],
      [0.468, 0.951, -0.034],
      [0.966, 0.507, -0.205],
    ];
    for (const [v, height, band] of sections)
      for (const [u, reach, tip] of profile) {
        const dx = (w * u) / 2,
          dz = (d * reach * v) / 2;
        const px = x + dx * c + dz * s,
          pz = z - dx * s + dz * c;
        const y = shelf ?? northGrade(px, pz);
        pts.push([px, y + h * (height + tip), pz]);
        uv.push([0.25 + 0.5 * col + u * 0.245, 0.5 * (row + band)]);
        const i = pts.length - 1;
        if (i > 5 && i % 5) idx.push(i - 6, i - 5, i, i - 6, i, i - 1);
      }
    b.face(pts, m, uv, idx);
  }
  const flowers = (...q: number[]) =>
      plant(
        ...(q as [number, number, number, number, number, number, number]),
        1,
        0,
      ),
    gold = (...q: number[]) =>
      plant(
        ...(q as [number, number, number, number, number, number, number]),
        1,
        1,
      ),
    green = (...q: number[]) =>
      plant(
        ...(q as [number, number, number, number, number, number, number]),
        0,
        0,
      ),
    rust = (...q: number[]) =>
      plant(
        ...(q as [number, number, number, number, number, number, number]),
        0,
        1,
      );
  // The narrow opening at the side of the bus bins shows the soil.
  plant(-4.414, -366.395, 1.189, 0.642, 0.212, 0.018, 1, 0, 0.623);
  plant(5.109, -366.312, 1.173, 0.622, 0.236, PI + 0.063, 1, 0, 0.619);
  plant(14.071, -366.203, 1.153, 0.671, 0.187, -0.029, 1, 0, 0.622);
  // Double flower border on the approach side of the sign.
  flowers(13.279, -437.22, 2.19, 0.88, 0.286, 0.069);
  flowers(12.117, -435.871, 2.423, 1.06, 0.382, 1.39);
  flowers(14.518, -435.759, 2.861, 0.848, 0.297, -1.452);
  flowers(13.474, -434.177, 2.49, 0.803, 0.337, -0.228);
  green(12.556, -433.136, 2.245, 1.267, 0.468, 0.138);
  green(14.976, -432.639, 1.552, 1.353, 0.37, 0.659);
  rust(11.411, -429.156, 4.354, 1.876, 0.723, 1.31);
  gold(10.684, -430.518, 1.555, 1.236, 0.69, -0.084);
  gold(11.309, -427.259, 1.97, 1.591, 0.744, 0.376);
  green(12.648, -424.976, 5.916, 2.713, 0.593, -1.64);
  green(15.522, -428.802, 3.493, 1.614, 0.495, -1.427);
  rust(15.278, -425.07, 4.799, 2.091, 0.738, 1.575);
  gold(16.104, -426.637, 1.519, 1.264, 0.547, -2.374);
  rust(13.35, -421.413, 5.536, 2.424, 0.654, -0.099);
  green(13.748, -419.175, 4.091, 1.731, 0.376, 0.031);
  gold(11.765, -419.311, 1.932, 1.445, 0.576, -0.231);
  gold(15.78, -419.607, 1.893, 1.419, 0.676, 1.052);
  flowers(16.331, -421.513, 2.656, 1.099, 0.29, -1.61);
  // Low orange tips and the yellow border follow the nose of the island.
  green(15.092, -409.015, 4.193, 2.597, 0.46, 1.235);
  rust(13.579, -406.269, 4.668, 1.723, 0.679, -1.611);
  gold(13.617, -409.926, 1.544, 1.462, 0.508, 0.146);
  rust(15.572, -402.258, 5.013, 2.431, 0.569, 1.53);
  green(14.392, -399.831, 4.923, 2.761, 0.462, -1.488);
  gold(15.633, -398.721, 1.77, 1.347, 0.603, 0.25);
  rust(13.363, -395.713, 3.768, 1.142, 0.549, 1.573);
  green(15.327, -394.724, 5.571, 2.474, 0.437, 1.64);
  gold(13.724, -392.956, 2.015, 1.093, 0.598, -1.042);
  gold(14.933, -392.276, 1.684, 1.245, 0.517, -1.263);
  rust(15.96, -391.992, 1.691, 1.183, 0.469, 0.812);
  green(14.092, -390.434, 2.954, 1.167, 0.347, -0.128);
  flowers(14.372, -389.867, 2.443, 0.979, 0.394, 0.152);
  // West edge and garden island beside the path to R.
  gold(-3.218, -427.58, 2.443, 1.322, 0.523, 0.016);
  rust(-3.762, -425.438, 4.618, 2.066, 0.615, -1.443);
  green(-2.895, -421.186, 6.796, 2.131, 0.419, 1.623);
  green(-3.757, -415.865, 5.966, 1.884, 0.509, -1.618);
  rust(-2.703, -411.808, 7.274, 1.524, 0.672, 1.484);
  gold(-4.331, -410.413, 1.755, 1.531, 0.569, 0.441);
  green(-3.046, -408.478, 3.617, 1.439, 0.477, -0.249);
  gold(-2.451, -407.087, 1.464, 1.269, 0.337, -0.378);
  rust(-3.453, -396.177, 5.227, 1.411, 0.689, 1.582);
  green(-3.815, -392.573, 4.736, 2.399, 0.432, 1.547);
  gold(-2.517, -396.321, 1.437, 1.175, 0.58, -0.461);
  gold(-3.137, -389.69, 2.522, 1.643, 0.584, 0.083);
  // East walk.
  green(33.548, -427.374, 2.974, 1.753, 0.468, 0.062);
  gold(34.279, -425.719, 1.681, 1.294, 0.682, -0.392);
  rust(32.631, -422.507, 7.581, 2.151, 0.521, 1.442);
  green(33.713, -417.336, 5.798, 1.677, 0.558, -1.61);
  gold(32.683, -415.215, 1.46, 1.203, 0.514, -0.117);
  rust(33.109, -411.331, 6.543, 2.192, 0.629, -1.562);
  gold(34.437, -408.347, 1.318, 1.109, 0.562, 0.219);
  green(32.673, -407.469, 2.448, 1.371, 0.397, -0.044);
  rust(32.393, -396.81, 4.486, 1.452, 0.475, -1.516);
  green(33.494, -393.514, 5.228, 2.164, 0.364, 1.585);
  gold(32.125, -391.085, 1.833, 1.345, 0.521, 0.3);
  rust(33.946, -390.339, 1.97, 1.303, 0.477, -0.276);
  gold(33.274, -389.497, 2.013, 1.105, 0.526, 0.228);
}
export function gatewayGardens(b: Build, p: ReturnType<typeof ringPaving>) {
  beds(p);
  groups(b);
  pylon(b);
  doubleLamp(b, 14.537, -405.315);
  doubleLamp(b, 13.236, -430.332);
}
