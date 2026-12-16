import type { Matrix4 } from "three";
import type { Walls } from "./motion.ts";
import { onPlan } from "./plan.ts";
import { physicsLevels, physicsOutline, physicsWalls } from "./physics-plan.ts";
import {
  inBox,
  physicsStairLevel,
  physicsStairWalls,
} from "./physics-stairs.ts";
import { physicsGrade } from "./physics-grade.ts";
const [g, two, three, four] = physicsLevels;

export const physicsUpper = [
  [155.984, 45.27],
  [177.63, 45.27],
  [177.63, 144.039],
  [180.917, 144.039],
  [180.917, 118.995],
  [192.473, 118.995],
  [192.473, 155.512],
  [180.917, 155.512],
  [180.917, 154.51],
  [177.63, 154.51],
  [177.63, 162.5],
  [155.984, 162.5],
  [155.984, 133.569],
  [152.436, 133.569],
  [152.436, 135.215],
  [108.563, 135.215],
  [108.563, 122.711],
  [152.436, 122.711],
  [152.436, 124.437],
  [155.984, 124.437],
];
export const physicsRoof = [161.934, 107.371, 170.385, 137.052];

export function physicsLevel(x: number, z: number, h: number | Matrix4 = 0) {
  if (x < 95 || x > 192.51 || z < 45.266 || z > 162.6) return;
  if (x >= 108.52 && z < 162.516) {
    // The Engineering 2 deck continues west through the east wall.
    if (x >= 191.35 && z >= 143.89 && z <= 146.44 && (h as number) > 5.6)
      return three;
    const stair = physicsStairLevel(x, z, h);
    if (stair !== undefined) return stair;
    if ((h as number) > 9.46 && inBox(x, z, physicsRoof)) return four;
    if ((h as number) > 1.69 && onPlan(x, z, physicsUpper))
      return (h as number) > 5.57 ? three : two;
    if (onPlan(x, z, physicsOutline)) return g;
  }
  return physicsGrade(x, z);
}
export function physicsLocation(x: number, z: number, y: number) {
  if (x < 108.48 || x > 192.51 || z < 45.27 || z > 162.51) return;
  if (x >= 191.35 && z >= 143.89 && z <= 146.44 && y > 5.62) return;
  if (physicsStairLevel(x, z, y) !== undefined) return "Physics · Stair";
  if (y > 9.47 && inBox(x, z, physicsRoof)) return "Physics · Fourth floor";
  if (y < 1.69) {
    if (!onPlan(x, z, physicsOutline)) return;
    if (x < 125.016 && x > 114.04 && z > 124.23) return "PHY 150";
    if (x < 143.692 && z < 116.142) return "PHY 145";
    if (x < 143.24 && x >= 125.012 && z > 127.64)
      return x < 132.314 ? "PHY 151" : "PHY 153 · Study room";
    if (x < 142.14 && x > 125.012) return "PHY 143 · Study lounge";
    if (x < 156.317 && x >= 142.141) return "Physics · Main lobby";
    return "Physics · First floor";
  }
  if (!onPlan(x, z, physicsUpper)) return;
  if (y > 5.57) {
    if (x > 180.917 && z > 143.932 && z < 146.34)
      return "PHY 3005 · Engineering 2 bridge";
    if (x > 167.161 && x < 177.63 && z > 132.748 && z < 143.963)
      return "PHY 313";
    return "Physics · Third floor";
  }
  if (x > 155.984 && x < 164.578 && z > 108.617 && z < 124.509)
    return "PHY 235 · Active learning";
  return "Physics · Second floor";
}

export function physicsPerimeter(walls: Walls) {
  for (const { across, y, at, start, end, gaps, thickness } of physicsWalls) {
    const side = walls.between(y - 0.57, y + 3.262);
    const point = (u: number) => (across ? [u, at] : [at, u]);
    let u = start;
    for (const d of gaps as any) {
      if (d.kind === "fixed") continue;
      const v = d.centre - d.width / 2;
      if (v - (u as number) > 0.002)
        side.add(point(u as number), point(v), thickness / 2);
      u = d.centre + d.width / 2;
    }
    if (end > u)
      side.add(point(u as number), point(end as number), thickness / 2);
  }
  const wall = walls.between(-1.1, 3.19);
  wall.poly(physicsOutline.slice(2, 8));
  wall.poly(physicsOutline.slice(8, 18));
  const hall = physicsOutline.findIndex(
    ([x, z]) => x === 129.67 && z === 117.17,
  );
  const wallEnd = physicsOutline.findIndex(
    ([x, z]) => x === 142.227 && z === 117.17,
  );
  wall.poly(physicsOutline.slice(hall, wallEnd + 1));
  // The balconies above the bicycle bays rest on piers, leaving a walk
  // under the two occupied floors. Do not fill this in as a solid wing.
  for (const x of [181.418, 184.962, 188.003, 192.149])
    wall.rect(x, 155.682, x > 183 && x < 190 ? 1.64 : 0.528, 0.413);
  for (const x of [132.117, 135.718, 139.4])
    wall.rect(x, 124.307, 0.329, 0.856);
  for (const z of [122.798, 128.457, 134.771, 141.303, 144.053, 146.329])
    wall.rect(181.418, z, 0.342, 0.352);
  physicsStairWalls(walls);
}
