import { readFileSync } from "node:fs";
import { Vector3, Quaternion, MeshBasicMaterial } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { rig } from "./retarget.js";

export const up = new Vector3(0, 1, 0);
export const right = new Vector3(1, 0, 0);
export const front = new Vector3(0, 0, 1);
export const point = (b) => b.getWorldPosition(new Vector3());
export const rotation = (b) => b.getWorldQuaternion(new Quaternion());
export const yaw = (theta) => new Quaternion().setFromAxisAngle(up, theta);
export const unit = (a, b) => a.clone().sub(b).normalize();
export const mid = (a, b) => a.clone().lerp(b, 0.5);

export async function student() {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register((parser) => ({
    name: "rigOnly",
    beforeRoot() {
      parser.loadMaterial = async () => new MeshBasicMaterial();
    },
  }));
  const f = readFileSync(new URL("../../public/student.glb", import.meta.url));
  const { scene, animations } = await loader.parseAsync(
    f.buffer.slice(f.byteOffset, f.byteOffset + f.byteLength),
    "",
  );
  const bones = {};
  scene.traverse((b) => {
    if (b.isBone) bones[b.name] = b;
  });
  const body = rig(scene, bones);
  body.animations = animations;
  body.parts = body.order.filter((b) =>
    /^(hips|spine1?|chest|neck|head|(?:shoulder|upperarm|forearm|hand|thigh|calf|foot|toe)_[LR])$/.test(
      b.name,
    ),
  );
  const zero = body.parts.map((b) => b.quaternion.clone());
  body.reset = () => body.parts.forEach((b, i) => b.quaternion.copy(zero[i]));
  body.read = () => ({
    root: bones.hips.position.clone(),
    joints: body.parts.map((b) => b.quaternion.clone()),
  });
  body.write = (pose) => {
    bones.hips.position.copy(pose.root);
    body.parts.forEach((b, i) => b.quaternion.copy(pose.joints[i]));
    bones.hips.updateMatrixWorld(true);
  };
  return body;
}
