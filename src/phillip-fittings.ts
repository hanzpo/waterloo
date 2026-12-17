import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import type { Campus } from "./types.ts";
import { textures as t } from "./build.ts";
import { eastGrade as grade } from "./east-grade.ts";
import { frame, turn, post } from "./north-fixtures.ts";
import { keepRight } from "./north-gate-fixtures.ts";
import { transitFlag, utilitySpan } from "./columbia-fixtures.ts";
import { phillipAt } from "./phillip-profile.ts";

// The three two-stage crossings have different approach angles and pad
// widths. The gap through the refuge stays open for cycles and pedestrians.
// x, z, angle, west and east clear widths, northern and southern noses.
const crossings = [
  [595.58, -299.17, 0.028, 3.46, 2.63, 5.52, 5.01],
  [598.65, -207.56, 0.036, 2.64, 2.39, 4.73, 5.17],
  [606.05, 21.26, 0.031, 5.62, 3.18, 4.15, 4.19],
];
function refuges(b: Build, p: ReturnType<typeof ringPaving>) {
  const tactile = t.pavers.clone();
  tactile.color.set(0x955440);
  const uv = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  for (const [x, z, a, west, east, north, south] of crossings) {
    const at = frame(x, z, a);
    const opening = z < 0 ? 1.146 : 1.24;
    const r = z < -270 ? 0.853 : 0.92;
    const rect = (
      l: number,
      t: number,
      r: number,
      d: number,
    ): [number[], number[], number[], number[]] => [
      at(l, t),
      at(r, t),
      at(r, d),
      at(l, d),
    ];
    p.slab(rect(-r, -opening, r, opening), t.stone, 0.038);
    for (const side of [-1, 1]) {
      // Each low end has an inset red detectable-warning strip.
      p.slab(
        rect(side * r, -opening + 0.02, side * 0.105, opening - 0.02),
        tactile,
        0.046,
      );
      const run = side < 0 ? north : south;
      const tip = run + opening;
      const rim = [
        [-r, opening],
        [-r, tip - 0.94],
        [-0.84 * r, tip - 0.38],
        [-0.53 * r, tip - 0.104],
        [0, tip],
        [0.53 * r, tip - 0.104],
        [0.84 * r, tip - 0.38],
        [r, tip - 0.94],
        [r, opening],
      ].map(([u, v]) => at(side * u, side * v));
      p.slab(rim, t.stone, 0.159);
      // Return the edge to asphalt. Small 3D faces along the rounded
      // nose give a readable silhouette even under grazing street light.
      for (let i = 0; i < rim.length; i++) {
        const l = rim[i],
          r = rim[(i + 1) % rim.length];
        const point = ([u, v]: [number, number], h: number) => [
          u,
          grade(u, v)! + h,
          v,
        ];
        b.face(
          [point(l, 0.009), point(r, 0.009), point(r, 0.159), point(l, 0.159)],
          t.stone,
          uv,
        );
      }
      const [u, v] = at(0, side * (tip - 0.944));
      const angle = a + (side < 0 ? Math.PI : 0);
      const y = grade(u, v)! + 0.159;
      keepRight(b, u, v, angle, y);
      const front = frame(u, v, angle);
      const [mx, mz] = front(0, 0.039);
      b.box(mx, y + 0.746, mz, 0.305, 0.869, 0.021, 0x7b7c71, angle);
      const [nx, nz] = front(0, 0.057);
      b.panel(
        nx,
        y + 0.746,
        nz,
        0.301,
        0.859,
        angle,
        (g, w, h) => {
          g.fillStyle = "#ebbf32";
          g.fillRect(0, 0, w, h);
          g.fillStyle = "#16191b";
          for (let i = -1; i < 3; i++) {
            const q = h * (i * 0.4 + 0.11);
            g.beginPath();
            g.moveTo(0, q);
            g.lineTo(w, q + 0.267 * h);
            g.lineTo(w, q + 0.467 * h);
            g.lineTo(0, q + 0.2 * h);
            g.fill();
          }
        },
        64,
      );
    }
    const [, trailRight, l, u] = phillipAt(z);
    for (const [curb, dir, width] of [
      [l, -1, west],
      [u, 1, east],
    ]) {
      const d = curb - x;
      p.slab(
        rect(
          d + 0.21 * dir,
          -width / 2 - 0.53,
          d + (dir > 0 ? 1.46 : -Math.max(1.46, l - trailRight + 0.38)),
          width / 2 + 0.53,
        ),
        t.stone,
        0.048,
      );
      p.slab(
        rect(d + 0.251 * dir, -width / 2, d + 0.889 * dir, width / 2),
        tactile,
        0.056,
      );
    }
  }
}

