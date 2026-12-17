import type { Build } from "./build.ts";
import { driveWest, driveStart } from "./museum-lane-grade.ts";
import { museumLane } from "./museum-lane.ts";
import { arcadePlanting } from "./earth-flowers.ts";
import { passagePaving } from "./earth-underpass.ts";
import { textures as t } from "./build.ts";
import { drape } from "./paving.ts";
import { exhibitArt } from "./earth-exhibits.ts";
import { earthX, earthRows, earthGrade as grade } from "./earth-grade.ts";
import { galleryFloors } from "./earth-floor.ts";
import { outlets } from "./directory.ts";

export function scienceCourt(b: Build) {
  escSigns(b);
  museumSigns(b);
  exhibitArt(b);
  // The café is now part of the walkable museum. Face the coffee till
  // from the east aisle, above the Dino Room on the floor below.
  const store = outlets.EIT[0];
  b.actions.push({
    building: "EIT",
    store,
    name: "Order at " + store.name,
    x: 153.92,
    y: galleryFloors[1],
    z: 9.795,
    face: Math.PI / 2,
  });
  for (let j = 1; j < earthRows.length; j++) {
    const n = earthRows[j - 1][0],
      s = earthRows[j][0];
    for (let i = 1; i < earthX.length; i++) {
      const l = earthX[i - 1],
        r = earthX[i];
      if (grade(r, n) === undefined || (l >= driveWest && n >= driveStart))
        continue;
      const quad = [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ];
      b.face(
        quad.map(([x, z]) => [x, grade(x, z)! - 0.021, z]),
        t.grass,
        quad,
        [0, 2, 1, 0, 3, 2],
      );
    }
  }
  const apron = (
    l: number,
    r: number,
    n: number,
    s: number,
    material = t.court,
    raise = 0.031,
  ) =>
    drape(
      b,
      [
        [l, n],
        [r, n],
        [r, s],
        [l, s],
      ],
      raise,
      material,
    );
  const interlock = t.herring.clone();
  interlock.name = "Physics Walk interlock";
  interlock.normalScale.setScalar(0.34);
  interlock.color.setRGB(2.64, 3.13, 3.469);
  interlock.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `#include <map_fragment>
      float value = dot(diffuseColor.rgb, vec3(.399,.432,.169));
      diffuseColor.rgb = vec3(.138,.139,.133) + .719*mix(vec3(value),diffuseColor.rgb,.209);`,
    );
  };
  museumLane(b, interlock);
  arcadePlanting(b);
  passagePaving(b, interlock);
  // Tie the broad triangular forecourt to both surveyed edges of the
  // path up from the library. Leave room for the west bench alcove.
  drape(
    b,
    [
      [136.211, 56.818],
      [151.852, 56.818],
      [149.115, 59.87],
      [145.397, 64.325],
      [141.098, 68.63],
      [135.33, 71.117],
      [130.75, 71.117],
      [134.867, 64.417],
      [133.495, 63.731],
      [134.013, 61.35],
      [135.696, 61.669],
    ],
    0.017,
    interlock,
  );
  // Match the low museum approach to the west end of the service lane.
  drape(
    b,
    [
      [171.65, -24.63],
      [183.098, -24.86],
      [183.098, -17.37],
      [171.65, -17.13],
    ],
    0.019,
    t.road,
  );
  for (const [l, r] of [
    [171.65, 174.397],
    [174.397, 178.438],
    [178.438, 183.098],
  ]) {
    const z = (x: number) => -20.88 - ((x - 171.65) * 0.235) / 11.448;
    drape(
      b,
      [
        [l, z(l) - 0.048],
        [r, z(r) - 0.048],
        [r, z(r) + 0.048],
        [l, z(l) + 0.048],
      ],
      0.032,
      t.court,
    );
  }
  apron(167.663, 175.313, -18.278, -14.22);
  apron(166.44, 183.098, -14.22, -11.725, t.herring);
  apron(175.313, 183.098, -17.115, -14.22, t.herring);
  apron(84.593, 96.783, -15.315, -9.517);
  apron(79.368, 95.417, 29.606, 47.134);
  // Between ESC and the Chemistry yard the drive flares into two
  // parking pockets. Trace the grass island around the foot of the stair
  // in the same polygon as the turn so the road has no overlapping strips.
  // prettier-ignore
  drape(b, [
    [127.633,-36.906],[132.063,-37.089],[134.779,-35.072],
    [134.967,-28.31],[135.487,-26.778],[136.686,-25.471],
    [138.092,-24.936],[142.316,-24.841],[148.115,-24.652],
    [171.65,-24.63],[171.65,-17.13],[148.037,-17.078],
    [142.249,-17.004],[140.517,-16.921],[139.659,-16.806],[138.377,-16.633],
    [136.724,-15.729],[135.461,-14.658],[135.309,-14.051],
    [135.564,-13.295],[136.238,-12.901],[139.699,-12.854],
    [139.931,8.788],[137.282,8.751],[134.008,8.737],
    [133.188,11.093],[132.621,13.904],[132.582,18.417],
    [125.213,18.438],[125.176,-8.394],[129.417,-8.394],
    [129.417,-15.161],[125.313,-15.161],[125.155,-29.061],
    [125.276,-34.839],
  ], 0.019, t.road);
  apron(123.094, 129.417, -15.161, -8.394, t.court, 0.019);
  drape(
    b,
    [
      [139.659, -16.806],
      [140.517, -16.921],
      [142.249, -17.004],
      [142.163, -12.852],
      [142.434, 8.788],
      [139.931, 8.788],
      [139.699, -12.854],
    ],
    0.019,
    interlock,
  );
}

