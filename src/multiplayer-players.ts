import type { Look } from "./appearance.ts";
import type { Scene, Sprite } from "three";
import type { actorLibrary } from "./actor-library.ts";
import type { boardFleet } from "./board-fleet.ts";
import type { garage } from "./garage.ts";
import type { Pull, Walls } from "./motion.ts";
import type { PlayerState } from "./protocol.ts";
import type { remoteParking } from "./multiplayer-parking.ts";
import type { Aboard, Sitting } from "./types.ts";
import { dyes } from "./appearance.ts";
import { inReach, startGesture, tickGesture } from "./gestures.ts";
import { fenceBayAt, pullBars } from "./lot-fence.ts";
import { Player, delta } from "./motion.ts";
import { nameTag } from "./name-tag.ts";
import { human } from "./people.ts";
import { bikeCode } from "./ride-code.ts";
import { clamp } from "./scalar.ts";
import {
  boardOf,
  campus,
  carOf,
  cleanName,
  rideOf,
  states,
} from "./session.ts";

type PoseFn = ReturnType<typeof human>;

const body = () => ({ ...new Player() });

// Another player as the server last described them: the data of a player,
// without the methods.
export interface Peer extends Omit<ReturnType<typeof body>, "board"> {
  name: string;
  samples: { at: number; data: PlayerState }[];
  zone: string | null;
  last: number;
  board: boolean;
  pose?: PoseFn;
  started: number;
  vehicle?: number;
  shift: number[] | null;
}

interface Rig {
  pose: PoseFn;
  other: Player;
  actor: ReturnType<ReturnType<typeof actorLibrary>["make"]>;
  tag?: Sprite;
  label?: string;
  pull?: Pull | null;
}

// A peer between two samples.
const unset: PlayerState = ["", 0, 0, 0, 0, 0, 0, 0, 0];
const moment = {
  a: unset,
  b: unset,
  packet: unset,
  t: 0,
  carried: false,
  moved: 0,
};
type Moment = typeof moment;

const viewRange = 78;
const passenger: Sitting = { kind: "passenger" };
// What slot 11 says when a player on foot adds it. See `snapshot`.
const cutting = 3,
  pulling = 4;
const handsOf = (s: PlayerState) =>
  s.length === 12 && boardOf(s) < 0 ? s[11] : -1;
const ridingOf = (s: PlayerState) => s[4] >= 3 && s[4] <= 7;

export function newPeer(name: string): Peer {
  return {
    ...body(),
    name,
    samples: [],
    zone: null,
    last: -Infinity,
    board: false,
    started: -Infinity,
    shift: null,
  };
}

export function hearState(peer: Peer, data: PlayerState, name?: string) {
  const now = performance.now();
  peer.name = cleanName(name) || peer.name;
  const sent = peer.samples.at(-1)?.data ?? data;
  if (
    peer.zone !== data[0] ||
    Math.hypot(sent[1] - data[1], sent[2] - data[2]) > 12 ||
    now - peer.last > 600
  ) {
    peer.samples.length = 0;
    peer.zone = data[0];
    peer.x = data[1];
    peer.z = data[2];
  }
  peer.last = now;
  peer.board = ridingOf(data);
  peer.samples.push({ at: now, data });
  if (peer.samples.length > 6) peer.samples.shift();
}

type Blended = 1 | 2 | 3 | 5 | 6 | 7 | 12 | 13 | 14 | 15 | 16;

function blend({ a, b, t }: Moment, i: Blended) {
  const from = a[i];
  return from + (b[i] - from) * t;
}

const turned = ({ a, b, t }: Moment, i: Blended) =>
  a[i] + delta(a[i], b[i]) * t;

// A passenger is drawn in the local copy of the vehicle, which can be a
// moment away from the one on their own screen.
function seatIn(m: Moment) {
  const ride = rideOf(m.packet);
  if (ride && m.a.length === m.b.length && m.a[11] === m.b[11]) {
    ride.x = blend(m, 12);
    ride.y = blend(m, 13);
    ride.z = blend(m, 14);
    ride.heading = turned(m, 15);
    ride.seat = blend(m, 16);
  }
  return ride;
}

