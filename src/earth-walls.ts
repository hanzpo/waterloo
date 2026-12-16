import type { Point } from "./types.ts";
import type { Walls } from "./motion.ts";
import { loadingWalls } from "./museum-lane-grade.ts";
import { underpassWalls } from "./earth-underpass.ts";
import { stairEdges } from "./levels.ts";
import {
  escWells,
  galleryFloors,
  yardStairs,
  entryRamp,
  frontStair,
  shortSteps,
  mineralStairs,
  fossilSteps,
} from "./earth-floor.ts";

const [lo, mezz, top] = galleryFloors;
// Edges on the long sides end at the two cross passages. The small
// offsets in the north wall are the recessed entry below the C2 link.
// prettier-ignore
const escSpans = [
  [107.151,-37.813,107.151,-13.947],
  [110.097,-37.813,110.097,-13.947],
  [107.151,-9.616,107.151,38.113],
  [110.097,-9.616,110.097,38.113],
  [96.58,-13.947,96.534,-13.947],
  [99.563,-13.947,107.151,-13.947],
  [110.097,-13.947,123.131,-13.947],
  [96.58,-9.616,107.151,-9.616],
  [110.097,-9.616,123.131,-9.616],
  [95.342,38.113,107.151,38.113],
  [110.097,38.113,123.174,38.113],
  [95.342,41.79,116.086,41.79],
  [119.116,41.79,123.174,41.79],
];
function laboratory(walls: Walls) {
  const grade = walls.between(-3.65, 0.32);
  grade.poly([
    [107.4, -38.198],
    [95.222, -38.198],
    [95.222, -15.512],
    [96.58, -15.512],
    [96.58, -12.2585],
  ]);
  grade.poly([
    [96.58, -10.2115],
    [96.58, -9.566],
    [95.242, -9.566],
    [95.342, 39.128],
  ]);
  grade.poly([
    [95.342, 41.234],
    [95.342, 54.802],
    [123.174, 54.802],
    [123.174, 41.065],
  ]);
  grade.poly([
    [123.174, 38.997],
    [123.131, -11.5065],
  ]);
  grade.poly([
    [123.131, -13.6555],
    [123.061, -38.198],
    [109.586, -38.198],
  ]);
  for (const z of [-13.94, -11.222])
    grade.add([123.131, z], [127.082, z], 0.046, false);
  grade.rect(96.11, -14.013, 0.436, 2.428, false);
  for (const x of [124.003, 125.417])
    for (const z of [-14.588, -10.368]) grade.rect(x, z, 0.39, 0.364);
  // Open passage below the two teaching floors to Biology 1.
  for (const x of [81.755, 88.496])
    for (const z of [30.242, 38.571, 46.382]) grade.rect(x, z, 0.492, 0.464);
  for (const y of galleryFloors) {
    const layer = walls.between(y - 1.31, y + 1.304);
    for (const [x, z, u, v] of escSpans) layer.add([x, z], [u, v], 0.067);
    if (y === lo) continue;
    layer.add([107.151, -37.813], [107.583, -37.813]);
    layer.add([109.668, -37.813], [110.097, -37.813]);
    layer.add([96.58, -13.947], [96.58, -9.616]);
    layer.add([123.131, -13.947], [123.131, -9.616]);
    layer.add([123.174, 38.113], [123.174, 39.255]);
    layer.add([123.174, 41.359], [123.174, 41.79]);
    layer.poly([
      [95.342, 38.113],
      [72.716, 38.113],
      [72.716, 41.79],
      [95.342, 41.79],
    ]);
  }
  const inside = walls.between(lo - 0.53, top + 0.88);
  for (const { x, z, turn, stairs, sign } of escWells) {
    const back = turn + sign * 1.557;
    inside.poly([
      [x - 0.729, z],
      [x - 0.729, back],
      [x + 2.301, back],
      [x + 2.301, z],
    ]);
    inside.add([x + 0.786, z], [x + 0.786, turn], 0.059, false);
    walls
      .between(lo - 0.57, lo + 1.02)
      .add([x + 0.786, z], [x + 2.301, z], 0.061, false);
    walls
      .between(top - 0.57, top + 1.02)
      .add([x - 0.729, z], [x + 0.786, z], 0.061, false);
    for (const pair of stairs) {
      stairEdges(walls, pair.up);
      stairEdges(walls, pair.back);
    }
  }
}

export function earthWalls(walls: Walls) {
  laboratory(walls);
  collection(walls);
  courtyard(walls);
}

