import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { Car } from "./types.ts";
import type { Player, Struck, WallEdge } from "./motion.ts";
import type { World } from "./world.ts";
import type { Graph } from "./road-route.ts";
import type { HitOptions } from "./traffic-hits.ts";
import { accessDistance } from "./driving.ts";
import type { actorLibrary } from "./actor-library.ts";
import { trafficDriver } from "./traffic-driver.ts";
import { createCar } from "./car-model.ts";
import { torontoTime } from "./class-change.ts";
import { vehicleRange as show } from "./scenery-fade.ts";
import { groundY } from "./ground-height.ts";
import { delta } from "./motion.ts";
import { graphAt, lane } from "./road-route.ts";
import { clamp } from "./scalar.ts";
import { roadHits } from "./traffic-hits.ts";

// Cars on the city streets near the player. They are not a simulation of the
// town: a small pool appears out of sight, follows the lanes, waits at
// junctions and for anything in the way, and goes when nobody can see it.
// Every game has its own. A crash or a theft turns one into a car of the
// fleet, which every player shares.

const paints = [0x294150, 0xc7cfce, 0x762526, 0x232a31, 0x697378, 0xddd9cc];
const cruise = [0, 16, 14, 12.5, 11];
const decel = 3.2,
  solid = 45,
  far = 300,
  nodeGap = 4.5;

interface Point {
  x: number;
  z: number;
  // The fastest a car takes this point, and the junction it is in.
  cap: number;
  node: number;
}

export interface TownCar {
  mesh: ReturnType<typeof createCar>;
  label: string;
  paint: number;
  length: number;
  width: number;
  height: number;
  on: boolean;
  x: number;
  y: number;
  z: number;
  angle: number;
  v: number;
  pace: number;
  steer: number;
  travel: number;
  brake: boolean;
  path: Point[];
  i: number;
  t: number;
  from: number;
  to: number;
  road: number;
  end: boolean;
  claim: number[];
  range: number;
  edge: WallEdge | null;
  graph: Graph | null;
  still: number;
  blocker: TownCar | null;
  yield?: (closing: number) => unknown;
}

type Seen = { x: number; z: number; length?: number };

// How busy the streets are, from 0 to 1, by the hour in Waterloo.
const weekday = [
  0.12, 0.08, 0.06, 0.06, 0.1, 0.25, 0.55, 0.9, 1, 0.75, 0.6, 0.65, 0.7, 0.65,
  0.65, 0.75, 0.95, 1, 0.8, 0.6, 0.5, 0.4, 0.3, 0.2,
];
const weekend = [
  0.2, 0.15, 0.12, 0.08, 0.06, 0.08, 0.15, 0.25, 0.4, 0.55, 0.65, 0.7, 0.75,
  0.75, 0.7, 0.7, 0.7, 0.65, 0.6, 0.55, 0.5, 0.4, 0.35, 0.25,
];
function busyness(seconds: number) {
  const { day, minutes } = torontoTime(seconds),
    table = day >= 1 && day <= 5 ? weekday : weekend,
    hour = Math.floor(minutes / 60) % 24,
    t = minutes / 60 - Math.floor(minutes / 60);
  return table[hour] + (table[(hour + 1) % 24] - table[hour]) * t;
}

