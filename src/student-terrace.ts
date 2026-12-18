import type { Build } from "./build.ts";
import type { Flight } from "./levels.ts";
import * as T from "three";
import { acousticTile } from "./acoustic.ts";
import { PI, textures as t } from "./build.ts";
import { maple } from "./door-panels.ts";
import { staircase } from "./staircase.ts";
import { solidRamp } from "./student-market.ts";
import {
  loungeLevel,
  nestLevel,
  studyLevel,
  nestSteps,
  nestRamp,
  studySteps,
  studyRamp,
} from "./student-north-floor.ts";
import { taskLight, partition, frame, chalk, desk } from "./student-room.ts";
import { limestone } from "./student-lower-room.ts";
import { fixedRoom } from "./student-upper-room.ts";

const oak = 0xe1c09a;
const side = PI / 2;

// A door centred within the short, sometimes oblique, face of a room.
// Direction A→B makes the added plaque face out into the public passage.
export function serviceFront(
  b: Build,
  a: number[],
  d: number[],
  fromA: number,
  number: string,
  label: string,
  height: number,
  wood = 0xc89265,
  reverse = false,
) {
  const du = d[0] - a[0],
    dv = d[1] - a[1],
    w = Math.hypot(du, dv);
  const at = (t: number): [number, number] => [
    a[0] + (du * t) / w,
    a[1] + (dv * t) / w,
  ];
  const left = fromA - 0.497,
    right = fromA + 0.497;
  if (left > 0.001) partition(b, a, at(left), height);
  fixedRoom(
    b,
    ...at(fromA),
    Math.atan2(-dv, du),
    number,
    label,
    wood,
    0.994,
    height,
    reverse,
  );
  if (right < w - 0.001) partition(b, at(right), d, height);
}
export function centralHandrail(b: Build, f: Flight, walls = b.walls) {
  const { run, at, surface } = f;
  for (const u of [0.087, run - 0.098]) {
    const [x, z] = at(u, 0);
    b.pole(x, surface(u) + 0.451, z, 0.046, 0.991, 0xc4c3bc, 0, 0, 0, t.zinc);
  }
  const [x, z] = at(0, 0),
    [u, v] = at(run, 0);
  b.tube(
    [x, surface(0) + 0.934, z],
    [u, surface(run) + 0.934, v],
    0.051,
    0xb2b1aa,
  );
  walls.add([x, z], [u, v], 0.026, false);
}
function sidePanels(
  b: Build,
  a: number[],
  d: number[],
  bottom: number,
  top: number,
) {
  b.line(a, d, (top + bottom) / 2, 0.086, top - bottom, 0xc5c0b7);
  b.walls.add(a, d, 0.036, false);
}
export function servicePassage(b: Build) {
  // 3808 is a narrow passage behind the small room alongside the lounge.
  // ICSN is in 3203. The return ahead leads past 3207A to the east landing.
  serviceFront(
    b,
    [-38.209, -156.787],
    [-33.733, -157.527],
    1.277,
    "3201",
    "",
    3.713,
  );
  serviceFront(
    b,
    [-33.733, -157.527],
    [-30.472, -158.211],
    1.136,
    "3203",
    "ICSN",
    3.713,
    0xd6a979,
    true,
  );
  partition(b, [-30.472, -158.211], [-26.819, -158.959], 3.713);
  partition(b, [-26.819, -158.959], [-26.807, -158.204], 3.713);
  partition(b, [-26.819, -158.959], [-25.819, -159.156], 3.713);
  partition(b, [-25.819, -159.156], [-25.819, -160.444], 3.713);
  b.box(-31.042, 3.157, -155.927, 7.408, 0.147, 4.943, chalk);
  b.box(-27.371, 3.363, -155.878, 0.074, 0.552, 4.919, chalk);
  taskLight(b, -31.757, 3.059, -155.717, 2.174);
  taskLight(b, -35.784, 2.931, -154.305, 1.514, side);
  b.box(-35.783, 3.054, -154.301, 2.154, 0.185, 4.907, chalk);

  // 3202 shares the east wall with the Nest counter. The short end
  // turns to follow the curve of the earlier building below the glass.
  desk(b, -29.897, -150.653, 3.483, 0, 4, 0xb4ada3);
  const tile = new T.MeshStandardMaterial({ color: 0xe9e6dc, roughness: 0.89 });
  tile.onBeforeCompile = acousticTile;
  b.floor(
    [
      [-34.833, -153.229],
      [-27.05, -153.329],
      [-27.051, -148.647],
      [-31.878, -148.048],
      [-34.219, -151.272],
      [-34.832, -151.256],
    ],
    2.771,
    tile,
    [],
    true,
  );
  for (const x of [-29.526, -31.333]) {
    b.box(x, 2.747, -151.059, 0.713, 0.05, 0.677, 0xacaca2);
    b.box(x, 2.716, -151.059, 0.549, 0.025, 0.528, chalk);
  }
  taskLight(b, -31.283, 2.739, -152.061, 6.306);
  taskLight(b, -30.42, 2.739, -150.316, 4.594);
  for (const z of [-152.828, -151.661, -150.494, -149.327])
    b.box(-27.344, 1.387, z, 0.092, 2.773, 1.158, 0xe3bc91, 0, 0, 0, maple());
  for (const z of [-151.137, -150.852])
    b.box(-27.407, 1.261, z, 0.034, 0.107, 0.075, frame);
  b.line([-31.875, -148.091], [-27.164, -148.607], 3.249, 0.142, 0.971, chalk);
  b.pole(-27.547, 1.381, -152.721, 0.265, 2.764, 0x595555);
  b.line(
    [-34.179, -151.364],
    [-31.864, -148.177],
    1.374,
    0.04,
    2.748,
    0xffffff,
    limestone(),
  );
  b.walls.add([-27.22, -153.022], [-27.227, -148.64], 0.085);
}
export function eastTerrace(b: Build) {
  // The straight rails flanking the short flight rise in the opposite
  // direction from the second pair. The two ramps have separate rests.
  for (const f of [nestSteps, studySteps]) {
    staircase(b, f);
    centralHandrail(b, f);
  }
  for (const f of [nestRamp, studyRamp]) solidRamp(b, f, t.broadloom);
  sidePanels(
    b,
    [-32.903, -153.289],
    [-26.774, -153.289],
    loungeLevel,
    nestLevel,
  );
  sidePanels(
    b,
    [-32.878, -154.677],
    [-27.842, -154.677],
    loungeLevel,
    nestLevel,
  );
  sidePanels(
    b,
    [-25.709, -158.757],
    [-25.709, -160.832],
    nestLevel - 0.151,
    studyLevel,
  );
  sidePanels(
    b,
    [-21.407, -158.725],
    [-21.407, -160.842],
    nestLevel - 0.162,
    studyLevel,
  );
  sidePanels(
    b,
    [-21.406, -160.828],
    [-21.406, -169.04],
    nestLevel - 0.286,
    studyLevel,
  );
  b.box(
    -21.404,
    (nestLevel + studyLevel) / 2,
    -159.72,
    0.806,
    studyLevel - nestLevel,
    2.189,
    oak,
  );
  b.box(-21.404, nestLevel + 1.349, -159.557, 0.778, 2.692, 0.35, frame);
  b.sign(-21.403, nestLevel + 1.805, -159.364, 0.611, 0.243, 0, "3   ↑");
  b.sign(-21.403, nestLevel + 1.476, -159.364, 0.619, 0.143, 0, "STUDY ROOMS");
  b.sign(
    -21.403,
    nestLevel + 1.268,
    -159.364,
    0.619,
    0.133,
    0,
    "STUDENT SERVICES",
  );
  b.walls.add([-21.405, -158.789], [-21.405, -160.662], 0.331);
  // Close only the underside of the plate along the exposed edges.
  // The ramp surfaces and short flight run independently above it.
  b.box(-23.133, nestLevel - 0.233, -160.112, 7.463, 0.108, 3.207, 0xdcd8d1);
  b.box(-20.097, nestLevel - 0.244, -165.095, 2.368, 0.127, 9.391, 0xdcd8d1);
  b.box(
    -23.725,
    (nestLevel + studyLevel) / 2 - 0.271,
    -160.89,
    4.926,
    studyLevel - nestLevel,
    0.11,
    0xf1eee7,
  );
  b.box(
    -20.329,
    (nestLevel + studyLevel) / 2 - 0.271,
    -169.085,
    2.839,
    studyLevel - nestLevel,
    0.11,
    0xf1eee7,
  );
}

