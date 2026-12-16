// Phillip between the Columbia and University curb surveys. Stationing runs
// south. The residential forecourts end on phillipX, well behind the gutter
// at ICON and much closer to it at Campus Court.
import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import { textures as t } from "./build.ts";
import { laneArrow } from "./north-gateway.ts";
import { phillipX } from "./phillip-grade.ts";
import { phillipProfile, phillipAt, phillipApron } from "./phillip-profile.ts";
import { phillipFurniture } from "./phillip-fittings.ts";

const north = -397.53,
  south = 147.624;
const stations = phillipProfile.map((row) => row[0]);
const w = (z: number): [number, number] => [phillipAt(z)[2], z];
const e = (z: number): [number, number] => [phillipAt(z)[3], z];
const edge = (z: number): [number, number] => [phillipX(z), z];
function section(a: number, b: number) {
  return [a, ...stations.filter((z) => z > a && z < b), b];
}

// Dropped portions have a short bevel before the concrete returns to its
// full height. Keep the crossfall on these lengths, including bends.
function rolled(
  p: ReturnType<typeof ringPaving>,
  side: number,
  a: number,
  b: number,
  drops: number[][] = [],
) {
  const knots = new Set(section(a, b));
  for (const [l, r] of drops)
    for (const z of [l - 0.73, l, r, r + 0.73])
      if (z > a && z < b) knots.add(z);
  const pts = [...knots]
    .sort((u, v) => u - v)
    .map((z) => {
      let h = 0.113;
      for (const [l, r] of drops)
        h = Math.min(h, 0.043 + (0.07 * Math.max(l - z, 0, z - r)) / 0.73);
      return [...(side < 0 ? w(z) : e(z)), h];
    });
  p.curb(pts, side);
}

// The service entrances stop behind the concrete pedestrian route.
// The residential garage mouths cross it on sloped, flared aprons.
const drives = [
  [-326.21, -318.411, 1.38, 1.72], // ICON
  [-244.81, -238.57, 1.86, 1.55], // Kershaw north court
  [-147.43, -142.12, 1.12, 1.19],
  [-131.692, -123.789, 1.15, 1.37],
  [-61.168, -53.358, 1.29, 1.46],
  [-44.86, -37.93, 1.58, 1.22], // Blair ramp
  [66.54, 73.17, 1.49, 1.55], // Elora
  [85.14, 93.1, 1.17, 1.34], // Campus Court
];
function residential(p: ReturnType<typeof ringPaving>) {
  const concrete = (a: number, b: number) => {
    const points = section(a, b);
    p.band(points.map(e), points.map(edge), t.path, 0.018);
  };
  const gaps: number[][] = [];
  let prev = north;
  for (const [a, b, l, r] of drives) {
    // The east lip bends around the drain at Fenwick. Splitting at the
    // actual stations avoids seams at the edges of the curb cuts.
    const n = a - l,
      s = b + r;
    concrete(prev, n);
    p.slab([e(n), edge(n), edge(a)], t.path, 0.018);
    p.slab([...section(n, s).map(e), edge(b), edge(a)], t.stone, 0.018);
    p.slab([e(s), edge(b), edge(s)], t.path, 0.018);
    gaps.push([n, s]);
    prev = s;
  }
  concrete(prev, south);
  p.slab(
    [edge(-44.86), [621.78, -44.03], [621.78, -38.94], edge(-37.93)],
    t.road,
    0.019,
  );
  // A distinct scoring strip runs past the ICON beds.
  for (const [a, b] of [
    [-386.6, -328.15],
    [-316.43, -301.29],
    [-297.31, -257.141],
  ]) {
    const z = section(a, b);
    p.band(
      z.map((v) => [phillipX(v) - 2.21, v]),
      z.map((v) => [phillipX(v) - 1.88, v]),
      t.pavers,
      0.024,
    );
  }
  rolled(p, 1, north, south, [
    ...gaps,
    [-300.82, -297.88],
    [-209.94, -206.93],
    [18.94, 22.14],
  ]);
}

