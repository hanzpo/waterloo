import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  parseSkeleton,
  parseMotion,
  retargeter,
  floorLevel,
} from "./retarget.js";
import { yaw } from "./rig.mjs";

const cache = new URL("../../.refs/cmu/", import.meta.url);
const archive = fileURLToPath(new URL("allasfamc.zip", cache));
const skeletons = new Map();
function read(file) {
  const local = new URL(file, cache);
  if (existsSync(local)) return readFileSync(local, "utf8");
  const subject = file.split(/[_.]/)[0];
  if (!existsSync(archive))
    throw Error(
      "Missing " + file + " or CMU archive. See scripts/basketball/README.md",
    );
  return execFileSync(
    "unzip",
    ["-p", archive, "all_asfamc/subjects/" + subject + "/" + file],
    { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 },
  );
}
export function take(id) {
  const subject = id.split("_")[0];
  if (!skeletons.has(subject))
    skeletons.set(subject, parseSkeleton(read(subject + ".asf")));
  return {
    skeleton: skeletons.get(subject),
    frames: parseMotion(read(id + ".amc")),
  };
}

export function capture(body, [id, title, beats, first = 0, hold]) {
  const { skeleton, frames } = take(id);
  body.reset();
  const apply = retargeter(body, skeleton);
  const ground = floorLevel(body, apply, frames);
  const n = Number(id.slice(-2));
  const defense = n >= 22 && n <= 28;
  const facing = yaw(
    n >= 27 && n <= 29 ? Math.PI : ((defense ? 1 : -1) * Math.PI) / 2,
  );
  const poses = [];
  let origin;
  for (let i = first; i < frames.length; i += 2) {
    apply(frames[i]);
    const pose = body.read();
    origin ??= pose.root.clone().setY(ground);
    pose.root.sub(origin).applyQuaternion(facing);
    pose.joints[0].premultiply(facing);
    poses.push(pose);
  }
  const group = defense
    ? "Defense"
    : (n >= 11 && n <= 21) || (n >= 29 && n <= 32)
      ? "Attacking"
      : "Footwork";
  const contacts = beats.map((b) => [
    (Math.abs(b) - first) / 120,
    b < 0 ? "L" : "R",
  ]);
  return {
    meta: { id, title, fps: 60, group },
    poses,
    contacts,
    hold: hold && (hold - first) / 120,
  };
}
