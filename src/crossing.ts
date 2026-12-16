import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { groundShade } from "./ground-shade.ts";
import { designGear } from "./design-gear.ts";
import { designTeaching } from "./design-teach.ts";
import { drape } from "./paving.ts";
import { landing } from "./laurel-trail.ts";
import {
  eastGrade,
  engineeringDatum,
  shopDatum,
  e5Crossing,
} from "./east-grade.ts";
import { columns } from "./skywalk-floor.ts";
import { PI, textures as t } from "./build.ts";
import {
  bank,
  bikePad,
  bikeWall,
  engineeringHeight,
  foot,
  rise,
  returnRise,
  flights,
  stairCount,
  atFlight,
  north,
  south,
  stairs,
} from "./engineering.ts";
const graphite = 0x303a40,
  ivory = 0xe2dfd3;

// Surface details below the E3 to E5 overpass. The bridge, tower and
// piers belong to the E3 model and share a route in skywalk-floor.ts.
export function skywalk(world: Build) {
  const b = world.raised(shopDatum);
  for (const [x, z] of columns)
    world.contact(x, z, 4.25, 4.25, eastGrade(x, z)! + 0.043);
  // The long crossing runs over the E3 loading drive. The shorter
  // crossing meets its north curb return just clear of the first pier.
  const paint = 0xe1ded1,
    curb = 0xbab4a6;
  const drive = [
    [304.5, 35.125],
    [308.46, 35.125],
    [309.21, 35.271],
    [312.03, 34.628],
    [313.981, 33.529],
    [314.88, 32.128],
    [315.211, 30.241],
    [317.295, 29.741],
    [318.287, 34.429],
    [323.981, 49.689],
    [322.201, 50.592],
    [320.643, 49.897],
    [319.518, 49.857],
    [316.443, 50.312],
    [316.443, 44.938],
    [306.26, 44.938],
    [306.26, 43.688],
    [304.5, 43.688],
  ];
  const slab = t.road.clone();
  slab.color.setRGB(2.948, 2.753, 2.529);
  slab.normalScale.setScalar(0.163);
  b.floor(drive, 0.034, slab);
  b.floor(
    [
      [312.21, 44.924],
      [316.567, 44.924],
      [316.567, 49.912],
      [323.948, 49.713],
      [328.778, 62.812],
      [321.381, 63.759],
      [321.381, 62.406],
      [312.21, 62.406],
    ],
    0.037,
    t.path,
  );
  b.floor(
    [
      [308.411, 35.166],
      [308.411, 20.162],
      [311.52, 20.33],
      ...drive.slice(2, 7).reverse(),
    ],
    0.037,
    t.path,
  );
  b.floor(
    [
      [320.85, 19.376],
      [323.262, 18.818],
      [327.571, 30.275],
      [333.481, 47.246],
      [339.52, 63.87],
      [336.76, 64.371],
      [325.178, 33.011],
    ],
    0.033,
    t.path,
  );
  for (const i of [1, 2, 3, 4, 5, 11, 12])
    b.line(drive[i], drive[i + 1], 0.071, 0.166, 0.107, curb);
  for (let i = 0; i < 19; i++) {
    const u = i / 18;
    b.line(
      [314.863 + u * 5.532, 33.605 + u * 16.128],
      [317.124 + u * 5.591, 32.819 + u * 16.046],
      0.048,
      0.535,
      0.009,
      paint,
    );
  }
  for (let i = -5; i <= 5; i++)
    b.box(
      321.05 + i * 0.648,
      0.047,
      31.527 - i * 0.154,
      0.392,
      0.012,
      2.61,
      paint,
      0.236,
    );
  // Dropped curbs and the paired yellow detectable plates.
  for (const [x, z, a] of [
    [315.83, 32.848, 0.331],
    [321.951, 50.21, 0.334],
    [316.923, 32.042, 1.899],
    [325.006, 30.411, 1.914],
  ]) {
    b.box(x, 0.051, z, 1.844, 0.019, 0.579, 0xcfa154, a);
    for (const d of [-0.294, 0.294])
      b.box(
        x + d * Math.cos(a),
        0.063,
        z - d * Math.sin(a),
        0.012,
        0.005,
        0.578,
        0x947648,
        a,
      );
  }
  b.box(312.013, 0.05, 34.693, 0.492, 0.017, 0.511, 0x534b41, 0.329);
  for (let i = -3; i <= 3; i++)
    b.box(
      312.013 + 0.055 * i,
      0.06,
      34.693 - 0.019 * i,
      0.036,
      0.009,
      0.44,
      0x282827,
      0.329,
    );
  for (const [x, z] of [
    [316.089, 45.718],
    [316.089, 53.671],
    [316.089, 61.827],
  ]) {
    b.pole(x, 0.561, z, 0.529, 1.066, curb);
    for (const y of [0.683, 0.766, 0.968])
      b.pole(x, y, z, 0.536, 0.067, 0xe4b143);
    b.contact(x, z, 1.593, 1.593, 0.054);
    b.walls.between(-1.2, 1.491).add([x, z], [x, z], 0.266, false);
  }
  // Painted service zone and the return outside the aluminium doors.
  for (let i = 0; i < 5; i++)
    b.line(
      [305.519 + i * 1.014, 35.822],
      [306.496 + i * 1.014, 37.851],
      0.042,
      0.077,
      0.008,
      0xcaa660,
    );
  b.line([306.458, 37.844], [310.629, 37.844], 0.042, 0.067, 0.008, 0xcaa660);
  b.contact(305.114, 36.874, 1.513, 3.677, 0.049);
  b.contact(307.221, 35.759, 2.595, 1.381, 0.049);
  // Diagonal infill on both sides of the Ring Road crossing.
  function fence(a: number[], c: number[], n: number) {
    for (const y of [0.174, 1.076])
      b.tube([a[0], y, a[1]], [c[0], y, c[1]], 0.053, 0x797e79);
    let start!: number[];
    for (let i = 0; i <= n; i++) {
      const x = a[0] + ((c[0] - a[0]) * i) / n,
        z = a[1] + ((c[1] - a[1]) * i) / n;
      b.pole(x, 0.552, z, 0.069, 1.09, 0x808581);
      if (i)
        b.tube([start[0], 1.066, start[1]], [x, 0.183, z], 0.035, 0x858985);
      start = [x, z];
    }
    b.walls.between(-1.4, 1.5).add(a, c, 0.033, false).top = 1.09;
  }
  fence([326.038, 32.443], [330.43, 44.319], 10);
  fence([324.617, 28.137], [321.15, 18.092], 9);
  fence([320.296, 51.439], [322.216, 56.81], 5);
  fence([317.409, 60.502], [319.917, 60.49], 3);
  for (const z of [56.22, 57.414, 58.634]) {
    for (const x of [318.147, 318.922])
      b.pole(x, 0.453, z, 0.062, 0.864, steel);
    b.tube([318.147, 0.863, z], [318.922, 0.863, z], 0.062, steel);
    b.walls.between(-1.36, 1.2).add([318.147, z], [318.922, z], 0.062, false);
  }
  // A single hooked lamp above the fence and the grate by the east ramp.
  b.pole(331.69, 3.997, 46.061, 0.149, 7.987, steel);
  b.tube([331.69, 7.95, 46.061], [331.461, 8.354, 46.121], 0.11, steel);
  b.tube([331.461, 8.354, 46.121], [329.682, 8.622, 46.592], 0.096, steel);
  b.box(329.32, 8.637, 46.675, 0.855, 0.139, 0.334, graphite, 0.243);
  b.box(329.32, 8.561, 46.675, 0.763, 0.028, 0.266, ivory, 0.243);
  for (const sign of [-1, 1]) {
    const x = sign > 0 ? 325.893 : 316.727,
      z = sign > 0 ? 32.411 : 30.68;
    b.pole(x, 1.47, z, 0.073, 2.94, 0x767c7c);
    const a = sign > 0 ? 0.344 : 0.344 + PI;
    const offset = Math.sin(a) * 0.039,
      depth = Math.cos(a) * 0.039;
    b.box(x, 2.437, z, 0.642, 1.121, 0.053, 0x575852, a);
    b.panel(
      x + offset,
      2.081,
      z + depth,
      0.608,
      0.361,
      a,
      (g: CanvasRenderingContext2D, w: number, h: number) => {
        g.fillStyle = "#e5e4df";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#232226";
        g.textAlign = "center";
        g.font = "bold 107px Arial";
        g.fillText("STOP", w / 2, 119);
        g.font = "bold 68px Arial";
        g.fillText("FOR", w / 2, 191);
        g.fillText("PEDESTRIANS", w / 2, 267, w * 0.936);
      },
      512,
    );
    b.panel(
      x + offset,
      2.647,
      z + depth,
      0.608,
      0.663,
      a,
      (g: CanvasRenderingContext2D, w: number, h: number) => {
        g.fillStyle = "#e5e4df";
        g.fillRect(0, 0, w, h);
        g.lineWidth = 9;
        g.strokeStyle = "#25262a";
        g.strokeRect(9, 9, w - 18, h - 18);
        g.translate(0, 24);
        g.fillStyle = "#212628";
        g.beginPath();
        g.arc(272, 99, 40, 0, PI * 2);
        g.fill();
        g.strokeStyle = "#212628";
        g.lineWidth = 32;
        g.lineCap = "round";
        for (const p of [
          [
            [185, 417],
            [234, 277],
            [278, 157],
          ],
          [
            [244, 272],
            [328, 405],
          ],
          [
            [145, 247],
            [263, 167],
            [358, 265],
          ],
          [
            [92, 448],
            [414, 448],
          ],
        ]) {
          g.beginPath();
          p.forEach(([u, v]) => g.lineTo(u, v));
          g.stroke();
        }
      },
    );
  }
  // Red hydrant seen from the Ring Road approach.
  b.pole(330.41, 0.46, 36.74, 0.264, 0.91, 0xb0291d);
  b.pole(330.41, 0.69, 36.74, 0.172, 0.59, 0xa21d17, 0, 0, PI / 2);
  for (const y of [0.18, 0.83, 0.92])
    b.pole(330.41, y, 36.74, 0.343, 0.065, 0xd1402b);
  b.pole(330.41, 0.996, 36.74, 0.114, 0.099, 0xe5aa52);
  for (const [x, z] of [
    [321, -6],
    [334, 54],
    [340, 69],
    [349, 87],
    [356, 106],
    [310, -38],
  ]) {
    groundShade(world, x, z, 3.46, 3.46, 0.042);
  }
}
const steel = 0x737b7e;
export function engineeringWest(world: Build, data: Campus) {
  designTeaching(world);
  designGear(world);
  const b = world.raised(engineeringDatum);
  const center = (north + south) / 2,
    width = south - north;
  const concrete = 0xc4bcb0;
  function surface(
    a: number[],
    c: number[],
    d: number[],
    e: number[],
    m = t.path,
  ) {
    const vertices = [a, c, d, e];
    b.face(
      vertices,
      m,
      vertices.map(([x, y, z]) => [x, z + y * 0.34]),
    );
  }
  // The first line is the edge of the walk. The second follows it across
  // the thickness of the pour. Close the two ends and run the coping across
  // the full section, including where the walk meets a flight.
  function retaining(line: number[][], dx: number, dz: number, cap = 0) {
    const [a, c] = line;
    const reverse = (c[0] - a[0]) * dz > (c[2] - a[2]) * dx;
    const front = line.map(([x, h, z]) => [x, h + cap, z]);
    if (reverse) front.reverse();
    const back = front.map(([x, h, z]) => [x + dx, h, z + dz]);
    const thickness = Math.hypot(dx, dz);
    function panel([x, h, z]: number[], [u, k, v]: number[]) {
      const width = Math.hypot(u - x, v - z);
      const bottom =
        Math.min(
          0,
          eastGrade(x, z)! - engineeringDatum,
          eastGrade(u, v)! - engineeringDatum,
        ) - 0.083;
      b.face(
        [
          [x, bottom, z],
          [u, bottom, v],
          [u, k, v],
          [x, h, z],
        ],
        t.stone,
        [
          [0, bottom],
          [width, bottom],
          [width, k],
          [0, h],
        ],
      );
    }
    for (let i = 1; i < line.length; i++) {
      const p = front[i - 1],
        q = front[i];
      panel(p, q);
      panel(back[i], back[i - 1]);
      surface(p, q, back[i], back[i - 1], t.pebbled);
      const mid = ([x, , z]: number[]): [number, number] => [
        x + dx / 2,
        z + dz / 2,
      ];
      const h = Math.max(p[1], q[1]);
      b.walls
        .between(-1.03, h + 0.22)
        .add(mid(p), mid(q), thickness / 2, h > 0.7);
    }
    panel(back[0], front[0]);
    panel(front.at(-1)!, back.at(-1)!);
  }
  function rail(line: number[][], sharedStart = false) {
    for (let i = 1; i < line.length; i++) {
      const [x, y, z] = line[i - 1],
        [u, k, v] = line[i];
      b.tube([x, y + 0.97, z], [u, k + 0.97, v], 0.056, steel);
      const count = Math.ceil(Math.hypot(u - x, v - z) / 1.66);
      for (let j = i === 1 && !sharedStart ? 0 : 1; j <= count; j++) {
        const r = j / count;
        b.pole(
          x + r * (u - x),
          y + (k - y) * r + 0.452,
          z + (v - z) * r,
          0.049,
          1.073,
          steel,
        );
      }
      b.walls.between(-0.65, 4.72).add([x, z], [u, v], 0.037, false);
    }
  }
  // The two stair runs follow the slight skew visible in the survey.
  // Draw just the exposed concrete treads and risers, centred on the
  // smooth walking profile. The landing meets the cant of the porch.
  const stairX = flights.flat();
  const [toe, low, high, crest] = stairX;
  const landingEdge = (z: number) => 365.119 + (z + 32.37) * 0.022806;
  function tread(a: number, c: number, h: number, edge = false) {
    const back = edge ? landingEdge : (z: number) => atFlight(c, z);
    surface(
      [atFlight(a, north), h, north],
      [atFlight(a, south), h, south],
      [back(south), h, south],
      [back(north), h, north],
      t.pebbled,
    );
  }
  for (const [i, [a, c]] of flights.entries()) {
    const going = (c - a) / stairCount,
      dy = rise / (2 * stairCount);
    if (i) tread(a, a + 0.5 * going, rise / 2);
    for (let j = 0; j < stairCount; j++) {
      const x = a + (j + 0.5) * going,
        h = (i * stairCount + j + 1) * dy;
      const front = [atFlight(x, north), north],
        end = [atFlight(x, south), south];
      b.wall(front, end, h - dy, dy, t.pebbled);
      tread(x, Math.min(c, x + going), h);
      b.box(
        atFlight(x + 0.043, center),
        h + 0.002,
        center,
        0.048,
        0.009,
        width - 0.074,
        0x827c75,
        0.024695,
      );
    }
  }
  tread(low, high, rise / 2);
  tread(crest, 0, rise, true);
  // Higher planter wall on the north and a low concrete cheek in the
  // south cut. The lower walk turns at the foot, directly by the turf.
  const bed = -37.29;
  const planter = [
    [toe, 0.84],
    [352.068, 0.84],
    [low, 2.477],
  ];
  retaining(
    [...planter, [high, 2.477], [crest, 4.987], [365.157, 4.987]].map(
      ([x, h]) => [atFlight(x, north), h, north],
    ),
    0,
    -0.231,
  );
  retaining(
    planter.map(([x, h]) => [atFlight(x, bed), h, bed]),
    0,
    -0.231,
  );
  for (const [x, h, dx] of [
    [toe, 0.84, 0.212],
    [low, 2.477, -0.212],
  ]) {
    retaining(
      [
        [atFlight(x, bed), h, bed],
        [atFlight(x, north), h, north - 0.231],
      ],
      dx,
      0,
    );
  }
  b.floor(
    [
      [atFlight(toe, bed), bed],
      [atFlight(low, bed), bed],
      [atFlight(low, north), north],
      [atFlight(toe, north), north],
    ],
    0.776,
    t.humus,
  );
  const sideLine = (z: number) =>
    stairX.map((x) => [atFlight(x, z), stairs(atFlight(x, z), z), z]);
  retaining(sideLine(south), 0, 0.183, 0.243);
  for (const z of [north + 0.142, -33.057, -30.246, south]) {
    rail(sideLine(z));
  }
  // Bike hoops run along the crossing, below the planter and west of
  // the diagonal walk. The pad is level across each pair of wheels.
  for (let i = 1; i < bikePad.length; i++) {
    const [x, y, z] = bikePad[i - 1],
      [u, k, v] = bikePad[i];
    surface(
      [x, y + 0.043, z],
      [u, k + 0.043, v],
      [u, k + 0.043, bikeWall],
      [x, y + 0.043, bikeWall],
    );
  }
  retaining(
    bikePad.map(([x, y]) => [x, y, bikeWall]),
    0,
    -0.224,
    0.933,
  );
  const [first, h, edge] = bikePad[0];
  const [last, , endLip] = bikePad.at(-1)!;
  b.wall([last, endLip], [last, bikeWall], -0.125, 0.168, t.pebbled);
  retaining(
    [
      [first, h, bikeWall],
      [first, h, edge],
    ],
    -0.167,
    0,
    0.074,
  );
  for (let i = 0; i < 6; i++) {
    const x = 340.97 + i * 1.01;
    const y = engineeringHeight(x, -37.85) - engineeringDatum;
    for (const z of [-38.24, -37.49])
      b.pole(x, y + 0.448, z, 0.051, 0.81, steel);
    b.tube([x, y + 0.85, -38.24], [x, y + 0.85, -37.49], 0.053, steel);
    b.walls
      .between(y - 0.16, y + 1.07)
      .add([x, -38.24], [x, -37.49], 0.035, false);
  }
  // No hoops on this side. The three uplights stand in the bed.
  const [head, tail] = landing(e5Crossing, 1);
  const lip = toe + (low - toe) / (2 * stairCount);
  drape(
    world,
    [
      head,
      [347.219, north],
      [atFlight(lip, north), north],
      [atFlight(lip, south), south],
      [bank[0][6], south],
      [347.65, south],
      tail,
    ],
    0.038,
    t.path,
  );
  // The path around the north side of the landing. At the north
  // end these are the two corners perpendicular to the diagonal.
  drape(
    world,
    [
      [347.219, north],
      [347.122, -38.91],
      [346.896874, -39.84253],
      [348.697655, -38.181298],
      [349.593, -37.302],
      [349.963, -36.033],
      [350.509, north],
    ],
    0.023,
    t.path,
  );
  // The planted verge outside the concrete cheek. The two square-edged
  // beds sit between the west curtain wall and the diagonal service walk.
  data.trees.push(
    [351.18, -40.33, 1, 0.463, 1.48],
    [359.46, -47.48, 0, 0.357, -0.67],
  );
  for (const [x, z] of [
    [356.619, -44.429],
    [362.47, -50.36],
  ]) {
    const angle = 0.821;
    b.box(x, 0.149, z, 1.98, 0.302, 1.385, concrete, angle);
    b.box(x, 0.304, z, 1.629, 0.023, 1.026, 0x615844, angle);
    b.walls
      .between(-0.1, 0.506)
      .add([x - 0.54, z + 0.582], [x + 0.54, z - 0.582], 0.659, false);
  }
  for (let i = 0; i < 9; i++) {
    const x = 346.243 + 0.946 * i,
      z = -40.267 - 0.9075 * i;
    world.box(
      x,
      eastGrade(x, z)! + 0.03,
      z,
      0.643,
      0.304,
      0.558,
      0xa39d8c,
      0.88 + 0.2 * Math.sin(i * 4),
    );
  }
  const sections = bank.map(([z, l, h, r, y, e, west]) => [
    [west, h, z],
    [l, h, z],
    [r, y, z],
    [e, y, z],
  ]);
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1],
      c = sections[i];
    for (let j = 0; j < 3; j++)
      surface(a[j], c[j], c[j + 1], a[j + 1], j === 1 ? t.grass : t.path);
  }
  retaining(
    sections.map((s) => s[0]),
    -0.166,
    0,
    0.072,
  );
  retaining(
    sections.slice(1).map((s) => s[3]),
    0.174,
    0,
    0.078,
  );
  rail(
    sections.slice(0, -1).map((s) => s[2]),
    true,
  );
  // A second low rail along the lower walk. Stop short of the turn
  // where the two paths come level again under the bridge.
  rail(sections.slice(2, 11).map((s) => s[1]));
  for (const [x, z] of [
    [351.51, -26.416],
    [356.918, -26.392],
    [362.454, -26.37],
  ]) {
    const y =
      engineeringHeight(x, z, rise + engineeringDatum) - engineeringDatum;
    b.box(x, y - 0.034, z, 0.33, 0.24, 0.373, concrete);
    b.box(x, y + 0.079, z, 0.256, 0.153, 0.202, graphite, 0.013, -0.336);
    b.box(
      x,
      y + 0.144,
      z - 0.041,
      0.218,
      0.028,
      0.163,
      ivory,
      0.013,
      -0.336,
      0,
      t.sidelight,
    );
  }

  // Keep the landing closed across the full end of the bank. The only
  // opening is the stair continuing south under the E3 link.
  const end = sections.at(-1)!;
  retaining([end[0], [foot(17.1) - 1.71, returnRise, 17.1]], 0, 0.194, 0.127);
  const count = 12,
    going = 18.16 / count;
  for (let i = 0; i < count; i++) {
    const z = 17.1 + going * i,
      v = z + going,
      a = foot(z),
      c = foot(v),
      y = returnRise * (1 - i / count);
    surface(
      [a - 1.71, y, z],
      [c - 1.71, y, v],
      [c + 1.71, y, v],
      [a + 1.71, y, z],
      t.pebbled,
    );
    // Only the south face is exposed. A solid riser would share its top
    // with the tread for the full width of the flight.
    b.wall(
      [c - 1.71, v],
      [c + 1.71, v],
      y - returnRise / count,
      returnRise / count,
      t.pebbled,
    );
    b.box(c, y + 0.004, v - 0.049, 3.31, 0.009, 0.054, 0x81796e);
  }
  for (const s of [-1, 1]) {
    const line = [
      [foot(17.1) + 1.71 * s, returnRise, 17.1],
      [foot(35.26) + 1.71 * s, 0, 35.26],
    ];
    retaining(line, 0.203 * s, 0, 0.16);
    rail(line);
  }
}
