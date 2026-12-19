import { $ } from "./page.ts";

// The browser allows sound only after the player asks for it.
let audio: AudioContext | undefined,
  muted = true;

export const isMuted = () => muted;
export const speaker = () => audio;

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
  $("waves").setAttribute(
    "d",
    muted ? "m16 9 6 6m0-6-6 6" : "M15 8q4 4 0 8M18 5q7 7 0 14",
  );
  tone(588, 0.24);
}
