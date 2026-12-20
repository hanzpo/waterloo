import type {
  AnimationAction,
  AnimationMixer,
  KeyframeTrack,
  Object3D,
} from "three";
import { AnimationClip, Quaternion } from "three";
import { damp, Player } from "./motion.ts";

// Motion capture from Quaternius' Universal Animation Library, retargeted by
// scripts/moves.ts.
export const moveLength = {
  jump_start: 1.33,
  jump_air: 2.5,
  jump_land: 1.27,
  climb: 0.67,
  jab: 0.87,
  cross: 1,
  guard: 0.87,
  hit_head: 0.43,
  hit_chest: 0.33,
  throw: 1.33,
  push: 2.67,
  dash: 1.1,
  knockback: 0.83,
  get_up: Player.riseTime,
  carry: 2,
  swim: 1.33,
  tread: 3.33,
};
const upperBody = [
  "guard",
  "jab",
  "cross",
  "throw",
  "push",
  "dash",
  "hit_head",
  "hit_chest",
  "carry",
];
const quick = new Set(upperBody.slice(1).flatMap((n) => [n, n + "_upper"]));
const legs = /^(hips|thigh|calf|foot|toe)_?/;

// The move clips that play over the locomotion. Cue them each frame between
// clear and blend.
export type Layers = ReturnType<typeof moveLayers>;
export function moveLayers(
  mixer: AnimationMixer,
  actions: Record<string, AnimationAction>,
  hips: Object3D | undefined,
) {
  // Moving characters play gestures and the guard on the upper body only,
  // so their legs keep the stride instead of sliding in a planted stance.
  const layers = Object.keys(moveLength).filter((name) => actions[name]);
  const rest = hips?.quaternion.clone(),
    restHips = rest?.clone().invert();
  function upright(tracks: KeyframeTrack[], share: number) {
    const base = tracks.find((track) => track.name === "hips.quaternion"),
      spine = tracks.find((track) => track.name === "spine.quaternion");
    if (
      !rest ||
      !restHips ||
      !base ||
      spine?.times.length !== base.times.length
    )
      return tracks;
    const lean = spine.clone(),
      h = new Quaternion(),
      q = new Quaternion();
    for (let i = 0; i < lean.times.length; i++)
      q.fromArray(lean.values, i * 4)
        .premultiply(h.fromArray(base.values, i * 4).slerp(rest, 1 - share))
        .premultiply(restHips)
        .toArray(lean.values, i * 4);
    return tracks.map((track) => (track === spine ? lean : track));
  }
  for (const name of upperBody) {
    if (!actions[name]) continue;
    const clip = actions[name].getClip();
    const tracks = name === "push" ? upright(clip.tracks, 0.4) : clip.tracks;
    const upper = new AnimationClip(
      name + "_upper",
      clip.duration,
      tracks.filter((track) => !legs.test(track.name)),
    );
    const action = mixer.clipAction(upper).play();
    action.paused = true;
    action.weight = 0;
    actions[upper.name] = action;
    layers.push(upper.name);
  }
  const want = new Map<string, { time: number; weight: number }>(),
    level = new Map<string, number>();
  const clear = () => want.clear();
  const levelOf = (name: string) => level.get(name) ?? 0;
  function cue(name: string, time: number, weight: number) {
    if (weight > 0.001) want.set(name, { time, weight });
  }
  // Show one clip at full weight with no fade.
  function snap(only: string) {
    for (const name of layers) level.set(name, +(name === only));
  }
  // Whole-body clips share one unit of weight with locomotion. An upper
  // layer is weighted against that unit so it owns its share of the torso.
  function blend(dt: number) {
    let whole = 0,
      upper = 0;
    for (const name of layers) {
      const target = want.get(name);
      if (target) actions[name].time = target.time;
      const goal = target?.weight ?? 0,
        now = level.get(name) ?? 0;
      const rate = goal > now ? (quick.has(name) ? 20 : 9) : 7;
      const w = damp(now, goal, rate, dt);
      level.set(name, w < 0.001 ? 0 : w);
      if (name.endsWith("_upper")) upper += level.get(name)!;
      else whole += level.get(name)!;
    }
    const scale = whole > 1 ? 1 / whole : 1,
      lift = 1 / (1 - Math.min(0.97, upper));
    for (const name of layers)
      actions[name].weight =
        level.get(name)! * (name.endsWith("_upper") ? lift : scale);
    return 1 - Math.min(1, whole);
  }
  return { clear, cue, snap, blend, levelOf };
}
