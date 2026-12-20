import type { LocalFinish } from "./rho-own.ts";
import type { SceneMesh } from "./types.ts";
// Level and colour changes are keyed to actual finishes in West.blend.
export function finishWest(o: SceneMesh, name: string, finish: LocalFinish) {
  if (name === "Linen lap boards") {
    finish(o.material, "westBoards");
  }
  if (name === "Apron broom finish" || name === "Curb aggregate") {
    finish(o.material, "westBroom");
  }
  if (name === "Pearl ceramic") {
    finish(o.material, "westCeramic");
  }

  if (name === "Black tea damask") {
    finish(o.material, "westDamask");
  }
  if (name === "Stacked white tile") {
    finish(o.material, "westTile");
  }
  if (["Basil", "Bottle leaf", "Rosemary", "Fern tips"].includes(name)) {
    o.material.side = 2;
    finish(o.material, "westLeaves");
  }
  if (name === "Dairy case") {
    o.material.emissive.set(0xfafcfa);
    o.material.emissiveIntensity = 0.287;
  }
}
