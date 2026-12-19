import type { Build } from "./build.ts";
import type { Flight } from "./levels.ts";
import { textures as t, PI } from "./build.ts";
import { stairEdges } from "./levels.ts";
import { staircase } from "./staircase.ts";
import {
  expFloors,
  columbia,
  cafe,
  exitSouth,
  gallery,
} from "./health-levels.ts";
import {
  approachFlights,
  promenadeFlight,
  expWells,
  expDoors,
  hallmanLanding,
  northRamp,
  foyerRamp,
  atrium,
  mezzanine,
} from "./exp-floor.ts";
import {
  partitions,
  sign,
  office,
  rect,
  plate,
  liftDoor,
  fountain,
  ramp,
  stepGuard,
  detail,
} from "./health-detail.ts";
import { westDoor } from "./hallman-south-floor.ts";
import { expSeminars, foldingTable, mobileChair } from "./health-teaching.ts";
import { expLabs } from "./exp-labs.ts";
import { lecture1689 } from "./exp-theatre.ts";

const S = 0,
  E = PI / 2,
  N = PI,
  W = -E;
const plaster = 0xe6e4df,
  stone = 0xbbbbb5;
const [one, two, three, four] = expFloors;
function cut(s: (typeof expWells)[number]) {
  const a = Math.min(s.back, s.head),
    c = Math.max(s.back, s.head);
  return s.axis ? rect(a, c, s.lo, s.hi) : rect(s.lo, s.hi, a, c);
}
function cores(b: Build) {
  for (const s of expWells) {
    for (const { mid, rise, back } of s.legs) {
      for (const f of [rise, back]) {
        staircase(b, f);
        stairEdges(b.walls, f, false);
      }
      const a = Math.min(s.back, s.turn),
        c = Math.max(s.back, s.turn);
      plate(
        b,
        s.axis ? rect(a, c, s.lo, s.hi) : rect(s.lo, s.hi, a, c),
        mid,
        [],
        0.191,
        t.slateTile,
      );
    }
    const top = s.legs.at(-1)!.high;
    // A fixed landing rail protects the unused half of the last return.
    const from = s.first - (s.hi - s.lo) * 0.232,
      to = s.first + (s.hi - s.lo) * 0.232;
    const pt = (u: number, v: number): [number, number] =>
      s.axis ? [v, u] : [u, v];
    stepGuard(b, pt(from, s.head), pt(to, s.head), top);
    const outside = b.walls.between(one - 0.24, top + 2.87);
    outside.add(pt(s.lo, s.back), pt(s.hi, s.back), 0.042);
    for (const u of [s.lo, s.hi])
      outside.add(pt(u, s.back), pt(u, s.head), 0.047);
    for (let n = 0; n <= s.legs.length; n++) {
      const y = expFloors[n],
        z = s.name === "A" ? -351.077 : s.name === "B" ? -325.024 : -324.681;
      const x = s.name === "C" ? -31.874 : -54.811;
      sign(b, x, y + 1.592, z, W, "STAIR " + s.name + "  ·  " + (n + 1), 0.861);
    }
  }
}

