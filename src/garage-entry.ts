import type { EntryPose } from "./car-entry.ts";
import type { Car, Driving, SceneMesh } from "./types.ts";
import * as T from "three";
import { entryLength, entryPose, entrySpots } from "./car-entry.ts";
import { maxSteer, seatLayout } from "./car-layout.ts";
import { Player, groundY, type Walls } from "./motion.ts";

interface Stand {
  x: number;
  z: number;
  angle: number;
}

// What the driver of a car does. Null is sitting at the wheel. The player of
// this game walks to the door from `start`, which moves into the cabin frame
// at the first sync, and ends on foot at `end`. A remote driver starts at the
// door and waits beside it until their own game has parked the car.
export type Entry = { t: number; length?: number } & (
  | {
      mode: "in";
      remote: false;
      start: Stand | null;
      from?: { x: number; z: number; yaw: number };
      body?: number[] | null;
      path?: { x: number; z: number }[];
    }
  | { mode: "in"; remote: true }
  | { mode: "out"; remote: false; end: Stand & { y: number } }
  | { mode: "out"; remote: true }
);

// What a remote driver's game says about the entry.
const gettingIn = 4,
  gettingOut = 8;

const frame = new T.Matrix4(),
  inverse = new T.Matrix4(),
  point = new T.Vector3(),
  pose = {} as EntryPose;

// `turn` is the only place that sets an entry, so it is always one of these.
export const entryOf = (car: Car) => car.entry as Entry | null;

// Only a car with a hinged door has a way in and out to play. In any other
// car the driver sits or is gone.
function turn(car: Car, next: Entry | null) {
  car.entry = car.mesh.door ? next : null;
  return !!car.entry;
}
export const getIn = (car: Car, start: Stand) =>
  turn(car, { mode: "in", remote: false, t: 0, start });
export const getOut = (car: Car, end: Stand & { y: number }) =>
  turn(car, { mode: "out", remote: false, t: 0, end });

// A remote driver who got out and drove off again may never be seen on foot,
// so a car leaves "out" as soon as their game stops saying so. The way in
// plays one time, because the walk in their own game takes longer.
export function reported(car: Car, fresh: boolean, flags: number) {
  const out = entryOf(car)?.mode === "out";
  if (flags & gettingOut) {
    if (!out) turn(car, { mode: "out", remote: true, t: 0 });
  } else if (fresh || out)
    turn(car, flags & gettingIn ? { mode: "in", remote: true, t: 0 } : null);
}

export function seatDriver(car: Car, driver: Player) {
  car.driver = driver;
  car.entry = null;
  car.seat = new T.Matrix4().makeTranslation(
    ...(seatLayout(car.mesh.layout).cushion as [number, number, number]),
  );
  Object.assign(driver, {
    seated: "driver" as Driving,
    seatBlend: 1,
    seatFrame: new T.Matrix4(),
    carLayout: car.mesh.layout,
    car,
    steer: 0,
    action: null,
    board: null,
    waving: 0,
    ride: 0,
    lean: 0,
    turn: 0,
  });
}
// Every way out of a car ends here: the door, travel, theft, a lost
// connection and a car that its owner parks.
export function freeDriver(car: Car, driver: Player) {
  car.driver = null;
  car.entry = null;
  Object.assign(driver, {
    car: null,
    seated: null,
    seatFrame: null,
    seatBlend: 0,
    gaitSpeed: undefined,
    reach: null,
    steps: null,
    steer: 0,
  });
}

// Runs the entry on. Returns where the player stands once they are out.
export function advance(car: Car, dt: number) {
  const entry = entryOf(car),
    p = car.driver!;
  if (!entry) return null;
  entry.t += dt;
  if (p.gaitSpeed! > 0.05)
    p.stride =
      (p.stride + (dt * p.gaitSpeed!) / Player.strideLength(p.gaitSpeed!)) % 1;
  if (entry.length === undefined || entry.t < entry.length) return null;
  if (entry.mode === "in") turn(car, null);
  else if (!entry.remote) return entry.end;
  else entry.t = entry.length;
  return null;
}

