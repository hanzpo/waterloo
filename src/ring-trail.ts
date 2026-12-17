import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import type { MeshStandardMaterial } from "three";
import { ringRoad } from "./ring-road.ts";
import { textures as t, PI } from "./build.ts";
import { drape } from "./paving.ts";
import { eastGrade as grade, ringSteps } from "./east-grade.ts";
const concrete = 0x999487,
  charcoal = 0x28292b,
  galvanized = 0x858c8b;
export function trailEntrance(b: Build, data: Campus) {
  const { toe, crest, low, high, north, south, treads } = ringSteps;
  const add = (p: number[][], m: MeshStandardMaterial, h = 0.034) =>
    drape(b, p, h, m);
  const { white, yellow, line } = ringRoad(b);
  const bars = (a: number[], c: number[], width: number[], n: number) => {
    line(
      [a[0] + width[0], a[1] + width[1]],
      [c[0] + width[0], c[1] + width[1]],
      0.12,
    );
    line(a, c, 0.115);
    const lerp = (u: number): [number, number] => [
      a[0] + u * (c[0] - a[0]),
      a[1] + u * (c[1] - a[1]),
    ];
    for (let j = 0; j < n; j++) {
      const p = lerp((j + 0.5) / n);
      line(p, [p[0] + width[0], p[1] + width[1]], 0.512, white, 0.033);
    }
  };
  bars([297.618, -32.483], [306.521, -34.527], [0.631, 2.634], 10);
  bars([295.188, -26.86], [297.307, -17.517], [2.375, -0.534], 11);
  bars([300.217, -16.063], [311.101, -18.607], [0.665, 2.691], 12);
  // The two white corner returns continue right to the side crossing.
  line([298.249, -29.849], [297.138, -29.59], 0.115);
  line([297.151, -29.525], [297.548, -27.451], 0.115);
  line([299.698, -17.991], [300.202, -16.122], 0.115);
  line([300.235, -15.993], [300.866, -13.435], 0.115);
  line([297.871, -33.434], [301.383, -34.265], 0.323);
  line([305.825, -14.172], [311.963, -15.583], 0.317);
  line([294.277, -26.671], [295.167, -22.658], 0.323);
  for (const [x, z, a] of [
    [296.189, -30.643, 1.112],
    [294.819, -28.014, 1.005],
    [297.192, -17.394, -0.351],
    [299.075, -16.016, -0.669],
    [307.837, -32.865, -1.314],
    [312.285, -17.432, -1.298],
  ]) {
    const dx = 0.771 * Math.cos(a),
      dz = 0.771 * Math.sin(a);
    line([x - dx, z + dz], [x + dx, z - dz], 0.581, yellow, 0.063);
  }
  // Walk beside Ring Road. The steps take up only the southern portion,
  // between a recessed planter and the pines.
  add(
    [
      [305.957, -36.925],
      [307.99, -37.562],
      [310.63, -37.821],
      [311.986, -34.976],
      [311.986, -27.616],
      [313.189, -21.136],
      [315.394, -16.707],
      [311.901, -15.76],
      [311.062, -18.813],
      [310.66, -19.828],
      [309.21, -25.134],
      [307.96, -29.86],
      [307.543, -31.49],
      [306.776, -34.225],
      [306.362, -35.946],
    ],
    t.path,
    0.039,
  );
  const rad = (x: number, z: number) => grade(x, z);
  for (const [x, z] of [
    [307.27, -36.625],
    [308.384, -31.754],
    [308.843, -30.177],
    [309.255, -28.553],
    [309.68, -26.871],
    [310.122, -25.078],
    [310.55, -23.32],
    [311.033, -21.417],
    [311.427, -19.723],
  ]) {
    const base = rad(x, z);
    b.pole(x, base! + 0.492, z, 0.164, 0.943, charcoal);
    b.pole(x, base! + 0.116, z, 0.235, 0.161, charcoal);
    b.pole(x, base! + 0.898, z, 0.168, 0.039, galvanized);
    b.pole(x, base! + 0.964, z, 0.188, 0.04, 0x343637);
    b.walls
      .between(base! - 0.42, base! + 0.94)
      .add([x, z], [x, z], 0.087, false);
  }
  const up = (high - low) / treads,
    dx = (crest - toe) / treads;
  const center = (north + south) / 2,
    width = south - north;
  for (let j = 0; j < treads; j++) {
    const x = toe + j * dx,
      h = low + (j + 1) * up + 0.029;
    b.box(
      x + dx / 2,
      h - up * 0.797,
      center,
      dx + 0.002,
      up * 1.594,
      width,
      concrete,
    );
    b.box(x + 0.041, h + 0.003, center, 0.049, 0.009, width - 0.02, 0x8d897b);
    b.box(x + 0.015, h - 0.025, center, 0.029, 0.033, width - 0.018, 0xa7a392);
  }
  const ride = (x: number) =>
    low + (high - low) * Math.max(0, Math.min(1, (x - toe) / (crest - toe)));
  const wall = (a: number[], c: number[], k: number) =>
    b.walls.between(0.04, 3).add(a, c, k, false);
  // Bent tubular rails return horizontally at both landings.
  for (const z of [-32.699, -30.524, -28.349]) {
    const a = [toe - 0.461, low + 0.979, z],
      q = [toe, low + 0.979, z],
      r = [crest, high + 0.979, z],
      c = [crest + 0.513, high + 0.979, z];
    for (const [v, w] of [
      [a, q],
      [q, r],
      [r, c],
    ])
      b.tube(v, w, 0.054, galvanized);
    for (const x of [toe - 0.388, (toe + crest) / 2, crest + 0.409]) {
      const y = ride(x);
      b.pole(x, y + 0.511, z, 0.059, 0.983, galvanized);
      b.pole(x, y + 0.068, z, 0.126, 0.084, galvanized);
    }
    wall([a[0], z], [c[0], z], 0.031);
  }
  // Ribbed retaining cheeks and low enclosure for the planting strip.
  function parapet(
    z: number,
    a: number,
    c: number,
    start: number,
    end: number,
    w: number,
  ) {
    const bottom = 0.29;
    const p = [
      [a, bottom, z],
      [c, bottom, z],
      [c, end, z],
      [a, start, z],
    ];
    for (const sign of [-1, 1]) {
      const side = p.map(([x, y, v]) => [x, y, v + sign * w * 0.5]);
      b.face(
        side,
        t.stone,
        side.map(([x, y]) => [x, y]),
        sign === 1 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2],
      );
    }
    b.box(
      a,
      (bottom + start) / 2,
      z,
      0.033,
      start - bottom,
      w + 0.018,
      concrete,
    );
    b.box(c, (bottom + end) / 2, z, 0.033, end - bottom, w + 0.018, concrete);
    b.box(
      (a + c) / 2,
      (start + end) / 2,
      z,
      Math.hypot(c - a, end - start),
      0.113,
      w + 0.057,
      0xc0bdad,
      0,
      0,
      Math.atan2(end - start, c - a),
    );
    wall([a, z], [c, z], w / 2);
  }
  parapet(north, 311.416, 315.55, 1.147, 2.627, 0.247);
  parapet(-37.266, 308.83, 314.835, 1.164, 2.417, 0.217);
  b.box(311.341, 0.748, -36.07, 0.273, 0.882, 2.361, concrete);
  b.box(311.331, 1.199, -36.07, 0.352, 0.079, 2.367, 0xc4c0ae);
  b.box(313.06, 1.426, -36.119, 3.161, 0.104, 1.971, 0x584639);
  b.box(311.695, 1.344, -36.103, 0.821, 0.26, 2.069, concrete);
  b.box(310.04, 0.719, -36.215, 0.531, 0.792, 0.938, 0xa7a195, 0.126);
  b.box(310.04, 1.114, -36.215, 0.568, 0.053, 0.974, 0xaba69c, 0.126);
  b.box(310.04, 1.151, -36.215, 0.44, 0.029, 0.798, 0x514a3e, 0.126);
  for (const k of [-0.32, -0.21, -0.1, 0.01, 0.12, 0.23, 0.34])
    b.box(
      309.769 + 0.126 * k,
      0.74,
      -36.18 + k,
      0.039,
      0.76,
      0.029,
      0x938c81,
      0.126,
    );
  wall([311.347, -37.12], [311.347, -34.991], 0.145);
  wall([310.04, -36.571], [310.04, -35.865], 0.282);
  wall([314.6, -37.1], [314.6, -35.14], 0.04);
  const x = 312.288,
    z = -26.851,
    y = rad(x, z);
  b.box(x, y! + 1.89, z, 0.143, 1.738, 1.009, charcoal, 0.217);
  for (const s of [-1, 1])
    b.pole(x + 0.1 * s, y! + 0.838, z + 0.45 * s, 0.063, 1.64, charcoal);
  b.panel(
    x - 0.081,
    y! + 1.903,
    z + 0.018,
    0.951,
    1.614,
    -PI / 2 + 0.217,
    (g, w, h) => {
      g.fillStyle = "#202223";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#f4c43d";
      g.fillRect(0, 0, w, 26);
      g.textAlign = "center";
      g.font = "bold 51px Arial";
      g.fillText("ENGINEERING", w / 2, 170);
      g.font = "bold 124px Arial";
      g.fillText("E5  E7", w / 2, 345, w * 0.88);
      g.fillStyle = "#ffffff";
      g.font = "bold 43px Arial";
      g.fillText("Laurel Trail", w / 2, 546);
      g.font = "98px Arial";
      g.fillText("←     →", w * 0.5, 695);
    },
  );
  b.walls.below(y! + 2.76).add([x, z - 0.411], [x, z + 0.411], 0.096);
  for (const [x, z, s, a, k] of [
    [345.98, -155.17, 0.699, 1.71, 2],
    [344.69, -150.27, 0.578, 2.34, 2],
    [342.39, -105.13, 0.414, -1.08, 0],
    [346.961, -93.237, 0.659, -0.5, 1],
    [346.881, -80.273, 0.646, 1.478, 1],
    [340.143, -81.412, 0.477, 2.09, 0],
    [340.408, -101.237, 0.441, 0.96, 2],
    [338.27, -66.541, 0.507, 0.722, 1],
    [310.132, -41.312, 0.67, 2.63, 1],
    [313.767, -23.19, 0.651, 1.638, 2],
    [314.68, -19.998, 0.603, 2.436, 2],
    [316.274, -9.48, 0.69, 2.214, 1],
    [309.892, -52.3, 0.648, 1.859, 1],
    [357.633, -20.85, 0.486, 0.41, 1],
    [358.827, -10.46, 0.404, 1.28, 1],
    [354.984, -3.112, 0.529, -1.39, 1],
  ]) {
    // The last three trees sit on the E5 bank. The planted bank has
    // its own elevations above the east-campus datum.
    data.trees.push([x, z, k, s, a]);
  }
  // A legacy tree was in the middle of the paved drop-off.
  data.trees = data.trees.filter(([x, z]) => x !== 271.63 || z !== -113.86);
  trailFurniture(b);
}