// The museum plan is viewed from its north doors. Each point names
// the edge to the next vertex. A gap joins a flight, door or adjacent
// floor. The diagonal between the stair and Dino Room follows EIT 1015.
// prettier-ignore
const galleries = {
  entrance: [
    [164.684,-11.746,"window"],[169.772,-11.746,"window"],
    [169.772,-14.207,"window"],[170.1595,-14.207,"gap"],
    [172.2805,-14.207,"window"],[172.849,-14.207,"window"],
    [172.849,-11.746,"brick"],[172.849,-5.289,"stone"],
    [172.316,-5.289,"gap"],[167.862,-5.289,"stone"],
    [167.862,-9.371,"gap"],[164.684,-9.371,"brick"],
  ] as [number, number, string][],
  first: [
    [164.684,-.743,"gap"],[166.674,-.743,"brick"],
    [167.862,-.743,"stone"],[167.862,-3.961,"gap"],[172.316,-3.961,"stone"],
    [174.216,-3.961,"lift"],[174.216,7.249,"stone"],
    [169.607,7.249,"brick"],[169.607,26.731,"stone"],
    [171.69,33.078,"stone"],[171.69,36.013,"stone"],
    [162.134,36.013,"stone"],[162.134,37.952,"stone"],
    [149.988,37.952,"stone"],[149.988,41.065,"stone"],
    [146.616,41.065,"gap"],[146.616,38.997,"stone"],
    [146.616,36.013,"stone"],[159.854,36.013,"stone"],
    [159.854,34.617,"stone"],[154.339,34.617,"brick"],
    [159.992,19.091,"brick"],[153.572,17.691,"stone"],
    [146.09,16.857,"stone"],[146.09,14.344,"stone"],
    [154.79,14.52,"stone"],[154.79,13.087,"inset"],
    [161.27,15.236,"stone"],[162.262,15.581,"case"],
    [162.262,7.596,"gap"],[162.262,4.976,"stone"],
    [162.262,4.532,"stone"],[164.684,4.532,"stone"],
  ] as [number, number, string][],
  pit: [
    [154.79,4.532,"stone"],[161.27,4.532,"stone"],
    [161.27,4.976,"gap"],[161.27,7.596,"case"],[161.27,15.236,"stone"],
    [154.79,13.087,"stone"],
  ] as [number, number, string][],
  mine: [
    [123.171,38.997,"rock"],[146.616,38.997,"gap"],
    [146.616,41.065,"rock"],[123.171,41.065,"gap"],
  ] as [number, number, string][],
  upper: [
    [123.174,39.255,"wall"],[135.58,39.255,"wall"],[135.58,39.009,"gap"],
    [145.106,39.009,"wall"],[153.469,39.009,"wall"],
    [153.469,31.512,"guard"],[160.181,31.512,"gap"],[162.115,32.084,"guard"],
    [164.789,23.968,"guard"],[163.898,23.684,"guard"],[164.426,21.48,"guard"],
    [169.607,21.48,"guard"],[169.607,7.57,"gap"],[169.607,5.08,"guard"],
    [169.607,1.821,"guard"],[166.679,1.821,"guard"],[166.679,-2.892,"gap"],
    [167.862,-2.892,"brick"],[174.216,-2.892,"lift"],
    [174.216,7.57,"brick"],[172.72,7.57,"brick"],
    [172.72,37.794,"wall"],[172.72,42.079,"wall"],
    [151.665,42.079,"gap"],[129.05,42.079,"wall"],
    [129.05,41.359,"wall"],[123.174,41.359,"gap"],
  ] as [number, number, string][],
  south: [
    [144.616,42.079,"gap"],[151.665,42.079,"brick"],
    [151.665,49.95,"brick"],[147.929,49.95,"gap"],
    [147.929,50.996,"gap"],[147.489,50.996,"gap"],
    [145.535,50.996,"gap"],[144.616,50.996,"gap"],
    [144.616,48.228,"brick"],[144.616,46.52,"window"],
    [144.616,43.44,"brick"],
  ] as [number, number, string][],
  cafe: [
    [151.872,5.08,"wall"],[169.607,5.08,"gap"],[169.607,7.57,"wall"],
    [161.168,7.57,"wall"],[161.168,12.834,"window"],
    [151.872,12.834,"brick"],
  ] as [number, number, string][],
  third: [
    [123.174,39.255,"window"],[130.329,39.255,"wall"],
    [130.329,39.009,"window"],[143.141,39.009,"wall"],
    [153.469,39.009,"wall"],[153.469,32.8,"guard"],
    [162.561,31.519,"gap"],[164.455,32.077,"guard"],[169.607,31.122,"guard"],
    [169.607,5.08,"stone"],[172.72,5.08,"brick"],[172.72,18.846,"brick"],
    [193.812,18.846,"window"],[193.812,19.338,"gap"],[193.812,21.442,"window"],
    [193.812,21.786,"brick"],[172.72,21.786,"brick"],
    [172.72,42.079,"brick"],[130.329,42.079,"wall"],
    [130.329,41.359,"wall"],[123.174,41.359,"gap"],
  ] as [number, number, string][],
  return: [
    [193.812,10.421,"window"],[195.319,10.421,"gap"],[195.319,13.197,"gap"],
    [197.351,13.197,"window"],[197.351,21.786,"stone"],[193.812,21.786,"wall"],
    [193.812,21.442,"gap"],[193.812,19.338,"wall"],
  ] as [number, number, string][],
};

