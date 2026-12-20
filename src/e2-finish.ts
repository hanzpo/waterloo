import { own } from "./rho-own.ts";
import type { MeshStandardMaterial } from "three";
import type { SceneMesh } from "./types.ts";
// The hall lights are 3.23 m above the vinyl. A reflected ray that meets
// the wall before it reaches the ceiling cannot see a diffuser. This gives
// the long specular streak at eye height without a second view of the scene.
const reflection = own("hallFloor");

export function finishE2(
  mesh: SceneMesh,
  name: string,
  tx: Record<string, MeshStandardMaterial>,
) {
  if (
    name === "Engineering • waxed tile" ||
    name === "Engineering • gallery inset"
  ) {
    const inset = name === "Engineering • gallery inset";
    const finish = tx.terrazzo.clone();
    finish.normalScale.setScalar(0.045);
    finish.color.setRGB(
      ...((inset ? [0.293, 0.411, 0.532] : [1.725, 2.49, 2.984]) satisfies [
        number,
        number,
        number,
      ]),
    );
    finish.roughness = 0.372;
    finish.envMapIntensity = 0.153;
    if (!inset) finish.onBeforeCompile = reflection;
    mesh.material = finish;
  } else if (name === "E3 cream block") {
    mesh.material.color.set(0xa29c77);
  } else if (name === "Davis broadloom") {
    mesh.material = tx.broadloom.clone();
    mesh.material.color.setRGB(1.213, 1.197, 1.069);
  }
}
