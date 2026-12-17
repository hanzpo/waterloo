import type { Player, Walls } from "./motion.ts";
import type { QuaternionLike } from "three";
import { clamp } from "./scalar.ts";
import type { Car, SceneMesh } from "./types.ts";

import { Matrix4, Quaternion, Vector3 } from "three";
import { groundY } from "./ground-height.ts";

// A limp person is thirteen solid parts joined at the real joints. Every part
// has its own mass, and every joint has the range and the stiffness of a body.
// Directions are in the bind pose: +x is the person's left and +z is ahead.
// Each part lists its bone, mass in kilograms, the line it lies along, and the
// radius that sets how hard it is to turn.
const parts: [
  string,
  string,
  number,
  number[] | string,
  number[] | string,
  number,
][] = [
  ["pelvis", "hips", 15, [-0.09, 0.93, 0], [0.09, 0.93, 0], 0.13],
  ["chest", "chest", 25, [0, 1.1, 0], [0, 1.43, 0], 0.17],
  ["head", "head", 5.5, [0, 1.5, 0], [0, 1.74, 0.02], 0.1],
  ["armL", "upperarm_L", 2.4, "upperarm_L", "forearm_L", 0.05],
  ["armR", "upperarm_R", 2.4, "upperarm_R", "forearm_R", 0.05],
  ["wristL", "forearm_L", 2, "forearm_L", "middle_01_L", 0.045],
  ["wristR", "forearm_R", 2, "forearm_R", "middle_01_R", 0.045],
  ["thighL", "thigh_L", 9, "thigh_L", "calf_L", 0.08],
  ["thighR", "thigh_R", 9, "thigh_R", "calf_R", 0.08],
  ["shinL", "calf_L", 3.8, "calf_L", "foot_L", 0.055],
  ["shinR", "calf_R", 3.8, "calf_R", "foot_R", 0.055],
  ["footL", "foot_L", 1.6, "foot_L", "toe_L", 0.045],
  ["footR", "foot_R", 1.6, "foot_R", "toe_R", 0.045],
];
const total = parts.length;
const id = Object.fromEntries(parts.map(([name], i) => [name, i]));

// Limits in radians. A ball joint swings about x and z or y from its centre
// line, with one limit for each sense, and twists about its own length. A
// hinge turns one way about one axis. Drag is how fast muscle and tissue stop
// a swing, and grip is the part of it that holds a still joint still.
interface Joint {
  on: string;
  part: string;
  bone: string;
  drag: number;
  grip: number;
  hinge?: number[] | string;
  turn?: number[];
  side?: string;
  swing?: number[];
  twist?: number;
  cone?: number;
  centre?: number[];
}

const joints: Joint[] = [
  {
    on: "pelvis",
    part: "chest",
    bone: "spine1",
    side: "z",
    swing: [0.35, 0.8, 0.4, 0.4],
    twist: 0.45,
    drag: 16,
    grip: 14,
  },
  {
    on: "chest",
    part: "head",
    bone: "neck",
    side: "z",
    swing: [0.55, 0.6, 0.5, 0.5],
    twist: 0.8,
    drag: 14,
    grip: 10,
  },
  ...["L", "R"].flatMap((s) => {
    const out = s === "L" ? 1 : -1;
    const wide = [0.75, 0.3];
    return [
      {
        on: "chest",
        part: "arm" + s,
        bone: "upperarm_" + s,
        centre: [0.6 * out, -0.35, 0.65],
        cone: 1.5,
        twist: 1.1,
        drag: 7,
        grip: 6,
      },
      {
        on: "arm" + s,
        part: "wrist" + s,
        bone: "forearm_" + s,
        hinge: "elbow",
        turn: [-0.2, 2.1],
        drag: 7,
        grip: 5,
      },
      {
        on: "pelvis",
        part: "thigh" + s,
        bone: "thigh_" + s,
        side: "z",
        swing: [1.95, 0.3, ...(out > 0 ? [0.3, 0.75] : wide)],
        twist: 0.5,
        drag: 9,
        grip: 8,
      },
      {
        on: "thigh" + s,
        part: "shin" + s,
        bone: "calf_" + s,
        hinge: [1, 0, 0],
        turn: [0, 2.35],
        drag: 8,
        grip: 6,
      },
      {
        on: "shin" + s,
        part: "foot" + s,
        bone: "foot_" + s,
        side: "y",
        swing: [0.4, 0.75, 0.25, 0.25],
        twist: 0.25,
        drag: 14,
        grip: 8,
      },
    ];
  }),
];

// Small balls that rest on floors, walls and vehicles.
type Ball = [part: string, at: Place, r: number];
type Span = [part: string, from: Place, to: Place, r: number];
const balls: Ball[] = [
  ["chest", [0, 1.13, 0], 0.125],
  ["pelvis", "thigh_L", 0.115],
  ["pelvis", "thigh_R", 0.115],
  ["chest", [0.1, 1.33, -0.01], 0.12],
  ["chest", [-0.1, 1.33, -0.01], 0.12],
  ["chest", "upperarm_L", 0.07],
  ["chest", "upperarm_R", 0.07],
  ["head", [0, 1.66, 0.01], 0.105],
  ...["L", "R"].flatMap((s): Ball[] => [
    ["arm" + s, "forearm_" + s, 0.05],
    ["wrist" + s, "hand_" + s, 0.04],
    ["wrist" + s, "middle_02_" + s, 0.025],
    ["thigh" + s, ["thigh_" + s, "calf_" + s], 0.085],
    ["shin" + s, "calf_" + s, 0.065],
    ["shin" + s, ["calf_" + s, "foot_" + s], 0.055],
    ["foot" + s, "foot_" + s, 0.06],
    ["foot" + s, "toe_" + s, 0.025],
  ]),
];
const count = balls.length;
const heavy = balls.map(
  ([part]) => parts[id[part]][2] > 3 && !/shin/.test(part),
);

// Rounded bars that meet other people and the person's own limbs.
const bars: Span[] = [
  ["pelvis", [-0.07, 0.94, 0], [0.07, 0.94, 0], 0.12],
  ["chest", [-0.05, 1.12, 0], [0.05, 1.12, 0], 0.115],
  ["chest", [-0.06, 1.31, -0.01], [0.06, 1.31, -0.01], 0.12],
  ["head", [0, 1.59, 0], [0, 1.68, 0.01], 0.1],
  ...["L", "R"].flatMap((s): Span[] => [
    ["arm" + s, ["upperarm_" + s, "forearm_" + s], "forearm_" + s, 0.05],
    ["wrist" + s, "forearm_" + s, "middle_02_" + s, 0.04],
    ["thigh" + s, ["thigh_" + s, "calf_" + s], "calf_" + s, 0.078],
    ["shin" + s, "calf_" + s, "foot_" + s, 0.055],
    ["foot" + s, "foot_" + s, "toe_" + s, 0.035],
  ]),
];
const joined =
  /^(arm(.)wrist\2|thigh(.)shin\3|shin(.)foot\4|pelvisthigh.|chesthead|pelvischest)$/;
const own: [number, number, string | false][] = [];
bars.forEach(([p], i) =>
  bars.forEach(([q], k) => {
    if (k > i && p !== q && !joined.test(p + q))
      own.push([
        i,
        k,
        /pelvis|chest/.test(p) && /arm|wrist/.test(q)
          ? "front"
          : /thighL|shinL/.test(p) && /thighR|shinR/.test(q) && "side",
      ]);
  }),
);

