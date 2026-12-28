import type { Inside } from "./inside.ts";
import type { Flight } from "./levels.ts";
import type { LotPlan } from "./city-buildings.ts";
import type { Walls, WallEdge } from "./motion.ts";
import type { Point } from "./types.ts";
import * as T from "three";
import { textures as t } from "./build.ts";
import { pottedFig } from "./davis-lounge-furniture.ts";
import { groundY } from "./ground-height.ts";
import { chair, sofa, table, television } from "./icon-furniture.ts";
import { Interior, finish, graphite, nickel } from "./icon-interior.ts";
import { flight, levelAt, stairEdges } from "./levels.ts";

const HOME = 1,
  SHOP = 2;
const lining = 0.22,
  slab = 0.2,
  headroom = 2.5,
  strip = 0.95,
  hall = 2.05,
  hallDepth = 1.9;

const px = (v: number) => (v - 5) / 246;

// The window or door of an atlas cell in pixels, as the facade draws it.
function cellRect(row: number, col: number) {
  if (col === 4) return row >= 4 ? [39, 35, 178, 210] : [84.5, 68, 87, 177];
  if (col === 5 || col === 6) return [12, 46, 232, 197];
  if (col < 1 || col > 3) return null;
  const w = (row >= 4 ? [0, 207, 231, 162] : [0, 105, 173, 86])[col];
  const h = row >= 4 ? (col === 2 ? 197 : 157) : col === 3 ? 98 : 112;
  const y = row >= 4 ? 28 : col === 3 ? 65 : 57;
  return [Math.floor((256 - w) / 2), y, w, h];
}

// The atlas column of one bay, as the facade shader picks it.
function cellAt(
  side: LotPlan["sides"][number],
  row: number,
  k: number,
  s: number,
) {
  const { mode, phase, door } = side;
  const ground = s === 0;
  if (ground && k === door) return mode === SHOP ? 6 : 4;
  if (mode === SHOP && ground) return 5;
  if (mode !== HOME && mode !== SHOP) return -1;
  const pattern = (k + phase) % 5;
  let col = pattern < 2 ? 1 : pattern < 4 ? 2 : 3;
  if (row < 4 && !ground && col === 2) col = 1;
  if (row >= 4 && pattern < 1) col = 3;
  return col;
}

function inPolygon(ring: Point[], x: number, z: number) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i],
      [bx, bz] = ring[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax)
      hit = !hit;
  }
  return hit;
}

function inward(ring: Point[]) {
  let area = 0;
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    area += x * v - u * z;
  });
  return ring.map(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    const length = Math.hypot(u - x, v - z);
    const ex = (u - x) / length,
      ez = (v - z) / length;
    return {
      ex,
      ez,
      nx: area > 0 ? -ez : ez,
      nz: area > 0 ? ex : -ex,
      length,
    };
  });
}

