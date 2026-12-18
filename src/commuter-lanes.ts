import type { Lane } from "./types.ts";
import { delta } from "./motion.ts";
import { keepOnDeck } from "./ion-riders.ts";

// Walk a polyline at a steady pace, keeping to one side of the path and
// looking a little ahead through each bend.
export interface JourneyOptions {
  offset?: number;
  from?: number;
  rest?: boolean;
  keep?: (p: { x: number; z: number }, x: number, z: number) => void;
  stop?: boolean;
  floor?: (x: number, z: number) => number | undefined;
}

export function journey(
  points: number[][],
  pace: number,
  options: JourneyOptions = {},
): Lane & { done: boolean; left: number; length: number } {
  const {
    offset = 0,
    from = 0,
    rest = false,
    stop = false,
    floor,
    keep,
  } = options;
  const marks = [0];
  for (let i = 1; i < points.length; i++)
    marks.push(
      marks[i - 1] +
        Math.hypot(
          points[i][0] - points[i - 1][0],
          points[i][1] - points[i - 1][1],
        ),
    );
  const total = marks.at(-1)!;
  let d = Math.min(from, total),
    time = rest ? 0 : 1,
    segment = 0;
  const sample = (s: number, out: number[]) => {
    s = Math.max(0, Math.min(total, s));
    while (segment > 0 && marks[segment] > s) segment--;
    while (segment < points.length - 2 && marks[segment + 1] < s) segment++;
    const a = points[segment],
      b = points[segment + 1] ?? a;
    const f =
      marks[segment + 1] > marks[segment]
        ? (s - marks[segment]) / (marks[segment + 1] - marks[segment])
        : 0;
    out[0] = a[0] + (b[0] - a[0]) * f;
    out[1] = a[1] + (b[1] - a[1]) * f;
    return out;
  };
  const back = [0, 0],
    ahead = [0, 0],
    here = [0, 0];
  const speed = () => {
    if (d >= total) return 0;
    const start = Math.min(1, 0.25 + time / 0.7);
    const end = stop ? Math.min(1, 0.15 + Math.sqrt((total - d) / 1.4)) : 1;
    return pace * Math.min(start, end);
  };
  const heading = () => {
    sample(d - 0.8, back);
    sample(d + 1.4, ahead);
    return Math.atan2(ahead[0] - back[0], ahead[1] - back[1]);
  };
  const state: {
    x: number;
    z: number;
    angle: number;
    speed: number;
    y: number | undefined;
  } = {
    x: 0,
    z: 0,
    angle: heading(),
    speed: 0,
    y: undefined,
  };
  return {
    h: 0,
    pace,
    keep,
    length: total,
    get done() {
      return d >= total;
    },
    get left() {
      return total - d;
    },
    step(dt: number) {
      time += dt;
      d = Math.min(total, d + speed() * dt);
      if (total - d > 0.3)
        state.angle += delta(state.angle, heading()) * Math.min(1, dt * 7);
    },
    at() {
      sample(d, here);
      const side = offset * Math.min(1, d / 2, (total - d) / 2);
      state.x = here[0] + Math.cos(state.angle) * side;
      state.z = here[1] - Math.sin(state.angle) * side;
      state.speed = speed();
      state.y = floor?.(state.x, state.z);
      return state;
    },
  };
}

export function stand(x: number, z: number, angle: number, face: number): Lane {
  const state = { x, z, angle, speed: 0, y: undefined };
  return {
    h: 0,
    pace: 1.2,
    keep: keepOnDeck,
    done: false,
    step(dt: number) {
      state.angle += delta(state.angle, face) * Math.min(1, dt * 2.5);
    },
    at: () => state,
  };
}
