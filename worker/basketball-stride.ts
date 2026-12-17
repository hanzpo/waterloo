import { tracks } from "./basketball-tracks.ts";

// What steering reads and changes. dx and dz are the direction that the
// player asks for.
export interface Runner {
  angle: number;
  vx: number;
  vz: number;
  dx: number;
  dz: number;
  stride: number;
  sweep: { time: number; heading: number; arc: number }[] | null;
  turnPlan: string | null;
}

const { duration } = tracks.runFree;
const support = tracks.runFree.support!;
const topSpeed = tracks.runFree.speed!;
const spinTime = (id: string) => tracks[id].contacts!.at(-1)![0];
const limit = (value: number, bound: number) =>
  Math.max(-bound, Math.min(bound, value));
const difference = (a: number, b: number) =>
  Math.atan2(Math.sin(a - b), Math.cos(a - b));

// Keyboard direction is a request. The quickest full turn is the capture
// for that side, and a player in flight cannot push off the floor.
export function turnRate(delta: number) {
  return (2 * Math.PI) / spinTime(delta < 0 ? "102_11" : "102_15");
}

function traction(p: Runner, speed: number) {
  if (speed < 1.4) return 1;
  const u = ((p.stride % duration) * support.length) / duration;
  const i = Math.floor(u),
    w = u - i;
  return (
    0.16 + 0.84 * (support[i] * (1 - w) + support[(i + 1) % support.length] * w)
  );
}

export function steer(p: Runner, dt: number, speed: number, squared = false) {
  const pace = Math.hypot(p.vx, p.vz);
  const input = Math.hypot(p.dx, p.dz);
  const wish = input ? Math.atan2(p.dx, p.dz) : p.angle;
  const facing =
    pace > 0.22 ? Math.atan2(p.vx, p.vz) : squared ? wish : p.angle;
  const turn = difference(wish, facing);
  const grip = traction(p, pace);
  const yaw = turnRate(turn) * dt * grip;
  const pivot = Math.abs(turn) > 2.15;
  // Reverse with a stop and a push, not a high-speed semicircle.
  const plant = pivot && pace > 0.22;
  const heading = !input || plant ? facing : facing + limit(turn, yaw);
  const acceleration = (3.9 * topSpeed) / duration;
  const goal = plant ? 0 : speed * input * Math.max(0.1, Math.cos(0.63 * turn));
  const change = goal - pace;
  const next =
    pace + limit(change, dt * grip * acceleration * (change < 0 ? 0.96 : 0.63));
  p.vx = Math.sin(heading) * next;
  p.vz = Math.cos(heading) * next;
}

export function readTurn(p: Runner, time: number) {
  if (p.turnPlan || Math.hypot(p.dx, p.dz) < 0.55) return;
  const heading = Math.atan2(p.dx, p.dz);
  const path = (p.sweep ??= []);
  while (path.length && time - path[0].time > 0.34) path.shift();
  const last = path.at(-1);
  const delta = last ? difference(heading, last.heading) : 0;
  if (!last || Math.abs(delta) > 2.05) {
    path.length = 0;
    path.push({ time, heading, arc: 0 });
    return;
  }
  if (Math.abs(delta) < 0.18) return;
  if ((last.arc - path[0].arc) * delta < 0) path.splice(0, path.length - 1);
  const arc = last.arc + delta;
  path.push({ time, heading, arc });
  const turn = arc - path[0].arc;
  if (Math.abs(turn) < Math.PI - 0.12) return;
  p.turnPlan = turn < 0 ? "102_11" : "102_15";
  p.sweep = null;
}