function floors(b: Build) {
  const [a, g, c] = expWells;
  const hall = rect(-57.523, -32.962, -348.531, -327.565);
  const lower = [
    [-57.663, -357.938],
    [-25.26, -357.938],
    [-25.26, -350.872],
    [-20.735, -350.872],
    [-20.735, -342.649],
    [-18.317, -342.649],
    [-18.317, -321.786],
    [-23.878, -321.786],
    [-23.878, -325.509],
    [-25.306, -325.509],
    [-25.306, -319.429],
    [-57.663, -319.429],
  ];
  plate(b, lower, one, [hall], 0.281);
  // Keep the base of the lecture room flush with the two exterior hallways.
  b.floor(hall, one, t.slateTile);
  plate(
    b,
    [
      [-25.87, -359.258],
      [-18.318, -359.258],
      [-18.318, -352.071],
      [-25.282, -352.071],
      [-25.282, -358.12],
      [-25.87, -358.12],
    ],
    columbia,
    [],
    0.326,
  );
  plate(b, rect(-18.319, -14.315, -328.326, -325.984), one, [], 0.612, t.path);
  const upper = [
    [-57.663, -357.938],
    [-25.282, -357.938],
    [-25.282, -355.558],
    [-18.315, -355.558],
    [-18.315, -342.61],
    [-25.29, -342.61],
    [-25.29, -325.518],
    [-27.572, -325.518],
    [-27.572, -319.428],
    [-57.663, -319.428],
  ];
  plate(b, upper, two, [hall, cut(a), cut(g), cut(c)], 0.441);
  const high = rect(-57.663, -25.337, -357.962, -319.425);
  for (const y of [three, four]) plate(b, high, y, [cut(a), cut(c)], 0.382);
  b.floor(high, 18.016, t.painted, [], true);
  plate(b, rect(-27.572, -25.304, -322.679, -319.417), gallery, [], 0.276);
  // The café and upper lounge face different sides of a double-height void.
  const food = [
    [-37.022, -319.42],
    [-25.316, -319.42],
    [-25.316, -316.281],
    [-23.878, -316.281],
    [-23.878, -320.658],
    [-18.32, -320.658],
    ...atrium.slice(2),
  ];
  plate(b, food, cafe, [], 0.233);
  plate(b, mezzanine, gallery, [], 0.243);
  plate(
    b,
    [
      [-37.023, -304.656],
      [-25.524, -304.656],
      [-25.524, -306.86],
      [-19.033, -306.86],
      [-19.034, -303.404],
      [-25.387, -303.404],
      [-25.387, -300.064],
      [-34.182, -300.064],
      [-34.182, -299.48],
      [-36.85, -299.48],
      [-37.022, -300.106],
    ],
    cafe,
    [],
    0.173,
  );
  plate(b, rect(-25.387, -19.014, -301.603, -299.724), exitSouth, [], 0.175);
}

