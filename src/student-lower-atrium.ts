import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { PI, textures as t } from "./build.ts";
import { axes } from "./plan.ts";
import { pane } from "./door-joinery.ts";
import {
  card,
  partition,
  frame,
  taskLight,
  chalk,
  white,
} from "./student-room.ts";
import {
  blackMetal,
  spot,
  ceiling,
  fixedLight,
  limestone,
  lowerBay,
  plaque,
  privateLeaf,
  studyRug,
  whiteMetal,
} from "./student-lower-room.ts";

const east = PI * 0.5;
const alloy = 0xb4b3ae;
const pillar = 0xb0aba3;

function lowerFlex(b: Build) {
  // 0131 runs behind the diagonal, black-framed WUSA storefront. The
  // chamfered entry and the two turns are separate pieces of glass.
  const d = lowerBay("0131");
  const end = [-5.181, -49.935];
  const wall = [
    [-11.858, -37.892],
    [-10.592, -39.926],
    [-10.472, -42.32],
    d.left,
  ];
  partition(b, [-18.132, -37.892], wall[0], ceiling, chalk);
  for (let i = 1; i < wall.length; i++)
    fixedLight(b, wall[i - 1], wall[i], blackMetal, i === 3 ? 1 : 2);
  fixedLight(b, d.right, [-7.023, -47.473], blackMetal, 2);
  fixedLight(b, [-7.023, -47.473], end, blackMetal, 2);
  // The back wall follows the return at the store cupboards.
  const back = [
    [-11.033, -56.791],
    [-10.935, -55.603],
    [-12.671, -54.482],
    [-13.521, -56.204],
    [-15.067, -55.882],
    [-15.883, -52.611],
    [-17.942, -52.872],
  ];
  for (let i = 1; i < back.length; i++)
    partition(b, back[i - 1], back[i], ceiling, chalk);
  b.floor(
    [
      ...wall,
      d.right,
      [-7.023, -47.473],
      end,
      ...back,
      [-17.205, -49.361],
      [-21.903, -48.752],
      [-20.811, -37.871],
    ],
    0.014,
    t.broadloom,
  );
  const bay = axes(-21.264, -43.371, PI - 1.47);
  const { point } = bay;
  const affix = (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    depth: number,
    colour: number,
  ) => {
    const [x, z] = point(u, v);
    b.box(x, y, z, w, h, depth, colour, bay.angle);
  };
  // Slatwall, raised plinth and maple edge. Narrow dark reveals share
  // the same backing and are recessed behind the sales-floor plane.
  affix(0, 1.333, -0.169, 9.808, 2.678, 0.167, 0xd7ccae);
  affix(0, 1.393, -0.084, 9.497, 2.309, 0.094, 0xe5e2d9);
  for (let i = 0; i < 23; i++)
    affix(0, 0.326 + i * 0.095, -0.031, 9.486, 0.009, 0.019, 0xa3a099);
  affix(0, 0.186, 0.034, 9.738, 0.291, 0.401, 0xd4ccbb);
  affix(0, 0.059, 0.081, 9.735, 0.084, 0.282, frame);
  for (const [x, z] of [
    [-15.207, -49.74],
    [-15.561, -44.04],
    [-6.278, -53.468],
    [1.203, -51.226],
    [9.947, -48.709],
  ]) {
    b.pole(x, ceiling / 2, z, 0.607, ceiling, pillar);
    b.walls.add([x, z], [x, z], 0.298);
    b.contact(x, z, 1.493, 1.548, 0.027);
  }
  // Short nests of yellow chairs parked at the end of the display.
  for (const z of [-41.12, -40.488, -39.856]) {
    const x = -19.92;
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        b.box(
          x + i * 0.198,
          0.257,
          z + j * 0.212,
          0.024,
          0.501,
          0.024,
          alloy,
          0,
          0,
          i * 0.074,
        );
    for (let k = 0; k < 4; k++) {
      b.box(x + k * 0.022, 0.461 + k * 0.058, z, 0.446, 0.049, 0.458, 0xdbaa38);
      b.box(
        x - 0.201 + k * 0.031,
        0.688 + k * 0.058,
        z,
        0.044,
        0.286,
        0.448,
        0xe0b743,
        0,
        0,
        0.155,
      );
    }
  }
  b.walls.rect(-19.924, -40.49, 0.672, 1.815, false);
  b.contact(-19.924, -40.49, 1.464, 3.476, 0.025);
  for (const [x, z, w, h] of [
    [-15.704, -43.799, 9.963, 11.353],
    [-13.129, -51.044, 5.55, 3.091],
  ]) {
    b.box(x, 2.872, z, w, 0.088, h, chalk);
  }
  for (const [x, z] of [
    [-19.577, -44.336],
    [-19.464, -47.631],
    [-12.328, -41.098],
    [-13.186, -46.14],
    [-14.783, -51.068],
  ])
    spot(b, x, 2.819, z);
  for (const [x, z] of [
    [-16.914, -41.91],
    [-16.352, -46.752],
    [-12.329, -48.814],
  ])
    taskLight(b, x, 2.804, z, 1.687, east);
  b.sign(
    -10.32,
    1.639,
    -41.203,
    1.257,
    0.364,
    east - 0.05,
    "WUSA",
    "#19181c",
    "#f7f4ed",
  );
  const [x, z] = d.point(d.width / 2 + 0.18, 0.091);
  plaque(b, x, 1.467, z, d.angle, "0131", "Lower Flex\nSpace");
  const [ex, ez] = d.point(0, -0.168);
  b.box(ex, 2.452, ez, 0.382, 0.216, 0.082, 0xdedbd3, d.angle);
  b.sign(
    ex - 0.045 * Math.sin(d.angle),
    2.452,
    ez - 0.045 * Math.cos(d.angle),
    0.337,
    0.173,
    d.angle + PI,
    "EXIT",
    "#a72827",
  );
}

