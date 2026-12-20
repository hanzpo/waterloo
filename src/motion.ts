import type {
  Aboard,
  Bars,
  Board,
  BusRide,
  Car,
  CarStep,
  FenceBay,
  Lane,
  Sitting,
  Tap,
  TrainRide,
} from "./types.ts";
import type { actorLibrary } from "./actor-library.ts";
import type { davisCrowd } from "./davis-crowd.ts";
import type { LoopVehicle } from "./road-types.ts";
import { clamp } from "./scalar.ts";
import { groundY } from "./ground-height.ts";
import { type Depth, draught, footY, waterAt } from "./water.ts";
import type { Matrix4, Quaternion, Group, Vector3 } from "three";
import type { Ragdoll } from "./ragdoll.ts";
import type { Look } from "./appearance.ts";
import { scooterGrid } from "./vehicle-grid.ts";
import { cityExtent } from "./city-extent.ts";
import { lerp, smoothstep } from "./ease.ts";
import { limeLayout } from "./lime-layout.ts";
import { wallTop } from "./wall-tops.ts";
import { besideBike, bikeLayout, bikeOffset } from "./bike-layout.ts";
export const damp = (a: number, b: number, k: number, dt: number) =>
  a + (b - a) * (1 - Math.exp(-k * dt));
export const delta = (a: number, b: number) =>
  Math.atan2(Math.sin(b - a), Math.cos(b - a));
const none = Object.freeze([]);
const cell = (x: number, z: number) =>
  Math.floor(x / 10) * 10000 + Math.floor(z / 10);
function eachCell(
  x: number,
  z: number,
  u: number,
  v: number,
  margin: number,
  visit: (key: number) => void,
) {
  const i1 = Math.floor((Math.max(x, u) + margin) / 10),
    j0 = Math.floor((Math.min(z, v) - margin) / 10),
    j1 = Math.floor((Math.max(z, v) + margin) / 10);
  for (let i = Math.floor((Math.min(x, u) - margin) / 10); i <= i1; i++)
    for (let j = j0; j <= j1; j++) visit(i * 10000 + j);
}
// What a wall edge belongs to when it moves.
export type Struck = Car | LoopVehicle;

export interface WallEdge {
  x: number;
  z: number;
  dx: number;
  dz: number;
  r: number;
  high: boolean;
  lowY: number;
  highY: number;
  top?: number | undefined;
  vehicle?: boolean | undefined;
  owner?: Struck | undefined;
  water?: boolean | undefined;
  contact?: ((p: Body, reach: number) => boolean | void) | undefined;
  // A car breaks this edge. Returns false if it is already broken.
  snap?: ((speed: number, way: number) => boolean) | undefined;
}

// Anything that the walls can stop.
export interface Body {
  x: number;
  z: number;
  y?: number | undefined;
  vault?: boolean | undefined;
  lift?: number | undefined;
  overCars?: boolean | undefined;
  // Goes into the water instead of stopping at the shore.
  swims?: boolean | undefined;
}

export class Walls {
  cells = new Map<number, WallEdge[]>();
  lowY = -Infinity;
  highY = Infinity;
  // A view for registering a floor of a multi-level building. All storeys
  // share the horizontal spatial index used by the character and camera.
  between(lowY: number, highY: number) {
    const layer = new Walls();
    Object.assign(layer, { cells: this.cells, lowY, highY });
    return layer;
  }
  below(top: number) {
    return this.between(this.lowY, top);
  }
  // Index the entire travel of a moving panel once. All touched cells
  // reference the same segment so the camera and feet see the same edge.
  add(
    a: readonly number[],
    b: readonly number[],
    r = 0,
    high = true,
    travel = 0,
  ) {
    const [x, z] = a,
      [u, v] = b;
    const margin = 1 + r + travel;
    const edge: WallEdge = {
      x,
      z,
      dx: u - x,
      dz: v - z,
      r,
      high,
      lowY: this.lowY,
      highY: wallTop(x, z, u, v, this.highY),
    };
    eachCell(x, z, u, v, margin, (key) => {
      if (!this.cells.has(key)) this.cells.set(key, []);
      this.cells.get(key)!.push(edge);
    });
    return edge;
  }
  // Fixed edges keep their compact representation. Unindex a parked car
  // from every original cell before handing its pose to a moving driver.
  remove(edge: WallEdge) {
    const { x, z, dx, dz, r } = edge;
    eachCell(x, z, x + dx, z + dz, 1 + r, (key) => {
      const edges = this.cells.get(key);
      if (!edges) return;
      const at = edges.indexOf(edge);
      if (at < 0) return;
      edges.splice(at, 1);
      if (!edges.length) this.cells.delete(key);
    });
  }
  // Put back an edge that was removed.
  put(edge: WallEdge) {
    const { x, z, dx, dz, r } = edge;
    eachCell(x, z, x + dx, z + dz, 1 + r, (key) => {
      if (!this.cells.has(key)) this.cells.set(key, []);
      const edges = this.cells.get(key)!;
      if (!edges.includes(edge)) edges.push(edge);
    });
  }
  // Every edge indexed in the grid cell around a point.
  near(x: number, z: number) {
    return this.cells.get(cell(x, z)) ?? none;
  }
  poly(p: number[][]) {
    for (let i = 1; i < p.length; i++) this.add(p[i - 1], p[i]);
  }
  rect(x: number, z: number, w: number, d: number, high = true) {
    const p = [
      [x - w / 2, z - d / 2],
      [x + w / 2, z - d / 2],
      [x + w / 2, z + d / 2],
      [x - w / 2, z + d / 2],
    ];
    p.forEach((a, i) => this.add(a, p[(i + 1) % 4], 0, high));
  }
  // The first low barrier crossed by a short path at foot height, such as
  // a fence, railing or bench in front of a player about to jump.
  crossing(x: number, z: number, u: number, v: number, y: number) {
    const dx = u - x,
      dz = v - z;
    let best: { edge: WallEdge; t: number } | null = null;
    const seen = new Set<WallEdge>();
    for (const [cx, cz] of [
      [x, z],
      [u, v],
    ])
      for (const s of this.near(cx, cz)) {
        if (seen.has(s) || s.high || s.vehicle || s.water) continue;
        if (y < s.lowY || y > s.highY) continue;
        seen.add(s);
        const den = dx * s.dz - dz * s.dx;
        if (Math.abs(den) < 1e-9) continue;
        const ox = s.x - x,
          oz = s.z - z;
        const t = (ox * s.dz - oz * s.dx) / den,
          w = (ox * dz - oz * dx) / den;
        if (t >= 0 && t <= 1 && w >= 0 && w <= 1 && (!best || t < best.t))
          best = { edge: s, t };
      }
    return best;
  }
  // Probe the complete collision map without moving the caller or
  // requesting any door contacts. A query may ignore its own parked car.
  blocked(p: Body, r: number, skip?: WallEdge) {
    return this.resolve(p, r, false, true, skip);
  }
  resolve(p: Body, r: number, camera = false, query = false, skip?: WallEdge) {
    let hit = false;
    for (const s of this.near(p.x, p.z)) {
      if (
        s === skip ||
        (s.water && p.swims) ||
        (camera && (!s.high || s.water || (p.overCars && s.vehicle))) ||
        (p.vault && !s.high && !s.vehicle && p.lift! + 0.55 > (s.top ?? 1))
      )
        continue;
      const foot = p.y ?? 0;
      if (foot < s.lowY || foot > s.highY) continue;
      const t = clamp(
        ((p.x - s.x) * s.dx + (p.z - s.z) * s.dz) /
          (s.dx * s.dx + s.dz * s.dz || 1),
        0,
        1,
      );
      const dx = p.x - s.x - s.dx * t,
        dz = p.z - s.z - s.dz * t,
        d = Math.sqrt(dx * dx + dz * dz);
      if (d < r + s.r) {
        if (camera || query) return true;
        hit = true;
        if (s.contact?.(p, r + s.r)) continue;
        p.x += dx * ((s.r + r) / Math.max(d, 0.00001) - 1);
        p.z += dz * ((s.r + r) / Math.max(d, 0.00001) - 1);
      }
    }
    return hit;
  }
}
// A pull on two bars of a steel fence, from 0 to 1.
export interface Pull {
  bay: FenceBay;
  pull: number;
  bars?: Bars;
}

