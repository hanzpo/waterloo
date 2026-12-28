import { clamp } from "./scalar.ts";
import type { Car } from "./types.ts";
import { engines } from "./engine-sound.ts";
import { sample } from "./sound-sample.ts";

// The player's own car and the two nearest others have an engine each.
export function carSound(out: GainNode) {
  const audio = out.context;
  const noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const wave = noise.getChannelData(0);
  for (let i = 0; i < wave.length; i++) wave[i] = Math.random() * 2 - 1;

  const filter = (type: BiquadFilterType, frequency: number, q = 0.7) => {
    const f = audio.createBiquadFilter();
    f.type = type;
    f.frequency.value = frequency;
    f.Q.value = q;
    return f;
  };
  const level = (value = 0) => {
    const g = audio.createGain();
    g.gain.value = value;
    return g;
  };
  const loop = audio.createBufferSource();
  loop.buffer = noise;
  loop.loop = true;
  loop.start();

  function hiss(...chain: BiquadFilterNode[]) {
    const gain = level();
    let at: AudioNode = loop;
    for (const f of chain) at = at.connect(f);
    at.connect(gain).connect(out);
    return (volume: number) =>
      gain.gain.setTargetAtTime(volume, audio.currentTime, 0.05);
  }
  const motors = engines(out);
  const pitch = filter("bandpass", 880, 7),
    edge = filter("bandpass", 1330, 9);
  const squeal = hiss(pitch),
    squeak = hiss(edge),
    metal = hiss(filter("bandpass", 2300, 1.2));
  const wind = level(),
    tyres = level(),
    pan = audio.createStereoPanner();
  wind.connect(out);
  tyres.connect(pan).connect(out);
  let loading = false,
    ready = false,
    windLevel = 0;
  function loadWind() {
    if (loading) return;
    loading = true;
    void sample(audio, "wind.mp3", (buffer) => {
      // The same recording contains wind and tyres. Offset passing cars
      // and remove the low rumble heard inside the cabin.
      function play(to: AudioNode, offset: number, rate: number) {
        const source = audio.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.loopStart = 0.5;
        source.loopEnd = 16.5;
        source.playbackRate.value = rate;
        source.connect(to);
        source.start(0, offset);
      }
      play(wind, 0.5, 1);
      const tread = filter("highpass", 295);
      tread.connect(tyres);
      play(tread, 8.5, 1.2);
      ready = true;
    });
  }
  function passing(volume: number, side: number) {
    if (!ready) {
      if (volume) loadWind();
      return;
    }
    const t = audio.currentTime;
    tyres.gain.setTargetAtTime(0.33 * volume, t, 0.095);
    pan.pan.setTargetAtTime(side, t, 0.07);
  }

  let scrape = 0,
    last = -1;

  const fade = (d: number, near: number) =>
    clamp(near / Math.max(near, d), 0, 1) ** 1.4;
  function update(
    dt: number,
    own: Car | null,
    cars: Iterable<Car>,
    eye: { x: number; z: number },
    indoors: boolean,
    passengerSpeed: number,
  ) {
    let slip = 0;
    const others: [number, Car][] = [];
    for (const car of cars) {
      const d = Math.hypot(car.x - eye.x, car.z - eye.z);
      if (d > 80) continue;
      if (!car.body?.air)
        slip = Math.max(
          slip,
          (clamp(((car.slip ?? 0) - 1.5) / 5, 0, 1) +
            Math.max(0, (car.burn ?? 0) - 0.55)) *
            fade(d, 8),
        );
      if (car !== own && car.driver && car.entry?.mode !== "in")
        others.push([(indoors && !own ? 0.16 : 0.8) * fade(d, 7), car]);
    }
    others.sort((a, b) => b[0] - a[0]);
    motors(dt, own, others);
    const speed = own ? Math.hypot(own.velocity ?? 0, own.slide ?? 0) : 0;
    const t = audio.currentTime;
    pitch.frequency.setTargetAtTime(780 + 260 * slip + speed * 5, t, 0.08);
    edge.frequency.setTargetAtTime(1250 + 420 * slip + speed * 6, t, 0.08);
    squeal(0.34 * Math.min(1, slip));
    squeak(0.2 * Math.min(1, slip) ** 1.5);
    if (ready) {
      const rush = Math.min(1, (own ? speed : Math.abs(passengerSpeed)) / 42);
      const target = (own?.body?.air ? 0.046 : 0.09) * rush;
      if (windLevel !== target) {
        windLevel = target;
        wind.gain.setTargetAtTime(target, t, 0.15);
      }
    } else if (own || passengerSpeed) loadWind();
    metal(scrape);
    scrape *= Math.exp(-9 * dt);
    if (scrape < 0.001) scrape = 0;
  }
  function burst(
    f: BiquadFilterNode,
    gain: number,
    length: number,
    at: number,
  ) {
    const source = audio.createBufferSource();
    source.buffer = noise;
    const g = level(gain);
    g.gain.setValueAtTime(gain, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(f).connect(g).connect(out);
    source.start(at, Math.random());
    source.stop(at + length);
  }
  function ping(
    type: OscillatorType,
    from: number,
    to: number,
    gain: number,
    length: number,
    at: number,
  ) {
    const o = audio.createOscillator(),
      g = level(gain);
    o.type = type;
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + length);
    g.gain.setValueAtTime(gain, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + length);
  }
  function crash(
    speed: number,
    along: number,
    broken: boolean,
    distance: number,
  ) {
    const near = fade(distance, 10);
    scrape = Math.max(scrape, near * Math.min(0.2, along * 0.012));
    const t = audio.currentTime;
    if (speed < 1.2 || t - last < 0.07) return;
    last = t;
    const force = clamp(speed / 18, 0.05, 1) * near;
    if (force < 0.004) return;
    ping("sine", 120, 34, 0.5 * force, 0.16 + 0.2 * force, t);
    const thud = filter("lowpass", 700 + 3200 * force);
    thud.frequency.exponentialRampToValueAtTime(240, t + 0.3);
    burst(thud, 0.55 * force, 0.14 + 0.42 * force, t);
    for (let i = 0; i < 1 + 4 * force; i++)
      ping(
        "triangle",
        260 + 620 * Math.random(),
        180 + 120 * Math.random(),
        0.09 * force,
        0.08 + 0.2 * Math.random(),
        t + 0.05 * Math.random(),
      );
    if (!broken) return;
    burst(filter("highpass", 4200), 0.3 * near, 0.5, t + 0.02);
    for (let i = 0; i < 9; i++) {
      const note = 2600 + 4200 * Math.random();
      const when = t + 0.03 + 0.5 * Math.random() ** 2;
      ping("sine", note, note * 0.96, 0.045 * near, 0.09, when);
    }
  }
  let thud: AudioBuffer | undefined;
  void sample(audio, "thud.wav", (clip) => {
    thud = clip;
  });
  function impact(speed: number, distance: number, side: number) {
    if (!thud || distance > 42) return;
    const volume = clamp(0.18 + speed * 0.046, 0, 0.88) * fade(distance, 5);
    const source = audio.createBufferSource();
    source.buffer = thud;
    const pan = audio.createStereoPanner();
    pan.pan.value = clamp(side, -1, 1);
    source.connect(level(volume)).connect(pan).connect(out);
    source.start();
  }
  return { update, passing, crash, impact };
}
