import { shopDatum, eastGrade, engineeringDatum } from "../src/east-grade.ts";
import { towerY } from "../src/skywalk-floor.ts";
import { levels, station } from "../src/engineering-floor.ts";
const [l1, l2, l3, l4, l5, l6, l7] = levels;
const walk = (...coords: number[][]) =>
  coords.map(([u, v, y]) => [
    ...station(u, v),
    y === 0 ? eastGrade(...station(u, v)) : y,
  ]);
const [court, shops] = towerY;
const towerRoute = [
  [300.211, 36.135, court],
  [294.204, 36.135, (court + shops) / 2],
  [294.204, 37.851],
  [300.208, 37.851, shops],
  [300.208, 36.135, shops],
  [294.204, 36.135, (shops + l3) / 2],
  [294.204, 37.851],
  [300.228, 37.851, l3],
  [300.228, 33.103, l3],
];
const davisEnd = [
  [235.159, 14.704, 4.23],
  [243.109, 14.704],
  [249.344, 14.704],
  [250.21, 14.704, 4.23],
];
const down = [
  [255.673, 14.601, court],
  [258.471, 14.524, court],
  [260.579, 14.524, court],
];
const shopLink = [
  ...davisEnd,
  [250.21, 12.613, 4.23],
  [254.875, 12.613, shops],
  [256.629, 14.954],
  [260.138, 14.954, shops],
  [260.138, 14.872],
  [267.743, 14.872],
  [267.72, 39.743],
  [286.351, 39.743],
  [293.313, 39.778, shops],
  [300.412, 39.74, shops],
  [300.402, 37.792, shops],
];
const crossing = [
  [300.228, 37.851, l3],
  [300.228, 33.103, l3],
  [358.337, 18.851],
  [363.153, 17.24],
  [365.846, 14.96],
  [367.581, 11.94],
  [368.124, 8.536],
  ...walk(
    [74.87, 1127, l3],
    [74.87, 1080, l3],
    [75, 717],
    [120, 698],
    [120, 666],
    [349, 666],
    [534, 656, l3],
  ),
];
export const engineeringRoutes = [
  ["DC 2836B to E3 Stair 3", shopLink],
  [
    "DC 2836B to the E3 workshops",
    [...davisEnd, ...down, [260.789, 35.884, court], [260.974, 89.73, court]],
  ],
  ...[258.834, 259.878, 261.781].map((x) => [
    "E3 north entrance " + x,
    [
      [x, -17.231],
      [x, -10.03, -0.466],
      [x, -8.18, -0.466],
      [260.575, -6.719],
      [260.575, 13.231, court],
      [260.581, 30.111, court],
    ],
  ]),
  [
    "E3 north stair passage to Davis link",
    [
      [264.71, -5.111, shops],
      [260.154, -5.111],
      [260.144, 14.954, shops],
      [256.618, 14.954],
      [255.614, 12.613],
      [250.309, 12.613, 4.23],
    ],
  ],

  [
    "E5 Ring Road approach from Davis",
    [
      [294.7, -31.55, eastGrade(294.7, -31.55)],
      [298.808, -31.46],
      [306.862, -33.12],
      [310.77, -33.662],
      [318.53, -33.66, 1.803],
      [322.21, -31.75],
      [328.55, -31.79, 1.935],
      [339.121, -31.85],
      [344.84, -31.97],
      [350.76, -32.13, eastGrade(350.76, -32.13)],
    ],
  ],
  ...[-31.632, -29.448].map((z) => [
    "E5 middle and south stair " + z,
    [
      [310.48, z, eastGrade(310.48, z)],
      [316.868, z, 1.803],
    ],
  ]),
  [
    "E5 Ring Road via E3 tower",
    [
      [315.324, 39.368, shopDatum],
      [302.883, 39.368, court],
      [300.211, 39.86, court],
      ...towerRoute,
    ],
  ],
  ["E5 crossing to E7 via south lounge", crossing],
  [
    "DC 2836B from Davis via E3 and E5 to the red stair in E7",
    [
      [232.369, -109.569, 4.23],
      [232.244, -102.06],
      [232.735, -100.191],
      [232.719, -40.064],
      [231.973, -37.406],
      [231.928, -9.874],
      [231.952, -5.666],
      [234.865, -5.631],
      [234.808, 14.704, 4.23],
      ...shopLink,
      ...towerRoute.slice(4, -2),
      ...crossing,
    ],
  ],
  [
    "E5 second bridge opening",
    [
      [363.153, 17.24, l3],
      [365.846, 14.96],
      [367.581, 11.94],
      [368.124, 8.536],
      ...walk(
        [58.42, 1127, l3],
        [58.42, 1085, l3],
        [79, 1044, l3],
      ),
    ],
  ],
  [
    "E5 service lane under the bridge",
    [
      [317.92, 40.94, shopDatum],
      [317.12, 31.2, shopDatum],
      [313.9, 22.83, shopDatum],
    ],
  ],
  [
    "E5 Laurel Trail underpass",
    [
      [337.66, 14.24, eastGrade(337.66, 14.24)],
      [342.01, 30.971, eastGrade(342.01, 30.971)],
    ],
  ],

  ...[
    [566.87, 581.43],
    [610.053, 619.76],
    [645.463, 667.13],
  ].map(([approach, v]) => [
    "E5 west steps " + v,
    walk([-274, approach, 0], [14, approach, l2], [34, v, l2], [126, v, l2]),
  ]),
  [
    "E5 team overlook",
    walk([115, 591, l2], [165, 568], [250, 568], [251, 90, l2]),
  ],
  [
    "E5 atrium to event",
    walk([119, 590, l2], [171, 590], [354, 590], [377, 597], [451, 597, l2]),
  ],
  [
    "E5 upper lobby to computer wing",
    walk(
      [466, 661, l2],
      [401, 661],
      [379, 661],
      [345, 678],
      [345, 724],
      [345, 1017, l2],
    ),
  ],
  [
    "E5 black stairs 02 – 06",
    walk(
      [125, 622, l2],
      [236, 622, (l2 + l3) / 2],
      [351, 622, l3],
      [351, 667],
      [121, 667],
      [121, 622],
      [236, 622, (l3 + l4) / 2],
      [351, 622, l4],
      [351, 667],
      [121, 667],
      [121, 622],
      [236, 622, (l4 + l5) / 2],
      [351, 622, l5],
      [351, 667],
      [121, 667],
      [121, 622],
      [236, 622, (l5 + l6) / 2],
      [351, 622, l6],
      [453, 632, l6],
    ),
  ],
  [
    "E5 E3 approach to E7",
    walk(
      [82, 1080, l3],
      [82, 717],
      [119, 698],
      [119, 666],
      [355, 666],
      [528, 656, l3],
    ),
  ],
  ...[l3, l4, l5, l6].map((y, i) => [
    "E5 north passage to E7 " + (i + 3),
    walk([490, 171, y], [353, 171], [351, 640], [548, 640, y]),
  ]),
  ...[l3, l4, l5, l6].map((y, i) => [
    "E5 south passage to E7 " + (i + 3),
    walk([457, 984, y], [351, 984], [351, 640], [536, 640, y]),
  ]),
  ...[l4, l5].map((y, i) => [
    "E5 office ring " + (i + 4),
    walk(
      [222, 170, y],
      [120, 170],
      [120, 1025],
      [352, 1025],
      [352, 170],
      [222, 170, y],
    ),
  ]),
  [
    "E5 level six research wing",
    walk(
      [470, 168, l6],
      [214, 168],
      [214, 531],
      [120, 531],
      [120, 988],
      [350, 984],
      [502, 984, l6],
    ),
  ],
  [
    "PSE north to east",
    walk([552, -46, 0], [552, 201, l1], [530, 223], [530, 577], [1034, 577, 0]),
  ],
  [
    "PSE north doors to south court",
    walk(
      [520, 7, 0],
      [520, 375, l1],
      [523, 617],
      [582, 617],
      [582, 981],
      [468, 981],
      [468, 1066, 0],
    ),
  ],
  [
    "PSE east doors to north wing",
    walk([1028, 617, 0], [819, 617, l1], [819, 167], [575, 167], [544, 237]),
  ],
  [
    "PSE 1416 from south",
    walk(
      [468, 1083, 0],
      [468, 985, l1],
      [531, 985],
      [531, 951],
      [523, 903],
      [519, 777],
      [543, 777],
    ),
  ],
  [
    "PSE beneath first flight",
    walk([527, 516, l1], [468, 516], [468, 608], [694, 608]),
  ],
  [
    "PSE stair 01 – 07",
    walk(
      [485, 345, l1],
      [485, 572, l2],
      [511, 575, l2],
      [511, 483, (l2 + l3) / 2],
      [485, 483],
      [485, 638, l3],
      [485, 755, (l3 + l4) / 2],
      [511, 755],
      [511, 653, l4],
      [511, 544, (l4 + l5) / 2],
      [485, 544],
      [485, 648, l5],
      [485, 755, (l5 + l6) / 2],
      [511, 755],
      [511, 646, l6],
      [553, 646, l6],
      [553, 755, (l6 + l7) / 2],
      [579, 755],
      [579, 648, l7],
      // The doors from landing 7834 are offset from the last flight.
      [579, 629, l7],
      [645, 629, l7],
      [802, 648, l7],
    ),
  ],
  [
    "PSE pitch, event and Conrad",
    walk(
      [564, 89, l2],
      [564, 169],
      [448, 169],
      [448, 592],
      [512, 612],
      [493, 858],
      [493, 1024],
      [591, 1024],
      [591, 603],
      [739, 603],
      [739, 662],
      [879, 662],
      [879, 578],
      [821, 578],
    ),
  ],
  ...[l3, l4, l5, l6].map((y, i) => [
    "PSE north and south links " + (i + 3),
    walk(
      [453, 168, y],
      [659, 168],
      [659, 637],
      [688, 650],
      [688, 988],
      [455, 988, y],
    ),
  ]),
  [
    "PSE third floor lecture halls to E6 landing",
    walk(
      [456, 649, l3],
      [737, 649],
      [737, 617],
      [923, 617],
      [923, 86],
      [687, 86],
      [687, 484],
      [687, 620],
      [945, 620, l3],
    ),
  ],
];