const step = 1 / 240;
const a = new Vector3(),
  b = new Vector3(),
  d = new Vector3();
const inverse = new Matrix4(),
  parent = new Quaternion(),
  swing = new Quaternion(),
  facing = new Quaternion();
const up = new Vector3(0, 1, 0),
  ahead = new Vector3(0, 0, 1),
  left = new Vector3(1, 0, 0);
let ox = 0,
  oy = 0,
  oz = 0;

// A joint by name, the middle of two joints, or a point.
type Place = string | number[] | string[];

// Call once while the skeleton stands unposed at the origin.
export function ragdollRig(bones: Record<string, SceneMesh>) {
  const named = [...parts, ...joints.map(({ bone }) => [0, bone])];
  if (named.some(([, bone]) => !bones[bone])) return null;
  const rest: Record<string, Vector3> = {},
    turn: Record<string, Quaternion> = {};
  for (const name in bones) {
    rest[name as keyof typeof rest] = bones[name].getWorldPosition(
      new Vector3(),
    );
    turn[name as keyof typeof turn] = bones[name].getWorldQuaternion(
      new Quaternion(),
    );
  }
  const spot = (v: Place): Vector3 =>
    typeof v === "string"
      ? rest[v as keyof typeof rest].clone()
      : typeof v[0] === "string"
        ? rest[v[0] as keyof typeof rest]
            .clone()
            .lerp(rest[v[1] as keyof typeof rest], 0.5)
        : new Vector3(...(v as number[]));
  const solids = parts.map(([, bone, mass, from, to, radius]) => {
    const p = spot(from),
      q = spot(to),
      length = p.distanceTo(q) + radius;
    const across = mass * (radius ** 2 / 4 + length ** 2 / 12);
    return {
      bone,
      mass,
      middle: p.clone().lerp(q, 0.5),
      line: q.sub(p).normalize(),
      across: 1 / across,
      round: 1 / Math.max((mass * radius ** 2) / 2, across * 0.4),
    };
  });
  const off = (part: string, v: Place) => spot(v).sub(solids[id[part]].middle);
  const links = joints.map((j) => {
    const line = solids[id[j.part]].line;
    const hinge =
      j.hinge === "elbow"
        ? new Vector3().crossVectors(line, new Vector3(0, 0, 1)).normalize()
        : j.hinge && new Vector3(...(j.hinge as number[]));
    return {
      ...j,
      i: id[j.on],
      k: id[j.part],
      p: off(j.on, j.bone),
      q: off(j.part, j.bone),
      line,
      hinge,
      centre: j.centre ? new Vector3(...j.centre).normalize() : line,
    };
  });
  return {
    bones,
    turn,
    solids,
    links,
    hips: rest.hips.clone().sub(solids[id.pelvis].middle),
    balls: balls.map(([part, v, r]) => ({
      i: id[part],
      at: off(part, v),
      r,
    })),
    bars: bars.map(([part, v, w, r]) => {
      const p = off(part, v),
        q = off(part, w);
      return { i: id[part], p, q, r, half: p.distanceTo(q) * 0.55 };
    }),
  };
}

const bodies = new Set<Ragdoll>();
export const limpBodies = bodies;

const stand = new Float64Array(6);
// The nearest points of two segments, as shares of their lengths.
let su = 0,
  sv = 0;
function nearest(p: Float64Array, i: number, q: Float64Array, k: number) {
  const ux = p[i + 3] - p[i],
    uy = p[i + 4] - p[i + 1],
    uz = p[i + 5] - p[i + 2];
  const vx = q[k + 3] - q[k],
    vy = q[k + 4] - q[k + 1],
    vz = q[k + 5] - q[k + 2];
  const wx = p[i] - q[k],
    wy = p[i + 1] - q[k + 1],
    wz = p[i + 2] - q[k + 2];
  const uu = ux * ux + uy * uy + uz * uz || 1e-9,
    vv = vx * vx + vy * vy + vz * vz || 1e-9,
    uv = ux * vx + uy * vy + uz * vz,
    uw = ux * wx + uy * wy + uz * wz,
    vw = vx * wx + vy * wy + vz * wz;
  const flat = uu * vv - uv * uv;
  su = flat > 1e-9 ? clamp((uv * vw - uw * vv) / flat, 0, 1) : 0.5;
  sv = clamp((uv * su + vw) / vv, 0, 1);
  su = clamp((uv * sv - uw) / uu, 0, 1);
  ox = wx + ux * su - vx * sv;
  oy = wy + uy * su - vy * sv;
  oz = wz + uz * su - vz * sv;
  return Math.hypot(ox, oy, oz);
}

export interface Options {
  i: number;
  k: number;
  line: Vector3;
  hinge?: "" | Vector3;
  turn?: number[];
  centre: Vector3;
  cone?: number;
  swing?: number[];
  side?: string;
  twist?: number;
}

// A wall near the body, and a vehicle that moves through this step.
interface Side {
  x: number;
  z: number;
  dx: number;
  dz: number;
  high?: boolean;
  top?: number;
  r: number;
}
interface Moving {
  x: number;
  y: number;
  z: number;
  angle: number;
  dx: number;
  dy: number;
  dz: number;
  spin: number;
  length: number;
  half: number;
  wheels: number[];
  speed: number;
  shape: [number, number, number][][];
  top: number;
  car: Vehicle | null;
  moved: boolean;
  tick?: number;
  hit?: Push | null;
}
interface Push {
  push: number;
  bump: number;
  lean: number;
}
interface Vehicle {
  x: number;
  y?: number;
  z: number;
  angle: number;
  length: number;
  kind?: string;
  label?: string;
  width?: number;
  height?: number;
  velocity?: number;
  v?: number;
  nod?: number;
  sway?: number;
}
type Bar = NonNullable<ReturnType<typeof ragdollRig>>["bars"][number];