function lowPartitions(b: Build) {
  const lower = partitions(b, expDoors, one, two);
  const { x, z, layer } = lower;
  z(-350.682, -57.592, -54.727);
  x(-54.727, -357.958, -350.682);
  // Two door recesses return into the south wall of 1686. The alcoves
  // leave the benches clear of the continuous through corridor.
  for (const [l, r] of [
    [-54.727, -52.606],
    [-42.553, -38.654],
    [-27.402, -25.266],
  ]) {
    z(-351.584, l, r);
    if (l > -54.727) x(l, -351.584, -350.682);
    x(r, -351.584, -350.682);
  }
  z(-350.682, -52.606, -42.553);
  z(-350.682, -38.654, -27.402);
  x(-40.703, -357.921, -351.584);
  x(-25.303, -357.921, -350.682);
  office(b, -39.808, one, -351.505, S, "1682");
  office(b, -26.734, one, -351.505, S, "1682");
  // Front and back of the lecture area occupy *both* floors.
  for (const v of [-348.53, -327.566]) z(v, -57.541, -32.669, 0xdbdcd9, 0.18);
  x(-32.669, -348.534, -341.615);
  x(-32.669, -334.954, -327.556);
  x(-32.669, -340.069, -337.152);
  x(-34.852, -341.663, -334.877);
  for (const v of [-341.615, -340.069, -337.152, -334.954])
    z(v, -34.852, -32.669);
  office(b, -34.768, one, -340.864, E, "1901");
  office(b, -34.768, one, -336.022, E, "1903");
  const under = partitions(b, [], one, one + 2.452);
  under.x(-40.788, -346.463, -329.63);
  x(-33.039, -346.478, -329.626);
  for (const v of [-346.486, -329.612]) under.z(v, -40.788, -32.669);
  office(b, -38.892, one, -346.579, N, "1689B");
  office(b, -38.892, one, -329.523, S, "1689A");
  z(-325.528, -57.631, -28.77);
  x(-54.727, -325.528, -319.462);
  x(-31.771, -325.528, -319.417);
  x(-33.28, -325.528, -322.971);
  z(-322.971, -38.624, -33.28);
  x(-38.624, -322.971, -319.437);
  z(-319.57, -38.624, -27.585);
  partitions(b, [], one, gallery - 0.191).z(-319.57, -27.585, -25.315);
  for (const [u, label, w] of [
    [-51.039, "1909", 1.811],
    [-45.177, "1907", 1.845],
    [-36.416, "1906", 1.087],
  ] satisfies [number, string, number][])
    office(b, u, one, -325.62, N, label, w);
  x(-28.77, -325.528, -319.544);
  partitions(b, [], one, gallery - 0.203).z(-325.528, -28.77, -25.314);
  x(-25.315, -325.528, -319.577);
  for (const u of [-28.27, -25.787])
    b.box(u, one + 1.644, -325.626, 0.265, 3.291, 0.167, 0xbdbdba);
  liftDoor(b, -26.854, one, -325.624, N);
  fountain(b, -32.576, one, -330.841);
  layer.add([-25.297, -325.468], [-25.297, -319.528], 0.016);
  // The full-height wall returns beyond the top of the rear seating.
  const q = partitions(b, expDoors, two, three);
  q.x(-33.024, -346.249, -329.779, 0x475a61);
  q.x(-29.831, -348.53, -340.856);
  q.x(-29.831, -335.554, -327.566);
  q.x(-29.831, -339.498, -337.139);
  q.x(-31.972, -340.859, -335.563);
  for (const v of [-340.856, -339.498, -337.139, -335.554])
    q.z(v, -31.972, -29.831);
  office(b, -31.891, two, -340.146, E, "2901");
  office(b, -31.891, two, -336.388, E, "2903");
  q.z(-346.249, -33.024, -29.831);
  q.z(-329.779, -33.024, -29.831);
  for (const v of [-348.53, -327.566]) q.z(v, -57.55, -29.831, 0xdeddd8, 0.18);
  q.z(-350.682, -57.561, -25.282);
  q.x(-54.727, -357.946, -350.682);
  q.x(-30.291, -350.682, -348.53);
  q.x(-25.306, -357.952, -350.682);
  for (const [u, label] of [
    [-49.429, "2698"],
    [-47.046, "2696"],
    [-35.577, "2694"],
    [-33.792, "2692"],
  ] satisfies [number, string][])
    office(b, u, two, -350.605, S, label);
  for (const u of [-48.275, -43.434, -34.555]) q.x(u, -357.926, -350.695);
  q.z(-325.528, -57.652, -27.565);
  q.x(-54.727, -325.528, -319.439);
  q.x(-31.771, -325.528, -319.417);
  q.x(-33.28, -325.528, -322.971);
  q.z(-322.971, -38.624, -33.28);
  q.x(-38.624, -322.971, -319.434);
  q.z(-319.57, -38.624, -27.589);
  q.x(-27.596, -325.528, -319.432);
  for (const [u, label] of [
    [-52.437, "2384"],
    [-48.822, "2383"],
    [-47.497, "2682"],
    [-43.4, "2681"],
    [-40.284, "2679"],
    [-35.986, "2906"],
  ] satisfies [number, string][])
    office(b, u, two, -325.617, N, label);
  liftDoor(b, -29.122, two, -325.624, N);
  fountain(b, -29.722, two, -330.597);
}

