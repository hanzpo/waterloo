import type { Player } from "./motion.ts";
import type { ShopRoom } from "./inside.ts";
import { clamp } from "./scalar.ts";

type Position = ShopRoom["speakers"][number];

// First wall returns, followed by a diffuse stereo tail. Larger rooms have
// wider delays and longer decay. The direct sound stays on the HRTF paths.
function reflections(audio: BaseAudioContext, size: number) {
  const rate = audio.sampleRate;
  const scale = clamp(size / 80, 0, 1);
  const decay = 0.48 + 1.24 * scale;
  const start = 0.009 + 0.035 * scale;
  const buffer = audio.createBuffer(2, Math.ceil(decay * rate), rate);
  for (let ear = 0; ear < 2; ear++) {
    const samples = buffer.getChannelData(ear);
    for (let i = 0; i < 6; i++) {
      const offset = start * (1 + i * 0.48) + Math.random() * 0.004;
      samples[Math.floor(offset * rate)] =
        ((i % 2 ? -1 : 1) * 0.42) / (1 + i * 0.36);
    }
    const first = Math.floor(start * 1.8 * rate);
    const fall = Math.exp(-6.91 / (rate * decay));
    let level = Math.sqrt(15 / (rate * decay));
    for (let i = first; i < samples.length; i++) {
      samples[i] += level * (2 * Math.random() - 1);
      level *= fall;
    }
  }
  return buffer;
}

function speaker(
  feed: AudioNode,
  room: AudioNode,
  dry: AudioNode,
  point: Position,
) {
  const audio = feed.context;
  const level = audio.createGain();
  level.gain.value = 0;
  const travel = audio.createDelay(0.35);
  const tone = audio.createBiquadFilter();
  tone.Q.value = -3;
  const pan = audio.createPanner();
  pan.panningModel = "HRTF";
  pan.rolloffFactor = 0;
  feed.connect(level).connect(travel).connect(tone);
  tone.connect(room);
  tone.connect(pan).connect(dry);
  let fresh = true;
  function update(p: Player, sin: number, cos: number, t: number) {
    const x = point[0] - p.x;
    const y = point[1] - p.y - (p.seated ? 1.18 : 1.6);
    const z = point[2] - p.z;
    const distance = Math.hypot(x, y, z);
    // Work in camera space to keep the global listener available to other sounds.
    const ease = fresh ? 0.002 : 0.035;
    pan.positionX.setTargetAtTime(cos * x - sin * z, t, ease);
    pan.positionY.setTargetAtTime(y, t, ease);
    pan.positionZ.setTargetAtTime(sin * x + cos * z, t, ease);
    travel.delayTime.setTargetAtTime(Math.min(0.34, distance / 343), t, ease);
    tone.frequency.setTargetAtTime(
      2600 + 9100 / (1 + 0.15 * distance),
      t,
      0.06,
    );
    level.gain.setTargetAtTime(0.18 / (1 + 0.23 * distance), t, 0.065);
    fresh = false;
  }
  function release() {
    level.gain.setTargetAtTime(0, audio.currentTime, 0.035);
    setTimeout(() => {
      feed.disconnect(level);
      pan.disconnect();
      tone.disconnect();
    }, 260);
  }
  return { update, release };
}

export function storeAcoustics(out: GainNode, room: ShopRoom) {
  const audio = out.context;
  const input = audio.createBiquadFilter();
  input.channelCountMode = "explicit";
  input.channelCount = 1;
  input.type = "highpass";
  input.frequency.value = 132;
  input.Q.value = -2;
  const reverb = audio.createConvolver();
  reverb.normalize = false;
  reverb.buffer = reflections(audio, room.size);
  const damp = audio.createBiquadFilter();
  damp.frequency.value = 3900;
  const send = audio.createGain();
  send.gain.value = 0.26 + 0.17 * Math.min(1, room.size / 60);
  const exit = audio.createGain();
  send.connect(damp).connect(reverb).connect(exit).connect(out);

  const active = new Map<Position, ReturnType<typeof speaker>>();
  let lastX = Infinity,
    lastZ = Infinity;
  function update(p: Player, yaw: number) {
    const sin = Math.sin(yaw),
      cos = Math.cos(yaw);
    const t = audio.currentTime;
    // Keep the same speakers near the boundary between two ceiling bays.
    if (Math.abs(p.x - lastX) + Math.abs(p.z - lastZ) > 0.28) {
      lastX = p.x;
      lastZ = p.z;
      const distance = (q: Position) =>
        ((q[0] - p.x) ** 2 + (q[2] - p.z) ** 2) * (active.has(q) ? 0.92 : 1);
      const closest = [...room.speakers]
        .sort((a, b) => distance(a) - distance(b))
        .slice(0, 3);
      for (const [point, src] of active) {
        if (closest.includes(point)) continue;
        src.release();
        active.delete(point);
      }
      for (const point of closest) {
        if (!active.has(point))
          active.set(point, speaker(input, send, exit, point));
      }
    }
    for (const src of active.values()) src.update(p, sin, cos, t);
  }
  function close() {
    exit.gain.setTargetAtTime(0, audio.currentTime, 0.085);
    for (const src of active.values()) src.release();
    setTimeout(() => {
      exit.disconnect();
      reverb.disconnect();
    }, 590);
  }
  return { input, update, close };
}
