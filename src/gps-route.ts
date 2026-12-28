// The road and path network of the GPS, the search for the best way through it
// and the turns on that way. scripts/gps.ts makes the network.
export const kinds = {
  highway: 0,
  main: 1,
  street: 2,
  lane: 3,
  path: 4,
  steps: 5,
} as const;
export type Mode = "walk" | "ride" | "drive";
export type Turning =
  | "left"
  | "right"
  | "slight left"
  | "slight right"
  | "sharp left"
  | "sharp right"
  | "back"
  | "roundabout";
export interface Turn {
  type: Turning;
  // Degrees to the right of the way in.
  angle: number;
  at: number;
  name: string;
  exit?: number;
}
export interface Ask {
  mode: Mode;
  x: number;
  z: number;
  // The way a car points, as a unit vector.
  facing?: [number, number] | undefined;
  to: { x: number; z: number };
}
export interface Route {
  // x and z of each point.
  points: number[];
  turns: Turn[];
}
export interface NetworkFile {
  names: string[];
  nodes: number[];
  edges: number[][];
}
interface Edge {
  a: number;
  b: number;
  kind: number;
  name: string;
  one: boolean;
  round: boolean;
  walk: boolean;
  drive: boolean;
  pts: number[];
  length: number;
}
interface Leg {
  edge: Edge;
  forward: boolean;
}
interface Snap {
  edge: Edge;
  // Metres from the start of the line.
  s: number;
  d: number;
  dx: number;
  dz: number;
}

// Metres each second, by kind of line.
const speeds: Record<Mode, number[]> = {
  drive: [25, 14, 10, 4, 0, 0],
  ride: [0, 5, 6, 5.5, 5.5, 0.6],
  walk: [0, 1.3, 1.4, 1.4, 1.5, 1.3],
};
const fastest = { drive: 25, ride: 6, walk: 1.5 };
const turnBack = 25;
const { PI, abs, atan2, hypot, min, max } = Math;

export function unpackNetwork({
  names,
  nodes: deltas,
  edges: rows,
}: NetworkFile) {
  const xs: number[] = [],
    zs: number[] = [];
  for (let i = 0, x = 0, z = 0; i < deltas.length; i += 2) {
    x += deltas[i];
    z += deltas[i + 1];
    xs.push(x / 10);
    zs.push(z / 10);
  }
  const edges = rows.map(([flags, name, a, b, ...rest]): Edge => {
    const pts = [xs[a], zs[a]];
    let x = Math.round(xs[a] * 10),
      z = Math.round(zs[a] * 10);
    for (let i = 0; i < rest.length; i += 2) {
      x += rest[i];
      z += rest[i + 1];
      pts.push(x / 10, z / 10);
    }
    pts.push(xs[b], zs[b]);
    let length = 0;
    for (let i = 2; i < pts.length; i += 2)
      length += hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]);
    return {
      a,
      b,
      kind: flags & 7,
      name: names[name],
      one: !!(flags & 8),
      round: !!(flags & 16),
      walk: !!(flags & 32),
      drive: !!(flags & 64),
      pts,
      length,
    };
  });
  return { xs, zs, edges };
}