function signPair(
  b: Build,
  x: number,
  y: number,
  z: number,
  a: number,
  w: number,
  front: string,
  back: string,
) {
  for (const k of [-1, 1]) {
    b.sign(
      x + k * 0.036 * Math.sin(a),
      y,
      z + k * 0.036 * Math.cos(a),
      w - 0.037,
      0.201,
      a + (k < 0 ? Math.PI : 0),
      k > 0 ? front : back,
      "#242628",
      "#f2f0eb",
    );
  }
}

function escSigns(b: Build) {
  const side = Math.PI / 2;
  for (const [i, floor] of [-2.546, 1.514, 5.53].entries()) {
    const h = floor + 2.402;
    const east = i === 0 ? "MINE TUNNEL   •   EIT" : "EIT   •   EARTH SCIENCES";
    signPair(
      b,
      108.606,
      h,
      -35.283,
      Math.PI,
      2.126,
      "EARTH SCIENCES & CHEMISTRY",
      i ? "CHEMISTRY 2" : "EXIT   •   C2",
    );
    signPair(
      b,
      108.613,
      h,
      -15.167,
      Math.PI,
      2.208,
      i ? "→   STAIRS" : "←   SERVICE COURT      GARDEN   →",
      "CHEMISTRY 2   ↑",
    );
    signPair(
      b,
      108.613,
      h,
      36.914,
      Math.PI,
      2.288,
      i ? "←   EIT        BIOLOGY 1   →" : "←   MINE TUNNEL     EXIT   →",
      "C2   ↑",
    );
    signPair(
      b,
      120.755,
      h,
      40.11,
      -side,
      1.916,
      east,
      "EARTH SCIENCES & CHEMISTRY",
    );
    if (i) b.sign(73.08, h, 39.878, 1.874, 0.218, side, "BIOLOGY 1");
    for (const [x, z, a] of [
      [99.893, -13.859, 0],
      [115.631, 41.697, Math.PI],
    ]) {
      b.sign(x, floor + 1.517, z, 0.472, 0.311, a, "ESC   " + (i + 1));
    }
  }
  for (const [x, z, a] of [
    [96.909, -11.237, side],
    [122.709, -12.573, -side],
    [95.752, 40.181, side],
  ])
    b.sign(x, -0.166, z, 0.489, 0.192, a, "EXIT", "#e8e9dc", "#af3222");
}

