import type { Lane } from "./types.ts";

import type { Player } from "./motion.ts";
import * as T from "three";
import { actorId } from "./appearance.ts";
import { serving } from "./davis-service.ts";
import { studentPack } from "./davis-pack.ts";
import { lineCapacity } from "./davis-line.ts";

export function davisCrowd(
  world: T.Group,
  camera: T.PerspectiveCamera,
  phone: boolean,
) {
  const group = new T.Group();
  group.name = "Davis Centre · coffee queue";
  world.add(group);
  const parts: T.InstancedMesh[] = [];
  const view = new T.Frustum();
  const matrix = new T.Matrix4();
  const bounds = new T.Sphere(new T.Vector3(), 1.138);
  const capacity = lineCapacity(phone);
  const cloth = [
    0x28303a, 0x242427, 0x7d4740, 0x395777, 0x59644f, 0xa47b52,
  ].map((c) => new T.Color(c));
  const jointsByBody = new WeakMap<
    object,
    { chest: T.Object3D; wrist: T.Object3D }
  >();
  const cupPin = new T.Matrix4()
    .makeRotationX(Math.PI / 2)
    .setPosition(-0.039, 0.086, -0.066);
  const cupMatrix = new T.Matrix4(),
    bagMatrix = new T.Matrix4();
  let ready = false,
    packs: T.InstancedMesh,
    cups: { mesh: T.InstancedMesh; local: T.Matrix4 }[];
  function instances(
    source: Pick<T.Mesh, "geometry" | "material" | "receiveShadow">,
  ) {
    const mesh = new T.InstancedMesh(
      source.geometry,
      source.material,
      capacity,
    );
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.receiveShadow = source.receiveShadow;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(mesh);
    parts.push(mesh);
    return mesh;
  }
  function reset() {
    ready = false;
    for (const mesh of parts) mesh.count = 0;
  }
  function inView(n: Player) {
    if (!ready) {
      camera.updateMatrixWorld();
      matrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      );
      view.setFromProjectionMatrix(
        matrix,
        camera.coordinateSystem,
        camera.reversedDepth,
      );
      ready = true;
    }
    bounds.center.set(n.x, n.y + 0.927, n.z);
    return view.intersectsSphere(bounds);
  }
  // The cup and the bag of one customer. The body is a normal actor.
  function add(n: Player, lane: Lane) {
    const root = n.object!;
    const look = n.appearance as number;
    const bag = lane.bag!;
    const cup = lane.cup && n.reach?.w! > 0.61;
    if (bag >= 0 || cup) {
      root.updateMatrixWorld();
      let limbs = jointsByBody.get(root);
      if (!limbs) {
        limbs = {
          chest: root.getObjectByName("chest")!,
          wrist: root.getObjectByName("hand_R")!,
        };
        jointsByBody.set(root, limbs);
      }
      if (bag >= 0) {
        packs ??= instances(studentPack());
        const size = actorId(look) === 1 ? 0.914 : 1;
        bagMatrix.makeScale(size, 1, size).premultiply(limbs.chest.matrixWorld);
        packs.setColorAt(packs.count, cloth[bag]);
        packs.setMatrixAt(packs.count++, bagMatrix);
      }
      if (cup) {
        if (!cups) {
          const hot = serving("hot");
          hot.updateMatrixWorld();
          cups = hot.children.map((m) => {
            const mesh = instances(m as T.Mesh);
            return { mesh, local: m.matrix };
          });
        }
        for (const { mesh, local } of cups) {
          cupMatrix
            .multiplyMatrices(limbs.wrist.matrixWorld, cupPin)
            .multiply(local);
          mesh.setMatrixAt(mesh.count++, cupMatrix);
        }
      }
    }
  }
  function finish() {
    let visible = false;
    for (const mesh of parts) {
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) continue;
      visible = true;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    group.visible = visible;
  }
  return {
    inView,
    add,
    reset,
    finish,
    hide() {
      group.visible = false;
    },
  };
}