function upperPartitions(b: Build) {
  const q = partitions(b, expDoors, three, four);
  // Move from Stair A past the three north teaching labs to the study
  // counter, then into the lockers and the School of Anatomy.
  q.x(-54.727, -357.932, -345.103);
  q.z(-350.682, -57.502, -54.727);
  q.z(-345.102, -54.727, -25.355);
  for (const u of [-45.918, -37.098]) q.x(u, -357.932, -345.102);
  q.z(-342.913, -52.306, -29.479);
  q.z(-342.032, -57.636, -52.306);
  q.x(-54.073, -342.032, -335.104);
  q.x(-52.306, -342.913, -335.104);
  q.z(-335.104, -52.306, -39.733);
  q.z(-335.104, -57.544, -54.073);
  office(b, -55.235, three, -341.95, S, "3684");
  q.x(-39.733, -342.928, -325.506);
  q.z(-339.736, -39.731, -29.479);
  q.x(-29.479, -342.913, -338.047);
  office(b, -32.135, three, -342.995, N, "3691");
  q.x(-29.476, -338.062, -328.282);
  q.z(-338.062, -39.733, -29.475);
  q.z(-328.282, -39.733, -29.475);
  q.x(-34.609, -328.282, -325.528);
  q.z(-325.528, -46.958, -27.429);
  q.x(-46.958, -325.528, -319.442);
  q.x(-46.959, -335.104, -329.344);
  q.x(-46.959, -326.279, -325.528);
  b.box(-46.959, three + 3.287, -327.812, 0.156, 2.047, 3.086, plaster);
  q.x(-39.733, -325.528, -319.424);
  office(b, -40.976, three, -325.621, N, "3679");
  q.x(-31.771, -325.528, -319.417);
  q.x(-33.28, -325.528, -322.971);
  q.z(-322.971, -38.624, -33.28);
  q.x(-38.624, -322.971, -319.437);
  office(b, -29.388, three, -339.148, E, "3901");
  office(b, -29.391, three, -336.928, E, "3903");
  office(b, -29.391, three, -331.481, E, "3904");
  office(b, -29.391, three, -329.249, E, "3906");
  q.z(-325.528, -27.429, -25.322);
  liftDoor(b, -29.412, three, -325.623, N);
  fountain(b, -29.37, three, -328.817);

  const r = partitions(b, expDoors, four, 18.012);
  r.z(-350.682, -57.593, -54.727);
  r.x(-54.727, -357.933, -347.731);
  r.z(-347.731, -54.727, -25.306);
  r.z(-345.733, -57.672, -29.571);
  r.x(-32.554, -345.733, -328.282);
  r.z(-328.282, -39.727, -29.571);
  r.x(-29.571, -345.733, -328.282);
  r.x(-36.811, -328.282, -325.528);
  r.x(-39.744, -345.733, -325.528);
  r.z(-325.528, -39.744, -25.33);
  r.x(-31.771, -325.528, -319.417);
  r.x(-33.28, -325.528, -322.971);
  r.z(-322.971, -38.624, -33.28);
  r.x(-38.624, -322.971, -319.439);
  liftDoor(b, -29.114, four, -325.622, N);
  for (const [u, label] of [
    [-49.231, "4686"],
    [-35.499, "4686"],
    [-26.339, "4689"],
  ] satisfies [number, string][])
    office(b, u, four, -347.647, S, label);
  for (const [v, label] of [
    [-344.689, "4901"],
    [-340.336, "4902"],
    [-338.526, "4903"],
    [-333.425, "4904"],
  ] satisfies [number, string][])
    office(b, -29.49, four, v, E, label);
  office(b, -39.662, four, -326.931, E, "4905");
  fountain(b, -29.47, four, -330.527);
  // The Faculty's third-floor study counter wraps the drawn equipment
  // recess. The fourth floor has tables instead of continuous worktops.
  for (const [n, s] of [
    [-342.013, -335.913],
    [-335.43, -329.62],
  ]) {
    b.box(-25.979, three + 0.794, (n + s) / 2, 0.856, 0.069, s - n, 0xc8a171);
    for (let i = 0; i < 6; i++) {
      const z = n + ((s - n) * (i + 0.5)) / 6;
      b.box(-25.946, three + 0.394, z - 0.422, 0.584, 0.739, 0.05, stone);
      mobileChair(b, { x: -26.706, z, y: three + 0.46, angle: E });
    }
    q.layer.rect(-26.217, (n + s) / 2, 1.313, s - n, false);
  }
  for (const z of [-343.564, -340.659, -337.958, -333.119, -329.784]) {
    foldingTable(b, -26.513, four, z, 1.616, 1.01, PI / 2);
    for (const s of [-1, 1])
      mobileChair(b, {
        x: -26.524,
        z: z + s * 1.012,
        y: four + 0.462,
        angle: s > 0 ? N : S,
      });
    r.layer.rect(-26.519, z, 1.033, 2.355, false);
  }
}

