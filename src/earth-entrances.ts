import type { MeshStandardMaterial } from "three";
import type { Group } from "three";
import type { Door } from "./types.ts";
import { Build, textures as t } from "./build.ts";
import { hingedLeaves, rail } from "./door-joinery.ts";
import {
  flushPanel,
  fullLight,
  insetFrame,
  maple,
  panelSection,
  panicPair,
} from "./door-panels.ts";
import { visionGlass } from "./vision-glass.ts";

const mineLight = panelSection(0.658, 0.786, 0.409, 0.871);
const stairLight = panelSection(0.394, 0.707, 0.414, 0.877);
let clear: MeshStandardMaterial;

export function earthEntrance(pivot: Group, d: Door) {
  const mine = d.style === "mine",
    fire = d.style === "link",
    bronze = d.style === "bronze";
  const glass = d.internal
    ? t.insideGlass
    : (clear ??= visionGlass(t.atrium, "Science vision"));
  const high = mine ? 2.076 : 2.14;
  const colour = bronze ? 0x655749 : fire ? 0x787d7e : 0xb4b3ad;
  const frame = new Build(Infinity);
  insetFrame(frame, d, {
    high,
    colour,
    glass,
    crown: mine ? 2.204 : 2.493,
    backing: mine || fire ? 0xdfd9c9 : undefined,
    returnDepth: mine ? 0.132 : 0.163,
  });
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const x = -side * w * 0.5;
    let b: Build;
    if (mine || fire) {
      b = new Build(Infinity);
      flushPanel(
        b,
        side,
        w,
        0.013,
        high - 0.006,
        mine ? mineLight : stairLight,
        mine ? 0xdeb581 : 0xe0deda,
        mine ? maple() : t.zinc,
        0x57585a,
      );
      for (const sign of [-1, 1])
        rail(b, x, 0.108, 0.026 * sign, w - 0.02, 0.169, 0.005, colour);
    } else {
      b = fullLight(side, w, high, {
        colour,
        glass,
        stile: bronze ? 0.118 : 0.075,
        top: bronze ? 0.141 : 0.079,
        foot: bronze ? 0.239 : 0.147,
        label: !d.internal && side === -1,
      });
      if (bronze) rail(b, x, 0.899, 0, w - 0.175, 0.106, 0.049, colour);
    }
    panicPair(b, w, side);
    rail(b, -side * 0.238, high - 0.069, -0.059, 0.288, 0.078, 0.063, colour);
    return b.finish();
  });
}
