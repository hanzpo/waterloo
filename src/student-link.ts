import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { third } from "./math-link.ts";
import { balcony, pathThree, spanWalls } from "./student-floor.ts";

export function studentLink(b: Build) {
  const { start, turn, end, north, south } = pathThree;
  spanWalls(b.walls);
  const p = [
    [start, north],
    [start, south],
    [turn, south],
    [turn, north],
  ];
  b.face(
    p.map(([x, z]) => [x, x === start ? balcony : third, z]),
    t.slateTile,
    p,
  );
  b.floor(
    [
      [turn, north],
      [end, north],
      [end, -140.493],
      [turn, -140.493],
    ],
    third,
    t.slateTile,
  );
  for (const x of [start, turn]) {
    b.box(
      x,
      (x === start ? balcony : third) + 0.002,
      -146.99,
      0.064,
      0.013,
      4.047,
      0x898d8e,
    );
  }
  for (const [x, y, z, a, text] of [
    [36.124, third, -140.684, Math.PI, "Mathematics & Computer    ←"],
    [36.124, third, -148.873, 0, "←    SLC   /   PAC"],
  ] satisfies [number, number, number, number, string][])
    b.sign(x, y + 2.525, z, 3.395, 0.364, a, text, "#242b31");
}
