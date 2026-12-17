import { MathUtils } from "three";
import { sample } from "./handles.ts";
import { point, yaw } from "./rig.ts";
import type { BodyPose, Side, Student, Take } from "./rig.ts";

const { smoothstep, lerp } = MathUtils;
const arm = /^(shoulder|upperarm|forearm|hand)/;

function faceForward(body: Student, pose: BodyPose) {
  body.write(pose);
  const line = point(body.bones.thigh_L).sub(point(body.bones.thigh_R));
  pose.joints[0].premultiply(yaw(Math.atan2(line.z, line.x)));
  pose.root.set(0, pose.root.y, 0);
  return pose;
}

export function defense(body: Student, takes: Take[]) {
  const get = (id: string) => takes.find((t) => t.meta.id === id)!;
  const at = (clip: Take, t: number) => sample(clip.poses, t * clip.meta.fps);
  const guard = get("guard"),
    hold = get("hold");
  const fps = 60;
  function reach(side: Side): Take {
    const left = side === "L";
    const drive = get(left ? "102_28" : "102_26");
    const touch = left ? 101 : 169;
    const poses: BodyPose[] = [];
    for (let i = 0; i <= 44; i++) {
      const p = at(guard, (i + 19) / fps);
      const swipe = faceForward(body, sample(drive.poses, touch + i - 18));
      const w = smoothstep(i, 0, 16) * (1 - smoothstep(i, 19, 44));
      p.root.y = lerp(p.root.y, swipe.root.y, w * 0.63);
      p.joints.forEach((q, j) => {
        const name = body.parts[j].name;
        if (/^(thigh|calf|foot|toe)/.test(name)) return;
        q.slerp(
          swipe.joints[j],
          w * (arm.test(name) && name.endsWith(side) ? 1 : 0.44),
        );
      });
      poses.push(p);
    }
    return {
      meta: {
        id: "reach" + side,
        title: (left ? "Left" : "Right") + " hand steal",
        group: "Defense",
        fps,
        planted: true,
        defend: side,
      },
      poses,
    };
  }
  function jump(side?: Side): Take {
    const board = !side;
    const lift = get("insideLeft");
    const top = get(
      board ? "dunk" : side === "R" ? "insideRight" : "strideLeft",
    );
    const takeoff = 14 / fps,
      landing = 48 / fps;
    const poses: BodyPose[] = [];
    for (let i = 0; i <= 72; i++) {
      const time = i / fps;
      const phase = (time - takeoff) / (landing - takeoff);
      const legTime =
        lift.meta.takeoff! + phase * (lift.meta.landing! - lift.meta.takeoff!);
      const p = faceForward(body, at(lift, legTime));
      const source =
        top.meta.release! - Math.max(0, 31 - i) / fps - (board ? 0.07 : 0);
      const jump = faceForward(body, at(top, source));
      const ready = at(guard, time);
      const secure = board ? at(hold, time) : ready;
      const extend = smoothstep(i, 1, 22);
      const lower = smoothstep(i, 34, 60);
      if (phase > 0 && phase < 1)
        p.root.y +=
          4.905 *
          phase *
          (1 - phase) *
          ((landing - takeoff) ** 2 -
            (lift.meta.landing! - lift.meta.takeoff!) ** 2);
      p.joints.forEach((q, j) => {
        const name = body.parts[j].name;
        if (arm.test(name)) {
          q.copy(ready.joints[j]);
          if (!side || name.endsWith(side)) q.slerp(jump.joints[j], extend);
          else q.slerp(hold.poses[0].joints[j], extend * 0.48);
          q.slerp(secure.joints[j], lower);
        } else if (/^(head|neck|spine|chest)/.test(name))
          q.slerp(ready.joints[j], 0.5 * (1 - extend) + 0.63 * lower);
      });
      poses.push(p);
    }
    return {
      meta: {
        id: board ? "rebound" : "contest" + side,
        title: board
          ? "Two-hand rebound"
          : (side === "L" ? "Left" : "Right") + " hand contest",
        group: "Defense",
        fps,
        defend: side ?? "both",
        rebound: board,
        takeoff,
        landing,
      },
      poses,
    };
  }
  function scoop(): Take {
    const low = get("102_28"),
      reach = get("102_21");
    const poses: BodyPose[] = [];
    for (let i = 0; i <= 60; i++) {
      const p = faceForward(body, sample(low.poses, 60 + i - 23));
      const hands = faceForward(body, sample(reach.poses, 169 + i - 23));
      const target = at(hold, i / fps);
      const secure = smoothstep(i, 23, 58);
      p.root.y = lerp(target.root.y, p.root.y, 1.59 * (1 - secure));
      p.joints.forEach((q, j) => {
        const name = body.parts[j].name;
        if (arm.test(name)) q.copy(hands.joints[j]);
        else if (/^(spine|chest)/.test(name)) q.slerp(hands.joints[j], 0.48);
        q.slerp(target.joints[j], secure);
      });
      poses.push(p);
    }
    return {
      meta: {
        id: "scoop",
        title: "Recover a loose ball",
        group: "Defense",
        fps,
        receive: 23 / fps,
      },
      poses,
    };
  }
  return [reach("L"), reach("R"), jump("L"), jump("R"), jump(), scoop()];
}
