import type { Flight } from "./pose-flight.ts";
import type { Layers } from "./pose-layers.ts";
import { smoothstep } from "./ease.ts";
import { gestureTiming as t } from "./gesture-timing.ts";
import { Player } from "./motion.ts";
import { moveLength } from "./pose-layers.ts";
import { clamp } from "./scalar.ts";
import { holding } from "./session.ts";

// Each gesture maps action time to clip time through [action, clip] pairs so
// the fist, palm or bread leaves at the contact beat.
type Gesture = [clip: string, keys: number[]];
const jab: Gesture = [
  "jab",
  [0, 0.05, t.punch.contact!, 0.23, t.punch.duration, 0.87],
];
const gestures: Record<string, Gesture> = {
  punch: ["cross", [0, 0.13, t.punch.contact!, 0.33, t.punch.duration, 1]],
  react: ["hit_head", [0, 0, t.react.duration, 0.43]],
  stagger: ["hit_chest", [0, 0, t.stagger.duration, 0.33]],
  toss: ["throw", [0, 0.05, t.toss.contact!, 0.37, t.toss.duration, 0.95]],
  barge: ["dash", [0, 0.02, t.barge.contact!, 0.12, t.barge.duration, 0.8]],
};
function remap(keys: number[], time: number) {
  let i = 0;
  while (i + 4 < keys.length && keys[i + 2] < time) i += 2;
  const u = clamp((time - keys[i]) / (keys[i + 2] - keys[i]), 0, 1);
  return keys[i + 1] + u * (keys[i + 3] - keys[i + 1]);
}

function cueDown({ cue }: Layers, p: Player) {
  if (p.limp) return;
  const left = p.down || Player.downTime - p.time;
  if (left > moveLength.get_up) cue("knockback", Math.min(p.time, 0.83), 1);
  else cue("get_up", clamp(moveLength.get_up - left, 0, moveLength.get_up), 1);
}
function cueVault({ cue }: Layers, p: Player) {
  const u = p.hop ? p.hop.time / p.hop.duration : clamp(p.time / 0.62, 0, 1);
  cue("climb", 0.05 + 0.58 * u, 1);
}
function cueJump({ cue }: Layers, p: Player, running: boolean) {
  if (running) cue("climb", Math.min(0.62, 0.07 + p.time * 0.95), 1);
  else if (p.time + 0.2 < moveLength.jump_start)
    cue("jump_start", p.time + 0.2, 1);
  else cue("jump_air", (p.time + 0.2 - moveLength.jump_start) % 2.5, 1);
}
function cueSwim({ cue }: Layers, p: Player) {
  const stroke = smoothstep((p.speed - 0.2) / 0.9);
  cue("tread", p.time % moveLength.tread, 1 - stroke);
  cue("swim", (p.stride % 1) * moveLength.swim, stroke);
}
function cueLanding({ cue }: Layers, flight: Flight, walk: number) {
  const { landTime } = flight;
  if (flight.running)
    cue("climb", Math.min(0.67, 0.62 + landTime), 1 - landTime / 0.3);
  else
    cue(
      "jump_land",
      0.06 + landTime,
      flight.landDepth * (1 - smoothstep((landTime - 0.3) / 0.5)) * (1 - walk),
    );
}
// A person who moves shows the gesture on the upper body only.
function cueGesture(
  { cue }: Layers,
  name: string,
  time: number,
  weight: number,
  moving: number,
) {
  cue(name, time, weight * (1 - moving));
  cue(name + "_upper", time, weight * moving);
}
// A push is a wind-up and a thrust. Returns how much of the torso it takes.
function cueShove({ cue }: Layers, time: number) {
  const reach = t.shove.contact!;
  const release = 1 - smoothstep((time - reach - 0.1) / 0.24);
  const thrust = smoothstep((time - reach * 0.4) / (reach * 0.6)) * release;
  const wind = smoothstep(time / (reach * 0.4)) * (1 - thrust) * release;
  cue("guard_upper", 0.87, wind);
  cue("push_upper", 0.25, thrust * 0.85);
  return Math.max(wind, thrust);
}

// Pick the clips for the current state. Locomotion fills whatever weight the
// moves leave.
export function chooseMoves(
  layers: Layers,
  p: Player,
  flight: Flight,
  walk: number,
  guard: number,
  sit: number,
) {
  layers.clear();
  if (sit || p.board) return;
  if (p.state === "down") return cueDown(layers, p);
  if (p.state === "vault") return cueVault(layers, p);
  if (p.state === "jump") return cueJump(layers, p, flight.running);
  if (p.state === "swim") return cueSwim(layers, p);
  cueLanding(layers, flight, walk);

  const moving = clamp(walk * 1.3, 0, 1);
  const time = p.actionTime;
  const move =
    p.action === "punch" && p.actionSide === -1 ? jab : gestures[p.action!];
  let amount = 0;
  if (p.action === "shove") amount = cueShove(layers, time);
  else if (move) {
    const [name, keys] = move;
    const duration = keys[keys.length - 2];
    amount = smoothstep(Math.min(time / 0.08, (duration - time) / 0.18));
    cueGesture(layers, name, remap(keys, time), amount, moving);
  }
  cueGesture(layers, "guard", 0.87, guard * (1 - amount), moving);
  if (holding(p))
    layers.cue(
      "carry_upper",
      ((p.stride ?? 0) % 1) * moveLength.carry,
      1 - amount,
    );
}
