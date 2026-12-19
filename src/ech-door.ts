import type { Group } from "three";
import type { DoorWith } from "./types.ts";
import { Build, textures as t } from "./build.ts";
import { hingedLeaves, pane, pull, exitBar } from "./door-joinery.ts";

// Painted steel pairs on the old workshop, glazed aluminium in the
// Phillip vestibule. Interior maple leaves share the recessed vision light.
const colours: Record<string, number> = {
  arts: 0xb42225,
  porch: 0xe4ae32,
  service: 0x616665,
  glass: 0xb1b5af,
  fire: 0x903a2e,
  timber: 0xb48558,
};
export function echDoor(pivot: Group, d: DoorWith<"clear" | "paint">) {
  const frame = new Build(Infinity);
  const paint = colours[d.paint];
  const metal = d.internal && d.paint !== "glass" ? 0x464849 : paint;
  for (const side of [-1, 1])
    frame.box(
      side * (d.clear * 0.5 + 0.027),
      1.066,
      0,
      0.056,
      2.132,
      0.166,
      metal,
    );
  frame.box(0, 2.166, 0, d.width, 0.068, 0.166, metal);
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const b = new Build(Infinity),
      mid = -side * w * 0.5;
    const glass = d.paint === "glass";
    const upper = glass ? 2.016 : 1.891;
    const sill = glass ? 0.175 : d.internal ? 0.861 : 1.113;
    const jamb = glass ? 0.085 : 0.146;
    const light = glass ? w - jamb * 2 : d.internal ? 0.188 : 0.456;
    const back = w - jamb - light;
    const bar = (x: number, y: number, width: number, height: number) =>
      b.box(x, y, 0, width, height, 0.053, paint);
    bar(mid, (sill + 0.016) * 0.5, w, sill - 0.016);
    bar(mid, (2.121 + upper) * 0.5, w, 2.121 - upper);
    const y = (upper + sill) * 0.5;
    bar(-side * back * 0.5, y, back, upper - sill);
    bar(-side * (w - jamb * 0.5), y, jamb, upper - sill);
    pane(
      b,
      -side * (back + light * 0.5),
      y,
      0,
      light,
      upper - sill,
      t.insideGlass,
    );
    if (glass) bar(mid, 1.048, w - 0.15, 0.094);
    if (d.internal && !glass) {
      for (const face of [-1, 1]) {
        b.box(
          -side * (w - 0.102),
          1.064,
          face * 0.039,
          0.066,
          0.207,
          0.031,
          0x686359,
        );
        b.box(
          -side * (w - 0.151),
          1.071,
          face * 0.077,
          0.155,
          0.031,
          0.048,
          0xb7b3aa,
        );
        b.box(mid, 0.105, face * 0.031, w - 0.021, 0.143, 0.011, 0x918e88);
      }
    } else {
      pull(b, -side * (w - 0.14), 1.011);
      exitBar(b, mid, 1.071, w, side);
    }
    return b.finish();
  });
}