// The power line and its luminaires follow the east sidewalk. The old
// map showed short path lights in their place. Keep the surveyed feet,
// including the wider spacing past the ICON garage and the corner mast.
const supports = [
  [600.26, -388.88],
  [601.49, -343.16],
  [603.49, -289.03],
  [604.71, -250.82],
  [605.82, -212.25],
  [606.89, -173.98],
  [608.15, -137.45],
  [609.52, -100.48],
  [610.97, -66.64],
  [611.97, -31.37],
  [613.11, 5.89],
  [614.34, 43.98],
  [615.55, 80.27],
  [616.83, 116.27],
  [617.73, 147.98],
];
function overhead(b: Build) {
  const wire = utilitySpan(b);
  const timber = t.pebbled.clone();
  timber.color.set(0x795338);
  const metal = 0x828986;
  for (const [i, foot] of supports.entries()) {
    const [x, z] = foot,
      y = grade(x, z);
    turn(
      b,
      timber,
      x,
      y!,
      z,
      [
        [-0.124, 0.184],
        [12.39, 0.103],
      ],
      8,
    );
    post(b, x, z, 0.173, 12.39, y);
    b.box(x, y! + 11.804, z + 0.122, 2.347, 0.138, 0.111, 0x70604c, 0.033);
    for (const d of [-0.96, 0, 0.96]) {
      turn(
        b,
        t.zinc,
        x + d,
        y!,
        z + 0.12 - 0.033 * d,
        [
          [11.86, 0.045],
          [12.076, 0.067],
        ],
        5,
      );
      if (i) wire(supports[i - 1], foot, 12.069, -d, 0.018);
    }
    if (i) {
      wire(supports[i - 1], foot, 8.145, 0, 0.031);
      wire(supports[i - 1], foot, 7.93, 0, 0.016);
    }
    // Luminaire, socket and the short elbow below the crossarm.
    const head = [x - 3.58, y! + 10.33, z + 0.12];
    const joint = [x - 2.48, y! + 10.303, z + 0.081];
    b.tube([x, y! + 9.46, z], joint, 0.068, metal);
    b.tube(joint, head, 0.058, metal);
    b.box(
      head[0] - 0.15,
      head[1] - 0.019,
      head[2],
      0.627,
      0.119,
      0.26,
      metal,
      0.033,
    );
    b.box(
      head[0] - 0.224,
      head[1] - 0.091,
      head[2],
      0.423,
      0.042,
      0.218,
      0xe9eadb,
      0.033,
    );
  }
}

