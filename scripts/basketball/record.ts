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
import type { Peer } from "../../src/multiplayer.ts";
import { Bone, Group, Scene, Vector3 } from "three";

type Key = [time: number, key: string, id?: number];
// A play to record. The keys press the buttons of one or more players.
export interface Script {
  name: string;
  end: number;
  who?: number;
  angle?: number;
  wide?: boolean;
  // A film to show beside the play.
  ref?: string;
  offset?: number;
  positions?: Record<number, [x: number, z: number]>;
  keys: Key[];
}
export interface Recording {
  bones: string[];
  changes: [frame: number, id: string, title?: string][];
  frames: number[][];
  team: number[][][];
}

const plays: Script[] = [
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
      [0.65, "chest", 0],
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
    offset: -0.04,
    keys: [[0.1, "chest", 0]],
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
    offset: -4.72,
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
      [1.05, "release", 0],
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
      [1.05, "release", 0],
      [2.68, "jump"],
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
  {
    name: "Drive, dish and finish",
    end: 6.6,
    who: 2,
    wide: true,
    angle: 3.38,
    positions: [
      [-1, 1],
      [-0.32, 3.2],
      [3.25, 2.5],
      [2.3, 8.5],
    ],
    keys: [
      [0.2, "go", 0],
      [0.48, "go", 1],
      [0.65, "right", 0],
      [1.04, "go", 0],
      [1.12, "go", 2],
      [1.19, "pass", 0],
      [1.39, "stop", 1],
      [1.64, "stop", 0],
      [1.87, "left", 3],
      [2.04, "stop", 3],
      [2.43, "cut", 2],
      [2.94, "shoot", 2],
      [3.22, "stop", 2],
      [3.41, "jump", 3],
      [3.68, "release", 2],
    ],
  },
  {
    name: "Change hands into an A S D spin",
    end: 5.3,
    angle: Math.PI,
    keys: [
      [0.5, "go"],
      [1.53, "left"],
      [1.61, "back"],
      [1.69, "right"],
      [1.78, "go"],
      [4.3, "stop"],
    ],
  },
];
const goals: Record<string, [dx: number, dz: number, run?: boolean]> = {
  back: [0, -1],
  go: [0, 1],
  cut: [-1, 1],
  sprint: [0, 1, true],
  left: [1, 0],
  right: [-1, 0],
  stop: [0, 0],
};
const fps = 60;
const up = new Vector3(0, 1, 0);
const out = resolve(import.meta.dirname, ".replays");
const snapshot = process.argv[2] ?? "c7b14c9e";
globalThis.fetch = async (url) => new Response(readFileSync(url as URL));

async function record(path: string, version: string) {
  const type = existsSync(path + "/src/basketball-view.ts") ? ".ts" : ".js";
  const { PickupGame }: typeof import("../../worker/basketball-game.ts") =
    await import(path + "/worker/basketball-game" + type);
  const { courtView }: typeof import("../../src/basketball-view.ts") =
    await import(path + "/src/basketball-view" + type);
  const { courts }: typeof import("../../src/basketball-courts.ts") =
    await import(path + "/src/basketball-courts" + type);
  const { loadBasketball }: typeof import("../../src/basketball-motion.ts") =
    await import(path + "/src/basketball-motion" + type);
  const lib = await loadBasketball();
  const court = courts[0];
  const origin = new Vector3(court.x, court.y, court.z);
  const local = (v: Vector3) =>
    v.clone().sub(origin).applyAxisAngle(up, -court.angle);
  const scene = new Scene(),
    peers = new Map<number, { pose: { root: Group; avatar: Group } }>();
  const view = await courtView(
    scene,
    () => undefined,
    () => {
      throw Error("The review has no CPU players.");
    },
  );
  const roster = [0, 1, 2, 3].map((id) => ({ id, team: id % 2 }));
  for (const { id } of roster) {
    const pose = { root: new Group(), avatar: new Group() };
    for (const name of lib.bones) {
      const bone = new Bone();
      bone.name = name;
      pose.avatar.add(bone);
    }
    peers.set(id, { pose });
  }
  function read(id: number) {
    const { root, avatar } = peers.get(id)!.pose;
    const row = [...local(root.position), ...avatar.children[0].position];
    for (const bone of avatar.children)
      bone.quaternion.toArray(row, row.length);
    return row;
  }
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
    const inputs = new Map([[who, goals.stop]]);
    const others = roster.filter((p) => p.id !== who);
    const team: number[][][] = [];
    let next = 0,
      last: number | undefined;
    const frames: number[][] = [],
      changes: Recording["changes"] = [];
    for (let i = 0; i < end * fps; i++) {
      const t = i / fps;
      while (next < keys.length && keys[next][0] <= t) {
        const [, key, id = who] = keys[next++];
        if (goals[key]) inputs.set(id, goals[key]);
        else
          game.input(id, key === "pass" && !game.passType ? "chest" : key, 0);
      }
      if (i % 4 === 0)
        for (const [id, goal] of inputs) game.input(id, "move", ...goal);
      try {
        Math.random = roll;
        game.step(1 / fps);
      } finally {
        Math.random = random;
      }
      if (i % 3 === 0) view.push(game.frame(), t * 1000, true);
      view.update(
        1 / fps,
        t * 1000,
        who,
        peers.get(who)!.pose,
        peers as unknown as Map<number, Peer>,
      );
      const player = game.players[who];
      if (last !== player.seq) {
        changes.push([i, player.clip, lib.clips.get(player.clip)!.title]);
        last = player.seq;
      }
      const ball = scene.getObjectByName("Basketball")!;
      const row = read(who);
      team.push(others.map((p) => read(p.id)));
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
    const data = { bones: lib.bones, changes, frames, team };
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
      "src/plan.[jt]s",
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
