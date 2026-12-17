import { readFileSync } from "node:fs";
import type { AnimationClip, Bone, Object3D } from "three";
import { Vector3, Quaternion, MeshBasicMaterial } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { rig, type Skeleton } from "./retarget.ts";
import type {
  Clip,
  Dribble as Bounces,
  Move,
  Timings,
} from "../../src/basketball-motion.ts";

export type Side = "L" | "R";
export type Contact = [time: number, hand: Side];
export interface BodyPose {
  root: Vector3;
  joints: Quaternion[];
  ball?: Vector3 | undefined;
  // Where the head looks.
  heading?: number;
}
// A move while it is made. Any field can still be missing.
export type Meta = Pick<Move, "id" | "title" | "group" | "fps"> &
  Partial<Clip & Bounces & Timings>;
export interface Take {
  meta: Meta;
  poses: BodyPose[];
  contacts?: Contact[] | undefined;
  // The player holds the ball until this time.
  hold?: number | undefined;
  plants?: Plant[] | undefined;
  // The travel of the left foot in a pass.
  stride?: { forward: number; up: number }[] | undefined;
  step?: Vector3[];
}
export interface Dribble extends Take {
  contacts: Contact[];
}
export type Plant = [side: Side, start: number, end: number];
export interface Student extends Skeleton {
  animations: AnimationClip[];
  parts: Object3D[];
  reset(): void;
  read(): BodyPose;
  write(pose: BodyPose): void;
}

export const up = new Vector3(0, 1, 0);
export const right = new Vector3(1, 0, 0);
export const front = new Vector3(0, 0, 1);
export const point = (b: Object3D) => b.getWorldPosition(new Vector3());
export const rotation = (b: Object3D) => b.getWorldQuaternion(new Quaternion());
export const yaw = (theta: number) =>
  new Quaternion().setFromAxisAngle(up, theta);
export const unit = (a: Vector3, b: Vector3) => a.clone().sub(b).normalize();
export const mid = (a: Vector3, b: Vector3) => a.clone().lerp(b, 0.5);

export async function student() {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  loader.register((parser) => ({
    name: "rigOnly",
    beforeRoot() {
      parser.loadMaterial = async () => new MeshBasicMaterial();
      return null;
    },
  }));
  const f = readFileSync(new URL("../../public/student.glb", import.meta.url));
  const { scene, animations } = await loader.parseAsync(
    f.buffer.slice(f.byteOffset, f.byteOffset + f.byteLength),
    "",
  );
  const bones: Record<string, Object3D> = {};
  scene.traverse((b) => {
    if ((b as Object3D as Bone).isBone) bones[b.name] = b;
  });
  const body = rig(scene, bones) as Student;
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
