import type { Car, CarModel } from "./types.ts";
import * as T from "three";
import { bodyPaint, carFinish } from "./car-model.ts";
import { mergeParts } from "./set-dressing.ts";

const solid = /^(paint_body|trim|tire)$/;

// Parked cars close to the camera, with a cabin behind clear glass. All the
// cars of one model share their draws, so a full row costs no more than one.
export function showroom(limit: number) {
  const group = new T.Group();
  group.name = "Parked car cabins";
  const sets = new Map<CarModel, T.InstancedMesh[]>();
  const color = new T.Color();
  function add(model: CarModel) {
    if (sets.has(model) || !model.scenes?.[2]) return;
    const meshes: T.InstancedMesh[] = [];
    const part = (
      geometry: T.BufferGeometry,
      material: T.MeshStandardMaterial,
      painted: boolean,
    ) => {
      const mesh = new T.InstancedMesh(geometry, material, limit);
      mesh.name = "Parked car " + material.name;
      mesh.userData.drawOnly = true;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      if (painted) {
        mesh.setColorAt(0, color.set(0xffffff));
        mesh.instanceColor!.setUsage(T.DynamicDrawUsage);
      }
      mesh.castShadow = solid.test(material.name);
      mesh.receiveShadow = true;
      mesh.raycast = () => {};
      mesh.count = 0;
      mesh.visible = false;
      meshes.push(mesh);
      group.add(mesh);
    };
    for (const { geometry, material } of mergeParts(model.scene)) {
      const mat = carFinish(material);
      if (mat.name === "glass")
        Object.assign(mat, {
          transparent: true,
          opacity: 0.38,
          depthWrite: false,
          forceSinglePass: true,
        });
      part(geometry, mat, bodyPaint(mat.name));
    }
    const cabin = model.scenes[2];
    cabin.updateMatrixWorld(true);
    for (const { geometry, material } of mergeParts(cabin))
      part(geometry, material, false);
    sets.set(model, meshes);
  }
  function show(cars: Car[], stand: (car: Car) => T.Matrix4) {
    for (const [model, meshes] of sets) {
      const mine = cars.filter((car: Car) => car.model === model);
      for (const mesh of meshes) {
        mine.forEach((car: Car, i: number) => {
          mesh.setMatrixAt(i, stand(car));
          if (mesh.instanceColor) mesh.setColorAt(i, color.set(car.paint));
        });
        mesh.count = mine.length;
        mesh.visible = mine.length > 0;
        if (!mine.length) continue;
        mesh.computeBoundingSphere();
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    }
  }
  return { group, add, show, has: (model: CarModel) => sets.has(model) };
}