export function townTraffic(
  world: World,
  {
    mobile,
    hit,
    alarm,
    impact,
    others,
  }: HitOptions & {
    mobile: boolean;
    others: () => Iterable<Seen>;
  },
) {
  const cars: TownCar[] = [],
    most = mobile ? 6 : 14,
    claims = new Map<
      number,
      { car: TownCar; at: number; x: number; z: number }
    >(),
    touch = roadHits({ hit, alarm, impact });
  let graph: Graph | null = null,
    centre = { x: Infinity, z: Infinity },
    loading = false,
    spawned = 0,
    elapsed = 0,
    level = 1,
    sampled = -Infinity;
  const events = {
    struck: (_car: TownCar): Car | null | undefined => null,
  };

  function models(list: GLTF[], cast: ReturnType<typeof actorLibrary>) {
    fill((big, length, paint) => {
      const model = list[big ? 2 : 1];
      return createCar(
        model,
        { length, paint },
        trafficDriver(cast, cars.length + 7),
      );
    });
  }
  type Make = (
    big: boolean,
    length: number,
    paint: number,
  ) => ReturnType<typeof createCar>;
  function fill(make: Make) {
    for (let k = 0; k < most; k++) {
      const big = k % 3 === 2,
        length = big ? 4.85 : 4.6,
        paint = paints[k % paints.length];
      const mesh = make(big, length, paint);
      mesh.root.visible = false;
      world.group.add(mesh.root);
      cars.push({
        mesh,
        label: big ? "SUV" : "sedan",
        paint,
        length,
        width: 1.85,
        height: 1.6,
        on: false,
        x: 0,
        y: 0,
        z: 0,
        angle: 0,
        v: 0,
        pace: 1,
        steer: 0,
        travel: 0,
        brake: false,
        path: [],
        i: 0,
        t: 0,
        from: -1,
        to: -1,
        road: -1,
        end: false,
        claim: [],
        range: Infinity,
        edge: null,
        graph: null,
        still: 0,
        blocker: null,
      });
    }
  }

  // The road map follows the player. It is built off the frame that needs it.
  function follow(p: Player) {
    if (loading || Math.hypot(p.x - centre.x, p.z - centre.z) < 220) return;
    loading = true;
    const at = { x: p.x, z: p.z };
    graphAt(at.x, at.z)
      .then((next) => {
        graph = next;
        centre = at;
      })
      .catch(() => {})
      .finally(() => (loading = false));
  }

  const drivable = (g: Graph, e: number) => {
    const { src, cls } = g.edges[e];
    return src === 1 && cls >= 1 && cls <= 4;
  };
  // Junction points close together, such as both sides of a divided road,
  // are one junction.
  const groups = new WeakMap<Graph, Float64Array>();
  let made = 0;
  function junctions(g: Graph) {
    let group = groups.get(g);
    if (group) return group;
    const degree = new Int32Array(g.xs.length),
      root = Int32Array.from(g.xs, (_, k) => k);
    g.edges.forEach(({ a, b }, e) => {
      if (!drivable(g, e)) return;
      degree[a]++;
      degree[b]++;
    });
    const find = (k: number): number =>
      root[k] === k ? k : (root[k] = find(root[k]));
    for (const { a, b } of g.edges)
      if (
        degree[a] > 2 &&
        degree[b] > 2 &&
        Math.hypot(g.xs[a] - g.xs[b], g.zs[a] - g.zs[b]) < 15
      )
        root[find(a)] = find(b);
    const base = ++made * 1e7;
    group = Float64Array.from(root, (_, k) =>
      degree[k] > 2 ? base + find(k) : -1,
    );
    groups.set(g, group);
    return group;
  }

  // Adds the lane of the next road to the car's path, with the corner into it.
  function extend(g: Graph, car: TownCar) {
    const { xs, zs } = g,
      u = car.from,
      v = car.to;
    const onward: [number, number][] = [],
      gap = (a: number, b: number) => Math.hypot(xs[b] - xs[a], zs[b] - zs[a]);
    for (const [w, e] of g.ahead[v])
      if (!drivable(g, e)) continue;
      else if (gap(v, w) >= 1) onward.push([w, e]);
      else
        for (const [w2, e2] of g.ahead[w])
          if (w2 !== v && drivable(g, e2) && gap(v, w2) >= 1)
            onward.push([w2, e2]);
    const ahead = onward.filter(([w]) => w !== u),
      options = ahead.length ? ahead : onward;
    const d1x = xs[v] - xs[u],
      d1z = zs[v] - zs[u],
      l1 = Math.hypot(d1x, d1z) || 1,
      o1 = lane(g.edges[car.road].cls);
    const ax = xs[v] - (d1z / l1) * o1,
      az = zs[v] + (d1x / l1) * o1;
    if (!options.length) {
      car.path.push({ x: ax, z: az, cap: 0, node: -1 });
      car.end = true;
      return;
    }
    const heading = Math.atan2(d1x, d1z);
    let total = 0;
    const weights = options.map(([w]) => {
      const turn = Math.abs(
        delta(heading, Math.atan2(xs[w] - xs[v], zs[w] - zs[v])),
      );
      const weight = turn < 0.5 ? 3 : 1;
      total += weight;
      return weight;
    });
    let roll = Math.random() * total,
      k = 0;
    while (roll > weights[k]) roll -= weights[k++];
    const [w, e] = options[Math.min(k, options.length - 1)];
    const d2x = xs[w] - xs[v],
      d2z = zs[w] - zs[v],
      l2 = Math.hypot(d2x, d2z) || 1,
      o2 = lane(g.edges[e].cls);
    const bx = xs[v] - (d2z / l2) * o2,
      bz = zs[v] + (d2x / l2) * o2,
      r = Math.min(7, l1 * 0.4, l2 * 0.4),
      turn = Math.abs(delta(heading, Math.atan2(d2x, d2z))),
      cap = clamp(cruise[g.edges[e].cls] - turn * 9, 4, 16),
      node = junctions(g)[v];
    const p0x = ax - (d1x / l1) * r,
      p0z = az - (d1z / l1) * r,
      p2x = bx + (d2x / l2) * r,
      p2z = bz + (d2z / l2) * r,
      cx = (ax + bx) / 2,
      cz = (az + bz) / 2;
    car.path.push({ x: p0x, z: p0z, cap, node });
    for (let j = 1; j <= 4; j++) {
      const t = j / 4,
        a = (1 - t) * (1 - t),
        b = 2 * t * (1 - t),
        c = t * t;
      car.path.push({
        x: a * p0x + b * cx + c * p2x,
        z: a * p0z + b * cz + c * p2z,
        cap,
        node: j < 4 ? node : -1,
      });
    }
    car.from = v;
    car.to = w;
    car.road = e;
  }

  const ahead = (car: TownCar) => {
    let left = -car.t;
    for (let j = car.i; j + 1 < car.path.length; j++) {
      const a = car.path[j],
        b = car.path[j + 1];
      left += Math.hypot(b.x - a.x, b.z - a.z);
    }
    return left;
  };

  // A new car on a street out of sight, facing along it.
  function spawn(g: Graph, p: Player, view: { x: number; z: number }) {
    const car = cars.find((c) => !c.on);
    if (!car) return;
    const ring: number[] = [];
    g.edges.forEach(({ a, b }, e) => {
      const d = Math.hypot(
        (g.xs[a] + g.xs[b]) / 2 - p.x,
        (g.zs[a] + g.zs[b]) / 2 - p.z,
      );
      if (
        d > 70 &&
        d < 230 &&
        drivable(g, e) &&
        Math.hypot(g.xs[b] - g.xs[a], g.zs[b] - g.zs[a]) > 10
      )
        ring.push(e);
    });
    for (let tries = 0; tries < 8 && ring.length; tries++) {
      const e = ring[Math.floor(Math.random() * ring.length)];
      const { a, b, way } = g.edges[e];
      const [u, v] =
        way === -1 || (!way && Math.random() < 0.5) ? [b, a] : [a, b];
      const mx = (g.xs[u] + g.xs[v]) / 2,
        mz = (g.zs[u] + g.zs[v]) / 2,
        d = Math.hypot(mx - p.x, mz - p.z);
      if (d < 70 || d > 230) continue;
      const dx = mx - p.x,
        dz = mz - p.z,
        facing = (dx * view.x + dz * view.z) / d;
      if (facing > 0 && d < show + 15) continue;
      if (cars.some((c) => c.on && Math.hypot(c.x - mx, c.z - mz) < 20))
        continue;
      const l = Math.hypot(g.xs[v] - g.xs[u], g.zs[v] - g.zs[u]) || 1,
        o = lane(g.edges[e].cls);
      const nx = -(g.zs[v] - g.zs[u]) / l,
        nz = (g.xs[v] - g.xs[u]) / l;
      car.path = [
        { x: g.xs[u] + nx * o, z: g.zs[u] + nz * o, cap: 16, node: -1 },
      ];
      car.from = u;
      car.to = v;
      car.road = e;
      car.end = false;
      car.graph = g;
      car.i = 0;
      car.t = l / 2;
      release(car);
      car.still = 0;
      car.pace = 0.9 + Math.random() * 0.2;
      car.v = cruise[g.edges[e].cls] * 0.7;
      extend(g, car);
      place(car, 0);
      car.y = groundY(car.x, car.z, p.y + 20);
      car.angle = Math.atan2(g.xs[v] - g.xs[u], g.zs[v] - g.zs[u]);
      car.on = true;
      return;
    }
  }

  function release(car: TownCar) {
    for (const k of car.claim) if (claims.get(k)?.car === car) claims.delete(k);
    car.claim.length = 0;
  }

  function retire(car: TownCar) {
    car.on = false;
    car.mesh.root.visible = false;
    car.graph = null;
    release(car);
    unwall(car);
  }

  // Moves the car along its path by `ds`.
  function place(car: TownCar, ds: number) {
    car.t += ds;
    const { path } = car;
    while (car.i + 1 < path.length) {
      const a = path[car.i],
        b = path[car.i + 1],
        l = Math.hypot(b.x - a.x, b.z - a.z);
      if (car.t < l) {
        const f = l ? car.t / l : 0;
        car.x = a.x + (b.x - a.x) * f;
        car.z = a.z + (b.z - a.z) * f;
        return Math.atan2(b.x - a.x, b.z - a.z);
      }
      car.t -= l;
      car.i++;
    }
    const last = path[path.length - 1];
    car.x = last.x;
    car.z = last.z;
    car.t = 0;
    return car.angle;
  }

  // How far the car can go along its path before it reaches something in
  // its lane.
  function room(car: TownCar, p: Player) {
    const { path } = car,
      segs: number[] = [];
    let start = -car.t;
    for (let j = car.i; j + 1 < path.length && start < 40; j++) {
      const a = path[j],
        b = path[j + 1];
      segs.push(start, a.x, a.z, b.x, b.z);
      start += Math.hypot(b.x - a.x, b.z - a.z);
    }
    let free = Infinity,
      by: Seen | null = null;
    const look = (o: Seen, size: number) => {
      if (Math.abs(o.x - car.x) > 45 || Math.abs(o.z - car.z) > 45) return;
      const wide = 1.3 + size * 0.3;
      for (let k = 0; k < segs.length; k += 5) {
        const ax = segs[k + 1],
          az = segs[k + 2],
          dx = segs[k + 3] - ax,
          dz = segs[k + 4] - az,
          l = Math.hypot(dx, dz) || 1,
          along = ((o.x - ax) * dx + (o.z - az) * dz) / l;
        if (along < -wide || along > l + wide) continue;
        const across = Math.abs((o.x - ax) * dz - (o.z - az) * dx) / l;
        if (across > wide) continue;
        const gap = segs[k] + along - car.length / 2 - size - 2.2;
        if (segs[k] + along > 0.5 && gap < free) {
          free = gap;
          by = o;
        }
        return;
      }
    };
    // Two town cars that wait on each other: the first in the pool goes.
    for (const other of cars)
      if (
        other.on &&
        other !== car &&
        !(
          car.still > 3 &&
          other.blocker === car &&
          cars.indexOf(car) < cars.indexOf(other)
        )
      )
        look(other, other.length / 2);
    for (const o of others()) look(o, (o.length ?? 1) / 2);
    look(p, p.car ? p.car.length / 2 : 0.4);
    car.blocker = by && cars.includes(by) ? by : null;
    return free;
  }

  // The fastest the car may go now: bends, a dead end, junctions held by
  // another car, and what is in front of it.
  function limit(car: TownCar, p: Player, now: number) {
    const { path } = car;
    let best = cruise[1] * car.pace,
      d = -car.t;
    const ahead: { node: number; d: number; x: number; z: number }[] = [];
    for (let j = car.i + 1; j < path.length && d < 45; j++) {
      const a = path[j - 1],
        b = path[j];
      d += Math.hypot(b.x - a.x, b.z - a.z);
      best = Math.min(
        best,
        Math.sqrt(b.cap * b.cap + 2 * decel * Math.max(0, d)),
      );
      if (b.node >= 0 && d < 20 && !ahead.some((q) => q.node === b.node))
        ahead.push({ node: b.node, d, x: b.x, z: b.z });
    }
    for (const k of car.claim)
      if (!ahead.some((q) => q.node === k) && claims.get(k)?.car === car)
        claims.delete(k);
    car.claim = car.claim.filter((k) => ahead.some((q) => q.node === k));
    const taken = ahead.find(({ node }) => {
      const held = claims.get(node);
      return (
        held &&
        held.car !== car &&
        held.car.on &&
        now - held.at < 6000 &&
        Math.hypot(held.car.x - held.x, held.car.z - held.z) < 25
      );
    });
    if (taken && car.still < 6) {
      const first =
        ahead.find(({ node }) => !car.claim.includes(node)) ?? taken;
      best = Math.min(
        best,
        Math.sqrt(2 * decel * Math.max(0, first.d - nodeGap)),
      );
    } else {
      car.claim = ahead.map((q) => q.node);
      for (const { node, x, z } of ahead) {
        const held = claims.get(node);
        if (held?.car === car && car.v < 0.5) continue;
        claims.set(node, {
          car,
          at: now,
          x: held?.car === car ? held.x : x,
          z: held?.car === car ? held.z : z,
        });
      }
    }
    const clear = room(car, p);
    return Math.min(best, Math.sqrt(2 * 4 * Math.max(0, clear)));
  }

  function drive(car: TownCar, p: Player, dt: number, now: number) {
    const g = car.graph!;
    if (!car.end && ahead(car) < 50) extend(g, car);
    if (car.i > 24) {
      car.path.splice(0, car.i);
      car.i = 0;
    }
    const want = limit(car, p, now),
      before = car.angle;
    car.brake = want < car.v - 0.5;
    car.v = Math.max(0, car.v + clamp(want - car.v, -7 * dt, 2.2 * dt));
    car.still = car.v < 0.2 ? car.still + dt : 0;
    const heading = place(car, car.v * dt);
    car.angle += delta(car.angle, heading) * Math.min(1, dt * 10);
    car.travel += car.v * dt;
    const yaw = delta(before, car.angle) / Math.max(dt, 1e-3);
    car.steer = clamp((yaw * 2.75) / Math.max(car.v, 1), -0.5, 0.5);
    car.y = groundY(car.x, car.z, car.y + 1.5);
  }

  function unwall(car: TownCar) {
    if (car.edge) world.walls.remove(car.edge);
    car.edge = null;
  }
  function wall(car: TownCar) {
    const r = car.width / 2,
      end = car.length / 2 - r,
      s = Math.sin(car.angle),
      c = Math.cos(car.angle);
    const edge = (car.edge = world.walls
      .between(car.y - 0.38, car.y + car.height)
      .add(
        [car.x - s * end, car.z - c * end],
        [car.x + s * end, car.z + c * end],
        r,
      ));
    edge.vehicle = true;
    edge.owner = car as unknown as Struck;
    car.yield ??= (closing: number) =>
      closing > 2.5 ? events.struck(car) : undefined;
  }

  function update(
    dt: number,
    p: Player,
    clock: number,
    camera: { matrixWorld: { elements: ArrayLike<number> } },
    pedestrians: Player[],
  ) {
    const e = camera.matrixWorld.elements,
      lx = -e[8],
      lz = -e[10],
      ll = Math.hypot(lx, lz) || 1,
      view = { x: lx / ll, z: lz / ll };
    if (!cars.length) return;
    follow(p);
    if (!graph) return;
    elapsed += dt;
    const now = elapsed * 1000;
    if (now - sampled > 5000) {
      sampled = now;
      level = busyness(clock);
    }
    const wanted = Math.round(most * (0.15 + 0.85 * level)),
      count = cars.filter((c) => c.on).length;
    if (count < wanted && now - spawned > 400) {
      spawned = now;
      spawn(graph, p, view);
    }
    for (const car of cars) {
      if (!car.on) continue;
      unwall(car);
      const d = Math.hypot(car.x - p.x, car.z - p.z);
      car.range = d;
      const dx = car.x - p.x,
        dz = car.z - p.z,
        behind = dx * view.x + dz * view.z < -16;
      if (
        d > far ||
        (d > 160 && behind) ||
        (car.end && car.v < 0.1 && (behind || d > show)) ||
        (car.still > 15 && (behind || d > show)) ||
        (count > wanted && d > 120 && behind)
      ) {
        retire(car);
        continue;
      }
      drive(car, p, dt, now);
      const seen = d < show;
      car.mesh.root.visible = seen;
      if (!seen) continue;
      car.mesh.detail?.(d, mobile);
      car.mesh.update({
        x: car.x,
        y: car.y,
        z: car.z,
        angle: car.angle,
        steer: car.steer,
        travel: car.travel,
        brake: car.brake,
        lamps: true,
      });
      if (d >= solid) continue;
      wall(car);
      if (car.v > 1.3) {
        const pose = { x: car.x, z: car.z, angle: car.angle };
        if (!p.car && !p.down) touch(car, pose, p, "self");
        for (const n of pedestrians)
          if (!n.down && Math.hypot(n.x - car.x, n.z - car.z) < 8)
            touch(car, pose, n, "walker");
      }
    }
  }

  function beside(p: Player) {
    let best: TownCar | null = null,
      distance = Infinity;
    for (const car of cars) {
      if (!car.on || !car.mesh.root.visible) continue;
      const d = accessDistance(p, car, world.walls, car.v);
      if (d < distance) {
        best = car;
        distance = d;
      }
    }
    return best;
  }

  return Object.assign(update, {
    models,
    fill,
    retire,
    beside,
    events,
    *obstacles() {
      for (const car of cars) if (car.on) yield car;
    },
  });
}
