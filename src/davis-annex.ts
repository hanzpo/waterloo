import type { Build } from "./build.ts";
import { PI } from "./build.ts";
import { groundPoint, southPoint } from "./davis-south.ts";
import { officeFronts } from "./mc-office-fronts.ts";

// Door centres on the two distinct Plant Operations grids, measured
// along each corridor. The third number is the hinge on the drawing.
const first: [
  number,
  number,
  number,
  number,
  [number, string | null, number, string?][],
][] = [
  [
    520,
    1,
    134.6,
    681,
    [
      [298, null, -1, "pair"],
      [414, "1705", 1],
      [478, "1703B", -1, "pair"],
      [548, "1703", -1],
      [594, "1703A", 1],
    ],
  ],
  [
    577,
    -1,
    194,
    681,
    [
      [330, "1708", -1, "pair"],
      [538, "1704", -1, "pair"],
      [614, "1702", -1, "pair"],
    ],
  ],
];
const second: [number, number, number, number, [number, string, number][]][] = [
  // 2836D. Room 2730 is opposite 2733. The two runs end
  // independently where the corridor turns toward 2836.
  [
    160,
    1,
    166,
    541,
    [
      [181, "2727", -1],
      [289, "2731", -1],
      [369, "2733", 1],
      [477, "2737", 1],
    ],
  ],
  [
    196,
    -1,
    219,
    541,
    [
      [261, "2728", 1],
      [370, "2730", 1],
      [506, "2734", -1],
    ],
  ],
  // 2837 and the short continuation on the other side of 2836B.
  [
    620,
    1,
    141,
    614,
    [
      [152, "2703", -1],
      [233, "2705", 1],
      [262, "2707", -1],
      [342, "2709", 1],
      [369, "2711", -1],
      [451, "2713", 1],
      [478, "2715", -1],
      [558, "2717", 1],
    ],
  ],
  [
    658,
    -1,
    48.5,
    600,
    [
      [73, "2702", -1],
      [152, "2704", 1],
      [260, "2708", 1],
      [289, "2710", -1],
      [372, "2712", 1],
      [396, "2714", -1],
      [479, "2716", 1],
      [506, "2718", -1],
      [586, "2720", 1],
    ],
  ],
  [658, -1, 654, 719.6, [[692, "2724", 1]]],
];

function corridor(
  b: Build,
  at: (u: any, v: number) => [number, number],
  drawing:
    | [
        number,
        number,
        number,
        number,
        [number, string | null, number, (string | undefined)?][],
      ][]
    | [number, number, number, number, [number, string, number][]][],
  level: number,
  top: number,
  finish: { paint: number; frame: number; single: number; pair?: number },
) {
  const starts: any[] = [];
  for (const [u, face, v0, v1, doors] of drawing) {
    const [x, z] = at(u, v0),
      [, end] = at(u, v1);
    starts.push([
      x,
      null,
      (face * PI) / 2,
      z,
      end,
      doors.map(([v, room, hand, kind]) => [at(u, v)[1], room, hand, kind]),
    ]);
    // Cap the depth of each recess where the corridor meets a return.
    for (const edge of [z + 0.03, end - 0.03])
      b.box(
        x - face * 0.102,
        (level + top + 0.007) / 2,
        edge,
        0.203,
        top - level - 0.007,
        0.057,
        0xdedacf,
      );
  }
  officeFronts(b, starts, level, top, finish);
}
export function annexFrontages(b: Build) {
  corridor(b, groundPoint, first, 0.046, 3.897, {
    paint: 0x1e4267,
    frame: 0x2a373d,
    single: 0.992,
    pair: 1.851,
  });
  corridor(b, southPoint, second, 4.23, 8.058, {
    paint: 0xddd7cd,
    frame: 0xb8bbb6,
    single: 0.978,
  });
}
