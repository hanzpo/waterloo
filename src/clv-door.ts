import type { Group } from "three";
import type { DoorWith } from "./types.ts";
import { Build, textures as t } from "./build.ts";
import {
  cautionLabel,
  exitBar,
  hingedLeaves,
  hinges,
  pane,
  pull,
  rail,
} from "./door-joinery.ts";

export function lakeDoor(pivot: Group, d: DoorWith<"clear">) {
  const jamb = (d.width - d.clear) * 0.5;
  const finish = 0xd5d3ca;
  const frame = new Build(Infinity);
  for (const side of [-1, 1])
    rail(
      frame,
      side * (d.clear + jamb) * 0.5,
      1.22,
      0,
      jamb,
      2.44,
      0.165,
      finish,
    );
  frame.box(0, 2.505, 0, d.width, 0.13, 0.165, finish, 0, 0, 0, t.zinc);
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, width: number) => {
    const leaf = new Build(Infinity);
    const x = -side * width * 0.5;
    const edge = 0.087,
      span = width - 2 * edge;
    for (const u of [edge * 0.5, width - edge * 0.5])
      rail(leaf, -side * u, 1.224, 0, edge, 2.414, 0.073, finish);
    let bottom = 0.017;
    // The broad push rail, clear vision panel and narrow light above it
    // share a single opening all the way through the moving leaf.
    for (const [base, top] of [
      [0.017, 0.348],
      [0.952, 1.174],
      [1.92, 2.02],
      [2.284, 2.431],
    ]) {
      if (base > bottom)
        pane(
          leaf,
          x,
          (bottom + base) * 0.5,
          0,
          span,
          base - bottom,
          t.atrium,
          0x9badac,
        );
      rail(leaf, x, (base + top) * 0.5, 0, span, top - base, 0.071, finish);
      bottom = top;
    }
    if (side === 1) pane(leaf, x, 1.503, 0.01, 0.161, 0.201, cautionLabel());
    hinges(leaf, side, 1, 0.017, 2.431, 0x777779);
    pull(leaf, -side * (width - edge / 2), 1.044, 1, 0x77797a, 0.391);
    exitBar(leaf, x, 1.056, width, side);
    return leaf.finish();
  });
}
