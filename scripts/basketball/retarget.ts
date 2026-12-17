import type { Bone, Object3D } from "three";
import { Euler, MathUtils, Quaternion, Vector3 } from "three";

// A bone of the capture subject. The root has no axis and no offset.
interface SourceBone {
  name: string;
  dof: string[];
  parent?: SourceBone | null;
  axis?: Quaternion;
  inverse?: Quaternion;
  offset?: Vector3;
}
interface Source {
  bones: Record<string, SourceBone>;
  order: SourceBone[];
}
type Triple = [x: number, y: number, z: number];
export type Frame = Record<string, number[]>;
type Solved = Record<string, { turn: Quaternion; end: Vector3 }>;
export interface Skeleton {
  bones: Record<string, Object3D>;
  order: Object3D[];
  bind: Map<Object3D, Quaternion>;
  place: Map<Object3D, Vector3>;
  leg: number;
  pelvis: Vector3;
}

const metres = 0.0254 / 0.45;
const { degToRad } = MathUtils;
const turn = (x: number, y: number, z: number) =>
  new Quaternion().setFromEuler(
    new Euler(degToRad(x), degToRad(y), degToRad(z), "ZYX"),
  );

export function parseSkeleton(text: string): Source {
  const bones: Record<string, SourceBone> = {
    root: { name: "root", dof: [], parent: null },
  };
  const [, data, tree] = text.split(/:bonedata|:hierarchy/);
  for (const block of data.split(/\bbegin\b/).slice(1)) {
    const get = (key: string) =>
      block.match(new RegExp("^\\s*" + key + "\\s+(.+)$", "m"))?.[1].trim();
    const axis = turn(
      ...(get("axis")!.split(/\s+/).slice(0, 3).map(Number) as Triple),
    );
    const name = get("name")!;
    bones[name] = {
      name,
      axis,
      inverse: axis.clone().invert(),
      offset: new Vector3(
        ...(get("direction")!.split(/\s+/).map(Number) as Triple),
      ).multiplyScalar(Number(get("length")) * metres),
      dof: get("dof")?.split(/\s+/) ?? [],
    };
  }
  const order = [bones.root];
  for (const line of tree.split("\n")) {
    const [parent, ...children] = line.trim().split(/\s+/);
    if (!bones[parent]) continue;
    for (const child of children) {
      bones[child].parent = bones[parent];
      order.push(bones[child]);
    }
  }
  return { bones, order };
}