export class Ragdoll {
  declare edges?: Side[][];
  declare quick: number;
  declare owner: Player;
  declare size: number;
  declare rig: NonNullable<ReturnType<typeof ragdollRig>>;
  declare from: Record<string, QuaternionLike>;
  // Middle, turn, speed and spin of each part, and where the step began.
  at = new Float64Array(total * 3);
  q = new Float64Array(total * 4);
  v = new Float64Array(total * 3);
  w = new Float64Array(total * 3);
  at0 = new Float64Array(total * 3);
  q0 = new Float64Array(total * 4);
  // Where the balls and the bar ends are now.
  x = new Float64Array(count * 3);
  ends = new Float64Array(bars.length * 6);
  floor = new Float64Array(count);
  h = step;
  age = 0;
  quiet = 0;
  still = false;
  pinned = false;
  down = 0;
  shown = 0;
  constructor(rig: NonNullable<ReturnType<typeof ragdollRig>>, owner: Player) {
    this.rig = rig;
    this.owner = owner;
    this.size = owner.stature ?? 1;
    owner.lean = 0;
    this.from = Object.fromEntries(
      Object.entries(rig.bones).map(([name, bone]) => [
        name,
        bone.quaternion.clone(),
      ]),
    );
    const { size, at, q, v, w } = this;
    facing.setFromAxisAngle(up, owner.angle);
    const pace = owner.remote ? 0 : (owner.speed ?? 0);
    const gx = Math.sin(owner.angle) * pace,
      gz = Math.cos(owner.angle) * pace;
    // A hit topples the whole person about the feet.
    const tall = 1.5 * size;
    const rx = ((owner.pushZ ?? 0) * 1.5) / tall,
      rz = (-(owner.pushX ?? 0) * 1.5) / tall;
    rig.solids.forEach((solid, i) => {
      const bone = rig.bones[solid.bone];
      bone
        .getWorldQuaternion(swing)
        .multiply(parent.copy(rig.turn[solid.bone]).invert());
      const seat = rig.links.find((link) => link.k === i);
      rig.bones[seat ? seat.bone : "hips"].getWorldPosition(a);
      a.sub(b.copy(seat ? seat.q : rig.hips).applyQuaternion(swing));
      a.multiplyScalar(size).applyQuaternion(facing);
      swing
        .premultiply(facing)
        .normalize()
        .toArray(q, i * 4);
      const j = i * 3;
      at[j] = owner.x + a.x;
      at[j + 1] = owner.y + a.y;
      at[j + 2] = owner.z + a.z;
      v[j] = gx - rz * a.y;
      v[j + 1] = rz * a.x - rx * a.z + (owner.air ? (owner.vy ?? 0) : 0);
      v[j + 2] = gz + rx * a.y;
      w[j] = rx;
      w[j + 2] = rz;
    });
    this.floor.fill(owner.y);
    this.at0.set(at);
    this.q0.set(q);
    this.place();
    bodies.add(this);
  }
  wake() {
    this.still = false;
    this.quiet = 0;
  }
  // Turn a direction of part i into the world.
  aim(i: number, { x, y, z }: Vector3, q: ArrayLike<number> = this.q) {
    const j = i * 4,
      qx = q[j],
      qy = q[j + 1],
      qz = q[j + 2],
      qw = q[j + 3];
    const tx = 2 * (qy * z - qz * y),
      ty = 2 * (qz * x - qx * z),
      tz = 2 * (qx * y - qy * x);
    ox = x + qw * tx + qy * tz - qz * ty;
    oy = y + qw * ty + qz * tx - qx * tz;
    oz = z + qw * tz + qx * ty - qy * tx;
  }
  // Divide a turning push by how hard part i is to turn.
  ease(i: number, x: number, y: number, z: number) {
    const { line, across, round } = this.rig.solids[i];
    this.aim(i, line);
    const k = (ox * x + oy * y + oz * z) * (round - across);
    ox = x * across + ox * k;
    oy = y * across + oy * k;
    oz = z * across + oz * k;
  }
  turn(i: number, x: number, y: number, z: number) {
    const { q } = this,
      j = i * 4;
    const qx = q[j],
      qy = q[j + 1],
      qz = q[j + 2],
      qw = q[j + 3];
    const nx = qx + 0.5 * (x * qw + y * qz - z * qy),
      ny = qy + 0.5 * (y * qw + z * qx - x * qz),
      nz = qz + 0.5 * (z * qw + x * qy - y * qx),
      nw = qw - 0.5 * (x * qx + y * qy + z * qz);
    const n = 1 / Math.hypot(nx, ny, nz, nw);
    q[j] = nx * n;
    q[j + 1] = ny * n;
    q[j + 2] = nz * n;
    q[j + 3] = nw * n;
  }
  // How easily a point of part i moves along n.
  give(
    i: number,
    rx: number,
    ry: number,
    rz: number,
    nx: number,
    ny: number,
    nz: number,
  ) {
    const x = ry * nz - rz * ny,
      y = rz * nx - rx * nz,
      z = rx * ny - ry * nx;
    this.ease(i, x, y, z);
    return 1 / this.rig.solids[i].mass + x * ox + y * oy + z * oz;
  }
  shift(
    i: number,
    rx: number,
    ry: number,
    rz: number,
    x: number,
    y: number,
    z: number,
  ) {
    const { at } = this,
      m = 1 / this.rig.solids[i].mass,
      j = i * 3;
    at[j] += x * m;
    at[j + 1] += y * m;
    at[j + 2] += z * m;
    this.ease(i, ry * z - rz * y, rz * x - rx * z, rx * y - ry * x);
    this.turn(i, ox, oy, oz);
  }
  // Turn part k back by an angle about n, against part i.
  bend(
    i: number,
    k: number,
    nx: number,
    ny: number,
    nz: number,
    angle: number,
  ) {
    this.ease(i, nx, ny, nz);
    const ix = ox,
      iy = oy,
      iz = oz;
    this.ease(k, nx, ny, nz);
    const kx = ox,
      ky = oy,
      kz = oz;
    const l =
      (Math.abs(angle) < 0.12 ? angle : angle * 0.5 + Math.sign(angle) * 0.06) /
      (nx * (ix + kx) + ny * (iy + ky) + nz * (iz + kz));
    this.turn(i, ix * l, iy * l, iz * l);
    this.turn(k, -kx * l, -ky * l, -kz * l);
  }
  join() {
    const { at, size } = this;
    for (const link of this.rig.links) {
      const { i, k } = link;
      this.limit(link);
      this.aim(i, link.p);
      const px = ox * size,
        py = oy * size,
        pz = oz * size;
      this.aim(k, link.q);
      const qx = ox * size,
        qy = oy * size,
        qz = oz * size;
      let nx = at[k * 3] + qx - at[i * 3] - px,
        ny = at[k * 3 + 1] + qy - at[i * 3 + 1] - py,
        nz = at[k * 3 + 2] + qz - at[i * 3 + 2] - pz;
      const gap = Math.hypot(nx, ny, nz);
      if (gap < 1e-7) continue;
      nx /= gap;
      ny /= gap;
      nz /= gap;
      const l =
        gap /
        (this.give(i, px, py, pz, nx, ny, nz) +
          this.give(k, qx, qy, qz, nx, ny, nz));
      this.shift(i, px, py, pz, nx * l, ny * l, nz * l);
      this.shift(k, qx, qy, qz, -nx * l, -ny * l, -nz * l);
    }
  }
  limit({
    i,
    k,
    line,
    hinge,
    turn,
    centre,
    cone,
    swing: range,
    side,
    twist,
  }: Options) {
    const { q } = this;
    if (hinge) {
      this.aim(i, hinge);
      const x = ox,
        y = oy,
        z = oz;
      this.aim(k, hinge);
      const cx = y * oz - z * oy,
        cy = z * ox - x * oz,
        cz = x * oy - y * ox;
      const off = Math.hypot(cx, cy, cz);
      if (off > 1e-6) this.bend(i, k, cx / off, cy / off, cz / off, off);
    }
    const spin = hinge ?? line;
    const m = i * 4,
      n = k * 4;
    const ix = -q[m],
      iy = -q[m + 1],
      iz = -q[m + 2],
      iw = q[m + 3],
      kx = q[n],
      ky = q[n + 1],
      kz = q[n + 2],
      kw = q[n + 3];
    const rx = iw * kx + ix * kw + iy * kz - iz * ky,
      ry = iw * ky - ix * kz + iy * kw + iz * kx,
      rz = iw * kz + ix * ky - iy * kx + iz * kw,
      rw = iw * kw - ix * kx - iy * ky - iz * kz;
    let angle =
      2 *
      Math.atan2(
        rx * (spin as Vector3).x +
          ry * (spin as Vector3).y +
          rz * (spin as Vector3).z,
        rw,
      );
    if (angle > Math.PI) angle -= 2 * Math.PI;
    else if (angle < -Math.PI) angle += 2 * Math.PI;
    const over =
      angle -
      clamp(angle, hinge ? turn![0] : -twist!, (hinge ? turn![1] : twist)!);
    if (over) {
      this.aim(k, spin as Vector3);
      this.bend(i, k, ox, oy, oz, over);
    }
    if (hinge) return;
    const { x, y, z } = line;
    const tx = 2 * (ry * z - rz * y),
      ty = 2 * (rz * x - rx * z),
      tz = 2 * (rx * y - ry * x);
    const lx = x + rw * tx + ry * tz - rz * ty,
      ly = y + rw * ty + rz * tx - rx * tz,
      lz = z + rw * tz + rx * ty - ry * tx;
    a.set(
      centre.y * lz - centre.z * ly,
      centre.z * lx - centre.x * lz,
      centre.x * ly - centre.y * lx,
    );
    const sine = a.length();
    if (sine < 1e-6) return;
    const open = Math.atan2(
      sine,
      centre.x * lx + centre.y * ly + centre.z * lz,
    );
    a.divideScalar(sine);
    let most = cone;
    if (range) {
      const f = a.x / (a.x < 0 ? range[0] : range[1]),
        s =
          (a[side as keyof typeof a] as number) /
          ((a[side as keyof typeof a] as number) < 0 ? range[2] : range[3]);
      most = 1 / Math.hypot(f, s);
    }
    if (open <= most!) return;
    this.aim(i, a);
    this.bend(i, k, ox, oy, oz, open - most!);
  }
  // Muscle and tissue take the swing out of every joint.
  stiffen() {
    const { w, h } = this;
    for (const { i, k, drag, grip } of this.rig.links) {
      const p = i * 3,
        n = k * 3;
      let x = w[n] - w[p],
        y = w[n + 1] - w[p + 1],
        z = w[n + 2] - w[p + 2];
      const pace = Math.hypot(x, y, z);
      if (pace < 1e-6) continue;
      x /= pace;
      y /= pace;
      z /= pace;
      this.ease(i, x, y, z);
      const ix = ox,
        iy = oy,
        iz = oz;
      this.ease(k, x, y, z);
      const l =
        Math.min(pace, pace * (1 - Math.exp(-drag * h)) + grip * h) /
        (x * (ix + ox) + y * (iy + oy) + z * (iz + oz));
      w[p] += ix * l;
      w[p + 1] += iy * l;
      w[p + 2] += iz * l;
      w[n] -= ox * l;
      w[n + 1] -= oy * l;
      w[n + 2] -= oz * l;
    }
  }
  move() {
    const { at, q, v, w, h } = this;
    this.at0.set(at);
    this.q0.set(q);
    for (let i = 0; i < total; i++) {
      const j = i * 3;
      v[j + 1] -= 9.81 * h;
      at[j] += v[j] * h;
      at[j + 1] += v[j + 1] * h;
      at[j + 2] += v[j + 2] * h;
      this.turn(i, w[j] * h, w[j + 1] * h, w[j + 2] * h);
    }
  }
  // Read the speeds back from how far the solver let each part go.
  learn() {
    const { at, q, v, w, at0, q0, h } = this;
    for (let i = 0; i < total; i++) {
      const j = i * 3,
        m = i * 4;
      let x = (at[j] - at0[j]) / h,
        y = (at[j + 1] - at0[j + 1]) / h,
        z = (at[j + 2] - at0[j + 2]) / h;
      const pace = Math.hypot(x, y, z),
        keep =
          (pace > 25 ? 25 / pace : 1) *
          (1 - Math.min(0.1, (0.05 + 0.004 * pace) * h));
      v[j] = x * keep;
      v[j + 1] = y * keep;
      v[j + 2] = z * keep;
      const ix = -q0[m],
        iy = -q0[m + 1],
        iz = -q0[m + 2],
        iw = q0[m + 3],
        kx = q[m],
        ky = q[m + 1],
        kz = q[m + 2],
        kw = q[m + 3];
      const s = (2 / h) * (kw * iw - kx * ix - ky * iy - kz * iz < 0 ? -1 : 1);
      x = (kw * ix + kx * iw + ky * iz - kz * iy) * s;
      y = (kw * iy - kx * iz + ky * iw + kz * ix) * s;
      z = (kw * iz + kx * iy - ky * ix + kz * iw) * s;
      const whirl = Math.hypot(x, y, z),
        hold = (whirl > 16 ? 16 / whirl : 1) * (1 - 0.6 * h);
      w[j] = x * hold;
      w[j + 1] = y * hold;
      w[j + 2] = z * hold;
    }
  }
  // Take spin out of the body as a whole. One that lies on the ground or
  // turns faster than a thrown person does loses most.
  steady() {
    const { at, v, w, h } = this,
      { solids } = this.rig;
    let mass = 0,
      cx = 0,
      cy = 0,
      cz = 0,
      ux = 0,
      uy = 0,
      uz = 0;
    for (let i = 0; i < total; i++) {
      const j = i * 3,
        m = solids[i].mass;
      mass += m;
      cx += at[j] * m;
      cy += at[j + 1] * m;
      cz += at[j + 2] * m;
      ux += v[j] * m;
      uy += v[j + 1] * m;
      uz += v[j + 2] * m;
    }
    cx /= mass;
    cy /= mass;
    cz /= mass;
    ux /= mass;
    uy /= mass;
    uz /= mass;
    let xx = 0,
      yy = 0,
      zz = 0,
      xy = 0,
      xz = 0,
      yz = 0,
      lx = 0,
      ly = 0,
      lz = 0;
    for (let i = 0; i < total; i++) {
      const j = i * 3,
        { mass: m, across } = solids[i];
      const x = at[j] - cx,
        y = at[j + 1] - cy,
        z = at[j + 2] - cz,
        a = v[j] - ux,
        b = v[j + 1] - uy,
        c = v[j + 2] - uz,
        k = 1 / across;
      xx += m * (y * y + z * z) + k;
      yy += m * (x * x + z * z) + k;
      zz += m * (x * x + y * y) + k;
      xy -= m * x * y;
      xz -= m * x * z;
      yz -= m * y * z;
      lx += m * (y * c - z * b) + w[j] * k;
      ly += m * (z * a - x * c) + w[j + 1] * k;
      lz += m * (x * b - y * a) + w[j + 2] * k;
    }
    const p = yy * zz - yz * yz,
      q = xz * yz - xy * zz,
      r = xy * yz - xz * yy,
      det = xx * p + xy * q + xz * r;
    let sx = (p * lx + q * ly + r * lz) / det,
      sy = (q * lx + (xx * zz - xz * xz) * ly + (xy * xz - xx * yz) * lz) / det,
      sz = (r * lx + (xy * xz - xx * yz) * ly + (xx * yy - xy * xy) * lz) / det;
    const pace = Math.hypot(sx, sy, sz);
    if (this.down && Math.hypot(ux, uy, uz) < 0.35 && pace < 1) {
      const keep = Math.exp(-9 * h);
      for (let j = 0; j < total * 3; j++) {
        v[j] *= keep;
        w[j] *= keep;
      }
    }
    if (pace < 1e-4) return;
    const drag = 1 + Math.min(this.down, 4) * 1.5;
    const share = Math.max(1 - Math.exp(-drag * h), 1 - 5.5 / pace);
    sx *= share;
    sy *= share;
    sz *= share;
    for (let i = 0; i < total; i++) {
      const j = i * 3,
        x = at[j] - cx,
        y = at[j + 1] - cy,
        z = at[j + 2] - cz;
      v[j] -= sy * z - sz * y;
      v[j + 1] -= sz * x - sx * z;
      v[j + 2] -= sx * y - sy * x;
      w[j] -= sx;
      w[j + 1] -= sy;
      w[j + 2] -= sz;
    }
  }
  place() {
    const { at, x, ends, size, rig } = this;
    rig.balls.forEach((ball, n) => {
      this.aim(ball.i, ball.at);
      const j = ball.i * 3;
      x[n * 3] = at[j] + ox * size;
      x[n * 3 + 1] = at[j + 1] + oy * size;
      x[n * 3 + 2] = at[j + 2] + oz * size;
    });
    rig.bars.forEach((bar, n) => {
      const j = bar.i * 3;
      for (const [k, end] of [
        [0, bar.p],
        [3, bar.q],
      ] as [number, Vector3][]) {
        this.aim(bar.i, end);
        ends[n * 6 + k] = at[j] + ox * size;
        ends[n * 6 + k + 1] = at[j + 1] + oy * size;
        ends[n * 6 + k + 2] = at[j + 2] + oz * size;
      }
    });
  }
  // How far a point of part i, now at r from its middle, came this step.
  came(i: number, rx: number, ry: number, rz: number) {
    const { at, at0, q, q0 } = this,
      m = i * 4,
      j = i * 3;
    const qx = -q[m],
      qy = -q[m + 1],
      qz = -q[m + 2],
      qw = q[m + 3];
    const tx = 2 * (qy * rz - qz * ry),
      ty = 2 * (qz * rx - qx * rz),
      tz = 2 * (qx * ry - qy * rx);
    a.set(
      rx + qw * tx + qy * tz - qz * ty,
      ry + qw * ty + qz * tx - qx * tz,
      rz + qw * tz + qx * ty - qy * tx,
    );
    this.aim(i, a, q0);
    ox = at[j] + rx - at0[j] - ox;
    oy = at[j + 1] + ry - at0[j + 1] - oy;
    oz = at[j + 2] + rz - at0[j + 2] - oz;
  }
  // Push part i out of something along a normal at a point, and drag it along
  // with a surface that moves by (sx, sy, sz) this step. Returns the push.
  press(
    i: number,
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    depth: number,
    grip: number,
    sx = 0,
    sy = 0,
    sz = 0,
    all = false,
  ) {
    const j = i * 3,
      { at } = this;
    const rx = x - at[j],
      ry = y - at[j + 1],
      rz = z - at[j + 2];
    this.came(i, rx, ry, rz);
    const dx = ox - sx,
      dy = oy - sy,
      dz = oz - sz;
    const into = dx * nx + dy * ny + dz * nz;
    if (!all) depth = Math.min(depth, Math.max(0, -into) + 1.2 * this.h);
    const l = depth / this.give(i, rx, ry, rz, nx, ny, nz);
    this.shift(i, rx, ry, rz, nx * l, ny * l, nz * l);
    if (grip) {
      const tx = dx - into * nx,
        ty = dy - into * ny,
        tz = dz - into * nz,
        slide = Math.hypot(tx, ty, tz);
      if (slide > 1e-9) {
        const ux = tx / slide,
          uy = ty / slide,
          uz = tz / slide;
        const f = Math.min(
          grip * l,
          slide / this.give(i, rx, ry, rz, ux, uy, uz),
        );
        this.shift(i, rx, ry, rz, -ux * f, -uy * f, -uz * f);
      }
    }
    return l;
  }
  touch(
    n: number,
    nx: number,
    ny: number,
    nz: number,
    depth: number,
    grip: number,
    sx?: number,
    sy?: number,
    sz?: number,
    all?: boolean,
  ) {
    const { x, size } = this,
      j = n * 3,
      { i, r } = this.rig.balls[n];
    const l = this.press(
      i,
      x[j] - nx * (r as number) * size,
      x[j + 1] - ny * (r as number) * size,
      x[j + 2] - nz * (r as number) * size,
      nx,
      ny,
      nz,
      depth,
      grip,
      sx,
      sy,
      sz,
      all,
    );
    this.aim(i, this.rig.balls[n].at);
    x[j] = this.at[i * 3] + ox * size;
    x[j + 1] = this.at[i * 3 + 1] + oy * size;
    x[j + 2] = this.at[i * 3 + 2] + oz * size;
    return l;
  }
  ground() {
    this.down = 0;
    for (let n = 0; n < count; n++) {
      const depth =
        this.floor[n] +
        (this.rig.balls[n].r as number) * this.size -
        this.x[n * 3 + 1];
      if (depth <= 0) continue;
      this.touch(n, 0, 1, 0, depth, 0.8);
      if (heavy[n]) this.down++;
    }
  }
  walls(edges: Side[][]) {
    const { x, rig } = this;
    for (let n = 0; n < count; n++) {
      const j = n * 3,
        ball = rig.balls[n],
        r = ball.r * this.size;
      for (const s of edges[n]) {
        if (!s.high && x[j + 1] - this.floor[n] > (s.top ?? 1)) continue;
        const len = s.dx * s.dx + s.dz * s.dz || 1;
        const px = x[j] - s.x,
          pz = x[j + 2] - s.z;
        const t = clamp((px * s.dx + pz * s.dz) / len, 0, 1);
        let nx = px - s.dx * t,
          nz = pz - s.dz * t;
        const gap = Math.hypot(nx, nz);
        if (gap > 0.6) continue;
        const m = ball.i * 3;
        this.came(
          ball.i,
          x[j] - this.at[m],
          x[j + 1] - this.at[m + 1],
          x[j + 2] - this.at[m + 2],
        );
        const side = px * s.dz - pz * s.dx,
          before = (px - ox) * s.dz - (pz - oz) * s.dx;
        const through = side * before < 0 && t > 0 && t < 1;
        if (!through && gap >= r + s.r) continue;
        if (gap < 1e-6) {
          const size = Math.sqrt(len);
          nx = (s.dz / size) * Math.sign(before || 1);
          nz = (-s.dx / size) * Math.sign(before || 1);
        } else {
          nx /= gap;
          nz /= gap;
        }
        if (through)
          this.touch(n, -nx, 0, -nz, gap + r + s.r, 0.4, 0, 0, 0, true);
        else this.touch(n, nx, 0, nz, r + s.r - gap, 0.4);
      }
    }
  }
  vehicles(list: Moving[], back: number) {
    const { x } = this,
      spots = this.rig.balls;
    for (const v of list) {
      const turned = v.angle - v.spin * back;
      const s = Math.sin(turned),
        k = Math.cos(turned);
      const cx = v.x - v.dx * back,
        cz = v.z - v.dz * back,
        cy = v.y - v.dy * back;
      // A body on the road goes under a car that does not stop for it.
      const under =
        Math.abs(v.speed) > 3 &&
        this.at[1] - cy < 0.42 &&
        this.at[id.chest * 3 + 1] - cy < 0.5;
      for (let i = 0; i < count; i++) {
        const j = i * 3;
        const px = x[j] - cx,
          pz = x[j + 2] - cz;
        const across = px * k - pz * s,
          along = px * s + pz * k,
          up = x[j + 1] - cy;
        const r = spots[i].r * this.size;
        if (
          Math.abs(across) > v.half + r ||
          Math.abs(along) > v.length / 2 + r ||
          up > v.top + r
        )
          continue;
        for (const part of under ? [] : v.shape) {
          let best = v.half + r - Math.abs(across),
            nx = Math.sign(across) || 1,
            ny = 0,
            nz = 0;
          for (const [ez, ey, reach] of part) {
            const depth = reach + r - (along * ez + up * ey);
            if (depth < best) {
              best = depth;
              nx = 0;
              ny = ey;
              nz = ez;
            }
          }
          if (best <= 0) continue;
          // Bonnets and roofs are crowned, so a body slides off one side.
          if (ny > 0.3) {
            nx = Math.sign(across || 1) * 0.1 + (0.3 * across) / v.half;
            const n = Math.hypot(nx, ny, nz);
            nx /= n;
            ny /= n;
            nz /= n;
          }
          const sx = v.dx * v.tick! + v.spin * v.tick! * pz,
            sz = v.dz * v.tick! - v.spin * v.tick! * px;
          const wx = nx * k + nz * s,
            wz = -nx * s + nz * k;
          const shock = this.touch(
            i,
            wx,
            ny,
            wz,
            best,
            0.2,
            sx,
            v.dy * v.tick!,
            sz,
          );
          this.wake();
          if (v.hit) v.hit.push += nz * shock;
          break;
        }
        const pace = Math.abs(v.speed);
        if (up > 0.3 || pace < 0.05) continue;
        const way = Math.sign(v.speed);
        for (const wheel of v.wheels) {
          const ahead = (along - wheel) * way;
          if (
            Math.abs(ahead) > 0.3 + r ||
            Math.abs(Math.abs(across) - 0.76) > 0.12 + r
          )
            continue;
          // A crawling tyre shoves a body along. A fast one climbs over it.
          const share = clamp(1.6 - pace / 3, 0.22, 1);
          if (ahead > 0) {
            this.wake();
            const { i: part } = spots[i],
              m = part * 3;
            this.came(
              part,
              x[j] - this.at[m],
              x[j + 1] - this.at[m + 1],
              x[j + 2] - this.at[m + 2],
            );
            const reach = Math.min(
              0.3 + r - ahead,
              pace * this.h * share - (ox * s + oz * k) * way,
            );
            if (reach > 0) {
              const shock = this.touch(
                i,
                s * way,
                0,
                k * way,
                reach,
                0,
                0,
                0,
                0,
                true,
              );
              if (v.hit) v.hit.push += shock;
            }
          }
          if (v.car && heavy[i]) {
            v.hit!.bump = wheel > 0 ? -1 : 1;
            v.hit!.lean = across > 0 ? 1 : -1;
          }
        }
      }
    }
  }
  people(list: Player[]) {
    const { ends, rig, size } = this;
    for (const p of list) {
      if (p.limp === this) continue;
      if (Math.hypot(this.at[0] - p.x, this.at[2] - p.z) > 1.8) continue;
      stand[0] = stand[3] = p.x;
      stand[2] = stand[5] = p.z;
      stand[1] = p.y + 0.08;
      stand[4] = p.y + 1.6;
      rig.bars.forEach((bar, n) => {
        if (rig.solids[bar.i].mass < 3) return;
        nearest(ends, n * 6, stand, 0);
        const flat = Math.hypot(ox, oz) || 1e-6,
          depth = 0.22 + bar.r * size - flat;
        if (depth <= 0 || Math.abs(oy) > bar.r) return;
        const nx = ox / flat,
          nz = oz / flat;
        this.wake();
        p.x -= nx * depth * 0.92;
        p.z -= nz * depth * 0.92;
        this.strike(n, su, nx, 0, nz, depth * 0.08, 0.2);
      });
    }
  }
  strike(
    n: number,
    share: number,
    nx: number,
    ny: number,
    nz: number,
    depth: number,
    grip: number,
  ) {
    const { ends } = this,
      { i, r } = this.rig.bars[n],
      j = n * 6,
      out = (r as number) * this.size;
    this.press(
      i,
      ends[j] + (ends[j + 3] - ends[j]) * share - nx * out,
      ends[j + 1] + (ends[j + 4] - ends[j + 1]) * share - ny * out,
      ends[j + 2] + (ends[j + 5] - ends[j + 2]) * share - nz * out,
      nx,
      ny,
      nz,
      depth,
      grip,
    );
  }
  // Two bars push each other apart by how easily each of them moves.
  clash(
    n: number,
    other: Ragdoll,
    m: number,
    grip: number,
    exit?: string | false,
  ) {
    const p = this.rig.bars[n],
      q = other.rig.bars[m];
    const reach = p.r * this.size + q.r * other.size,
      e = this.ends,
      f = other.ends,
      s = n * 6,
      t = m * 6,
      far = 2 * (reach + p.half + q.half);
    const mx = e[s] + e[s + 3] - f[t] - f[t + 3],
      my = e[s + 1] + e[s + 4] - f[t + 1] - f[t + 4],
      mz = e[s + 2] + e[s + 5] - f[t + 2] - f[t + 5];
    if (mx * mx + my * my + mz * mz > far * far) return 0;
    const gap = nearest(e, s, f, t) || 1e-6;
    if (gap >= reach) return 0;
    let nx = ox / gap,
      ny = oy / gap,
      nz = oz / gap;
    const u = su,
      v = sv;
    // An arm that a hit drove into the trunk can only come out in front, and
    // legs driven through each other part to their own sides.
    const stuck = exit && reach - gap > 0.04;
    if (stuck) {
      const way = exit === "front" ? -1 : 1;
      this.aim(
        exit === "front" ? p.i : id.pelvis,
        exit === "front" ? ahead : left,
      );
      nx = ox * way;
      ny = oy * way;
      nz = oz * way;
    }
    const spot = (
      body: Ragdoll,
      bar: Bar,
      k: number,
      share: number,
      way: number,
    ): [number, number, number] => {
      const j = k * 6,
        e = body.ends,
        c = bar.i * 3,
        out = bar.r * body.size * way;
      return [
        e[j] + (e[j + 3] - e[j]) * share - nx * out - body.at[c],
        e[j + 1] + (e[j + 4] - e[j + 1]) * share - ny * out - body.at[c + 1],
        e[j + 2] + (e[j + 5] - e[j + 2]) * share - nz * out - body.at[c + 2],
      ];
    };
    const [ax, ay, az] = spot(this, p, n, u, 1),
      [bx, by, bz] = spot(other, q, m, v, -1);
    this.came(p.i, ax, ay, az);
    let dx = ox,
      dy = oy,
      dz = oz;
    other.came(q.i, bx, by, bz);
    dx -= ox;
    dy -= oy;
    dz -= oz;
    const into = dx * nx + dy * ny + dz * nz,
      depth = Math.min(
        reach - gap,
        Math.max(0, -into) + (other === this && !stuck ? 0.4 : 1.2) * this.h,
      );
    const l =
      depth /
      (this.give(p.i, ax, ay, az, nx, ny, nz) +
        other.give(q.i, bx, by, bz, nx, ny, nz));
    this.shift(p.i, ax, ay, az, nx * l, ny * l, nz * l);
    other.shift(q.i, bx, by, bz, -nx * l, -ny * l, -nz * l);
    dx -= into * nx;
    dy -= into * ny;
    dz -= into * nz;
    const slide = Math.hypot(dx, dy, dz);
    if (slide > 1e-9) {
      dx /= slide;
      dy /= slide;
      dz /= slide;
      const f = Math.min(
        grip * l,
        slide /
          (this.give(p.i, ax, ay, az, dx, dy, dz) +
            other.give(q.i, bx, by, bz, dx, dy, dz)),
      );
      this.shift(p.i, ax, ay, az, -dx * f, -dy * f, -dz * f);
      other.shift(q.i, bx, by, bz, dx * f, dy * f, dz * f);
    }
    return depth;
  }
  meet(other: Ragdoll) {
    if (this.away(other) > 2.3) return;
    for (let n = 0; n < bars.length; n++)
      for (let m = 0; m < bars.length; m++) this.clash(n, other, m, 0.5);
  }
  away(other: Ragdoll) {
    const p = this.at,
      q = other.at;
    return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  }
  survey(walls: Walls) {
    const { x, floor } = this;
    const edges = (this.edges ??= balls.map(() => []));
    for (let i = 0; i < count; i++) {
      const j = i * 3;
      const y = groundY(x[j], x[j + 2], floor[i]);
      if (y - floor[i] < 0.45 || x[j + 1] > y) floor[i] = y;
      edges[i].length = 0;
      for (const s of walls.near(x[j], x[j + 2]))
        if (!s.vehicle && floor[i] + 0.1 >= s.lowY && floor[i] <= s.highY)
          edges[i].push(s);
    }
  }
  middle(target: Vector3) {
    return target.fromArray(this.at, 0);
  }
  // Follow the place another player's game reports for this body.
  pull(x: number, z: number, dt: number) {
    this.middle(d);
    const dx = x - d.x,
      dz = z - d.z,
      far = Math.hypot(dx, dz);
    if (far < 0.35) return;
    if (far > 5) return this.end();
    this.wake();
    const k = Math.min(1, 2.5 * dt);
    for (let j = 0; j < total * 3; j += 3) {
      this.at[j] += dx * k;
      this.at[j + 2] += dz * k;
    }
    this.place();
  }
  end() {
    bodies.delete(this);
    if (this.owner.limp === this) this.owner.limp = null;
  }
  // Write the parts onto the skeleton, whose root stands at the owner.
  pose(dt: number) {
    const { rig, owner, size, at, q } = this;
    const { bones, turn } = rig;
    this.shown += dt;
    facing.setFromAxisAngle(up, -owner.angle);
    const read = (name: string) =>
      new Quaternion().fromArray(q, id[name] * 4).premultiply(facing);
    const blend = clamp(this.shown / 0.12, 0, 1);
    const put = (name: string, change: Quaternion) => {
      const bone = bones[name];
      if (!bone) return;
      bone.parent!.getWorldQuaternion(parent).invert();
      bone.quaternion.copy(parent.multiply(change).multiply(turn[name]));
      if (blend < 1) {
        swing.copy(bone.quaternion);
        bone.quaternion.copy(this.from[name]).slerp(swing, blend);
      }
    };
    const pelvis = read("pelvis"),
      torso = read("chest"),
      head = read("head");
    const { hips } = bones;
    hips.parent!.updateWorldMatrix(true, false);
    inverse.copy(hips.parent!.matrixWorld).invert();
    d.set(at[0] - owner.x, at[1] - owner.y, at[2] - owner.z)
      .applyQuaternion(facing)
      .divideScalar(size)
      .add(a.copy(rig.hips).applyQuaternion(pelvis));
    hips.position.copy(d.applyMatrix4(inverse));
    put("hips", pelvis);
    put("spine", new Quaternion().slerpQuaternions(pelvis, torso, 0.35));
    put("spine1", new Quaternion().slerpQuaternions(pelvis, torso, 0.75));
    put("chest", torso);
    put("neck", new Quaternion().slerpQuaternions(torso, head, 0.5));
    put("head", head);
    for (const side of ["L", "R"]) {
      put("shoulder_" + side, torso);
      put("upperarm_" + side, read("arm" + side));
      put("forearm_" + side, read("wrist" + side));
      put("hand_" + side, read("wrist" + side));
      put("thigh_" + side, read("thigh" + side));
      put("calf_" + side, read("shin" + side));
      put("foot_" + side, read("foot" + side));
    }
  }
  // Stand the owner's root where the first frame of the get-up clip puts
  // its hips on this body, then hand over the limp pose to blend from.
  rise() {
    const { rig, owner, size } = this;
    const { bones } = rig;
    const clipHips = bones.hips.getWorldPosition(new Vector3());
    const clipAxis = bones.neck.getWorldPosition(new Vector3()).sub(clipHips);
    this.middle(d);
    const hips = d.clone();
    const n = id.chest * 3;
    // Another player's root already stands where their own game put it.
    if (!owner.remote) {
      const heading = Math.atan2(this.at[n] - hips.x, this.at[n + 2] - hips.z);
      const s0 = Math.atan2(clipAxis.x, clipAxis.z);
      owner.angle = heading - s0;
      const s = Math.sin(owner.angle),
        k = Math.cos(owner.angle);
      owner.x = hips.x - (clipHips.x * k + clipHips.z * s) * size;
      owner.z = hips.z - (clipHips.z * k - clipHips.x * s) * size;
      owner.y = groundY(owner.x, owner.z, owner.y);
    }
    bodies.delete(this);
    const kept = Object.entries(bones).map(([name, bone]) => [
      bone,
      bone.quaternion.clone(),
    ]);
    const root = bones.hips.position.clone();
    this.shown = 1;
    this.pose(0);
    const limp = kept.map(([bone]) => (bone as SceneMesh).quaternion.clone()),
      low = bones.hips.position.clone();
    kept.forEach(([bone, q]) =>
      (bone as SceneMesh).quaternion.copy(q as Quaternion),
    );
    bones.hips.position.copy(root);
    return { bones: kept.map(([bone]) => bone), limp, low, hips: bones.hips };
  }
}

