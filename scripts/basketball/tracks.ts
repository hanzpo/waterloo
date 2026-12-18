import { readFileSync, writeFileSync } from "node:fs";
import { Vector3 } from "three";
import { basketballLibrary } from "../../src/basketball-motion.ts";
import type { Track } from "../../worker/basketball-tracks.ts";

// Export contact and travel data without shipping a skeleton to the Worker.
const data = readFileSync(
  new URL("../../src/basketball.motion", import.meta.url),
);
const lib = basketballLibrary(
  data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
);
const pose = lib.makePose();
const tracks: Record<string, Track> = {};
const round = (n: number) => Math.round(n * 1000) / 1000;
const point = new Vector3();
for (const id of [
  "idle",
  "sizeup",
  "protect",
  "hold",
  "walk",
  "idleL",
  "sizeupL",
  "protectL",
  "walkL",
  "runR",
  "runL",
  "driveR",
  "driveL",
  "runFree",
  "ready",
  "guard",
  "rebound",
  "contestL",
  "contestR",
  "reachL",
  "reachR",
  "102_11",
  "102_15",
  "102_14",
  "102_16",
  "102_31",
  "102_32",
  "slideL",
  "slideR",
  "retreat",
  "quick",
  "switch",
  "wrap",
  "split",
  "chest",
  "bounce",
  "overhead",
  "catch",
  "catchLow",
  "scoop",
  "catchLead",
  "catchTurn",
  "catchRun",
  "catchHigh",
  "jumper",
  "pullup",
  "layup",
  "strideLeft",
  "strideRight",
  "insideLeft",
  "insideRight",
  "turnShot",
  "dunk",
]) {
  const clip = lib.clips.get(id)!;
  const { duration, release, receive, takeoff, landing, contacts } = clip;
  const track: Track = (tracks[id] = {
    duration: round(duration),
    base: clip.base,
    left: clip.left,
    spin: clip.spin,
    finish: clip.finish,
    speed: clip.speed
      ? round(clip.speed)
      : clip.travel
        ? round(clip.travel / duration)
        : undefined,
    facing: clip.facing,
    release,
    receive,
    takeoff,
    landing,
    contacts: contacts?.map(([t, h]): [number, string] => [round(t), h]),
  });
  const at = (t: number) => lib.sample(pose, clip, t);
  if (clip.defend) {
    track.palm = [];
    for (let i = 0; i <= Math.ceil(duration * 30); i++) {
      const p = at(i / 30);
      if (clip.rebound) point.copy(p.ball);
      else lib.point(point, p, "middle_01_" + clip.defend);
      track.palm.push(
        Math.round(1000 * (point.x - p.root.x)),
        Math.round(1000 * point.y),
        Math.round(1000 * (point.z - p.root.z)),
      );
    }
  }
  if (id === "runFree") {
    track.support = Array.from({ length: 40 }, (_, i) => {
      const p = at((duration * i) / 40);
      const height = (side: string) =>
        Math.min(
          lib.point(point, p, "toe_" + side).y - 0.021,
          lib.point(point, p, "foot_" + side).y - 0.081,
        );
      return round(
        Math.max(
          0,
          Math.min(1, 1 - Math.min(height("R"), height("L")) / 0.075),
        ),
      );
    });
  }
  if (clip.contacts && !clip.spin) {
    const { contacts, touch, bounces } = clip;
    function relative(t: number) {
      const { ball, root } = at(t);
      if (id.startsWith("102_")) ball.sub(root.setY(0));
      else if (track.speed) ball.z -= t * track.speed;
      return ball.toArray().map(round);
    }
    track.beats = contacts.slice(1).map(([next], i) => {
      const t = contacts[i][0];
      const down = t + touch[i][1];
      const up = next - touch[i + 1][0];
      const floor = bounces.find((b) => b >= t && b < next)!;
      const [x, , z] = relative(floor);
      const pose = at(t);
      const support =
        lib.point(point, pose, "toe_L").y -
        lib.point(new Vector3(), pose, "toe_R").y;
      return [
        round(down),
        round(up),
        ...relative(down),
        x,
        z,
        ...relative(up),
        round(support),
      ];
    });
  }
  if (release || receive || clip.spin) {
    const path: number[] = (track.path = []);
    for (let i = 0; i <= Math.ceil(duration * 20); i++) {
      const { x, z } = at(i / 20).root;
      path.push(Math.round(x * 1000), Math.round(z * 1000));
    }
    const hold = release ?? receive;
    if (hold) {
      const { ball, root } = at(hold);
      track.hand = ball
        .toArray()
        .map((v, i) => round(i === 1 ? v : v - root.getComponent(i)));
    }
  }
}
const lines = Object.entries(tracks).map(
  ([id, t]) => '  "' + id + '": ' + JSON.stringify(t),
);
writeFileSync(
  new URL("../../worker/basketball-tracks.json", import.meta.url),
  "{\n" + lines.join(",\n") + "\n}\n",
);
