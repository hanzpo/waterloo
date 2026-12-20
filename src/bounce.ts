import { asset } from "./asset.ts";
import * as T from "three";
import type { RhoRenderer } from "./rho/index.js";
import type { RoomLight, RoomLightJob } from "./room-light.ts";
import { volumes } from "./light-zones.ts";

// A local irradiance field covers the architecture and moving characters.
// It is streamed on approach. At most two filtered texture lookups, independent of the
// number of fixtures. Direct light and character shadows are still dynamic.
let worker: Worker | undefined,
  jobs = 0;
const waiting = new Map<number, (light: RoomLight) => void>();
function field(name: string, { size }: { size: number[] }) {
  if (!worker) {
    worker = new Worker(new URL("./room-light.ts", import.meta.url), {
      type: "module",
    });
    worker.onmessage = ({ data }: MessageEvent<RoomLight>) => {
      waiting.get(data.id)!(data);
      waiting.delete(data.id);
    };
  }
  const job: RoomLightJob = {
    id: jobs++,
    url: new URL(asset("/art/" + name + ".volume"), location.href).href,
    texelCount: size[0] * size[1] * size[2],
  };
  return new Promise<Uint8Array>((resolve, reject) => {
    waiting.set(job.id, ({ texels, error }) =>
      texels ? resolve(texels) : reject(Error(error)),
    );
    worker!.postMessage(job);
  });
}
// Keep both sides of a crossing resident. Blend at the *fragment* position,
// including the view down the bridge ahead of the player.
export function bounce(scene: T.Scene, rho: RhoRenderer) {
  const slots = ([0, 1] as const).map((id) => ({
    id,
    ready: false,
    lo: new T.Vector3(),
    size: new T.Vector3(1, 1, 1),
    zone: null as Zone | null,
    fade: 0,
  }));
  const zones = Object.entries(volumes).map(([name, bounds]) => ({
    name,
    bounds,
    d: 0,
    retry: 0,
  }));
  type Zone = (typeof zones)[number];
  function load(slot: (typeof slots)[number], zone: Zone) {
    slot.zone = zone;
    field(zone.name, zone.bounds)
      .then((texels) => {
        if (slot.zone !== zone) return;
        const [width, height, depth] = zone.bounds.size;
        rho.setRoomTexels(slot.id, [width, height, depth], texels);
        slot.lo.fromArray(zone.bounds.lo);
        slot.size.fromArray(zone.bounds.hi).sub(slot.lo);
        slot.ready = true;
      })
      .catch((e: unknown) => {
        if (slot.zone === zone) slot.zone = null;
        zone.retry = performance.now() + 30000;
        console.warn("Using ambient light in " + zone.name, e);
      });
  }
  const update = (p: { x: number; y: number; z: number }, dt: number) => {
    if (!window.DecompressionStream) return;
    let closest: {
        name: string;
        bounds: { lo: number[]; hi: number[]; size: number[]; datum?: number };
        d: number;
        retry: number;
      } | null = null,
      second: {
        name: string;
        bounds: { lo: number[]; hi: number[]; size: number[]; datum?: number };
        d: number;
        retry: number;
      } | null = null;
    const now = performance.now();
    for (const zone of zones) {
      const { lo, hi } = zone.bounds;
      const d = Math.max(lo[0] - p.x, p.x - hi[0], lo[2] - p.z, p.z - hi[2]);
      if (d > 39 || zone.retry > now) continue;
      // Hysteresis avoids swapping the second slot every time the camera
      // crosses a boundary in a courtyard shared by three buildings.
      zone.d = d - (slots.some((s) => s.zone === zone) ? 2.7 : 0);
      if (!closest || zone.d < closest.d) {
        second = closest;
        closest = zone;
      } else if (!second || zone.d < second.d) second = zone;
    }
    for (const s of slots) {
      const used = s.zone && (s.zone === closest || s.zone === second);
      s.fade =
        used && s.ready
          ? Math.min(1, s.fade + dt * 3.3)
          : Math.max(0, s.fade - dt * 3.85);
      if (!used && s.zone && !s.fade) {
        s.ready = false;
        s.zone = null;
      }
    }
    const gain = 1 / Math.max(0.05, scene.environmentIntensity);
    const [first, next] = slots.map(({ lo, size, fade }) => ({
      low: lo.toArray(),
      size: size.toArray(),
      weight: fade,
      gain,
    }));
    rho.setRooms([first, next]);
    for (const zone of [closest, second]) {
      if (!zone || slots.some((s) => s.zone === zone)) continue;
      const empty = slots.find((s) => !s.zone);
      if (empty) load(empty, zone);
    }
  };
  return update;
}
