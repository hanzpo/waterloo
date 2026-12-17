import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { groundShade } from "./ground-shade.ts";
import { m4Site } from "./m4-site.ts";
import { serviceLane } from "./davis-lane.ts";
import { drape } from "./paving.ts";
import { chemistryGrade } from "./chemistry-grade.ts";
import { textures as t } from "./build.ts";
// The Davis service lane, two bicycle courts and the approach to the math quad.
export function davisCourt(b: Build, data: Campus) {
  const concrete = 0xb7b5a9,
    lane = 0xd4ad5a,
    aluminium = 0x9a9b92;
  const path = (
    l: number,
    r: number,
    n: number,
    s: number,
    h = 0.031,
    m = t.court,
  ) =>
    drape(
      b,
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      h,
      m,
    );
  m4Site(b);
  // Leave the public walk along DC 1351. The old diagonal through the
  // middle of the quad now terminates at the service gate.
  drape(
    b,
    [
      [169.19, -136.08708],
      [171.88, -136.06],
      [172.39, -136.38],
      [172.26, -119.92],
      [195.06, -117.99],
      [195.08, -101.95],
      [183.03, -101.96],
      [175.695, -101.465],
      [175.695, -99.184],
      [169.12, -99.184],
      [169.12, -104.83],
      [167.19, -105.97],
      [166.22, -110.19],
      [168.43, -114.12],
      [169.19, -119.5],
    ],
    0.033,
    t.court,
  );

  for (const [x, z] of [
    [164.34, -77.513],
    [176.14, -90.519],
    [163.59, -97.09],
    [181.12, -95.61],
    [165.09, -104.18],
    [157.17, -103.88],
    [153.482, -106.118],
    [150.072, -102.84],
    [139.38, -102.61],
    [132.87, -102.99],
    [245.82, -163.89],
  ]) {
    data.trees.push(
      x === 164.34
        ? [164.613, -78.451, 2, 0.613, 0.317]
        : x === 176.14
          ? [x, z, 2, 0.732, 0.865]
          : [x, z],
    );
    groundShade(b, x, z, 5.3, 5.35, 0.041);
  }
  for (const [x, z] of [
    [167.41, -110.67],
    [168.14, -109.76],
    [169.58, -107.42],
    [170.117, -106.46],
  ]) {
    const planter = b.raised(chemistryGrade(x, z) ?? 0);
    planter.pole(x, 0.326, z, 0.855, 0.615, concrete);
    planter.pole(x, 0.637, z, 0.993, 0.107, 0xafa897);
    planter.pole(x, 0.718, z, 0.92, 0.177, 0x526337);
    for (const [u, v, h, c] of [
      [0.349, 0.241, 0.29, 0xc31c42],
      [-0.346, 0.246, 0.197, 0xf7ead9],
      [-0.172, -0.334, 0.323, 0xb73727],
      [0.227, -0.444, 0.16, 0xff8e98],
      [0.091, 0.005, 0.293, 0xd63241],
      [-0.427, -0.141, 0.135, 0xb22b5d],
      [-0.064, 0.437, 0.189, 0xf1e6ca],
    ]) {
      planter.pole(x + u, 0.75, z + v, 0.32, h + 0.07, 0x475f34);
      planter.pole(x + u, 0.801 + h * 0.5, z + v, 0.209, 0.114, c);
    }
    b.walls.below(1.1).add([x, z], [x, z], 0.49, false);
    groundShade(b, x, z, 1.76, 1.913);
  }
  serviceLane(b);
  // Tutte Way parking bays end on either side of an accessible landing.
  drape(
    b,
    [
      [162.64, -183.061],
      [230.614, -182.919],
      [230.614, -176.642],
      [162.64, -176.661],
    ],
    0.014,
    t.road,
  );
  drape(
    b,
    [
      [188.29, -176.651],
      [230.614, -176.642],
      [230.614, -171.23],
      [196.79, -171.23],
      [196.79, -175.31],
      [188.29, -176.4],
    ],
    0.017,
    t.road,
  );
  b.floor(
    [
      [230.62, -176.696],
      [239.241, -176.642],
      [238, -174.56],
      [236.514, -157.39],
      [231.219, -157.45],
      [230.62, -170.93],
    ],
    0.034,
    t.court,
  );
  path(195.23, 238.65, -159.03, -156.504, 0.037);
  for (const x of [
    206.38, 209.84, 213.3, 216.76, 220.22, 223.68, 227.14, 230.57,
  ]) {
    b.line([x, -176.518], [x, -171.27], 0.026, 0.072, 0.009, lane);
    if (x < 222) continue;
    b.pole(x - 0.6, 1.231, -170.88, 0.049, 2.475, aluminium);
    b.box(x - 0.6, 2.112, -170.891, 0.382, 0.599, 0.034, 0xffffff);
    b.sign(x - 0.6, 2.114, -170.917, 0.289, 0.302, Math.PI, "♿", "#2056a6");
    b.box(x - 1.62, 0.029, -173.71, 1.12, 0.013, 1.173, 0x496fa8);
  }
  for (const [x, z, turn] of [
    [227.226, -170.196, 0],
    [213.923, -170.026, 0],
    [241.057, -168.717, 0.54],
  ]) {
    b.pole(x, 3.506, z, 0.137, 7.02, aluminium);
    b.pole(x, 0.456, z, 0.329, 0.912, concrete);
    const p = (d: number): [number, number] => [
      x + Math.sin(turn) * d,
      z - Math.cos(turn) * d,
    ];
    let prev = [x, 6.99, z];
    for (let i = 1; i < 6; i++) {
      const k = (i * Math.PI) / 11,
        [u, v] = p(1.478 * (1 - Math.cos(k))),
        next = [u, 6.99 + 1.5 * Math.sin(k), v];
      b.tube(prev, next, 0.12, aluminium);
      prev = next;
    }
    const [u, v] = p(1.585);
    b.box(u, 8.5, v, 0.309, 0.214, 0.953, 0x666e70, -turn);
    b.box(u, 8.374, v, 0.231, 0.047, 0.754, 0xf4edd3, -turn);
    b.walls.below(8.61).add([x, z], [x, z], 0.164);
  }
  for (const [l, z, r, v] of [
    [175.31, -118.4, 189.62, -115.404],
    [181.546, -103.232, 187.413, -103.267],
    [243.184, -112.998, 253.572, -112.993],
    [245.27, -115.527, 260.77, -118.457],
    [244.13, -102.731, 253.195, -102.727],
    [236.04, -158.198, 238.47, -158.493],
  ]) {
    b.walls.below(1.16).add([l, z], [r, v], 0.702, false);
    for (let x = l; x <= r; x += 1.372) {
      const a = z + ((v - z) * (x - l)) / (r - l);
      const stand = b.raised(chemistryGrade(x, a) ?? 0);
      stand.contact(x, a, 2.189, 2.616, 0.043);
      if (l !== 243.184) {
        for (const c of [a - 0.363, a + 0.363])
          stand.pole(x, 0.449, c, 0.047, 0.839, aluminium);
        stand.box(x, 0.848, a, 0.053, 0.054, 0.79, aluminium);
      }
    }
  }
}
