import type { Group } from "three";
import type { DoorWith } from "./types.ts";
import { Build, textures as t } from "./build.ts";
import {
  fullLight,
  flushPanel,
  insetFrame,
  panelSection,
  panicPair,
} from "./door-panels.ts";
import { hingedLeaves } from "./door-joinery.ts";

const finish = 0x353738;
const clearHeight = 2.14;
const slot = panelSection(0.692, 0.852, 0.155, 0.861);

// The doors at the back of reception are held open in both the 2025
// event walk and the architectural photographs. Each narrow lite cuts
// through its leaf. The push bar faces the turnstiles.
export function heldPair(b: Build, v: number) {
  const u = 37.91,
    y = 0.692;
  for (const side of [-1, 1]) {
    const jamb = v + side * 1.016;
    b.box(u, y + 1.083, jamb, 0.145, 2.165, 0.067, finish, 0, 0, 0, t.zinc);
    const leaf = new Build(Infinity);
    flushPanel(leaf, side, 0.977, 0.016, 2.14, slot, finish, t.painted);
    panicPair(leaf, 0.977, side, -1);
    const wood = leaf.finish();
    wood.position.set(u, y, v + side * 0.978);
    wood.rotation.y = Math.PI / 2 + side * 1.553;
    b.group.add(wood);
    // Closer bodies and articulated arms on the held-open pairs.
    b.box(
      u + 0.279,
      y + 2.063,
      jamb - side * 0.092,
      0.333,
      0.065,
      0.076,
      0x9d9891,
      0,
      0,
      0,
      t.zinc,
    );
    b.line(
      [u + 0.277, jamb - side * 0.097],
      [u + 0.202, jamb - side * 0.255],
      y + 2.132,
      0.02,
      0.023,
      finish,
    );
    b.line(
      [u + 0.202, jamb - side * 0.255],
      [u + 0.041, jamb - side * 0.354],
      y + 2.135,
      0.023,
      0.026,
      finish,
    );
    b.walls.add([u, jamb], [u + 0.979, jamb - side * 0.039], 0.047);
  }
  b.box(u, y + 2.177, v, 0.145, 0.074, 2.105, finish, 0, 0, 0, t.zinc);
  b.box(u, y + 2.548, v, 0.17, 0.666, 2.105, 0xeeeae2);
  b.box(u, y + 0.006, v, 0.145, 0.012, 1.962, 0xbbb6aa, 0, 0, 0, t.zinc);
}

// Three separate pairs on the cut-off corners, independent panic hardware
// and one fixed post between each pair. The tall transoms live on the GLB.
export function pacEntrance(pivot: Group, d: DoorWith<"clear">) {
  const frame = new Build(Infinity);
  insetFrame(frame, d, {
    colour: finish,
    high: clearHeight,
    crown: 2.224,
    glass: t.insideGlass,
  });
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w) => {
    const leaf = fullLight(side, w, clearHeight, {
      colour: finish,
      glass: t.insideGlass,
      stile: 0.082,
      foot: 0.201,
      top: 0.092,
    });
    panicPair(leaf, w, side);
    return leaf.finish();
  });
}
