import {
  AnimationClip,
  QuaternionKeyframeTrack,
  VectorKeyframeTrack,
} from "three";

let pending: Promise<Record<string, AnimationClip>>;
export function loadMoves(url = "/anim/moves.json") {
  pending ??= fetch(url)
    .then((r) => r.json())
    .then(buildMoves);
  return pending;
}
function buildMoves({
  fps,
  clips,
}: {
  fps: number;
  clips: Record<
    string,
    { frames: number; tracks: Record<string, number[]>; hips: number[] }
  >;
}) {
  const out: Record<string, AnimationClip> = {};
  for (const [name, { frames, tracks, hips }] of Object.entries(clips)) {
    const times = Float32Array.from({ length: frames }, (_, i) => i / fps);
    const list = [new VectorKeyframeTrack("hips.position", times, hips)];
    for (const [bone, values] of Object.entries(tracks))
      list.push(
        new QuaternionKeyframeTrack(
          bone + ".quaternion",
          values.length === 4 ? [0] : times,
          values,
        ),
      );
    out[name] = new AnimationClip(name, (frames - 1) / fps, list);
  }
  return out;
}
