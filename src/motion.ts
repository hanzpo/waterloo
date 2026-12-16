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
import type { Matrix4, Quaternion, Group, Vector3 } from "three";
import type { Ragdoll } from "./ragdoll.ts";
import type { Look } from "./appearance.ts";
import { westStopLevel } from "./grt-west-pads.ts";
import { boardwalkLevel } from "./boardwalk-plan.ts";
import { boardwalkPlazaLevel } from "./boardwalk-plaza-plan.ts";
import { conestogaLevel, nearConestoga } from "./conestoga-floor.ts";
import { northfieldLevel as northfieldBridgeLevel } from "./northfield-bridge.ts";
import { scooterGrid } from "./vehicle-grid.ts";
import { highwayLevel } from "./king-highway.ts";
import { weberLevel } from "./weber-bridge.ts";
import { kingFrontageLevel } from "./king-frontage-grade.ts";
import { kingUniversityLevel } from "./king-university.ts";
import { conestogaLevel as conestogaStationLevel } from "./conestoga-station.ts";
import { northfieldLevel } from "./ion-northfield.ts";
import { laurierLevel } from "./laurier.ts";
import { columbiaInterior } from "./columbia-rooms.ts";
import { cifLevel } from "./cif-floor.ts";
import { uwpCourtLevel } from "./uwp-court-floor.ts";
import { optLevel } from "./opt-floor.ts";
import { brhLevel } from "./brh-floor.ts";
import { ec2Level } from "./ec2-floor.ts";
import { ec4Level } from "./ec4-floor.ts";
import { millarLevel } from "./cmh-floor.ts";
import { towerLevel } from "./uwp-floor.ts";
import { lakeLevel } from "./clv-centre.ts";
import { lakeGrade } from "./clv-grade.ts";
import { collegeLevel } from "./college-halls.ts";
import { collegeGrade } from "./college-grade.ts";
import { villageLevel } from "./village-floor.ts";
import { villageGrade } from "./village-grade.ts";
import { echLevel } from "./ech-floor.ts";
import { ec1Level } from "./ec1-floor.ts";
import { societyLevel } from "./society-floor.ts";
import { iconLevel } from "./icon-floor.ts";
import { wcriLevel } from "./wcri-floor.ts";
import { residenceLevel } from "./residence-floor.ts";
import { ev1Level } from "./ev1-floor.ts";
import { ev2Level } from "./ev2-floor.ts";
import { ev3Level } from "./environment-three-floor.ts";
import { m3Level } from "./math-three-floor.ts";
import { eastGrade } from "./east-grade.ts";
import { pasLevel } from "./pas-floor.ts";
import { pasGrade } from "./pas-grade.ts";
import { modernLevel } from "./modern-floor.ts";
import { modernGrade } from "./modern-grade.ts";
import { couttsLevel } from "./coutts-floor.ts";
import { e2Level } from "./e2-floor.ts";
import { e3Level } from "./e3-floor.ts";
import { artsGrade } from "./arts-grade.ts";
import { ercLevel } from "./erc-floor.ts";
import { nrbLevel } from "./nrb-floor.ts";
import { nrbGrade } from "./nrb-grade.ts";
import { gradLevel } from "./grad-floor.ts";
import { gradGrade } from "./grad-grade.ts";
import { lectureLevel } from "./lecture-floor.ts";
import { hageyLevel } from "./hagey-floor.ts";
import { ec5Level } from "./ec5-floor.ts";
import { cphLevel } from "./cph-floor.ts";
import { needlesLevel } from "./needles-floor.ts";
import { needlesGrade } from "./needles-grade.ts";
import { dweLevel } from "./dwe-floor.ts";
import { dweGrade } from "./dwe-grade.ts";
import { tcLevel } from "./tatham-floor.ts";
import { schLevel } from "./sch-floor.ts";
import { kingGrade } from "./king-floor.ts";
import { parkLevel } from "./park-grade.ts";
import { uptownLevel } from "./uptown-floor.ts";
import { environmentGrade } from "./environment-grade.ts";
import { southGrade } from "./south-grade.ts";
import { physicsLevel } from "./physics-floor.ts";
import { streetHeight } from "./ion-uptown-city.ts";
import { platformHeight } from "./ion-uptown.ts";
import { parkHeight } from "./ion-park.ts";
import { retailLevel } from "./university-retail.ts";
import { cityExtent } from "./city-extent.ts";
import { serviceGrade, taxiGrade } from "./service-grade.ts";
import { westGrade } from "./porter-grade.ts";
import { quadY } from "./quad-floor.ts";
import { levelAtLibrary } from "./library-floor.ts";
import { studentLevel } from "./student-floor.ts";
import { qHeight } from "./quantum-floor.ts";
import { deckHeight } from "./creek-floor.ts";
import { courtSurface } from "./science-court-floor.ts";
import { inScienceArea, scienceY } from "./science-floor.ts";
import { inFedBounds, fedHeight } from "./federation-floor.ts";
import { healthHeight } from "./health-floor.ts";
import { northGrade } from "./north-grade.ts";
import { pacGrade } from "./pac-grounds.ts";
import { pacLevel } from "./pac-entry.ts";
import { researchLevel } from "./ion-research.ts";
import { stationHeight } from "./island.ts";
import { engineeringHeight } from "./engineering.ts";
import { earthLevel } from "./earth-floor.ts";
import { chemistryY } from "./chemistry-floor.ts";
import { gardenGrade } from "./rock-court-grade.ts";
import { davisSurface } from "./davis-floor.ts";
import { mathUpperHeight } from "./math-link.ts";
import { mathHeight } from "./mc-floor.ts";
import { smoothstep } from "./ease.ts";
import { limeLayout } from "./lime-layout.ts";
import { bikeLayout } from "./bike-layout.ts";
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
  top?: number;
  vehicle?: boolean;
  owner?: Struck;
  water?: boolean;
  contact?: (p: Body, reach: number) => boolean | void;
}

