import type { Build } from "./build.ts";
import { labFronts } from "./mc-lab-fronts.ts";
import { pane } from "./door-joinery.ts";
import { commonDoors, mcGrid } from "./math-link.ts";
import { seats } from "./comfy.ts";
import { mcPorch } from "./mc-porch.ts";
import { PI, textures } from "./build.ts";
// MC 03, south to the right and the SLC side at the bottom as on the
// Facilities sheet. The interior is in metres, centred at the lab block.
export interface Options {
  wall: (
    x: number,
    z: number,
    w: number,
    d: number,
    c?: number,
    height?: number,
  ) => void;
  table: (x: number, z: number) => void;
  zone: (name: string, x: number, z: number) => number;
}

export function thirdFloor(b: Build, { wall, table, zone }: Options) {
  const burgundy = 0x7d2b4a;
  function mass(l: number, r: number, t: number, d: number) {
    wall((l + r) / 2, (t + d) / 2, r - l, d - t);
  }
  labFronts(b, mass);
  b.sign(
    -35.02,
    2.91,
    12.261,
    3.27,
    0.385,
    0,
    "← SLC    |    3085 →",
    "#28262b",
  );
  // MC 3009 opens to 3085 across from the labs. Keep the actual shop
  // footprint and leave a continuous aisle in front of the counter.
  mass(-28.72, -28.39, 3.38, 12.04);
  mass(-18.97, -16.8, 6.23, 12.04);
  mass(-28.39, -27.49, 11.82, 12.04);
  mass(-25.64, -18.97, 11.82, 12.04);
  b.sign(
    -23.981,
    2.635,
    12.078,
    2.83,
    0.436,
    0,
    "3009   /   W Store",
    "#282628",
  );
  b.sign(-26.505, 2.494, 11.811, 1.49, 0.33, PI, "EXIT", "#245947");
  // Stair 3096 divides the lounge and C&D. Side openings on 3084.
  mass(30.63, 35.68, -4.55, 2.82);

  mass(35.68, 41.484, -9.83, 6.43);
  mass(30.66, 35.68, 2.82, 6.43);
  // 3084 has a continuous dark extruded frame, full height along
  // Comfy. Keep the horizontal gaps at the stair and 3084A.
  function partition(n: number, s: number, across?: boolean) {
    const length = s - n;
    const z = (s + n) / 2;
    const count = Math.round(length / 1.428);
    const colour = 0x373333;
    const x = across ? z : 26.03;
    const v = across ? -18.277 : z;
    const a = across ? 0 : -PI / 2;
    pane(b, x, 1.642, v, length, 3.143, textures.insideGlass, 0xc3c9c4, a);
    for (const [y, h] of [
      [0.057, 0.114],
      [2.209, 0.062],
      [3.266, 0.083],
    ])
      b.box(x, y, v, length, h, 0.115, colour, a);
    for (let i = 1; i < count; i++) {
      const u = n + (length * i) / count;
      b.box(
        across ? u : x,
        1.671,
        across ? v : u,
        0.054,
        3.139,
        0.114,
        colour,
        a,
      );
    }
    if (across) b.walls.add([n, v], [s, v], 0.054);
    else b.walls.add([x, n], [x, s], 0.054);
  }
  const jambs = commonDoors.map((d) => {
    const [, v] = mcGrid.local(d.x, d.z);
    return [v - d.width / 2, v + d.width / 2];
  });
  partition(26.03, 41.654, true);
  partition(-18.277, jambs[0][0]);
  partition(jambs[0][1], jambs[1][0]);
  partition(jambs[1][1], -4.44);
  partition(0.1, jambs[2][0]);
  partition(jambs[2][1], jambs[3][0]);
  partition(jambs[3][1], 14.17);
  b.box(26.032, 1.651, -18.277, 0.116, 3.301, 0.118, 0x373333);
  // View onto the porch balcony. The corridor reaches the vestibule
  // between 3070 and the open side of 3001.
  mcPorch(b);
  mass(29.529, 30.979, 17.96, 18.076);

  mass(26.03, 41.69, -24.66, -21.4);
  // The Faculty tour shows clusters of low upholstered chairs on grey
  // carpet, a dark window rail and the pink display case along the stair.
  b.floor(
    [
      [26.119, 6.46],
      [41.61, 6.46],
      [41.61, 14.075],
      [26.119, 14.075],
    ],
    0.013,
    textures.broadloom,
  );
  for (const [x, z, a] of seats) {
    const co = Math.cos(a),
      si = Math.sin(a);
    b.walls.add(
      [x - 0.137 * co, z + 0.137 * si],
      [x + 0.137 * co, z - 0.137 * si],
      0.3,
      false,
    );
    b.contact(x, z, 1.64, 1.46, 0.034, a);
  }
  // Column between seating groups with the return of the black cove base.
  // MC 03 also shows two columns on the same axis inside 3002.
  for (const [u, v] of [
    [31.566, 12.36],
    [31.566, -11.528],
    [31.566, -17.521],
  ]) {
    b.box(u, 1.684, v, 0.692, 3.357, 0.703, 0xd3c8b1);
    b.box(u, 0.081, v, 0.712, 0.157, 0.722, 0x423935);
    b.walls.rect(u, v, 0.695, 0.706);
  }
  b.sign(
    31.211,
    1.48,
    12.361,
    0.436,
    0.201,
    -PI / 2,
    "Quiet please",
    "#4b3830",
    "#ede2d3",
  );
  b.panel(
    31.215,
    1.826,
    12.365,
    0.316,
    0.42,
    -PI / 2,
    (g, w, h) => {
      g.fillStyle = "#ebe7db";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#372c2a";
      g.font = "bold 37px Arial";
      g.fillText("Comfy Lounge", 34, 62);
      g.fillRect(33, 79, w - 63, 4);
      g.font = "27px Arial";
      for (const [i, line] of [
        "Please keep this space",
        "clean and welcoming.",
        "",
        "Leave the chairs here",
        "for other students.",
      ].entries())
        g.fillText(line, 35, 147 + i * 35);
    },
    384,
  );
  for (const [x, z] of [
    [29.81, 9.166],
    [34.81, 9.335],
    [38.93, 9.371],
  ]) {
    b.box(x, 0.433, z, 1.671, 0.082, 0.827, 0x80553a);
    b.box(x, 0.205, z, 1.308, 0.409, 0.647, 0x49392e);
    b.walls.rect(x, z, 1.65, 0.799, false);
  }
  for (const z of [7.85, 11.772])
    for (const x of [28.6, 32.3, 36.6, 40.11]) {
      b.pole(x, 3.242, z, 0.378, 0.063, 0x282623);
      b.pole(x, 3.202, z, 0.29, 0.033, 0xffffff, 0, 0, 0, textures.lit);
    }
  b.box(33.13, 1.67, 6.51, 3.56, 1.973, 0.173, 0x967358);
  b.panel(33.13, 1.67, 6.61, 3.383, 1.803, 0, (g, w, h) => {
    g.fillStyle = "#341e27";
    g.fillRect(0, 0, w, h);
    g.shadowColor = "#ff244a";
    g.shadowBlur = 19;
    g.fillStyle = "#ffe9d9";
    g.font = "54px Arial Narrow, sans-serif";
    g.textAlign = "center";
    for (const [i, line] of ["PAST", "PRESENT", "FUTURE"].entries())
      for (let j = 0; j < 2; j++) g.fillText(line, w / 2, 85 + i * 61);
  });
  b.box(26.151, 1.63, -17.46, 0.051, 3.082, 1.552, 0x2d2c30);
  b.panel(26.119, 1.63, -17.46, 1.539, 3.079, -PI / 2, (g, w, h) => {
    g.fillStyle = "#231f29";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#cc4787";
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(183, 0);
    g.lineTo(72, h * 0.453);
    g.lineTo(149, h);
    g.lineTo(0, h);
    g.fill();
    g.fillStyle = "#b7a2bd";
    g.font = "bold 44px Arial";
    g.textAlign = "center";
    for (const [i, line] of ["WELCOME", "TO THE", "MATH", "C & D"].entries())
      g.fillText(line, 311, 78 + i * 65);
  });
  // Looking out from 3096 toward the MFCF labs.
  b.box(19.586, 1.709, -1.402, 0.079, 1.803, 6.65, 0x634635);
  b.panel(
    19.638,
    1.709,
    -1.402,
    6.49,
    1.649,
    PI / 2,
    (g, w, h) => {
      g.fillStyle = "#201c20";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#de4891";
      g.fillRect(0, 0, w, 7);
      g.font = "bold 17px Arial";
      g.fillStyle = "#fff";
      g.fillText("MATHEMATICS & COMPUTER    /    3", 18, 38);
      g.font = "16px Arial";
      g.fillText("←  Comfy Lounge     •     W Store", 18, 74);
      g.fillText("Math C&D     •     Help Centre   →", 246, 107);
    },
    768,
  );
  zone("Take a break in Comfy", 28.53, 10.57);
  table(29.452, -16.005);
  table(36.48, -16.695);
  table(30.06, -12.87);
  b.box(25.89, 2.923, 7.823, 0.147, 0.568, 4.491, 0x6d2142);
  b.sign(
    25.797,
    2.923,
    7.823,
    4.43,
    0.541,
    -PI / 2,
    "3001    Comfy Lounge",
    "#892a56",
  );
  b.box(25.89, 2.923, -11.812, 0.147, 0.568, 4.191, 0x6d2142);
  b.sign(
    25.797,
    2.923,
    -11.812,
    4.13,
    0.541,
    -PI / 2,
    "3002    Math C&D",
    "#892a56",
  );
  // Noticeboards along the lab corridor.
  for (const [x, title, color] of [
    [-22.15, "MathSoc", burgundy],
    [-9.08, "WiCS", 0x54275e],
    [3.32, "mathNEWS", 0x32313e],
    [11.01, "CSC", 0x25415e],
  ] satisfies [number, string, number][]) {
    b.box(x, 1.509, 16.12, 3.12, 1.572, 0.127, 0x5f4436);
    b.box(x, 1.511, 16.04, 3.01, 1.462, 0.064, 0xb48662);
    for (const [u, h, w, paper] of [
      [-0.973, 1.6, 0.664, 0xfdfbee],
      [0, 1.406, 0.788, 0xf9bdca],
      [0.899, 1.618, 0.562, 0xf4dd8b],
    ]) {
      b.box(x + u, h, 15.989, w, 0.838, 0.012, paper);
      b.box(x + u, h + 0.222, 15.966, w * 0.86, 0.25, 0.021, color);
      for (let j = 0; j < 5; j++)
        b.box(
          x + u,
          h - 0.073 - j * 0.052,
          15.971,
          w * 0.81,
          0.016,
          0.016,
          0x423039,
        );
    }
    b.sign(x, 2.014, 15.952, 1.49, 0.309, PI, title, "#332632");
  }
}
