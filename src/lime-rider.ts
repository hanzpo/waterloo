import type { Board } from "./types.ts";
import { clamp } from "./scalar.ts";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { PerspectiveCamera, Group, Scene } from "three";
import type { Player } from "./motion.ts";
import type { Wheels } from "./wheel-contact.ts";

import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { limeAxles, limeSteer } from "./lime-layout.ts";
import { createLime, parkedRange } from "./lime-model.ts";
import { createBike } from "./bike-model.ts";
import { bikeLayout, bikeOffset } from "./bike-layout.ts";
import { stepFeet, straddle } from "./bike-feet.ts";
import type { Straddle } from "./bike-feet.ts";
import { rollWheels } from "./wheel-contact.ts";
import { localFrame } from "./cabin.ts";
import { damp, delta } from "./motion.ts";
import { groundY } from "./ground-height.ts";
import { lerp, smoothstep } from "./ease.ts";

type Rider = Pick<
  Player,
  "state" | "turn" | "ride" | "speed" | "x" | "z" | "angle"
> &
  Partial<
    Pick<
      Player,
      "ion" | "bus" | "aboard" | "y" | "lean" | "board" | "remote" | "footing"
    >
  >;

// Pose the hands and the front assembly from the same sample. Remote riders
// have positions and headings but no local velocity or controller inputs.
// How the wheels and the bars of a ridden scooter or bike stand now.
export interface Roll {
  steer: number;
  brake: number;
  travel: number;
  crank: number;
  // Speed ahead, below zero in reverse, and the rate of turn.
  pace: number;
  yaw: number;
  effort: number;
  angle: number;
  x: number;
  z: number;
  rolling: boolean;
  ride: number;
  wheels: Wheels | null;
  // Where the rider stands, and the bike in the rider's frame while they are
  // still beside it.
  at: Vector3;
  turn: Quaternion;
  seat: Matrix4 | null;
  size: number;
  straddle: Straddle | null;
}
const start = (): Roll => ({
  steer: 0,
  brake: 0,
  travel: 0,
  crank: 0,
  pace: 0,
  yaw: 0,
  effort: 0,
  angle: 0,
  x: 0,
  z: 0,
  rolling: false,
  ride: 0,
  wheels: null,
  at: new Vector3(),
  turn: new Quaternion(),
  seat: null,
  size: 1,
  straddle: null,
});

const level = Math.PI;
const bikeSteer = 0.62;

// The pedals follow the wheels only while the rider pedals. In a hard lean
// the inside pedal stays up, and at rest the free foot has its pedal ahead.
function turnCranks(s: Roll, p: Rider, advance: number, dt: number) {
  const lean = p.lean ?? 0,
    moving = s.pace > 1;
  let goal: number | null = null;
  if (moving && Math.abs(lean) > 0.28)
    goal = lean > 0 ? -Math.PI / 2 : Math.PI / 2;
  else if (p.state === "ride" && s.pace > -0.05) {
    s.crank += advance * 1.2;
    return;
  } else if (moving) goal = Math.round(s.crank / level) * level;
  else if (s.straddle) goal = s.straddle.side > 0 ? 0 : level;
  if (goal === null) return;
  const gap = delta(s.crank, goal);
  s.crank += gap * (1 - Math.exp(-(moving ? 9 : 5) * dt));
}

export function limeMotion(last: Roll | null, p: Rider, dt: number): Roll {
  const s = last ?? start();
  const rolling = p.state !== "mount" && p.state !== "dismount";
  const bike = p.board?.kind === "bike";
  const { front, rear } = bike ? bikeLayout.axles : limeAxles,
    wheelbase = front - rear;
  // Aboard a bus or a train only the roll along its floor turns the wheels.
  const inner = localFrame(p);
  const { x, z } = inner ?? p;
  const heading = inner?.heading ?? p.angle;
  let advance = 0;
  if (dt > 0) {
    let turn = p.turn || 0,
      yaw = 0;
    if (last && s.rolling && rolling) {
      const angle = delta(s.angle, heading);
      const mid = s.angle + angle * 0.5;
      const along = (x - s.x) * Math.sin(mid) + (z - s.z) * Math.cos(mid);
      // A remote rig can be reused after a teleport. Do not spin the wheels
      // through the whole map or count lateral tyre slip as forward travel.
      if (Math.hypot(x - s.x, z - s.z) <= 0.15 + dt * 12) {
        advance = along;
        s.travel += advance;
        yaw = angle / dt;
        if (!bike && p.state === "ride") s.crank += advance * 1.2;
        turn ||= yaw;
      }
    }
    s.pace = damp(s.pace, advance / dt, 18, dt);
    s.yaw = damp(s.yaw, yaw, 18, dt);
    const curve = Math.atan2(wheelbase * turn, Math.max(p.speed, 1.2));
    const back = bike && s.pace < -0.05 ? -1 : 1;
    const steer = !rolling
      ? 0
      : bike
        ? clamp(back * curve, -bikeSteer, bikeSteer)
        : limeSteer(curve);
    s.steer = damp(s.steer, steer, bike ? 10 : 18, dt);
    s.brake = damp(s.brake, p.state === "brake" ? 1 : 0, 13, dt);
    s.effort = damp(s.effort, p.state === "ride" ? 1 : 0, 6, dt);
  }
  s.angle = heading;
  s.x = x;
  s.z = z;
  s.rolling = rolling;
  // Swing the centre stand back before the rider's full weight arrives. A
  // bike keeps its stand down until the rider is astride.
  s.ride = bike
    ? smoothstep((p.ride - 0.7) / 0.22)
    : clamp((p.ride - 0.09) / 0.53, 0, 1);
  if (bike) pickSide(s, p);
  else s.straddle = null;
  place(s, p, dt);
  if (bike && dt > 0) turnCranks(s, p, advance, dt);
  return s;
}