// Moves a peer to where they were a moment ago, between two samples.
function follow(
  p: Peer,
  dt: number,
  now: number,
  carry: (peer: Peer, ride: Aboard) => unknown,
) {
  const at = now - 110,
    { samples } = p,
    m = moment;
  while (samples.length > 1 && samples[1].at <= at) samples.shift();
  const from = samples[0],
    to = samples[1] ?? from;
  m.a = from.data;
  m.b = to.data;
  m.t = clamp((at - from.at) / Math.max(1, to.at - from.at), 0, 1);
  m.packet = m.t > 0.5 ? m.b : m.a;
  const { x, y, z, aboard: seat } = p;
  // A rider who steps off a board stands beside it from one sample to the
  // next, and the pose has already moved the body there.
  const steppedOff = boardOf(m.a) >= 0 && boardOf(m.b) < 0;
  p.x = steppedOff ? m.packet[1] : blend(m, 1);
  p.z = steppedOff ? m.packet[2] : blend(m, 2);
  p.y = (m.a[9] ?? 0) * (1 - m.t) + (m.b[9] ?? 0) * m.t;
  p.angle = turned(m, 3);
  const ride = seatIn(m);
  m.carried = !!ride && !!carry(p, ride);
  const vehicle = m.carried ? ride!.code : -1;
  p.aboard = ride;
  m.moved = 0;
  if (p.vehicle !== vehicle) {
    const shift = [x - p.x, y - p.y, z - p.z];
    p.shift =
      p.vehicle !== undefined && Math.hypot(...shift) < 3 ? shift : null;
    p.vehicle = vehicle;
  } else if (m.carried && seat)
    m.moved = Math.hypot(ride!.x - seat.x, ride!.z - seat.z);
  else if (!m.carried) m.moved = Math.hypot(p.x - x, p.z - z);
  if (p.shift) {
    const fade = Math.exp(-9 * dt);
    p.shift = p.shift.map((v) => v * fade);
    p.x += p.shift[0];
    p.y += p.shift[1];
    p.z += p.shift[2];
    if (Math.hypot(...p.shift) < 0.005) p.shift = null;
  }
  p.speed = now - p.last > 450 ? 0 : blend(m, 5);
  return m;
}

