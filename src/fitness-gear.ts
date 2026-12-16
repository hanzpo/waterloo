import type { SceneMesh } from "./types.ts";
import { cifCardio, cifStrength } from "./cif-kit.ts";
import { axes } from "./plan.ts";
import { Group, InstancedMesh, Matrix4 } from "three";
import { pacFrame } from "./pac.ts";
import { strength, aerobic } from "./fitness-kit.ts";

import { hFrame } from "./hallman-floor.ts";
import { conditioning, strengthTraining } from "./manulife.ts";

function fittings(
  file: string,
  kit:
    | {
        part: string;
        u: number;
        v: number;
        angle: number;
        width: number;
        depth: number;
        y: number;
      }[]
    | {
        part: string | number;
        u: string | number;
        v: string | number;
        angle: string | number;
        width: string | number;
        depth: string | number;
        y: number;
      }[],
  frame = pacFrame,
  center = [36.5, 1],
  radius = 45,
) {
  const [x, z] = frame.point(...(center as [number]));
  const [originX, originZ] = frame.point(0, 0);
  return {
    file,
    x,
    z,
    radius,
    minY: -3.57,
    install(scene: SceneMesh) {
      scene.updateMatrixWorld(true);
      const room = new Group();
      room.name = file;
      room.position.set(originX, 0, originZ);
      room.rotation.y = frame.angle;
      const transform = new Matrix4();
      for (const part of new Set(kit.map((item) => item.part))) {
        const mesh = scene.getObjectByName(part as any)!;
        const stations = kit.filter((item) => item.part === part);
        // The original geometry uses quantized local positions. Include
        // the unpacking transform exactly once on every linked copy.
        const batch = new InstancedMesh(
          (mesh as any).geometry,
          (mesh as any).material,
          stations.length,
        );
        batch.name = part as any;
        batch.material.fog = false;
        batch.receiveShadow = true;
        for (const [i, station] of stations.entries()) {
          transform
            .makeRotationY(station.angle as any)
            .setPosition(station.u as any, station.y, station.v as any);
          batch.setMatrixAt(i, transform.multiply(mesh.matrixWorld));
        }
        batch.computeBoundingBox();
        room.add(batch);
      }
      return room;
    },
  };
}
export const exerciseKits = [
  fittings("PAC-Cardio", aerobic),
  fittings("PAC-Strength", strength),
  fittings("PAC-Cardio", conditioning, hFrame, [-56.215, 4.335], 32),
  fittings("PAC-Strength", strengthTraining, hFrame, [-56.215, 4.335], 32),
  fittings("PAC-Cardio", cifCardio, axes(0, 0, 0), [-47, -578], 38),
  fittings("PAC-Strength", cifStrength, axes(0, 0, 0), [-47, -578], 38),
];
