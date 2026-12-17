import type { Player, Walls } from "./motion.ts";
import type { World } from "./world.ts";
import type { Group, Object3D } from "three";
import { Build } from "./build.ts";
import { floorWalls } from "./plan.ts";
import {
  mainLevel,
  union,
  flex,
  balcony,
  lounge,
  upperNorth,
  pacDoor,
  rim,
} from "./student-floor.ts";
import {
  marketplace,
  courtAccess,
  secondDeck,
  thirdDeck,
} from "./student-market.ts";
import { greatHall } from "./great-hall.ts";
import { foodCourt } from "./student-food.ts";
import { lowerLane } from "./student-basement.ts";
import { upperLevel, loungeOnThree, expansion } from "./student-expansion.ts";

export function installStudent(world: World) {
  const groups: { group: Group; labels: (number | Object3D)[][] }[] = [];
  const { walls } = world;
  const make = (
    name: string,
    y: number,
    lo: number,
    hi: number,
    build: (b: Build, world: World) => void,
    local = true,
  ) => {
    const b = new Build(Infinity);
    const layer = walls.between(lo, hi);
    b.walls = (local ? floorWalls(layer, union) : layer) as Walls;
    build(b, world);
    const group = b.finish();
    group.name = "SLC " + name;
    group.position.y = y;
    if (local) {
      const [x, z] = union.point(0, 0);
      group.rotation.y = union.angle;
      group.position.set(x, y, z);
    }
    const labels: (number | Object3D)[][] = [];
    for (const mesh of group.children) {
      if (mesh.userData.range) {
        const { x, z } = mesh.position;
        labels.push([mesh, ...(local ? union.point(x, z) : [x, z])]);
      }
    }
    world.group.add(group);
    groups.push({ group, labels });
  };
  make("Market", 0, -4, 11, (b) => {
    marketplace(b, walls);
    courtAccess(b);
  });
  make("Great Hall", mainLevel, -1.41, 2.72, greatHall);
  make("Brubakers", mainLevel, -1.41, 2.72, foodCourt);
  make("B", flex, -3.86, -1.23, lowerLane);
  make("2", balcony, 3.528, 6.11, upperLevel);
  make("3", lounge, 7.31, 11.5, loungeOnThree);
  make("PAC", 0, -0.344, 2.808, expansion, false);
  const high = walls.between(balcony - 0.82, upperNorth + 1.237);
  const local = (p: number[]) => union.point(...(p as [number]));
  rim(high, secondDeck.map(local), [
    pacDoor,
    { x: -18.448, z: -146.991, width: 4.037, angle: Math.PI * 0.5 },
    { x: -22.448, z: -158.328, width: 7.206, angle: Math.PI },
  ]);
  rim(walls.between(lounge - 0.917, lounge + 2.044), thirdDeck.map(local), []);
  return (p: Player) => {
    const old = (p.x + 61) ** 2 + (p.z + 116) ** 2;
    const north = (p.x + 29) ** 2 + (p.z + 179) ** 2;
    const market = (p.x + 48) ** 2 + (p.z + 132) ** 2;
    const visibility = [
      old < 114 ** 2 || north < 114 ** 2,
      old < 68 ** 2,
      market < 81 ** 2,
      market < 64 ** 2 && p.y < 6.21,
      market < 79 ** 2 && p.y > -0.6,
      market < 86 ** 2 && p.y > 1.26,
      north < 98 ** 2,
    ];
    groups.forEach(({ group, labels }, i) => {
      group.visible = visibility[i];
      if (group.visible)
        for (const [mesh, x, z] of labels)
          (mesh as Object3D).visible =
            ((x as number) - p.x) ** 2 + ((z as number) - p.z) ** 2 < 27 ** 2;
    });
  };
}
