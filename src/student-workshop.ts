import type { Build } from "./build.ts";
import { TorusGeometry } from "three";
import { PI, textures as t } from "./build.ts";
import { taskLight, frame } from "./student-room.ts";
import { checkout, noticeboard } from "./student-displays.ts";

const side = PI / 2;
const black = 0x252629,
  blue = 0x2266a6,
  plywood = 0xa4764d,
  steel = 0xb0aba0;
const wheel = new TorusGeometry(0.331, 0.023, 4, 22);

// Paint the perforations, hooks and hand tools as one board. The worktop,
// wheel jig and suspended spares keep their real depth in the foreground.
function pegboard(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#eee4d5";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#867563";
  for (let x = 4; x < w; x += 8)
    for (let y = 4; y < h; y += 8) g.fillRect(x, y, 1.7, 1.7);
  g.lineCap = "round";
  function stroke(points: number[][], d: number, c: string) {
    g.strokeStyle = c;
    g.lineWidth = d;
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.stroke();
  }
  for (let j = 0; j < 12; j++) {
    const x = ((j + 0.5) * w) / 12;
    const y = h * (j % 2 ? 0.206 : 0.138);
    g.save();
    g.translate(x, y);
    g.rotate(0.032 * (3 - ((j * 5) % 7)));
    const metal = "#5f5e5b",
      handle = j % 3 ? "#16639e" : "#3c4243";
    stroke(
      [
        [-9, 3],
        [-9, 8],
        [0, 9],
      ],
      3,
      "#8a8b80",
    );
    if (j % 6 === 4 || j % 6 === 1) {
      for (const k of [-1, 1]) {
        stroke(
          [
            [k * 4, -5],
            [k * 2, 6],
            [-k * 9, 28],
          ],
          4,
          metal,
        );
        stroke(
          [
            [k * 8, 22],
            [k * 12, 33],
            [k * 8, 52],
          ],
          5,
          handle,
        );
      }
    } else if (j < 3 || j > 9) {
      stroke(
        [
          [0, 6],
          [0, 45],
        ],
        9,
        metal,
      );
      stroke(
        [
          [0, 21],
          [0, 61],
        ],
        8,
        handle,
      );
      stroke(
        [
          [-7, -5],
          [-7, 4],
          [0, 7],
          [8, 4],
          [8, -5],
        ],
        5,
        metal,
      );
    } else {
      for (let i = 0; i < 3; i++)
        stroke(
          [
            [0, 24],
            [
              26 * Math.cos((i * 2 * PI) / 3 - side),
              24 + 26 * Math.sin((i * 2 * PI) / 3 - side),
            ],
          ],
          6,
          metal,
        );
      stroke(
        [
          [0, 14],
          [0, 24],
        ],
        17,
        handle,
      );
    }
    g.restore();
  }
  for (let i = 0; i < 4; i++) {
    const x = (w * (i + 0.5)) / 4,
      y = h * 0.79;
    stroke(
      [
        [x - 21, y],
        [x + 41, y],
      ],
      10,
      "#454341",
    );
    stroke(
      [
        [x - 44, y - 5],
        [x - 17, y - 5],
        [x - 17, y + 5],
        [x + 39, y + 5],
      ],
      3,
      "#b2aba4",
    );
    stroke(
      [
        [x - 17, y],
        [x + 19, y],
      ],
      10,
      i % 2 ? "#2c5a9d" : "#585245",
    );
  }
}
function rim(b: Build, x: number, y: number, z: number, wall: boolean) {
  const turn = wall ? 0 : side;
  b.shape(wheel, x, y, z, 1, 1, 1, black, 0, turn);
  b.pole(x, y, z, 0.047, 0.109, steel, 0, wall ? side : 0);
  for (let i = 0; i < 8; i++) {
    const angle = (i * PI) / 8;
    if (wall) b.box(x, y, z, 0.627, 0.005, 0.004, steel, 0, 0, angle);
    else b.box(x, y, z, 0.627, 0.005, 0.004, steel, angle);
  }
}
export function workshop(b: Build) {
  // The public bench and service counter sit below the old return of
  // the Ring Road wing. Keep 0501 and the room next door independent.
  b.box(-19.866, 1.559, 27.522, 0.158, 3.168, 6.54, 0xe2dbcb);
  b.box(-19.843, 0.076, 27.512, 0.147, 0.152, 6.544, 0x757269);
  b.box(-15.007, 1.311, 24.081, 0.133, 2.622, 1.518, 0xa19b92);
  b.box(-15.039, 2.608, 23.858, 0.147, 0.311, 1.987, 0x565753);
  for (const x of [-18.214, -15.794, -13.418]) {
    taskLight(b, x, 3.008, 26.352, 2.01);
    for (const s of [-0.817, 0.817])
      b.box(x + s, 3.111, 26.352, 0.015, 0.158, 0.019, frame);
  }
  b.box(-11.897, 0.483, 25.852, 0.816, 0.958, 4.662, 0x735643);
  b.box(-11.963, 0.986, 25.852, 0.964, 0.081, 4.668, plywood);
  b.walls.rect(-11.903, 25.852, 0.954, 4.645);
  for (let i = 0; i < 4; i++) {
    const z = 24.186 + i * 1.114;
    b.box(-12.322, 0.493, z, 0.052, 0.835, 1.079, 0x49565c);
    for (const h of [0.253, 0.568, 0.834])
      b.box(-12.368, h, z, 0.064, 0.023, 0.771, steel);
  }
  b.box(-11.476, 1.688, 25.813, 0.091, 1.436, 4.357, 0x523d29);
  b.panel(-11.528, 1.684, 25.812, 4.259, 1.36, -side, pegboard, 640);
  b.box(-11.571, 2.504, 25.832, 0.319, 0.187, 4.396, 0x686764);
  b.box(-11.662, 2.402, 25.832, 0.115, 0.037, 4.223, 0xfff8e5, 0, 0, 0, t.lit);
  rim(b, -12.018, 1.08, 26.145, false);
  b.box(-12.065, 1.116, 24.436, 0.376, 0.183, 0.533, blue);
  for (const z of [24.303, 24.585]) {
    b.box(-12.122, 1.206, z, 0.245, 0.249, 0.063, 0xbab7ac);
    b.box(-12.121, 1.353, z, 0.243, 0.051, 0.084, frame);
  }
  for (const z of [26.861, 27.081, 27.303]) {
    b.pole(-11.741, 1.199, z, 0.108, 0.339, blue);
    b.pole(-11.741, 1.388, z, 0.065, 0.041, black);
  }
  // Carts, repair stands and the spares rack against the sloping wall.
  for (const [x, z] of [
    [-13.863, 27.216],
    [-17.433, 26.62],
  ]) {
    b.box(x, 0.062, z, 0.78, 0.112, 0.732, black);
    b.box(x, 0.832, z, 0.073, 1.578, 0.073, steel);
    b.box(x, 1.626, z - 0.217, 0.093, 0.132, 0.556, blue);
    b.box(x, 1.612, z - 0.496, 0.193, 0.168, 0.101, black);
    b.walls.add([x, z], [x, z], 0.39, false);
  }
  for (let j = 0; j < 4; j++) {
    const x = -16.173 - j * 0.756,
      z = 28.945 + j * 0.227;
    b.pole(x, 1.983, z, 0.031, 0.638, steel, 0, side);
    rim(b, x, 1.671, z - 0.231, true);
  }
  b.box(-17.154, 0.503, 28.586, 3.45, 0.984, 0.724, 0x645548, 0.291);
  b.box(-17.154, 1.01, 28.588, 3.526, 0.073, 0.813, plywood, 0.291);
  b.walls.add([-18.763, 29.063], [-15.529, 28.102], 0.403, false);
  b.panel(
    -19.766,
    1.617,
    26.662,
    2.152,
    1.083,
    side,
    (g, w, h) => noticeboard(g, w, h, 5, 3, "#36504c"),
    321,
  );
  b.sign(
    -19.755,
    2.448,
    26.662,
    2.134,
    0.323,
    side,
    "BIKE CENTRE   /   SLC 0101",
    "#163430",
    "#ffdb46",
  );
  // The blue bin and dropped pair of shoes show up beside the open
  // locker in WUSA's directions to the lower level.
  b.box(-11.422, 0.389, 18.192, 0.541, 0.773, 0.553, 0x29446a);
  b.box(-11.422, 0.793, 18.193, 0.579, 0.075, 0.587, 0x242633);
  b.walls.rect(-11.422, 18.192, 0.588, 0.587);
  for (const z of [21.309, 21.479]) {
    b.box(-12.016, 0.035, z, 0.277, 0.047, 0.098, 0xd8d1c1, 0.146);
    b.box(-12.005, 0.091, z, 0.249, 0.086, 0.097, black, 0.146);
  }
}

