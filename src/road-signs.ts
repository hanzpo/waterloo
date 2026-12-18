import type { Object3D } from "three";
import type { LoadedCampus } from "./mobile-campus.ts";
import type { StreetSign } from "./sign-list.ts";
import { game } from "./game.ts";
import { breakableSigns } from "./street-signs.ts";
import { tone } from "./tones.ts";

// The sound of a thin steel post that breaks.
function clang({ x, z }: StreetSign, speed: number) {
  const eye = game.camera.position;
  const near = 1 - Math.hypot(x - eye.x, z - eye.z) / 70;
  if (near <= 0) return;
  const loud = near * near * Math.min(1, 0.35 + speed / 30);
  tone(437, 0.5, 0.05 * loud, "triangle");
  tone(1163, 0.34, 0.028 * loud, "triangle");
  tone(2071, 0.2, 0.014 * loud);
}

// Another player's car knocked a sign down, now or `age` seconds ago.
export function signDown(id: string, way: number, speed: number, age: number) {
  const sign = game.signs.fell(id, way, speed, age);
  if (sign && !age) clang(sign, speed);
}

// Buildings and parts of the town come and go, so each one lists the signs
// it holds while it is in the scene.
export function installRoadSigns({
  buildings,
  shells,
  models,
}: Partial<LoadedCampus> & Pick<LoadedCampus, "buildings">) {
  const { world } = game;
  const signs = game.set(
    "signs",
    breakableSigns(world, (sign, hit) => {
      game.network.sign(hit);
      clang(sign, hit[2]);
    }),
  );
  signs.register(world.group, {
    skip: shells && new Set<Object3D>(buildings),
  });
  if (shells && models) {
    for (const shell of shells)
      signs.register(shell, { slack: 0.15, loose: false });
    for (const model of [
      ...buildings.filter((o) => !o.userData.detail),
      ...models(),
    ])
      signs.register(model);
  }
  Object.assign(world.city.on, {
    built(group, edges) {
      signs.claim(edges);
      signs.register(group);
    },
    dropped(group, edges) {
      signs.disown(edges);
      signs.release(group);
    },
  } satisfies typeof world.city.on);
}
