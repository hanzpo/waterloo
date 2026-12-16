import type { Edge } from "./types.ts";
import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { textures as t } from "./build.ts";
import { northGrade } from "./north-grade.ts";
import { eastGrade } from "./east-grade.ts";
import { offsetLine, ringPaving } from "./ring-paving.ts";
import { trailFurniture } from "./north-laurel-trim.ts";

const X = 266.62;
const grade = (x: number, z: number) =>
  eastGrade(x, z) ?? northGrade(x, z) ?? 0;
// The north and east grids meet exactly on the west edge of the
// track survey. Split the three ribbons crossing that edge before
// draping them. Preserve the centre stripe across both grids.
function bendTools(b: Build, p: ReturnType<typeof ringPaving>) {
  const road = ringPaving(b, grade);
  function slab(
    poly:
      | (number[] | [number, number, number | undefined])[]
      | [number, number, number | undefined][]
      | (number[] | [number, number, number | undefined] | undefined)[]
      | (number[] | undefined)[]
      | number[][],
    m?: MeshStandardMaterial,
    h?: number,
  ) {
    if (!poly.some(([x]: any) => x < X) || !poly.some(([x]: any) => x > X))
      return p.slab(poly, m, h);
    const west: number[][] = [],
      east: number[][] = [];
    let [u, v] = poly.at(-1)!;
    for (const [x, z] of poly as any[]) {
      if ((u - X) * (x - X) < 0) {
        const seam = [X, v + ((z - v) * (X - u)) / (x - u)];
        west.push(seam);
        east.push(seam);
      }
      if (x <= X) west.push([x, z]);
      if (x >= X) east.push([x, z]);
      u = x;
      v = z;
    }
    p.slab(west, m, h);
    p.slab(east, m, h);
  }
  function band(
    l: number[][] | (number[] | [number, number, number | undefined])[],
    r: (number[] | [number, number, number | undefined])[] | number[][],
    m?: MeshStandardMaterial,
    h?: number,
  ) {
    for (let i = 1; i < l.length; i++)
      slab([l[i - 1], l[i], r[i], r[i - 1]], m, h);
  }
  function stripe(
    path: (number[] | [number, number, number | undefined])[] | number[][],
    width = 0.097,
    m = p.yellow,
    h = 0.022,
  ) {
    band(offsetLine(path, -width / 2), offsetLine(path, width / 2), m, h);
  }
  return { ...road, slab, band, stripe };
}
const du = 0.77975,
  dz = 0.6261;
const cross = (
  u: number,
  v: number,
  h?: number,
): [number, number, number | undefined] => [
  249.696 + du * u - dz * v,
  -358.09 + dz * u + du * v,
  h,
];
const a = cross(-2.108, -4.465, 0.044),
  c = cross(2.108, -4.465, 0.044);
const e = cross(-2.108, 4.445, 0.044),
  g = cross(2.108, 4.445, 0.044);
const w = cross(-2.108, 0),
  r = cross(2.108, 0);
const outer = [
  c,
  [257.916, -356.687],
  [263.228, -350.458],
  [268.205, -343.333],
  [271.944, -336.68],
  [275.351, -329.051],
  [278.168, -320.624],
  [279.779, -313.152],
  [280.928, -305.826],
  [281.373, -298.79],
  [281.443, -291.129],
  [281.406, -284.176],
  [281.225, -274.32],
  [280.751, -260.216],
  [280.329, -248.856],
];
const centre = [
  r,
  [251.893, -356.167],
  [257.762, -350.542],
  [262.753, -344.446],
  [267.802, -336.717],
  [271.688, -328.434],
  [274.584, -319.831],
  [275.842, -313.502],
  [276.815, -305.717],
  [277.108, -298.767],
  [277.054, -291.143],
  [277.009, -284.241],
  [276.971, -274.259],
  [276.867, -260.078],
  [276.83, -248.822],
];
const inner = [
  g,
  [251.021, -351.093],
  [255.81, -345.842],
  [260.486, -339.529],
  [264.227, -333.274],
  [267.163, -326.742],
  [269.679, -318.727],
  [270.759, -313.711],
];
const ramp = [
  [246.24, -349.693],
  [248.186, -348.161],
  [253.593, -342.494],
  [258.966, -335.667],
  [263.117, -328.501],
  [265.256, -322.486],
  [266.859, -316.496],
  [267.205, -311.706],
  [267.178, -309.356],
];
const lawn = [
  [244.676, -347.932],
  [246.957, -346.032],
  [251.614, -340.679],
  [256.936, -334.186],
  [260.513, -327.144],
  [262.775, -321.738],
  [264.023, -316.144],
  [264.426, -311.697],
  [264.407, -309.297],
];

