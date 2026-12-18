import type { repeatPanel } from "./repeat-panel.ts";
import type { Matrix4 } from "three";
import type { Build } from "./build.ts";
import { strip, teaRow } from "./west-plaza-floor.ts";
import { eastGrade } from "./east-grade.ts";
import { roadLine } from "./paving.ts";
import { parkOnSlope } from "./parking-grade.ts";
import { pen, tile, circle } from "./shop-panel.ts";
import { Vector3 } from "three";
const stalls = [
  [1, 8.111, 5.714, 3.109, 0x262633],
  [0, 10.891, 5.381, 0.029, 0xb1b6bc],
  [0, 16.313, 5.454, 3.157, 0x9eabae],
  [1, 21.741, 5.453, 3.147, 0x171a20],
  [1, 24.404, 5.721, 0.044, 0xececeb],
  [0, 27.319, 5.476, 3.079, 0x812725],
  [0, 29.874, 5.732, 3.214, 0xd6d6cc],
  [0, 35.298, 5.543, 0.061, 0xb4b6bd],
  [1, 37.942, 5.697, 3.171, 0xa7a7ac],
  [0, 51.547, 5.673, 3.123, 0x181b25],
  [1, 54.349, 5.536, 0.044, 0xe2e3e7],
  [0, 59.772, 5.614, 0.02, 0xb52429],
  [1, 65.121, 5.493, 3.166, 0x38373f],
  [0, 70.542, 5.702, 3.139, 0xbcbec7],
  [0, 73.216, 5.604, 3.111, 0xc9c7c4],
];
export function parkWest(
  parking: [number, number, number, number, number, number, Matrix4][][],
) {
  for (const [m, u, v, a, paint] of stalls)
    parkOnSlope(parking, m, ...strip.point(u, v), strip.angle + a, paint);
}
function access(g: CanvasRenderingContext2D, ink: string) {
  circle(g, 36, 19, 9, ink);
  pen(
    g,
    ink,
    "M36 25L39 55H64L74 77L83 73M38 41H55M26 44C2 59 20 97 47 83Q56 81 61 71",
    7.3,
  );
}
export function westPark(
  b: Build,
  panel: (
    u: number,
    y: number,
    v: number,
    w: number,
    h: number,
    a: number,
    dw: number,
    dh: number,
    draw: (g: CanvasRenderingContext2D) => void,
    res?: number,
  ) => ReturnType<typeof repeatPanel>,
) {
  const pt = strip.point;
  for (let i = 0; i <= 28; i++) {
    const u = 4.063 + 2.715 * i;
    roadLine(b, pt(u, 3.05), pt(u, 8.453), 0.041, 0.087, 0.007, 0xdca44a);
  }
  for (const u of [83.013, 85.956])
    roadLine(b, pt(u, 3.061), pt(u, 8.457), 0.041, 0.082, 0.007, 0xdeac46);
  panel(
    83.302,
    teaRow + 1.691,
    2.809,
    0.305,
    0.496,
    0,
    96,
    156,
    (g: CanvasRenderingContext2D) => {
      tile(g, 96, 156, "#f1ece1");
      pen(g, "#20529c", "M6 7H90V146H6Z");
      access(g, "#ffffff");
      pen(g, "#fff", "M16 120L32 113V118H64V113L80 120L64 127V122H32V127Z");
    },
    128,
  );
  for (const u of [81.569, 84.484]) {
    const [x, z] = pt(u, 6.671),
      y = eastGrade(x, z)!;
    const sign = panel(
      u,
      y + 0.05,
      6.671,
      1.466,
      1.457,
      0,
      97,
      97,
      (g: CanvasRenderingContext2D) => {
        tile(g, 97, 97, "#e5b04d");
        pen(g, "#2d68a0", "M4 4H93V93H4Z");
        access(g, "#e6b252");
      },
      192,
    );
    sign.rotateX(-Math.PI * 0.5);
    const dx = eastGrade(x - 0.5, z)! - eastGrade(x + 0.5, z)!,
      dz = eastGrade(x, z - 0.5)! - eastGrade(x, z + 0.5)!;
    sign.quaternion.premultiply(
      sign.quaternion
        .clone()
        .setFromUnitVectors(
          new Vector3(0, 1, 0),
          new Vector3(dx, 1, dz).normalize(),
        ),
    );
  }
  // Steel grates occupy the two low points of the service drive.
  for (const [u, v] of [
    [15.084, 9.735],
    [52.561, 9.529],
  ]) {
    const p = (i: number, k: number) => pt(u + i, v + k);
    for (const i of [-0.408, 0.408])
      roadLine(b, p(i, -0.336), p(i, 0.336), 0.046, 0.106, 0.023, 0x292827);
    for (let j = 0; j < 12; j++)
      roadLine(
        b,
        p(-0.359, j * 0.058 - 0.318),
        p(0.359, j * 0.058 - 0.318),
        0.049,
        0.033,
        0.027,
        0x33302f,
      );
  }
}
