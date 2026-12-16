import { readFileSync, writeFileSync } from "node:fs";
import { basketballLibrary } from "../../src/basketball-motion.js";

// Keep only root travel, hand contacts and the ball at release in the Worker.
const data = readFileSync(
  new URL("../../src/basketball.motion", import.meta.url),
);
const lib = basketballLibrary(
  data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
);
const pose = lib.makePose();
const tracks = {};
const round = (n) => Math.round(n * 1000) / 1000;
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
  "102_11",
  "102_15",
  "slideL",
  "slideR",
  "quick",
  "switch",
  "wrap",
  "split",
  "chest",
  "bounce",
  "overhead",
  "catch",
  "jumper",
  "pullup",
  "layup",
  "dunk",
]) {
  const clip = lib.clips.get(id);
  const { duration, release, receive, takeoff, landing, contacts } = clip;
  const track = (tracks[id] = {
    duration: round(duration),
    base: clip.base,
    left: clip.left,
    spin: clip.spin,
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
    contacts: contacts?.map(([t, h]) => [round(t), h]),
  });
  const at = (t) => lib.sample(pose, clip, t);
  if (release || receive || clip.spin) {
    const path = (track.path = []);
    for (let i = 0; i <= Math.ceil(duration * 20); i++) {
      const { x, z } = at(i / 20).root;
      path.push(Math.round(x * 1000), Math.round(z * 1000));
    }
    if (release || receive) {
      const { ball, root } = at(release ?? receive);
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
