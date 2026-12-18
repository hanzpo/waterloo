import type { Group } from "three";
import type { DoorWith } from "./types.ts";
import { Build, textures as t } from "./build.ts";
import { hinges, hingedLeaves } from "./door-joinery.ts";

// Painted, mortise-and-tenon doors. The stiles run through the entire
// leaf and the six thin panels stop inside them, leaving each reveal clear.
export function museumDoor(pivot: Group, d: DoorWith<"clear">) {
  const frame = new Build(Infinity);
  const paint = d.y < 0 ? 0x923f31 : 0xe7e1d4;
  const jamb = (d.width - d.clear) * 0.5;
  for (const side of [-1, 1])
    frame.box(
      side * (d.width - jamb) * 0.5,
      1.096,
      0,
      jamb,
      2.192,
      0.126,
      paint,
    );
  frame.box(0, 2.153, 0, d.clear, 0.078, 0.126, paint);
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const leaf = new Build(Infinity);
    const bar = (
      x: number,
      y: number,
      a: number,
      b: number,
      depth: number,
      color = paint,
    ) => leaf.box(-side * x, y, 0, a, b, depth, color);
    for (const edge of [0.056, w - 0.056])
      bar(edge, 1.059, 0.112, 2.088, 0.067);
    bar(w * 0.5, 1.059, 0.087, 2.088, 0.067);
    const panel = (w - 0.311) * 0.5;
    for (const u of [0.112 + panel * 0.5, w - 0.112 - panel * 0.5]) {
      for (const [y, h] of [
        [0.101, 0.172],
        [0.934, 0.154],
        [1.736, 0.092],
        [2.055, 0.096],
      ])
        bar(u, y, panel, h, 0.067);
      for (const [lo, hi] of [
        [0.187, 0.857],
        [1.011, 1.69],
        [1.782, 2.007],
      ])
        bar(u, (lo + hi) * 0.5, panel, hi - lo, 0.031);
    }
    hinges(leaf, side, 1, 0, 2.11, 0x493831);
    for (const sign of [-1, 1]) {
      leaf.box(
        -side * (w - 0.068),
        1.012,
        0.043 * sign,
        0.065,
        0.192,
        0.019,
        0x46362a,
        0,
        0,
        0,
        t.zinc,
      );
      leaf.box(
        -side * (w - 0.068),
        1.045,
        0.083 * sign,
        0.051,
        0.048,
        0.064,
        0x372c25,
        0,
        0,
        0,
        t.zinc,
      );
    }
    return leaf.finish();
  });
}
