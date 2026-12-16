import type { Walls } from "./motion.ts";
import type { World } from "./world.ts";
import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three";
import { Build, PI, textures as t } from "./build.ts";
import { chairShell, chairSled } from "./student-chair.ts";
import {
  cafeTables,
  meetings,
  northDrafting,
  roofChairs,
} from "./environment-three-seating.ts";
import { ev3Floors, ceiling } from "./environment-three-plan.ts";
const ink = 0x25272b,
  iron = 0x393935,
  silver = 0xaaa9a3,
  ivory = 0xece6d7,
  shelf = 0x685240,
  sage = 0x78972e;
const east = PI / 2,
  west = -PI / 2;
function sledChair(b: Build, x: number, z: number, yaw: number, colour = sage) {
  b.shape(chairShell, x, 0, z, 1, 1, 1, colour, yaw);
  b.shape(chairSled, x, 0, z, 1, 1, 1, iron, yaw);
}
function light(b: Build, x: number, h: number, z: number) {
  b.box(x, h - 0.017, z, 1.231, 0.033, 0.589, silver);
  b.box(x, h - 0.035, z, 1.166, 0.019, 0.511, 0xfffbec, 0, 0, 0, t.lit);
}
function refectory(b: Build, x: number, z: number) {
  b.pole(x, 0.734, z, 0.881, 0.043, 0xb8b5ad);
  b.pole(x, 0.694, z, 0.502, 0.038, 0x575452);
  b.pole(x, 0.368, z, 0.073, 0.684, iron);
  b.pole(x, 0.031, z, 0.517, 0.051, iron);
}
function pastryCase(b: Build) {
  // Two curved glass lights with their own cold shelves. Profile
  // coordinates follow the ogee nose and inset base of the south case.
  const l = -98.121,
    r = -96.471,
    z = 297.534;
  const sides = [
    [0.399, 0.008],
    [0.731, 0.008],
    [0.981, 0.073],
    [1.14, 0.146],
    [1.227, 0.247],
    [1.283, 0.414],
  ];
  b.box((l + r) / 2, 0.187, z - 0.437, r - l, 0.367, 0.747, 0x392f2b);
  b.box((l + r) / 2, 0.391, z - 0.394, r - l, 0.068, 0.813, silver);
  b.box((l + r) / 2, 0.819, z - 0.751, r - l, 0.863, 0.052, 0x615c4d);
  b.box((l + r) / 2, 1.284, z - 0.616, r - l, 0.036, 0.439, 0x3c322c);
  for (const x of [l, (l + r) / 2, r]) {
    for (let i = 1; i < sides.length; i++) {
      const [h1, d1] = sides[i - 1],
        [h2, d2] = sides[i];
      b.tube([x, h1, z - d1], [x, h2, z - d2], 0.027, silver);
      if (x === l)
        b.face(
          [
            [l, h1, z - d1],
            [r, h1, z - d1],
            [r, h2, z - d2],
            [l, h2, z - d2],
          ],
          t.insideGlass,
          [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
        );
    }
  }
  for (const [k, x] of [-97.723, -96.853].entries()) {
    b.box(x, 0.191, z - 0.049, 0.516, 0.263, 0.049, 0x675e51);
    for (const y of [0.091, 0.128, 0.165, 0.202, 0.239, 0.276])
      b.box(x, y, z - 0.019, 0.473, 0.012, 0.018, silver);
    for (const y of k ? [0.443, 0.817] : [0.443, 0.694, 0.947]) {
      const d = y > 0.8 ? 0.504 : 0.606;
      b.box(x, y, z - 0.414, 0.769, 0.022, d, silver);
      b.box(x, y - 0.016, z - 0.403 + d / 2, 0.768, 0.053, 0.021, ink);
      b.box(
        x + 0.143,
        y - 0.017,
        z - 0.386 + d / 2,
        0.142,
        0.036,
        0.012,
        ivory,
      );
      for (const [j, o] of [-0.248, -0.074, 0.107, 0.29].entries()) {
        const a = x + o,
          v = z - 0.347;
        if (k) {
          b.pole(
            a,
            y + 0.122,
            v,
            0.127,
            0.207,
            [0xb2b561, 0xe6cc8b, 0xd5dbd6, 0x87864a][j],
          );
          b.pole(a, y + 0.253, v, 0.081, 0.061, 0xf8f6e9);
        } else {
          b.box(a, y + 0.053, v, 0.145, 0.081, 0.218, 0x54372d);
          b.box(
            a,
            y + 0.102,
            v,
            0.148,
            0.035,
            0.222,
            [0xadbc6c, 0xf6d5b3, 0xb47741, 0x879947][j],
          );
          b.box(a, y + 0.126, v, 0.082, 0.016, 0.223, 0xd3c8a4);
        }
      }
    }
  }
  for (const x of [l - 0.013, r + 0.013]) {
    const brown = 0x41342e;
    b.box(x, 0.859, z - 0.602, 0.052, 0.867, 0.43, brown);
    b.box(x, 0.626, z - 0.206, 0.053, 0.467, 0.381, brown);
    b.box(x, 1.014, z - 0.262, 0.052, 0.335, 0.283, brown, 0, -0.294);
    b.box(x, 1.202, z - 0.366, 0.052, 0.126, 0.167, brown, 0, -0.933);
  }
}
function café(b: Build, w: Walls, h: number) {
  for (const x of [-106.891, -103.526, -100.173])
    for (const z of [286.224, 289.493, 292.817]) light(b, x, h, z);
  for (const [i, [x, z]] of cafeTables.entries()) {
    refectory(b, x, z);
    sledChair(b, x - 0.683, z, east);
    sledChair(
      b,
      x + 0.677,
      z + 0.021,
      west + [0.041, 0.144, -0.106, 0.098][i % 4],
      i === 4 || i === 6 ? ink : 0x9fb94c,
    );
    w.rect(x, z, 1.741, 0.618, false);
  }
  // 1404. Both short ends of the service counter turn through 45°,
  // with a gap behind the north one for the return to 1403A.
  const runs = [
    [
      [-99.328, 286.98],
      [-97.824, 285.579],
    ],
    [
      [-99.328, 286.98],
      [-99.328, 296.127],
    ],
    [
      [-99.328, 296.127],
      [-98.093, 297.411],
    ],
    [
      [-98.093, 297.411],
      [-96.447, 297.411],
    ],
  ];
  for (const [a, c] of runs) w.add(a, c, 0.146);
  for (const [a, c] of [
    [
      [-98.956, 287.054],
      [-97.753, 285.933],
    ],
    [
      [-98.956, 287.054],
      [-98.956, 295.958],
    ],
    [
      [-98.956, 295.958],
      [-97.969, 296.983],
    ],
  ]) {
    b.line(a, c, 0.057, 0.598, 0.114, ink);
    b.line(a, c, 0.546, 0.668, 0.891, 0x514134);
    b.line(a, c, 1.003, 0.844, 0.073, 0x342e2a);
    b.line(a, c, 0.919, 0.702, 0.029, 0x968473);
  }
  const rear = -95.999;
  b.box(rear, 0.462, 291.375, 0.631, 0.902, 7.47, shelf);
  b.box(rear, 0.956, 291.375, 0.729, 0.086, 7.559, ink);
  b.box(-95.726, 2.37, 291.376, 0.156, 0.943, 7.559, 0x383631);
  for (const [i, z] of [
    288.574, 289.909, 291.247, 292.589, 293.927,
  ].entries()) {
    const label = ["COFFEE", "ESPRESSO", "TEA", "SANDWICHES", "SNACKS"][i];
    b.panel(
      -95.821,
      2.38,
      z,
      1.177,
      0.789,
      west,
      (g, W, H) => {
        g.fillStyle = "#efeade";
        g.fillRect(0, 0, W, H);
        g.fillStyle = "#464536";
        g.textAlign = "center";
        g.font = "bold " + H * 0.105 + "px sans-serif";
        g.fillText(label, W / 2, H * 0.207);
        g.fillStyle = "#a4b64f";
        g.fillRect(W * 0.076, H * 0.254, W * 0.844, H * 0.027);
        g.fillStyle = "#958d7b";
        for (const [j, p] of [0.452, 0.541, 0.324, 0.376, 0.49].entries()) {
          g.fillRect(W * 0.096, H * (0.394 + 0.108 * j), W * p, H * 0.019);
          g.fillRect(W * 0.809, H * (0.394 + 0.108 * j), W * 0.081, H * 0.019);
        }
      },
      128,
    );
  }
  for (const z of [288.213, 288.493, 288.773]) {
    b.pole(-96.023, 1.269, z, 0.228, 0.521, 0x9e9c94, 0, 0, 0, t.zinc);
    b.pole(-96.023, 1.552, z, 0.234, 0.059, ink);
    b.box(-96.169, 1.139, z, 0.081, 0.076, 0.056, ink);
  }
  b.box(-96.011, 1.345, 291.236, 0.468, 0.59, 1.153, 0xbab9b1, 0, 0, 0, t.zinc);
  b.box(-96.279, 1.497, 291.236, 0.189, 0.171, 1.158, ink);
  b.box(-96.299, 1.063, 291.236, 0.237, 0.067, 1.129, ink);
  for (const z of [291.014, 291.449])
    b.pole(-96.294, 1.326, z, 0.094, 0.172, silver);
  // A short syrup rail, paper cups, banana bunch and sugar dispensers.
  for (const [i, z] of [
    289.494, 289.605, 289.711, 289.818, 289.931,
  ].entries()) {
    b.pole(-98.997, 1.159, z, 0.094, 0.244, 0xf2e9da);
    for (const y of [1.132, 1.176, 1.216, 1.254, 1.288])
      b.pole(-98.997, y, z, 0.099, 0.009, 0xd0c9b5);
    if (i < 4) {
      b.pole(-98.738, 1.148, z - 0.096, 0.072, 0.212, 0x743a28);
      b.pole(-98.738, 1.279, z - 0.096, 0.044, 0.054, 0xb1925c);
      b.pole(-98.738, 1.331, z - 0.096, 0.011, 0.052, silver);
      b.box(-98.734, 1.357, z - 0.111, 0.017, 0.017, 0.053, silver);
    }
  }
  b.box(-99.031, 1.053, 293.772, 0.296, 0.035, 0.536, 0x3d3b31);
  for (const z of [293.599, 293.775, 293.959]) {
    b.pole(-99.062, 1.165, z, 0.118, 0.184, 0x928978, 0, 0, 0, t.zinc);
    b.pole(-99.062, 1.262, z, 0.121, 0.024, ink);
    b.pole(-99.062, 1.283, z, 0.036, 0.021, iron);
  }
  b.box(-98.831, 1.123, 292.681, 0.346, 0.155, 0.415, ink);
  b.box(-98.901, 1.311, 292.681, 0.055, 0.287, 0.383, ink, 0, 0, 0.239);
  b.box(-98.953, 1.319, 292.681, 0.012, 0.163, 0.333, 0x768e87, 0, 0, 0.239);
  for (const z of [287.381, 288.958, 290.513, 292.077, 293.645, 295.196]) {
    b.pole(-98.608, (h + 2.443) / 2, z, 0.019, h - 2.443, ink);
    b.pole(-98.608, 2.329, z, 0.196, 0.227, 0xf8e9c7, 0, 0, 0, t.lit);
    b.pole(-98.608, 2.447, z, 0.123, 0.031, ink);
  }
  pastryCase(b);
  b.box(-97.542, h - 0.383, 296.866, 0.048, 0.766, 0.048, ink);
  b.box(-97.542, h - 0.864, 296.882, 0.829, 0.503, 0.066, ink);
  b.panel(
    -97.542,
    h - 0.862,
    296.922,
    0.778,
    0.448,
    0,
    (g, W, H) => {
      g.fillStyle = "#222721";
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#c62245";
      g.fillRect(W * 0.433, H * 0.026, W * 0.549, H * 0.864);
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.font = "bold " + H * 0.12 + "px sans-serif";
      for (const [i, line] of ["We accept", "WatCard", "& cash only"].entries())
        g.fillText(line, W * 0.704, H * (0.273 + i * 0.211));
      g.font = "bold " + H * 0.091 + "px sans-serif";
      g.fillText("EV3RGREEN", W * 0.216, H * 0.427);
      g.fillStyle = "#aab953";
      g.fillText("CAFÉ", W * 0.213, H * 0.554);
    },
    256,
  );
  b.panel(
    -99.303,
    0.51,
    292.79,
    1.098,
    0.625,
    west,
    (g, W, H) => {
      g.fillStyle = "#dedbd1";
      g.fillRect(0, 0, W, H);
      g.fillStyle = "#343328";
      g.font = "bold " + H * 0.253 + "px sans-serif";
      g.textAlign = "center";
      g.fillText("ev3rgreen", W / 2, H * 0.509);
      g.fillStyle = "#668435";
      g.fillText("café", W / 2, H * 0.777);
    },
    256,
  );
  // Waste and condiment return against 1843, out of the public aisle.
  for (const z of [294.588, 295.346, 296.108, 296.867]) {
    b.box(-101.988, 0.473, z, 0.612, 0.885, 0.731, 0x403a33);
    b.box(-101.973, 0.945, z, 0.688, 0.074, 0.747, ink);
    b.box(-101.944, 0.985, z, 0.331, 0.021, 0.437, 0x101212);
    b.box(-101.634, 0.849, z, 0.024, 0.062, 0.363, silver);
  }
  w.rect(-101.988, 295.739, 0.665, 3.021, false);
}
function studio(b: Build, w: CanvasRenderingContext2D, h: number) {
  for (const x of [
    -104.488, -100.538, -96.598, -92.658, -88.711, -84.757, -80.818, -76.873,
    -72.937,
  ])
    for (const z of [286.313, 290.233, 294.141]) light(b, x, h, z);
  // One continuous writing ledge where the drawing benches meet the
  // low window wall. The four concrete piers interrupt the rear lip.
  const top = (x: number, z: number, d: number) => {
    b.box(x, 0.791, z, 1.828, 0.047, d, 0xd6c5a4);
    b.box(x, 0.742, z, 1.807, 0.051, d - 0.039, iron);
    for (const s of [-1, 1]) {
      const u = x + s * (s > 0 ? 0.883 : 0.861);
      for (const a of [-1, 1])
        b.box(u, 0.379, z + a * (d / 2 - 0.054), 0.04, 0.717, 0.043, ink);
      b.box(u, 0.201, z, 0.031, 0.037, d - 0.097, ink);
    }
  };
  function draftingChair(x: number, z: number, yaw: number) {
    b.shape(chairShell, x, 0.009, z, 0.973, 1.014, 0.971, 0x2e3033, yaw);
    b.pole(x, 0.238, z, 0.061, 0.418, iron);
    for (const turn of [yaw, yaw + east])
      b.box(x, 0.072, z, 0.043, 0.047, 0.518, ink, turn);
  }
  for (const [i, x] of northDrafting.entries()) {
    top(x, 285.124, 0.799);
    draftingChair(x, 285.914, PI);
    if (i === 5 || i === 8 || i === 13) {
      b.box(
        x + 0.047,
        0.821,
        285.182,
        0.681,
        0.007,
        0.434,
        0xe5dfcf,
        i === 8 ? 0.042 : -0.029,
      );
      b.box(x + 0.077, 0.833, 285.371, 0.457, 0.017, 0.028, 0x9c9576);
    }
  }
  (w.rect as any)(-89.281, 285.303, 30.996, 1.595, false);
  function drop(x: number, z: number) {
    const yellow = 0xddae24;
    b.tube([x - 0.337, h - 0.029, z], [x - 0.179, h - 0.233, z], 0.022, yellow);
    b.tube([x - 0.179, h - 0.233, z], [x - 0.068, h - 0.181, z], 0.022, yellow);
    b.tube([x - 0.068, h - 0.181, z], [x, h - 0.269, z], 0.022, yellow);
    b.tube([x, h - 0.269, z], [x, 1.836, z], 0.022, yellow);
    b.box(x, 1.731, z, 0.121, 0.207, 0.121, yellow);
    b.box(x, 1.73, z + 0.063, 0.077, 0.157, 0.013, 0x9d7b4b);
    b.box(x, 1.757, z + 0.072, 0.049, 0.044, 0.011, 0xffecbd);
    b.box(x, 1.694, z + 0.072, 0.049, 0.044, 0.011, 0xffecbd);
  }
  // Two runs of islands, backs against the cream dividers. Shorter
  // bays dogleg around the columns at 291.97 and the west entry aisle.
  for (const [u, z, n] of [
    [-103.982, 288.978, 2],
    [-99.482, 288.978, 3],
    [-92.349, 288.978, 3],
    [-85.43, 288.978, 3],
    [-78.423, 288.978, 4],
    [-103.921, 292.371, 1],
    [-99.374, 292.371, 2],
    [-93.444, 292.371, 3],
    [-83.458, 292.371, 3],
    [-76.354, 292.371, 3],
  ]) {
    const length = n * 1.834;
    const cx = u + (n - 1) * 0.917;
    for (let i = 0; i < n; i++) {
      const x = u + i * 1.834;
      top(x, z, 1.484);
      draftingChair(x + 0.073, z - 1.024, -0.037);
      draftingChair(x - 0.062, z + 1.039, PI + 0.117);
    }
    b.box(cx, 1.187, z, length, 0.749, 0.039, 0x493c31);
    b.box(cx, 1.187, z, length - 0.061, 0.692, 0.052, 0xc9bda7);
    drop(u + 0.656, z - 0.227);
    const x = u + 0.29;
    b.box(x, 0.827, z + 0.355, 0.677, 0.011, 0.461, ivory, -0.053);
    if (u < -85 && n > 1) {
      b.box(x + 1.846, 0.844, z - 0.288, 0.426, 0.038, 0.287, silver, 0.067);
      b.box(
        x + 1.833,
        1.012,
        z - 0.126,
        0.426,
        0.28,
        0.023,
        iron,
        0.067,
        0.092,
      );
    }
    (w.rect as any)(cx, z, length - 0.053, 2.261, false);
  }
  // The sloping steel braces are visible both across the north rail
  // and through the angled corner of the western window.
  for (const [a, c] of [
    [
      [-102.412, 0.934, 284.569],
      [-100.451, h, 284.569],
    ],
    [
      [-104.581, h, 284.569],
      [-102.742, 0.934, 284.569],
    ],
    [
      [-100.231, h, 284.569],
      [-98.646, 0.934, 284.569],
    ],
    [
      [-107.903, 0.896, 284.821],
      [-107.29, h, 286.784],
    ],
    [
      [-106.68, 0.896, 288.844],
      [-107.29, h, 286.784],
    ],
    [
      [-106.68, 0.896, 288.844],
      [-105.989, h, 290.997],
    ],
  ])
    b.tube(a, c, 0.141, 0x494b48);
}
function shell(positions: number[], indices: number[]) {
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
// A single continuous upholstered arm and back. Sections dip both
// towards the ends and into the welt on the inside upper edge.
function loungeShell() {
  const v: number[] = [],
    f: number[] = [];
  const rail = [
    [0.306, 0.153, 0.022],
    [0.369, 0.155, 0.018],
    [0.405, 0.681, 0.151],
    [0.401, 0.713, 0.155],
    [0.371, 0.733, 0.161],
    [0.328, 0.721, 0.162],
    [0.301, 0.679, 0.161],
    [0.285, 0.356, 0.03],
  ];
  for (let i = 0; i <= 12; i++) {
    const a = (i - 6) * 0.295,
      c = Math.cos(a),
      s = Math.sin(a);
    const o = v.length / 3;
    for (const [r, y, dh] of rail)
      v.push(r * s, y + dh * Math.max(0, c), -r * c - 0.012);
    for (let j = 0; j < rail.length; j++) {
      const u = o + j,
        q = o + ((j + 1) % rail.length);
      if (i > 0) f.push(u - 8, q - 8, u, u, q - 8, q);
      if (i === 0 || i === 12) {
        if (j > 0 && j < rail.length - 1) {
          if (i === 0) f.push(o, u, q);
          else f.push(o, q, u);
        }
      }
    }
  }
  return shell(v, f);
}
const armBack = loungeShell();
function clubChair(
  b: Build,
  w: Pick<Walls, "rect">,
  x: number,
  z: number,
  yaw: number,
) {
  b.shape(armBack, x, 0, z, 1, 1, 1, 0x443830, yaw);
  b.pole(x, 0.238, z, 0.662, 0.244, 0x423630);
  b.pole(
    x + Math.sin(yaw) * 0.035,
    0.408,
    z + Math.cos(yaw) * 0.035,
    0.629,
    0.117,
    0x51433a,
  );
  for (const a of [-0.839, 0.839, 2.373, -2.373])
    b.pole(
      x + Math.sin(a + yaw) * 0.294,
      0.081,
      z + Math.cos(a + yaw) * 0.294,
      0.051,
      0.146,
      iron,
    );
  w.rect(x, z, 0.715, 0.713, false);
}
function table(
  b: Build,
  w: Pick<Walls, "rect">,
  x: number,
  z: number,
  dx: number,
  dz: number,
) {
  b.box(x, 0.735, z, dx, 0.045, dz, 0x85674b);
  for (const a of [-1, 1])
    for (const d of [-1, 1])
      b.box(
        x + a * (dx * 0.5 - 0.072),
        0.357,
        z + d * (dz * 0.5 - 0.072),
        0.053,
        0.719,
        0.053,
        iron,
      );
  w.rect(x, z, dx, dz, false);
}
function lounge(
  b: Build,
  w: Walls,
  h: number,
  n: string | number | ((b: any, w: Walls, h: number, n: any) => void),
) {
  const lightZ = n === 2 ? [287.515, 291.233] : [286.522];
  const lightX =
    n === 2 ? [-103.532] : [-104.058, -99.87, -95.687, -91.507, -87.339];
  for (const x of lightX) for (const z of lightZ) light(b, x, h, z);
  for (const z of [289.915, 294.706]) light(b, -86.942, h, z);
  if (n === 2) {
    table(b, w, -105.317, 286.079, 0.824, 2.372);
    for (const z of [285.329, 286.071, 286.824]) {
      sledChair(b, -106.129, z, east, ink);
      sledChair(b, -104.483, z, west, ink);
    }
    table(b, w, -102.302, 285.438, 0.823, 1.649);
    for (const z of [285.027, 285.803]) {
      sledChair(b, -103.149, z, east, ink);
      sledChair(b, -101.467, z, west, ink);
    }
    clubChair(b, w, -105.984, 289.337, east - 0.112);
    clubChair(b, w, -103.237, 289.337, west + 0.039);
    clubChair(b, w, -104.775, 291.312, east - 0.067);
    clubChair(b, w, -102.263, 291.311, west + 0.118);
    for (const [x, z] of [
      [-104.59, 289.326],
      [-103.57, 291.31],
    ]) {
      b.pole(x, 0.497, z, 0.663, 0.042, shelf);
      b.pole(x, 0.252, z, 0.083, 0.504, ink);
      b.pole(x, 0.022, z, 0.459, 0.041, ink);
      w.rect(x, z, 0.497, 0.497, false);
    }
  } else {
    b.box(-94.361, 0.751, 284.969, 13.339, 0.051, 0.632, shelf);
    w.rect(-94.361, 284.969, 13.337, 0.641, false);
    for (const x of [
      -100.098, -99.306, -98.514, -97.722, -96.93, -96.138, -95.346, -94.554,
      -93.762, -92.97, -92.178, -91.386, -90.594, -89.802, -89.01, -88.218,
    ])
      sledChair(b, x, 285.561, PI, ink);
    for (const x of [-100.794, -97.406, -94.134, -90.945, -87.961])
      b.box(x, 0.371, 284.957, 0.062, 0.734, 0.52, iron);
  }
  for (const room of meetings) {
    if (room.y !== (ev3Floors as any)[n as any]) continue;
    const { z, chairs } = room;
    light(b, -98.089, h, z);
    table(b, w, -97.948, z, 2.539, 0.897);
    for (const c of chairs) sledChair(b, c.x, c.z, c.angle, ink);
    b.box(-95.724, 1.526, z, 0.049, 0.574, 0.409, iron);
    b.box(-95.796, 1.557, z, 0.089, 0.849, 1.49, ink);
    b.box(-95.851, 1.557, z, 0.024, 0.788, 1.427, 0x28343b);
    b.box(-95.851, 1.145, z - 0.582, 0.015, 0.005, 0.044, 0x9d4933);
    b.box(-95.719, 0.867, z, 0.034, 0.536, 0.052, ivory);
    b.box(-95.723, 0.601, z, 0.047, 0.132, 0.169, iron);
    b.box(-97.961, 0.762, z, 0.33, 0.026, 0.113, ink);
  }
}
function adirondack(
  b: Build,
  x: number,
  z: number,
  yaw: number,
  colour: number,
) {
  const a = Math.cos(yaw),
    s = Math.sin(yaw);
  const slat = (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
    pitch = 0,
    fan = 0,
  ) =>
    b.box(
      x + a * u + s * v,
      y,
      z - s * u + a * v,
      w,
      h,
      d,
      colour,
      yaw,
      pitch,
      fan,
    );
  // Rounded stepped fan, two rear stretchers, turned-down seat nose.
  for (const [i, y] of [
    0.682, 0.731, 0.765, 0.778, 0.765, 0.731, 0.682,
  ].entries())
    slat(
      (i - 3) * 0.085,
      y,
      -0.303,
      0.079,
      (y - 0.347) * 2,
      0.043,
      -0.343,
      (3 - i) * 0.031,
    );
  for (const [y, v] of [
    [0.464, -0.243],
    [0.974, -0.411],
  ])
    slat(0, y, v, 0.598, 0.071, 0.042, -0.342);
  for (const d of [-1, 1]) {
    slat(d * 0.281, 0.276, 0.021, 0.054, 0.558, 0.066, -0.093);
    slat(d * 0.278, 0.241, -0.189, 0.053, 0.124, 0.858, -0.479);
    slat(d * 0.325, 0.593, 0.037, 0.129, 0.045, 0.768);
  }
  for (const v of [-0.147, -0.061, 0.025, 0.111, 0.197, 0.283])
    slat(0, 0.413 + 0.159 * v, v, 0.555, 0.037, 0.075, -0.156);
}
function terrace(b: Build, w: CanvasRenderingContext2D, h: number) {
  for (const z of [340.693, 344.339]) light(b, -103.532, h, z);
  for (const [x, z, a] of [
    [-104.615, 340.946, PI],
    [-104.613, 344.073, 0],
    [-104.678, 339.31, 0],
    [-104.551, 345.342, PI],
  ])
    clubChair(b, w, x, z, a);
  for (const [x, z] of [
    [-104.65, 340.122],
    [-104.608, 344.71],
  ]) {
    b.box(x, 0.204, z, 0.448, 0.397, 0.446, 0x9ab943, -0.083);
    b.box(x, 0.401, z, 0.442, 0.046, 0.438, 0xa7c456, -0.083);
    (w.rect as any)(x, z, 0.431, 0.437, false);
  }
  // The outdoor landing is paved on a 610 mm module. A line across
  // each joint keeps its contrast below that of the exposed guard posts.
  for (let i = 1; i < 12; i++)
    b.box(-113.123 + 0.605 * i, 0.003, 339.558, 0.008, 0.005, 13.058, 0x8a8174);
  for (let i = 1; i < 22; i++)
    b.box(-109.565, 0.004, 333.025 + 0.611 * i, 7.076, 0.006, 0.008, 0x8a8174);
  for (const [i, [x, z, a]] of roofChairs.entries()) {
    adirondack(
      b,
      x,
      z,
      a,
      [
        0x7ed699, 0x5ec36e, 0x67c979, 0x61bd72, 0x76c26a, 0x85cb7b, 0x478fb9,
        0x62c376, 0x5eafb8,
      ][i],
    );
    (w.rect as any)(x, z, 0.629, 0.69, false);
  }
  table(b, w, -110.42, 337.192, 1.301, 3.021);
  refectory(b, -109.812, 344.107);
  (w.rect as any)(-109.812, 344.107, 0.772, 0.773, false);
  for (const [x, z, yaw] of [
    [-111.879, 333.718, 0.057],
    [-107.261, 345.459, -0.087],
    [-106.687, 336.51, east],
  ]) {
    b.box(x, 0.37, z, 1.632, 0.727, 0.752, 0x554334, yaw);
    b.box(x, 0.043, z, 1.534, 0.076, 0.631, 0x342f27, yaw);
    b.box(x, 0.752, z, 1.663, 0.065, 0.774, 0x493b30, yaw);
    for (const [i, [u, length, tilt]] of [
      [-0.679, 0.693, 0.371],
      [-0.412, 0.807, -0.133],
      [-0.182, 0.644, 0.167],
      [0.081, 0.915, 0.347],
      [0.355, 0.663, -0.096],
      [0.618, 0.572, 0.252],
    ].entries()) {
      const a = x + Math.cos(yaw) * u,
        s = z - Math.sin(yaw) * u;
      b.pole(
        a,
        0.814,
        s,
        0.359,
        length,
        i % 2 === 0 ? 0x485a21 : 0x7c922d,
        yaw,
        0.071,
        tilt,
      );
      b.pole(
        a - 0.06,
        0.965,
        s + 0.17,
        0.246,
        length * 0.633,
        i % 3 === 1 ? 0xd08421 : 0x627a25,
        yaw,
        0.331,
        -tilt,
      );
    }
    (w.rect as any)(
      x,
      z,
      yaw === east ? 0.792 : 1.705,
      yaw === east ? 1.725 : 0.834,
      false,
    );
  }
}
export function commons(world: Pick<World, "walls" | "group">) {
  const sections = [
    [0, "1402", café, -101.86, 291.116, 26],
    [1, "2402", studio, -88.94, 290.977, 31],
    [2, "3402", lounge, -97.329, 290.471, 25],
    [3, "4409", lounge, -97.329, 290.471, 25],
    [2, "3229", terrace, -107.207, 340.048, 42],
  ];
  for (const [n, name, draw, x, z, range] of sections) {
    const y = (ev3Floors as any)[n as any],
      h = (ceiling as any)[n as any];
    const q = new Build(Infinity);
    (draw as any)(
      q.raised(y),
      world.walls.between(y - 0.282, y + 1.348),
      h - y,
      n,
    );
    const group = q.finish();
    group.name = "EV3 " + name;
    group.userData.center = new Vector3(x as any, y + 1.362, z as any);
    group.userData.range = range;
    if (name !== "3229") {
      group.userData.eyeMin = y - 0.738;
      group.userData.eyeMax = h + 0.413;
    }
    world.group.add(group);
  }
}
