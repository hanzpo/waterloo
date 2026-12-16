import * as T from "three";
import { bodyPaint, carFinish, dimensions } from "./car-model.js";
import { mergeParts } from "./merge-parts.js";

const shady = /^(paint_body|trim)$/;
const color = new T.Color(),
  lit = new T.Color(2.4, 0.16, 0.09),
  dim = new T.Color(0.3, 0.02, 0.02);

// Cars in traffic away from the camera. All the cars of one model share
// their draws, so a full street costs no more than one car.
export function swarm(limit) {
  const group = new T.Group();
  group.name = "Traffic";
  const sets = new Map();
  const stand = new T.Matrix4(),
    scale = new T.Matrix4();
  function add(model) {
    const { center, size } = dimensions(model.scene);
    const far = model.scenes[1];
    far.updateMatrixWorld(true);
    const meshes = [];
    for (const { geometry, material } of mergeParts(far)) {
      if (material.name === "reverse") continue;
      const mat = carFinish(material);
      const lamp = /^light_rear/.test(mat.name),
        painted = bodyPaint(mat.name);
      if (lamp) {
        mat.emissiveIntensity = 0;
        mat.color.set(0xffffff);
      }
      const mesh = new T.InstancedMesh(geometry, mat, limit);
      mesh.name = "Traffic " + mat.name;
      mesh.userData.lamp = lamp;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      if (lamp || painted) {
        mesh.setColorAt(0, color.set(0xffffff));
        mesh.instanceColor.setUsage(T.DynamicDrawUsage);
      }
      mesh.castShadow = shady.test(mat.name);
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.raycast = () => {};
      mesh.count = 0;
      mesh.visible = false;
      meshes.push(mesh);
      group.add(mesh);
    }
    sets.set(model, { center, size, meshes });
  }
  function show(cars) {
    for (const [model, { center, size, meshes }] of sets) {
      let n = 0;
      for (const car of cars) {
        if (car.model !== model || n === limit) continue;
        stand.makeRotationY(car.angle);
        if (car.slope) stand.premultiply(car.slope);
        const k = car.length / size.z;
        stand.setPosition(car.x, car.y, car.z);
        stand.multiply(scale.makeScale(k, k, k));
        stand.multiply(scale.makeTranslation(-center.x, -center.y, -center.z));
        for (const mesh of meshes) {
          mesh.setMatrixAt(n, stand);
          if (mesh.userData.lamp) mesh.setColorAt(n, car.brake ? lit : dim);
          else if (mesh.instanceColor) mesh.setColorAt(n, color.set(car.paint));
        }
        n++;
      }
      for (const mesh of meshes) {
        mesh.count = n;
        mesh.visible = n > 0;
        if (!n) continue;
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
    }
  }
  return { group, add, show };
}