// Holds the driver at the wheel, or in the pose of their entry.
export function poseDriver(car: Car) {
  const { mesh } = car,
    entry = entryOf(car),
    p = car.driver!;
  mesh.cabin.updateWorldMatrix(true, false);
  if (entry) choreograph(car, entry, p);
  else {
    mesh.door?.set(0);
    p.seatFrame!.multiplyMatrices(mesh.cabin.matrixWorld, car.seat);
    p.seatBlend = 1;
    p.gaitSpeed = undefined;
    p.reach = p.steps = null;
  }
  p.steer = car.steer / maxSteer;
}

// Where the player stands after the door. It must open and the path past its
// swing must be clear.
export function exitSpot(car: Car, walls: Walls) {
  const { mesh } = car;
  if (!mesh.door) return null;
  const spots = entrySpots(mesh.door, seatLayout(mesh.layout).cushion);
  mesh.cabin.updateWorldMatrix(true, false);
  const world = (spot: { x: number; z: number }) =>
    new T.Vector3(spot.x, 0, spot.z).applyMatrix4(mesh.cabin.matrixWorld);
  const out = world(spots.out),
    gap = world(spots.gap);
  out.y = groundY(out.x, out.z, car.y);
  if (
    Math.abs(out.y - car.y) > 0.4 ||
    walls.blocked(out, 0.34) ||
    walls.blocked({ x: gap.x, y: car.y, z: gap.z }, 0.22)
  )
    return null;
  return { x: out.x, z: out.z, y: out.y, angle: car.angle + spots.out.yaw };
}

// The driver's root is held in the car's frame, the door swings and one hand
// can follow a door point.
function choreograph(car: Car, entry: Entry, p: Player) {
  const { mesh } = car;
  const cushion = seatLayout(mesh.layout).cushion;
  if (entry.mode === "in" && !entry.remote && entry.start) {
    const { start } = entry;
    inverse.copy(mesh.cabin.matrixWorld).invert();
    point.set(start.x, car.y, start.z).applyMatrix4(inverse);
    entry.from = { x: point.x, z: point.z, yaw: start.angle - car.angle };
    entry.body = bodyBox(mesh);
    entry.start = null;
  }
  entryPose(entry, mesh.door!, cushion, pose);
  entry.length ??= entryLength(entry, entrySpots(mesh.door!, cushion));
  frame.makeRotationY(pose.yaw).setPosition(pose.x, pose.y, pose.z);
  p.seatFrame!.multiplyMatrices(mesh.cabin.matrixWorld, frame);
  p.seatBlend = pose.seat;
  p.gaitSpeed = pose.speed;
  if (pose.reach) {
    const { point: at, side, w } = pose.reach;
    const dx = at.x - pose.x,
      dz = at.z - pose.z,
      c = Math.cos(pose.yaw),
      s = Math.sin(pose.yaw);
    p.reach = {
      side,
      w,
      point: new T.Vector3(dx * c - dz * s, at.y - pose.y, dx * s + dz * c),
    };
  } else p.reach = null;
  p.steps = pose.steps && footing(pose, cushion);
}

// Move the feet and the seat into the driver's own frame.
function footing({ x, y, z, yaw, steps }: EntryPose, [cx, cy, cz]: number[]) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  const local = (u: number, v: number, w: number) =>
    new T.Vector3((u - x) * c - (w - z) * s, v - y, (u - x) * s + (w - z) * c);
  const foot = (f: { x: number; z: number; t: number }) => ({
    t: f.t,
    stand: local(f.x, 0, f.z),
  });
  return {
    lock: steps!.lock,
    turn: -yaw,
    seat: local(cx, cy, cz),
    near: foot(steps!.near),
    last: foot(steps!.last),
  };
}

// The body footprint in the cabin frame, for walking around the car.
function bodyBox(mesh: Car["mesh"]): null | [number, number, number, number] {
  const box = new T.Box3(),
    part = new T.Box3(),
    local = new T.Matrix4();
  mesh.root.updateWorldMatrix(true, true);
  inverse.copy(mesh.cabin.matrixWorld).invert();
  mesh.root.traverse((o: SceneMesh) => {
    if (!o.isMesh || !o.geometry) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    part
      .copy(o.geometry.boundingBox!)
      .applyMatrix4(local.multiplyMatrices(inverse, o.matrixWorld));
    box.union(part);
  });
  return box.isEmpty() ? null : [box.min.x, box.min.z, box.max.x, box.max.z];
}
