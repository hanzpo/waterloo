import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { groundShade } from "./ground-shade.ts";
import { hallmanSouth } from "./hallman-south.ts";
import { hFrame } from "./hallman-floor.ts";
import { matthews } from "./matthews.ts";
import { hallmanNorth } from "./hallman-interior.ts";
import { expansion } from "./exp-interior.ts";
import { columbia } from "./health-levels.ts";
import { textures as t, PI } from "./build.ts";
import { fitOut } from "./retail.ts";
import { byId } from "./places.ts";
const white = 0xe4e0d7,
  metal = 0x383938,
  steel = 0xa6a7a5;
// The upper walkway past Hallman South is a bridge. The walk below runs
// to the south EXP door, in between the separate ground footprints.
export function health(b: Build, data: Campus) {
  const w = b.walls;
  const edge = (...p: number[][]) => w.below(20.09).poly(p);
  expansion(b);
  hallmanNorth(b);
  hallmanSouth(b);
  // Keep the fitted counter collisions on the lower floor of the café.
  const kiosk: Build = Object.create(b);
  kiosk.walls = b.walls.between(-0.036, 3.475);
  fitOut(kiosk, byId.AHS, b.actions, b.layout);
  // Hallman supplies the exterior walls and the link below 1653.
  edge([-57.527, -358.007], [-25.285, -358.007]);
  edge(
    [-57.539, -358.008],
    [-57.539, -319.57],
    [-36.943, -319.57],
    [-36.943, -314.04],
  );
  b.walls.between(9.18, 20.032).add([-25.359, -358.001], [-25.359, -319.454]);
  b.walls.between(9.18, 20.032).add([-37.19, -319.537], [-25.359, -319.537]);
  matthews(b);
  court(b, data);
}
function court(b: Build, data: Campus) {
  b.floor(
    [
      [-14.8, -339.93],
      [18.151, -340.903],
      [26.177, -339.342],
      [31.042, -336.054],
      [17.193, -320.475],
      [9.073, -329.172],
      [5.624, -332.102],
      [-1.121, -333.718],
      [-9.497, -332.191],
    ],
    0.028,
    t.court,
  );
  b.floor(
    [
      [-19.335, -328.31],
      [-11.708, -328.59],
      [-9.52, -331.56],
      [6.922, -332.912],
      [10.55, -326.24],
      [-8.471, -313.195],
      [-18.044, -322.863],
    ],
    0.029,
    t.court,
  );
  b.floor(
    [
      [-36.932, -300.291],
      [-39.151, -300.27],
      [-39.171, -300.969],
      [-47.599, -300.741],
      [-47.576, -309.119],
      [-36.972, -310.048],
    ],
    0.033,
    t.court,
  );
  b.floor(
    [
      [26.971, -303.148],
      [31.109, -305.013],
      [38.319, -303.452],
      [40.332, -300.839],
      [37.939, -294.91],
      [30.615, -294.79],
      [30.093, -296.35],
    ],
    0.032,
    t.court,
  );
  b.floor(
    [
      [30.971, -342.743],
      [30.51, -354.392],
      [35.773, -355.281],
      [40.982, -348.614],
      [34.391, -339.433],
    ],
    0.029,
    t.court,
  );
  for (let x of [-30.98, -30.213, -29.446, -28.679, -27.912, -27.145]) {
    for (let d of [-0.361, 0.361])
      b.pole(x, columbia + 0.478, -361.517 + d, 0.052, 0.931, steel);
    b.box(x, columbia + 0.924, -361.517, 0.053, 0.051, 0.729, steel);
  }
  b.walls.below(columbia + 0.95).rect(-29.121, -361.51, 4.487, 0.803, false);
  // The seats along the shade face the gallery from the other side of the court.
  for (const [x, z, a] of [
    [22.657, -328.663, 0.836],
    [20.392, -326.091, 0.836],
    [17.494, -332.341, 3.023],
  ]) {
    b.box(x, 0.512, z, 1.855, 0.098, 0.441, 0x343a37, a);
    for (const u of [-0.72, 0.72])
      b.box(
        x + u * Math.cos(a),
        0.27,
        z - u * Math.sin(a),
        0.098,
        0.442,
        0.32,
        metal,
        a,
      );
    for (let i = 0; i < 14; i++) {
      const u = -0.863 + i * 0.132;
      b.box(
        x + Math.cos(a) * u + 0.217 * Math.sin(a),
        0.82,
        z - Math.sin(a) * u + 0.217 * Math.cos(a),
        0.09,
        0.562,
        0.043,
        0x343a37,
        a,
        0.131,
      );
    }
    b.walls
      .below(0.58)
      .add(
        [x - 0.92 * Math.cos(a), z + 0.92 * Math.sin(a)],
        [x + 0.92 * Math.cos(a), z - 0.92 * Math.sin(a)],
        0.234,
        false,
      );
  }
  // Two inlaid courses run back from the glazing toward the steep roof.
  for (let x of [11.34, 12.52, 21.183, 22.368, 24.705, 25.892]) {
    for (let k = 0; k < 5; k++)
      b.box(x, 0.036, -338.638 + k * 1.242, 0.569, 0.011, 0.58, 0x797a78);
  }
  for (const x of [5.74, 15.069, 22.098]) {
    b.box(x, 0.514, -338.576, 1.833, 0.115, 0.447, 0x444b4c);
    b.box(x, 0.797, -338.783, 1.821, 0.459, 0.066, 0x373e41);
    for (const s of [-0.709, 0.709])
      b.box(x + s, 0.258, -338.565, 0.071, 0.457, 0.295, metal);
    b.walls.below(1.03).rect(x, -338.58, 1.84, 0.46, false);
  }
  for (const [x, z, tree, scale] of [
    [-41.1, -363.92, 1, 0.373],
    [-51.11, -363.78, 1, 0.338],
    [1.63, -362.44, 0, 0.7],
    [31.05, -295.935, 0, 0.496],
    [62.24, -300.51, 0, 0.569],
    [68.783, -338.261, 2, 0.746],
    [-39.339, -264.238, 1, 0.94],
    [-65.429, -281.091, 0, 0.8],
    [18.303, -328.992, 1, 0.344],
    [27.445, -335.713, 0, 0.276],
  ]) {
    data.trees.push([x, z, tree, scale]);
    if (z > -290) groundShade(b, x, z, 6.7 * scale, 6.4 * scale);
    else b.contact(x, z, 6.7 * scale, 6.4 * scale);
  }
  for (const tree of data.trees) {
    if (tree[0] === 39.51 && tree[1] === -353.99) tree.splice(2, 2, 0, 0.446);
    if (tree[0] === 16.4 && tree[1] === -339.49) tree.splice(2, 2, 1, 0.311);
  }
  // Gardens inside the triangular space between Hallman North and BMH.
  b.floor(
    [
      [10.02, -328.884],
      [13.962, -331.224],
      [17.437, -331.782],
      [20.668, -329.563],
      [17.178, -322.126],
    ],
    0.046,
    t.grass,
  );
  b.floor(
    [
      [25.286, -337.81],
      [28.737, -336.606],
      [28.904, -335.296],
      [23.539, -330.119],
      [21.774, -330.472],
    ],
    0.049,
    t.grass,
  );
  b.floor(
    [
      [-14.8, -339.94],
      [-16.628, -340.341],
      [-17.207, -334.21],
      [-15.046, -331.109],
      [-7.172, -330.238],
      [-2.683, -334.119],
      [-1.307, -337.186],
    ],
    0.044,
    t.grass,
  );
  for (const [x, z] of [
    [14.182, -331.319],
    [34.18, -350.226],
  ]) {
    b.pole(x, 2.307, z, 0.101, 4.617, metal);
    b.pole(x, 4.651, z, 0.618, 0.189, metal);
    b.pole(x, 4.568, z, 0.531, 0.063, 0xe1d8bb);
    b.walls.below(4.75).rect(x, z, 0.17, 0.17);
  }
  for (const [x, z] of [
    [12.052, -332.107],
    [32.359, -302.228],
    [-25.027, -359.965],
  ]) {
    b.pole(x, 0.54 + (z < -356 ? columbia : 0), z, 0.557, 1.04, 0x353735);
    b.pole(x, 1.072 + (z < -356 ? columbia : 0), z, 0.601, 0.092, steel);
    b.pole(x, 1.126 + (z < -356 ? columbia : 0), z, 0.279, 0.019, 0x151515);
    b.walls
      .below(1.14 + (z < -356 ? columbia : 0))
      .rect(x, z, 0.58, 0.58, false);
  }
  for (const [x, z] of [
    [-26.418, -359.028],
    [-27.234, -359.028],
    [74.76, -327.19],
    [74.765, -326.43],
    [74.78, -325.67],
    [74.795, -324.91],
  ]) {
    b.box(
      x,
      0.58 + (z < -356 ? columbia : 0),
      z,
      0.688,
      1.082,
      0.719,
      0x114782,
    );
    b.box(
      x,
      1.142 + (z < -356 ? columbia : 0),
      z,
      0.732,
      0.108,
      0.732,
      0x1e60a9,
    );
    b.box(
      x,
      0.826 + (z < -356 ? columbia : 0),
      z - 0.371,
      0.191,
      0.142,
      0.019,
      white,
    );
    for (const u of [-0.276, 0.276])
      b.pole(
        x + u,
        0.138 + (z < -356 ? columbia : 0),
        z + 0.326,
        0.217,
        0.076,
        0x292928,
        0,
        0,
        PI / 2,
      );
    b.walls
      .below(1.2 + (z < -356 ? columbia : 0))
      .rect(x, z, 0.697, 0.735, false);
  }
  b.box(33.499, 0.56, -302.023, 1.567, 0.135, 0.476, 0x994638);
  for (const x of [32.898, 34.112])
    b.box(x, 0.309, -302.021, 0.213, 0.496, 0.396, metal);
  b.walls.below(0.63).rect(33.499, -302.023, 1.572, 0.476, false);
  b.walls.below(1.06).rect(29.173, -300.783, 2.641, 1.774, false);
  b.walls.below(1.06).rect(74.679, -321.013, 2.085, 5.261, false);
  // Freestanding BMH name pylon set back from the path.
  b.walls.below(2.92).rect(32.25, -290.574, 1.206, 0.274);
  b.box(32.25, 1.47, -290.574, 1.231, 2.891, 0.177, 0x323638, 0.16);
  b.panel(32.27, 1.47, -290.466, 1.179, 2.841, 0.16, (g, W, H) => {
    g.fillStyle = "#272933";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#edd461";
    for (let i = 0; i < 18; i++)
      for (let j = 0; j < 43; j++)
        if (j < 7 || j > 28) {
          g.beginPath();
          g.arc(
            ((i + 0.32 + 0.48 * (j % 2)) * W) / 18,
            ((j + 0.45) * H) / 43,
            W * 0.021,
            0,
            PI * 2,
          );
          g.fill();
        }
    g.font = "bold 99px Arial";
    g.fillText("BMH", 48, H * 0.313);
    g.fillStyle = "#fff";
    g.font = "bold 49px Arial";
    for (const [i, text] of ["B.C.", "Matthews", "Hall"].entries())
      g.fillText(text, 48, H * 0.407 + i * 54);
  });

  b.walls.below(2.92).rect(32.25, -290.57, 1.32, 0.292);
  const [x, z] = hFrame.point(-14.919, 27.722);
  b.panel(x, 2.326, z, 5.983, 1.058, hFrame.angle, (g, W, H) => {
    g.fillStyle = "#352e29";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "bold 31px Arial";
    g.fillText("LYLE S. HALLMAN INSTITUTE", W * 0.5, H * 0.266, W * 0.947);
    g.fillText("FOR HEALTH PROMOTION", W * 0.5, H * 0.729, W * 0.882);
  });
}