function thriftWall(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#aecdb1";
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#37593e";
  g.lineWidth = w * 0.004;
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 3; j++) {
      if (i > 1 && i < 5) continue;
      g.save();
      g.translate(((i + 0.5) * w) / 7, ((j + 0.5) * h) / 3);
      g.rotate((((j + i * 7) % 9) - 4) * 0.191);
      const a = w * 0.018;
      g.beginPath();
      g.moveTo(-2 * a, 0);
      g.lineTo(0, -a);
      g.lineTo(2 * a, 0);
      g.closePath();
      g.moveTo(0, -a);
      g.bezierCurveTo(-a * 0.3, -2 * a, a * 0.9, -a * 1.4, a * 0.31, -a * 1.1);
      g.stroke();
      g.restore();
    }
  g.textAlign = "center";
  g.fillStyle = "#153425";
  g.font = "900 " + h * 0.121 + "px Arial";
  g.fillText("W U S A", w * 0.5, h * 0.386);
  g.font = "900 " + h * 0.342 + "px Georgia";
  g.fillText("thrift", w * 0.5, h * 0.658, w * 0.429);
  g.font = "700 " + h * 0.057 + "px Arial";
  g.fillText("SECOND-HAND CLOTHING", w * 0.5, h * 0.817);
}
export function thriftDisplay(b: Build) {
  const green = 0x4d6c58;
  b.box(-13.78, 1.63, -10.55, 4.939, 2.696, 0.056, green);
  b.panel(-13.778, 1.621, -10.51, 4.879, 2.622, 0, thriftWall, 512);
  b.sign(
    -15.182,
    2.462,
    -0.153,
    1.773,
    0.252,
    PI,
    "SIDEWALK SALES",
    "#3b6244",
    "#f2e5ca",
  );
  b.panel(
    -15.181,
    1.579,
    -0.156,
    1.717,
    1.308,
    PI,
    (g, w, h) => noticeboard(g, w, h, 4, 7),
    256,
  );
  b.box(-13.866, 0.489, -8.387, 2.021, 0.815, 0.054, green);
  b.panel(-13.866, 0.49, -8.347, 1.804, 0.649, 0, thriftWall, 216);
  checkout(b, -13.328, 1.017, -8.722, 0);
  // A long stack of denim and knitwear opposite the checkout, and an
  // island table. Keep the centre aisle from the rolling grille free.
  const clothes = [
    0x334360, 0x556c8b, 0x8e9caa, 0x46513c, 0xbd7847, 0x883925, 0xe4d5c2,
  ];
  b.box(-11.433, 1.011, -8.491, 0.567, 1.977, 3.236, 0x685039);
  b.walls.rect(-11.43, -8.496, 0.612, 3.244, false);
  for (let j = 0; j < 4; j++) {
    const h = 0.246 + 0.445 * j;
    b.box(-11.571, h, -8.489, 0.561, 0.046, 3.232, plywood);
    for (let i = 0; i < 7; i++) {
      const z = -9.791 + i * 0.439;
      for (let k = 0; k < 3 + ((j * 3 + i) % 3); k++)
        b.box(
          -11.718 + 0.047 * Math.sin(k * 4 + i),
          h + 0.061 + k * 0.072,
          z,
          0.312,
          0.071,
          0.393,
          clothes[(i + j * 3 + k) % 7],
        );
    }
  }
  b.box(-15.516, 0.421, -2.169, 1.096, 0.812, 2.448, 0xac8e69);
  b.box(-15.516, 0.875, -2.169, 1.164, 0.101, 2.545, 0xc29d77);
  b.walls.rect(-15.517, -2.169, 1.169, 2.547, false);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 3 + (i % 2); j++)
      b.box(
        -15.439,
        0.964 + 0.071 * j,
        -3.14 + 0.486 * i,
        0.61,
        0.068,
        0.421,
        clothes[(i * 2 + j) % 7],
        0.027 * (((j * 11 + i * 3) % 7) - 3),
      );
  // Directional blade perpendicular to the storefront, visible from
  // both branches of the lower concourse.
  b.box(-10.611, 2.056, -4.307, 0.606, 0.346, 0.091, green);
  for (const k of [-1, 1])
    b.sign(
      -10.611,
      2.053,
      -4.307 + 0.052 * k,
      0.574,
      0.305,
      k > 0 ? 0 : PI,
      "thrift",
      "#284832",
      "#f4efe6",
    );
}