// The side that the rider gets on or off, and puts a foot down on. Other
// players see it in where the rider stands and how the bike leans.
function pickSide(s: Roll, p: Rider) {
  const stopped = p.state !== "ride" && p.speed < 0.6;
  const feet = (s.straddle ??= straddle(stopped, 1));
  const lean = p.lean ?? 0;
  if (!p.remote) feet.side = p.footing ?? 1;
  else if (p.state === "mount") {
    const { x, z, angle } = p.board!;
    const across = (p.x - x) * Math.cos(angle) - (p.z - z) * Math.sin(angle);
    if (p.ride < 0.3 && Math.abs(across) > 0.1) feet.side = Math.sign(across);
  } else if (Math.abs(lean) > 0.02 && (!feet.slow || p.ride > 0.95))
    feet.side = lean < 0 ? 1 : -1;
}

const spot = new Vector3(),
  euler = new Euler(),
  tilt = new Quaternion(),
  one = new Vector3(1, 1, 1),
  matrix = new Matrix4(),
  world = new Matrix4();

// Stand the wheels on the ground and the rider on or beside the frame.
function place(s: Roll, p: Rider, dt: number) {
  const { board } = p,
    bike = board?.kind === "bike",
    mounting = p.state === "mount" && !!board,
    inner = localFrame(p),
    y = p.y ?? groundY(p.x, p.z);
  let { x, z, angle } = p;
  if (mounting) {
    ({ x, z, angle } = board);
    if (bike) {
      const aside = s.straddle!.side * bikeOffset(p.ride),
        k = smoothstep((p.ride - 0.6) / 0.4);
      x = lerp(x, p.x - aside * Math.cos(angle), k);
      z = lerp(z, p.z + aside * Math.sin(angle), k);
    }
  }
  let height = y,
    pitch = 0;
  if (inner) s.wheels = null;
  else {
    const axles = bike ? bikeLayout.axles : limeAxles;
    const on = rollWheels(s.wheels, x, z, angle, y, axles, dt);
    s.wheels = on.wheels;
    height = on.y;
    pitch = on.pitch;
  }
  s.size = 1;
  if (
    mounting &&
    bike &&
    board.x === board.home?.x &&
    board.z === board.home.z
  ) {
    const left = 1 - p.ride;
    height += left * clamp((board.y ?? height) - height, -0.08, 0.08);
    s.size = lerp(1, board.size ?? 1, left);
  }
  const lean = p.lean ?? 0;
  s.at.set(x, height, z);
  s.turn.setFromEuler(euler.set(pitch, angle, lean, "YXZ"));
  s.seat = null;
  world.compose(s.at, s.turn, one);
  if (bike) standOver(s, p, world, { x, z, angle, y, dt });
  if (!mounting) return;
  // On a grade the rider and handlebars need a common frame before the
  // first shoe lands. Keep the wheels fixed during that weight shift.
  const amount = Math.min(1, p.ride * 2);
  tilt.setFromEuler(euler.set(0, p.angle, 0, "YXZ")).slerp(s.turn, amount);
  spot.set(p.x, lerp(y, height, amount), p.z);
  s.at.copy(spot);
  s.turn.copy(tilt);
  s.seat = new Matrix4().compose(s.at, s.turn, one).invert().multiply(world);
}