// The two UW views of the Nest look across a long maple counter and
// black stools. The counter backs onto 3202 and stops before the ramp.
export function nestCounter(b: Build) {
  b.box(
    -26.699,
    1.451,
    -149.025,
    0.121,
    2.896,
    8.168,
    0xe8c696,
    0,
    0,
    0,
    maple(),
  );
  for (const z of [
    -152.257, -151.121, -149.985, -148.849, -147.713, -146.577, -145.441,
  ]) {
    b.box(-26.634, 1.441, z, 0.014, 2.878, 0.013, 0xb48e6c);
  }
  b.box(-26.232, 1.047, -149.137, 0.801, 0.083, 7.895, 0x5f4c39);
  b.box(-25.834, 1.041, -149.137, 0.022, 0.087, 7.921, 0xb08b5e);
  for (const z of [-152.596, -150.259, -147.922, -145.585]) {
    b.box(-26.207, 0.511, z, 0.088, 1.019, 0.091, frame);
  }
  for (const z of [-152.29, -150.741, -149.145, -147.654, -146.101]) {
    b.box(-26.596, 1.276, z, 0.031, 0.11, 0.159, 0xc5c5c4);
    b.box(-26.573, 1.276, z, 0.019, 0.076, 0.124, 0x363736);
    b.box(-25.523, 0.716, z, 0.419, 0.084, 0.437, 0x2e3031);
    b.box(-25.333, 0.901, z, 0.054, 0.372, 0.441, 0x353635, 0, 0, -0.053);
    for (const dz of [-0.182, 0.182]) {
      b.box(-25.521, 0.027, z + dz, 0.464, 0.029, 0.03, frame);
      for (const dx of [-0.19, 0.19])
        b.box(-25.524 + dx, 0.364, z + dz, 0.029, 0.704, 0.029, frame);
    }
    b.box(-25.705, 0.284, z, 0.027, 0.029, 0.397, frame);
    b.contact(-25.541, z, 1.117, 0.962, 0.016);
  }
  b.walls.add([-26.042, -152.442], [-26.042, -145.771], 0.703, false);
  b.box(-26.61, 1.461, -144.514, 0.104, 2.922, 1.042, oak);
  // Heating grille below the vision panels, inset clear of the glass.
  b.box(-22.416, 0.104, -141.971, 8.747, 0.201, 0.359, 0x3b3938);
  for (const z of [-142.068, -141.978, -141.888])
    b.box(-22.41, 0.212, z, 8.734, 0.023, 0.028, 0x847e74);
  b.box(-18.192, 0.106, -149.394, 0.218, 0.207, 15.142, 0x403e3a, 0.018);
  for (const [x, z] of [
    [-21.171, -152.811],
    [-26.522, -143.425],
  ]) {
    b.pole(x, 1.457, z, 0.657, 2.914, 0xbeb7ac);
    b.walls.add([x, z], [x, z], 0.328);
  }
}