// GTFS stop 3889 has the long covered seat west of the trail.
// 3887 is a flag on the opposite walk, offset south along the block.
function stops(b: Build, p: ReturnType<typeof ringPaving>) {
  const x = 581.66,
    z = -394.35,
    a = Math.PI / 2 + 0.023;
  const at = frame(x, z, a),
    y = grade(x, z);
  const walls = b.walls.between(y! - 0.18, y! + 2.39);
  const postAt = (u: number, v: number) => {
    const [l, r] = at(u, v),
      base = grade(l, r);
    b.box(
      l,
      (base! + y! + 2.16) * 0.5,
      r,
      0.057,
      y! + 2.22 - base!,
      0.069,
      0x9c9e98,
      a,
    );
  };
  const panel = (l1: number, v1: number, l2: number, v2: number) => {
    const l = at(l1, v1),
      r = at(l2, v2);
    const v = ([u, z]: [number, number], h: number) => [u, y! + h, z];
    b.face([v(l, 0.16), v(r, 0.16), v(r, 2.141), v(l, 2.141)], t.insideGlass, [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]);
    b.line(l, r, y! + 0.145, 0.062, 0.082, 0x81857d);
    b.line(l, r, y! + 1.124, 0.034, 0.037, 0xe2bd61);
    walls.add(l, r, 0.035);
  };
  p.slab(
    [at(-2.97, -1.018), at(2.97, -1.018), at(2.97, 0.496), at(-2.97, 0.496)],
    t.path,
    0.032,
  );
  for (const d of [-2.669, -0.889, 0.889, 2.669]) {
    postAt(d, -0.737);
    const [l, r] = at(d, 0);
    b.box(l, y! + 2.138, r, 0.074, 0.112, 1.62, 0x838885, a);
  }
  for (const d of [-2.669, -0.889, 0.889]) panel(d, -0.737, d + 1.78, -0.737);
  for (const d of [-2.669, 2.669]) {
    postAt(d, 0.737);
    panel(d, -0.737, d, 0.737);
  }
  for (const d of [-0.743, 0.743]) {
    const [l, r] = at(0, d);
    b.box(l, y! + 2.134, r, 5.45, 0.175, 0.079, 0x858a88, a);
  }
  b.box(x, y! + 2.223, z, 5.52, 0.113, 1.62, 0xb4b5b0, a);
  for (const d of [-1.419, 0, 1.419]) {
    const [l, r] = at(d, -0.358);
    b.box(l, y! + 0.252, r, 0.068, 0.47, 0.105, 0x757b74, a);
  }
  const [l, r] = at(0, -0.378);
  b.box(l, y! + 0.491, r, 3.414, 0.047, 0.455, 0x868e8a, a);
  walls.add(at(-1.71, -0.378), at(1.71, -0.378), 0.215, false);
  for (const [u, v, h, id] of [
    [582.61, -391.19, Math.PI + 0.102, "3889"],
    [601.953, -372.01, -0.163, "3887"],
  ] as [number, number, number, string][]) {
    const g = grade(u, v);
    turn(
      b,
      t.zinc,
      u,
      g!,
      v,
      [
        [-0.065, 0.041],
        [2.788, 0.029],
      ],
      6,
    );
    post(b, u, v, 0.041, 2.798, g);
    transitFlag(b, u, v, h, id, ["9", "31", "201"]);
  }
}

export function phillipFurniture(b: Build, p: ReturnType<typeof ringPaving>) {
  refuges(b, p);
  overhead(b);
  stops(b, p);
}

// West verge crowns from the spring orthophoto. Heights from the older
// canopy returns are reduced at the drive mouths that were widened.
// Use the three instanced species from the campus forest.
export function phillipTrees(data: Campus) {
  data.trees.push(
    [580.31, -356.19, 2, 0.425, 1.66],
    [581.33, -338.5, 1, 0.52, 1.03],
    [580.64, -329.15, 2, 0.514, 2.05],
    [580.64, -322.08, 2, 0.526, -1.14],
    [578.52, -316.6, 2, 0.492, -2.41],
    [582.95, -257.02, 1, 0.502, 1.54],
    [579.63, -251.6, 2, 0.407, -1.4],
    [583.28, -245, 0, 0.539, 2.19],
    [581.24, -240, 2, 0.432, 0.56],
    [585.4, -229.78, 1, 0.466, 1.02],
    [581.72, -218, 2, 0.534, -0.26],
    [580.87, -211.9, 2, 0.541, 2.46],
    [579.4, -161, 2, 0.61, -1.44],
    [583.68, -151.36, 0, 0.57, 1.18],
    [587.16, -56.83, 1, 0.528, 1.25],
    // Lot B access bank, above the accessible stalls and their ramp.
    [566.32, -30.04, 2, 0.372, 0.42],
    [571.26, -32.38, 2, 0.399, -1.08],
    [573.69, -26.97, 2, 0.337, 1.49],
    [578.57, -29.75, 2, 0.542, -0.85],
    [589.66, -29.24, 0, 0.525, -1.65],
    [569.11, -16.48, 1, 0.582, 0.75],
    [571.69, 1.76, 0, 0.702, 2.02],
    [585.91, 5.36, 2, 0.443, 1.3],
    [582.15, 8.07, 2, 0.412, 2.1],
    [584.79, 12.37, 2, 0.473, -0.61],
    [595.88, 38.48, 1, 0.323, 1.24],
    [596.01, 45.68, 1, 0.34, -0.23],
    [595.86, 74.29, 1, 0.289, 0.43],
  );
}