export function handover(
  saved: {
    bones: (SceneMesh | Quaternion)[];
    limp: Quaternion[];
    low: Vector3;
    hips: SceneMesh;
  },
  time: number,
  length = 0.55,
) {
  const w = 1 - clamp(time / length, 0, 1);
  if (w <= 0) return false;
  const k = w * w * (3 - 2 * w);
  saved.bones.forEach((bone, i) =>
    (bone as SceneMesh).quaternion.slerp(saved.limp[i], k),
  );
  saved.hips.position.lerp(saved.low, k);
  return true;
}

// Side profiles as half-planes [z, y, distance] around two convex parts,
// in metres about the middle of a 4.6 m car at road height.
function part(points: number[][]) {
  let cz = 0,
    cy = 0;
  for (const [z, y] of points) {
    cz += z / points.length;
    cy += y / points.length;
  }
  return points.map(([z, y], i): [number, number, number] => {
    const [u, v] = points[(i + 1) % points.length];
    const n = Math.hypot(v - y, u - z) || 1;
    let ez = (v - y) / n,
      ey = -(u - z) / n;
    if ((cz - z) * ez + (cy - y) * ey > 0) [ez, ey] = [-ez, -ey];
    return [ez, ey, z * ez + y * ey];
  });
}
const profiles = new Map<
  string,
  { shape: [number, number, number][][]; top: number }