export function remotePlayers({
  scene,
  cast,
  player,
  walls,
  fleet,
  boards,
  parking,
  carry,
  hitBack,
}: {
  scene: Scene;
  cast: ReturnType<typeof actorLibrary>;
  player: Player;
  walls: Walls;
  fleet: ReturnType<typeof garage>;
  boards: ReturnType<typeof boardFleet>;
  parking: ReturnType<typeof remoteParking>;
  carry: (peer: Peer, ride: Aboard) => unknown;
  hitBack: (from: Peer) => void;
}) {
  const pool = new Map<number, Rig>();

  // Remote rigs are allocated on first sight and reused by room slot.
  function rigOf(id: number, look: Look, near: boolean) {
    const known = pool.get(id);
    if (known) return known;
    const other = new Player();
    other.remote = true;
    const actor = cast.make(look, near);
    const rig: Rig = { pose: human(scene, actor, other, []), other, actor };
    pool.set(id, rig);
    return rig;
  }

  function label(rig: Rig, name: string) {
    if (rig.label === name) return;
    rig.tag?.removeFromParent();
    rig.tag?.material.map!.dispose();
    rig.tag?.material.dispose();
    rig.tag = nameTag(name);
    rig.label = name;
    rig.pose.root.add(rig.tag);
  }

  // The other player hits on their own screen. This one only takes the blow.
  function takeBlow(p: Peer, dt: number, now: number) {
    const swing = p.action === "punch";
    if (
      tickGesture(p, dt) &&
      swing &&
      p.zone === campus &&
      now - p.started < 950 &&
      inReach(p, player, walls, 1.3) &&
      startGesture(player, "react", -p.actionSide!)
    )
      hitBack(p);
  }

  function hide(id: number, p: Peer, { packet }: Moment, range: number) {
    const rig = pool.get(id);
    if (!rig) return;
    const { pose, other } = rig;
    pose.root.visible = false;
    other.limp?.end();
    if (other.car) {
      other.x = p.x;
      other.y = p.y;
      other.z = p.z;
      other.angle = p.angle;
      if (carOf(packet) >= 0 && p.zone === campus)
        fleet.remote(other, packet[11], packet[12], packet[13], range);
      else parking.release(other);
    }
    if (other.board && other.board.code !== boardOf(packet))
      parking.dismount(other);
  }

  function move(other: Player, p: Peer, m: Moment, dt: number) {
    const { packet } = m,
      riding = ridingOf(packet),
      { x, y, z, angle, speed } = p;
    other.x = x;
    other.y = y;
    other.z = z;
    other.angle = angle;
    other.change(states[packet[4]]);
    p.state = other.state;
    other.time += dt;
    other.limp?.pull(x, z, dt);
    other.speed = speed;
    other.ride = riding ? blend(m, 6) : 0;
    other.jet = !riding && packet[6] >= 0.25;
    other.thrust = other.jet && packet[6] > 0.75;
    other.crouch =
      riding || other.thrust
        ? 0
        : clamp((packet[6] - (other.jet ? 0.5 : 0)) / 0.2, 0, 1);
    other.lean = blend(m, 7);
    other.aboard = m.carried ? p.aboard : null;
    other.action = p.action;
    other.actionSide = p.actionSide;
    other.actionTime = p.actionTime;
    other.waving = packet[8] ? 0.5 : 0;
  }

  function hold(rig: Rig, { packet }: Moment, dt: number) {
    const { other } = rig,
      hands = handsOf(packet);
    other.item = hands >= 0 && hands < pulling ? "chainsaw" : null;
    other.cutting = hands === cutting;
    if (hands !== pulling) {
      rig.pull = other.bars = null;
      return;
    }
    if (!rig.pull) {
      const bay = fenceBayAt(
        other.x,
        other.z,
        1.1,
        (b) => b.kind === "steel" && !b.bent,
      );
      rig.pull = bay ? { bay, pull: 0 } : null;
    }
    if (rig.pull) pullBars(other, rig.pull, dt);
  }

  function ride(other: Player, m: Moment, range: number) {
    const { packet } = m,
      code = boardOf(packet);
    if (other.board && other.board.code !== code) parking.dismount(other);
    if (code >= 0) {
      const own = boards.get(code);
      other.board ??= {
        x: other.x,
        z: other.z,
        angle: other.angle,
        code,
        kind: code >= bikeCode ? "bike" : undefined,
        paint: own?.paint ?? 0x294150,
      };
      // Until the rider is on it, it stays where it stood.
      const at = other.state === "mount" && own ? own : other;
      other.board.x = at.x;
      other.board.z = at.z;
      other.board.angle = at.angle;
    }
    if (carOf(packet) >= 0)
      fleet.remote(other, packet[11], packet[12], packet[13], range);
    else if (other.car) parking.release(other);
    const { aboard } = other;
    if (aboard) {
      other.seatBlend = aboard.seat ?? 0;
      other.seated = other.seatBlend > 0 ? passenger : null;
    } else if (other.seated === passenger) {
      other.seated = null;
      other.seatBlend = 0;
    }
  }

  function show(id: number, p: Peer, m: Moment, range: number, dt: number) {
    const look = m.a[10] ?? id % dyes,
      rig = rigOf(id, look, range < 14),
      { pose, other, actor } = rig;
    label(rig, p.name);
    actor.detail(range, look);
    actor.warm(look);
    p.pose = pose;
    pose.root.visible = true;
    move(other, p, m, dt);
    hold(rig, m, dt);
    ride(other, m, range);
    if (!other.board)
      other.stride += m.moved / Player.strideLength(other.speed);
    pose(dt);
    const width = clamp(range * 0.108, 0.814, 3.2);
    rig.tag!.scale.set(width, width * 0.25, 1);
  }

  return {
    tick(id: number, p: Peer, dt: number, now: number) {
      const m = follow(p, dt, now, carry);
      // Let automatic doors anticipate an approaching friend even when
      // their character is outside the current visibility radius.
      p.car = fleet.cars[carOf(m.packet)] ?? null;
      p.seated = p.car ? "driver" : null;
      p.vx = Math.sin(p.angle) * p.speed;
      p.vz = Math.cos(p.angle) * p.speed;
      takeBlow(p, dt, now);
      const range = Math.hypot(player.x - p.x, player.z - p.z, player.y - p.y);
      if (p.zone !== campus || range > viewRange || (p.aboard && !m.carried))
        hide(id, p, m, range);
      else show(id, p, m, range, dt);
    },
    forget(id: number) {
      const rig = pool.get(id);
      if (!rig) return;
      const { pose, other } = rig;
      pose.root.visible = false;
      other.limp?.end();
      rig.pull = null;
      if (other.car) parking.release(other);
      if (other.board) parking.dismount(other);
    },
    boardOf: (id: number) => pool.get(id)?.other.board?.code,
  };
}