export interface Steering {
  x: number;
  y: number;
  run?: number | boolean;
  crouch?: number | boolean;
  brake?: boolean | number;
  up?: number | boolean;
}
export type Solid = { resolve(p: Body, r: number): unknown };
const still: Steering = { x: 0, y: 0 };

export class Player {
  declare stance?: number | undefined;
  declare swims?: boolean | undefined;
  // The water around the legs, and whether it carries the body.
  water: Depth | null = null;
  swimming = false;
  declare turned?: number | undefined;
  declare actionSide?: number | undefined;
  declare bread?: number | undefined;
  // Carries a bag of food to a customer.
  declare bag?: boolean | undefined;
  declare seatFrame: Matrix4 | null;
  declare saw?: { position: Vector3; quaternion: Quaternion } | undefined;
  declare range?: number | undefined;
  declare seen?: boolean | undefined;
  declare seatBlend: number;
  declare gaitSpeed?: number | undefined;
  declare steer: number;
  declare carLayout?: string | undefined;
  declare waving: number;
  declare mountStart?: { x: number; z: number; angle: number } | undefined;
  mountWalk = 0;
  declare vault?: boolean | undefined;
  declare lift?: number | undefined;
  declare serve?: number | undefined;
  declare brave?: boolean | undefined;
  declare stature?: number | undefined;
  declare phoneOut?: boolean | undefined;
  declare reset?: ((next: Lane) => Player) | undefined;
  declare inLine?: boolean | undefined;
  declare provoked?: boolean | undefined;
  declare fighting?: boolean | undefined;
  declare move?:
    | ((
        dt: number,
        player?: Player,
        walls?: Walls,
        hit?: (side: number, from: Player) => void,
      ) => void)
    | undefined;
  declare react?:
    | ((
        side?: number,
        damage?: number,
        from?: { x: number; z: number } | null,
        force?: number,
      ) => boolean)
    | undefined;
  declare provoke?: (() => void) | undefined;
  declare actionTime: number;
  declare alarm?: (() => void) | undefined;
  declare greet?: (() => boolean) | undefined;
  declare free?: (() => boolean) | undefined;
  declare stumble?:
    | ((
        side: number,
        from: { x: number; z: number },
        strength: number,
        deliberate: boolean,
      ) => boolean)
    | undefined;
  declare object?: Group | undefined;
  declare render?:
    | ((
        world: Group,
        library: ReturnType<typeof actorLibrary>,
        dt: number,
        range: number,
        close: boolean,
        batch: ReturnType<typeof davisCrowd>,
        seen?: boolean,
      ) => void)
    | undefined;
  declare remote?: boolean | undefined;
  declare cutting?: boolean | undefined;
  declare ionPass?: boolean | undefined;
  declare car: Car | null;
  declare ion: TrainRide | null;
  declare bus: BusRide | null;
  declare tap: Tap | null;
  declare seated: Sitting | null;
  declare bars: Bars | null;
  declare steps: {
    lock: number;
    turn: number;
    seat: Vector3;
    near: CarStep;
    last: CarStep;
  } | null;
  declare reach?:
    | {
        side: number;
        point: Vector3;
        w: number;
        prop?: string | null | undefined;
      }
    | null
    | undefined;
  declare appearance?: Look | undefined;
  declare name?: string | undefined;
  declare item?: string | null | undefined;
  declare action: string | null;
  static downTime = 4.6;
  static riseTime = 1.53;
  static lime = {
    top: 7.3,
    governor: 0.6,
    launch: 2.5,
    power: 7,
    roll: 0.4,
    foot: 0.6,
    drag: 0.0045,
    brake: 5.6,
    limit: 12,
    grip: 7,
    slide: 0.25,
    drift: 0.2,
    radius: 1.1,
    widen: 0.08,
    pivot: 1.4,
    yaw: 7,
    bank: 0.6,
    bounce: 0.35,
    back: 1.2,
    walk: 1.6,
  };
  // How far a leg reaches down without a fall, and up without a jump.
  static leg = { down: 0.3, up: 0.6 };
  static flight = 8;
  static ceiling = 90;
  static bike = {
    ...Player.lime,
    top: 8.2,
    launch: 2.2,
    power: 8,
    roll: 0.3,
    // A foot on the ground holds the bike still on a hill.
    foot: 2.6,
    radius: 1.6,
    // The most that a rider leans into a corner, in m/s2.
    corner: 6.2,
    yaw: 8,
    // Turning on the spot and going back, both on foot.
    pivot: 0.9,
    back: 0.9,
    rest: 0.07,
    mount: 1.1,
    dismount: 0.95,
  };
  // Cycles are retimed to start at left heel strike. The distances below
  // are one complete stride in metres, including both footfalls.
  static gait(speed: number) {
    if (speed < 1.88) return clamp((speed - 1.22) / 0.66, 0, 1);
    if (speed < 2.8) return 1 + (speed - 1.88) / 0.92;
    return 2 + Math.min(1, (speed - 2.8) / 1.8);
  }
  static strideLength(speed: number) {
    const gait = Player.gait(speed);
    if (gait < 1) return (1.47 + 0.17 * gait) * clamp(speed / 1.1, 0.2, 1);
    if (gait < 2) return 1.64 + 0.52 * (gait - 1);
    return 2.16 + 0.66 * (gait - 2);
  }
  x = 0;
  y = 0;
  z = 0;
  angle = 0;
  speed = 0;
  vx = 0;
  vz = 0;
  state = "idle";
  time = 0;
  ride = 0;
  board: Board | null = null;
  stride = 0.26;
  turn = 0;
  lean = 0;
  // The side of a bike that the rider's foot goes down on: 1 is the left.
  footing = 1;
  // How far the body is to the left of a board that it gets off.
  aside = 0;
  boost = 0;
  vy = 0;
  air = false;
  base = 0;
  jet = false;
  thrust = false;
  health = 100;
  down = 0;
  calm = 0;
  leap = false;
  hop: {
    time: number;
    duration: number;
    x0: number;
    z0: number;
    y0: number;
    x1: number;
    z1: number;
    y1: number;
    top: number;
    fence: number;
    length: number;
    climb: boolean;
    speed: number;
  } | null = null;
  declare aboard?: Aboard | null | undefined;
  limp: Ragdoll | null = null;
  pushX = 0;
  pushZ = 0;
  crouch = 0;
  crouching = false;
  change(state: string) {
    if (this.state !== state) {
      this.state = state;
      this.time = 0;
    }
  }
  place(x: number, z: number, angle: number, height = 0) {
    Object.assign(this, {
      x,
      y: footY(x, z, height),
      z,
      angle,
      vx: 0,
      vz: 0,
      speed: 0,
      stride: 0.26,
      gaitSpeed: undefined,
      turn: 0,
      ride: 0,
      board: null,
      car: null,
      seated: null,
      tap: null,
      seatFrame: null,
      seatBlend: 0,
      steer: 0,
      lean: 0,
      footing: 1,
      aside: 0,
      waving: 0,
      action: null,
      actionTime: 0,
      vy: 0,
      air: false,
      leap: false,
      hop: null,
      pushX: 0,
      pushZ: 0,
      down: 0,
      limp: null,
      crouch: 0,
      crouching: false,
      water: null,
      swimming: false,
    });
    this.change("idle");
  }
  jump() {
    if (
      this.air ||
      this.jet ||
      this.board ||
      this.car ||
      this.seated ||
      this.down ||
      this.action ||
      this.leap ||
      this.hop ||
      this.crouching ||
      this.swimming
    )
      return false;
    this.leap = true;
    return true;
  }
  // Push away from a point, as from a punch or a shoulder.
  knock(x: number, z: number, strength: number) {
    const dx = this.x - x,
      dz = this.z - z,
      d = Math.hypot(dx, dz) || 1;
    this.pushX = (dx / d) * strength;
    this.pushZ = (dz / d) * strength;
  }
  // A jump within reach of a fence becomes a vault. A tall fence is a
  // slower climb, and a drop or a wall on the far side keeps a plain jump.
  vaultOver(walls: Walls) {
    const fx = Math.sin(this.angle),
      fz = Math.cos(this.angle);
    const hit = walls.crossing(
      this.x,
      this.z,
      this.x + fx * 1.4,
      this.z + fz * 1.4,
      this.y,
    );
    if (!hit) return false;
    const top = hit.edge.top ?? 1,
      fence = hit.t * 1.4;
    if (top > 1.75) return false;
    const length = fence + hit.edge.r + 0.72,
      ex = this.x + fx * length,
      ez = this.z + fz * length;
    const floor = groundY(ex, ez, this.y + 0.3);
    if (Math.abs(floor - this.y) > 1) return false;
    const probe = { x: 0, y: this.y, z: 0, vault: true, lift: 9 };
    for (let i = 1; i <= 4; i++) {
      probe.x = this.x + (fx * length * i) / 4;
      probe.z = this.z + (fz * length * i) / 4;
      if (walls.blocked(probe, i === 4 ? 0.31 : 0.2)) return false;
    }
    if (walls.blocked({ x: ex, y: floor, z: ez }, 0.31)) return false;
    const climb = top > 1.3;
    this.hop = {
      time: 0,
      duration: climb ? 1.05 : 0.66 - Math.min(0.14, this.speed * 0.028),
      x0: this.x,
      z0: this.z,
      y0: this.y,
      x1: ex,
      z1: ez,
      y1: floor,
      top,
      fence,
      length,
      climb,
      speed: this.speed,
    };
    this.vx = this.vz = 0;
    this.change("vault");
    return true;
  }
  climbing(dt: number) {
    const h = this.hop!;
    h.time += dt;
    const u = Math.min(1, h.time / h.duration);
    const s = h.climb ? smoothstep(u) : u * (0.85 + 0.15 * u * (3 - 2 * u));
    const a = this.x,
      b = this.z;
    this.x = h.x0 + (h.x1 - h.x0) * s;
    this.z = h.z0 + (h.z1 - h.z0) * s;
    const at = h.fence / h.length,
      lift = Math.max(0.25, h.top - (h.climb ? 0.42 : 0.62));
    const arc =
      s < at
        ? Math.sin(((s / at) * Math.PI) / 2)
        : Math.cos((((s - at) / (1 - at)) * Math.PI) / 2);
    this.y = h.y0 + (h.y1 - h.y0) * s + lift * arc;
    this.speed = Math.hypot(this.x - a, this.z - b) / dt;
    if (u < 1) return;
    this.hop = null;
    this.y = h.y1;
    const keep = Math.max(h.climb ? 0 : 1.88, h.speed);
    this.vx = Math.sin(this.angle) * keep;
    this.vz = Math.cos(this.angle) * keep;
    this.speed = keep;
    this.change(keep > 3 ? "run" : "walk");
  }
  hurt(amount: number) {
    if (
      this.down ||
      this.car ||
      this.board ||
      this.seated ||
      this.ion ||
      this.bus
    )
      return false;
    this.calm = 0;
    this.health = Math.max(0, this.health - amount);
    if (this.health > 0) return false;
    this.down = Player.downTime;
    this.action = null;
    this.leap = false;
    this.waving = 0;
    this.vx = this.vz = this.speed = 0;
    this.change("down");
    return true;
  }
  recover(dt: number) {
    if (this.down) {
      // Nobody stands up while still rolling down the road.
      const tumbling =
        this.limp &&
        (this.limp.pinned || (!this.limp.still && this.limp.age < 9));
      const least =
        tumbling && this.down > Player.riseTime ? Player.riseTime + 0.01 : 0;
      this.down = Math.max(least, this.down - dt);
      if (!this.down) {
        this.limp = null;
        this.health = 100;
        this.change("idle");
      }
      return;
    }
    this.calm += dt;
    if (this.calm > 5) this.health = Math.min(100, this.health + 10 * dt);
  }
  // The side of a bike with room to stand, and the near side if both have it.
  openSide({ x, z, angle }: Board, walls: Solid) {
    const room = (side: number) => {
      const spot = {
        x: x + side * besideBike * Math.cos(angle),
        y: this.y,
        z: z - side * besideBike * Math.sin(angle),
      };
      const { x: u, z: v } = spot;
      walls.resolve(spot, 0.25);
      return Math.hypot(spot.x - u, spot.z - v) < 0.12;
    };
    const { footing } = this;
    return !room(footing) && room(-footing) ? -footing : footing;
  }
  mount(board: Board, walls?: Walls) {
    if (this.board || this.speed > 3) return;
    if (this.air || this.leap || this.hop || this.down) return;
    this.board = board;
    this.mountStart = { x: this.x, z: this.z, angle: this.angle };
    const { x, z, angle } = board;
    let aside = 0;
    if (board.kind === "bike") {
      const across =
        (this.x - x) * Math.cos(angle) - (this.z - z) * Math.sin(angle);
      this.footing = across < 0 ? -1 : 1;
      if (walls) this.footing = this.openSide(board, walls);
      aside = this.footing * besideBike;
    }
    this.mountWalk = clamp(
      Math.hypot(
        x + aside * Math.cos(angle) - this.x,
        z - aside * Math.sin(angle) - this.z,
      ) / 1.5,
      0.2,
      1.4,
    );
    this.turn = 0;
    this.change("mount");
    this.vx = this.vz = this.speed = 0;
  }
  get slowToLeave() {
    return this.board?.kind === "bike" ? 0.6 : 1.5;
  }
  park() {
    // Not in a doorway.
    if ((this.ion ?? this.bus)?.sill) return;
    if (
      this.board &&
      this.state !== "mount" &&
      this.state !== "dismount" &&
      this.speed < this.slowToLeave
    ) {
      this.speed = this.vx = this.vz = 0;
      this.change("dismount");
    }
  }
  bounds(radius = 0.31) {
    const [x0, z0, x1, z1] = cityExtent;
    this.x = clamp(this.x, x0 + radius, x1 - radius);
    this.z = clamp(this.z, z0 + radius, z1 - radius);
  }
  // The step this body takes in its stride. A wheel leaves the ground at a
  // drop deeper than its axle and climbs no more than its own height.
  get stepLimit() {
    if (!this.board) return Player.leg;
    if (this.board.kind === "bike")
      return { down: bikeLayout.axles.radii[0], up: 0.4 };
    const axle = limeLayout.frontAxle[1];
    return { down: axle, up: 2 * axle };
  }
  grade(fx: number, fz: number) {
    const ahead = groundY(this.x + fx * 0.6, this.z + fz * 0.6, this.y),
      behind = groundY(this.x - fx * 0.6, this.z - fz * 0.6, this.y);
    const rise = (ahead - behind) / 1.2;
    return Math.abs(rise) > 0.25 ? 0 : rise;
  }
  scoot(
    dt: number,
    steer: number,
    throttle: number,
    brake: boolean | number | undefined,
    flat = false,
  ) {
    if (this.board?.kind === "bike")
      return this.pedal(dt, steer, throttle, brake, flat);
    const { lime } = Player;
    const rolling =
      this.vx * Math.sin(this.angle) + this.vz * Math.cos(this.angle);
    // Below walking pace, holding back pushes the deck backwards with the feet.
    const back = throttle < 0 && !brake && rolling < 0.3;
    const gas = clamp(throttle, 0, 1),
      stop = back ? 0 : brake ? 1 : clamp(-throttle, 0, 1);
    const moving = Math.hypot(this.vx, this.vz),
      ahead = Math.abs(
        this.vx * Math.sin(this.angle) + this.vz * Math.cos(this.angle),
      ),
      slip =
        moving > 0.1 ? Math.sqrt(Math.max(0, 1 - (ahead / moving) ** 2)) : 0;
    const want =
      -clamp(steer, -1, 1) *
      Math.min(
        (lime.grip / Math.max(ahead, 0.1)) *
          (1 + lime.slide * clamp(1 - slip / lime.drift, 0, 1)),
        Math.max(
          ahead / (lime.radius + lime.widen * ahead * ahead),
          lime.pivot * (1 - ahead / 1.2),
        ),
      );
    this.turn = damp(this.turn, rolling < -0.05 ? -want : want, lime.yaw, dt);
    this.angle += this.turn * dt;
    const fx = Math.sin(this.angle),
      fz = Math.cos(this.angle);
    let forward = this.vx * fx + this.vz * fz,
      side = this.vx * fz - this.vz * fx;
    const motor =
      gas *
      Math.min(lime.launch, lime.power / Math.max(Math.abs(forward), 0.1)) *
      clamp((lime.top - forward) / lime.governor, 0, 1);
    forward += (motor - 9.81 * (flat ? 0 : this.grade(fx, fz))) * dt;
    if (back) {
      const target = lime.back * throttle;
      forward += clamp(target - forward, -lime.walk * dt, lime.walk * dt);
    } else {
      const foot = gas || Math.abs(forward) > 0.5 ? 0 : lime.foot;
      const resist =
        lime.roll + lime.drag * forward * forward + stop * lime.brake + foot;
      forward =
        Math.sign(forward) *
        Math.min(lime.limit, Math.max(0, Math.abs(forward) - resist * dt));
    }
    const along = motor + stop * lime.brake;
    const grip = Math.sqrt(
      Math.max(lime.grip ** 2 - along * along, (lime.grip * 0.4) ** 2),
    );
    side = Math.sign(side) * Math.max(0, Math.abs(side) - grip * dt);
    this.vx = forward * fx + side * fz;
    this.vz = forward * fz - side * fx;
    const bank = clamp(forward * this.turn, -lime.grip, lime.grip);
    this.lean = damp(this.lean, -Math.atan(bank / 9.81) * lime.bank, 6, dt);
    this.change(
      stop && Math.abs(forward) > 0.1 ? "brake" : gas ? "ride" : "coast",
    );
  }
  // The back wheel of a bike follows the frame and the front wheel steers it,
  // so it leans into a corner and only slides after a knock. Below walking
  // pace the rider pushes with the feet, back or around on the spot.
  pedal(
    dt: number,
    steer: number,
    throttle: number,
    brake: boolean | number | undefined,
    flat: boolean,
  ) {
    const { bike } = Player,
      rear = -bikeLayout.axles.rear;
    const sin = Math.sin(this.angle),
      cos = Math.cos(this.angle);
    let forward = this.vx * sin + this.vz * cos,
      slip = this.vx * cos - this.vz * sin - this.turn * rear;
    const rolling = !this.air;
    const back = rolling && throttle < 0 && !brake && forward < 0.3;
    const gas = rolling ? clamp(throttle, 0, 1) : 0,
      stop = back || !rolling ? 0 : brake ? 1 : clamp(-throttle, 0, 1);
    const pace = Math.abs(forward);
    if (rolling) {
      const curve = Math.min(
        pace / (bike.radius + bike.widen * pace * pace),
        bike.corner / Math.max(pace, 0.1),
      );
      const onFoot = bike.pivot * (gas ? 0.35 : 1) * (1 - pace / 1.2);
      const way = back || forward < -0.05 ? -1 : 1;
      const want = -clamp(steer, -1, 1) * way * Math.max(curve, onFoot);
      this.turn = damp(this.turn, want, bike.yaw, dt);
    }
    this.angle += this.turn * dt;
    const fx = Math.sin(this.angle),
      fz = Math.cos(this.angle);
    // Nobody pedals through a hard lean.
    const easy = 1 - 0.6 * smoothstep((Math.abs(this.lean) - 0.28) / 0.2);
    const motor =
      gas *
      easy *
      Math.min(bike.launch, bike.power / Math.max(pace, 0.1)) *
      clamp((bike.top - forward) / bike.governor, 0, 1);
    if (rolling)
      forward += (motor - 9.81 * (flat ? 0 : this.grade(fx, fz))) * dt;
    if (back) {
      const target = bike.back * throttle;
      forward += clamp(target - forward, -bike.walk * dt, bike.walk * dt);
    } else if (rolling) {
      const foot = gas || forward > 0.5 ? 0 : bike.foot;
      const resist =
        bike.roll + bike.drag * forward * forward + stop * bike.brake + foot;
      forward =
        Math.sign(forward) *
        Math.min(bike.limit, Math.max(0, Math.abs(forward) - resist * dt));
    }
    slip = Math.sign(slip) * Math.max(0, Math.abs(slip) - bike.grip * dt);
    const side = slip + this.turn * rear;
    this.vx = forward * fx + side * fz;
    this.vz = forward * fz - side * fx;
    if (Math.abs(forward) > 1.2) this.footing = this.turn < -0.5 ? -1 : 1;
    const still = 1 - smoothstep(Math.abs(forward) / 0.8);
    const lean =
      -Math.atan((forward * this.turn) / 9.81) * 0.9 -
      this.footing * bike.rest * still;
    this.lean = damp(this.lean, lean, 9, dt);
    this.change(
      stop && Math.abs(forward) > 0.1 ? "brake" : gas ? "ride" : "coast",
    );
  }
  // Both ends of a bike meet the walls, and a scooter is one disc.
  fitBoard(body: Body, walls: Solid, angle = this.angle) {
    if (this.board?.kind !== "bike") return walls.resolve(body, 0.44);
    for (const along of [0.5, -0.5]) {
      const dx = along * Math.sin(angle),
        dz = along * Math.cos(angle);
      body.x += dx;
      body.z += dz;
      walls.resolve(body, 0.34);
      body.x -= dx;
      body.z -= dz;
    }
    return undefined;
  }
  roll(dt: number, walls: Walls) {
    const dx = this.vx + this.pushX,
      dz = this.vz + this.pushZ;
    const n = Math.max(1, Math.ceil((Math.hypot(dx, dz) * dt) / 0.2));
    for (let i = 0; i < n; i++) {
      this.x += ((this.vx + this.pushX) * dt) / n;
      this.z += ((this.vz + this.pushZ) * dt) / n;
      const px = this.x,
        pz = this.z;
      this.fitBoard(this, walls);
      this.bounce(px, pz, Player.lime.bounce);
    }
  }
  bounce(px: number, pz: number, give: number) {
    const d = Math.hypot(this.x - px, this.z - pz);
    if (d < 1e-6) return;
    const nx = (this.x - px) / d,
      nz = (this.z - pz) / d;
    const into = this.vx * nx + this.vz * nz;
    if (into >= 0) return;
    const ahead =
      this.vx * Math.sin(this.angle) + this.vz * Math.cos(this.angle) > 0;
    const hit = -into,
      e = hit > 1.2 ? give : 0,
      scrape = 1 - 0.3 * Math.min(1, hit / 6);
    this.vx = (this.vx - into * nx) * scrape + e * hit * nx;
    this.vz = (this.vz - into * nz) * scrape + e * hit * nz;
    const side = Math.sign(
      Math.sin(this.angle) * nz - Math.cos(this.angle) * nx,
    );
    const away = delta(this.angle, Math.atan2(nz * side, -nx * side));
    if (ahead && side && Math.abs(away) < 1.1)
      this.turn += away * clamp(2 + hit, 2, 7);
  }
  // Walk up to the deck, take the bars, then step on one foot at a time.
  // Getting off steps down to the side the same way.
  boarding(dt: number, walls: Walls) {
    this.turn = damp(this.turn, 0, 11, dt);
    if (this.state === "mount") this.stepOn(dt, walls);
    else this.stepOff(dt, walls);
    this.y = groundY(this.x, this.z, this.y);
  }
  stepOn(dt: number, walls: Solid) {
    const bike = this.board!.kind === "bike";
    this.restLean(dt);
    if (bike) return this.swingOn(dt, walls);
    const { time, mountWalk: walk, mountStart: start, board } = this;
    this.ride = smoothstep((time - walk) / 0.5);
    const k = smoothstep(time / walk);
    this.x = start!.x * (1 - k) + board!.x * k;
    this.z = start!.z * (1 - k) + board!.z * k;
    this.angle =
      start!.angle +
      delta(start!.angle, board!.angle) * smoothstep(time / (walk + 0.15));
    walls.resolve(this, 0.44);
    this.walkUp(dt, 1.45);
    if (time < walk + 0.5) return;
    this.change("coast");
    this.gaitSpeed = undefined;
  }
  // Step up to the bike for mountWalk seconds, at a peak speed.
  walkUp(dt: number, peak: number) {
    const { time, mountWalk: walk } = this;
    const gait =
      time < walk ? peak * Math.sqrt(Math.sin((Math.PI * time) / walk)) : 0;
    this.gaitSpeed = gait;
    if (gait > 0.05)
      this.stride = (this.stride + (dt * gait) / Player.strideLength(gait)) % 1;
  }
  // A bike tips onto the foot that is down while nobody pedals.
  restLean(dt: number) {
    const tip =
      this.board!.kind === "bike"
        ? -this.footing * Player.bike.rest * smoothstep((this.ride - 0.7) / 0.3)
        : 0;
    this.lean = damp(this.lean, tip, 11, dt);
  }
  // Walk up beside the bike, take the bars and swing a leg over the saddle.
  // The bike stays where it stands, unless its ends are in a wall. Then it
  // rolls clear once the rider is astride.
  swingOn(dt: number, walls: Solid) {
    const { time, mountWalk: walk, mountStart: start, board } = this;
    const { x, z, angle } = board!;
    this.ride = clamp((time - walk) / Player.bike.mount, 0, 1);
    const clear = { x, y: this.y, z };
    this.fitBoard(clear, walls, angle);
    const free = smoothstep((this.ride - 0.6) / 0.4),
      aside = this.footing * bikeOffset(this.ride);
    const u = lerp(x, clear.x, free) + aside * Math.cos(angle),
      v = lerp(z, clear.z, free) - aside * Math.sin(angle);
    const k = smoothstep(time / walk);
    this.x = lerp(start!.x, u, k);
    this.z = lerp(start!.z, v, k);
    const dx = u - start!.x,
      dz = v - start!.z,
      far = Math.hypot(dx, dz);
    let heading = start!.angle;
    if (far > 0.5 && time < walk)
      heading += delta(heading, Math.atan2(dx, dz)) * smoothstep(time / 0.25);
    else if (far > 0.5) heading = Math.atan2(dx, dz);
    const settle = smoothstep((time - walk + 0.35) / 0.4);
    this.angle = heading + delta(heading, angle) * settle;
    this.walkUp(dt, Math.min(1.45, (1.6 * far) / walk));
    if (this.ride < 1) return;
    this.angle = angle;
    this.change("coast");
    this.gaitSpeed = undefined;
  }
  dropBoard() {
    Object.assign(this.board!, {
      x: this.x,
      z: this.z,
      angle: this.angle,
      y: this.y,
    });
    if (scooterGrid.has(this.board!)) scooterGrid.add(this.board!);
    this.board = null;
  }
  // Thrown from a scooter or bike. One not yet mounted stays where it stood.
  fallOff() {
    if (this.state === "mount") this.board = null;
    else this.dropBoard();
    this.ride = this.lean = this.aside = 0;
    this.gaitSpeed = undefined;
    this.change("idle");
  }
  stepOff(dt: number, walls: Solid) {
    const bike = this.board!.kind === "bike";
    this.restLean(dt);
    const duration = bike ? Player.bike.dismount : 0.7;
    if (bike && this.ride === 1) this.footing = this.openSide(this, walls);
    const t = Math.min(1, this.time / duration);
    this.ride = bike ? 1 - t : 1 - smoothstep(t);
    this.aside = bike
      ? this.footing * bikeOffset(this.ride)
      : 0.58 * (1 - this.ride);
    if (t < 1) return;
    this.dropBoard();
    this.x += this.aside * Math.cos(this.angle);
    this.z -= this.aside * Math.sin(this.angle);
    this.aside = 0;
    walls.resolve(this, 0.31);
    this.change("idle");
    this.gaitSpeed = undefined;
  }
  step(dt: number, input: Steering, cam: number, walls: Walls) {
    this.time += dt;
    this.boost = Math.max(0, this.boost - dt);
    this.recover(dt);
    this.crouching =
      !!input.crouch &&
      !this.board &&
      !this.air &&
      !this.hop &&
      !this.seated &&
      !this.swimming &&
      !this.tap &&
      !this.down;
    this.crouch = damp(this.crouch, this.crouching ? 1 : 0, 10, dt);
    if (this.down) {
      this.vx = this.vz = this.speed = 0;
      if (this.limp) return;
      if (!this.air) {
        this.x += this.pushX * dt;
        this.z += this.pushZ * dt;
        this.fadePush(dt);
        walls.resolve(this, 0.31);
        return;
      }
    }
    if (this.leap) this.takeOff(walls);
    if (this.hop) return this.climbing(dt);
    if (this.board && (this.state === "mount" || this.state === "dismount"))
      return this.boarding(dt, walls);
    const { x, y, brake, up } = this.down ? still : input;
    const run = !this.down && !this.crouching && !!input.run;
    const a = this.x,
      b = this.z;
    // A worn jetpack lifts while held and otherwise falls like any jump.
    const flying = !!this.jet && !this.board && !this.down;
    this.thrust = flying && !!up;
    if (this.thrust && !this.air) {
      this.air = true;
      this.base = this.y;
      this.vy = Math.max(this.vy, 0);
    }
    if (this.board) this.scoot(dt, x, y, brake);
    else if (flying && this.air) this.glide(dt, x, y, cam);
    else this.walk(dt, x, y, run, cam);
    this.advance(dt, walls, flying);
    this.water = waterAt(this.x, this.z, this.y);
    if (this.board && this.water && this.water.top > this.y + 0.45)
      this.stopAtWater(a, b);
    if (this.floats()) this.float(dt, this.water!);
    else if (!this.air) this.followFloor(dt, a, b);
    else if (flying) this.hover(dt);
    else this.fall(dt);
    this.showGait(dt, Math.hypot(this.x - a, this.z - b) / dt);
  }
  floats() {
    const { water, board, thrust, vy, air } = this;
    const line = water ? water.top - draught(this.speed) : 0;
    const was = this.swimming;
    this.swimming =
      !!water &&
      !board &&
      !thrust &&
      !(air && vy > 0 && !was) &&
      water.bed < line - 0.02 &&
      this.y <= line + (was ? 0.5 : 0.04);
    if (was && !this.swimming) this.vy = 0;
    return this.swimming;
  }
  // Sinks a little after a fall, then comes up until the head is out.
  float(dt: number, water: Depth) {
    this.air = false;
    const line = water.top - draught(this.speed);
    this.vy += ((line - this.y) * 26 - this.vy * 5.5) * dt;
    this.y = Math.max(water.bed, this.y + this.vy * dt);
  }
  // Wheels go no deeper than this. At speed the rider flies on without them.
  stopAtWater(x: number, z: number) {
    const { x: u, z: v, vx, vz } = this;
    this.x = x;
    this.z = z;
    if (Math.hypot(vx, vz) < 2.5) {
      this.vx = this.vz = 0;
      return;
    }
    this.fallOff();
    this.x = u;
    this.z = v;
    this.base = this.y;
    this.air = true;
    this.vy = 2.4;
  }
  // A board or a fall can overtake a jump request before this step.
  takeOff(walls: Walls) {
    this.leap = false;
    if (this.board || this.air || this.vaultOver(walls)) return;
    this.air = true;
    this.vy = 5.2;
    this.base = this.y;
    this.change("jump");
  }
  fadePush(dt: number) {
    this.pushX = damp(this.pushX, 0, 7, dt);
    this.pushZ = damp(this.pushZ, 0, 7, dt);
  }
  glide(dt: number, x: number, y: number, cam: number) {
    const mag = Math.hypot(x, y),
      moving = mag > 0.05;
    const target = moving ? cam + Math.atan2(-x, y) + Math.PI : this.angle;
    this.angle += delta(this.angle, target) * Math.min(1, dt * 6);
    const want = moving ? Player.flight * Math.min(mag, 1) : 0;
    this.accelerate(target, want, 6 * dt);
    this.lean = damp(this.lean, 0, 10, dt);
  }
  walk(dt: number, x: number, y: number, run: boolean, cam: number) {
    const mag = Math.hypot(x, y),
      moving = mag > 0.05;
    const target = moving ? cam + Math.atan2(-x, y) + Math.PI : this.angle;
    const diff = delta(this.angle, target);
    // A planted runner brakes before reversing. Ease the shoulders into
    // the turn while momentum still carries the player along the old line.
    const limit = 10.8 - Math.min(5, this.speed);
    this.turn = damp(this.turn, clamp(diff * 16, -limit, limit), 28, dt);
    const yaw = this.turn * dt;
    if (Math.abs(yaw) > Math.abs(diff)) {
      this.angle += diff;
      this.turn = 0;
    } else this.angle += yaw;

    const wade = this.water ? clamp((this.water.top - this.y) / 1.1, 0, 1) : 0;
    const pace = this.swimming
      ? run
        ? 2.4
        : 1.3
      : (this.crouching ? 1 : run ? 5.1 + (this.boost ? 1.1 : 0) : 1.88) *
        (1 - (run ? 0.66 : 0.4) * wade);
    const desired = moving
      ? pace * Math.min(mag, 1) * Math.max(0, Math.cos(diff))
      : 0;
    // Build longitudinal speed through the jog, independently of steering.
    // A direction change or release of the stick is a deliberate plant.
    const current = Math.hypot(this.vx, this.vz);
    const drive =
      run && current >= 1.84
        ? 3.1 + clamp((current - 2.6) / 1.1, 0, 1) * 1.15
        : 9.2;
    const speed = Math.min(desired, current + drive * dt);
    const coast = !run && moving && speed < current && Math.abs(diff) < 0.36;
    const rate = coast
      ? 8.45
      : 14 + 2.4 * this.speed + 15 * Math.min(1, Math.abs(diff));
    this.accelerate(target, speed, dt * rate);
    this.lean = damp(this.lean, 0, 10, dt);
  }
  // Moves the velocity to a heading and speed, by no more than "most".
  accelerate(heading: number, speed: number, most: number) {
    const dx = Math.sin(heading) * speed - this.vx,
      dz = Math.cos(heading) * speed - this.vz;
    const k = Math.min(1, most / (Math.hypot(dx, dz) || 1));
    this.vx += dx * k;
    this.vz += dz * k;
  }
  // Moves over the ground, and stops at the walls. A jump keeps the walls
  // of the floor below it, until it is high enough to go over them.
  advance(dt: number, walls: Walls, flying: boolean) {
    const radius = 0.31;
    if (this.board) this.roll(dt, walls);
    else {
      this.x += (this.vx + this.pushX) * dt;
      this.z += (this.vz + this.pushZ) * dt;
    }
    this.fadePush(dt);
    const height = this.y;
    if (this.air && !flying) this.y = this.base;
    this.vault = this.air && !flying && !this.board && height - this.base > 0.3;
    this.lift = height - this.base;
    const x = this.x,
      z = this.z;
    if (this.board) {
      this.bounds(radius);
      this.bounce(x, z, 0);
    } else if (this.vault) {
      walls.resolve(this, radius);
      const floor = groundY(this.x, this.z, this.base + 0.3);
      this.vault = false;
      if (walls.blocked(this, radius) && Math.abs(floor - this.base) > 1) {
        this.x = x;
        this.z = z;
        walls.resolve(this, radius);
      }
    } else walls.resolve(this, radius);
    this.y = height;
    if (!this.board) this.bounds(radius);
  }
  hover(dt: number) {
    this.base = footY(this.x, this.z, this.y);
    // Settle gently onto the floor below instead of dropping onto it.
    this.vy = this.thrust
      ? Math.min(6, this.vy + 16 * dt)
      : Math.max(this.vy - 18 * dt, -(3 + 2.5 * (this.y - this.base)));
    if (this.y >= Player.ceiling) this.vy = Math.min(this.vy, 0);
    this.y = clamp(this.y + this.vy * dt, this.base, Player.ceiling);
    if (this.vy <= 0) this.land();
  }
  fall(dt: number) {
    this.base = footY(this.x, this.z, this.base);
    this.vy -= 18 * dt;
    this.y = Math.max(this.base, this.y + this.vy * dt);
    if (this.vy < 0) this.land();
  }
  land() {
    if (this.y > this.base) return;
    this.air = false;
    this.vy = 0;
  }
  // Whether the leading wheel of a bike meets a step that it cannot climb.
  hitsStep() {
    const sin = Math.sin(this.angle),
      cos = Math.cos(this.angle),
      { front, rear, radii } = bikeLayout.axles;
    const back = this.vx * sin + this.vz * cos < 0,
      axle = back ? rear : front,
      edge = axle + 0.95 * (back ? -radii[1] : radii[0]);
    const ground = (along: number) =>
      footY(this.x + along * sin, this.z + along * cos, this.y) - this.y;
    const under = ground(axle),
      ahead = ground(edge);
    const tall = (rise: number, most: number) => rise > most && rise < 1.5;
    return (
      tall(under, this.stepLimit.up) || tall(ahead - Math.max(under, 0), 0.32)
    );
  }
  // Rolls over small changes of grade and curbs without a vertical snap.
  // "a" and "b" are the place before this step.
  followFloor(dt: number, a: number, b: number) {
    const floor = footY(this.x, this.z, this.y);
    const rise = floor - this.y;
    const { down, up } = this.stepLimit;
    const blocked =
      this.board?.kind === "bike"
        ? this.hitsStep()
        : !!this.board && rise > up && rise < 1.5;
    if (rise < -down && rise > -3) {
      // Walk or roll off a ledge, such as a platform edge, and fall.
      this.air = true;
      this.base = floor;
      this.vy = 0;
    } else if (blocked) {
      // Wheels cannot climb one.
      const px = this.x,
        pz = this.z;
      this.x = a;
      this.z = b;
      this.bounce(px, pz, Player.lime.bounce);
    } else if (rise > -3 && rise <= up)
      this.y += clamp(rise, -4.8 * dt, 4.8 * dt);
    else this.y = floor;
  }
  showGait(dt: number, speed: number) {
    if (this.board) {
      this.speed = Math.hypot(this.vx, this.vz);
      return;
    }
    this.speed = this.down ? 0 : speed;
    if (this.down) return;
    if (this.swimming) {
      this.change("swim");
      this.stride += (speed * dt) / Player.strideLength(speed);
      return;
    }
    if (this.air) {
      this.change("jump");
      return;
    }
    this.change(speed < 0.09 ? "idle" : speed > 3 ? "run" : "walk");
    this.stride += (speed * dt) / Player.strideLength(speed);
  }
}
