import type { Group, MeshStandardMaterial } from "three";
import type { DoorWith } from "./types.ts";
import { Build, textures as t } from "./build.ts";
import {
  vinyl,
  hingedLeaves,
  rail,
  pane,
  pull,
  hinges,
  exitBar,
} from "./door-joinery.ts";

// The notices occupy a cutout of the upper pane so the ink and the
// surrounding glass travel together with a single depth at the seam.
let notice: MeshStandardMaterial;
function postedPane(leaf: Build, center: number, width: number) {
  notice ??= vinyl(128, 160, (g) => {
    g.fillStyle = "#efefe3";
    g.fillRect(0, 0, 128, 160);
    g.fillStyle = "#20272a";
    g.fillRect(6, 6, 116, 39);
    g.fillStyle = "#f9c439";
    g.fillRect(6, 45, 116, 6);
    g.fillStyle = "#fffcf7";
    g.textAlign = "center";
    g.font = "bold 26px Arial";
    g.fillText("CIF", 64, 34);
    g.fillStyle = "#497879";
    g.fillRect(7, 59, 114, 41);
    g.fillStyle = "#fff";
    g.font = "bold 15px Arial";
    g.fillText("WELCOME", 64, 85);
    g.fillStyle = "#31585f";
    g.font = "bold 13px Arial";
    g.fillText("WATCARD", 64, 124);
    g.fillText("CHECK-IN", 64, 141);
  });
  const margin = (width - 0.448) / 2;
  for (const sign of [-1, 1])
    pane(
      leaf,
      center + (sign * (width - margin)) / 2,
      1.557,
      0,
      margin,
      0.94,
      t.insideGlass,
      0xbed2d3,
    );
  for (const y of [1.182, 1.932])
    pane(leaf, center, y, 0, 0.448, 0.19, t.insideGlass, 0xbed2d3);
  pane(leaf, center, 1.557, 0, 0.448, 0.56, notice);
}

// The lintel and the fanlight share the same reveal. Both leaf pairs
// hang from the fixed central post on the diagonal and rink entrances.
export function icefieldDoors(
  pivot: Group,
  d: DoorWith<"clear" | "banks" | "post">,
) {
  const frame = new Build(Infinity);
  const metal = d.dark ? 0x433d37 : 0xc7c7be;
  const width = (d.clear - d.post) / d.banks;
  for (const side of [-1, 1])
    rail(
      frame,
      side * (d.width / 2 - 0.0365),
      1.29,
      0,
      0.073,
      2.58,
      0.145,
      metal,
    );
  if (d.post) rail(frame, 0, 1.29, 0, d.post, 2.58, 0.145, metal);
  for (let j = 0; j < d.banks; j++) {
    const x = (width + d.post) * (j + 0.5 - d.banks / 2);
    rail(frame, x, 2.545, 0, width, 0.07, 0.142, metal);
    pane(frame, x, 2.374, 0, width, 0.272, t.insideGlass);
    rail(frame, x, 2.196, 0, width, 0.084, 0.142, metal);
  }
  pivot.add(frame.finish());
  return hingedLeaves(pivot, d, d, (side: number, w: number, bank) => {
    const leaf = new Build(Infinity),
      center = (-side * w) / 2;
    const paint = d.internal && !d.dark ? 0x848582 : metal;
    const sill = d.internal ? 0.369 : 0.246;
    rail(leaf, center, (sill + 0.012) / 2, 0, w, sill - 0.012, 0.055, paint);
    rail(leaf, center, 2.086, 0, w, 0.117, 0.055, paint);
    for (const offset of [0.045, w - 0.045])
      rail(
        leaf,
        -side * offset,
        (2.027 + sill) / 2,
        0,
        0.09,
        2.027 - sill,
        0.055,
        paint,
      );
    rail(leaf, center, 1.034, 0, w - 0.18, 0.107, 0.055, paint);
    for (const [lo, hi] of [
      [sill, 0.98],
      [1.087, 2.027],
    ]) {
      const posted =
        (d.name === "Main doors" && (bank ? side === 1 : side === -1)) ||
        (d.name === "Arena doors" && side === 1);
      if (posted && hi === 2.027) {
        postedPane(leaf, center, w - 0.18);
        continue;
      }
      pane(
        leaf,
        center,
        (lo + hi) / 2,
        0,
        w - 0.18,
        hi - lo,
        t.insideGlass,
        d.internal ? 0xf5f9fa : 0xbed2d3,
      );
    }
    hinges(leaf, side, 1, 0, 2.14, metal);
    pull(leaf, -side * (w - 0.056), 1.097);
    exitBar(leaf, center, 1.034, w, side);
    return leaf.finish();
  });
}
