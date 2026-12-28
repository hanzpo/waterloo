import { sample } from "./sound-sample.ts";
import type { Player } from "./motion.ts";
import { clamp } from "./scalar.ts";

const surroundings = {
  outside: { gain: 0.092, cutoff: 10500 },
  cabin: { gain: 0.076, cutoff: 5800 },
  room: { gain: 0.013, cutoff: 460 },
};
export type Surroundings = keyof typeof surroundings;

export function campusSound(out: GainNode) {
  const audio = out.context;
  const air = audio.createGain(),
    walls = audio.createBiquadFilter();
  air.gain.value = 0;
  walls.connect(air).connect(out);
  const echo = audio.createDelay(0.1),
    reflection = audio.createGain();
  echo.delayTime.value = 0.046;
  reflection.gain.value = 0.24;
  echo.connect(reflection).connect(out);

  let shoes: AudioBuffer | undefined,
    ready = false,
    lastPlace: Surroundings | undefined,
    lastStep = -1,
    lastFrame = -1,
    lastSound = -1,
    lastSample = 0,
    falling = false;

  void sample(audio, "steps.wav", (buffer) => {
    shoes = buffer;
  });
  void sample(audio, "campus.mp3", (buffer) => {
    const ambience = audio.createBufferSource();
    ambience.buffer = buffer;
    ambience.loop = true;
    // A second of overlap at each end keeps MP3 padding out of the loop.
    ambience.loopStart = 1;
    ambience.loopEnd = 41;
    ambience.connect(walls);
    ambience.start(0, 1 + Math.random() * 40);
    ready = true;
  });

  return (p: Player, place: Surroundings) => {
    const t = audio.currentTime;
    if (ready && place !== lastPlace) {
      lastPlace = place;
      const { gain, cutoff } = surroundings[place];
      air.gain.setTargetAtTime(gain, t, 0.23);
      walls.frequency.setTargetAtTime(cutoff, t, 0.14);
    }
    const step = Math.floor(p.stride * 2);
    const landed = falling && !p.air && !p.hop;
    falling = p.air || !!p.hop;
    const moved = step !== lastStep && p.speed > 0.2;
    const resumed = t - lastFrame > 0.2;
    lastFrame = t;
    lastStep = step;
    if (
      !shoes ||
      resumed ||
      (!landed && !moved) ||
      falling ||
      p.down ||
      p.board ||
      p.seated ||
      p.car ||
      t - lastSound < 0.13
    )
      return;
    lastSound = t;
    lastSample = (lastSample + 1 + Math.floor(Math.random() * 5)) % 6;
    const pace = clamp((p.speed - 1) / 4.1, 0, 1);
    // Six sneaker contacts per gait. Land on the heavier running sole.
    const index = lastSample + (landed || p.state === "run" ? 6 : 0);
    const foot = audio.createBufferSource(),
      level = audio.createGain(),
      side = audio.createStereoPanner();
    foot.buffer = shoes;
    foot.playbackRate.value = landed ? 0.87 : 0.97 + Math.random() * 0.06;
    level.gain.value =
      (landed ? 0.28 : 0.13 + 0.1 * pace) * (1 - 0.6 * p.crouch);
    side.pan.value = landed ? 0 : step % 2 ? 0.12 : -0.12;
    foot.connect(level).connect(side).connect(out);
    if (place === "room") level.connect(echo);
    foot.start(t, index * 0.3, 0.3);
  };
}