function promenade(b: Build) {
  const [north, south, galleryDown, court, under] = approachFlights;
  for (const f of [north, south, galleryDown, court, under, promenadeFlight]) {
    staircase(b, f);
    stairEdges(b.walls, f, false);
  }
  for (const f of [...northRamp, foyerRamp]) ramp(b, f);
  plate(b, rect(-20.722, -18.3, -348.469, -346.704), hallmanLanding, [], 0.21);
  stepGuard(b, [-20.723, -348.469], [-20.723, -346.704], hallmanLanding);

  // Divide only the broad approaches. The landing remains the full width
  // of the stair for wheelchair and pedestrian circulation.
  for (const [f, offsets] of [
    [north, [0]],
    [south, [-0.892, 0.892]],
    [under, [-1.081, 1.081]],
  ] satisfies [Flight, number[]][])
    for (const d of offsets)
      stepGuard(b, f.at(0, d), f.at(f.run, d), f.surface(0), f.surface(f.run));
  const first = partitions(b, expDoors, columbia, two);
  first.z(-359.255, -25.816, -18.313, null);
  first.z(-355.56, -25.265, -18.316, "glass", 0.1);
  first.x(-25.785, -359.255, -358.023, null);
  first.x(-18.319, -359.255, -352.061, null);
  const a = partitions(b, expDoors, one, two);
  a.x(-18.319, -352.071, -348.01, null, 0.135);
  a.x(-18.319, -346.924, -319.956, null, 0.135);
  a.line([-18.319, -319.956], [-10.674, -312.839], null, 0.152);
  a.layer.add([-25.588, -359.227], [-25.594, -357.917]);
  for (const z of [-328.326, -325.984]) {
    stepGuard(b, [-18.203, z], [-14.303, z], one);
    b.box(-16.38, one - 0.334, z, 3.92, 0.643, 0.113, stone);
  }
  const second = partitions(b, expDoors, two, three);
  second.x(-18.32, -355.556, -342.648, null);
  second.z(-355.551, -25.295, -18.313, null);
  second.x(-25.29, -342.609, -325.511, null);
  // A glass balustrade has a visible shoe below the timber cap. Keep the
  // upper boundary only on the field side of the open stair.
  for (const [u, v] of [
    [
      [-25.297, -355.561],
      [-18.326, -355.561],
    ],
    [
      [-25.297, -342.601],
      [-20.611, -342.601],
    ],
    [
      [-25.297, -342.61],
      [-25.297, -325.508],
    ],
  ]) {
    stepGuard(b, u, v, two, two, true);
    b.line(u, v, two - 0.332, 0.198, 0.733, plaster);
    // Paired air slots along the white fascia and small clamps behind
    // the glass, most visible against the north landing.
    const dx = v[0] - u[0],
      dz = v[1] - u[1],
      n = Math.floor(Math.hypot(dx, dz) / 2.964);
    const p = (m: number): [number, number] => [
      u[0] + (m * dx) / n,
      u[1] + (m * dz) / n,
    ];
    for (let i = 0; i < n; i++) {
      for (const h of [0.419, 0.481])
        b.line(p(i + 0.219), p(i + 0.771), two - h, 0.202, 0.031, 0x4a4d4a);
      for (const m of [0.104, 0.129, 0.858, 0.883])
        b.line(p(i + m), p(i + m + 0.012), two - 0.064, 0.211, 0.055, 0x939690);
    }
    for (const dh of [0.132, 0.244]) b.line(u, v, two - dh, 0.22, 0.021, stone);
  }
  // Match the low underside at the start of 1823. Further up, a player
  // can walk under the same stair before reaching the north ramp.
  b.walls
    .between(one - 0.121, one + 1.641)
    .add([-20.58, -337.451], [-20.58, -332.299], 0.041);
  b.walls
    .between(one - 0.12, one + 1.682)
    .add([-20.58, -337.451], [-18.67, -337.451], 0.047);
  b.box(-19.625, one + 0.601, -336.894, 1.804, 1.204, 0.123, 0xf3f1ea);
  // Upper foyer furniture is set back from the stair's full landing.
  for (const [x, z, n] of [
    [-24.121, -354.342, 3],
    [-19.412, -352.054, 2],
  ]) {
    for (let k = 0; k < n; k++) {
      const zz = z + 1.787 * k;
      b.box(x, two + 0.772, zz, 0.683, 0.066, 1.512, 0xcaa373);
      for (const s of [-1, 1])
        b.box(x, two + 0.372, zz + s * 0.593, 0.41, 0.731, 0.036, 0xa4a3a0);
      mobileChair(b, {
        x: x + (x < -21 ? 0.611 : -0.611),
        z: zz,
        y: two + 0.459,
        angle: x < -21 ? W : E,
      });
      second.layer.rect(
        x + (x < -21 ? 0.226 : -0.226),
        zz,
        1.194,
        1.539,
        false,
      );
    }
  }
  for (const y of [one, two])
    for (const [n, s, x] of [
      [-348.53, -347.219, -24.812],
      [-334.791, -331.461, -28.227],
    ]) {
      if ((y === two && x > -25.3) || (y === one && x < -25.3)) continue;
      b.box(x, y + 0.219, (n + s) / 2, 0.55, 0.396, s - n, 0xa57348);
      b.box(x, y + 0.426, (n + s) / 2, 0.579, 0.04, s - n + 0.043, 0xdab98b);
      b.walls
        .between(y - 0.21, y + 0.931)
        .rect(x, (n + s) / 2, 0.563, s - n, false);
    }
}