function museumSigns(b: Build) {
  const north = Math.PI,
    side = north / 2;
  signPair(
    b,
    132.794,
    8.064,
    40.426,
    -side,
    2.088,
    "EIT   •   THIRD FLOOR",
    "ESC    /    C2    /    B1",
  );
  signPair(
    b,
    146.682,
    4.054,
    45.192,
    north,
    2.096,
    "EXIT   •   PHYSICS",
    "←   EIT            ESC   →",
  );
  signPair(
    b,
    167.221,
    4.062,
    39.867,
    -side,
    2.166,
    "MUSEUM    /    CEIT CAFÉ",
    "ESC   •   BIOLOGY 1",
  );
  signPair(
    b,
    174.497,
    8.054,
    20.416,
    -side,
    2.062,
    "TO THE DAVIS CENTRE   ↑",
    "EARTH SCIENCES   ↑",
  );
  signPair(
    b,
    192.715,
    8.054,
    20.416,
    -side,
    2.062,
    "←   DAVIS CENTRE",
    "EIT    /    ESC    /    C2",
  );
  signPair(
    b,
    194.178,
    8.161,
    20.39,
    side,
    1.839,
    "EIT    •    LEVEL 3",
    "DAVIS CENTRE",
  );
  signPair(
    b,
    214.786,
    6.743,
    11.843,
    -side,
    1.79,
    "DAVIS CENTRE   •   02",
    "EIT    •    LEVEL 3",
  );
  signPair(
    b,
    167.084,
    -0.018,
    4.421,
    north,
    2.198,
    "↑   MINERALS       DINO ROOM   →",
    "EXIT   •   DAVIS CENTRE",
  );
  signPair(
    b,
    167.317,
    0.086,
    20.923,
    north,
    2.398,
    "MINERAL ROOM   ↑      STAIRS   ↗",
    "WATER ROOM   ↑",
  );
  signPair(
    b,
    161.04,
    -0.176,
    33.78,
    side,
    1.854,
    "←   MINE TUNNEL",
    "MINERAL ROOM",
  );
  signPair(
    b,
    155.399,
    -0.219,
    37.113,
    -side,
    1.667,
    "MUSEUM   ↑",
    "←   MINE    /    ESC",
  );
  signPair(
    b,
    171.184,
    8.134,
    19.328,
    0,
    1.883,
    "DAVIS CENTRE   →",
    "STAIRS    /    ESC",
  );
  signPair(
    b,
    171.176,
    4.086,
    6.276,
    0,
    1.916,
    "←   CEIT CAFÉ      EXIT   ↑",
    "CEIT CAFÉ   →",
  );
  signPair(
    b,
    171.159,
    3.985,
    31.239,
    north,
    1.881,
    "←   LIFTS       ESC   →",
    "CEIT CAFÉ    /    EXIT",
  );
  b.sign(171.22, 1.241, -14.77, 2.901, 0.301, north, "EARTH SCIENCES MUSEUM");
  b.sign(
    172.538,
    7.164,
    22.986,
    1.696,
    0.479,
    -side,
    "To the Davis Centre   ←",
    "#255862",
  );
  b.sign(174.951, 7.003, 18.982, 0.47, 0.216, 0, "EIT 3033");
  b.sign(
    154.751,
    -0.248,
    37.795,
    1.153,
    0.199,
    north,
    "ASSAY OFFICE",
    "#654127",
    "#f3dfbc",
  );
  b.sign(
    153.92,
    4.389,
    9.795,
    4.871,
    0.35,
    side,
    "C E I T       C A F É",
    "#74452c",
    "#f0e7d3",
  );
  for (const [i, label] of [
    "SANDWICHES",
    "COFFEE   /   TEA",
    "SNACKS",
  ].entries())
    b.sign(
      152.275,
      3.396,
      11.399 - i * 1.604,
      1.488,
      0.766,
      side,
      label,
      "#2b3938",
      "#fff6e0",
    );
  for (const [x, y, z, a, w] of [
    [171.22, 0.897, -11.602, 0, 0.546],
    [146.512, 4.109, 48.1, north, 0.486],
    [148.307, -0.29, 38.047, north, 0.538],
    [123.326, -0.578, 40.714, side, 0.304],
    [146.466, -0.578, 40.714, -side, 0.304],
  ])
    b.sign(
      x,
      y,
      z,
      w,
      w < 0.4 ? 0.138 : 0.188,
      a,
      "EXIT",
      "#501d19",
      "#ffd9ad",
    );
}
