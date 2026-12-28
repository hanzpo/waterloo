import { asset } from "./asset.ts";
import type { Player } from "./motion.ts";
import { selectedStation, updateRadio } from "./radio-controls.ts";
import { stations, storePlaylist, type Track } from "./radio-stations.ts";
import { shopAt, type ShopRoom } from "./shop-speakers.ts";
import { storeAcoustics } from "./store-acoustics.ts";

const overlap = 1.35;
const starts = new Map<number, number>();

// A station keeps its place while the player listens to another one.
// Only decode the current song and, near the end, its successor.
function playlist(output: AudioNode, tracks: Track[], start: number) {
  const audio = output.context;
  const span = tracks.reduce((n, s) => n + s.seconds - overlap, 0);
  const pending = new Map<number, AbortController>();
  const playing = new Set<AudioBufferSourceNode>();
  const bus = audio.createGain();
  bus.connect(output);
  let closed = false;
  let retry = 0;
  async function cue(track: Track, at: number) {
    const key = Math.round(at * 1000);
    if (pending.has(key) || audio.currentTime < retry) return;
    const controller = new AbortController();
    pending.set(key, controller);
    try {
      const response = await fetch(asset(track.file), {
        signal: controller.signal,
      });
      if (!response.ok) throw Error(String(response.status));
      const bytes = await response.arrayBuffer();
      if (closed) return;
      const buffer = await audio.decodeAudioData(bytes);
      const t = audio.currentTime,
        begin = Math.max(t, at);
      const end = at + Math.min(track.seconds, buffer.duration);
      if (closed || begin >= end) {
        pending.delete(key);
        return;
      }
      const source = audio.createBufferSource();
      source.buffer = buffer;
      const level = audio.createGain();
      source.connect(level).connect(bus);
      const fade = Math.min(overlap, (end - begin) * 0.45);
      level.gain.setValueAtTime(0, begin);
      level.gain.linearRampToValueAtTime(
        1,
        begin + (begin > at ? Math.min(0.24, fade) : fade),
      );
      level.gain.setValueAtTime(1, end - fade);
      level.gain.linearRampToValueAtTime(0, end);
      playing.add(source);
      source.onended = () => {
        playing.delete(source);
        pending.delete(key);
        level.disconnect();
      };
      source.start(begin, begin - at, end - begin);
    } catch {
      pending.delete(key);
      if (!closed) retry = audio.currentTime + 6;
    }
  }

  let title = "",
    nextCheck = 0;
  function tick() {
    const time = audio.currentTime;
    if (time < nextCheck) return title;
    nextCheck = time + 0.15;
    let at = start + Math.floor((time - start) / span) * span;
    for (const [i, track] of tracks.entries()) {
      const next = at + track.seconds - overlap;
      if (time < next) {
        void cue(track, at);
        if (next - time < 4) void cue(tracks[(i + 1) % tracks.length], next);
        title = track.title;
        return title;
      }
      at = next;
    }
    return "";
  }
  function close() {
    closed = true;
    for (const request of pending.values()) request.abort();
    const t = audio.currentTime;
    bus.gain.setTargetAtTime(0, t, 0.035);
    for (const source of playing) source.stop(t + 0.19);
    setTimeout(() => bus.disconnect(), 260);
  }
  return { tick, close };
}

function carRadio(out: GainNode, station: number) {
  const audio = out.context;
  const level = audio.createGain();
  level.gain.value = 0.145;
  const cabin = audio.createBiquadFilter();
  cabin.frequency.value = 12800;
  cabin.Q.value = -3;
  level.connect(cabin).connect(out);
  if (!starts.has(station)) starts.set(station, audio.currentTime);
  return playlist(level, stations[station].tracks, starts.get(station)!);
}

function inStore(out: GainNode, room: ShopRoom) {
  const space = storeAcoustics(out, room);
  let offset = 0;
  for (const c of room.id) offset = (offset * 31 + c.charCodeAt(0)) >>> 0;
  const songs = playlist(space.input, storePlaylist, -(offset % 997));
  return {
    update(p: Player, yaw: number) {
      songs.tick();
      space.update(p, yaw);
    },
    close() {
      songs.close();
      space.close();
    },
  };
}

let tuned = -1,
  nextShop = 0,
  nextPan = 0;
let radio: ReturnType<typeof carRadio> | undefined;
let shop: ReturnType<typeof inStore> | undefined;
let roomId: string | undefined;

export function music(p: Player, yaw: number, out?: GainNode) {
  const car = !!p.car || p.seated?.kind === "passenger";
  const station = out && car && !p.car?.entry ? selectedStation() : -1;
  if (station !== tuned) {
    radio?.close();
    tuned = station;
    radio = out && station >= 0 ? carRadio(out, station) : undefined;
  }
  updateRadio(car, radio?.tick() ?? "");
  if (!out || car || p.ion || p.bus) {
    shop?.close();
    shop = undefined;
    roomId = undefined;
    nextShop = 0;
    return;
  }
  const t = out.context.currentTime;
  if (t >= nextShop) {
    nextShop = t + 0.12;
    const room = shopAt(p);
    if (room?.id !== roomId) {
      shop?.close();
      shop = room ? inStore(out, room) : undefined;
      roomId = room?.id;
      nextPan = 0;
    }
  }
  if (shop && t >= nextPan) {
    nextPan = t + 1 / 30;
    shop.update(p, yaw);
  }
}
