import type { Group } from "three";
import type { DoorWith } from "./types.ts";
import { Build, textures as t } from "./build.ts";
import { hingedLeaves } from "./door-joinery.ts";

// The moving panel and the court face of its jamb share one plane.
// The latch recess leaves the rebound surface free of projecting bars.
export function squashEntrance(pivot: Group, d: DoorWith<"clear" | "swing">) {
  const frame = new Build(Infinity);
  const strip = (d.width - d.clear) / 2;
  const depth = d.swing < 0 ? 0.144 : 0.122;
  const z = d.swing * (0.022 - depth / 2);
  const face = 0xdddcd5;
  for (const edge of [-1, 1]) {
    frame.box(
      edge * (d.clear + strip) * 0.5,
      1.048,
      z,
      strip,
      2.096,
      depth,
      face,
    );
    frame.box(
      edge * (d.clear - 0.01) * 0.5,
      1.048,
      -d.swing * 0.038,
      0.011,
      2.096,
      0.026,
      0x746e64,
    );
  }
  frame.box(0, 2.143, z, d.width, 0.094, depth, face);
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const leaf = new Build(Infinity);
    const latch = -side * (w - 0.092);
    leaf.box(
      (-side * w) / 2,
      1.051,
      0,
      w,
      2.074,
      0.044,
      0xf6f5ee,
      0,
      0,
      0,
      t.painted,
    );
    for (const k of [-1, 1]) {
      leaf.box(latch, 1.013, k * 0.023, 0.066, 0.134, 0.0025, 0x434345);
      leaf.box(latch, 1.013, k * 0.0249, 0.051, 0.118, 0.002, 0x232323);
      leaf.box(
        latch + side * 0.018,
        1.013,
        k * 0.026,
        0.012,
        0.101,
        0.0025,
        0x948f7e,
      );
    }
    return leaf.finish();
  });
}