function cafeAndGallery(b: Build) {
  const south = partitions(b, [...expDoors, westDoor], cafe, 3.543);
  south.x(-37.023, -319.419, -300.161, null);
  south.line([-37.023, -300.161], [-36.85, -300.161], null);
  south.x(-36.85, -300.161, -299.48, null);
  south.z(-299.48, -36.85, -34.163, null);
  south.x(-34.163, -300.08, -299.48, null);
  south.z(-300.08, -34.163, -25.387, null);
  south.z(-304.654, -37.021, -25.533, "glass", 0.105);
  south.x(-25.533, -306.86, -304.654, "glass", 0.105);
  south.z(-306.86, -25.533, -19.032, "glass", 0.105);
  south.x(-19.032, -306.86, -304.243, "glass", 0.105);
  south.line([-19.032, -304.243], [-14.869, -304.118]);

  south.x(-25.316, -319.477, -316.347);
  const outside = partitions(b, expDoors, exitSouth, 3.543);
  outside.z(-299.727, -25.482, -19.021, null);
  outside.x(-19.032, -304.252, -299.721, null);
  outside.x(-25.387, -303.517, -299.728, null);
  b.box(-25.381, exitSouth + 0.496, -301.566, 0.137, 0.996, 3.211, plaster);
  // Return along the low parapet at 1836. The double doors at the far
  // end of this lobby lead directly into Hallman South.
  stepGuard(b, [-25.364, -301.316], [-33.071, -301.316], cafe);
  b.line(
    [-25.377, -301.229],
    [-33.073, -301.229],
    cafe + 0.464,
    0.088,
    0.924,
    plaster,
  );
  b.line(
    [-25.385, -302.032],
    [-33.08, -302.032],
    cafe + 0.203,
    0.895,
    0.416,
    0xb79971,
  );
  south.layer.rect(-29.22, -302.056, 7.689, 0.892);
  sign(b, -35.501, cafe + 2.741, -299.626, N, "Hallman South", 1.417);
  const upper = partitions(b, expDoors, gallery, 8.86);
  upper.x(-27.589, -319.422, -314.036);
  upper.z(-314.044, -36.893, -27.589);
  upper.z(-319.433, -36.873, -27.603);
  upper.x(-36.699, -319.416, -314.041, null);
  upper.line([-10.213, -307.521], [-7.746, -310.002], "glass");
  upper.line([-7.746, -310.002], [-10.665, -312.843], null);
  upper.line([-10.665, -312.843], [-18.313, -319.951], null);
  upper.x(-25.311, -325.507, -319.416, null, 0.093);
  for (const [a, c] of [
    [
      [-25.311, -319.457],
      [-18.329, -319.457],
    ],
    [
      [-27.551, -314.031],
      [-18.637, -314.031],
    ],
    [
      [-18.637, -314.031],
      [-13.397, -309.157],
    ],
    [
      [-13.397, -309.157],
      [-13.397, -307.543],
    ],
    [
      [-13.397, -307.543],
      [-10.217, -307.543],
    ],
  ]) {
    stepGuard(b, a, c, gallery, gallery, true);
    b.line(a, c, gallery - 0.139, 0.133, 0.352, plaster);
  }
  sign(b, -9.062, gallery + 2.602, -309.094, (-3 * PI) / 4, "2834B", 0.716);
  for (let i = 0; i < 5; i++) {
    const x = -17.492 + i * 1.398,
      z = -317.925 + i * 1.302;
    foldingTable(b, x, gallery, z, 1.498, 0.894, -0.749);
    mobileChair(b, {
      x: x - 0.507,
      z: z + 0.519,
      angle: 2.357,
      y: gallery + 0.461,
    });
    mobileChair(b, {
      x: x + 0.522,
      z: z - 0.552,
      angle: -0.779,
      y: gallery + 0.461,
    });
    upper.layer.add(
      [x - 0.459, z - 0.421],
      [x + 0.464, z + 0.431],
      0.862,
      false,
    );
  }
}