function pharmacy(
  b: Build,
  add: (
    index: number,
    u: number,
    v: number,
    face: number,
    w?: number,
    front?: number,
    level?: number,
  ) => void,
) {
  const a = lowerBay("0132 south"),
    d = lowerBay("0132 north");
  const left = [-5.181, -49.935];
  partition(b, [-11.033, -56.791], left, ceiling, 0xdddbd2);
  fixedLight(b, left, a.left, blackMetal, 2);

  fixedLight(b, a.right, [-0.177, -55.303], blackMetal, 1);
  fixedLight(b, [-0.177, -55.303], [1.85, -54.095], blackMetal, 2);
  partition(b, [1.85, -54.095], [6.353, -58.394], ceiling, whiteMetal);
  b.box(-4.577, 0.313, -49.754, 0.532, 0.616, 0.523, 0x773431, a.angle);
  b.box(-4.577, 0.632, -49.754, 0.574, 0.054, 0.565, 0x632621, a.angle);
  b.walls.rect(-4.577, -49.754, 0.571, 0.566, false);
  fixedLight(b, d.right, [5.067, -53.474], blackMetal, 1);

  const [sx, sz] = a.point(0, 0.173);
  b.box(sx - 0.031, 2.398, sz - 0.028, 2.12, 0.357, 0.068, 0x202022, a.angle);
  b.sign(
    sx,
    2.398,
    sz,
    2.104,
    0.336,
    a.angle,
    "Student Health PHARMACY",
    "#181e23",
    "#f5f1e8",
  );
  const [px, pz] = d.point(0, 0.095);
  b.sign(
    px,
    2.408,
    pz,
    2.321,
    0.334,
    d.angle,
    "PHARMACY",
    "#22272c",
    "#e5ebe2",
  );
  const [cx, cz] = a.point(-1.137, 0.115);
  plaque(b, cx, 1.493, cz, a.angle, "0132", "Student Health\nPharmacy");
  // The 0132 drawing contains the counter, its return and all four
  // gondolas. Only the customer aisles are accessible.
  partition(b, [-11.033, -56.791], [-9.639, -57.982], ceiling, 0xe8e3d7);
  partition(b, [-9.639, -57.982], [-6.911, -62.074], ceiling, whiteMetal);
  partition(b, [-6.911, -62.074], [-4.694, -60.692], ceiling, whiteMetal);
  partition(b, [-4.694, -60.692], [-3.817, -59.913], ceiling, whiteMetal);
  const front = axes(-6.239, -56.787, 0.91);
  for (const [x, y, z, w, h, dep, colour] of [
    [0, 0.526, -0.33, 6.213, 1.052, 0.655, 0xd1c3af],
    [0, 1.088, -0.314, 6.312, 0.071, 0.831, 0xede8dc],
    [0, 0.127, -0.014, 6.183, 0.207, 0.044, frame],
    [0.033, 1.166, -0.196, 0.367, 0.079, 0.183, 0x444748],
    [0.033, 1.413, -0.211, 0.597, 0.355, 0.126, 0x3c3d40],
  ]) {
    const [u, v] = front.point(x, z);
    b.box(u, y, v, w, h, dep, colour, front.angle);
  }
  b.walls.add(front.point(-3.156, -0.285), front.point(3.156, -0.285), 0.439);
  b.walls.add(front.point(-3.156, -0.285), [-9.639, -57.982], 0.081);
  b.walls.add(front.point(3.156, -0.285), [-3.817, -59.913], 0.081);
  add(5, -6.239, -56.787, front.angle, 0, 1.297);
  const gondola = (
    x: number,
    z: number,
    w: number,
    angle: number,
    h: number,
  ) => {
    const { point } = axes(x, z, angle);
    b.box(x, h / 2, z, w, h, 0.517, 0xbab7ad, angle);
    b.box(x, h + 0.026, z, w + 0.072, 0.052, 0.641, whiteMetal, angle);
    for (const sign of [-1, 1]) {
      const [u, v] = point(0, 0.261 * sign);
      // Product backs live on the two sides of a shelf. The trim is
      // geometry, the small repeat is one low-resolution label sheet.
      b.panel(
        u,
        h * 0.562,
        v,
        w - 0.043,
        h * 0.824,
        angle + (sign < 0 ? PI : 0),
        (g, W, H) => {
          g.fillStyle = "#b4b3ab";
          g.fillRect(0, 0, W, H);
          for (let j = 0; j < 4; j++) {
            for (let i = 0; i < 15; i++) {
              const y = (H * (j + 1)) / 4,
                dy = H * [0.17, 0.183, 0.225, 0.197][(i + j) % 4];
              const px = (i * W) / 15;
              g.fillStyle = ["#eee6d3", "#dbdfd7", "#f1efec", "#d9dfd0"][j];
              g.fillRect(px, y - dy, W / 15 - 1, dy);
              g.fillStyle = [
                "#315477",
                "#218b8e",
                "#c4523d",
                "#c88a42",
                "#9e847c",
                "#63507b",
              ][(j + Math.floor(i / 3)) % 6];
              g.fillRect(px, y - dy * 0.83, W / 15 - 1, dy * 0.21);
            }
            g.fillStyle = "#6a665e";
            g.fillRect(0, (H * (j + 1)) / 4 - 1, W, 1);
          }
        },
        192,
      );
    }
    b.walls.add(
      point(-w * 0.5 + 0.24, 0),
      point(w * 0.5 - 0.24, 0),
      0.314,
      false,
    );
    b.contact(x, z, w + 1.289, 1.391, 0.017, angle);
  };
  for (const [x, z, w] of [
    [-0.722, -63.925, 2.497],
    [-2.802, -61.416, 2.19],
    [2.607, -59.852, 3.376],
    [1.317, -57.371, 2.291],
  ])
    gondola(x, z, w, -0.806, 1.331);
  for (const [x, z] of [
    [-5.248, -62.972],
    [-1.349, -61.268],
    [2.892, -57.709],
    [-3.737, -55.798],
    [-7.066, -55.799],
  ])
    taskLight(b, x, 2.864, z, 1.832, -0.809);
}

