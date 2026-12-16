import { MathUtils, Quaternion, Vector3 } from "three";
import { ballRadius } from "./basketball-flight.js";

export function copyPose(to, from) {
  to.root.copy(from.root);
  to.ball.copy(from.ball);
  for (let i = 0; i < to.joints.length; i++) to.joints[i].copy(from.joints[i]);
  return to;
}

export function blendPose(pose, from, weight) {
  pose.root.lerp(from.root, weight);
  pose.ball.lerp(from.ball, weight);
  for (let i = 0; i < pose.joints.length; i++)
    pose.joints[i].slerp(from.joints[i], weight);
}

export function posePoints(markers) {
  const offset = new Vector3();
  return (out, pose, name) => {
    out.set(0, 0, 0);
    for (const marker of markers[name])
      out
        .add(offset.fromArray(marker, 1))
        .applyQuaternion(pose.joints[marker[0]]);
    return out.add(pose.root);
  };
}

export function basketballLibrary(buffer) {
  const offset = new DataView(buffer).getUint32(0, true);
  const { bones, moves, markers } = JSON.parse(
    new TextDecoder().decode(new Uint8Array(buffer, 4, offset - 4)),
  );
  const source = new Int16Array(buffer, offset);
  const stride = 6 + 4 * bones.length;
  const mirror = bones.map((b) =>
    bones.indexOf(b.replace(/_[LR]$/, (s) => (s === "_L" ? "_R" : "_L"))),
  );
  const clips = new Map();
  let cursor = 0;
  for (const m of moves) {
    m.duration = (m.count - 1) / m.fps;
    m.offset = cursor;
    cursor += stride * m.count;
    clips.set(m.id, m);
  }
  if (cursor !== source.length) throw Error("Incomplete basketball moves");
  const makePose = () => ({
    root: new Vector3(),
    ball: new Vector3(),
    joints: bones.map(() => new Quaternion()),
  });
  const a = new Vector3(),
    b = new Vector3(),
    other = new Quaternion(),
    rotation = new Quaternion();
  const up = new Vector3(0, 1, 0);
  function read(q, i, s) {
    q.set(
      source[i],
      s * source[i + 1],
      s * source[i + 2],
      source[i + 3],
    ).normalize();
    return q;
  }
  function sample(out, move, time, flipped = false, origin = null, angle = 0) {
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
  function bind(boneMap) {
    const order = bones.map((name) => boneMap[name]);
    return (pose) => {
      order[0].position.copy(pose.root);
      for (let i = 0; i < order.length; i++)
        order[i].quaternion.copy(pose.joints[i]);
    };
  }
  const point = posePoints(markers);
  return { clips, bones, makePose, sample, bind, point };
}

export async function loadBasketball() {
  const response = await fetch(new URL("./basketball.motion", import.meta.url));
  if (!response.ok)
    throw Error("Basketball motion download failed (" + response.status + ")");
  return basketballLibrary(await response.arrayBuffer());
}