// At the two ends of the stop the glass turns under the roof. Keep the
// platform and the gap between the seat and the kerb open.
function trailFurniture(b: Build) {
  const frame = 0x96a6a0;
  function fixture(
    x: number,
    z: number,
    a: number,
  ): [
    (
      u: number,
      y: number,
      v?: number,
      w?: number,
      t?: number,
      d?: number,
      m?: number,
      material?: MeshStandardMaterial,
      tilt?: number,
    ) => void,
    (
      u: number,
      v: number,
      m?: number,
      n?: number,
      r?: number,
    ) => {
      x: number;
      z: number;
      dx: number;
      dz: number;
      r: number;
      high: boolean;
      lowY: number;
      highY: number;
    },
    (u: number, v: number) => [number, number],
  ] {
    const c = Math.cos(a),
      s = Math.sin(a),
      h = grade(x, z);
    function p(u: number, v: number): [number, number] {
      return [x + u * c + v * s, z - u * s + v * c];
    }
    function box(
      u: number,
      y: number,
      v?: number,
      w?: number,
      t?: number,
      d?: number,
      m?: number,
      material?: MeshStandardMaterial,
      tilt = 0,
    ) {
      const [X, Z] = p(u, v!);
      b.box(X, y + h!, Z, w!, t!, d!, m, a, 0, tilt, material);
    }
    const wall = (u: number, v: number, m?: number, n?: number, r = 0.048) =>
      b.walls.between(h! - 0.22, h! + 2.536).add(p(u, v), p(m!, n!), r);
    return [box, wall, p];
  }
  const [shelter, block, p] = fixture(283.48, -63.523, 0.293);
  const clear = t.atrium.clone();
  clear.opacity = 0.148;
  const glass = (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    d: number,
  ) => shelter(u, y, v, w, h, d, 0xb5e8d1, clear);
  shelter(0.187, 0.012, 0, 2.543, 0.178, 6.879, 0xb7b6aa);
  for (const v of [-3.246, 0, 3.246]) {
    shelter(-0.882, 1.251, v, 0.084, 2.429, 0.091, frame);
    shelter(-0.882, 0.186, v, 0.142, 0.157, 0.172, 0x80938e);
    shelter(-0.008, 2.476, v, 1.918, 0.094, 0.083, frame, undefined, 0.04);
  }
  for (const v of [-3.246, 3.246]) {
    glass(0.023, 1.292, v, 1.82, 2.266, 0.023);
    shelter(0.938, 1.322, v, 0.038, 2.319, 0.041, frame);
    shelter(0.023, 1.172, v, 1.799, 0.041, 0.027, 0xc6d2ce);
    block(-0.88, v, 0.907, v);
  }
  for (const v of [-1.607, 1.607]) glass(-0.878, 1.283, v, 0.021, 2.276, 3.152);
  block(-0.877, -3.226, -0.877, 3.226);
  for (const y of [1.172, 2.402])
    shelter(-0.865, y, 0, 0.068, 0.054, 6.541, frame);
  for (const u of [-0.964, 1.042])
    shelter(u, 2.542 + 0.049 * u, 0, 0.08, 0.103, 6.627, frame);
  shelter(0.031, 2.548, 0, 1.952, 0.028, 6.617, 0xb9e3cf, t.atrium, 0.04);
  for (const v of [-2.14, -1.073, 1.073, 2.14])
    shelter(0.025, 2.494, v, 1.86, 0.046, 0.059, frame, undefined, 0.04);
  for (const v of [-0.554, 0.554])
    shelter(-0.177, 0.299, v, 0.294, 0.414, 0.129, 0x505550);
  for (const u of [-0.346, -0.23, -0.113, 0.004])
    shelter(u, 0.519, 0, 0.1, 0.085, 1.887, frame);
  block(-0.174, -0.817, -0.174, 0.817, 0.217);
  for (const [v, m] of [
    [-4.012, 0x14498a],
    [-4.608, charcoal],
  ]) {
    shelter(0.034, 0.505, v, 0.568, 0.918, 0.589, 0x303335);
    shelter(0.315, 0.47, v, 0.027, 0.606, 0.429, m);
    shelter(0.319, 0.831, v, 0.032, 0.142, 0.391, 0x161918);
    shelter(0.026, 0.989, v, 0.616, 0.068, 0.598, charcoal);
  }
  block(0.04, -4.643, 0.04, -4.025, 0.316);
  shelter(0.869, 1.482, -3.632, 0.053, 2.939, 0.052, frame);
  shelter(0.869, 2.533, -3.632, 0.067, 0.734, 0.361, 0xedeadb);
  shelter(0.9, 2.694, -3.632, 0.025, 0.275, 0.324, 0x184b86);
  // Small concrete return where the back of the shelter recesses into
  // the lawn. The road's continuous paver field starts underneath it.
  drape(
    b,
    [p(-1.301, -5.033), p(0.98, -5.033), p(1.191, 4.012), p(-1.301, 4.012)],
    0.048,
    t.herring,
  );
  // Narrow cabinet immediately east of the trail.
  const [hut, edge] = fixture(319.531, -46.488, 0.107);
  hut(0, 0.018, 0, 2.282, 0.241, 2.515, 0xa8a592);
  hut(0, 1.183, 0, 2.039, 2.131, 2.242, 0x8c9290);
  hut(0, 2.303, 0, 2.261, 0.13, 2.428, 0x9ea49e, undefined, -0.031);
  for (const k of [-1, 1]) {
    hut(k * 0.488, 1.193, 1.124, 0.967, 1.968, 0.036, 0x788280);
    hut(k * 0.079, 1.17, 1.157, 0.046, 0.228, 0.044, charcoal);
    hut(-1.033, 1.172, k * 0.524, 0.059, 1.851, 0.992, 0x73817e);
    for (const y of [0.511, 0.578, 0.644, 0.711, 1.619, 1.688, 1.757, 1.826])
      hut(-1.068, y, k * 0.524, 0.039, 0.029, 0.773, 0x525e5c);
    edge(k * 1.02, -1.133, k * 1.02, 1.133);
    edge(-1.02, k * 1.133, 1.02, k * 1.133);
  }
}