// The outline moved in by the wall lining. Each corner is where the two
// moved sides meet.
function inset(ring: Point[], sides: ReturnType<typeof inward>, d: number) {
  return ring.map((a, j): Point => {
    const i = (j + ring.length - 1) % ring.length;
    const p = sides[i],
      q = sides[j];
    const p1 = [a[0] + p.nx * d, a[1] + p.nz * d],
      p2 = [a[0] + q.nx * d, a[1] + q.nz * d];
    const cross = p.ex * q.ez - p.ez * q.ex;
    if (Math.abs(cross) < 0.05)
      return [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    const s = ((p2[0] - p1[0]) * q.ez - (p2[1] - p1[1]) * q.ex) / cross;
    const corner: Point = [p1[0] + p.ex * s, p1[1] + p.ez * s];
    return Math.hypot(corner[0] - a[0], corner[1] - a[1]) > 4 * d
      ? [p2[0], p2[1]]
      : corner;
  });
}

const wallTints = [0xece8df, 0xe6e0d2, 0xdde2dd, 0xe9e2d8, 0xe2ddd6];
const cloths = [0x5d6b7a, 0x8a6f58, 0x6f7a62, 0x9a8f84, 0x4d4f57];
const doorTints = [0xf1efe9, 0x2f3b45, 0x6c2f2a, 0x354a3a];
const goods = [
  0xc9472f, 0x2f6fb0, 0xe2b33d, 0x3d8a56, 0xf0ebe0, 0x8b3d7a, 0xd87a2c,
];

class Rooms extends Interior {
  turn = 0;
  override frame(x: number, z: number, angle = 0) {
    this.turn = angle;
    return super.frame(x, z, angle);
  }
  override block(x: number, z: number, w: number, d: number, high = false) {
    const a = this.turn;
    if (Math.abs(Math.sin(a)) > 0.5) [w, d] = [d, w];
    const c = Math.cos(a),
      s = Math.sin(a);
    const corner = (i: number, j: number): Point => [
      x + (c * i * w) / 2 + (s * j * d) / 2,
      z - (s * i * w) / 2 + (c * j * d) / 2,
    ];
    const p = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
    p.forEach((q, i) => this.walls.add(q, p[(i + 1) % 4], 0, high));
  }
}

function recorder(walls: Walls, lo: number, hi: number, list: WallEdge[]) {
  const view = walls.between(lo, hi);
  const add = view.add.bind(view);
  view.add = (...args: Parameters<Walls["add"]>) => {
    const edge = add(...args);
    list.push(edge);
    return edge;
  };
  return view;
}

export interface Built {
  shop: Inside["shop"];
  group: T.Group;
  edges: WallEdge[];
  floor(x: number, z: number, h: number): number | undefined;
  contains(x: number, z: number): boolean;
  door: { x: number; z: number; y: number; yaw: number };
  till: { x: number; z: number; y: number } | null;
  dispose(): void;
}

export function buildInterior(lot: LotPlan, walls: Walls): Built {
  const { ring, front, datum, storey, skin, seed } = lot;
  let random = seed || 1;
  const rand = () =>
    (random = (Math.imul(random, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = <V>(list: V[]) => list[Math.floor(rand() * list.length)];
  const sides = inward(ring);
  const inner = inset(ring, sides, lining);
  const b = new Rooms(0.01, 0.01, 0.01);
  b.instances.clear();
  const edges: WallEdge[] = [];
  const plaster = new T.MeshStandardMaterial({
    color: pick(wallTints),
    roughness: 0.93,
  });
  const ceilingMat = new T.MeshStandardMaterial({
    color: 0xf4f3ef,
    roughness: 0.95,
  });
  const fab = finish();

  const ax = ring[front][0],
    az = ring[front][1];
  const tu = sides[front],
    nv = { x: tu.nx, z: tu.nz };
  const localOf = ([x, z]: Point) => [
    (x - ax) * tu.ex + (z - az) * tu.ez,
    (x - ax) * nv.x + (z - az) * nv.z,
  ];
  const span = inner.map(localOf);
  let u0 = Math.min(...span.map((p) => p[0])),
    u1 = Math.max(...span.map((p) => p[0]));
  const v0 = Math.min(...span.map((p) => p[1])),
    v1 = Math.max(...span.map((p) => p[1]));
  let W = u1 - u0;
  const D = v1 - v0;

  let ground = datum;
  for (const [x, z] of [...ring, lot.entry])
    ground = Math.max(ground, groundY(x, z, datum) + 0.03);
  // The floor is above the highest ground around the walls. On a slope, the
  // storeys move up with it to keep the headroom.
  const base = Math.max(datum, ground + headroom + slab - storey),
    floorAt = (k: number) => (k ? base + k * storey : ground);

  // The front door on the inside, from the bay that the facade draws.
  const doorSide = lot.sides[front];
  const doorRect = cellRect(skin, doorSide.mode === SHOP ? 6 : 4)!;
  const n = doorSide.bays;
  const doorMid =
    (tu.length *
      (n -
        doorSide.door -
        (px(doorRect[0]) + px(doorRect[0] + doorRect[2])) / 2)) /
    n;
  const doorU = doorMid - u0;
  const mirror = doorU > W / 2;
  const world = (U: number, V: number): Point => {
    const u = mirror ? u1 - U : u0 + U,
      v = v0 + V;
    return [ax + tu.ex * u + nv.x * v, az + tu.ez * u + nv.z * v];
  };
  const dirU = mirror ? { x: -tu.ex, z: -tu.ez } : { x: tu.ex, z: tu.ez };
  const facing = {
    "U+": Math.atan2(dirU.x, dirU.z),
    "U-": Math.atan2(-dirU.x, -dirU.z),
    "V+": Math.atan2(nv.x, nv.z),
    "V-": Math.atan2(-nv.x, -nv.z),
  };
  let doorAt = mirror ? W - doorU : doorU;
  const doorV = lining + 0.75 - v0;
  const taken: number[][] = [];
  const fits = (U0: number, V0: number, U1: number, V1: number) => {
    for (const [U, V] of [
      [U0, V0],
      [U1, V0],
      [U1, V1],
      [U0, V1],
      [(U0 + U1) / 2, (V0 + V1) / 2],
    ]) {
      const [x, z] = world(U, V);
      if (!inPolygon(inner, x, z)) return false;
    }
    for (const p of inner) {
      const [u, v] = localOf(p);
      const U = mirror ? u1 - u : u - u0,
        V = v - v0;
      if (U > U0 + 0.01 && U < U1 - 0.01 && V > V0 + 0.01 && V < V1 - 0.01)
        return false;
    }
    return true;
  };
  const clear = (U0: number, V0: number, U1: number, V1: number) =>
    !taken.some(([a, c, e, g]) => U0 < e && U1 > a && V0 < g && V1 > c) &&
    fits(U0, V0, U1, V1);
  const claim = (U0: number, V0: number, U1: number, V1: number) => {
    if (Math.hypot((U0 + U1) / 2 - doorAt, (V0 + V1) / 2 - doorV) > 16)
      return false;
    if (!clear(U0, V0, U1, V1)) return false;
    taken.push([U0, V0, U1, V1]);
    return true;
  };

  // Stairs climb beside a hall, one flight above another. The hall side
  // starts where the first straight wall long enough for them is found,
  // nearest the door.
  const steps = Math.max(10, Math.round(storey / 0.19)),
    run = steps * 0.26;
  let stairFrom = hallDepth,
    stairs = false,
    shift = 0;
  if (lot.floors >= 2 && floorAt(1) - floorAt(0) > 2.3)
    search: for (let s = 0; s + hall + 2.7 <= W && s < 12; s += 0.5)
      for (
        let v = Math.max(1.1, doorV - 1);
        v + run + 1.1 <= D && v < doorV + 12;
        v += 0.5
      )
        if (
          fits(s + 0.02, v - 1, s + hall, v + run + 1) &&
          !(
            s < doorAt + 0.9 &&
            s + hall > doorAt - 0.9 &&
            v - 0.1 < doorV + 0.9 &&
            v + run + 1 > doorV - 1
          )
        ) {
          stairs = true;
          stairFrom = v;
          shift = s;
          break search;
        }
  if (mirror) u1 -= shift;
  else u0 += shift;
  W -= shift;
  doorAt -= shift;
  taken.push([doorAt - 0.9, doorV - 1, doorAt + 0.9, doorV + 0.9]);
  const F = stairs ? Math.min(lot.floors, 3) : 1;
  const levels = Array.from({ length: F }, (_, k) => floorAt(k));
  const top = base + F * storey - slab;
  const flights: Flight[] = [];
  const hole = [
    [0.05, stairFrom],
    [strip + 0.02, stairFrom],
    [strip + 0.02, stairFrom + run],
    [0.05, stairFrom + run],
  ].map(([U, V]) => world(U, V));
  if (stairs) taken.push([0, stairFrom - 0.1, hall, stairFrom + run + 1]);

  function quad(points: number[][], normal: number[], m: T.Material) {
    const [p0, p1, p2] = points;
    const e1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]],
      e2 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
    const nx = e1[1] * e2[2] - e1[2] * e2[1],
      ny = e1[2] * e2[0] - e1[0] * e2[2],
      nz = e1[0] * e2[1] - e1[1] * e2[0];
    const list =
      nx * normal[0] + ny * normal[1] + nz * normal[2] < 0
        ? [...points].reverse()
        : points;
    b.face(
      list,
      m,
      list.map(([x, y, z]) => [x + z, y]),
    );
  }

  // Wall lining with the same openings as the facade.
  const frames: number[][] = [];
  let doorway: { s0: number; s1: number; y1: number } | null = null;
  ring.forEach((a, i) => {
    const side = sides[i],
      plan = lot.sides[i];
    const I0 = inner[i],
      I1 = inner[(i + 1) % ring.length];
    const sOf = ([x, z]: Point) => (x - a[0]) * side.ex + (z - a[1]) * side.ez;
    const sA = sOf(I0),
      sB = sOf(I1);
    if (sB - sA < 0.05) return;
    edges.push(walls.between(levels[0] - 1, top + 1).add(I0, I1, 0.05));
    const at = (s: number, y: number, d = lining) => [
      a[0] + side.ex * s + side.nx * d,
      y,
      a[1] + side.ez * s + side.nz * d,
    ];
    const normal = [side.nx, 0, side.nz];
    const holes: number[][] = [];
    for (let s = 0; s < F; s++)
      for (let k = 0; k < plan.bays; k++) {
        const col = cellAt(plan, skin, k, s);
        const rect = col < 0 ? null : cellRect(skin, col);
        if (!rect) continue;
        const [x, y, w, h] = rect;
        const bays = plan.bays,
          L = side.length;
        const h0 = Math.max(
          base + (s + 1 - px(y + h)) * storey,
          floorAt(s) + (col >= 4 ? 0 : 0.3),
        );
        const h1 = Math.min(base + (s + 1 - px(y)) * storey, top - 0.05);
        const s0 = Math.max(sA + 0.05, (L * (bays - k - px(x + w))) / bays),
          s1 = Math.min(sB - 0.05, (L * (bays - k - px(x))) / bays);
        if (s1 - s0 < 0.2 || h1 - h0 < 0.3) continue;
        holes.push([s0, s1, h0, h1, col]);
        if (i === front && s === 0 && col >= 4 && !doorway)
          doorway = { s0, s1, y1: h1 };
      }
    const cuts = [
      ...new Set([sA, sB, ...holes.flatMap(([s0, s1]) => [s0, s1])]),
    ].sort((p, q) => p - q);
    const y0 = levels[0] - 0.02,
      y1 = top + 0.02;
    for (let j = 1; j < cuts.length; j++) {
      const l = cuts[j - 1],
        r = cuts[j],
        mid = (l + r) / 2;
      const open = holes
        .filter(([s0, s1]) => s0 < mid && s1 > mid)
        .map(([, , h0, h1]) => [h0, h1])
        .sort((p, q) => p[0] - q[0]);
      let from = y0;
      for (const [h0, h1] of [...open, [y1, y1]]) {
        if (h0 - from > 0.005)
          quad(
            [at(l, from), at(r, from), at(r, h0), at(l, h0)],
            normal,
            plaster,
          );
        from = Math.max(from, h1);
      }
    }
    for (const [s0, s1, h0, h1, col] of holes) {
      quad(
        [at(s0, h0, 0), at(s0, h0), at(s0, h1), at(s0, h1, 0)],
        [side.ex, 0, side.ez],
        plaster,
      );
      quad(
        [at(s1, h0, 0), at(s1, h1, 0), at(s1, h1), at(s1, h0)],
        [-side.ex, 0, -side.ez],
        plaster,
      );
      quad(
        [at(s0, h1, 0), at(s1, h1, 0), at(s1, h1), at(s0, h1)],
        [0, -1, 0],
        plaster,
      );
      if (col < 4)
        quad(
          [at(s0, h0, 0), at(s0, h0), at(s1, h0), at(s1, h0, 0)],
          [0, 1, 0],
          plaster,
        );
      if (col >= 4) continue;
      const centre = at((s0 + s1) / 2, 0, 0.07);
      const angle = Math.atan2(-side.ez, side.ex);
      frames.push([centre[0], centre[2], angle, s1 - s0, h0, h1]);
      const sill = at((s0 + s1) / 2, h0 - 0.02, lining + 0.03);
      b.box(
        sill[0],
        sill[1],
        sill[2],
        s1 - s0 + 0.1,
        0.04,
        0.12,
        0xf3f1ea,
        angle,
        0,
        0,
        t.painted,
      );
    }
    if (i === front && doorway) {
      const { s0, s1, y1: head } = doorway;
      const centre = at((s0 + s1) / 2, 0, 0.06);
      const angle = Math.atan2(-side.ez, side.ex);
      const tall = head - levels[0];
      if (doorSide.mode === SHOP)
        b.box(
          centre[0],
          levels[0] + tall / 2,
          centre[2],
          s1 - s0,
          tall,
          0.03,
          0xffffff,
          angle,
          0,
          0,
          t.insideGlass,
        );
      else {
        b.box(
          centre[0],
          levels[0] + tall / 2,
          centre[2],
          s1 - s0,
          tall,
          0.045,
          pick(doorTints),
          angle,
          0,
          0,
          t.painted,
        );
        const knob = at(s0 + 0.08, levels[0] + 1.0, 0.1);
        b.pole(
          knob[0],
          knob[1],
          knob[2],
          0.05,
          0.05,
          nickel,
          angle,
          Math.PI / 2,
          0,
          t.zinc,
        );
      }
    }
  });
  for (const [x, z, angle, w, h0, h1] of frames) {
    const mid = (h0 + h1) / 2,
      c = Math.cos(angle),
      s = Math.sin(angle);
    for (const k of [-1, 1]) {
      b.box(
        x + (c * k * w) / 2,
        mid,
        z - (s * k * w) / 2,
        0.05,
        h1 - h0,
        0.05,
        0xf4f2ec,
        angle,
        0,
        0,
        t.painted,
      );
      b.box(
        x,
        k < 0 ? h0 + 0.025 : h1 - 0.025,
        z,
        w,
        0.05,
        0.05,
        0xf4f2ec,
        angle,
        0,
        0,
        t.painted,
      );
    }
    if (w > 0.9)
      b.box(x, mid, z, 0.04, h1 - h0, 0.04, 0xf4f2ec, angle, 0, 0, t.painted);
  }

  // Floors, ceilings and the stairs between them.
  const business = lot.use === "business";
  const groundFloor =
    lot.kind === "shop" ? t.terrazzo : business ? t.tile : t.wood;
  const upperFloor = business ? t.broadloom : t.wood;
  const bathRects: [number, ...Point[]][] = [];
  const floorHoles = (k: number) => (k > 0 ? [hole] : []);
  for (let k = 0; k < F; k++) {
    const y = levels[k];
    if (k > 0) b.floor(inner, y - slab, ceilingMat, [hole], true);
    b.floor(inner, y, k ? upperFloor : groundFloor, floorHoles(k));
    if (k > 0)
      for (let j = 0; j < 4; j++) {
        const p = hole[j],
          q = hole[(j + 1) % 4];
        const ox = (p[0] + q[0]) / 2,
          oz = (p[1] + q[1]) / 2;
        const [cx, cz] = world(strip / 2, stairFrom + run / 2);
        quad(
          [
            [p[0], y - slab, p[1]],
            [q[0], y - slab, q[1]],
            [q[0], y, q[1]],
            [p[0], y, p[1]],
          ],
          [cx - ox, 0, cz - oz],
          plaster,
        );
      }
  }
  b.floor(inner, top, ceilingMat, [], true);

  const climb = (k: number) => {
    const low = levels[k],
      high = k + 1 < F ? levels[k + 1] : low;
    const [sx, sz] = world(strip / 2, stairFrom),
      [ex, ez] = world(strip / 2, stairFrom + run);
    const f = flight([sx, low, sz], [ex, high, ez], strip - 0.04, steps);
    flights.push(f);
    const rise = (high - low) / steps,
      tread = run / steps,
      angle = Math.atan2(-(ez - sz), ex - sx);
    for (let i = 0; i < steps; i++) {
      const [x, z] = world(strip / 2, stairFrom + tread * (i + 0.5));
      const h = rise * (i + 1);
      const thick = k === 0 ? h : Math.min(h, rise + 0.08);
      b.box(
        x,
        low + h - thick / 2,
        z,
        tread + 0.02,
        thick,
        strip - 0.04,
        0xa77c55,
        angle,
        0,
        0,
        fab.oak,
      );
    }
    if (k > 0) {
      const [x, z] = world(strip / 2, stairFrom + run / 2);
      b.box(
        x,
        (low + high) / 2 - rise / 2 - 0.12,
        z,
        Math.hypot(run, high - low),
        0.08,
        strip - 0.04,
        0xf1efe9,
        angle,
        0,
        Math.atan2(high - low, run),
        plaster,
      );
    }
    const rail = (U: number) => {
      const [p0, p1] = [world(U, stairFrom), world(U, stairFrom + run)];
      const dx = p1[0] - p0[0],
        dz = p1[1] - p0[1];
      b.box(
        (p0[0] + p1[0]) / 2,
        (low + high) / 2 + 0.92,
        (p0[1] + p1[1]) / 2,
        Math.hypot(dx, dz, high - low),
        0.05,
        0.06,
        0x6e4f36,
        angle,
        0,
        Math.atan2(high - low, run),
        fab.walnut,
      );
    };
    rail(strip);
    const lowWalls = recorder(walls, low - 0.5, low + 0.6, edges);
    lowWalls.add(
      world(strip, stairFrom + 0.5),
      world(strip, stairFrom + run),
      0.05,
    );
    if (k === 0)
      lowWalls.add(
        world(0, stairFrom + run),
        world(strip, stairFrom + run),
        0.05,
      );
    stairEdges(recorder(walls, -1e4, 1e4, edges), f, false);
  };
  if (stairs) {
    for (let k = 0; k + 1 < F; k++) climb(k);
    const y = levels[F - 1];
    const guard = recorder(walls, y - 0.5, y + 1.5, edges);
    guard.add(
      world(strip, stairFrom + 0.3),
      world(strip, stairFrom + run),
      0.05,
    );
    guard.add(world(0, stairFrom), world(strip, stairFrom), 0.05);
    for (const [p0, p1] of [
      [world(strip + 0.03, stairFrom), world(strip + 0.03, stairFrom + run)],
      [world(0.05, stairFrom - 0.03), world(strip + 0.03, stairFrom - 0.03)],
    ]) {
      const dx = p1[0] - p0[0],
        dz = p1[1] - p0[1],
        long = Math.hypot(dx, dz),
        angle = Math.atan2(-dz, dx);
      b.box(
        (p0[0] + p1[0]) / 2,
        y + 0.95,
        (p0[1] + p1[1]) / 2,
        long,
        0.05,
        0.06,
        0x6e4f36,
        angle,
        0,
        0,
        fab.walnut,
      );
      for (let d = 0; d <= long; d += 0.12) {
        const x = p0[0] + (dx * d) / long,
          z = p0[1] + (dz * d) / long;
        b.box(
          x,
          y + 0.47,
          z,
          0.025,
          0.94,
          0.025,
          0xf1efe9,
          angle,
          0,
          0,
          t.painted,
        );
      }
    }
  }

  // Inner walls run from floor to ceiling, with door openings.
  function partition(
    k: number,
    U0: number,
    V0: number,
    U1: number,
    V1: number,
    doors: number[],
    wide = 0.9,
  ) {
    const y = levels[k],
      ceiling = k + 1 < F ? levels[k + 1] - slab : top,
      base = b.datum;
    const along = Math.abs(U1 - U0) > Math.abs(V1 - V0);
    const length = along ? U1 - U0 : V1 - V0;
    const cuts = [0, ...doors.flatMap((d) => [d, d + wide]), length];
    taken.push(
      along ? [U0, V0 - 0.08, U1, V0 + 0.08] : [U0 - 0.08, V0, U0 + 0.08, V1],
    );
    for (const d of doors)
      taken.push(
        along
          ? [U0 + d, V0 - 0.8, U0 + d + wide, V0 + 0.8]
          : [U0 - 0.8, V0 + d, U0 + 0.8, V0 + d + wide],
      );
    const view = recorder(walls, y - 0.5, ceiling - 0.3, edges);
    for (let j = 0; j < cuts.length; j += 2) {
      const a = cuts[j],
        c = cuts[j + 1];
      const point = (s: number) =>
        along ? world(U0 + s, V0) : world(U0, V0 + s);
      for (let s = a; s < c - 0.05; s += 0.25) {
        const e = Math.min(c, s + 0.25);
        const [x, z] = point((s + e) / 2);
        if (!inPolygon(inner, x, z)) continue;
        const p = point(s),
          q = point(e);
        const angle = Math.atan2(-(q[1] - p[1]), q[0] - p[0]);
        b.box(
          x,
          (y + ceiling) / 2 - base,
          z,
          e - s + 0.002,
          ceiling - y,
          0.1,
          0xffffff,
          angle,
          0,
          0,
          plaster,
        );
        view.add(p, q, 0.06);
      }
      if (j + 2 < cuts.length) {
        const s = cuts[j + 1],
          e = cuts[j + 2];
        const [x, z] = point((s + e) / 2);
        if (!inPolygon(inner, x, z)) continue;
        const p = point(s),
          q = point(e);
        const angle = Math.atan2(-(q[1] - p[1]), q[0] - p[0]);
        const head = Math.min(y + 2.1, ceiling);
        b.box(
          x,
          (head + ceiling) / 2 - base,
          z,
          e - s,
          ceiling - head,
          0.1,
          0xffffff,
          angle,
          0,
          0,
          plaster,
        );
      }
    }
  }

  const at = (U: number, V: number, face: keyof typeof facing) => {
    const [x, z] = world(U, V);
    return b.frame(x, z, facing[face]);
  };
  const lamp = (k: number, U: number, V: number) => {
    const [x, z] = world(U, V);
    const ceiling = k + 1 < F ? levels[k + 1] - slab : top;
    const y = ceiling - b.datum;
    b.pole(x, y - 0.009, z, 0.14, 0.018, nickel, 0, 0, 0, t.zinc);
    b.pole(x, y - 0.02, z, 0.1, 0.006, 0xfff2dd, 0, 0, 0, t.lit);
  };
  const lights = (
    k: number,
    U0: number,
    V0: number,
    U1: number,
    V1: number,
  ) => {
    const nu = Math.min(10, Math.max(1, Math.round((U1 - U0) / 3))),
      nw = Math.min(10, Math.max(1, Math.round((V1 - V0) / 3)));
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nw; j++) {
        const U = U0 + ((i + 0.5) * (U1 - U0)) / nu,
          V = V0 + ((j + 0.5) * (V1 - V0)) / nw;
        if (fits(U - 0.1, V - 0.1, U + 0.1, V + 0.1)) lamp(k, U, V);
      }
  };

  function bed(U: number, V: number, face: keyof typeof facing, width: number) {
    const f = at(U, V, face);
    const l = 2.05,
      cloth = pick(cloths);
    f.box(0, 0.17, 0, width, 0.22, l, 0x5a4636, fab.walnut);
    f.pad(0, 0.4, 0.02, width - 0.04, 0.24, l - 0.06, 0xf1efea, fab.fabric);
    f.pad(0, 0.5, 0.3, width + 0.02, 0.08, l * 0.66, cloth, fab.fabric);
    for (const k of width > 1.2 ? [-1, 1] : [0])
      f.pad(
        (k * width) / 4,
        0.58,
        -l / 2 + 0.28,
        width > 1.2 ? width / 2 - 0.12 : width - 0.2,
        0.14,
        0.38,
        0xfaf8f4,
        fab.fabric,
      );
    f.box(
      0,
      0.55,
      -l / 2 - 0.03,
      width + 0.08,
      1.1,
      0.06,
      0x5a4636,
      fab.walnut,
    );
    f.contact(0, 0, width + 0.5, l + 0.4);
    f.block(0, 0, width, l);
    for (const k of [-1, 1]) {
      const u = k * (width / 2 + 0.3);
      f.box(u, 0.27, -l / 2 + 0.22, 0.45, 0.54, 0.4, 0x6d5644, fab.walnut);
      f.pole(u, 0.6, -l / 2 + 0.22, 0.14, 0.12, 0xd8d4cc, t.painted);
      f.shade(u, 0.78, -l / 2 + 0.22, 0.28, 0.24, 0.28, 0xf3ead8, fab.fabric);
    }
  }
  function dresser(U: number, V: number, face: keyof typeof facing) {
    const f = at(U, V, face);
    f.box(0, 0.42, 0, 1.2, 0.84, 0.5, 0x7a604a, fab.walnut);
    for (let i = 0; i < 3; i++)
      f.box(0, 0.16 + i * 0.26, 0.252, 1.1, 0.2, 0.01, 0x6a523f, fab.walnut);
    f.contact(0, 0, 1.6, 0.9);
    f.block(0, 0, 1.2, 0.5);
  }
  function toilet(U: number, V: number, face: keyof typeof facing) {
    const f = at(U, V, face);
    f.oval(0, 0.3, 0.08, 0.38, 0.4, 0.52, 0xf7f7f5, t.painted);
    f.box(0, 0.42, 0.08, 0.36, 0.04, 0.46, 0xf7f7f5, t.painted);
    f.box(0, 0.62, -0.2, 0.42, 0.4, 0.18, 0xf7f7f5, t.painted);
    f.block(0, 0, 0.42, 0.65);
  }
  function vanity(U: number, V: number, face: keyof typeof facing) {
    const f = at(U, V, face);
    f.box(0, 0.42, 0, 0.9, 0.84, 0.5, 0x8a8f8c, t.painted);
    f.box(0, 0.86, 0, 0.94, 0.04, 0.52, 0xe8e6e0, fab.stone);
    f.oval(0, 0.89, 0.02, 0.42, 0.06, 0.32, 0xfbfbfa, t.painted);
    f.pole(0, 0.97, -0.2, 0.03, 0.16, nickel, t.zinc);
    f.box(0, 1.5, -0.24, 0.8, 0.8, 0.02, 0xb6c2c6, t.zinc);
    f.block(0, 0, 0.9, 0.5);
  }
  function tub(U: number, V: number, face: keyof typeof facing) {
    const f = at(U, V, face);
    f.box(0, 0.28, 0, 1.65, 0.56, 0.75, 0xf7f7f5, t.painted);
    f.box(0, 0.565, 0, 1.45, 0.01, 0.55, 0xd9dfe2, t.painted);
    f.pole(0.7, 1.9, -0.3, 0.12, 0.03, nickel, t.zinc);
    f.block(0, 0, 1.65, 0.75);
  }
  function kitchen(
    U: number,
    V: number,
    face: keyof typeof facing,
    length: number,
  ) {
    const f = at(U, V, face);
    const cabinet = pick([0xf2f0ea, 0x37414a, 0x7d8b7b, 0xc8b79c]);
    const run = length - 0.95,
      mid = -0.475;
    f.box(mid, 0.44, 0, run, 0.86, 0.6, cabinet, t.painted);
    f.box(mid, 0.89, 0, run + 0.02, 0.04, 0.63, 0xe4e1da, fab.stone);
    f.box(mid - run / 4, 0.913, 0.02, 0.6, 0.008, 0.48, 0x1b1c1e, t.painted);
    f.box(mid + run / 4, 0.911, 0.02, 0.55, 0.008, 0.4, 0xb8bbbd, t.zinc);
    f.pole(mid + run / 4, 1.05, -0.2, 0.03, 0.28, nickel, t.zinc);
    f.box(length / 2 - 0.45, 0.9, 0, 0.8, 1.8, 0.7, 0xd9dcdd, t.zinc);
    f.contact(0, 0, length + 0.4, 1.1);
    f.block(0, 0, length, 0.65);
  }
  function rug(U: number, V: number, w: number, d: number) {
    const [x, z] = world(U, V);
    b.box(
      x,
      0.006,
      z,
      d,
      0.012,
      w,
      pick(cloths),
      facing["U+"],
      0,
      0,
      fab.fabric,
    );
  }
  function desk(U: number, V: number, face: keyof typeof facing) {
    const f = at(U, V, face);
    f.box(0, 0.735, 0, 1.4, 0.03, 0.7, 0xe9e4da, t.painted);
    for (const k of [-1, 1])
      f.box(k * 0.67, 0.36, 0, 0.04, 0.72, 0.64, 0x3b3d41, t.painted);
    f.box(0, 1.02, -0.22, 0.56, 0.33, 0.03, graphite, t.painted);
    f.box(0, 1.02, -0.204, 0.53, 0.3, 0.002, 0x203040, t.glass);
    f.pole(0, 0.82, -0.25, 0.04, 0.16, nickel, t.zinc);
    f.box(0, 0.755, 0.08, 0.44, 0.012, 0.14, 0x2a2b2e, t.painted);
    f.block(0, 0, 1.4, 0.7);
  }
  function counter(U: number, V: number, face: keyof typeof facing, w: number) {
    const f = at(U, V, face);
    f.box(0, 0.52, 0, w, 1.04, 0.6, 0x3a3f45, t.painted);
    f.box(0, 1.06, 0, w + 0.04, 0.04, 0.64, 0xd8d3c8, fab.stone);
    f.box(w / 2 - 0.35, 1.2, -0.1, 0.36, 0.24, 0.26, 0x26282b, t.painted);
    f.contact(0, 0, w + 0.5, 1.1);
    f.block(0, 0, w, 0.6);
  }
  function shelves(
    U: number,
    V: number,
    face: keyof typeof facing,
    length: number,
    double: boolean,
  ) {
    const f = at(U, V, face);
    const depth = double ? 0.9 : 0.45;
    f.box(0, 0.06, 0, length, 0.12, depth, 0xd9d9d6, t.painted);
    f.box(
      0,
      0.8,
      double ? 0 : -depth / 2 + 0.02,
      length,
      1.6,
      0.04,
      0xd9d9d6,
      t.painted,
    );
    for (let level = 0; level < 4; level++) {
      const y = 0.12 + level * 0.42;
      f.box(0, y, 0, length, 0.03, depth, 0xe6e6e3, t.painted);
      for (const sideOf of double ? [-1, 1] : [1]) {
        const v = double ? (sideOf * depth) / 4 : 0.03;
        for (let u = -length / 2 + 0.16; u < length / 2 - 0.1; u += 0.26) {
          const h = 0.16 + rand() * 0.16;
          f.box(
            u,
            y + 0.015 + h / 2,
            v,
            0.22,
            h,
            depth / (double ? 2.6 : 1.4),
            pick(goods),
            t.painted,
          );
        }
      }
    }
    f.contact(0, 0, length + 0.3, depth + 0.4);
    f.block(0, 0, length, depth);
  }
  function plant(U: number, V: number) {
    if (!claim(U - 0.4, V - 0.4, U + 0.4, V + 0.4)) return;
    const [x, z] = world(U, V);
    pottedFig(b, x, 0, z, rand() * 6);
  }
  function meeting(k: number, U0: number, V0: number) {
    if (!claim(U0, V0, U0 + 4, V0 + 3.6)) return false;
    partition(k, U0, V0, U0 + 4, V0, [0.4]);
    partition(k, U0, V0, U0, V0 + 3.6, []);
    const f = at(U0 + 2, V0 + 1.9, "U+");
    f.box(0, 0.74, 0, 2.2, 0.04, 1.1, 0x6d5644, fab.walnut);
    f.pole(0, 0.37, 0, 0.12, 0.72, graphite, t.painted);
    f.block(0, 0, 2.2, 1.1);
    for (const u of [-0.7, 0, 0.7])
      for (const s of [-1, 1]) {
        const [x, z] = world(U0 + 2 + u, V0 + 1.9 + s * 0.85);
        chair(b, x, z, s > 0 ? facing["V-"] : facing["V+"]);
      }
    return true;
  }

  // Every storey gets its own furniture at its own height.
  let shop: Built["shop"];
  let till: Built["till"] = null;
  const office = (k: number) => {
    const from = stairs ? hall + 0.3 : 0.6;
    if (W > 9 && D > 8) meeting(k, W - 4.05, D - 3.65);
    for (let V = k === 0 ? 4 : 1.2; V + 1.6 < D; V += 2.4)
      for (let U = from; U + 1.5 < W; U += 1.6)
        if (claim(U, V - 1.2, U + 1.5, V + 0.45)) {
          desk(U + 0.75, V, "V-");
          const [x, z] = world(U + 0.75, V - 0.6);
          chair(b, x, z, facing["V+"]);
        }
    plant(W - 0.6, 0.6);
    plant(from + 0.4, D - 0.6);
  };
  const fixed = taken.slice();
  for (let k = 0; k < F; k++) {
    taken.splice(0, taken.length, ...fixed);
    b.datum = levels[k];
    b.walls = recorder(walls, levels[k] - 0.5, levels[k] + 2.2, edges);
    lights(k, -shift, 0, W, D);
    if (lot.use === "home") {
      const rooms = stairs ? hall : 0;
      if (k === 0) {
        const backRooms = !stairs && D > 7 && W > 5;
        const mid = D * (backRooms ? 0.48 : 0.5);
        const bath = backRooms && W >= 6.2 ? 2.4 : 0;
        if (backRooms)
          partition(0, 0, mid, W, mid, bath ? [0.3, W - bath + 0.3] : [0.3]);
        else if (W - rooms > 2.6)
          partition(0, rooms, mid, W, mid, [(W - rooms) / 2 - 0.9], 1.8);
        if (claim(W - 0.5, mid / 2 - 0.8, W - 0.05, mid / 2 + 0.8)) {
          const [x, z] = world(W - 0.12, mid / 2);
          television(b.frame(x, z, facing["U-"]), 0, 1.15, 0, 1.3);
          const f = at(W - 0.3, mid / 2, "U-");
          f.box(0, 0.25, 0, 1.6, 0.5, 0.42, 0x4e3e31, fab.walnut);
          f.block(0, 0, 1.6, 0.42);
        }
        if (claim(W - 4.3, mid / 2 - 1.2, W - 3.2, mid / 2 + 1.2))
          sofa(b, ...world(W - 3.75, mid / 2), facing["U+"]);
        if (claim(W - 2.8, mid / 2 - 0.6, W - 1.9, mid / 2 + 0.6)) {
          table(b, ...world(W - 2.35, mid / 2), facing["U+"], 1.1, 0.6, true);
          rug(W - 2.9, mid / 2, 3, 2.4);
        }
        plant(stairs ? hall - 0.45 : 0.5, 0.6);
        if (backRooms) {
          const length = mid - hallDepth - 0.3;
          if (length > 1.8 && claim(0.02, hallDepth + 0.1, 0.7, mid - 0.15))
            kitchen(0.34, hallDepth + 0.1 + length / 2, "U+", length);
          if (bath) {
            partition(0, W - bath, mid, W - bath, D, []);
            bathRects.push([
              levels[0],
              world(W - bath, mid),
              world(W, mid),
              world(W, D),
              world(W - bath, D),
            ]);
            if (claim(W - bath + 0.1, D - 0.8, W - 0.1, D - 0.05))
              tub(W - bath / 2, D - 0.42, "V-");
            if (claim(W - 0.6, mid + 1.3, W - 0.05, mid + 2.1))
              toilet(W - 0.38, mid + 1.7, "U-");
            if (claim(W - bath + 0.1, mid + 0.95, W - bath + 0.65, mid + 1.95))
              vanity(W - bath + 0.3, mid + 1.45, "U+");
          }
          if (claim(0.1, mid + 0.6, 2.3, mid + 3))
            bed(1.15, mid + 1.8, "U+", W - bath > 3.6 ? 1.5 : 1);
          if (claim(W - bath - 1.4, D - 0.6, W - bath - 0.1, D - 0.05))
            dresser(W - bath - 0.75, D - 0.3, "V-");
        } else {
          const length = W - rooms - 0.15;
          if (length > 1.8 && claim(rooms + 0.1, D - 0.7, W - 0.05, D - 0.05))
            kitchen((rooms + W) / 2, D - 0.35, "V-", length);
          const cx = (rooms + W) / 2,
            cz = mid + (D - mid - 0.7) / 2;
          if (claim(cx - 1.3, cz - 1.1, cx + 1.3, cz + 1.1)) {
            table(b, ...world(cx, cz), facing["U+"], 1.6, 0.9, true);
            for (const u of [-0.45, 0.45])
              for (const s of [-1, 1]) {
                const [x, z] = world(cx + u, cz + s * 0.75);
                chair(b, x, z, s > 0 ? facing["V-"] : facing["V+"]);
              }
          }
        }
      } else {
        const bathDepth = D >= 6.4 ? 2.5 : 0;
        const rest = D - bathDepth;
        const count = Math.max(1, Math.floor(rest / 3.2));
        const doors: number[] = [];
        for (let j = 0; j < count; j++) {
          const V0 = (j * rest) / count,
            V1 = ((j + 1) * rest) / count;
          doors.push(V0 + 0.2);
          if (j) partition(k, hall, V0, W, V0, []);
          const wide = W - hall > 3.4;
          if (claim(W - 2.15, (V0 + V1) / 2 - 1, W - 0.05, (V0 + V1) / 2 + 1))
            bed(W - 1.1, (V0 + V1) / 2, "U-", wide ? 1.5 : 1);
          if (V1 - V0 > 3 && claim(hall + 0.4, V1 - 0.6, hall + 1.7, V1 - 0.05))
            dresser(hall + 1.05, V1 - 0.3, "V-");
        }
        if (bathDepth) {
          doors.push(rest + 0.3);
          partition(k, hall, rest, W, rest, []);
          bathRects.push([
            levels[k],
            world(hall, rest),
            world(W, rest),
            world(W, D),
            world(hall, D),
          ]);
          if (claim(W - 1.8, D - 0.8, W - 0.05, D - 0.05))
            tub(W - 0.9, D - 0.42, "V-");
          if (claim(hall + 0.2, D - 0.7, hall + 1.1, D - 0.05))
            toilet(hall + 0.65, D - 0.35, "V-");
          if (claim(W - 0.6, rest + 0.15, W - 0.05, rest + 1.1))
            vanity(W - 0.3, rest + 0.62, "U-");
        }
        partition(k, hall, 0, hall, D, doors);
      }
    } else if (k === 0 && lot.kind === "shop") {
      const from = stairs ? hall + 0.2 : 0.3;
      if (claim(from, hallDepth + 0.1, from + 2.4, hallDepth + 1.2)) {
        counter(from + 1.2, hallDepth + 0.6, "V-", 2.2);
        const [x, z] = world(from + 1.2, hallDepth - 0.4);
        till = { x, z, y: levels[0] };
      }
      const store = D > 10 ? 2.8 : 0;
      const sales = D - store;
      const speakers: [number, number, number][] = [];
      const height = Math.min(
        levels[0] + 4.9,
        (levels[1] ?? top + slab) - slab - 0.14,
      );
      const nx = Math.min(8, Math.ceil((W + shift) / 10));
      const nz = Math.min(8, Math.ceil(sales / 10));
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++) {
          const u = ((W + shift) * (i + 0.5)) / nx - shift;
          const v = (sales * (j + 0.5)) / nz;
          if (stairs && u >= 0 && u < hall && v < stairFrom + run) continue;
          const [x, z] = world(u, v);
          if (inPolygon(inner, x, z)) speakers.push([x, height, z]);
        }
      if (!speakers.length) {
        const [x, z] = world(doorAt, doorV);
        speakers.push([x, height, z]);
      }
      const room = { id: lot.id, size: Math.max(W + shift, sales), speakers };
      shop = (x, z, y) =>
        Math.abs(y - ground) < 1.45 && localOf([x, z])[1] - v0 < sales
          ? room
          : undefined;
      if (store) partition(0, 0, D - store, W, D - store, [W / 2 - 0.45]);
      for (let U = from + 3; U + 0.9 < W - 1; U += 2.1)
        for (let V = hallDepth + 0.4; V < D - store - 1.5; V += 4.6) {
          const length = Math.min(4, D - store - 1 - V);
          if (length > 1.2 && claim(U, V, U + 0.9, V + length))
            shelves(U + 0.45, V + length / 2, "U+", length, true);
        }
      for (let V = hallDepth + 0.4; V + 1.2 < D - store - 0.3; V += 2.6)
        if (claim(W - 0.5, V, W - 0.03, V + 2.4))
          shelves(W - 0.25, V + 1.2, "U-", 2.4, false);
      if (store)
        for (let U = 0.8; U + 0.8 < W; U += 2.2)
          if (claim(U - 0.6, D - 1.1, U + 0.6, D - 0.05))
            shelves(U, D - 0.55, "V-", 1.2, false);
    } else {
      if (k === 0) {
        const from = stairs ? hall + 0.2 : 0.3;
        if (claim(from, hallDepth + 0.2, from + 2.2, hallDepth + 1.2)) {
          counter(from + 1.1, hallDepth + 0.7, "V-", 2);
          const [x, z] = world(from + 1.1, hallDepth - 0.3);
          till = { x, z, y: levels[0] };
        }
        if (claim(W - 1.1, 0.3, W - 0.2, 2.6)) {
          for (const v of [0.8, 1.6]) {
            const [x, z] = world(W - 0.6, v + 0.3);
            chair(b, x, z, facing["U-"]);
          }
        }
      }
      office(k);
    }
    b.datum = 0;
  }
  for (const [y, ...rect] of bathRects) {
    const kept = rect.filter(([x, z]) => inPolygon(inner, x, z));
    if (kept.length === 4) b.floor(rect, y + 0.006, t.tile);
  }

  const group = b.finish();
  group.name = "Lot interior";
  group.traverse((o) => {
    if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true;
  });

  const [ix, iz] = [
    ring[front][0] + tu.ex * doorMid + nv.x * (lining + 0.75),
    ring[front][1] + tu.ez * doorMid + nv.z * (lining + 0.75),
  ];
  const outer = ring;
  let minX = Infinity,
    maxX = -Infinity,
    minZ = Infinity,
    maxZ = -Infinity;
  for (const [x, z] of outer) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  }
  const contains = (x: number, z: number) =>
    x >= minX && x <= maxX && z >= minZ && z <= maxZ && inPolygon(outer, x, z);
  return {
    group,
    edges,
    contains,
    shop,
    floor: (x, z, h) =>
      contains(x, z) ? levelAt(x, z, h, levels, flights) : undefined,
    door: {
      x: ix,
      z: iz,
      y: levels[0],
      yaw: Math.atan2(-nv.x, -nv.z),
    },
    till,
    dispose() {
      for (const edge of edges) walls.remove(edge);
      group.removeFromParent();
      group.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose();
        else if (o instanceof T.Mesh) o.geometry.dispose();
      });
      plaster.dispose();
      ceilingMat.dispose();
    },
  };
}
