import type { Door } from "./types.ts";
import type { Group } from "three";
import { Build, textures } from "./build.ts";
import {
  cautionLabel,
  exitBar,
  hingedLeaves,
  hinges,
  pane,
  pull,
  rail,
} from "./door-joinery.ts";

// The six fixed sidelights and transoms are part of the building. Leave room
// within each opening for both moving stiles and a narrow sweep at the sill.
export function grebelDoors(pivot: Group, door: Door) {
  const clear = door.width - 0.112;
  const white = 0xe3e3dd;
  const frame = new Build(Infinity);
  for (const side of [-1, 1]) {
    rail(
      frame,
      (side * (clear + 0.056)) / 2,
      1.222,
      0,
      0.056,
      2.444,
      0.106,
      white,
    );
  }
  rail(frame, 0, 2.49, 0, door.width, 0.092, 0.117, white);
  pivot.add(frame.finish());
  return hingedLeaves(pivot, door, { clear }, (side: number, width: number) => {
    const b = new Build(Infinity);
    const x = (-side * width) / 2;
    const inside = width - 0.134;
    for (const edge of [0.0335, width - 0.0335])
      rail(b, -side * edge, 1.226, 0, 0.067, 2.42, 0.066, white);
    for (const [y, h] of [
      [0.105, 0.178],
      [1.055, 0.09],
      [2.39, 0.092],
    ])
      rail(b, x, y, 0, inside, h, 0.066, white);
    for (const [y, h] of [
      [0.602, 0.816],
      [1.722, 1.244],
    ])
      pane(b, x, y, 0, inside, h, textures.insideGlass);
    b.box(-side * (width - 0.001), 1.226, 0, 0.005, 2.412, 0.061, 0x373537);
    pull(b, -side * (width - 0.038), 1.071, 1, 0xb5b6b3, 0.495);
    exitBar(b, x, 1.055, width, side);
    hinges(b, side, 1, 0.016, 2.436, 0xbdc1c2);
    if (door.y < 0 && side > 0)
      pane(b, x, 1.489, 0.003, 0.118, 0.1475, cautionLabel());
    return b.finish();
  });
}
