import { clamp } from "./scalar.ts";
import type { Car } from "./types.ts";
import { engineSpeed } from "./driving.ts";

// Engine, tyres, wind and crashes, made from oscillators and one noise loop.
// The player's own car and the two nearest others have an engine each.
export function carSound(audio: AudioContext) {
  const out = audio.createGain();
  out.connect(audio.destination);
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
  const oscillator = (type: OscillatorType) => {
    const o = audio.createOscillator();
    o.type = type;
    o.start();
    return o;
  };
  const loop = audio.createBufferSource();
  loop.buffer = noise;
  loop.loop = true;
  loop.start();

  function motor() {
    const body = oscillator("sawtooth"),
      low = oscillator("square"),
      high = oscillator("sawtooth");
    const tone = filter("lowpass", 400, 1.1),
      gain = level();
    const lowMix = level(0.55),
      highMix = level(0.22);
    body.connect(tone);
    low.connect(lowMix).connect(tone);
    high.connect(highMix).connect(tone);
    tone.connect(gain).connect(out);
    let pull = 0;
    let previous: Car | undefined;
    return (car: Car | null | undefined, volume: number, dt: number) => {
      const t = audio.currentTime;
      if (!car || volume < 0.001) {
        gain.gain.setTargetAtTime(0, t, 0.07);
        return;
      }
      const turn = engineSpeed(car);
      const layout = car.spec?.layout;
      const electric = layout === "electric";
      const ten = layout === "supercar";
      if (car !== previous) {
        previous = car;
        pull = 0;
        body.type = electric ? "sine" : "sawtooth";
        low.type = electric ? "sine" : ten ? "triangle" : "square";
        high.type = electric
          ? "sine"
          : layout === "sport"
            ? "triangle"
            : "sawtooth";
        lowMix.gain.setTargetAtTime(
          electric ? 0.25 : ten ? 0.68 : 0.55,
          t,
          0.04,
        );
        highMix.gain.setTargetAtTime(
          ten ? 0.42 : electric ? 0.09 : 0.22,
          t,
          0.04,
        );
      }
      const load = car.brake ? 0 : clamp((car.load ?? 0) / 4, 0, 1);
      pull += (load - pull) * Math.min(1, dt * 9);
      if (electric) {
        const hz = 122 + 785 * turn;
        body.frequency.setTargetAtTime(hz, t, 0.045);
        low.frequency.setTargetAtTime(hz * 0.503, t, 0.045);
        high.frequency.setTargetAtTime(hz * 2, t, 0.055);
        tone.frequency.setTargetAtTime(hz * 1.4, t, 0.045);
        gain.gain.setTargetAtTime(
          volume *
            Math.min(1, turn * 18) *
            (0.004 + 0.008 * pull + (car.brake ? 0.002 : 0)),
          t,
          0.07,
        );
        return;
      }
      // A damaged engine misses beats.
      const rough = 1 - 0.14 * (car.smoke ?? 0) * Math.random();
      const pitch =
        (ten
          ? 35 + 387 * turn
          : layout === "sport"
            ? 24 + 242 * turn
            : 21 + 168 * turn) * rough;
      body.frequency.setTargetAtTime(pitch, t, 0.035);
      low.frequency.setTargetAtTime(pitch / 2, t, 0.035);
      high.frequency.setTargetAtTime(pitch * (ten ? 2.003 : 1.505), t, 0.035);
      tone.frequency.setTargetAtTime(
        190 + 900 * turn + 1250 * pull * turn,
        t,
        0.05,
      );
      gain.gain.setTargetAtTime(
        volume * (0.018 + 0.026 * turn + 0.032 * pull),
        t,
        0.05,
      );
    };
  }
  function hiss(...chain: BiquadFilterNode[]) {
    const gain = level();
    let at = loop;
    for (const f of chain) at = at.connect(f) as AudioBufferSourceNode;
    at.connect(gain).connect(out);
    return (volume: number) =>
      gain.gain.setTargetAtTime(volume, audio.currentTime, 0.05);
  }
  const motors = [motor(), motor(), motor()];
  const pitch = filter("bandpass", 880, 7),
    edge = filter("bandpass", 1330, 9);
  const squeal = hiss(pitch),
    squeak = hiss(edge),
    road = hiss(filter("lowpass", 420)),
    metal = hiss(filter("bandpass", 2300, 1.2));
  let scrape = 0,
    last = -1;

  const fade = (d: number, near: number) =>
    clamp(near / Math.max(near, d), 0, 1) ** 1.4;
  function update(
    dt: number,
    own: Car | null,
    cars: Iterable<Car>,
    eye: { x: number; z: number },
    quiet: boolean,
  ) {
    out.gain.setTargetAtTime(quiet ? 0 : 1, audio.currentTime, 0.04);
    if (quiet) return;
    let slip = 0;
    const others: [number, Car][] = [];
    for (const car of cars) {
      const d = Math.hypot(car.x - eye.x, car.z - eye.z);
      if (d > 80) continue;
      if (!car.body?.air)
        slip = Math.max(
          slip,
          (clamp(((car.slip ?? 0) - 1.5) / 5, 0, 1) + 0.5 * (car.burn ?? 0)) *
            fade(d, 8),
        );
      if (car !== own && car.driver) others.push([d, car]);
    }
    others.sort((a, b) => a[0] - b[0]);
    motors[0](own, 1, dt);
    for (const i of [1, 2]) {
      const other = others[i - 1];
      motors[i](other?.[1], other ? 0.8 * fade(other[0], 7) : 0, dt);
    }
    const speed = own ? Math.hypot(own.velocity ?? 0, own.slide ?? 0) : 0;
    const t = audio.currentTime;
    pitch.frequency.setTargetAtTime(780 + 260 * slip + speed * 5, t, 0.08);
    edge.frequency.setTargetAtTime(1250 + 420 * slip + speed * 6, t, 0.08);
    squeal(0.34 * Math.min(1, slip));
    squeak(0.2 * Math.min(1, slip) ** 1.5);
    road(own?.body?.air ? 0.004 : 0.07 * Math.min(1, speed / 34) ** 1.5);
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
  function splash(force: number, distance: number) {
    const near = fade(distance, 8) * clamp(force, 0.04, 1);
    if (near < 0.01) return;
    const t = audio.currentTime;
    const body = filter("lowpass", 900 + 2200 * force);
    body.frequency.exponentialRampToValueAtTime(320, t + 0.4 + 0.5 * force);
    burst(body, 0.5 * near, 0.3 + 0.8 * force, t);
    burst(filter("bandpass", 3400, 0.6), 0.16 * near, 0.25 + 0.5 * force, t);
  }
  return { update, crash, splash };
}
