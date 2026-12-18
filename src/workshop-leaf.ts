import type { Door } from "./types.ts";
import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
// Blue steel workshop doors. Offset the vision panel toward the latch so
// a pair has two small lights with a clear view through to the shop floor.
export function workshopLeaf(
  leaf: Build,
  door: Door,
  w: number,
  side: number,
  glass: MeshStandardMaterial,
) {
  const u = -side * (w - 0.291);
  const x = -side * w * 0.5;
  const blue = door.y > 5 ? 0x8f6a4a : 0x38618a;
  const steel = 0xa29e98;
  const h = door.y > 5 ? 0.265 : 1.139;
  leaf.box(x, h / 2, 0, w, h, 0.079, steel);
  leaf.box(x, (h + 1.382) / 2, 0, w, 1.382 - h, 0.076, blue);
  leaf.box(x, 2.123, 0, w, 0.626, 0.076, blue);
  leaf.box(-side * (w - 0.095), 1.596, 0, 0.19, 0.428, 0.076, blue);
  leaf.box((-side * (w - 0.392)) / 2, 1.596, 0, w - 0.392, 0.428, 0.076, blue);
  leaf.box(u, 1.596, 0, 0.208, 0.438, 0.024, 0xffffff, 0, 0, 0, glass);
  for (const f of [-1, 1]) {
    leaf.box(
      -side * (w - 0.13),
      1.021,
      f * 0.076,
      0.18,
      0.048,
      0.061,
      0x646461,
    );
    leaf.box(u, 1.841, f * 0.042, 0.23, 0.041, 0.014, steel);
  }
  if (door.y > 5 || side > 0) return;
  leaf.box(x, 2.134, 0.045, 0.48, 0.208, 0.013, 0xd2b459);
  leaf.box(x, 2.147, 0.054, 0.369, 0.018, 0.012, 0x433929);
  leaf.box(x + side * 0.095, 1.454, 0.044, 0.227, 0.322, 0.014, 0xe1dcd3);
  leaf.box(x + side * 0.095, 1.557, 0.053, 0.176, 0.027, 0.009, 0xa04d38);
}