export function network(file: NetworkFile) {
  const { xs, zs, edges } = unpackNetwork(file);
  const links: Leg[][] = xs.map(() => []);
  for (const edge of edges) {
    links[edge.a].push({ edge, forward: true });
    links[edge.b].push({ edge, forward: false });
  }
  const open = (e: Edge, mode: Mode) => (mode === "drive" ? e.drive : e.walk);
  const allowed = ({ edge, forward }: Leg, mode: Mode) =>
    open(edge, mode) && (forward || mode !== "drive" || !edge.one);
  const time = (e: Edge, mode: Mode, metres = e.length) =>
    metres / speeds[mode][e.kind];

  function snap(x: number, z: number, mode: Mode) {
    let best: Snap | undefined;
    for (const edge of edges) {
      if (!open(edge, mode)) continue;
      const { pts } = edge;
      let s = 0;
      for (let i = 2; i < pts.length; i += 2) {
        const ax = pts[i - 2],
          az = pts[i - 1],
          ux = pts[i] - ax,
          uz = pts[i + 1] - az,
          l = hypot(ux, uz);
        const t = l
          ? min(1, max(0, ((x - ax) * ux + (z - az) * uz) / (l * l)))
          : 0;
        const d = hypot(x - ax - ux * t, z - az - uz * t);
        if (!best || d < best.d)
          best = {
            edge,
            s: s + l * t,
            d,
            dx: ux / (l || 1),
            dz: uz / (l || 1),
          };
        s += l;
      }
    }
    return best;
  }

  // The points of a line between two distances along it.
  function part({ pts }: Edge, from: number, to: number) {
    const [low, high] = from < to ? [from, to] : [to, from],
      out: number[][] = [];
    let s = 0;
    for (let i = 2; i < pts.length; i += 2) {
      const ax = pts[i - 2],
        az = pts[i - 1],
        l = hypot(pts[i] - ax, pts[i + 1] - az);
      const point = (at: number) => [
        ax + ((pts[i] - ax) * (at - s)) / (l || 1),
        az + ((pts[i + 1] - az) * (at - s)) / (l || 1),
      ];
      if (s + l >= low && s <= high) {
        if (!out.length) out.push(point(max(low, s)));
        out.push(point(min(high, s + l)));
      }
      s += l;
    }
    return from < to ? out : out.reverse();
  }

  function search(ask: Ask) {
    const { mode, facing } = ask,
      from = snap(ask.x, ask.z, mode),
      goal = snap(ask.to.x, ask.to.z, mode);
    if (!from || !goal) return null;
    const gx = ask.to.x,
      gz = ask.to.z;
    const ahead = (n: number) =>
      max(0, hypot(xs[n] - gx, zs[n] - gz) - goal.d) / fastest[mode];
    const against = (forward: boolean) => {
      if (!facing) return 0;
      const along = facing[0] * from.dx + facing[1] * from.dz;
      return (forward ? along : -along) < -0.3 ? turnBack : 0;
    };
    const cost = new Map<number, number>(),
      back = new Map<number, Leg | null>(),
      done = new Set<number>();
    const heap: [cost: number, node: number][] = [];
    function push(item: [number, number]) {
      let i = heap.push(item) - 1;
      while (i) {
        const up = (i - 1) >> 1;
        if (heap[up][0] <= item[0]) break;
        heap[i] = heap[up];
        i = up;
      }
      heap[i] = item;
    }
    function pop() {
      const top = heap[0],
        last = heap.pop()!;
      if (!heap.length) return top;
      let i = 0;
      for (;;) {
        let k = 2 * i + 1;
        if (k >= heap.length) break;
        if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++;
        if (heap[k][0] >= last[0]) break;
        heap[i] = heap[k];
        i = k;
      }
      heap[i] = last;
      return top;
    }
    function reach(node: number, c: number, by: Leg | null) {
      if (c >= (cost.get(node) ?? Infinity)) return;
      cost.set(node, c);
      back.set(node, by);
      push([c + ahead(node), node]);
    }
    let best = Infinity,
      last: { node: number; forward: boolean } | null = null;
    for (const forward of [true, false]) {
      const { edge, s } = from;
      if (!allowed({ edge, forward }, mode)) continue;
      const extra = against(forward);
      if (edge === goal.edge && (forward ? goal.s >= s : goal.s <= s)) {
        const c = extra + time(edge, mode, abs(goal.s - s));
        if (c < best) {
          best = c;
          last = null;
        }
      }
      reach(
        forward ? edge.b : edge.a,
        extra + time(edge, mode, forward ? edge.length - s : s),
        null,
      );
    }
    while (heap.length) {
      const [least, node] = pop();
      if (least >= best) break;
      if (done.has(node)) continue;
      done.add(node);
      const here = cost.get(node)!;
      for (const leg of links[node]) {
        if (!allowed(leg, mode)) continue;
        const { edge, forward } = leg;
        if (edge === goal.edge) {
          const c =
            here + time(edge, mode, forward ? goal.s : edge.length - goal.s);
          if (c < best) {
            best = c;
            last = { node, forward };
          }
        }
        const junction = mode === "drive" && links[node].length > 2 ? 1.5 : 0;
        reach(
          forward ? edge.b : edge.a,
          here + junction + time(edge, mode),
          leg,
        );
      }
    }
    if (best === Infinity) return null;
    const legs: { edge: Edge; from: number; to: number }[] = [];
    if (!last) legs.push({ edge: from.edge, from: from.s, to: goal.s });
    else {
      legs.push({
        edge: goal.edge,
        from: last.forward ? 0 : goal.edge.length,
        to: goal.s,
      });
      let { node } = last;
      for (let leg = back.get(node); leg; leg = back.get(node)) {
        const { edge, forward } = leg;
        legs.push({
          edge,
          from: forward ? 0 : edge.length,
          to: forward ? edge.length : 0,
        });
        node = forward ? edge.a : edge.b;
      }
      legs.push({
        edge: from.edge,
        from: from.s,
        to: node === from.edge.b ? from.edge.length : 0,
      });
      legs.reverse();
    }
    return legs;
  }

  function find(ask: Ask): Route | null {
    const legs = search(ask);
    if (!legs) return null;
    const points: number[] = [],
      starts: number[] = [];
    let length = 0;
    for (const { edge, from, to } of legs) {
      starts.push(length);
      for (const [x, z] of part(edge, from, to)) {
        const n = points.length,
          d = n ? hypot(x - points[n - 2], z - points[n - 1]) : 1;
        if (d < 0.05) continue;
        if (n) length += d;
        points.push(x, z);
      }
    }
    return { points, turns: turnsOn(legs, points, starts, length, ask.mode) };
  }

  function turnsOn(
    legs: { edge: Edge; from: number; to: number }[],
    points: number[],
    starts: number[],
    length: number,
    mode: Mode,
  ) {
    const driving = mode === "drive",
      look = driving ? 14 : 5,
      least = driving ? 28 : 38,
      near = driving ? 22 : 9;
    const pointAt = walker(points);
    // Degrees to the right from the way in to the way out.
    const bend = (s: number, t: number) => {
      const [ax, az] = pointAt(max(0, s - look)),
        [bx, bz] = pointAt(s),
        [cx, cz] = pointAt(t),
        [dx, dz] = pointAt(min(length, t + look));
      const turn = atan2(dz - cz, dx - cx) - atan2(bz - az, bx - ax);
      return (atan2(Math.sin(turn), Math.cos(turn)) * 180) / PI;
    };
    const nameFrom = (i: number) => {
      for (let k = i; k < legs.length && starts[k] - starts[i] < 40; k++)
        if (legs[k].edge.name) return legs[k].edge.name;
      return "";
    };
    const turns: Turn[] = [];
    for (let i = 1; i < legs.length; i++) {
      const { edge, from } = legs[i],
        at = starts[i],
        node = from ? edge.b : edge.a;
      if (driving && edge.round && !legs[i - 1].edge.round) {
        let exit = 0,
          k = i;
        for (; k < legs.length && legs[k].edge.round; k++) {
          const end = legs[k].to ? legs[k].edge.b : legs[k].edge.a;
          if (links[end].some((l) => !l.edge.round && allowed(l, mode))) exit++;
        }
        if (k < legs.length)
          turns.push({
            type: "roundabout",
            angle: bend(at, starts[k]),
            at,
            name: nameFrom(k),
            exit,
          });
        i = k;
        continue;
      }
      const ways = links[node].filter((l) => open(l.edge, mode)).length;
      if (ways < 3 || at < 3) continue;
      const angle = bend(at, at);
      if (abs(angle) < least) continue;
      const last = turns.at(-1);
      // Two bends close together, such as an offset crossing, are one turn.
      if (last && last.type !== "roundabout" && at - last.at < near) {
        const both = bend(last.at, at);
        if (abs(both) < least) turns.pop();
        else Object.assign(last, { angle: both, name: nameFrom(i) });
        continue;
      }
      turns.push({ type: "left", angle, at, name: nameFrom(i) });
    }
    for (const turn of turns)
      if (turn.type !== "roundabout") turn.type = typeOf(turn.angle);
    return turns;
  }
  return { find, snap };
}

function typeOf(angle: number): Turning {
  const size = abs(angle),
    side = angle > 0 ? "right" : "left";
  return size > 165
    ? "back"
    : size > 125
      ? `sharp ${side}`
      : size > 50
        ? side
        : `slight ${side}`;
}

// Gives the point at a distance along a line of points.
export function walker(points: number[]) {
  const ends = [0];
  for (let i = 2; i < points.length; i += 2)
    ends.push(
      ends.at(-1)! +
        hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]),
    );
  return (s: number): [number, number] => {
    let low = 1,
      high = ends.length - 1;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (ends[mid] < s) low = mid + 1;
      else high = mid;
    }
    const i = low * 2,
      l = ends[low] - ends[low - 1],
      t = l ? min(1, max(0, (s - ends[low - 1]) / l)) : 0;
    return [
      points[i - 2] + (points[i] - points[i - 2]) * t,
      points[i - 1] + (points[i + 1] - points[i - 1]) * t,
    ];
  };
}