import { e6Point, e6Levels, reflect6 } from "../src/woodbridge-floor.ts";
const [atrium, overlook, link, , upper] = e6Levels;
const halls6 = (reverse: boolean, ...points: number[][]) =>
  points.map(([u, v, h]) => [...e6Point(reflect6(u, reverse), v), h]);
const approach6 = halls6(
  false,
  [-744, 244],
  [117, 244, atrium],
  [286, 244, atrium],
  [355, 244],
  [1835, 244],
  [1866, 244, atrium],
  [2035, 244, atrium],
  [2627, 244],
);
engineeringRoutes.push(["E6 through 1801 and 1803", approach6]);
const e6Cross = [
  ...walk([537, 649, link], [735, 649], [735, 635], [969, 635, link]),
  [447.102, -31.793, link],
  [459.54, -30.776, link],
  ...halls6(
    false,
    [286, 244, link],
    [370, 244],
    [846, 244],
    [1668, 244],
    [1811, 261, link],
  ),
];
engineeringRoutes.push(["E6 bridge from E7 and class photographs", e6Cross]);
engineeringRoutes.push([
  "E6 through the atrium to the lift core",
  halls6(
    false,
    [350, 253, atrium],
    [414, 318],
    [821, 324],
    [823, 644],
    [1060, 642, atrium],
  ),
]);
engineeringRoutes.push([
  "E6 below bridge on the service road",
  [
    [444.85, -46, engineeringDatum],
    [445.35, -13, engineeringDatum],
  ],
]);
for (const reverse of [false, true]) {
  const hand = reverse ? "east" : "west";
  const stairs = [
    [351, 331, atrium],
    [351, 473, atrium],
    [244, 473, atrium],
  ];
  for (const y of e6Levels.slice(1))
    stairs.push([244, 651], [89, 651], [89, 473], [244, 473, y]);
  engineeringRoutes.push([
    "E6 " + hand + " stair to level 5",
    halls6(
      reverse,
      ...stairs,
      [357, 473, upper],
      [357, 228],
      [1410, 209, upper],
    ),
  ]);
  engineeringRoutes.push([
    "E6 " + hand + " stair to atrium overlook",
    halls6(
      reverse,
      ...stairs.slice(0, 7),
      [347, 473, overlook],
      [347, 328],
      [1810, 328, overlook],
    ),
  ]);
  if (reverse)
    engineeringRoutes.push([
      "DC 2836B to E6 and out through 1803",
      [
        ...shopLink,
        ...towerRoute.slice(4, -2),
        ...crossing,
        ...e6Cross.slice(1),
        ...halls6(
          true,
          [375, 473, link],
          ...stairs.slice(0, 11).reverse(),
          [349, 244, atrium],
          [110, 244],
          [0, 244],
        ),
      ],
    ]);
}

export const plazaApproach = [
  [461.135, 18.715, engineeringDatum],
  [461.368, 30.715],
  [475.919, 30.085],
  [476.017, 32.294, 2.398],
  [479.962, 32.154, 3.554],
  [480.126, 36.184, 3.554],
  [480.114, 43.67],
  [480.116, 56.346, 3.554],
];
engineeringRoutes.push([
  "E6 from the south crossing to the Plaza",
  plazaApproach,
]);
engineeringRoutes.push([
  "E6 walkway below the Plaza rail",
  [
    [398.518, 33.242],
    [419.6, 32.11],
    [444.07, 31.372],
    [464.663, 30.636],
    [479.178, 30.019],
    [503.81, 29.425],
    [525.01, 28.892],
    [542.56, 28.461],
  ],
]);
engineeringRoutes.push([
  "E6 step-free route around the end of the railing",
  [
    [416.34, 32.019],
    [415.66, 34.527],
    [416.199, 38.076],
    [417.927, 46.419],
    [418.454, 56.192],
  ],
]);
