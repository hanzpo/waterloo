import type { Build } from "./build.ts";
// Both sides of the timber doors are seen on the walk through the narthex.
export function churchLeaf(leaf: Build, width: number, side: number) {
  const x = -side * width * 0.5;
  const latch = -side * (width - 0.152);
  const trim = 0x3e2f2a;
  const brass = 0xaa8958;
  const face = width - 0.016;
  const stile = 0.106;
  const field = face - 2 * stile;
  for (const end of [-1, 1])
    leaf.box(
      x + (end * (face - stile)) / 2,
      1.222,
      0,
      stile,
      2.419,
      0.091,
      trim,
    );
  for (const [y, h] of [
    [0.109, 0.193],
    [1.014, 0.111],
    [2.36, 0.143],
  ])
    leaf.box(x, y, 0, field, h, 0.091, trim);
  for (const [y, h] of [
    [0.582, 0.753],
    [1.679, 1.219],
  ])
    leaf.box(x, y, 0, field, h, 0.058, 0x594038);
  for (const f of [-1, 1]) {
    leaf.box(x, 0.11, f * 0.051, face - 0.05, 0.162, 0.011, 0x584a40);
    leaf.box(latch, 1.093, f * 0.052, 0.096, 0.479, 0.013, 0x6c5138);
    for (const y of [0.896, 1.298])
      leaf.box(latch, y, f * 0.086, 0.032, 0.032, 0.073, brass);
    leaf.box(latch, 1.097, f * 0.12, 0.033, 0.432, 0.032, brass);
  }
}
