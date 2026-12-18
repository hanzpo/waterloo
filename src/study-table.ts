import type { Build } from "./build.ts";

const blue = 0x25616d,
  metal = 0x343c40,
  wood = 0xba8051;

export function studyTable(
  b: Build,
  layout: number[][],
  x: number,
  z: number,
  lab = false,
) {
  b.contact(x, z + 0.2, 3.91, 2.89, 0.012);
  b.box(x, 0.76, z, 2.4, 0.09, 1.28, wood);
  for (const s of [-1, 1]) {
    b.box(x + s, 0.37, z, 0.09, 0.74, 1.04, metal);
    b.box(x + s * 0.53, 0.47, z + 0.87, 0.51, 0.09, 0.52, blue);
    b.pole(x + s * 0.53, 0.22, z + 0.87, 0.085, 0.44, metal);
    b.box(x + s * 0.53, 0.73, z + 1.08, 0.5, 0.53, 0.074, blue);
    if (lab) {
      b.box(x + s * 0.55, 1.18, z - 0.18, 0.76, 0.47, 0.065, metal);
      b.box(x + s * 0.55, 1.18, z - 0.14, 0.68, 0.39, 0.01, 0x3772a0);
      b.box(x + s * 0.55, 0.92, z - 0.18, 0.07, 0.28, 0.07, metal);
      b.box(x + s * 0.55, 0.823, z + 0.21, 0.47, 0.025, 0.17, metal);
    }
  }
  layout.push([x, z + 0.2, 2.4, 1.7]);
  b.walls.rect(x, z + 0.2, 2.4, 1.7, false);
}
