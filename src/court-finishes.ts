import type { LocalFinish } from "./rho-own.ts";
import type { SceneMesh } from "./types.ts";
// The shallow grooves on the blockwork continue around the corner of the
// high walk. Keep them in building space, independent of mesh pack order.
export function finishCourt(o: SceneMesh, name: string, finish: LocalFinish) {
  if (name === "Cabinet diffuser") {
    o.material.emissive.set(0xffcf66);
    o.material.emissiveIntensity = 0.86;
  }
  if (name === "Clay split blocks") finish(o.material, "courtBlock");
  if (name === "Hundreds and thousands") finish(o.material, "courtMosaic");
  if (
    [
      "Oiled ash",
      "Honey ash",
      "Amber ash",
      "Bandsawn cedar",
      "Kismet rail",
      "Buffet cherrywood",
      "Burnished teak",
      "Jasmine beech",
      "Tobacco stain",
      "Blond beech",
    ].includes(name)
  )
    finish(o.material, "courtTimber");
  if (name === "Cinnamon paint") finish(o.material, "courtPaint");
}