>();
function vehicleShape(kind: string, length: number, height?: number) {
  const key = kind + length.toFixed(2);
  if (profiles.has(key)) return profiles.get(key);
  const e = length / 2;
  let shape: [number, number, number][][], top: number;
  if (kind === "bus") {
    top = height ?? 3.1;
    shape = [
      part([
        [-e, 0.2],
        [e, 0.2],
        [e, top],
        [-e, top],
      ]),
    ];
  } else if (kind === "SUV") {
    top = 1.68;
    shape = [
      part([
        [-e, 0.25],
        [e, 0.25],
        [e, 0.92],
        [e - 0.25, 1.02],
        [0.95, 1.17],
        [-e, 1.17],
      ]),
      part([
        [1.05, 1.1],
        [0.2, 1.64],
        [-1.5, 1.68],
        [-e + 0.2, 1.5],
        [-e + 0.05, 1.1],
      ]),
    ];
  } else {
    top = 1.42;
    shape = [
      part([
        [-e, 0.24],
        [e, 0.24],
        [e, 0.76],
        [e - 0.2, 0.86],
        [1.05, 1],
        [-1.8, 1.07],
        [-e, 1.04],
      ]),
      part([
        [1.05, 0.96],
        [0.3, 1.39],
        [-0.9, 1.41],
        [-1.85, 1.04],
        [-1.85, 0.9],
      ]),
    ];
  }
  const made = { shape, top };
  profiles.set(key, made);
  return made;
}