function dentist(
  b: Build,
  add: (
    index: number,
    u: number,
    v: number,
    face: number,
    w?: number,
    front?: number,
    level?: number,
  ) => void,
) {
  const d = lowerBay("0133");
  const front = [
    [5.067, -53.474],
    [4.384, -51.902],
    [3.912, -49.921],
    [3.714, -47.391],
    d.left,
  ];
  const after = [
    d.right,
    [4.304, -42.91],
    [5.246, -40.948],
    [6.517, -39.027],
    [7.737, -37.833],
  ];
  partition(b, front[0], [5.209, -56.892], ceiling, 0xefece3);
  for (const side of [front, after])
    for (let i = 1; i < side.length; i++) {
      const a = side[i - 1],
        c = side[i];
      if (i === 2 || i === 3) {
        fixedLight(b, a, c, whiteMetal, 2, 0.727);
        b.line(a, c, 0.785, 0.188, 0.087, 0xe5dfcd);
      } else partition(b, a, c, ceiling, 0xeae8de);
    }
  const back = [
    [5.209, -56.892],
    [7.415, -51.477],
    [7.775, -47.852],
    [8.148, -44.943],
    [8.758, -42.796],
    [10.395, -40.434],
  ];
  for (let i = 1; i < back.length; i++)
    partition(b, back[i - 1], back[i], ceiling, 0xe6e2d5);
  b.sign(
    3.764,
    2.764,
    -45.202,
    2.23,
    0.314,
    d.angle,
    "Cᴰ   |   CAMPUS DENTIST",
    "#2d3032",
  );
  b.sign(
    8.009,
    1.763,
    -46.486,
    0.796,
    0.611,
    d.angle,
    "Cᴰ",
    "#f2eeea",
    "#373538",
  );
  b.box(6.999, 0.561, -46.371, 0.667, 1.122, 2.698, 0xe7e4de, 0.102);
  b.box(6.987, 1.143, -46.371, 0.718, 0.051, 2.771, 0x4b5351, 0.102);
  b.box(6.927, 1.364, -45.87, 0.149, 0.334, 0.399, 0x2d2d2e, 0.182);
  b.walls.rect(7, -46.371, 0.756, 2.793);
  b.walls.add([6.823, -45.041], [8.153, -44.953], 0.075);
  b.walls.add([6.744, -47.744], [7.771, -47.934], 0.075);
  for (const z of [-50.157, -46.664, -42.868])
    taskLight(b, 5.721, 2.75, z, 1.178, d.angle);
  add(4, 6.552, -46.371, d.angle, 0, 1.04);
}
function studyLounge(b: Build) {
  const d = lowerBay("0134");
  const front = [
    d.right,
    [10.314, -35.29],
    [12.113, -34.622],
    [14.937, -33.86],
  ];
  const back = [14.471, -44.528],
    end = [19.377, -39.786];
  fixedLight(b, [7.737, -37.833], d.left, whiteMetal, 1, 0.317);
  for (let i = 1; i < front.length; i++)
    fixedLight(b, front[i - 1], front[i], whiteMetal, 2, 0.317);
  partition(b, [7.737, -37.833], back, ceiling, 0xb47539);
  partition(b, back, end, ceiling, 0x96a441);
  partition(b, end, [19.312, -34.047], ceiling, 0x93a536);
  fixedLight(b, [14.937, -33.86], [19.312, -34.047], whiteMetal, 3, 0.852);
  b.floor(
    [[7.737, -37.833], d.left, ...front, [19.312, -34.047], end, back],
    0.013,
    studyRug(),
  );
  const [x, z] = d.point(-0.737, 0.109);
  plaque(b, x, 1.481, z, d.angle, "0134", "Student\nLounge");
  // Keep the back alcove, upholstery and soffit in the same rotated
  // frame. The room sign in the UW gallery identifies 0134.
  const room = axes(...(back as [number, number]), -0.769);
  const { point } = room;
  const set = (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    dep: number,
    colour: number,
    a = 0,
    m?: MeshStandardMaterial,
  ) => {
    const [x, z] = point(u, v);
    b.box(x, y, z, w, h, dep, colour, room.angle + a, 0, 0, m);
  };
  set(1.197, 1.475, 0.122, 2.174, 2.921, 0.118, 0x842c3e);
  set(0.131, 1.466, 0.979, 0.133, 2.904, 1.789, 0x852b3e);
  for (const x of [3.461, 6.023]) {
    set(x, 1.482, 0.118, 1.199, 1.328, 0.087, whiteMetal);
    set(x, 1.482, 0.167, 1.143, 1.216, 0.024, 0x615a51);
    set(x, 1.482, 0.193, 1.165, 0.048, 0.034, whiteMetal);
    set(x, 1.482, 0.193, 0.049, 1.242, 0.034, whiteMetal);
    set(x, 2.377, 0.21, 1.087, 0.06, 0.14, white, 0, t.daylight);
  }
  privateLeaf(b, ...point(4.747, 0.149), room.angle, 0.981, 0xeeeae4);
  function loungeSeat(u: number, v: number, a: number, ink: number, w: number) {
    const basis = axes(...point(u, v), room.angle + a);
    const slab = (
      y: number,
      z: number,
      width: number,
      h: number,
      depth: number,
      c: number,
    ) => {
      const [x, d] = basis.point(0, z);
      b.box(x, y, d, width, h, depth, c, basis.angle);
    };
    slab(0.192, 0, w - 0.073, 0.253, 0.748, ink);
    slab(0.358, 0.058, w - 0.172, 0.166, 0.617, ink + 0x070605);
    slab(0.577, -0.289, w, 0.637, 0.217, ink);
    for (const s of [-1, 1]) {
      const [x, z] = basis.point(s * (w / 2 - 0.058), 0.067);
      b.box(x, 0.389, z, 0.132, 0.414, 0.63, ink, basis.angle);
    }
    b.walls.add(
      basis.point(-w / 2 + 0.242, 0),
      basis.point(w / 2 - 0.242, 0),
      0.397,
      false,
    );
    b.contact(...basis.point(0, 0), w + 0.584, 1.557, 0.021, basis.angle);
  }
  loungeSeat(1.324, 0.649, 0, 0x552d34, 1.914);
  loungeSeat(0.613, 2.026, east, 0x512c30, 1.224);
  loungeSeat(3.309, 0.647, 0, 0x5a3136, 0.887);
  loungeSeat(5.973, 0.647, 0, 0x2a4851, 1.476);
  set(1.839, 0.419, 1.628, 1.05, 0.078, 0.602, 0xe0c59e);
  set(1.839, 0.216, 1.628, 0.826, 0.342, 0.47, 0x513139);
  b.walls.add(point(1.443, 1.626), point(2.219, 1.626), 0.266, false);
  // Flat pressed seats, bent tube legs and pale birch worktops.
  const table = (u: number, v: number, width: number, chairs: number) => {
    set(u, 0.742, v, width, 0.061, 0.821, 0xe0c59f);
    set(u, 0.695, v, width - 0.084, 0.042, 0.771, frame);
    for (const j of [-1, 1]) {
      for (const i of [-1, 1])
        set(
          u + i * (width * 0.5 - 0.097),
          0.374,
          v + j * 0.318,
          0.043,
          0.68,
          0.047,
          0x545457,
        );
      for (let i = 0; i < chairs; i++) {
        const x = u + ((i + 0.5 - chairs / 2) * width) / chairs,
          z = v + j * 0.679;
        set(x, 0.463, z, 0.432, 0.061, 0.469, 0x292a2c);
        set(x, 0.696, z + j * 0.209, 0.447, 0.457, 0.054, 0x252427);
        for (const s of [-1, 1]) {
          set(x + s * 0.189, 0.245, z - 0.168 * j, 0.021, 0.439, 0.023, alloy);
          set(x + s * 0.189, 0.245, z + 0.166 * j, 0.021, 0.439, 0.023, alloy);
          set(x + s * 0.189, 0.032, z, 0.022, 0.026, 0.379, alloy);
        }
      }
    }
    b.walls.add(
      point(u - width / 2 + 0.351, v),
      point(u + width / 2 - 0.351, v),
      0.79,
      false,
    );
    b.contact(...point(u, v), width + 1.083, 2.272, 0.026, room.angle);
  };
  table(1.967, 3.998, 2.088, 3);
  table(5.422, 3.444, 1.853, 2);
  table(1.919, 6.832, 1.667, 2);
  table(5.327, 6.422, 2.013, 3);
  // Suspended clouds alternate with open, dark service reveals.
  for (const [u, v, w] of [
    [2.105, 1.598, 3.756],
    [5.56, 1.598, 2.647],
    [3.67, 4.407, 6.617],
    [2.56, 7.077, 4.533],
  ]) {
    set(u, 2.766, v, w, 0.079, 2.319, 0xe8e1d8);
    set(u, 2.717, v, 1.264, 0.037, 0.592, alloy);
    set(u, 2.693, v, 1.22, 0.019, 0.544, white, 0, t.daylight);
    set(u, 2.931, v + 1.177, w, 0.202, 0.256, 0x342e2b);
  }
}

