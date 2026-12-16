import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { Bone, Group, Scene, Vector3 } from "three";

const plays = [
  {
    name: "Drive under pressure",
    end: 4.7,
    ref: "transition-ref",
    offset: 2,
    positions: { 1: [-0.12, -1] },
    keys: [
      [0.32, "sprint"],
      [3.35, "stop"],
    ],
  },
  {
    name: "Catch in stride",
    end: 5.3,
    who: 2,
    ref: "s8",
    offset: -0.1,
    positions: { 0: [2, -1], 2: [-4, -3] },
    keys: [
      [0.5, "go"],
      [0.65, "pass", 0],
      [2.9, "stop"],
      [3.12, "shoot"],
      [3.65, "release"],
    ],
  },
  {
    name: "Receive and hold",
    end: 4.6,
    who: 2,
    angle: 0.51,
    ref: "s1",
    offset: -0.42,
    keys: [[0.1, "pass", 0]],
  },
  {
    name: "Off the ball",
    end: 7.7,
    who: 2,
    ref: "open-ref",
    keys: [
      [3, "go"],
      [4.32, "stop"],
      [6, "left"],
      [7, "stop"],
    ],
  },
  {
    name: "Spin from D S A",
    end: 6.25,
    angle: Math.PI,
    keys: [
      [0.4, "go"],
      [1.4, "right"],
      [1.48, "back"],
      [1.56, "left"],
      [1.68, "go"],
      [3.87, "stop"],
      [4.1, "shoot"],
      [4.67, "release"],
    ],
  },
  {
    name: "Cut and shoot",
    end: 8.4,
    ref: "s1",
    offset: -4.93,
    keys: [
      [1, "go"],
      [1.8, "left"],
      [2.5, "go"],
      [3.2, "right"],
      [3.85, "stop"],
      [4.27, "quick"],
      [5.1, "go"],
      [5.82, "stop"],
      [6.3, "shoot"],
      [6.96, "release"],
    ],
  },
  {
    name: "Finish on the right",
    end: 4.2,
    ref: "s8",
    angle: 1.57,
    positions: { 0: [-1.1, 4.9] },
    keys: [
      [0.35, "go"],
      [1.77, "shoot"],
      [2.47, "release"],
      [2.8, "stop"],
    ],
  },
  {
    name: "Finish on the left",
    end: 4.2,
    ref: "s7",
    offset: -0.22,
    angle: -1.57,
    positions: { 0: [1.1, 4.9] },
    keys: [
      [0.35, "go"],
      [1.77, "shoot"],
      [2.47, "release"],
      [2.8, "stop"],
    ],
  },
  {
    name: "Reach, contest and jump",
    end: 6.2,
    who: 1,
    angle: Math.PI,
    positions: { 0: [0, 2], 1: [-0.4, 3.5] },
    keys: [
      [0.58, "reach"],
      [1.76, "jump"],
      [3.42, "shoot", 0],
      [4.65, "jump"],
    ],
  },
  {
    name: "Bounce pass",
    end: 3.7,
    who: 2,
    angle: 2.1,
    ref: "s5",
    offset: -0.7,
    positions: { 0: [2, -1], 2: [-4, 1] },
    keys: [[0.14, "bounce", 0]],
  },
  {
    name: "Sprint into a dunk",
    end: 4.1,
    angle: 1.57,
    ref: "s5",
    offset: -1.14,
    positions: { 0: [-0.52, 4.5] },
    keys: [
      [0.2, "sprint"],
      [1.28, "shoot"],
      [1.95, "release"],
      [2.45, "stop"],
    ],
  },
  {
    name: "Recover a loose ball",
    end: 4.75,
    who: 2,
    angle: 1.15,
    positions: { 0: [-1, 4.7], 2: [-3.38, 7.36] },
    keys: [
      [0.3, "shoot", 0],
      [0.95, "release", 0],
    ],
  },
  {
    name: "Two-hand rebound",
    end: 4.3,
    who: 2,
    angle: 1.15,
    positions: { 0: [-1, 4.7], 2: [-2.18, 9.15] },
    keys: [
      [0.3, "shoot", 0],
      [0.95, "release", 0],
      [2.58, "jump"],
    ],
  },
  {
    name: "Stay with the ball handler",
    end: 5.7,
    who: 1,
    angle: Math.PI,
    positions: { 0: [0, 2], 1: [0, 3.25] },
    keys: [
      [0.33, "go"],
      [1.42, "left"],
      [1.94, "stop"],
      [2.41, "right"],
      [3.5, "stop"],
      [3.9, "back"],
      [4.6, "stop"],
    ],
  },
];
const goals = {
  back: [0, -1],
  go: [0, 1],
  sprint: [0, 1, true],
  left: [1, 0],
  right: [-1, 0],
  stop: [0, 0],
};
const fps = 60;
const up = new Vector3(0, 1, 0);
const out = resolve(import.meta.dirname, ".replays");
const snapshot = process.argv[2] ?? "c7b14c9e";
globalThis.fetch = async (url) => new Response(readFileSync(url));

