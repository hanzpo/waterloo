import { writeFileSync } from "node:fs";
import {
  posePoints,
  type Marker,
  type Move,
  type Pose,
} from "../../src/basketball-motion.ts";
import { steps } from "../../src/basketball-steps.ts";
import { student, type Dribble, type Take } from "./rig.ts";
import { runs, film } from "./takes.ts";
import { capture } from "./library.ts";
import { videoTakes, recover, setShot } from "./film.ts";
import { plant, cleanCapture } from "./plant.ts";
import { clearArms } from "./arms.ts";
import { handles, balanceTurn, paceTurn, motion } from "./handles.ts";
import { locomotion } from "./locomotion.ts";
import { defense } from "./defense.ts";
import { solveBall } from "./ball.ts";

const rig = await student();
const mocap = runs.map((run) => capture(rig, run));
const step = mocap.find((t) => t.meta.id === "102_30")!;
const takes: Take[] = [...videoTakes(rig, film, step.poses), ...mocap];
const receive = takes.find((t) => t.meta.receive)!.poses;
const idle = takes.findIndex((t) => t.meta.id === "idle");
takes.splice(idle, 1, ...handles(rig, takes[idle] as Dribble, mocap, receive));
takes.push(...locomotion(rig, mocap, receive));
const ready = takes.find((t) => t.meta.id === "ready")!;
takes.push(...defense(rig, takes));
const relaxed = motion(rig, "idle")(0);
const metadata: {
  bones: string[];
  moves: Omit<Move, "duration" | "offset">[];
  markers: Record<string, Marker[]>;
} = {
  bones: rig.parts.map((p) => p.name),
  moves: [],
  markers: {},
};
for (const name of [
  "head",
  "chest",
  "middle_01_L",
  "middle_01_R",
  "toe_L",
  "toe_R",
  "thigh_L",
  "thigh_R",
  "calf_L",
  "calf_R",
  "foot_L",
  "foot_R",
]) {
  let bone = rig.bones[name];
  const path: Marker[] = [];
  while (bone !== rig.bones.hips) {
    path.push([
      rig.parts.indexOf(bone.parent!),
      ...bone.position,
    ] as unknown as Marker);
    bone = bone.parent!;
  }
  metadata.markers[name] = path;
}
const lower = steps({
  bones: metadata.bones,
  point: posePoints(metadata.markers),
});
const samples: number[] = [];
for (const take of takes) {
  if (take.meta.id === "jumper")
    setShot(
      take,
      takes.find((t) => t.meta.id === "pullup")!,
    );
  const { meta, poses } = take;
  if (meta.id === "102_11" || meta.id === "102_15") meta.spin = true;
  if (meta.landing && !meta.defend) recover(rig, take, ready.poses);
  cleanCapture(rig, take);
  if (meta.spin) paceTurn(rig, take as Dribble);
  plant(rig, take);
  for (const pose of poses) lower.separate(pose as Pose);
  if (meta.spin) {
    const drive = takes.find(
      (t) => t.meta.id === "drive" + take.contacts![0][1],
    )!;
    balanceTurn(rig, take, receive, drive.poses[0]);
  }
  solveBall(rig, take);
  clearArms(rig, take, relaxed);
  for (const time of meta.sections ?? [])
    poses[Math.round(time * meta.fps)] = poses[0];
  metadata.moves.push({ ...meta, count: poses.length });
  for (const p of poses) {
    const v = [...p.root, ...(p.ball ?? [0, 0, 0])].map((x) =>
      Math.round(x * 1000),
    );
    for (const q of p.joints)
      for (const x of q.normalize()) v.push(Math.round(x * 32767));
    if (v.some((x) => !Number.isFinite(x) || Math.abs(x) > 32767))
      throw Error(meta.id + " invalid bone transform");
    samples.push(...v);
  }
}
const json = Buffer.from(JSON.stringify(metadata));
const head = Buffer.alloc(4 + Math.ceil(json.length / 4) * 4, 32);
head.writeUInt32LE(head.length);
head.set(json, 4);
const data = Buffer.alloc(samples.length * 2);
samples.forEach((s, i) => data.writeInt16LE(s, i * 2));
writeFileSync(
  new URL("../../src/basketball.motion", import.meta.url),
  Buffer.concat([head, data]),
);
console.log(
  takes.length,
  "moves,",
  Math.round((head.length + data.length) / 1024),
  "KiB",
);
await import("./tracks.ts");