function imprint(b: Build) {
  // The newspaper office stays closed. Its pair of pale doors is set
  // between the actual block returns, beside a narrow writing shelf.
  const wall = (left: number, right: number, z: number) => {
    partition(b, [left, z], [right, z], ceiling, 0xdbd6cf);
    b.wall(
      [right, z - 0.081],
      [left, z - 0.081],
      0.022,
      ceiling - 0.031,
      limestone(),
    );
  };
  wall(-9.94, 1.594, -32.196);
  wall(3.386, 4.614, -32.196);
  partition(b, [-10.881, -32.196], [-9.94, -32.196], ceiling, 0xd2cfc7);
  partition(b, [4.614, -32.196], [4.611, -27.295], ceiling, 0xd2cfc7);
  b.walls.add([1.594, -32.196], [3.386, -32.196], 0.075);
  b.box(2.49, 2.642, -32.196, 1.806, 1.052, 0.154, 0xd0cbc1);
  b.box(2.49, 1.043, -32.096, 1.798, 2.095, 0.067, 0x4b463e);
  for (const u of [2.047, 2.933]) {
    for (const side of [-1, 1])
      b.box(u + side * 0.361, 1.073, -32.173, 0.147, 2.127, 0.059, whiteMetal);
    for (const [y, h] of [
      [0.147, 0.273],
      [0.832, 0.16],
      [1.976, 0.308],
    ])
      b.box(u, y, -32.176, 0.612, h, 0.062, whiteMetal);
    for (const [y, h] of [
      [0.518, 0.468],
      [1.367, 0.907],
    ])
      pane(b, u, y, -32.166, 0.605, h, t.insideGlass, white, PI);
    b.box(u + (2.49 - u) * 0.771, 1.044, -32.232, 0.045, 0.226, 0.073, alloy);
  }
  b.sign(
    2.49,
    2.296,
    -32.284,
    1.225,
    0.251,
    PI,
    "IMPRINT",
    "#eeeae2",
    "#212021",
  );
  plaque(b, 1.298, 1.347, -32.295, PI, "0137", "Imprint");
  b.box(0.768, 0.985, -32.409, 0.732, 0.115, 0.277, alloy);
  b.box(-1.882, 1.679, -32.294, 2.068, 1.068, 0.036, 0x96795d);
  b.panel(-1.882, 1.676, -32.324, 2.046, 1.051, PI, (g, w, h) => {
    g.fillStyle = "#a47d5d";
    g.fillRect(0, 0, w, h);
    for (const [x, y, c, title, r] of [
      [11, 9, "#eee9de", "IMPRINT", 0],
      [111, 17, "#dbe1da", "ARTS", 0.046],
      [215, 12, "#393e4f", "WUSA", -0.04],
      [320, 5, "#ead6c2", "OPEN MIC", 0.02],
      [419, 7, "#c6c1d3", "CHOIR", 0],
      [45, 125, "#f1efe8", "HOUSING", -0.071],
      [151, 114, "#993e34", "MARKET", 0.028],
      [261, 127, "#436a68", "STUDY", 0.072],
      [379, 118, "#d0b84c", "WUSA", 0],
    ] satisfies [number, number, string, string, number][]) {
      g.save();
      g.translate(x, y);
      g.rotate(r);
      g.fillStyle = c;
      g.fillRect(0, 0, 89, 127);
      g.fillStyle = "#29282a";
      g.font = "bold 14px Arial";
      g.fillText(title, 5, 23, 80);
      g.fillStyle = "#4e555b";
      g.fillRect(5, 32, 79, 35);
      for (let i = 0; i < 5; i++)
        g.fillRect(6, 74 + i * 7, 75 - (i % 3) * 9, 2);
      g.restore();
    }
  });
  // The return ends under the long flight, before the passage to the
  // elevator. The exposed side follows the slope of the cast stringer.
  const z = -34.249;
  b.walls.add([-8.465, z], [-2.925, z], 0.062);
  b.box(-8.461, 1.195, -33.174, 0.12, 2.391, 2.066, 0xccc2af);
  for (const [l, r, a, c] of [
    [-8.465, -5.925, 2.347, 0.843],
    [-5.925, -4.089, 0.843, 0.843],
    [-4.089, -3.273, 0.843, 0.371],
    [-3.273, -2.925, 0.371, 0.371],
  ]) {
    b.face(
      [
        [r, 0, z],
        [l, 0, z],
        [l, a, z],
        [r, c, z],
      ],
      limestone(),
      [
        [r, 0],
        [l, 0],
        [l, a],
        [r, c],
      ],
    );
  }
  const bins: [number, string][] = [
    [0x998250, "ORGANICS"],
    [0x292a2b, "WASTE"],
    [0x327397, "CONTAINERS"],
    [0x57585b, "PAPER"],
  ];
  for (const [i, [colour, label]] of bins.entries()) {
    const u = -5.106 - 0.629 * i;
    b.box(u, 0.436, -34.69, 0.613, 0.853, 0.534, 0x26262a);
    b.box(u, 0.886, -34.69, 0.629, 0.066, 0.594, 0x28272a);
    b.box(u, 0.919, -34.706, 0.413, 0.013, 0.247, 0x111112);
    b.box(u, 1.004, -34.462, 0.543, 0.201, 0.083, colour);
    b.sign(
      u,
      1.006,
      -34.514,
      0.477,
      0.129,
      PI,
      label,
      ["#897137", "#292a2b", "#287294", "#5e6064"][i],
    );
  }
  b.walls.rect(-6.046, -34.713, 2.544, 0.578, false);
  b.contact(-6.046, -34.713, 3.784, 1.871, 0.019);
  b.box(-3.681, 0.545, -34.75, 0.506, 1.086, 0.452, 0xede8d9);
  b.sign(
    -3.681,
    0.847,
    -34.984,
    0.445,
    0.089,
    PI,
    "SMALL E-WASTE",
    "#ddaa31",
    "#19191b",
  );
  b.box(-3.681, 0.733, -34.984, 0.297, 0.062, 0.022, 0x201e1c);
  b.walls.rect(-3.681, -34.75, 0.506, 0.478, false);
  for (const [x, z] of [
    [4.133, -33.019],
    [2.547, -33.02],
    [-1.78, -33.06],
  ])
    spot(b, x, 3.062, z);
}

