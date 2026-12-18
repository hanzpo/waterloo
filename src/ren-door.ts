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

// The masonry and transom stop at the opening. Keep the hinges, panes and
// closing edges together on the same two pivots used by door motion.
export function renisonDoor(pivot: Group, d: DoorWith<"clear" | "hardware">) {
  const jamb = (d.width - d.clear) * 0.5;
  const timber = d.kind === "chapel";
  const finish = timber ? 0x433e36 : d.hardware;
  const frame = new Build(Infinity);
  for (const side of [-1, 1]) {
    const u = (side * (d.clear + jamb)) / 2;
    rail(frame, u, 1.22, 0, jamb, 2.44, 0.165, finish);
  }
  frame.box(0, 2.506, 0, d.width, 0.132, 0.167, finish, 0, 0, 0, t.zinc);
  pivot.add(frame.finish());

  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const leaf = new Build(Infinity);
    const mid = (-side * w) / 2;
    if (timber) {
      // Tall, narrow lights through each oak leaf at St. Bede’s.
      const wood = (u: number, y: number, width: number, h: number) =>
        leaf.box(
          -side * u,
          y,
          0,
          width,
          h,
          0.052,
          0xb57943,
          0,
          0,
          0,
          t.painted,
        );
      const cut = 0.138;
      const stile = (w - cut) / 2;
      wood(w * 0.5, 0.172, w, 0.31);
      wood(w * 0.5, 2.317, w, 0.226);
      for (const u of [stile / 2, w - stile / 2]) wood(u, 1.2655, stile, 1.877);
      pane(leaf, mid, 1.2655, 0, cut, 1.877, t.insideGlass, 0x564938);
      for (const hand of [-1, 1])
        rail(leaf, mid + hand * 0.067, 1.2655, 0, 0.023, 1.877, 0.059, finish);
    } else {
      const stile = 0.078;
      for (const u of [stile / 2, w - stile / 2])
        leaf.box(
          -side * u,
          1.224,
          0,
          stile,
          2.414,
          0.062,
          finish,
          0,
          0,
          0,
          t.zinc,
        );
      const span = w - stile * 2;
      for (const [y, h] of [
        [0.157, 0.28],
        [1.044, 0.112],
        [2.378, 0.106],
      ])
        rail(leaf, mid, y, 0, span, h, 0.059, finish);
      const glass = d.internal ? t.insideGlass : t.atrium;
      pane(leaf, mid, 0.6425, 0, span, 0.691, glass, 0x91a29f);
      pane(leaf, mid, 1.7125, 0, span, 1.225, glass, 0x91a29f);
      // Luxton’s garden entrance has power doors facing Founders.
      if (d.kind === "power")
        pane(leaf, mid, 1.49, 0.008, 0.166, 0.207, cautionLabel());
    }
    hinges(leaf, side, 1, 0.021, 2.409, 0x7b7975);
    pull(
      leaf,
      -side * (w - (timber ? 0.125 : 0.044)),
      1.103,
      1,
      0x858782,
      0.426,
    );
    exitBar(leaf, mid, 1.045, w, side);
    return leaf.finish();
  });
}
