import { Line3, MathUtils, Vector3 } from "three";
import { ballRadius } from "./basketball-flight.ts";
import { blendPose, type Library, type Pose } from "./basketball-motion.ts";

const { lerp, smoothstep } = MathUtils;
const constraints: [from: string, to: string, gap: number][] = [
  ["hips", "chest", 0.261],
  ["chest", "head", 0.219],
  ["thigh_L", "calf_L", 0.202],
  ["thigh_R", "calf_R", 0.202],
  ["calf_L", "foot_L", 0.171],
  ["calf_R", "foot_R", 0.171],
];

export function transition({ point }: Pick<Library, "point">) {
  const start = new Vector3(),
    finish = new Vector3(),
    palm = new Vector3();
  const surface = new Line3(),
    closest = new Vector3();
  function ground(pose: Pose) {
    return Math.min(
      point(palm, pose, "toe_L").y - 0.021,
      point(palm, pose, "toe_R").y - 0.021,
      point(palm, pose, "foot_L").y - 0.081,
      point(palm, pose, "foot_R").y - 0.081,
    );
  }
  function mixPose(
    pose: Pose,
    previous: Pose,
    ball: Vector3,
    before: Vector3,
    weight: number,
    mix = blendPose,
    ballWeight = weight,
  ) {
    const left = point(palm, previous, "middle_01_L").distanceToSquared(before);
    const right = point(palm, previous, "middle_01_R").distanceToSquared(
      before,
    );
    const side = left < right ? "middle_01_L" : "middle_01_R";
    start.subVectors(before, point(palm, previous, side));
    finish.subVectors(ball, point(palm, pose, side));
    const y = lerp(ground(pose), ground(previous), weight);
    mix(pose, previous, weight);
    const correction = mix === blendPose ? y - ground(pose) : 0;
    pose.root.y += correction;
    ball.lerp(before, ballWeight);
    ball.y += correction * smoothstep(ball.y, ballRadius, 0.32);
    // During a turn the palm follows an arc. Preserve its distance from
    // the ball until the hand actually lets go.
    const a = start.length(),
      b = finish.length();
    const touch = 1 - smoothstep(Math.max(a, b), 0.159, 0.285);
    if (touch > 0) {
      point(palm, pose, side);
      finish.lerp(start, weight).setLength(lerp(b, a, weight));
      ball.lerp(palm.add(finish), touch);
    }
    clear(pose, ball);
  }
  function clear(pose: Pose, ball: Vector3) {
    for (const [a, b, r] of constraints) {
      if (a === "hips") surface.start.copy(pose.root);
      else point(surface.start, pose, a);
      point(surface.end, pose, b);
      surface.closestPointToPoint(ball, true, closest);
      if (ball.distanceToSquared(closest) < r * r)
        ball.sub(closest).setLength(r).add(closest);
    }
    ball.y = Math.max(ballRadius, ball.y);
  }
  mixPose.ground = ground;
  mixPose.clear = clear;
  return mixPose;
}
