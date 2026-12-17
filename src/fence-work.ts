import type { Bars, FenceBay } from "./types.ts";
import { sawSound, sawTime } from "./chainsaw.ts";
import { game, p } from "./game.ts";
import {
  bendDone,
  bendFence,
  cutFence,
  pullBars,
  squeeze,
} from "./lot-fence.ts";
import { damp, delta } from "./motion.ts";
import { holding } from "./session.ts";
import { isMuted, speaker, tone } from "./tones.ts";

// The player does one job at a fence bay at a time. To bend the bars, they
// first walk to them.
type Work = { bay: FenceBay; time: number } & (
  | { kind: "cut"; side: number; face: number }
  | { kind: "approach"; goal: number[]; face: number }
  | { kind: "bend"; goal: number[]; face: number; pull: number; bars?: Bars }
  | { kind: "squeeze"; goals: number[][] }
);
let work: Work | null = null;

export const atFence = () => !!work;

function change(next: Work | null) {
  if (work?.kind === "bend") {
    if (!work.bay.bent) bendFence(work.bay, 0);
    p.bars = null;
  }
  if (work?.kind === "squeeze") squeeze(work.bay, false);
  if (next?.kind === "squeeze") squeeze(next.bay, true);
  p.cutting = next?.kind === "cut";
  work = next;
}
export const stopFence = () => change(null);

// The bay's normal, the player's side of it and the middle of the bay.
function across(bay: FenceBay) {
  const [ax, az] = bay.a,
    dx = bay.c[0] - ax,
    dz = bay.c[1] - az,
    L = Math.hypot(dx, dz);
  const nx = -dz / L,
    nz = dx / L,
    side = (p.x - ax) * nx + (p.z - az) * nz > 0 ? 1 : -1;
  const beside = (distance: number) => [
    ax + dx / 2 + nx * side * distance,
    az + dz / 2 + nz * side * distance,
  ];
  return { side, face: Math.atan2(-nx * side, -nz * side), beside };
}

export function startCut(bay: FenceBay) {
  const { side, face } = across(bay);
  change({ kind: "cut", bay, side: -side, face, time: 0 });
}
export function startBend(bay: FenceBay) {
  const { face, beside } = across(bay);
  change({ kind: "approach", bay, goal: beside(0.43), face, time: 0 });
}
export function startSqueeze(bay: FenceBay) {
  const { beside } = across(bay);
  change({
    kind: "squeeze",
    bay,
    goals: [beside(0.45), beside(-0.8)],
    time: 0,
  });
}

// Where the player is being walked to, if anywhere.
export function guide() {
  if (work?.kind === "approach") return work.goal;
  return work?.kind === "squeeze" ? work.goals[0] : null;
}

// The work moves the player, so the controls have no effect until it ends.
export function steerWork(input: {
  x: number;
  y: number;
  run: boolean | number;
  crouch: boolean | number;
}) {
  if (!work) return;
  const goal = guide();
  input.x = 0;
  input.y = goal
    ? Math.max(0.35, Math.min(1, Math.hypot(goal[0] - p.x, goal[1] - p.z) * 3))
    : 0;
  input.run = false;
  input.crouch = work.kind === "squeeze";
}

const turnTo = (face: number, dt: number) =>
  (p.angle += delta(p.angle, face) * Math.min(1, dt * 10));

function step(dt: number) {
  if (!work) return;
  const { bay } = work;
  work.time += dt;
  if (work.kind === "cut") {
    if (!holding(p) || p.down || p.air || bay.cut) return change(null);
    turnTo(work.face, dt);
    if (work.time < sawTime) return;
    const { side } = work;
    change(null);
    cutFence(bay, true, side);
    game.network.cut(bay.id, side);
    tone(64, 0.5, 0.05, "triangle");
    return;
  }
  if (work.kind === "squeeze") {
    const [goal] = work.goals;
    if (Math.hypot(p.x - goal[0], p.z - goal[1]) < 0.15) work.goals.shift();
    if (!work.goals.length || work.time > 5 || p.down) change(null);
    return;
  }
  if (p.down || p.air || bay.cut || bay.bent || work.time > 6)
    return change(null);
  if (work.kind === "approach") {
    const { goal, face, time } = work;
    if (Math.hypot(p.x - goal[0], p.z - goal[1]) >= 0.07) return;
    work = { kind: "bend", bay, goal, face, time, pull: 0 };
  }
  turnTo(work.face, dt);
  p.x = damp(p.x, work.goal[0], 8, dt);
  p.z = damp(p.z, work.goal[1], 8, dt);
  pullBars(p, work, dt);
  if (work.pull < 1) return;
  bendDone(bay);
  change(null);
  game.network.bend(bay.id);
  tone(150, 0.3, 0.04, "triangle");
}

type Motor = "off" | "idle" | "cut";
let motor: Motor = "off",
  engine: ReturnType<typeof sawSound> | undefined;

function hum() {
  const audio = speaker();
  const next: Motor =
    isMuted() || !audio || !holding(p) ? "off" : p.cutting ? "cut" : "idle";
  if (next === motor) return;
  motor = next;
  if (next !== "off") engine ??= sawSound(audio!);
  engine?.set(next !== "off", next === "cut");
}

export function updateFenceWork(dt: number) {
  step(dt);
  hum();
}
