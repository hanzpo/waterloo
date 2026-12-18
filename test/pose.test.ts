import test from "node:test";
import assert from "node:assert/strict";
import {
  AnimationMixer,
  AnimationClip,
  Bone,
  Quaternion,
  QuaternionKeyframeTrack,
  Vector3,
} from "three";
import { poseSampler } from "../src/pose.ts";

test("repeated samples across loop seams never reveal bind pose or accumulate offsets", () => {
  const arm = new Bone();
  const mixer = new AnimationMixer(arm);
  const q = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 1.23);
  const track = new QuaternionKeyframeTrack(
    ".quaternion",
    [0, 0.5, 1],
    [...q, ...q, ...q],
  );
  const action = mixer.clipAction(new AnimationClip("walk", 1, [track])).play();
  const sample = poseSampler(mixer, { arm });
  for (let frame = 0; frame < 240; frame++) {
    sample(1 / 60);
    assert.ok(arm.quaternion.angleTo(q) < 0.001, "frame " + frame);
    arm.rotateX(-0.4);
  }
  assert.ok(action.time < 0.001 || action.time > 0.999);
});