function cafeFurniture(b: Build) {
  const w = b.walls.between(cafe - 0.183, cafe + 1.656);
  // Perimeter study tables line the low glass. Keep the middle free for
  // the route between Starbucks, the south doors and the BMH link.
  for (const [x, z, a, n] of [
    [-35.995, -311.309, 0, 2],
    [-35.995, -308.208, 0, 2],
    [-32.758, -305.613, PI / 2, 2],
    [-29.491, -305.613, PI / 2, 2],
    [-29.243, -309.39, 0, 4],
    [-32.638, -309.39, 0, 4],
    [-18.021, -309.098, -0.719, 2],
  ]) {
    const width = n === 2 ? 1.242 : 1.692;
    b.box(x, cafe + 0.738, z, width, 0.049, 0.869, 0xb48a5c, a);
    b.pole(x, cafe + 0.378, z, 0.096, 0.705, 0x858888);
    b.pole(x, cafe + 0.043, z, 0.523, 0.062, 0x6b6c6b);
    for (const s of [-1, 1])
      for (const u of n === 2 ? [0] : [-0.411, 0.411]) {
        const x1 = x + u * Math.cos(a) + s * 0.664 * Math.sin(a),
          z1 = z - u * Math.sin(a) + s * 0.664 * Math.cos(a);
        mobileChair(
          b,
          { x: x1, z: z1, y: cafe + 0.456, angle: a + (s > 0 ? PI : 0) },
          0x596267,
        );
      }
    w.add(
      [x - 0.636 * Math.sin(a), z - 0.636 * Math.cos(a)],
      [x + 0.636 * Math.sin(a), z + 0.636 * Math.cos(a)],
      width * 0.451,
      false,
    );
    b.contact(x, z, width + 0.161, 2.014, cafe + 0.008, a);
  }
}