// Where each near vehicle was, and in which round of steps that was seen.
const poses = new WeakMap<
  Vehicle,
  { x: number; z: number; angle: number; round: number }
>();
let round = 0;
const moving: Moving[] = [];
// Fills "moving" with the vehicles that can reach a body, and how far each
// one went since the last round.
function watchVehicles(
  awake: Ragdoll[],
  vehicles: Iterable<Vehicle>,
  mine: Car | null,
  dt: number,
) {
  moving.length = 0;
  for (const car of vehicles) {
    const reach = car.length / 2 + 3;
    let close = false;
    for (const { x } of awake)
      close ||=
        Math.abs(car.x - x[0]) < reach && Math.abs(car.z - x[2]) < reach;
    const old = poses.get(car);
    if (!close) {
      if (old) poses.delete(car);
      continue;
    }
    const v = car.velocity ?? car.v ?? 0;
    const fresh =
      old?.round === round - 1 && Math.hypot(car.x - old.x, car.z - old.z) < 3;
    const dx = fresh ? car.x - old.x : Math.sin(car.angle) * v * dt,
      dz = fresh ? car.z - old.z : Math.cos(car.angle) * v * dt;
    const { shape, top } = vehicleShape(
      car.kind === "bus" ? "bus" : car.label!,
      car.length,
      car.height,
    )!;
    moving.push({
      x: car.x,
      y: car.y ?? 0,
      z: car.z,
      angle: car.angle,
      dx,
      dy: 0,
      dz,
      spin: fresh
        ? Math.atan2(
            Math.sin(car.angle - old.angle),
            Math.cos(car.angle - old.angle),
          )
        : 0,
      length: car.length,
      half: car.kind === "bus" ? (car.width ?? 2.55) / 2 : 0.91,
      wheels: [1.35, -1.35],
      speed: v,
      shape,
      top,
      car: car === mine ? car : null,
      moved: Math.hypot(dx, dz) > 1e-4,
    });
    if (old) {
      old.x = car.x;
      old.z = car.z;
      old.angle = car.angle;
      old.round = round;
    } else poses.set(car, { x: car.x, z: car.z, angle: car.angle, round });
  }
}
// "d" holds the middle of the body.
function under(v: Moving) {
  const px = d.x - v.x,
    pz = d.z - v.z,
    s = Math.sin(v.angle),
    k = Math.cos(v.angle);
  return (
    Math.abs(px * k - pz * s) < v.half + 0.35 &&
    Math.abs(px * s + pz * k) < v.length / 2 + 0.35
  );
}
// A body at rest moves again when a vehicle or a person comes to it.
function disturbed(body: Ragdoll, people: Player[]) {
  const near = (x: number, z: number, r: number) =>
    Math.abs(x - body.x[0]) < r && Math.abs(z - body.x[2]) < r;
  return (
    moving.some((v) => v.moved && near(v.x, v.z, v.length / 2 + 1.2)) ||
    people.some((p) => p.limp !== body && near(p.x, p.z, 1.5) && p.speed > 0.05)
  );
}
function solve(
  live: Ragdoll[],
  awake: Ragdoll[],
  walls: Walls,
  people: Player[],
  steps: number,
  h: number,
) {
  for (const v of moving) {
    v.tick = 1 / steps;
    v.hit = v.car ? { push: 0, bump: 0, lean: 0 } : null;
  }
  for (const body of live) {
    body.h = h;
    body.survey(walls);
  }
  for (let n = 1; n <= steps; n++) {
    const back = 1 - n / steps;
    for (const body of live) {
      body.move();
      body.join();
      body.join();
      body.place();
    }
    for (let i = 0; i < live.length; i++)
      for (const other of awake)
        if (other.still || live.indexOf(other) > i) live[i].meet(other);
    for (const body of live) {
      for (const [i, k, exit] of own) body.clash(i, body, k, 0.3, exit);
      body.place();
      body.people(people);
      body.vehicles(moving, back);
      body.walls(body.edges!);
      body.ground();
      body.join();
      body.learn();
      body.stiffen();
      body.steady();
    }
  }
}
// Stops a body that is quiet for long enough.
function rest(body: Ragdoll, dt: number) {
  let quick = 0;
  for (let j = 0; j < total * 3; j++)
    quick = Math.max(quick, Math.abs(body.v[j]), Math.abs(body.w[j]) * 0.2);
  body.place();
  body.quick = quick;
  body.quiet =
    quick < 0.25 + Math.max(0, body.age - 5) * 0.15 ? body.quiet + dt : 0;
  if (body.quiet <= 0.35) return;
  body.still = true;
  body.quick = 0;
  body.v.fill(0);
  body.w.fill(0);
}
function carryOwner(body: Ragdoll) {
  const { owner } = body;
  if (owner.remote) return;
  body.middle(d);
  owner.x = d.x;
  owner.z = d.z;
  owner.y = groundY(d.x, d.z, owner.y);
  owner.air = false;
  owner.vy = owner.pushX = owner.pushZ = 0;
}
// The car of the player loses speed on a body and shakes.
function slow({ car, hit }: Moving, h: number, dt: number) {
  if (!car || !hit) return;
  const loss = clamp(
    Math.abs(hit.push) / h / 1450 + (hit.bump ? 4 * dt : 0),
    0,
    3,
  );
  const v = car.velocity!;
  car.velocity = Math.sign(v) * Math.max(0, Math.abs(v) - loss);
  if (car.nod === undefined) return;
  car.nod += Math.min(0.25, loss * 0.12) + hit.bump * 8 * dt;
  car.sway! += hit.lean * 5 * dt;
}