function collection(walls: Walls) {
  for (const [key, plan] of Object.entries(galleries)) {
    const y =
      key === "third" || key === "return"
        ? top
        : key === "upper" || key === "south" || key === "cafe"
          ? mezz
          : lo;
    const layer = walls.between(y - 1.32, y + 1.315);
    for (let i = 0; i < plan.length; i++) {
      const [x, z, side] = plan[i];
      if (side !== "gap")
        layer.add(
          [x, z],
          plan[(i + 1) % plan.length] as unknown as Point,
          0.059,
          side !== "guard",
        );
    }
  }
  const room = walls.between(-3.53, -0.616);
  room.add([169.772, -11.746], [170.1595, -11.746]);
  room.add([172.2805, -11.746], [172.849, -11.746]);
  room.rect(170.046, -4.578, 0.391, 0.857);
  room.rect(170.541, 4.429, 0.565, 0.602);
  room.rect(172.714, 6.866, 2.01, 0.761);
  room.rect(173.211, -3.463, 1.54, 0.844, false);
  room.add([164.684, -9.371], [164.684, -0.743]);
  room.add([164.832, 7.57], [164.832, 16.446]);
  room.rect(169.158, 13.657, 0.89, 7.414, false);
  room.rect(164.544, 12.642, 0.576, 5.665);
  room.rect(166.183, 35.59, 6.929, 0.749);
  room.add([169.119, 26.711], [171.202, 33.089], 0.329);
  room.add([159.219, 20.791], [154.954, 32.95], 0.327);
  room.rect(164.167, 28.731, 1.016, 2.213, false);
  room.rect(163.714, 31.622, 1.422, 3.308);
  room.rect(169.255, 20.78, 0.605, 4.554);
  room.rect(161.758, 11.479, 1.095, 7.824, false);
  room.rect(155.667, 5.193, 1.603, 1.17);
  room.poly([
    [156.091, 5.277],
    [157.515, 6.37],
    [158.218, 7.286],
    [158.551, 8.716],
    [158.642, 10.322],
    [158.603, 11.316],
    [158.257, 12.086],
    [157.717, 12.778],
    [156.904, 13.669],
  ]);
  room.rect(157.039, 9.538, 2.754, 6.115, false);
  room.rect(159.772, 5.018, 2.917, 0.793, false);
  room.rect(159.679, 13.99, 2.109, 0.613, false);
  room.rect(127.356, 39.36, 6.874, 0.812, false);
  room.rect(140.011, 39.246, 11.397, 0.542);
  room.add([124.076, 40.884], [145.609, 40.884], 0.039, false);
  room.add([123.949, 39.826], [131.186, 39.826], 0.033, false);
  room.rect(157.088, 34.595, 3.327, 0.896, false);
  for (const y of [mezz, top]) {
    const level = walls.between(y - 0.833, y + 1.174);
    level.rect(157.082, 35.016, 3.18, 2.196, false);
  }
  const cafe = walls.between(0.51, 2.994);
  cafe.rect(152.893, 9.84, 1.943, 5.396);
  for (const x of [155.144, 159.315]) cafe.rect(x, 11.692, 1.847, 1.131, false);
  for (const f of [
    ...shortSteps,
    entryRamp,
    frontStair,
    fossilSteps,
    ...mineralStairs,
    yardStairs,
  ])
    stairEdges(walls, f);
}

function courtyard(walls: Walls) {
  const ground = walls.between(-3.79, 0.977);
  ground.rect(178.595, -12.694, 6.877, 0.942, false);
  ground.poly([
    [169.772, -11.746],
    [164.684, -11.746],
    [164.684, -14.21],
    [142.553, -14.21],
    [142.689, 13.727],
    [142.493, 13.727],
  ]);
  ground.poly([
    [140.042, 13.727],
    [133.098, 13.727],
    [133.098, 21.17],
    [123.152, 21.17],
  ]);
  ground.poly([
    [172.849, -11.746],
    [193.812, -11.746],
    [193.812, 20.343],
    [194.119, 20.343],
    [194.119, 34.764],
    [193.812, 34.764],
    [193.812, 45.245],
    [191.283, 45.25],
  ]);
  ground.add([123.161, 43.16], [129.05, 43.16]);
  underpassWalls(walls);
  loadingWalls(walls);
  const terr = walls.between(-3.26, 2.878);
  for (const edge of [
    [
      [123.164, 21.179],
      [133.098, 21.179],
      [133.098, 15.115],
      [140.104, 15.115],
    ],
    [
      [142.301, 15.115],
      [142.685, 15.115],
      [142.704, 39.009],
    ],
    [
      [123.164, 21.179],
      [123.164, 37.631],
      [135.58, 37.631],
      [135.58, 39.009],
      [140.194, 39.009],
    ],
    [
      [142.704, 39.009],
      [145.094, 39.009],
    ],
  ])
    terr.poly(edge);
  const link = walls.between(3.254, 6.751);
  link.poly([
    [195.319, 10.421],
    [214.578, 10.421],
    [215.865, 10.735],
  ]);
  link.poly([
    [197.351, 13.197],
    [214.578, 13.197],
    [215.865, 12.952],
  ]);
  link.add([130.329, 39.009], [130.329, 39.2615]);
  link.add([130.329, 41.3525], [130.329, 42.079]);
}
