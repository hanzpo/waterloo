import { MathUtils, Quaternion, Vector3, type Object3D } from "three";
import { ballRadius } from "./basketball-flight.ts";

export interface Pose {
  root: Vector3;
  ball: Vector3;
  joints: Quaternion[];
}

export type Side = "L" | "R";
export type Contact = [time: number, hand: Side];

// One recorded move. The scripts in scripts/basketball write the data.
export interface Clip {
  id: string;
  title: string;
  group: string;
  count: number;
  fps: number;
  duration: number;
  offset: number;
  ball?: boolean;
  held?: boolean;
  loop?: boolean | undefined;
  spin?: boolean;
  planted?: boolean;
  rebound?: boolean;
  left?: string;
  base?: string;
  defend?: string;
  speed?: number;
  facing?: number;
  sections?: number[];
}
// A dribble: each hand contact has its touch, and each bounce its impact.
export interface Dribble {
  contacts: Contact[];
  touch: [receive: number, push: number][];
  bounces: number[];
  impacts: number[];
  // How far a dribble walks.
  travel?: number;
}
export interface Timings {
  release: number;
  receive: number;
  takeoff: number;
  landing: number;
  finish: string | undefined;
  shootingHand: Side | undefined;
}
// A clip has the timings of its kind and none of the others.
type Only<K extends keyof Timings, O extends keyof Timings = never> = Pick<
  Timings,
  K
> &
  Partial<Pick<Timings, O>> & {
    [P in Exclude<keyof Timings, K | O>]?: undefined;
  };
export type Pass = Only<"release"> & { group: "Passing" };
export type Catch = Only<"receive">;
export type Shot = Only<
  "release" | "takeoff" | "landing",
  "finish" | "shootingHand"
> & { group: "Finishing" };
export type Jump = Only<"takeoff" | "landing">;
export type Move = Clip &
  (Dribble | { [P in keyof Dribble]?: undefined }) &
  (Pass | Catch | Shot | Jump | Only<never>);
export type Marker = [joint: number, x: number, y: number, z: number];
export type Library = ReturnType<typeof basketballLibrary>;

type Field = keyof Clip | keyof Timings;
function has<K extends Field>(
  move: Move,
  keys: K[],
): move is Move & Required<Pick<Clip & Timings, K>> {
  return keys.every((k) => move[k] !== undefined);
}

export function copyPose(to: Pose, from: Pose) {
  to.root.copy(from.root);
  to.ball.copy(from.ball);
  for (let i = 0; i < to.joints.length; i++) to.joints[i].copy(from.joints[i]);
  return to;
}

export function blendPose(pose: Pose, from: Pose, weight: number) {
  pose.root.lerp(from.root, weight);
  pose.ball.lerp(from.ball, weight);
  for (let i = 0; i < pose.joints.length; i++)
    pose.joints[i].slerp(from.joints[i], weight);
}

export function posePoints(markers: Record<string, Marker[]>) {
  const offset = new Vector3();
  return (out: Vector3, pose: Pose, name: string) => {
    out.set(0, 0, 0);
    for (const marker of markers[name])
      out
        .add(offset.fromArray(marker, 1))
        .applyQuaternion(pose.joints[marker[0]]);
    return out.add(pose.root);
  };
}

export function basketballLibrary(buffer: ArrayBuffer) {
  const offset = new DataView(buffer).getUint32(0, true);
  const {
    bones,
    moves,
    markers,
  }: {
    bones: string[];
    moves: Move[];
    markers: Record<string, Marker[]>;
  } = JSON.parse(
    new TextDecoder().decode(new Uint8Array(buffer, 4, offset - 4)),
  );
  const source = new Int16Array(buffer, offset);
  const stride = 6 + 4 * bones.length;
  const mirror = bones.map((b) =>
    bones.indexOf(b.replace(/_[LR]$/, (s) => (s === "_L" ? "_R" : "_L"))),
  );
  const clips = new Map<string, Move>();
  const catches = new Map<string, Move & Catch>();
  let cursor = 0;
  for (const m of moves) {
    m.duration = (m.count - 1) / m.fps;
    m.offset = cursor;
    cursor += stride * m.count;
    clips.set(m.id, m);
    if (m.receive !== undefined) catches.set(m.id, m);
  }
  if (cursor !== source.length) throw Error("Incomplete basketball moves");
  // Looks up a move once, at load, with fields that only some moves have.
  function clip<K extends Field>(id: string, ...keys: K[]) {
    const move = clips.get(id);
    if (move && has(move, keys)) return move;
    throw Error("Basketball move " + id + " has no " + keys.join(", "));
  }
  const makePose = (): Pose => ({
    root: new Vector3(),
    ball: new Vector3(),
    joints: bones.map(() => new Quaternion()),
  });
  const a = new Vector3(),
    b = new Vector3(),
    other = new Quaternion(),
    rotation = new Quaternion();
  const up = new Vector3(0, 1, 0);
  function read(q: Quaternion, i: number, s: number) {
    q.set(
      source[i],
      s * source[i + 1],
      s * source[i + 2],
      source[i + 3],
    ).normalize();
    return q;
  }
  function sample(
    out: Pose,
    move: Move,
    time: number,
    flipped = false,
    origin: Vector3 | null = null,
    angle = 0,
  ) {
    const frame = MathUtils.clamp(time * move.fps, 0, move.count - 1);
    const lo = Math.floor(frame),
      t = frame - lo;
    const start = move.offset + lo * stride,
      end = lo < move.count - 1 ? start + stride : start;
    const s = flipped ? -1 : 1;
    rotation.setFromAxisAngle(up, angle);
    for (let j = 0; j <= 3; j += 3) {
      a.fromArray(source, start + j);
      b.fromArray(source, end + j);
      const v = j === 0 ? out.root : out.ball;
      v.lerpVectors(a, b, t).multiplyScalar(0.001);
      v.x *= s;
      v.applyQuaternion(rotation);
      if (origin) v.add(origin);
    }
    if (move.bounces) {
      for (const time of move.bounces) {
        const impact = time * move.fps - lo;
        if (impact <= 0 || impact >= 1) continue;
        const y =
          t < impact
            ? MathUtils.lerp(0.001 * source[start + 4], ballRadius, t / impact)
            : MathUtils.lerp(
                ballRadius,
                0.001 * source[end + 4],
                (t - impact) / (1 - impact),
              );
        out.ball.y = y + (origin?.y ?? 0);
        break;
      }
    }
    for (let i = 0; i < bones.length; i++) {
      const index = 6 + 4 * (flipped ? mirror[i] : i);
      const q = read(out.joints[i], start + index, s);
      q.slerp(read(other, end + index, s), t);
    }
    out.joints[0].premultiply(rotation);
    return out;
  }
  function bind(boneMap: Record<string, Object3D>) {
    const order = bones.map((name) => boneMap[name]);
    return (pose: Pose) => {
      order[0].position.copy(pose.root);
      for (let i = 0; i < order.length; i++)
        order[i].quaternion.copy(pose.joints[i]);
    };
  }
  const point = posePoints(markers);
  return { clips, catches, clip, bones, makePose, sample, bind, point };
}

export async function loadBasketball() {
  const response = await fetch(new URL("./basketball.motion", import.meta.url));
  if (!response.ok)
    throw Error("Basketball motion download failed (" + response.status + ")");
  return basketballLibrary(await response.arrayBuffer());
}