function liftLobby(b: Build) {
  for (const [u, v] of [
    [-12.911, -30.66],
    [-16.168, -36.707],
  ]) {
    const x = u + 0.078;
    b.box(x, 1.111, v, 0.106, 2.221, 1.512, 0x64615c);
    for (const dz of [-0.319, 0.319])
      b.box(
        x + 0.067,
        1.045,
        v + dz,
        0.042,
        2.087,
        0.624,
        alloy,
        0,
        0,
        0,
        t.zinc,
      );
    b.box(x + 0.083, 1.377, v + 0.902, 0.044, 0.261, 0.137, 0x6a625c);
    b.pole(x + 0.11, 1.399, v + 0.903, 0.039, 0.014, 0xbfbfba, 0, 0, east);
    b.sign(x + 0.063, 2.201, v, 0.317, 0.132, east, "B");
  }
  partition(b, [-16.251, -35.715], [-16.251, -37.894], ceiling, whiteMetal);
  for (const v of [-24.412, -26.053, -28.551, -31.782, -34.022, -36.493])
    spot(b, -11.9, 3.036, v);
  for (const [x, z] of [
    [-12.884, -40.911],
    [-13.739, -42.656],
    [8.746, -34.16],
    [11.768, -33.329],
  ])
    spot(b, x, 3.033, z);
}
export function lowerAtrium(
  b: Build,
  add: (
    index: number,
    u: number,
    v: number,
    face: number,
    w?: number,
    front?: number,
    level?: number,
  ) => void,
) {
  lowerFlex(b);
  pharmacy(b, add);
  dentist(b, add);
  studyLounge(b);
  imprint(b);
  liftLobby(b);
  for (const [x, z, a, c, text] of [
    [-2.139, -43.212, 0.411, "#efbd22", "WUSA"],
    [1.903, -37.841, -0.655, "#353431", "Cᴰ"],
  ] satisfies [number, number, number, string, string][]) {
    b.box(x, 0.974, z, 0.693, 1.639, 0.071, frame, a);
    b.box(x, 0.072, z, 0.854, 0.091, 0.39, frame, a);
    b.walls.add([x, z], [x, z], 0.347, false);
    b.contact(x, z, 1.78, 1.167, 0.017, a);
    for (const angle of [a, a + PI])
      card(
        b,
        x + 0.06 * Math.sin(angle),
        0.97,
        z + 0.06 * Math.cos(angle),
        0.609,
        1.52,
        angle,
        "SLC",
        text,
        "LOWER ATRIUM",
        c,
        c === "#efbd22" ? "#251c1a" : "#f1e6d7",
      );
  }
}