// Advance every limp body in the active zone. `vehicles` yields anything
// with a pose and a length, and `people` are solid to the bodies.
export function stepBodies(
  dt: number,
  {
    walls,
    vehicles,
    people,
    mine,
  }: {
    walls: Walls;
    vehicles: Iterable<Vehicle>;
    people: Player[];
    mine: Car | null;
  },
) {
  round++;
  if (!bodies.size || !dt) return;
  const awake: Ragdoll[] = [];
  for (const body of bodies) {
    if (body.owner.limp !== body) bodies.delete(body);
    else awake.push(body);
  }
  if (!awake.length) return;
  watchVehicles(awake, vehicles, mine, dt);
  for (const body of awake) {
    body.age += dt;
    body.middle(d);
    body.pinned = body.age < 40 && moving.some(under);
    if (body.still && disturbed(body, people)) body.wake();
  }
  for (const body of awake)
    if (
      body.still &&
      awake.some((other) => other.quick > 0.4 && other.away(body) < 2.3)
    )
      body.wake();
  const live = awake.filter((body) => !body.still);
  if (!live.length) return;
  const steps = clamp(Math.ceil(dt / step - 0.1), 2, 12),
    h = dt / steps;
  solve(live, awake, walls, people, steps, h);
  for (const body of live) {
    rest(body, dt);
    carryOwner(body);
  }
  for (const v of moving) slow(v, h, dt);
}