function westTrail(p: ReturnType<typeof ringPaving>) {
  // The two central landing pads, bus crossing and southern bus stop
  // approach are part of the terminal. Meet their precise end sections.
  for (const [a, b] of [
    [north, -208.54],
    [-139.48, south],
  ]) {
    const z = section(a, b);
    p.band(
      z.map((v) => [phillipAt(v)[0], v]),
      z.map((v) => [phillipAt(v)[1], v]),
      t.road,
      0.021,
    );
  }
  // Worn shortcut at the north car park. Follow the bend around the trees.
  p.slab(
    [
      [575.56, -341.18],
      [578.32, -344.28],
      [581.94, -346.3],
      [phillipAt(-349.38)[0], -349.38],
      [phillipAt(-347.97)[0], -347.97],
      [582.52, -345.63],
      [578.91, -343.64],
      [575.94, -340.61],
    ],
    t.path,
    0.02,
  );
  // Shelter landing and pedestrian throat from the Columbia intersection.
  p.slab(
    [
      [581.02, north],
      [582.71, north],
      [582.97, -388.97],
      [581.37, -388.91],
    ],
    t.path,
    0.022,
  );
  // The corners of the west driveways get their own curb returns.
  rolled(p, -1, north, -277.482, [[-301.13, -297.62]]);
  rolled(p, -1, -260.236, -198.742, [[-210.02, -206.69]]);
  rolled(p, -1, -171.196, -139.48);
  rolled(p, -1, -117.02, -53.2);
  rolled(p, -1, -31.36, 54.08, [[19.21, 22.97]]);
  rolled(p, -1, 67.97, 105.4);
  rolled(p, -1, 118.67, 125.28);
  rolled(p, -1, 137.27, south, [[141.13, south]]);
  // Narrow two-way stripe and discrete pairs of white elephant's feet.
  for (const [a, b] of [
    [-389.83, -302.86],
    [-295.37, -277.63],
    [-260.11, -211.66],
    [-116.76, -55.72],
    [-27.68, 16.61],
    [31.18, 53.38],
    [68.21, 106.29],
    [119.81, 125.51],
    [137.81, 145.01],
  ])
    p.stripe(
      section(a, b).map((z) => {
        const [l, r] = phillipAt(z);
        return [(l + r) * 0.5, z];
      }),
      0.081,
      p.yellow,
      0.032,
    );
  for (const [a, b] of [
    [-275.86, -261.44],
    [-142.21, -114.92],
    [-55.11, -27.76],
    [54.96, 68.31],
    [107.05, 119.45],
    [126.27, 136.79],
  ]) {
    const steps = Math.round((b - a) / 0.89);
    for (let i = 0; i < steps; i++) {
      const z = a + ((b - a) * i) / steps;
      const [l, r] = phillipAt(z);
      for (const x of [l + 0.128, r - 0.128])
        p.line([x, z], [x + 0.012, z + 0.365], 0.247, p.white, 0.033);
    }
  }
  for (const [z, angle] of [
    [-350.69, 0],
    [-283.92, Math.PI],
    [-217.25, 0],
    [-64.43, 0],
    [-21.1, Math.PI],
    [46.72, 0],
    [141.07, Math.PI],
  ]) {
    const [l, r] = phillipAt(z);
    p.decal((l + r) / 2, z, angle + 0.032, 1.15, 2.94, 3, 0.039);
  }
}

