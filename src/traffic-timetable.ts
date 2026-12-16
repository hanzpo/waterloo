import type { lane } from "./traffic-road.ts";
import { mod } from "./traffic-road.ts";

const lateral = 1.4,
  slowest = 4.2;

// A bus stop in a bay. The four stations after the depth are the lead-in, the
// level boarding area and the return, measured from the stop along the lane.
export interface Berth {
  id: number;
  u: number;
  depth: number;
  enter: number;
  level: number;
  leave: number;
  end: number;
}

// Speeds and a timetable for one kind of vehicle in one lane. Every
// client reads the same position from the shared clock.
export interface Options {
  cruise: number;
  accel: number;
  stops?: Berth[];
  dwell?: number;
  bay?: (u: number) => number;
}

export function timetable(
  track: ReturnType<typeof lane>,
  { cruise, accel, stops = [], dwell = 0, bay }: Options,
) {
  const { road } = track,
    { n, ds } = road;
  const v = new Float64Array(n);
  for (let j = 0; j < n; j++) {
    const u = j * ds;
    v[j] = Math.min(
      cruise,
      Math.max(slowest, Math.sqrt(lateral / Math.max(track.bend(u), 1e-5))),
    );
    if (bay && bay(u) > 0.05) v[j] = Math.min(v[j], 6.5);
  }
  const stopsAt = new Map<number, Berth>();
  for (const stop of stops) {
    const at = Math.round(stop.u / ds) % n;
    stopsAt.set(at, stop);
    v[at] = 0;
  }
  for (let pass = 0; pass < 2; pass++) {
    for (let j = n - 1; j >= 0; j--)
      v[j] = Math.min(v[j], Math.sqrt(v[(j + 1) % n] ** 2 + 2 * 1.2 * ds));
    for (let j = 0; j < n; j++)
      v[j] = Math.min(v[j], Math.sqrt(v[mod(j - 1, n)] ** 2 + 2 * accel * ds));
  }
  const arrive = new Float64Array(n + 1),
    leave = new Float64Array(n);
  for (let j = 0; j < n; j++) {
    leave[j] = arrive[j] + (stopsAt.has(j) ? dwell : 0);
    arrive[j + 1] = leave[j] + (2 * ds) / Math.max(0.2, v[j] + v[(j + 1) % n]);
  }
  const lap = arrive[n];
  function sample(t: number) {
    const laps = Math.floor(t / lap),
      r = t - laps * lap;
    let lo = 0,
      hi = n;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (arrive[mid] <= r) lo = mid;
      else hi = mid;
    }
    const base = laps * road.length;
    if (r < leave[lo])
      return { u: base + stopsAt.get(lo)!.u, v: 0, waiting: r - arrive[lo] };
    const span = arrive[lo + 1] - leave[lo];
    // A bay falls between the metre samples. Both adjoining intervals
    // must meet the same doorway, including a join just after departure.
    const start = stopsAt.get(lo)?.u ?? lo * ds;
    const end = stopsAt.get(lo + 1)?.u ?? (lo + 1) * ds;
    return {
      u: base + start + ((end - start) * (r - leave[lo])) / span,
      v: (end - start) / span,
    };
  }
  const speed = (u: number) => {
    const f = mod(u, road.length) / ds,
      i = Math.floor(f) % n;
    return v[i] + (v[(i + 1) % n] - v[i]) * (f - Math.floor(f));
  };
  const when = (u: number) => leave[Math.round(mod(u, road.length) / ds) % n];
  return { lap, sample, speed, when, v };
}
