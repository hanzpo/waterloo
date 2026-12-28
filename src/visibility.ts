import { Vector3, type Object3D } from "three";
import { game, p } from "./game.ts";
import { level } from "./graphics.ts";
import { inDetailRange, mobileGraphics } from "./render-budget.ts";

// Range and detail belong to the player. An orbit can move the camera
// sixteen metres without a single step. Cull against the real camera
// separately, and keep the same model and caster through that turn.
export const focus = new Vector3();
const reach = level === "low" ? 0.7 : 1;
let ranged: Object3D[] = [],
  among = -1,
  age = 0;

export function refreshVisibility() {
  const { world } = game;
  focus.set(p.x, p.y + 1.36, p.z);
  world.visibility(focus, mobileGraphics);
  for (const group of world.details!) group(focus, mobileGraphics);
  // Most children have no range of their own. Look for new ones when the
  // group changes, and every two seconds in case one replaced another.
  const { children } = world.group;
  if (children.length !== among || ++age > 20) {
    among = children.length;
    age = 0;
    ranged = children.filter(
      (o) => o.userData.range && !o.userData.perInstance,
    );
  }
  for (const o of ranged)
    o.visible = inDetailRange(
      o.userData,
      focus,
      o.userData.rangeDistance ? 1 : reach,
    );
}
