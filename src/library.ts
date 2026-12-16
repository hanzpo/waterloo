import type { Car } from "./types.ts";
import type { Walls } from "./motion.ts";
import type { World } from "./world.ts";
import type { Player } from "./motion.ts";
import type { Group, Object3D } from "three";
import { third } from "./library-journals.ts";
import { lower } from "./library-lower.ts";
import { foyer } from "./library-main.ts";
import { tower } from "./library-stacks.ts";
import { Build } from "./build.ts";
import { artsQuad, quadSurface } from "./arts-quad.ts";
import { peristyle } from "./library-terrace.ts";
import { libraryLift } from "./library-lift.ts";
import { levels, ground, wells } from "./library-floor.ts";
import { plate, cores, returns, registerStaircase } from "./library-core.ts";

export function installLibrary(world: World) {
  const groups: { group: Group; labels: Object3D[]; near: any }[] = [];
  const { walls } = world;
  const lift = libraryLift(world);
  function make(
    name: string,
    y: number,
    layer: Walls,
    near: any,
    build: (b: any) => void,
  ) {
    const b = new Build(Infinity);
    b.walls = layer;
    build(b);
    const group = b.finish();
    group.name = "LIB " + name;
    group.position.y = y;
    const labels = group.children.filter((o) => o.userData.range);
    world.group.add(group);
    groups.push({ group, labels, near });
  }
  make("Quad surface", 0, walls, () => true, quadSurface);
  make(
    "Arts Quad",
    0,
    walls.between(-1.61, 1.316),
    (p: Car, d: number) =>
      (p.x - 74) ** 2 + (p.z - 232) ** 2 < 133 ** 2 && p.y < 17,
    artsQuad,
  );
  make(
    "Patio",
    0,
    walls.between(-4.37, 3.69),
    (p: any, d: number) => d < 118 ** 2 && p.y < 10,
    peristyle,
  );
  for (const w of wells) registerStaircase(walls, w);
  for (let n = 1; n <= 10; n++) {
    const y = levels[n]!,
      next = levels[n + 1] ?? 34.564;
    // The acoustic tile follows the head of the windows over the
    // individual desks. The red canopy on 06 sits under a higher grid.
    const h =
      n === 3 ? 3.356 : n === 6 ? 2.926 : n >= 7 ? 2.659 : next - y - 0.307;
    const layer = walls.between(y - 1.456, next - 1.46);
    make(
      "Plate " + n,
      y,
      layer,
      (p: any, d: number) =>
        d < 119 ** 2 &&
        (Math.abs(p.y - y) < 8.67 || (p.y < 6.66 && [2, 3].includes(n))),
      (b: Build) => {
        plate(b, n, h);
        cores(b, n, h, lift);
      },
    );
    if (n === 1)
      make(
        "Lower",
        y,
        layer,
        (p: any, d: number) => d < 54 ** 2 && p.y < y + 2.249,
        (b: Build) => lower(b, world, h),
      );
    if (n === 2)
      make(
        "Foyer",
        y,
        layer,
        (p: any, d: number) => d < 71 ** 2 && p.y > y - 2.58 && p.y < y + 3.58,
        (b: Build) => foyer(b, world, h),
      );
    if (n === 3)
      make(
        "Journals",
        y,
        layer,
        (p: any, d: number) => d < 54 ** 2 && p.y > y - 1.91 && p.y < y + 2.15,
        (b: Build) => third(b, world, h),
      );
    if (n >= 6)
      make(
        "Stacks " + n,
        y,
        layer,
        (p: any, d: number) =>
          d < 58 ** 2 && p.y > y - 1.974 && p.y < y + 2.046,
        (b: Build) => tower(b, world, n, h),
      );
    if (n !== 10)
      make(
        "Stairs " + n,
        0,
        walls,
        (p: any, d: number) =>
          d < 54 ** 2 && p.y > y - 1.94 && p.y < next + 1.442,
        (b: Build) => {
          wells.forEach((w, k) => returns(b, w, k, n));
        },
      );
  }
  const update = (p: Player) => {
    const d = (p.x - 62.16) ** 2 + (p.z - 189.62) ** 2;
    for (const { group, labels, near } of groups) {
      group.visible = near(p, d);
      if (group.visible)
        for (const label of labels)
          label.visible =
            (label.position.x - p.x) ** 2 + (label.position.z - p.z) ** 2 <
            19.5 ** 2;
    }
  };
  return { update, lift };
}
