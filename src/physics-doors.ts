import type { Group } from "three";
import type { DoorWith } from "./types.ts";
import { need } from "./door-fields.ts";
import { Build, textures as t } from "./build.ts";
import {
  rail,
  pane,
  hingedLeaves,
  hinges,
  pull,
  exitBar,
} from "./door-joinery.ts";

const frost = 0xd7d7ce;
const silver = 0xa4a59c;
const seal = 0x32302d;
const height = 2.137;

export function physicsDoor(pivot: Group, d: DoorWith<"clear">) {
  const frame = new Build(Infinity);
  const trim = (d.width - d.clear) / 2;
  const steel = d.style === "lobby" || d.style === "glazed";
  const finish = steel ? frost : 0x646466;
  for (const sign of [-1, 1]) {
    rail(
      frame,
      (sign * (d.width - trim)) / 2,
      height / 2,
      0,
      trim + 0.006,
      height,
      0.158,
      finish,
    );
    frame.box(
      sign * (d.clear * 0.5 - 0.006),
      1.061,
      -0.024,
      0.012,
      2.111,
      0.031,
      seal,
    );
  }
  if (d.banks) {
    const { post } = need(d, "post");
    for (let i = 1; i < d.banks; i++)
      rail(
        frame,
        (d.clear + post) * (i / d.banks - 0.5),
        height / 2,
        0,
        post,
        height,
        0.126,
        finish,
      );
  }
  rail(frame, 0, height + 0.032, 0, d.width, 0.064, 0.164, finish);
  frame.box(
    0,
    0.006,
    0,
    d.clear - 0.011,
    0.012,
    0.162,
    silver,
    0,
    0,
    0,
    t.zinc,
  );
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const leaf = new Build(Infinity);
    const mid = (-side * w) / 2;
    const local = (from: number, to: number, y: number, h: number, m: number) =>
      leaf.box((-side * (from + to)) / 2, y, 0, to - from, h, 0.048, m);
    const latch = -side * (w - 0.095);
    if (steel) {
      const st = 0.079;
      for (const u of [st / 2, w - st / 2])
        rail(leaf, -side * u, 1.072, 0, st, 2.104, 0.052, frost);
      for (const [y, h] of [
        [0.129, 0.217],
        [1.007, 0.113],
        [2.058, 0.132],
      ])
        rail(leaf, mid, y, 0, w - 2 * st, h, 0.052, frost);
      pane(leaf, mid, 0.594, 0, w - 2 * st, 0.716, t.insideGlass);
      pane(leaf, mid, 1.528, 0, w - 2 * st, 0.934, t.insideGlass);
    } else {
      // Recess the narrow vision light in the solid leaf. The latch
      // stile, not an opaque backing plane, closes the right side.
      const color = d.style === "grey" ? 0x7b807e : 0xa46f43;
      const start = w - 0.327,
        end = w - 0.153;
      local(0, start, 1.072, 2.104, color);
      local(end, w, 1.072, 2.104, color);
      local(start, end, 0.585, 1.13, color);
      local(start, end, 1.973, 0.302, color);
      for (const u of [start + 0.009, end - 0.009])
        rail(leaf, -side * u, 1.486, 0, 0.018, 0.668, 0.054, seal);
      for (const y of [1.159, 1.813])
        rail(
          leaf,
          (-side * (start + end)) / 2,
          y,
          0,
          0.139,
          0.018,
          0.054,
          seal,
        );
      pane(
        leaf,
        (-side * (start + end)) / 2,
        1.486,
        0,
        0.145,
        0.639,
        t.insideGlass,
      );
      for (const face of [1, -1])
        leaf.box(
          mid,
          0.124,
          face * 0.025,
          w - 0.021,
          0.183,
          0.003,
          silver,
          0,
          0,
          0,
          t.zinc,
        );
    }
    hinges(leaf, side, d.swing ?? 1, 0.02, 2.122, silver);
    leaf.box(-side * 0.172, 2.028, -0.054, 0.234, 0.069, 0.052, silver);
    if (d.style === "lobby" || !d.single) {
      pull(leaf, latch, 1.035, 1, 0xb9bbb4, 0.319);
      exitBar(leaf, mid, 1.015, w - 0.095, side);
    } else
      for (const face of [1, -1]) {
        leaf.box(latch, 1.015, 0.031 * face, 0.072, 0.186, 0.014, seal);
        leaf.box(latch, 1.027, 0.058 * face, 0.034, 0.036, 0.045, silver);
        leaf.box(
          latch + side * 0.052,
          1.027,
          0.086 * face,
          0.139,
          0.022,
          0.024,
          silver,
        );
      }
    return leaf.finish();
  });
}