function wayfinding(b: Build) {
  for (const d of expDoors) {
    const code = d.name.split(" ")[0];
    let label!: string;
    if (d.kind === "lecture") label = "EXP   " + code;
    else if (
      d.kind === "passage" &&
      ["24", "28", "32"].includes(code.slice(-2))
    )
      label = "STAIR  " + { 24: "A", 28: "B", 32: "C" }[code.slice(-2)];
    else if (!d.internal) label = "Health Expansion";
    if (label)
      sign(
        b,
        d.x + 0.087 * Math.sin(d.angle),
        d.y + 2.764,
        d.z + 0.087 * Math.cos(d.angle),
        d.angle,
        label,
        d.kind === "glass" ? 1.776 : 1.169,
      );
    if (code === "1689")
      sign(
        b,
        d.x - 0.089 * Math.sin(d.angle),
        d.y + 2.73,
        d.z - 0.089 * Math.cos(d.angle),
        d.angle + PI,
        "EXIT",
        0.528,
        0x18503a,
      );
  }
  b.box(-21.436, 3.288, -319.459, 2.594, 0.392, 0.306, plaster);
  sign(b, -21.441, 3.236, -319.636, N, "Dining    •    BMH    →", 2.321);
  sign(b, -29.707, two + 2.965, -344.478, E, "1689    ↑", 1.2);
  sign(b, -32.579, one + 2.891, -345.443, E, "1689    →", 1.158);
  sign(b, -32.579, one + 2.891, -330.57, E, "←    1689", 1.158);
  sign(b, -25.553, 2.356, -318.861, E, "Starbucks", 1.086);
  sign(b, -19.099, 2.399, -305.927, W, "Lot M    →", 1.046);
  sign(
    b,
    -25.511,
    three + 2.771,
    -343.047,
    W,
    "3689      3688      3686    →",
    2.336,
  );
  for (const z of [-342.162, -343.916])
    b.pole(-25.527, three + 3.42, z, 0.029, 1.048, stone);
}
function circulationLighting(b: Build) {
  const panel = (x: number, z: number, h: number, w: number, d: number) => {
    b.box(x, h - 0.014, z, w + 0.072, 0.037, d + 0.053, 0xb1b7b5);
    b.box(x, h - 0.041, z, w, 0.022, d, 0xf4fafc, 0, 0, 0, t.daylight);
  };
  // Shared short strip fixtures follow the separate ceilings. The
  // corridor between 1822 and the promenade has no soffit over the void.
  for (const x of [-30.557, -26.98])
    for (const z of [
      -349.577, -345.352, -341.127, -336.902, -332.677, -328.452,
    ]) {
      panel(x, z, 4.62, 0.194, 2.323);
    }
  for (const h of [4.62, 9.069])
    for (const z of [-349.613, -326.504]) {
      for (let j = 0; j < 6; j++)
        panel(-55.399 + j * 3.638, z, h, 2.364, 0.174);
    }
  for (const [h, z] of [
    [13.379, -343.939],
    [18.016, -346.662],
  ]) {
    for (let i = 0; i < 9; i++) panel(-55.934 + i * 3.415, z, h, 2.194, 0.158);
    for (let i = 0; i < 5; i++)
      panel(-27.378, -342.272 + i * 3.619, h, 0.134, 2.263);
    for (const x of [-37.933, -34.642, -31.351])
      panel(x, -326.711, h, 1.728, 0.163);
  }
  for (const [x, z] of [
    [-24.27, -317.553],
    [-20.87, -316.941],
    [-17.35, -315.753],
    [-15.511, -312.219],
    [-12.621, -309.921],
  ]) {
    panel(x, z, 3.546, 1.353, 0.144);
  }
  for (const z of [-349.211, -344.687]) panel(-21.506, z, 4.619, 2.713, 0.133);
  sign(b, -23.682, 1.859, -299.826, N, "EXIT", 0.602, 0x226647);
}

export function expansion(b: Build) {
  floors(b);
  cores(b);
  lowPartitions(b);
  upperPartitions(b);
  promenade(b);
  cafeAndGallery(b);
  wayfinding(b);
  detail(
    b,
    "EXP gallery fixtures",
    -37.916,
    8.262,
    -333.286,
    56,
    circulationLighting,
  );
  lecture1689(b);
  expSeminars(b);
  expLabs(b);
  detail(b, "EXP Café", -28.627, 1.68, -309.517, 29, cafeFurniture);
  b.actions.push({
    name: "Study in Health",
    x: -27.788,
    z: -309.488,
    building: "AHS",
  });
}
