import { own } from "./rho-own.ts";
import type { MeshStandardMaterial } from "three";
// View dependent interior mapping. Trace the window ray to the first wall of
// a virtual room so the jambs, ceiling lights and partitions have parallax.
export function glazing(material: MeshStandardMaterial) {
  material.onBeforeCompile = own("glazing");
}
