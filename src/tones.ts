import { $ } from "./page.ts";

// The browser allows sound only after the player asks for it.
let audio: AudioContext | undefined,
  muted = true,
  output: GainNode | undefined,
  playing = false;

export const isMuted = () => muted;
export const speaker = () => audio;

export function quietWorld() {
  if (playing && output) {
    output.gain.setTargetAtTime(0, output.context.currentTime, 0.015);
    playing = false;
  }
}

export function worldOutput() {
  if (!audio || muted) return;
  if (!output) {
    output = audio.createGain();
    output.gain.value = 0;
    output.connect(audio.destination);
    document.addEventListener("visibilitychange", quietWorld);
  }
  if (!playing) {
    output.gain.setTargetAtTime(1, audio.currentTime, 0.04);
    playing = true;
  }
  return output;
}

export function tone(f: number, d: number, g = 0.035, wave = "sine") {
  if (!audio || muted) return;
  const o = audio.createOscillator(),
    v = audio.createGain(),
    t = audio.currentTime;
  o.type = wave as OscillatorType;
  o.frequency.value = f;
  v.gain.setValueAtTime(g, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(v);
  v.connect(audio.destination);
  o.start();
  o.stop(t + d);
}

export function toggleSound() {
  audio ??= new AudioContext();
  void audio.resume();
  muted = !muted;
  if (muted) quietWorld();
  $("waves").setAttribute(
    "d",
    muted ? "m16 9 6 6m0-6-6 6" : "M15 8q4 4 0 8M18 5q7 7 0 14",
  );
  tone(588, 0.24);
}
