import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { detail } from "./health-detail.ts";
import { obstacle } from "./ev1-tables.ts";
import { ev2Levels } from "./ev2-floor.ts";
const [one, two] = ev2Levels;
const N = Math.PI,
  E = N / 2,
  W = -E,
  S = 0;
const ink = 0x202628,
  steel = 0x8c9495,
  white = 0xedede8,
  walnut = 0x8b623f;

function mount(b: Build, x: number, y: number, z: number, a: number) {
  const c = Math.cos(a),
    s = Math.sin(a);
  const at = (u: number, h: number, r: number): [number, number, number] => [
    x + c * u + s * r,
    y + h,
    z - s * u + c * r,
  ];
  function box(
    u: number,
    h: number,
    r: number,
    w: number,
    H: number,
    d: number,
    m: number,
  ) {
    b.box(...at(u, h, r), w, H, d, m, a);
  }
  function board(mid: number, w: number, green = false) {
    box(mid, 1.636, 0.051, w, 1.359, 0.087, steel);
    const n = Math.ceil(w / 2.9);
    for (let i = 0; i < n; i++)
      box(
        mid + w * ((i + 0.5) / n - 0.5),
        1.637,
        0.102,
        w / n - 0.026,
        1.307,
        0.02,
        green ? 0x273f39 : 0xe5e8e1,
      );
    box(mid, 0.967, 0.143, w, 0.029, 0.116, 0x6e7777);
    for (const [i, m] of [
      green ? white : 0xa72d2b,
      green ? 0xb4c8a6 : 0x2f4966,
      ink,
    ].entries()) {
      box(mid - w * 0.216 + i * 0.179, 0.999, 0.151, 0.139, 0.031, 0.031, m);
    }
    box(mid + w * 0.361, 1.013, 0.161, 0.172, 0.049, 0.07, 0x62584e);
  }
  function screen(mid: number, w: number, drop: number) {
    box(mid, 2.787, 0.157, w + 0.23, 0.158, 0.257, white);
    box(mid, 2.709, 0.197, w + 0.052, 0.044, 0.109, ink);
    box(mid, 2.693 - drop * 0.5, 0.196, w, drop, 0.02, 0x242b2c);
    box(mid, 2.693 - drop * 0.5, 0.212, w - 0.091, drop - 0.067, 0.016, white);
    box(mid, 2.644 - drop, 0.202, w + 0.029, 0.081, 0.072, ink);
    for (const u of [mid - w * 0.5 - 0.242, mid + w * 0.5 + 0.242]) {
      box(u, 1.261, 0.034, 0.113, 0.188, 0.061, white);
      box(u, 1.266, 0.068, 0.061, 0.084, 0.023, 0x767a74);
    }
  }
  function projector() {
    box(0, 3.171, 0, 0.249, 0.038, 0.19, steel);
    box(0, 2.972, 0, 0.048, 0.376, 0.049, ink);
    box(0, 2.842, 0, 0.336, 0.039, 0.244, steel);
    box(0, 2.742, 0, 0.448, 0.173, 0.328, white);
    box(-0.119, 2.751, 0.174, 0.14, 0.129, 0.054, ink);
    b.pole(...at(-0.119, 2.748, 0.2), 0.082, 0.035, 0x465b66, a, Math.PI / 2);
    for (let i = 0; i < 5; i++)
      box(0.043 + i * 0.027, 2.742, 0.169, 0.013, 0.091, 0.024, ink);
  }
  return { at, box, board, screen, projector };
}
function lectern(b: Build, x: number, z: number) {
  const { at, box } = mount(b, x, two, z, W);
  box(0, 0.054, 0, 1.048, 0.108, 0.669, ink);
  box(0, 0.498, 0, 1.016, 0.812, 0.651, walnut);
  box(0, 0.91, 0, 1.099, 0.059, 0.686, 0xc2ae95);
  box(0, 0.95, 0, 1.088, 0.026, 0.684, ink);
  box(0.243, 0.571, -0.333, 0.322, 0.491, 0.024, 0x2e3436);
  for (let i = 0; i < 6; i++)
    box(0.244, 0.413 + i * 0.053, -0.354, 0.267, 0.022, 0.027, steel);
  box(0, 0.988, 0.21, 0.417, 0.035, 0.151, baseColor);
  box(-0.211, 1.104, -0.134, 0.072, 0.264, 0.052, steel);
  box(-0.211, 1.236, -0.119, 0.518, 0.309, 0.046, ink);
  box(-0.211, 1.239, -0.092, 0.474, 0.284, 0.012, 0x31404b);
  b.tube(at(0.376, 0.965, -0.22), at(0.339, 1.236, -0.209), 0.017, ink);
  b.tube(at(0.339, 1.236, -0.209), at(0.267, 1.264, -0.049), 0.032, ink);
  // Room 2002 is listed for document projection. The lens looks down
  // over the left margin of the lectern beside the teaching display.
  box(-0.367, 0.974, 0.091, 0.231, 0.022, 0.297, white);
  box(-0.473, 1.111, 0.064, 0.027, 0.291, 0.028, steel);
  box(-0.421, 1.269, 0.064, 0.136, 0.037, 0.034, steel);
  box(-0.356, 1.257, 0.064, 0.063, 0.042, 0.059, ink);
  obstacle(b, x, two, z, 0.677, 1.043, 1.359);
}
const baseColor = 0x656c6f;
function classroom(b: Build) {
  // Both aisles meet the teaching station below the west projection wall.
  const front = mount(b, -90.615, two, 330.025, E);
  front.board(0, 10.961, true);
  front.screen(-1.051, 3.423, 1.818);
  for (const side of [-1, 1]) {
    front.box(5.297 * side, 2.666, 0.134, 0.377, 0.554, 0.286, ink);
    front.box(5.297 * side, 2.672, 0.282, 0.344, 0.497, 0.019, baseColor);
  }
  lectern(b, -89.265, 334.861);
  mount(b, -84.012, two, 331.021, W).projector();
  // Rear acoustic panels leave the recesses to the north and south clear.
  for (let i = 0; i < 6; i++) {
    const z = 326.135 + 1.532 * i;
    b.box(-78.418, two + 1.654, z, 0.082, 1.863, 1.413, 0x9c9f96);
    b.box(-78.461, two + 0.733, z, 0.061, 0.056, 1.419, 0x716f69);
  }
}
function seminars(b: Build) {
  const f = mount(b, -89.003, two, 342.213, E);
  f.box(0.011, 1.786, 0.033, 4.523, 2.14, 0.052, white);
  f.box(0.013, 2.903, 0.081, 4.723, 0.066, 0.064, 0x707670);
  mount(b, -84.391, two, 342.361, W).projector();
  const side = mount(b, -83.301, two, 345.13, N);
  side.board(2.13, 3.661);
  side.board(-1.944, 3.239);
  mount(b, -93.387, two, 346.286, N).box(
    0,
    1.64,
    0.019,
    4.196,
    2.001,
    0.039,
    white,
  );
  mount(b, -90.825, two, 343.564, W).board(0, 3.768);
  mount(b, -75.767, two, 350.189, E).box(
    0,
    1.63,
    0.037,
    3.216,
    1.913,
    0.047,
    white,
  );
  mount(b, -73.459, two, 347.992, S).board(0, 2.413);
}
function conceptMap(g: CanvasRenderingContext2D, w: number, h: number) {
  const labels: [string, number, number][] = [
    ["Systems", 0.486, 0.398],
    ["model", 0.228, 0.285],
    ["data", 0.694, 0.176],
    ["people", 0.325, 0.776],
    ["Feedback", 0.766, 0.656],
  ];
  const scale = w / 512;
  g.scale(scale, h / 225);
  const X = (i: number) => labels[i][1] * 512,
    Y = (i: number) => labels[i][2] * 225;
  g.lineWidth = 1.7;
  g.strokeStyle = "#363d44";
  for (const [i, j] of [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [3, 4],
  ]) {
    g.beginPath();
    g.moveTo(X(i), Y(i));
    g.lineTo(X(j), Y(j));
    g.stroke();
  }
  g.font = "italic 16px Georgia";
  g.textAlign = "center";
  g.textBaseline = "middle";
  labels.forEach(([title], i) => {
    g.beginPath();
    g.ellipse(
      X(i),
      Y(i),
      i === 0 || i === 4 ? 48 : 39,
      17,
      i * 0.05 - 0.085,
      0,
      2 * N,
    );
    g.fillStyle = "#e9ece3";
    g.fill();
    g.stroke();
    g.fillStyle = i === 4 ? "#9c453e" : "#243453";
    g.fillText(title, X(i), Y(i));
  });
}
function studio(b: Build) {
  // Adjustable desks, long strip lights and hanging flags in the UW
  // Knowledge Integration photo. Both sides of each flag are modelled.
  const front = mount(b, -90.632, two, 313.951, E);
  front.board(1.953, 4.976);
  front.board(-2.689, 4.065, true);
  b.panel(...front.at(1.953, 1.653, 0.123), 2.74, 1.149, E, conceptMap);
  const south = mount(b, -84.257, two, 320.085, N);
  south.board(0.212, 6.356, true);
  for (const [x, z, cross] of [
    [-84.891, 312.18, true],
    [-84.892, 315.493, false],
  ] satisfies [number, number, boolean][]) {
    const { box } = mount(b, x, two, z, E);
    box(0, 3.167, 0, 1.278, 0.823, 0.016, cross ? 0xbb2733 : 0xc62727);
    box(0, 3.588, 0, 1.298, 0.029, 0.028, steel);
    box(
      0,
      3.179,
      0,
      1.281,
      cross ? 0.126 : 0.398,
      0.028,
      cross ? white : 0xf1bc26,
    );
    if (cross) box(-0.173, 3.168, 0, 0.136, 0.824, 0.034, white);
    else {
      box(-0.226, 3.149, 0, 0.147, 0.159, 0.04, 0xa85827);
      box(-0.227, 3.209, 0, 0.153, 0.043, 0.049, white);
      box(-0.226, 3.165, 0, 0.05, 0.113, 0.051, 0xd8a834);
    }
    for (const side of [-1, 1])
      box(side * 0.507, 3.646, 0, 0.014, 0.129, 0.014, steel);
  }
  for (let j = 0; j < 4; j++)
    for (const x of [-88.707, -85.506, -82.538, -79.643]) {
      const z = 309.945 + j * 2.662;
      b.box(x, two + 3.269, z, 0.284, 0.107, 1.776, white);
      b.box(
        x,
        two + 3.207,
        z,
        0.196,
        0.038,
        1.706,
        0xfffbf3,
        0,
        0,
        0,
        t.sidelight,
      );
      for (const s of [-1, 1])
        b.box(x, two + 3.495, z + 0.552 * s, 0.019, 0.382, 0.019, steel);
    }
}
function labs(b: Build) {
  const front = mount(b, -109.243, one, 337.366, S);
  front.board(1.603, 3.76);
  front.screen(-1.357, 2.925, 1.598);
  mount(b, -110.457, one, 342.869, N).projector();
  mount(b, -101.746, two, 322.635, S).board(0, 4.799);
  mount(b, -116.47, one, 322.564, S).board(0, 3.717);
  // Printer bank on the lab side. Preserve a clear path to 1008.
  for (let i = 0; i < 3; i++) {
    const x = -76.757 + i * 0.961,
      z = 348.489;
    const { box } = mount(b, x, one, z, N);
    box(0, 0.455, 0, 0.664, 0.893, 0.674, 0xdbdfdc);
    box(0, 0.859, -0.023, 0.738, 0.091, 0.741, ink);
    box(0, 0.968, -0.14, 0.631, 0.195, 0.476, white);
    box(0, 0.76, 0.332, 0.558, 0.176, 0.049, ink);
    box(0.184, 0.978, 0.148, 0.29, 0.048, 0.169, 0x414743);
    box(0, 0.059, 0, 0.639, 0.101, 0.684, blackPlastic);
    for (let i = 0; i < 3; i++)
      box(0, 0.199 + i * 0.155, 0.341, 0.541, 0.042, 0.058, steel);
    obstacle(b, x, one, z, 0.683, 0.683, 1.038);
  }
}
const blackPlastic = 0x262b2c;
function helpDesk(b: Build) {
  // The short side return lets visitors use the other entrance without
  // crossing the counter. The printer alcove is behind the angled glass.
  const x = -81.102,
    z = 344.233;
  b.box(x, one + 0.494, z, 0.744, 0.969, 1.767, 0xb8a18a);
  b.box(x, one + 0.998, z, 0.831, 0.059, 1.837, ink);
  b.box(x + 0.022, one + 1.044, z - 0.178, 0.319, 0.036, 0.29, steel);
  b.box(x - 0.067, one + 1.142, z - 0.172, 0.069, 0.24, 0.072, steel);
  b.box(x - 0.088, one + 1.316, z - 0.171, 0.057, 0.312, 0.537, blackPlastic);
  b.box(x - 0.122, one + 1.318, z - 0.173, 0.011, 0.278, 0.472, 0x2b4752);
  b.sign(
    x + 0.379,
    one + 0.562,
    z,
    1.328,
    0.292,
    E,
    "ETIS   Help Desk",
    "#234638",
    "#fffaf3",
  );
  obstacle(b, x, one, z, 0.764, 1.816, 1.008);
}
export function ev2Teaching(b: Build) {
  detail(
    b,
    "EV2 2002 · teaching wall",
    -84.638,
    two + 1.11,
    330.717,
    21,
    classroom,
    two - 0.281,
    two + 4.147,
  );
  detail(b, "EV2 · seminar rooms", -83.289, two + 1.271, 343.398, 29, seminars);
  detail(
    b,
    "EV2 · Knowledge Integration",
    -83.84,
    two + 1.391,
    313.987,
    32,
    studio,
  );
  detail(b, "EV2 · ETIS", -94.618, one + 1.073, 343.461, 39, labs);
  detail(
    b,
    "EV2 · Help Desk",
    -80.541,
    one + 1.171,
    344.146,
    24,
    helpDesk,
    one - 0.118,
    one + 4.023,
  );
}