function approach(
  p: ReturnType<typeof bendTools>,
  n: number[],
  m: number[],
  s: number[],
) {
  const { band, curb, slab, stripe } = p;
  const left = [
    n,
    [223.456, -375.326],
    [231.416, -372.257],
    [238.658, -368.69],
    [244.562, -365.643],
    cross(-3.164, -4.491, 0.094),
    a,
  ];
  const line = [
    m,
    [222.981, -370.873],
    [229.904, -368.384],
    [236.415, -365.147],
    [242.534, -361.912],
    [246.112, -360.713],
    w,
  ];
  const right = [
    s,
    [221.017, -366.691],
    [228.021, -364.071],
    [234.266, -361.023],
    [240.264, -357.552],
    cross(-3.624, 4.476, 0.083),
    e,
  ];
  band(left, line);
  band(line, right);
  curb(left, 1);
  curb([a, ...outer], 1, 0.723);
  stripe(line.slice(0, -1));
  // White border bars and the short ladder on the north half. No
  // continuous yellow stripe through the pedestrian-priority table.
  slab([a, c, g, e]);
  for (const k of [-1, 1]) {
    const q = 2.021 * k;
    p.line(cross(q, -4.331), cross(q, 4.295), 0.164);
  }
  for (const k of [-3.077, -1.458])
    p.line(cross(-1.915, k), cross(1.915, k), 0.177);
  for (const sign of [-1, 1]) {
    for (const d of [0.779, 2.396, 3.78]) {
      const x = -7.646 * sign;
      slab(
        [
          cross(x - 0.397 * sign, (d - 0.24) * sign),
          cross(x - 0.397 * sign, (d + 0.24) * sign),
          cross(x + 0.38 * sign, d * sign),
        ],
        p.white,
        0.027,
      );
    }
    slab(
      [
        cross(-1.91, 4.719 * sign),
        cross(1.91, 4.719 * sign),
        cross(1.91, 5.164 * sign),
        cross(-1.91, 5.164 * sign),
      ],
      p.yellow,
      0.06,
    );
  }
  // Two concrete splays connect asphalt trail, crosswalk, inner
  // promenade and the path descending past Lot L.
  const edge = [
    [213.89, -366.735],
    [221.298, -365.015],
    [227.44, -362.839],
    [232.443, -360.722],
    [237.175, -358.173],
  ];
  const back = [
    [213.408, -363.941],
    [220.337, -362.408],
    [226.366, -360.443],
    [231.36, -358.263],
    [235.899, -355.995],
  ];
  band(edge, back, t.court, 0.031);
  slab(
    [
      edge.at(-1),
      [239.928, -356.006],
      [241.025, -355.714],
      [242.339, -355.968],
      e,
      g,
      [248.282, -352.152],
      [247.936, -350.923],
      ramp[0],
      lawn[0],
      [241.953, -350.873],
      back.at(-1),
    ],
    t.path,
    0.038,
  );
  band(
    [
      [207.543, -323.614],
      [219.65, -324.141],
      [222.451, -325.294],
      [234.881, -341.146],
      [241.953, -350.873],
    ],
    [
      [206.935, -321.213],
      [220.41, -321.422],
      [224.847, -323.882],
      [237.395, -339.032],
      lawn[0],
    ],
    t.road,
    0.019,
  );
  band(ramp, lawn, t.court, 0.033);
  curb([...right, g, [248.605, -353.397], ...inner.slice(1)], -1);
  return line;
}
function trail(p: ReturnType<typeof bendTools>) {
  const { slab, band, stripe } = p;
  const lo = [
    [290.114958, -428.366596],
    [289.452, -420.282],
    [289.121, -412.525],
    [288.839, -407.825],
    [289.018, -399.613],
    [289.88, -389.06],
    [291.017, -375.436],
    [291.514, -365.227],
    [291.331, -355.703],
    [289.964, -342.675],
    [288.064, -319.331],
    [286.894, -290.15],
    [286.342, -260.738],
    [286.731, -234.78],
  ];
  const hi = [
    [292.842525, -426.173339],
    [292.986, -420.32],
    [292.664, -412.486],
    [292.338, -407.796],
    [292.542, -399.591],
    [293.409, -389.069],
    [294.494, -375.451],
    [294.992, -365.23],
    [294.831, -355.657],
    [293.441, -342.569],
    [291.626, -319.344],
    [290.388, -290.132],
    [289.822, -260.837],
    [290.29, -234.78],
  ];
  band(lo, hi, t.road, 0.021);
  stripe(
    lo.map(([x, z], i) => [
      (x + hi[i][0]) / 2,
      (z + hi[i][1]) / 2 - (i === lo.length - 1 ? 0.007 : 0),
    ]),
    0.082,
    p.yellow,
    0.034,
  );
  // The fork at the existing trail is several metres south of the
  // paving seam near Columbia. Preserve the small triangular wedge.
  const l = [
    a,
    [260.024, -374.264],
    [274.608, -393.097],
    [284.031, -405.086],
    lo[2],
  ];
  const h = [
    c,
    [263.114, -371.919],
    [277.723, -390.798],
    [287.142, -401.763],
    lo[4],
  ];
  band(l.slice(0, 4), h.slice(0, 4), t.road, 0.021);
  slab([l[3], lo[2], lo[3], lo[4], h[3]], t.road, 0.021);
}
function commissary(p: ReturnType<typeof bendTools>) {
  const { slab, curb, band } = p;
  // Carriageway through both service doors. The solid island between
  // the loading bays is grass, with a separate inset apron to the east.
  const nw = [
    inner.at(-1),
    [270.827, -312.456],
    [270.54, -311.658],
    [270.097, -311.046, 0.048],
    [269.174, -310.065, 0.047],
    ramp.at(-1),
    lawn.at(-1),
    [243.805, -309.259],
    [209.944, -309.069],
    [207.421, -308.556],
    [204.873, -307.517],
    [202.125, -305.808],
    [200.217, -303.469],
    [198.981, -300.316],
    [198.151198, -293.645419],
  ];
  const sw = [
    [203.151187, -293.634579],
    [203.831, -297.32],
    [205.474, -299.798],
    [207.791, -301.056],
    [210.98, -301.783],
    [217.808, -301.894],
    [219.346, -301.579],
    [220.678, -300.649],
    [221.692, -299.157],
    [222.258, -297.255],
  ];
  const se = [
    [227.285, -297.195],
    [227.711, -299.211],
    [228.679, -300.747],
    [230.357, -301.626],
    [233.011, -301.963],
    [264.566, -301.971, 0.044],
    [267.327, -302.026, 0.045],
    [268.774, -301.821, 0.046],
    [270.493, -301.071, 0.085],
    [271.675, -299.889],
    [272.598, -298.153],
    [272.842, -296.778],
  ];
  const east = [
    [272.842, -296.778],
    [272.739, -285.003],
    [272.641, -274.108],
    [272.43, -256.278],
    [272.117, -254.451],
    [271.457, -253.292],
    [270.348, -252.361, 0.069],
    [268.751, -251.617, 0.042],
    [266.608, -251.436, 0.04],
    [261.769, -251.371],
  ];
  slab([...nw.slice(8), ...sw, ...se.slice(0, 5)]);
  slab([...nw.slice(5, 9), ...se.slice(4, 7)]);
  slab([
    ...nw.slice(0, 6),
    ...se.slice(6),
    [277.108, -298.767],
    [275.842, -313.502],
  ]);
  // Split at the two centreline stations, keeping the lane beside
  // the island open for through traffic.
  slab([
    ...east,
    [261.766, -248.671],
    [273.331, -248.788],
    centre.at(-1),
    ...centre.slice(9, 14).reverse(),
  ]);
  slab([
    sw.at(-1),
    se[0],
    [227.157, -290.456],
    [232.563, -290.452],
    [232.531, -283.211],
    [219.59, -283.24],
    [219.681, -296.042],
    [222.247, -296.024],
  ]);
  slab([
    [239.93, -301.963],
    [264.566, -301.971],
    [264.556, -296.329],
    [239.963, -296.509],
  ]);
  for (let i = 0; i < 10; i++) {
    const x = 240.068 + i * 2.696;
    p.line([x, -301.825], [x - 0.024, -296.667], 0.071);
  }
  for (const z of [-290.302, -288.002, -285.677, -283.462])
    p.line([227.338, z], [232.373, z], 0.071);
  p.decal(263.033, -300.983, 0, 1.24, 1.24, 2);
  // Southern service drive meets the outside of the cooling plant
  // circle. Use actual ribbon corners at the western joint.
  const arc = [
    [218.303205, -251.014608],
    [219.326509, -249.728278],
    [220.216751, -248.346517],
    [220.965097, -246.883038],
    [221.673693, -245.308381],
  ];
  slab([
    ...arc,
    [260.361, -246.131],
    [261.766, -248.671],
    east.at(-1),
    [235.318, -251.204],
  ]);
  slab([arc[0], [218.482, -258.549], [235.353, -258.425], [235.318, -251.204]]);
  const toe = [
    [260.361, -246.131],
    [264.121, -246.222],
    [266.342, -246.283, 0.049],
    [269.091, -246.405, 0.048],
    [270.774, -246.937],
    [273.331, -248.788],
  ];
  slab([...toe, [261.766, -248.671]]);
  curb(toe, -1);
  for (const x of [218.708, 221.538, 224.355, 227.255, 235.124])
    p.line([x, -258.228], [x, -251.624], 0.073);
  for (let i = 0; i < 6; i++)
    p.line(
      [227.378 + i * 1.313, -252.069],
      [229.065 + i * 1.131, -258.151],
      0.083,
    );
  curb(nw, 1);
  curb(sw, -1);
  curb(
    [
      ...se.slice(0, 5),
      [239.903, -301.963],
      [239.931, -296.379],
      [264.556, -296.329],
      [264.566, -301.971, 0.044],
      ...se.slice(6),
    ],
    -1,
  );
  curb(east.slice(0, 10), -1);
  const path = (points: number[][]) => slab(points, t.path, 0.033);
  band(
    [
      [264.566, -301.971],
      [264.683, -289.962],
      [264.711, -287.468],
      [264.953, -275.64],
      [265.011, -273.105],
      [266.608, -251.436],
    ],
    [
      [267.327, -302.026],
      [267.436, -289.971],
      [267.487, -287.442],
      [267.813, -275.582],
      [267.838, -273.117],
      [268.751, -251.617],
    ],
    t.court,
    0.033,
  );
  path([
    [261.798, -289.945],
    [264.683, -289.962],
    [264.711, -287.468],
    [261.784, -287.409],
  ]);
  path([
    [261.781, -275.542],
    [264.953, -275.64],
    [265.011, -273.105],
    [261.733, -273.083],
  ]);
  function brick(
    pts: [number[], number[], number[], number[], number[], number[]],
  ) {
    slab(pts, t.court, 0.036);
  }
  brick([
    toe[2],
    toe[3],
    [269.372, -243.094],
    [269.357, -216.921],
    [266.953, -216.921],
    [266.582, -243.407],
  ]);
}
export function laurelBend(
  b: Build,
  trim: ReturnType<typeof ringPaving>,
  n: number[],
  m: number[],
  s: number[],
) {
  const p = bendTools(b, trim);
  approach(p, n, m, s);
  trail(p);
  p.band(outer, centre);
  p.band(inner, [centre[0], ...centre.slice(1, 8)]);
  p.stripe([...centre.slice(3, -1), [276.83, -248.828]]);
  commissary(p);
  trailFurniture(b, p, outer, grade, cross);
}