async function record(path, version) {
  const { PickupGame } = await import(path + "/worker/basketball-game.js");
  const { courtView } = await import(path + "/src/basketball-view.js");
  const { courts } = await import(path + "/src/basketball-courts.js");
  const { loadBasketball } = await import(path + "/src/basketball-motion.js");
  const lib = await loadBasketball();
  const court = courts[0];
  const origin = new Vector3(court.x, court.y, court.z);
  const local = (v) => v.clone().sub(origin).applyAxisAngle(up, -court.angle);
  const scene = new Scene(),
    peers = new Map();
  const view = await courtView(scene, () => null);
  const roster = [0, 1, 2, 3].map((id) => ({ id, team: id % 2 }));
  const rig = { root: new Group(), avatar: new Group() };
  const bones = lib.bones.map((name) => {
    const bone = new Bone();
    bone.name = name;
    rig.avatar.add(bone);
    return bone;
  });
  for (const [index, { end, who = 0, keys, positions }] of plays.entries()) {
    let seed = 37;
    const random = Math.random;
    const roll = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const game = new PickupGame(court, roster);
    game.phase = "live";
    const start = [
      [-1, -8],
      [4, 9],
      [-4, 5],
      [4, 6],
    ];
    for (const p of game.players) [p.x, p.z] = positions?.[p.id] ?? start[p.id];
    let goal = goals.stop,
      next = 0,
      last;
    const frames = [],
      changes = [];
    for (let i = 0; i < end * fps; i++) {
      const t = i / fps;
      while (next < keys.length && keys[next][0] <= t) {
        const [, key, id = who] = keys[next++];
        if (goals[key]) goal = goals[key];
        else
          game.input(
            id,
            key === "pass" ? "chest" : key,
            key === "pass" ? 2 : 0,
          );
      }
      if (i % 4 === 0) game.input(who, "move", ...goal);
      Math.random = roll;
      game.step(1 / fps);
      Math.random = random;
      if (i % 3 === 0) view.push(game.frame(), t * 1000, true);
      view.update(1 / fps, t * 1000, who, rig, peers, false);
      const player = game.players[who];
      if (last !== player.seq) {
        changes.push([i, player.clip, lib.clips.get(player.clip).title]);
        last = player.seq;
      }
      const ball = scene.getObjectByName("Basketball");
      const row = [...local(rig.root.position), ...bones[0].position];
      for (const bone of bones) bone.quaternion.toArray(row, row.length);
      const prev = frames.at(-1) ?? row;
      row.push(
        ...local(ball.position),
        ...ball.quaternion,
        +ball.visible,
        fps * Math.hypot(row[0] - prev[0], row[2] - prev[2]),
      );
      frames.push(row);
    }
    view.reset();
    const data = { bones: lib.bones, changes, frames };
    writeFileSync(
      resolve(out, index + "-" + version + ".json"),
      JSON.stringify(data, (_, v) =>
        typeof v === "number" ? Math.round(v * 1e5) / 1e5 : v,
      ),
    );
  }
}

mkdirSync(out, { recursive: true });
mkdirSync(".refs", { recursive: true });
const base = mkdtempSync(resolve(".refs", "court-"));
try {
  const files = execFileSync(
    "git",
    [
      "archive",
      snapshot,
      "src/plan.js",
      "src/basketball*",
      "worker/basketball*",
    ],
    { maxBuffer: 32 * 1024 * 1024 },
  );
  execFileSync("tar", ["-xf", "-", "-C", base], { input: files });
  await record(base, "before");
  await record(process.cwd(), "after");
} finally {
  rmSync(base, { recursive: true, force: true });
}
for (const play of plays) {
  if (!play.ref) continue;
  const source = resolve(".refs/film", play.ref + ".mp4");
  if (existsSync(source)) copyFileSync(source, resolve(out, play.ref + ".mp4"));
  else delete play.ref;
}
writeFileSync(
  resolve(out, "index.json"),
  JSON.stringify({ fps, snapshot, plays }),
);
console.log(
  "View the plays with npm run basketball at http://127.0.0.1:5191/review.html",
);
