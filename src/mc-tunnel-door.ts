import type { Group } from "three";
import type { DoorWith } from "./types.ts";
import { Build, textures as t } from "./build.ts";
import { pull, hingedLeaves, hinges, rail } from "./door-joinery.ts";

// UW's route 3 film, approaching from Chemistry, resolves the light
// casing, plain leaves and the brushed vertical plates. The 2024
// mathNEWS account records the dark brown finish and small sign.
export function tunnelPair(pivot: Group, d: DoorWith<"clear">) {
  const frame = new Build(Infinity);
  const ivory = 0xd4cec1,
    metal = 0xbcb7aa;
  const jamb = (d.width - d.clear) / 2;
  for (const side of [-1, 1]) {
    const u = (side * (d.clear + jamb)) / 2;
    frame.box(u, 1.068, 0, jamb, 2.136, 0.186, ivory);
    for (const face of [-1, 1])
      rail(frame, u, 1.068, face * 0.097, jamb * 0.8, 2.136, 0.012, 0xe1ddcf);
    frame.box(
      (side * (d.clear - 0.013)) / 2,
      1.059,
      0.046,
      0.015,
      2.118,
      0.043,
      0xbab5ae,
    );
  }
  frame.box(0, 2.176, 0, d.width, 0.08, 0.192, ivory);
  frame.box(0, 2.392, 0, d.width + 0.027, 0.352, 0.152, 0xe6e2db);
  frame.box(0, 0.005, 0, d.clear, 0.009, 0.162, metal, 0, 0, 0, t.zinc);
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number) => {
    const leaf = new Build(Infinity);
    const c = (-side * w) / 2,
      handle = -side * (w - 0.098);
    leaf.box(c, 1.07, 0, w, 2.112, 0.046, 0x744432, 0, 0, 0, t.painted);
    for (const face of [-1, 1]) {
      leaf.box(
        handle,
        1.081,
        face * 0.025,
        0.112,
        0.397,
        0.009,
        metal,
        0,
        0,
        0,
        t.zinc,
      );
      leaf.box(
        c,
        0.116,
        face * 0.025,
        w - 0.023,
        0.174,
        0.008,
        0x89847a,
        0,
        0,
        0,
        t.zinc,
      );
    }
    pull(leaf, handle, 1.066, -1, metal, 0.262);
    hinges(leaf, side, -1, 0.014, 2.126, metal);
    leaf.box(-side * 0.29, 2.051, -0.056, 0.257, 0.074, 0.079, 0x443e37);
    leaf.box(
      -side * 0.166,
      2.091,
      -0.108,
      0.317,
      0.018,
      0.024,
      0x625c57,
      -side * 0.262,
    );
    if (side === 1)
      leaf.sign(
        c,
        1.573,
        0.029,
        0.191,
        0.108,
        0,
        "C2  ↓",
        "#f2ece2",
        "#28231d",
      );
    return leaf.finish();
  });
}
