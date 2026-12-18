import type { Group } from "three";
import type { DoorWith } from "./types.ts";
import { Build, textures as t } from "./build.ts";
import {
  rail,
  hinges,
  pull,
  exitBar,
  hingedLeaves,
  pane,
} from "./door-joinery.ts";

const dark = 0x182833,
  teal = 0x0c5948,
  kick = 0x969796;
// All seven public auditorium leaves swing towards the cross-corridors.
// The two on the smaller, glazed curve are entrances to the Fishbowl.
export function rotundaDoor(pivot: Group, d: DoorWith<"clear" | "name">) {
  const glass = d.rotunda === "1301",
    frame = glass ? teal : dark;
  const b = new Build(Infinity),
    col = (d.width - d.clear) / 2;
  for (const s of [-1, 1]) {
    rail(
      b,
      (s * (d.width - col)) / 2,
      1.063,
      0,
      col,
      2.126,
      glass ? 0.105 : 0.211,
      frame,
    );
    b.box((s * (d.clear - 0.013)) / 2, 1.06, -0.035, 0.013, 2.12, 0.022, dark);
  }
  b.box(0, 0.005, 0, d.clear, 0.01, 0.192, kick, 0, 0, 0, t.zinc);
  rail(b, 0, 2.155, 0, d.width, 0.058, glass ? 0.105 : 0.211, frame);
  if (glass) {
    pane(b, 0, 2.798, 0, d.width, 1.227, t.insideGlass);
    b.box(0, 3.543, 0, d.width, 0.262, 0.125, teal);
  } else {
    b.box(0, 2.995, 0, d.width, 1.622, 0.191, 0x24496a);
    b.box(0, 2.996, -0.109, d.width - 0.016, 1.621, 0.033, 0x595952);
    b.box(0, 2.282, -0.16, 0.36, 0.173, 0.095, dark);
    b.sign(0, 2.282, -0.21, 0.349, 0.158, Math.PI, "EXIT", "#096946");
  }
  b.box(0, 2.299, 0.106, 0.585, 0.175, 0.041, dark);
  b.sign(0, 2.299, 0.129, 0.567, 0.16, 0, d.name, "#121f2b");
  pivot.add(b.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const leaf = new Build(Infinity),
      x = (-side * w) / 2,
      latch = -side * (w - 0.087);
    if (glass) {
      for (const u of [-0.039, -w + 0.039])
        rail(leaf, u * side, 1.065, 0, 0.078, 2.101, 0.046, teal);
      for (const [y, h] of [
        [0.113, 0.197],
        [0.985, 0.089],
        [2.076, 0.079],
      ])
        rail(leaf, x, y, 0, w - 0.156, h, 0.046, teal);
      pane(leaf, x, 1.122, 0, w - 0.156, 1.834, t.insideGlass);
    } else {
      // Flush leaf with a narrow, recessed vision light by the latch.
      const face = 0x294d69,
        slit = -side * (w - 0.21),
        span = 0.153;
      for (const [u, width] of [
        [0, w - 0.21 - span / 2],
        [w - 0.21 + span / 2, 0.21 - span / 2],
      ])
        leaf.box(
          -side * (u + width / 2),
          1.066,
          0,
          width,
          2.1,
          0.045,
          face,
          0,
          0,
          0,
          t.painted,
        );
      for (const [y, h] of [
        [0.574, 1.116],
        [1.999, 0.234],
      ])
        leaf.box(slit, y, 0, span, h, 0.045, face, 0, 0, 0, t.painted);
      pane(leaf, slit, 1.507, 0, span, 0.75, t.insideGlass);
      for (const s of [-1, 1]) {
        leaf.box(slit + s * 0.076, 1.507, 0, 0.021, 0.77, 0.051, dark);
        leaf.box(slit, 1.507 + s * 0.375, 0, 0.131, 0.02, 0.051, dark);
      }
    }
    leaf.box(x, 0.115, -0.026, w - 0.022, 0.176, 0.005, kick, 0, 0, 0, t.zinc);
    hinges(leaf, side, 1, 0.015, 2.114, kick);
    pull(leaf, latch, 1.036, 1, kick, 0.315);
    exitBar(leaf, x, 0.978, w, side, -1);
    leaf.box(
      -side * 0.189,
      2.035,
      -0.056,
      0.256,
      0.066,
      0.067,
      0x535351,
      0,
      0,
      0,
      t.zinc,
    );
    return leaf.finish();
  });
}
