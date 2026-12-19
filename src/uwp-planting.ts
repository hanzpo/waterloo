import type { Group, Object3D } from "three";
import type { SceneMesh, ParkedPose } from "./types.ts";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { World } from "./world.ts";
import { axes } from "./plan.ts";
import { courtArrivals } from "./uwp-court-floor.ts";
import { towerFrame } from "./uwp-floor.ts";

// Measurements along the Eby rail. The taller grasses frame the left
// approach and lower beds leave the bench and accessible walk clear.
const entry = (u: number, v: number) => towerFrame.point(u - 0.101, v + 0.463);

export function towerShrubs(
  world: World,
  hazel: { scene: Object3D },
  placeCopies: (
    world: World,
    model: { scene: Object3D },
    poses: ParkedPose[],
    length: number,
    axis?: string,
    heightScale?: number,
  ) => Group,
) {
  const hedge = [
    [2.767, -17.384, 1.718, 1.423],
    [3.792, -17.067, 0.453, 1.266],
    [6.577, -17.182, 2.762, 1.697],
    [7.531, -16.992, 0.318, 1.328],
    [-3.522, -16.91, 1.164, 1.127],
    [-6.881, -16.827, 2.797, 0.907],
    [-7.517, -16.97, 0.198, 0.936],
  ].map(([u, v, angle, width]): ParkedPose => [
    ...entry(u, v),
    angle,
    width,
    null,
    -0.116,
  ]);
  const planting = placeCopies(world, hazel, hedge, 1, "z", 1.058);
  for (const { material } of planting.children as SceneMesh[]) {
    material.color.setRGB(1.22, 1.16, 0.932);
    material.emissiveMap = material.map;
    material.emissive.copy(material.color).multiplyScalar(0.104);
  }
}

export function towerFlowers(
  set: (
    model: GLTF,
    width: number,
    points: number[][],
    range: number,
    tint?: [number, number, number],
  ) => void,
  sedge: GLTF,
  blooms: GLTF,
) {
  const rooted = (poses: number[][]) =>
    poses.map(([u, v, angle, size]) => [...entry(u, v), angle, size, -0.055]);
  set(
    sedge,
    1.195,
    rooted([
      [4.347, -17.262, 0.246, 1.316],
      [5.134, -17.276, 2.382, 1.456],
      [5.786, -16.956, -0.484, 1.188],
      [4.729, -17.793, 2.146, 1.071],
      [2.052, -17.91, 0.973, 0.644],
      [-2.256, -17.878, 1.313, 0.782],
      [-4.93, -16.812, 2.293, 0.503],
      [-6.049, -16.913, -0.382, 0.581],
    ]),
    55,
    [1.374, 1.194, 0.949],
  );
  set(
    blooms,
    1.12,
    rooted([
      [2.28, -18.206, -0.141, 0.913],
      [-2.805, -17.471, 1.745, 1.118],
      [-4.316, -17.164, 2.631, 0.942],
    ]),
    47,
  );
}

// Distances from the centre of each entrance to occupied hoop gaps.
export function courtCycles() {
  const poses: ParkedPose[] = [];
  for (const [id, centre, depth, offsets] of [
    ["WAN", 6.257, 1.106, [-0.637, 0.637]],
    ["WAS", 7.182, 1.137, [0.637]],
    ["WON", 6.302, 1.264, [-0.956, -0.319, 0.956]],
    ["WOS", 5.757, 1.128, [0, 0.637]],
    ["WIN", 4.052, 1.101, [-0.637, 0.637]],
    ["WIS", -6.397, 1.116, [-0.956, -0.319, 0.956]],
    ["WEN", -4.313, 1.174, [0]],
    ["WES", 5.883, 1.233, [-0.637, 0]],
  ] satisfies [string, number, number, number[]][]) {
    const door = courtArrivals.find((point) => point.id === id)!;
    const frame = axes(door.x, door.z, door.angle + Math.PI);
    for (const offset of offsets) {
      const i = poses.length;
      poses.push([
        ...frame.point(centre + offset, -depth),
        frame.angle + (i % 2 ? 0.033 : Math.PI - 0.047),
        0.971,
        [0x29282d, 0x384e55, 0x74382a, 0x20231e, 0x627786][i % 5],
        door.walkHeight + 0.012,
      ]);
    }
  }
  return poses;
}