function standOver(
  s: Roll,
  p: Rider,
  bike: Matrix4,
  on: { x: number; z: number; angle: number; y: number; dt: number },
) {
  const inner = localFrame(p);
  let { x, z, angle: heading, y } = on;
  if (inner) {
    const parked = p.state === "mount" ? p.board!.aboard : null;
    ({ x, z, heading } = parked ?? inner);
    y = 0;
    spot.set(x, 0, z);
    tilt.setFromEuler(euler.set(0, heading, p.lean ?? 0, "YXZ"));
    bike = matrix.compose(spot, tilt, one);
  }
  stepFeet(s.straddle!, {
    x,
    z,
    heading,
    y,
    bike,
    flat: !!inner,
    pace: s.pace,
    yaw: s.yaw,
    axle: -bikeLayout.axles.rear,
    state: p.state,
    dt: on.dt,
  });
}

type Parked = ReturnType<typeof createLime> & { spot?: string | null };

interface Near {
  near(eye: { x: number; z: number }): Iterable<Board>;
}

// The local player owns the parked set. Peer slots request just one moving
// rig, lazily, when the first scooter actually enters that slot.
export function limeRigs(
  scene: Scene,
  root: Group,
  { lime, phone }: { lime?: GLTF | undefined; phone?: boolean | undefined },
  parked: Board[] | Near,
  camera?: PerspectiveCamera | { position: Vector3 },
) {
  if (!lime) return (_p: Player, _drive: Roll | null) => {};
  const stand = (model: Parked, { x, y, z, angle }: Board) => {
    const ground = y ?? groundY(x, z);
    const on = rollWheels(null, x, z, angle, ground, limeAxles, 0);
    model.root.position.set(x, on.y, z);
    model.root.rotation.set(on.pitch, angle, 0, "YXZ");
  };
  let ridden: ReturnType<typeof createLime>,
    cycle: {
      root: Group;
      update: (value0?: {
        travel?: number;
        crank?: number;
        steer?: number;
        ride?: number;
      }) => void;
    } | null,
    cyclePaint: number | undefined;
  const active = new Map<Board, Parked>();
  const spare: Parked[] = [];
  const range2 = parkedRange(phone!) ** 2;
  return (p: Player, drive: Roll | null) => {
    const eye = camera?.position ?? p;
    // The same few parked rigs can serve the whole map. Release before
    // assigning so fast travel can reuse every rig from the previous area.
    for (const [s, model] of active) {
      if (
        s !== p.board &&
        !s.held &&
        (s.aboard || model.spot === s.x + "," + s.z) &&
        !s.away &&
        (s.x - eye.x) ** 2 + (s.z - eye.z) ** 2 < range2
      )
        continue;
      model.root.visible = false;
      model.detail(Infinity, phone);
      model.root.removeFromParent();
      active.delete(s);
      spare.push(model);
    }
    for (const s of (parked as Near).near?.(eye) ?? (parked as Board[])) {
      const { x, z, angle } = s;
      const d2 = (x - eye.x) ** 2 + (z - eye.z) ** 2;
      if (s === p.board || d2 >= range2) continue;
      let model = active.get(s);
      if (!model) {
        model = spare.pop() ?? createLime(lime, { parked: true });
        active.set(s, model);
        scene.add(model.root);
        model.root.visible = true;
        model.spot = s.aboard ? null : x + "," + z;
        if (!s.aboard) stand(model, s);
      }
      if (s.aboard) {
        model.root.position.set(x, s.y!, z);
        model.root.rotation.set(0, angle, 0);
      }
      const d = camera
        ? camera.position.distanceTo(model.root.position)
        : Math.sqrt(d2);
      model.detail(d, phone);
    }
    const pedal = p.board?.kind === "bike";
    if (cycle && (!drive || !pedal || cyclePaint !== p.board!.paint)) {
      cycle.root.removeFromParent();
      cycle = null;
    }
    if (ridden && (!drive || pedal)) ridden.root.visible = false;
    if (!drive) return;
    if (pedal && !cycle) {
      cycle = createBike(p.board!.paint);
      if (!cycle) return;
      cyclePaint = p.board!.paint;
      root.add(cycle.root);
    }
    if (!pedal && !ridden) {
      ridden = createLime(lime);
      root.add(ridden.root);
    }
    const model = pedal ? cycle : ridden;
    const bike = model!.root;
    bike.visible = true;
    model!.update(drive);
    root.position.copy(drive.at);
    root.quaternion.copy(drive.turn);
    // Until the rider reaches it, the board stays on its own patch of
    // pavement. Only the avatar turns and advances during the approach.
    if (drive.seat)
      drive.seat.decompose(bike.position, bike.quaternion, bike.scale);
    else {
      bike.position.set(0, 0, 0);
      bike.quaternion.identity();
      bike.scale.setScalar(1);
    }
    bike.scale.multiplyScalar(drive.size);
  };
}
