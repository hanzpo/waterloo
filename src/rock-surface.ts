import { own } from "./rho-own.ts";
import type { MeshStandardMaterial } from "three";

// Each pair of red pavers turns a quarter turn. Use the granular finish
// already in the C2 base course for the sand, wear and fine surface relief.
export function redPavers(concrete: MeshStandardMaterial) {
  const brick = concrete.clone();
  brick.name = "Break · basket weave";
  brick.color.setRGB(2.36, 0.739, 0.548);
  brick.normalScale.setScalar(0.54);
  brick.userData.scale = 1;
  brick.onBeforeCompile = own("redPavers");
  return brick;
}

// Panel UVs are centred at the plinth, in metres. Phase advances out from
// the point where the stream mesh meets the pool. Wind ruffles the far end
// much less than in the open creek. No extra scene pass or animation loop.
export function basinWater(source: MeshStandardMaterial) {
  const water = source.clone();
  water.name = "Break · basin";
  water.color.set(0x786a39);
  water.userData.scale = 1;
  water.roughness = 0.184;
  water.envMapIntensity = 1.148;
  water.onBeforeCompile = own("basin");
  return water;
}