function westDrives(p: ReturnType<typeof ringPaving>) {
  // Under Engineering 6's bridge, between the ECH loading doors and
  // the west stair. Join the existing apron on its actual edge, including
  // the recess on the north side of the vestibule.
  const bridgeN = [
    [451.009, -41.93],
    [459.93, -42.27],
    [461.1, -43.39],
    [474.33, -43.71],
    [490.21, -44.11],
    [503.64, -44.53],
    [519.71, -44.87],
  ];
  const bridgeS = [
    [451.019, -33.24],
    [459.03, -33.37],
    [464.92, -33.44],
    [469.1, -33.73],
    [486.67, -34.21],
    [498.83, -35.18],
    [507.22, -36.29],
    [519.96, -36.66],
  ];
  p.slab([...bridgeN, ...bridgeS.toReversed()], t.road, 0.014);
  p.curb(bridgeN, 1);
  p.curb(bridgeS, -1);
  p.slab(
    [
      [459.03, -33.37],
      [462.11, -33.41],
      [462.29, -31.65],
      [459.14, -31.62],
    ],
    t.path,
    0.031,
  );
  p.slab(
    [
      [467.4, -32.17],
      [467.36, -33.22],
      [469.14, -33.34],
      [470.08, -32.16],
    ],
    t.path,
    0.033,
  );
  p.line([462.83, -41.57], [473.43, -41.83], 0.112);
  for (const v of [463.07, 464.73, 466.49, 468.18, 469.9, 471.61, 473.31]) {
    const z = -41.57 - (v - 462.83) * 0.024;
    p.line([v, z - 0.05], [v - 0.91, z - 1.31], 0.103);
  }
  p.line([503.47, -42.32], [521.8, -42.81], 0.109);
  for (const v of [507.72, 510.57, 513.14, 515.98, 518.63, 521.16]) {
    const z = -42.32 - (v - 503.47) * 0.0267;
    p.line([v, z - 0.07], [v - 1.71, z - 1.65], 0.105);
  }
  // ECH loading street widens into two exit lanes before the trail.
  const hallN = [
    [578.829, -130.6],
    [581.16, -131.91],
    [584.11, -132.56],
    [587.23, -134.28],
    [589.62, -136.39],
    [592.74, -138.78],
    w(-139.48),
  ];
  const hallS = [
    [579.057, -125.583],
    [580.85, -121.54],
    [584.32, -121.55],
    [587.27, -120.81],
    [589.84, -119.02],
    [591.93, -117.52],
    w(-117.02),
  ];
  const lotN = [
    [519.71, -44.87],
    [540.4, -45.69],
    [558.11, -46.35],
    [570.74, -45.41],
    [584.43, -45.82],
    [587.17, -46.26],
    [589.55, -47.7],
    [591.73, -49.68],
    [595.11, -52.17],
    w(-53.2),
  ];
  const lotS = [
    [519.96, -36.66],
    [535.634, -36.87],
    [557.01, -34.03],
    [568.03, -34.26],
    [580.57, -34.59],
    [585.28, -34.52],
    [588.18, -34.13],
    [593.83, -31.9],
    w(-31.36),
  ];
  const mollyN = [
    [590.25, 55.8],
    [594.82, 55.61],
    [596.39, 55.21],
    [597.22, 54.24],
    w(54.08),
  ];
  const mollyS = [
    [590.25, 65.02],
    [594.43, 64.99],
    [596.53, 65.47],
    [597.73, 67.21],
    w(67.97),
  ];
  const shawermaN = [
    [590.25, 108.91],
    [596.75, 108.91],
    [598.01, 108.47],
    [599.09, 106.85],
    w(105.4),
  ];
  const shawermaS = [
    [590.25, 117.18],
    [597.17, 117.18],
    [598.33, 117.61],
    [599.15, 118.52],
    w(118.67),
  ];
  const cornerN = [
    [595.34, 126.625],
    [598.59, 126.53],
    [599.82, 125.78],
    w(125.28),
  ];
  const cornerS = [
    [595.34, 135.311],
    [598.89, 135.19],
    [600.18, 136.48],
    w(137.27),
  ];
  for (const [l, r] of [
    [hallN, hallS],
    [lotN, lotS],
    [mollyN, mollyS],
    [shawermaN, shawermaS],
    [cornerN, cornerS],
  ]) {
    phillipApron(p, l, r);
    // Keep the trail flush through each throat. Lower the last few
    // inches of curb where a return reaches the walking surface.
    for (const [ramp, side] of [
      [l, 1],
      [r, -1],
    ]) {
      const curb = (ramp as number[][])
        .slice(ramp === lotS ? 1 : 0, -1)
        .filter(([x, z]: number[]) => x < phillipAt(z)[0] - 0.28);
      if (curb.length > 1) {
        const last = curb.length - 1;
        curb[last] = [...curb[last], 0.043];
        if (ramp === lotN) {
          p.curb([curb[0], [536.75, -45.59, 0.045]], side as number);
          // Break on the gallery bank to keep the gutter just above
          // the asphalt on either side of the grade change.
          p.curb(
            [
              [540.25, -45.69, 0.045],
              [543.51, -45.79],
              [545.12, -45.85],
              [546.48, -45.9],
              [549.22, -46.0],
              [552.47, -46.14],
              [555.2, -46.24],
              curb[2],
              [559.75, -46.21],
              [561.33, -46.09],
              [562.82, -45.97],
              [564.3, -45.85],
              [567.23, -45.62],
              ...curb.slice(3),
            ],
            side as number,
          );
        } else p.curb(curb, side as number);
      }
    }
  }
  // The little ECH east entrance links to the walk beside the building.
  p.slab(
    [
      [581, -97.68],
      [592.32, -98.05],
      [592.47, -95.08],
      [581, -94.88],
    ],
    t.path,
    0.028,
  );
  p.line([588.53, -127.88], [588.84, -120.39], 0.442);
  p.line([579.13, -127.73], [588.34, -127.88], 0.117, p.yellow);
  p.line([590.72, -40.97], [590.98, -33.81], 0.444);
  p.line([567.34, -40.45], [590.5, -40.96], 0.117, p.yellow);
  for (const [x, z, n] of [
    [581.21, -124.48, 4],
    [570.93, -37.94, 10],
  ])
    for (let i = 0; i < n; i++)
      p.line(
        [x + i * 1.87, z - i * 0.047],
        [x + i * 1.87 + 0.937, z - i * 0.047 - 0.024],
        0.119,
      );
  for (const [x, z, turn] of [
    [584.18, -126.05, -1],
    [584.29, -123.28, 1],
    [580.52, -39.34, -1],
    [580.61, -36.62, 1],
  ])
    laneArrow(p, x, z, Math.PI / 2 + 0.036, turn);
  laneArrow(p, 583.13, -129.44, -Math.PI / 2 + 0.038, 0);
  laneArrow(p, 579.16, -42.32, -Math.PI / 2 + 0.037, 0);
  // Hatched shoulder between the east loading doors and the Lot B throat.
  const a = [521.8, -42.81],
    c = [587.24, -44.19];
  p.line(a, [536.75, -43.125], 0.125);
  p.line([540.25, -43.199], c, 0.125);
  p.line(c, [590.43, -48.35], 0.123);
  for (let i = 0; i < 37; i++) {
    const x = 522.29 + 1.749 * i,
      z = a[1] - 0.0211 * (x - a[0]);
    if (x > 536.75 && x < 541.03) continue;
    p.line([x, z - 0.08], [x - 0.78, z - 1.12], 0.098);
  }
  // E6 trail from the end of the grade at the northeast corner of Lot B.
  p.slab(
    [
      [566.21, 21.28],
      [570.98, 21.11],
      [590.44, 20.16],
      [593.13, 20.05],
      [594.74, 19.58],
      [595.77, 18.51],
      [595.77, 25.18],
      [594.26, 23.84],
      [592.71, 23.41],
      [570.66, 23.99],
      [566.37, 23.78],
    ],
    t.path,
    0.027,
  );
  p.stripe(
    [
      [558.46, -8.17],
      [561.16, -4.55],
      [563.14, 2.58],
      [567.04, 10.58],
      [572.31, 16.32],
      [576.61, 20.89],
    ],
    0.641,
    t.humus,
    0.006,
  );
  p.slab(
    [
      [590.25, 117.18],
      [598.22, 117.18],
      [599.59, 118.67],
      [590.25, 118.68],
    ],
    t.path,
    0.024,
  );
  p.slab(
    [
      [590.25, 81.24],
      [595.74, 81.03],
      [597.94, 80.22],
      [598.07, 83.34],
      [595.64, 82.86],
      [590.25, 83.04],
    ],
    t.path,
    0.024,
  );
  p.slab(
    [
      [595.34, 138.27],
      [600.32, 138.13],
      [600.36, 140.27],
      [595.34, 140.47],
    ],
    t.path,
    0.024,
  );
}

