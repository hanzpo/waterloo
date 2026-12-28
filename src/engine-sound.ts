import type { Car } from "./types.ts";
import { engineSpeed } from "./driving.ts";
import { clamp } from "./scalar.ts";
import { sample } from "./sound-sample.ts";

const redline = { sedan: 4600, SUV: 4000, sport: 6050, supercar: 6900 };

// In-car recordings, with 125 ms of repeated audio at either end to
// keep codec padding out of the loops. The final clip is a shorter rev.
const speeds = [832, 2016, 2976, 5400];

function combustion(out: AudioNode, recording: AudioBuffer) {
  const audio = out.context;
  const start = audio.currentTime;
  const cycles = Math.floor(Math.random() * 32);
  const loops = audio.createGain();
  loops.connect(out);
  const layers = speeds.map((speed, i) => {
    const source = audio.createBufferSource(),
      mix = audio.createGain();
    source.buffer = recording;
    source.loop = true;
    source.loopStart = 1.5 * i + 0.125;
    source.loopEnd = source.loopStart + (i === 3 ? 0.5 : 1.25);
    mix.gain.value = 0;
    source.connect(mix).connect(loops);
    // Offset nearby cars by whole firing cycles.
    source.start(start, source.loopStart + (cycles * 30) / speed);
    const low = speeds[i - 1] ?? speed,
      high = speeds[i + 1] ?? speed;
    let lastRPM = 0,
      lastWeight = 0;
    return (rpm: number, t: number) => {
      if (!rpm) {
        source.stop(t + 0.25);
        return;
      }
      if (rpm === lastRPM) return;
      const rate = i === 0 ? 1 : rpm / speed;
      if (lastRPM) source.playbackRate.setTargetAtTime(rate, t, 0.085);
      else source.playbackRate.setValueAtTime(rate, t);
      lastRPM = rpm;
      const width = rpm < speed ? speed - low : high - speed;
      const weight = width ? Math.max(0, 1 - Math.abs(rpm - speed) / width) : 1;
      if (weight === lastWeight) return;
      lastWeight = weight;
      mix.gain.setTargetAtTime(Math.sin((weight * Math.PI) / 2), t, 0.085);
    };
  });
  // Crossfade the live loops with short recordings of acceleration and
  // lift-off. A quick pedal change fades the previous recording out.
  let accelerating = false,
    last = -1;
  let accent: GainNode | undefined;
  return (rpm: number, t: number, pedal = false) => {
    for (const layer of layers) layer(rpm, t);
    if (!rpm || pedal === accelerating) return;
    accelerating = pedal;
    accent?.gain.setTargetAtTime(0, t, 0.035);
    loops.gain.cancelScheduledValues(t);
    loops.gain.setTargetAtTime(1, t, 0.06);
    if (t - last < 0.35 || (pedal ? rpm > 2750 : rpm < 2850)) return;
    last = t;
    const burst = audio.createBufferSource();
    burst.buffer = recording;
    accent = audio.createGain();
    burst.connect(accent).connect(out);
    const rate = pedal ? 0.98 : clamp(rpm / 5300, 0.8, 1.2);
    burst.playbackRate.value = rate;
    accent.gain.value = pedal ? 0.94 : 0.75;
    loops.gain.setTargetAtTime(pedal ? 0.25 : 0.66, t, 0.055);
    loops.gain.setTargetAtTime(1, t + 0.78 / rate, 0.17);
    burst.start(t, pedal ? 5.25 : 6.5, 1.25);
  };
}

function electricMotor(out: AudioNode) {
  const audio = out.context;
  const whine = audio.createOscillator();
  whine.setPeriodicWave(
    audio.createPeriodicWave([0, 0, 0, 0, 0], [0, 0.7, 0.38, 0, 0.09]),
  );
  whine.connect(out);
  whine.start();
  return (hz: number, t: number) => {
    if (hz) whine.frequency.setTargetAtTime(hz, t, 0.04);
    else whine.stop(t + 0.25);
  };
}

export function engines(out: GainNode) {
  const audio = out.context;
  const active = new Map<Car, ReturnType<typeof motor>>();
  let recording: AudioBuffer | undefined;
  void sample(audio, "engine.mp3", (buffer) => {
    recording = buffer;
  });

  function motor(car: Car) {
    const layout = car.spec?.layout ?? (car.label === "SUV" ? "SUV" : "sedan");
    const tone = audio.createBiquadFilter(),
      gain = audio.createGain();
    gain.gain.value = 0;
    tone.connect(gain).connect(out);
    const drive =
      layout === "electric"
        ? electricMotor(tone)
        : combustion(tone, recording!);
    let pull = 0;
    return (volume: number, dt: number) => {
      const t = audio.currentTime;
      if (!volume) {
        gain.gain.setTargetAtTime(0, t, 0.04);
        drive(0, t);
        return;
      }
      const turn = engineSpeed(car);
      const load = (car.load ?? 0) * (car.reverse ? -1 : 1);
      const pedal = car.pushing && !car.brake;
      const demand = car.brake ? 0 : clamp((pedal ? 0.52 : 0) + load / 8, 0, 1);
      pull += (demand - pull) * (1 - Math.exp(-dt * 13));
      if (layout === "electric") {
        const hz = 75 + 555 * turn;
        drive(hz, t);
        tone.frequency.setTargetAtTime(hz * 3, t, 0.05);
        const level =
          Math.min(1, turn * 16) *
          (0.006 + 0.009 * pull + (car.brake ? 0.003 : 0));
        gain.gain.setTargetAtTime(volume * level, t, 0.035);
        return;
      }
      const cut = car.shifting && pedal && !car.reverse ? 0.51 : 1;
      const rough = (car.smoke ?? 0) * Math.random();
      const rev = Math.max((turn - 0.16) / 0.84, 0.16 * pull);
      const rpm = 835 + (redline[layout] - 835) * rev;
      drive(rpm * (1 - 0.09 * rough), t, !!pedal);
      tone.frequency.setTargetAtTime(
        800 + rev * 550 + pull * cut * (1100 + 1900 * rev),
        t,
        0.05,
      );
      const power =
        (0.09 + 0.085 * rev + 0.16 * pull) * cut * (1 - 0.7 * rough);
      gain.gain.setTargetAtTime(volume * power, t, 0.035);
    };
  }
  // Keep each engine running continuously when two nearby drivers trade places.
  return (dt: number, own: Car | null, others: [number, Car][]) => {
    const first = others[0]?.[1],
      second = others[1]?.[1];
    for (const [car, update] of active) {
      if (car === own || car === first || car === second) continue;
      update(0, dt);
      active.delete(car);
    }
    function play(car: Car, volume: number) {
      if (!recording && car.spec?.layout !== "electric") return;
      if (!active.has(car)) active.set(car, motor(car));
      active.get(car)!(volume, dt);
    }
    if (own) play(own, 1);
    if (first) play(first, others[0][0]);
    if (second) play(second, others[1][0]);
  };
}