export function parseMotion(text: string) {
  const frames: Frame[] = [];
  let frame: Frame | undefined;
  for (const line of text.split("\n")) {
    const words = line.trim().split(/\s+/);
    if (!words[0] || /^[#:]/.test(words[0])) continue;
    if (words.length === 1 && /^\d+$/.test(words[0])) frames.push((frame = {}));
    else if (frame) frame[words[0]] = words.slice(1).map(Number);
  }
  return frames;
}

export function solve({ order }: Source, frame: Frame) {
  const out: Solved = {};
  for (const bone of order) {
    if (!bone.parent) {
      const [x, y, z, a, b, c] = frame.root;
      out.root = {
        turn: turn(a, b, c),
        end: new Vector3(x, y, z).multiplyScalar(metres),
      };
      continue;
    }
    const angle: Record<string, number> = { rx: 0, ry: 0, rz: 0 };
    frame[bone.name]?.forEach((v, i) => (angle[bone.dof[i]] = v));
    const up = out[bone.parent.name];
    const local = turn(angle.rx, angle.ry, angle.rz)
      .premultiply(bone.axis!)
      .multiply(bone.inverse!);
    const world = up.turn.clone().multiply(local);
    out[bone.name] = {
      turn: world,
      end: bone.offset!.clone().applyQuaternion(world).add(up.end),
    };
  }
  return out;
}

const sources: Record<string, string> = {
  hips: "root",
  spine: "lowerback",
  spine1: "upperback",
  chest: "thorax",
  neck: "lowerneck",
  head: "head",
};
for (const s of ["L", "R"]) {
  const l = s.toLowerCase();
  Object.assign(sources, {
    ["shoulder_" + s]: l + "clavicle",
    ["upperarm_" + s]: l + "humerus",
    ["forearm_" + s]: l + "radius",
    ["hand_" + s]: l + "hand",
    ["thigh_" + s]: l + "femur",
    ["calf_" + s]: l + "tibia",
    ["foot_" + s]: l + "foot",
    ["toe_" + s]: l + "toes",
  });
}
const tips: Record<string, string> = {};
for (const s of ["L", "R"])
  Object.assign(tips, {
    ["upperarm_" + s]: "forearm_" + s,
    ["forearm_" + s]: "hand_" + s,
    ["hand_" + s]: "middle_01_" + s,
    ["thigh_" + s]: "calf_" + s,
    ["calf_" + s]: "foot_" + s,
  });

const at = (o: Object3D) => o.getWorldPosition(new Vector3());
const facing = (o: Object3D) => o.getWorldQuaternion(new Quaternion());

// Read the bind pose once. Every CMU subject shares the same rest axes.
export function rig(root: Object3D, bones: Record<string, Object3D>): Skeleton {
  root.updateMatrixWorld(true);
  const order: Object3D[] = [];
  (function visit(b: Object3D) {
    order.push(b);
    for (const c of b.children) if ((c as Bone).isBone) visit(c);
  })(bones.hips);
  const bind = new Map(order.map((b) => [b, facing(b)]));
  const place = new Map(order.map((b) => [b, at(b)]));
  const leg =
    place.get(bones.thigh_L)!.distanceTo(place.get(bones.calf_L)!) +
    place.get(bones.calf_L)!.distanceTo(place.get(bones.foot_L)!);
  const pelvis = place
    .get(bones.thigh_L)!
    .clone()
    .add(place.get(bones.thigh_R)!)
    .multiplyScalar(0.5)
    .sub(place.get(bones.hips)!);
  return { bones, order, bind, place, leg, pelvis };
}

export function retargeter(rig: Skeleton, skeleton: Source) {
  const { bones, order, bind, place, leg, pelvis } = rig;
  const s = skeleton.bones;
  const scale = leg / (s.lfemur.offset!.length() + s.ltibia.offset!.length());
  const rest = new Map<Object3D, Quaternion>();
  for (const b of order) {
    const from = sources[b.name];
    if (!from) continue;
    const q = bind.get(b)!.clone();
    const tip = tips[b.name];
    if (tip)
      q.premultiply(
        new Quaternion().setFromUnitVectors(
          place.get(bones[tip])!.clone().sub(place.get(b)!).normalize(),
          s[from].offset!.clone().normalize(),
        ),
      );
    if (/^(upperarm|forearm)_/.test(b.name)) {
      // Face the inside of the elbow the way the captured elbow folds.
      const side = b.name.slice(-1);
      const radius = s[side.toLowerCase() + "radius"];
      const axis = s[from].offset!.clone().normalize();
      const fold = new Vector3(1, 0, 0)
        .applyQuaternion(radius.axis!)
        .cross(axis)
        .normalize();
      const angle = Math.atan2(
        new Vector3(0, 0, 1).cross(fold).dot(axis),
        fold.z,
      );
      q.premultiply(
        new Quaternion().setFromAxisAngle(
          axis,
          b.name.startsWith("upperarm") ? angle : angle / 2,
        ),
      );
    }
    if (b.name.startsWith("hand_")) {
      const side = b.name.slice(-1);
      const lift = q.clone().multiply(bind.get(b)!.clone().invert());
      const across = place
        .get(bones["index_01_" + side])!
        .clone()
        .sub(place.get(bones["pinky_01_" + side])!)
        .applyQuaternion(lift);
      const axis = s[from].offset!.clone().normalize();
      across.addScaledVector(axis, -across.dot(axis)).normalize();
      const want = new Vector3(0, 0, 1);
      const angle = Math.atan2(
        across.clone().cross(want).dot(axis),
        across.dot(want),
      );
      q.premultiply(new Quaternion().setFromAxisAngle(axis, angle));
    }
    rest.set(b, q);
  }
  const parent = new Quaternion(),
    middle = new Vector3();
  return (frame: Frame) => {
    const pose = solve(skeleton, frame);
    middle
      .copy(pose.lhipjoint.end)
      .add(pose.rhipjoint.end)
      .multiplyScalar(0.5 * scale)
      .sub(pelvis.clone().applyQuaternion(pose.root.turn));
    bones.hips.parent!.updateWorldMatrix(true, false);
    bones.hips.position.copy(bones.hips.parent!.worldToLocal(middle));
    const world = new Map<Object3D, Quaternion>();
    for (const b of order) {
      const from = sources[b.name];
      const up = world.get(b.parent!) ?? b.parent!.getWorldQuaternion(parent);
      if (from) {
        const q = pose[from].turn.clone();
        if (from.endsWith("radius")) q.slerp(pose[from[0] + "wrist"].turn, 0.5);
        // CMU's two neck bones bend against each other. Ours is one bone.
        if (b === bones.neck)
          q.copy(pose.thorax.turn).slerp(pose.head.turn, 0.5);
        q.multiply(rest.get(b)!);
        b.quaternion.copy(up).invert().multiply(q);
        world.set(b, q);
      } else world.set(b, up.clone().multiply(b.quaternion));
    }
    return pose;
  };
}

// The capture floor is not exactly zero. Rest the lowest steady foot on it.
export function floorLevel(
  rig: Skeleton,
  apply: (frame: Frame) => unknown,
  frames: Frame[],
) {
  const { bones, place } = rig;
  const lows: number[] = [];
  const step = Math.max(1, Math.floor(frames.length / 150));
  for (let i = 0; i < frames.length; i += step) {
    apply(frames[i]);
    bones.hips.updateMatrixWorld(true);
    let low = Infinity;
    for (const name of ["foot_L", "foot_R", "toe_L", "toe_R"])
      low = Math.min(low, at(bones[name]).y - place.get(bones[name])!.y);
    lows.push(low);
  }
  lows.sort((a, b) => a - b);
  return lows[Math.floor(lows.length * 0.1)];
}