// Anything that the walls can stop.
export interface Body {
  x: number;
  z: number;
  y?: number;
  vault?: boolean;
  lift?: number;
  overCars?: boolean;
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
      highY: this.highY,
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
      const at = edges?.indexOf(edge) ?? -1;
      if (at < 0) return;
      edges!.splice(at, 1);
      if (!edges!.length) this.cells.delete(key);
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
        if (seen.has(s) || s.high || s.vehicle || y < s.lowY || y > s.highY)
          continue;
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
export interface Cutting {
  bay: FenceBay;
  side: number;
  time: number;
  face: number;
}
// A pull on two bars of a steel fence, from 0 to 1.
export interface Pull {
  bay: FenceBay;
  pull: number;
  bars?: Bars;
}

export class Player {
  declare stance?: number;
  declare turned?: number;
  declare actionSide?: number;
  declare bread?: number;
  declare seatFrame: Matrix4 | null;
  declare saw?: { position: Vector3; quaternion: Quaternion };
  declare range?: number;
  declare seen?: boolean;
  declare seatBlend: number;
  declare gaitSpeed?: number;
  declare steer: number;
  declare carLayout?: string;
  declare waving: number;
  declare mountStart?: { x: number; z: number; angle: number };
  declare mountWalk?: number;
  declare vault?: boolean;
  declare lift?: number;
  declare serve?: number;
  declare brave?: boolean;
  declare stature?: number;
  declare phoneOut?: boolean;
  declare reset?: (next: Lane) => Player;
  declare inLine?: boolean;
  declare provoked?: boolean;
  declare fighting?: boolean;
  declare move?: (
    dt: number,
    player?: Player,
    walls?: Walls,
    hit?: (side: number, from: Player) => void,
  ) => void;
  declare react?: (
    side?: number,
    damage?: number,
    from?: { x: number; z: number } | null,
    force?: number,
  ) => boolean;
  declare provoke?: () => void;
  declare actionTime: number;
  declare alarm?: () => void;
  declare greet?: () => boolean;
  declare free?: () => boolean;
  declare stumble?: (
    side: number,
    from: { x: number; z: number },
    strength: number,
    deliberate: boolean,
  ) => boolean;
  declare object?: Group;
  declare render?: (
    world: Group,
    library: ReturnType<typeof actorLibrary>,
    dt: number,
    range: number,
    close: boolean,
    batch: ReturnType<typeof davisCrowd>,
    seen?: boolean,
  ) => void;
  declare remote?: boolean;
  // Another player's cut has no details here, only that it happens.
  declare sawing?: Cutting | "remote" | null;
  declare bending?:
    (Pull & { goal: number[]; face: number; time: number }) | null;
  declare squeezing?: { bay: FenceBay; goals: number[][]; time: number } | null;
  declare ionPass?: boolean;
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
  declare reach?: {
    side: number;
    point: Vector3;
    w: number;
    prop?: string | null;
  } | null;
  declare appearance?: Look;
  declare name?: string;
  declare item?: string | null;
  declare indoor?: boolean;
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
    foot: 0.4,
    radius: 1.4,
    bank: 0.85,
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
  declare aboard?: Aboard | null;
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
      y: this.indoor ? 0 : groundY(x, z, height),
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
      this.crouching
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
  vaultOver(walls: Walls, inside: boolean) {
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
    const floor = inside ? 0 : groundY(ex, ez, this.y + 0.3);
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
  mount(board: Board) {
    if (this.board || this.speed > 3) return;
    if (this.air || this.leap || this.hop || this.down) return;
    this.board = board;
    this.mountStart = { x: this.x, z: this.z, angle: this.angle };
    this.mountWalk = clamp(
      Math.hypot(board.x - this.x, board.z - this.z) / 1.5,
      0.2,
      1.4,
    );
    this.turn = 0;
    this.change("mount");
    this.vx = this.vz = this.speed = 0;
  }
  park() {
    // Not in a doorway.
    if ((this.ion ?? this.bus)?.sill) return;
    if (this.board && this.state !== "mount" && this.speed < 1.5) {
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
    const axle =
      this.board.kind === "bike" ? bikeLayout.front : limeLayout.frontAxle[1];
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
    inside: boolean,
  ) {
    const lime = this.board?.kind === "bike" ? Player.bike : Player.lime;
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
    forward += (motor - 9.81 * (inside ? 0 : this.grade(fx, fz))) * dt;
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
  roll(dt: number, walls: Walls) {
    const dx = this.vx + this.pushX,
      dz = this.vz + this.pushZ;
    const n = Math.max(1, Math.ceil((Math.hypot(dx, dz) * dt) / 0.2));
    for (let i = 0; i < n; i++) {
      this.x += ((this.vx + this.pushX) * dt) / n;
      this.z += ((this.vz + this.pushZ) * dt) / n;
      const px = this.x,
        pz = this.z;
      walls.resolve(this, 0.44);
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
  boarding(dt: number, walls: Walls, inside: boolean) {
    this.lean = damp(this.lean, 0, 11, dt);
    this.turn = damp(this.turn, 0, 11, dt);
    if (this.state === "mount") this.stepOn(dt, walls);
    else this.stepOff(walls);
    this.y = inside ? 0 : groundY(this.x, this.z, this.y);
  }
  stepOn(dt: number, walls: { resolve(p: Body, r: number): unknown }) {
    const { time, mountWalk: walk, mountStart: start, board } = this;
    this.ride = smoothstep((time - walk!) / 0.5);
    const k = smoothstep(time / walk!);
    this.x = start!.x * (1 - k) + board!.x * k;
    this.z = start!.z * (1 - k) + board!.z * k;
    this.angle =
      start!.angle +
      delta(start!.angle, board!.angle) * smoothstep(time / (walk! + 0.15));
    walls.resolve(this, 0.44);
    const gait =
      time < walk! ? 1.45 * Math.sqrt(Math.sin((Math.PI * time) / walk!)) : 0;
    this.gaitSpeed = gait;
    if (gait > 0.05)
      this.stride = (this.stride + (dt * gait) / Player.strideLength(gait)) % 1;
    if (time < walk! + 0.5) return;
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
    this.ride = this.lean = 0;
    this.gaitSpeed = undefined;
    this.change("idle");
  }
  stepOff(walls: { resolve(p: Body, r: number): unknown }) {
    this.ride = 1 - smoothstep(this.time / 0.7);
    if (this.time < 0.7) return;
    this.dropBoard();
    this.x += 0.58 * Math.cos(this.angle);
    this.z -= 0.58 * Math.sin(this.angle);
    walls.resolve(this, 0.31);
    this.change("idle");
    this.gaitSpeed = undefined;
  }
  step(
    dt: number,
    input: {
      x: number;
      y: number;
      run?: number | boolean;
      crouch?: number | boolean;
      brake?: boolean | number;
      up?: number | boolean;
    },
    cam: number,
    walls: Walls,
    inside: boolean,
  ) {
    this.time += dt;
    this.boost = Math.max(0, this.boost - dt);
    this.recover(dt);
    this.crouching =
      !!input.crouch &&
      !this.board &&
      !this.air &&
      !this.hop &&
      !this.seated &&
      !this.tap &&
      !this.down;
    this.crouch = damp(this.crouch, this.crouching ? 1 : 0, 10, dt);
    if (this.down) {
      this.vx = this.vz = this.speed = 0;
      if (this.limp) return;
      if (!this.air) {
        this.x += this.pushX * dt;
        this.z += this.pushZ * dt;
        this.pushX = damp(this.pushX, 0, 7, dt);
        this.pushZ = damp(this.pushZ, 0, 7, dt);
        walls.resolve(this, 0.31);
        return;
      }
    }
    // A board or a fall can overtake a jump request before this step.
    if (this.leap) {
      this.leap = false;
      if (!this.board && !this.air && !this.vaultOver(walls, inside)) {
        this.air = true;
        this.vy = 5.2;
        this.base = this.y;
        this.change("jump");
      }
    }
    if (this.hop) return this.climbing(dt);
    if (this.board && (this.state === "mount" || this.state === "dismount"))
      return this.boarding(dt, walls, inside);
    const { x, y, brake, up } = this.down ? { x: 0, y: 0 } : input;
    const run = !this.down && !this.crouching && input.run;
    const a = this.x,
      b = this.z;
    // A worn jetpack lifts while held and otherwise falls like any jump.
    const flying = this.jet && !this.board && !this.down && !inside;
    this.thrust = flying && !!up;
    if (this.thrust && !this.air) {
      this.air = true;
      this.base = this.y;
      this.vy = Math.max(this.vy, 0);
    }
    if (this.board) this.scoot(dt, x, y, brake, inside);
    else if (flying && this.air) {
      const mag = Math.hypot(x, y),
        moving = mag > 0.05;
      const target = moving ? cam + Math.atan2(-x, y) + Math.PI : this.angle;
      this.angle += delta(this.angle, target) * Math.min(1, dt * 6);
      const want = moving ? Player.flight * Math.min(mag, 1) : 0;
      const dx = Math.sin(target) * want - this.vx,
        dz = Math.cos(target) * want - this.vz;
      const k = Math.min(1, (6 * dt) / (Math.hypot(dx, dz) || 1));
      this.vx += dx * k;
      this.vz += dz * k;
      this.lean = damp(this.lean, 0, 10, dt);
    } else {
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

      const pace = this.crouching
        ? 1
        : inside
          ? 2.4
          : run
            ? 5.1 + (this.boost ? 1.1 : 0)
            : 1.88;
      const desired = moving
        ? pace * Math.min(mag, 1) * Math.max(0, Math.cos(diff))
        : 0;
      // Build longitudinal speed through the jog, independently of steering.
      // A direction change or release of the stick is a deliberate plant.
      const current = Math.hypot(this.vx, this.vz);
      const drive =
        run && !inside && current >= 1.84
          ? 3.1 + clamp((current - 2.6) / 1.1, 0, 1) * 1.15
          : 9.2;
      const speed = Math.min(desired, current + drive * dt);
      const dx = Math.sin(target) * speed - this.vx;
      const dz = Math.cos(target) * speed - this.vz;
      const coast = !run && moving && speed < current && Math.abs(diff) < 0.36;
      const rate = coast
        ? 8.45
        : 14 + 2.4 * this.speed + 15 * Math.min(1, Math.abs(diff));
      const fraction = Math.min(1, (dt * rate) / (Math.hypot(dx, dz) || 1));
      this.vx += dx * fraction;
      this.vz += dz * fraction;
      this.lean = damp(this.lean, 0, 10, dt);
    }
    if (this.board) this.roll(dt, walls);
    else {
      this.x += (this.vx + this.pushX) * dt;
      this.z += (this.vz + this.pushZ) * dt;
    }
    this.pushX = damp(this.pushX, 0, 7, dt);
    this.pushZ = damp(this.pushZ, 0, 7, dt);
    const height = this.y;
    const radius = 0.31;
    if (this.air && !flying) this.y = this.base;
    this.vault = this.air && !flying && !this.board && height - this.base > 0.3;
    this.lift = height - this.base;
    if (this.board) {
      if (!inside) {
        const px = this.x,
          pz = this.z;
        this.bounds(radius);
        this.bounce(px, pz, 0);
      }
    } else if (this.vault) {
      const x = this.x,
        z = this.z;
      walls.resolve(this, radius);
      const floor = inside ? 0 : groundY(this.x, this.z, this.base + 0.3);
      this.vault = false;
      if (walls.blocked(this, radius) && Math.abs(floor - this.base) > 1) {
        this.x = x;
        this.z = z;
        walls.resolve(this, radius);
      }
    } else walls.resolve(this, radius);
    this.y = height;
    if (!inside && !this.board) this.bounds(radius);
    // Roll over small changes of grade and curbs without a vertical snap.
    if (this.air && flying) {
      this.base = groundY(this.x, this.z, this.y);
      // Settle gently onto the floor below instead of dropping onto it.
      this.vy = this.thrust
        ? Math.min(6, this.vy + 16 * dt)
        : Math.max(this.vy - 18 * dt, -(3 + 2.5 * (this.y - this.base)));
      if (this.y >= Player.ceiling) this.vy = Math.min(this.vy, 0);
      this.y = clamp(this.y + this.vy * dt, this.base, Player.ceiling);
      if (this.vy <= 0 && this.y <= this.base) {
        this.air = false;
        this.vy = 0;
      }
    } else if (this.air) {
      this.base = inside ? 0 : groundY(this.x, this.z, this.base);
      this.vy -= 18 * dt;
      this.y = Math.max(this.base, this.y + this.vy * dt);
      if (this.vy < 0 && this.y <= this.base) {
        this.air = false;
        this.vy = 0;
      }
    } else {
      const floor = inside ? 0 : groundY(this.x, this.z, this.y);
      const rise = floor - this.y;
      const { down, up } = this.stepLimit;
      if (inside) this.y = floor;
      else if (rise < -down && rise > -3) {
        // Walk or roll off a ledge, such as a platform edge, and fall.
        this.air = true;
        this.base = floor;
        this.vy = 0;
      } else if (this.board && rise > up && rise < 1.5) {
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
    const speed = Math.hypot(this.x - a, this.z - b) / dt;
    if (this.board) {
      this.speed = Math.hypot(this.vx, this.vz);
    } else if (this.down) {
      this.speed = 0;
    } else if (this.air) {
      this.speed = speed;
      this.change("jump");
    } else {
      this.speed = speed;
      this.change(speed < 0.09 ? "idle" : speed > 3 ? "run" : "walk");
      this.stride += (speed * dt) / Player.strideLength(speed);
    }
  }
}

export function groundY(x: number, z: number, height = 0) {
  if (z < -2479) {
    const northfield = northfieldBridgeLevel(x, z, height);
    if (northfield !== undefined) return northfield;
  }
  if (z > 6517 && z < 7859) {
    const pad = westStopLevel(x, z);
    if (pad !== undefined) return pad;
  }
  if (x < -2900 && z > 2770) {
    const platform = boardwalkPlazaLevel(x, z) ?? boardwalkLevel(x, z);
    if (platform !== undefined) return platform;
  }
  if (x > 2000 && z < -1500) {
    const highway = highwayLevel(x, z, height);
    if (highway !== undefined) return highway;
  }
  if (z < -2530) {
    const station = northfieldLevel(x, z);
    if (station !== undefined) return station;
  }
  if (nearConestoga(x, z)) {
    const slab = conestogaLevel(x, z);
    if (slab !== undefined) return slab;
  }
  if (x >= 2380 && x <= 2487 && z >= -2290 && z <= -2108) {
    const station = conestogaStationLevel(x, z);
    if (station !== undefined) return station;
  }
  if (z >= -1143 && z <= -1053 && x >= 416 && x <= 471) {
    const platform = researchLevel(x, z);
    if (platform !== undefined) return platform;
  }
  if (z < -1915 && x >= 1070 && x <= 1410) {
    const weber = weberLevel(x, z, height);
    if (weber !== undefined) return weber;
  }
  if (x <= -1000 && z <= -400) {
    const village = lakeLevel(x, z) ?? lakeGrade(x, z);
    if (village !== undefined) return village;
  }
  if (x <= -264 && z <= -142) {
    const ground = villageLevel(x, z, height) ?? villageGrade(x, z);
    if (ground !== undefined) return ground;
  }
  if (z <= -472 && x >= 32) {
    const school = optLevel(x, z, height);
    if (school !== undefined) return school;
  }
  if (z <= -474 && x <= -6) {
    const field = cifLevel(x, z);
    if (field !== undefined) return field;
    const museum = brhLevel(x, z, height);
    if (museum !== undefined) return museum;
  }
  const pas = pasLevel(x, z, height) ?? pasGrade(x, z, height);
  if (pas !== undefined) return pas;
  const eastCampus = ec5Level(x, z, height);
  if (eastCampus !== undefined) return eastCampus;
  const pollock = cphLevel(x, z, height);
  if (pollock !== undefined) return pollock;
  const wright = dweLevel(x, z, height);
  if (wright !== undefined) return wright;
  // ML passage 002 passes beneath the west approach to Arts Lecture Hall.
  const m3 = m3Level(x, z, height);
  if (m3 !== undefined) return m3;
  const modern = modernLevel(x, z, height);
  if (modern !== undefined) return modern;
  const lecture = lectureLevel(x, z, height);
  if (lecture !== undefined) return lecture;
  const hagey = hageyLevel(x, z, height);
  if (hagey !== undefined) return hagey;
  const tatham = tcLevel(x, z, height);
  if (tatham !== undefined) return tatham;
  const south = schLevel(x, z, height);
  if (south !== undefined) return south;
  const ec2 = ec2Level(x, z, height);
  if (ec2 !== undefined) return ec2;
  const ec4 = ec4Level(x, z, height);
  if (ec4 !== undefined) return ec4;
  const cmh = millarLevel(x, z);
  if (cmh !== undefined) return cmh;
  const tower = towerLevel(x, z);
  if (tower !== undefined) return tower;
  const uwpCourt = uwpCourtLevel(x, z);
  if (uwpCourt !== undefined) return uwpCourt;
  const ech = echLevel(x, z, height);
  if (ech !== undefined) return ech;
  const erc = ercLevel(x, z, height);
  if (erc !== undefined) return erc;
  const ec1 = ec1Level(x, z, height);
  if (ec1 !== undefined) return ec1;
  const nrb = nrbLevel(x, z, height) ?? nrbGrade(x, z);
  if (nrb !== undefined) return nrb;
  const grad = gradLevel(x, z, height) ?? gradGrade(x, z);
  if (grad !== undefined) return grad;
  const slope = artsGrade(x, z) ?? southGrade(x, z);
  if (slope !== undefined) return slope;
  const workshops = e3Level(x, z, height);
  if (workshops !== undefined) return workshops;
  const phy = physicsLevel(x, z, height);
  if (phy !== undefined) return phy;
  const e2 = e2Level(x, z, height);
  if (e2 !== undefined) return e2;
  const forecourt = dweGrade(x, z);
  if (forecourt !== undefined) return forecourt;
  const coutts = couttsLevel(x, z, height);
  if (coutts !== undefined) return coutts;
  const earth = earthLevel(x, z, height);
  if (earth !== undefined) return earth;
  // The court wraps around the projecting base of MC. Keep its upper
  // levels independent from the cycle stands under the overhang.
  if (
    x >= 65.546 &&
    x < 85.621 &&
    z < -25.529 &&
    (height as number) < 1.14 &&
    (z > -58.54 || (z > -74.141 && x > 84.298))
  ) {
    const court = gardenGrade(x, z);
    if (court !== undefined) return court;
  }
  const chem = chemistryY(x, z, height);
  if (chem !== undefined) return chem;
  const arts = quadY(x, z);
  if (arts !== undefined) return arts;
  const lib = levelAtLibrary(x, z, height);
  if (lib !== undefined) return lib;
  const ml = modernGrade(x, z);
  if (ml !== undefined) return ml;
  const nh = needlesLevel(x, z, height);
  if (nh !== undefined) return nh;
  if ((height as number) < 4) {
    const yard = needlesGrade(x, z);
    if (yard !== undefined) return yard;
  }
  const grade =
    collegeLevel(x, z, height) ?? collegeGrade(x, z) ?? westGrade(x, z);
  if (grade !== undefined) return grade;
  const deck = deckHeight(x, z);
  if (deck !== undefined) return deck;
  const east = pacLevel(x, z, height);
  if (east !== undefined) return east;
  const sl = studentLevel(x, z, height);
  if (sl !== undefined) return sl;
  const pac = pacGrade(x, z);
  if (pac !== undefined) return pac;
  const mc = mathUpperHeight(x, z, height);
  if (mc !== undefined) return mc;
  // EV3 spans the EV2 roof. Resolve upper floors and the EV1 transfer
  // stair before sampling the public paths beneath them.
  const env =
    ev3Level(x, z, height) ??
    ev1Level(x, z, height) ??
    ev2Level(x, z, height) ??
    environmentGrade(x, z, height);
  if (env !== undefined) return env;
  const q = qHeight(x, z, height);
  if (q !== undefined) return q;
  const court = courtSurface(x, z);
  if (court !== undefined && (height as number) < 1.95) return court;
  if (inScienceArea(x, z)) return scienceY(x, z, height);
  const northern = northGrade(x, z);
  if (northern !== undefined) return northern;
  if (inFedBounds(x, z)) return fedHeight(x, z);
  if (x >= -76.4 && x < 75 && z >= -370.01 && z <= -246.33)
    return healthHeight(x, z, height);
  if (x >= 28 && x < 87 && z < -56.78 && z > -147)
    return mathHeight(x, z, height);
  const dc = davisSurface(x, z, height);
  if (dc !== undefined) return dc;
  const lane = serviceGrade(x, z) ?? taxiGrade(x, z);
  if (lane !== undefined) return lane;
  if (x > 305 && x < 329 && z < -79 && z > -161) {
    const island = stationHeight(x, z);
    if (island !== undefined) return island;
  }
  if (x > 530 && z > 480) {
    const platform = parkHeight(x, z);
    if (platform !== undefined) return platform;
  }
  if (x > 826 && z > 1283) {
    const level = platformHeight(x, z) ?? streetHeight(x, z);
    if (level !== undefined) return level;
  }
  const shops = kingFrontageLevel(x, z, height);
  if (shops !== undefined) return shops;
  // The raised cycleway crosses the Athletic Complex and King Street
  // Residence forecourts. Keep the rider on the higher of the two slabs.
  const junction = kingUniversityLevel(x, z);
  const campus = laurierLevel(x, z, height);
  const laurier =
    junction === undefined || campus === undefined
      ? (campus ?? junction)
      : Math.max(junction, campus);
  if (laurier !== undefined) return laurier;
  const king = kingGrade(x, z, height);
  if (king !== undefined) return king;
  const uptown = uptownLevel(x, z, height);
  if (uptown !== undefined) return uptown;
  const park = parkLevel(x, z);
  if (park !== undefined) return park;
  if (
    (x > 746 && x < 854 && z >= 187 && z < 256) ||
    (x > 776 && x < 866 && z > -437 && z < 135)
  ) {
    const shop = retailLevel(x, z, height);
    if (shop !== undefined) return shop;
  }
  if (z < -397 && x > 465 && x < 1003) {
    const shop = columbiaInterior(x, z, true);
    if (shop !== undefined) return shop;
  }
  if (x >= 600) {
    const floor =
      residenceLevel(x, z) ??
      societyLevel(x, z) ??
      iconLevel(x, z, height) ??
      wcriLevel(x, z);
    if (floor !== undefined) return floor;
  }
  if (x > 249.343) return engineeringHeight(x, z, height);
  return eastGrade(x, z) ?? 0;
}