// The bidirectional left-turn pocket breaks at the terminal. South of
// Campus Court it becomes a single approach lane for the intersection.
function paint(p: ReturnType<typeof ringPaving>) {
  const { stripe, white, yellow, line } = p;
  // The painted lines straddle the centre islands. Carry the ends past
  // each nose, leaving the pedestrian opening free of centreline paint.
  // prettier-ignore
  const centre = [
    [[591.03,north],[591.47,-383.25],[592.08,-365.03],[593.04,-329.1],[594.04,-300.56]],
    [[594.15,-297.78],[595.26,-266.4],[596.51,-230.42],[597.14,-209.04]],
    [[597.26,-206.16],[597.59,-197.34],[598.02,-191.96],[598.24,-165.26],
     [598.64,-158.37],[599.8,-149.4],[600.51,-144.79],[600.82,-125.16],[602.73,-62.23],
     [603.88,-26.95],[605.04,19.68]],
    [[605.15,22.46],[605.73,39.14],[607.39,84.71],[608.07,102.18],[608.96,130.27],[609.59,south]],
    [[594.49,-379.25],[595.36,-350.14],[596.96,-300.58]],
    [[597.07,-297.81],[598.13,-262.91],[599.32,-226.04],[600.04,-209.01]],
    [[600.12,-206.44],[599.46,-202.06],[597.85,-197.18]],
    [[598.7,-158.08],[601.32,-149.59],[602.91,-145.03],[603.78,-125.38],
     [605.54,-68.18],[606.38,-41.77],[607.88,19.6]],
    [[607.98,22.55],[608.88,45.51],[610.01,76.08],[610.62,92.69],[609.27,99.98],[608.09,102.19]],
  ];
  for (const pts of centre) stripe(pts, 0.105, yellow, 0.031);
  for (const pts of [
    [
      [593.1, north],
      [593.74, -377.27],
      [594.48, -357.12],
    ],
    [
      [597.19, north],
      [597.65, -391.79],
    ],
    [
      [601.18, -188.63],
      [601.81, -161.55],
      [602.86, -145.91],
    ],
    [
      [611.34, 108.98],
      [611.73, 124.63],
      [612.03, 140.51],
      [612.23, south],
    ],
  ])
    stripe(pts, 0.108, white, 0.03);
  for (const z of [-390.1, -388.3, -386.5, -384.7, -382.9])
    line(
      [597.68 + 0.033 * (z + 390.1), z],
      [597.72 + 0.033 * (z + 390.1), z + 1.01],
      0.106,
    );
  // Paired left arrows point in opposite directions. Each mouth has
  // different lane lengths and a different separation between heads.
  for (const [x, z, s] of [
    [594.69, -329.81, 1],
    [597.16, -252.42, 1],
    [597.22, -248.22, -1],
    [599.89, -180.27, -1],
    [600.74, -165.53, -1],
    [601.58, -143.9, 1],
    [602.83, -117.79, -1],
    [604.24, -60.35, 1],
    [605.69, -28.5, -1],
    [608.86, 85.13, 1],
    [609.31, 91.66, -1],
    [610.51, 134.22, 1],
  ])
    laneArrow(p, x, z, (s < 0 ? Math.PI : 0) + 0.032, -1);
  const green = white.clone();
  green.color.set(0x79a064);
  p.slab(
    [
      [603.12, 140.45],
      [604.13, 140.44],
      [605.76, 143.77],
      [605.88, south],
      [604.4, south],
      [604.32, 144.65],
    ],
    green,
    0.029,
  );
  line([605.77, 143.96], [605.88, south], 0.114, white, 0.037);
  line([604.32, 144.66], [604.4, south], 0.114, white, 0.037);
}

export function phillipStreet(b: Build, p: ReturnType<typeof ringPaving>) {
  p.band(stations.map(w), stations.map(e), t.road, 0.014);
  westDrives(p);
  westTrail(p);
  residential(p);
  paint(p);
  phillipFurniture(b, p);
}
