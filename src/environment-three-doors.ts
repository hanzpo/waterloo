import type { Group } from "three";
import type { DoorWith } from "./types.ts";
import { Build, textures as t } from "./build.ts";
import { exitBar, hingedLeaves, hinges, pull } from "./door-joinery.ts";
import {
  flushPanel,
  fullLight,
  insetFrame,
  maple,
  panelSection,
} from "./door-panels.ts";
import { handle } from "./interior-jambs.ts";

// The room leaves have different vision lights from the two aluminium
// banks in the atrium. Heights are relative to the finished thresholds.
const stileLight = panelSection(0.648, 0.849, 0.455, 0.856);
const seminarLight = panelSection(0.122, 0.71, 0.418, 0.887);
const exitLight = panelSection(0.617, 0.82, 0.477, 0.827);
const alloy = 0xb6b9b8;
export function ev3Entrance(pivot: Group, d: DoorWith<"clear">) {
  const frame = new Build(Infinity);
  const front = d.kind === "vestibule",
    terrace = d.kind === "terrace";
  const glass = front || terrace || d.kind === "cafe";
  const escape = d.kind === "exit";
  const high = front
    ? 2.248
    : terrace
      ? 2.089
      : glass
        ? 2.207
        : escape
          ? 2.148
          : 2.156;
  const colour = glass ? (front ? 0xb9bebd : 0x6b7378) : 0x616462;
  const crown = d.crown ?? 2.241;
  insetFrame(frame, d, {
    high,
    crown,
    colour,
    glass: t.insideGlass,
    backing: glass ? undefined : 0xdbd9cd,
  });
  if (front) {
    // Narrow channels either side of the overhead door operator and
    // a raised aluminium lip along the flush stone threshold.
    frame.box(
      0,
      0.009,
      0,
      d.clear + 0.077,
      0.016,
      0.224,
      0x8a8b87,
      0,
      0,
      0,
      t.zinc,
    );
    if (d.internal) {
      frame.box(0, 2.454, -0.031, 0.451, 0.18, 0.107, 0x3a3a39);
      frame.sign(0, 2.455, -0.089, 0.357, 0.138, Math.PI, "EXIT", "#a31a20");
    }
  }
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const leaf = glass
      ? fullLight(side, w, high, {
          colour,
          glass: t.insideGlass,
          stile: front ? 0.087 : 0.076,
          top: 0.115,
          foot: front ? 0.171 : 0.125,
          label: d.assist && side === -1,
        })
      : new Build(Infinity);
    const latch = -side * (w - 0.077);
    if (!glass) {
      flushPanel(
        leaf,
        side,
        w,
        0.014,
        high - 0.006,
        escape ? exitLight : d.kind === "lecture" ? stileLight : seminarLight,
        escape ? 0xb3ac97 : 0xe2b788,
        escape ? t.painted : maple(),
      );
      leaf.box(
        (-side * w) / 2,
        0.124,
        -0.026,
        w - 0.032,
        0.178,
        0.008,
        alloy,
        0,
        0,
        0,
        t.zinc,
      );
    }
    if (front || escape || d.kind === "lecture" || d.kind === "cafe") {
      pull(leaf, latch, 1.057, 1, alloy, 0.317);
      exitBar(leaf, (-side * w) / 2, 1.017, w, side, -1);
    } else
      for (const hand of [-1, 1])
        handle(
          leaf,
          latch,
          1.036,
          0.026 * hand,
          hand === 1 ? 0 : Math.PI,
          hand * side,
          alloy,
        );
    hinges(leaf, side, 1, 0.016, high - 0.006, alloy);
    return leaf.finish();
  });
}
