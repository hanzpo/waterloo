import type { BusRide, TrainRide } from "./types.ts";
import type {
  BendRequest,
  BusesRequest,
  ChatRequest,
  CutRequest,
  DentRequest,
  GestureRequest,
  HitRequest,
  OpenRequest,
  PlayerState,
  ShuntRequest,
  SignRequest,
  StealRequest,
  SummonRequest,
  TextRequest,
  TrafficRequest,
} from "./protocol.ts";
import { clamp } from "./scalar.ts";
import type { Player } from "./motion.ts";
import { validLook } from "./appearance.ts";
import { cityExtent } from "./city-extent.ts";
import { carCount } from "./parking-count.ts";
import { isSpare, spareCount } from "./spare-cars.ts";
import { validDents } from "./car-damage.ts";
import { bayDistance, fenceLines } from "./fence-lines.ts";
import { signById } from "./sign-list.ts";
import {
  bikeCode,
  boardLimit,
  limeCode,
  rideLimit,
  trainCode,
} from "./ride-code.ts";
import { validStyle } from "./car-mods.ts";
// A private room is addressed by an unlisted 128-bit invite. The public room
// is split into numbered shards. The server assigns the slot. Players choose
// a display name: letters, digits, spaces and . _ ' - only.
export const roomKey = /^[0-9a-f]{32}$/;
export const publicKey = /^public-([0-9]|[1-5][0-9]|6[0-3])$/;
export const publicRoom = (shard: number) => "public-" + shard;
export const roomCapacity = (key: string) => (publicKey.test(key) ? 100 : 10);
const sightRange = 90;
export const crowdLimit = 24;
export const relayTick = 50;
export const chatLimit = 140;
export const carReturn = 120;
export const carSight = 160;
export function cleanChat(value: unknown) {
  const text = Array.from(
    String(value ?? "")
      .normalize("NFC")
      .replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cn}]/gu, "")
      .replace(/\s+/g, " ")
      .trim(),
  );
  return text.slice(0, chatLimit).join("").trim();
}
export function validChat(event: unknown): event is ChatRequest {
  return (
    Array.isArray(event) &&
    event.length === 2 &&
    event[0] === "chat" &&
    typeof event[1] === "string" &&
    event[1].length <= chatLimit * 2 &&
    !!cleanChat(event[1])
  );
}
export function validText(event: unknown): event is TextRequest {
  return (
    Array.isArray(event) &&
    event.length === 4 &&
    event[0] === "text" &&
    Number.isInteger(event[1]) &&
    typeof event[2] === "string" &&
    validChat(["chat", event[3]])
  );
}
const playerNames = [
  "Maple",
  "Spruce",
  "Goose",
  "Birch",
  "Pine",
  "Cedar",
  "Elm",
  "Willow",
];
export function cleanName(value: unknown) {
  const name = String(value ?? "")
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .trim();
  return /^[\p{L}\p{M}\p{N} ._'-]{1,16}$/u.test(name) ? name : "";
}
export function playerName(id: number) {
  const base = playerNames[id % playerNames.length];
  return id < playerNames.length
    ? base
    : base + " " + (Math.floor(id / playerNames.length) + 1);
}
export function inSight(a: State, b: State) {
  return (
    !!a &&
    !!b &&
    a[0] === b[0] &&
    Math.hypot(a[1] - b[1], a[2] - b[2]) <= sightRange
  );
}
// The players a public-room member is sent: the closest ones in sight, with
// a bias toward those already shown so the set does not churn at its edge.
export function nearest<T extends { id: number; state: PlayerState | null }>(
  self: T & { known: Map<number, number> },
  others: T[],
  limit = crowdLimit,
) {
  const seen: [gap: number, other: T][] = [];
  for (const other of others) {
    if (other === self || !inSight(self.state, other.state)) continue;
    const d = Math.hypot(
      self.state![1] - other.state![1],
      self.state![2] - other.state![2],
    );
    seen.push([self.known.has(other.id) ? d * 0.8 : d, other]);
  }
  if (seen.length > limit) seen.sort((a, b) => a[0] - b[0]).length = limit;
  return seen.map((entry) => entry[1]);
}
export const states = [
  "idle",
  "walk",
  "run",
  "mount",
  "ride",
  "brake",
  "coast",
  "dismount",
  "jump",
  "down",
  "vault",
  "drive",
];
type State = PlayerState | null | undefined;
const round = (x: number, low = -Infinity, high = Infinity) =>
  Number.isFinite(x) ? Math.round(clamp(x, low, high) * 1000) / 1000 : 0;
export const holding = (p: Player) =>
  p.item === "chainsaw" && !p.car && !p.board && !p.seated && !p.ion && !p.bus;
// A driver adds the car, the steering and the brake and reverse lamps.
// A rider adds the scooter or bike. A chainsaw adds 2, or 3 while it cuts,
// and pulling bars adds 4.
// A passenger adds the bus or train, the position and heading inside it,
// and how far they have sat down, then the scooter or bike they are on.
// The map that every player is on. The first slot of a state holds it.
export const campus = "world";
export function snapshot(p: Player) {
  const state: PlayerState = [
    campus,
    round(p.x, cityExtent[0] - 50, cityExtent[2] + 50),
    round(p.z, cityExtent[1] - 50, cityExtent[3] + 50),
    round(p.angle % (Math.PI * 2)),
    Math.max(0, states.indexOf(p.state)),
    round(p.speed, 0, 45),
    // Off a board this slot carries the jetpack: worn 0.5, thrusting 1.
    // A crouch adds up to 0.2, below the thresholds older clients read.
    p.board
      ? round(p.ride, 0, 1)
      : round(
          (p.jet ? (p.thrust ? 1 : 0.5) : 0) +
            (p.thrust ? 0 : 0.2 * (p.crouch ?? 0)),
          0,
          1,
        ),
    round(p.lean, -1, 1),
    p.waving > 0 ? 1 : 0,
    round(p.y ?? 0, -20, 300),
    validLook(p.appearance) ? p.appearance : 0,
  ];
  const ride = p.bus ?? p.ion;
  const code = (
    (ride as Partial<BusRide>)?.car ?? (ride as Partial<TrainRide>)?.trip
  )?.code;
  if (p.car)
    state.push(
      p.car.id,
      round(p.steer ?? 0, -1, 1),
      (p.car.brake ? 1 : 0) |
        (p.car.reverse ? 2 : 0) |
        (p.car.entry ? (p.car.entry.mode === "in" ? 4 : 8) : 0),
    );
  else if (code !== undefined) {
    state.push(
      code,
      round(ride!.x, -4, 4),
      round(ride!.y, 0, 3),
      round(ride!.z, -16, 16),
      round(ride!.heading % (Math.PI * 2)),
      p.seated ? round(p.seatBlend, 0, 1) : 0,
    );
    if (p.board?.code !== undefined) state.push(p.board.code);
  } else if (p.board?.code !== undefined) state.push(p.board.code);
  else if (holding(p)) state.push(p.cutting ? 3 : 2);
  else if (p.bars) state.push(4);
  return state;
}
export const carOf = (s: State) => (s?.length === 14 ? s[11] : -1);
export const boardOf = (s: State) =>
  (s?.length === 12 || s?.length === 18) && (s.at(-1) as number) >= limeCode
    ? (s.at(-1) as number)
    : -1;
export const vehicleOf = (s: State) => Math.max(carOf(s), boardOf(s));
// The same player standing where the vehicle is.
export const withoutVehicle = (s: PlayerState) =>
  [
    ...s.slice(0, 4),
    states.indexOf("idle"),
    0,
    0,
    0,
    0,
    s[9],
    s[10],
    ...(s.length === 18 ? s.slice(11, 17) : []),
  ] as PlayerState;
const validBoard = (s: number[]) =>
  Number.isInteger(s.at(-1)) &&
  s.at(-1)! >= limeCode &&
  s.at(-1)! < boardLimit &&
  s[4] >= 3 &&
  s[4] <= 7;
export function rideOf(s: State) {
  if (s?.length !== 17 && s?.length !== 18) return null;
  const [code, x, y, z, heading, seat] = s.slice(11) as number[];
  return { code, x, y, z, heading, seat };
}
const validRide = (s: number[]) =>
  Number.isInteger(s[11]) &&
  s[11] >= 0 &&
  s[11] < rideLimit &&
  Math.abs(s[12]) <= 4 &&
  s[13] >= 0 &&
  s[13] <= 3 &&
  Math.abs(s[14]) <= 16 &&
  Math.abs(s[15]) <= 6.284 &&
  s[16] >= 0 &&
  s[16] <= 1;
const validCar = (id: unknown): id is number =>
  Number.isInteger(id) &&
  (id as number) >= 0 &&
  (id as number) < carCount + spareCount;
export function validSnapshot(s: unknown): s is PlayerState {
  return (
    Array.isArray(s) &&
    (s.length === 9 ||
      ((s.length === 10 ||
        s.length === 11 ||
        (s.length === 12 && ([2, 3, 4].includes(s[11]) || validBoard(s))) ||
        (s.length === 17 && validRide(s)) ||
        (s.length === 18 && validRide(s) && s[16] === 0 && validBoard(s)) ||
        (s.length === 14 &&
          validCar(s[11]) &&
          Math.abs(s[12]) <= 1 &&
          Number.isInteger(s[13]) &&
          s[13] >= 0 &&
          s[13] < 16)) &&
        s[9] >= -20 &&
        s[9] <= 300)) &&
    typeof s[0] === "string" &&
    /^[A-Za-z0-9_-]{1,20}$/.test(s[0]) &&
    (s.length < 11 || validLook(s[10])) &&
    s.every(
      (value: unknown, i) => i === 0 || i === 10 || Number.isFinite(value),
    ) &&
    s[1] >= cityExtent[0] - 50 &&
    s[1] <= cityExtent[2] + 50 &&
    s[2] >= cityExtent[1] - 50 &&
    s[2] <= cityExtent[3] + 50 &&
    Math.abs(s[3]) <= 6.284 &&
    Number.isInteger(s[4]) &&
    !!states[s[4]] &&
    s[5] >= 0 &&
    s[5] <= 45 &&
    s[6] >= 0 &&
    s[6] <= 1 &&
    Math.abs(s[7]) <= 1 &&
    (s[8] === 1 || s[8] === 0)
  );
}

// Slot 6 carries the jetpack and crouch on foot, so check the state only.
const onFoot = (state: State): state is PlayerState =>
  validSnapshot(state) &&
  !(state[4] >= 3 && state[4] <= 7) &&
  states[state[4]] !== "drive" &&
  carOf(state) < 0 &&
  !rideOf(state);

// The server supplies the sender's last accepted pose, never a second
// position in the request. Clients also check reach against their own jamb.
// Door keys use millimetres. Both axes can pass 1 km at Laurier and Uptown.
export function validDoorRequest(
  event: unknown,
  state: State,
): event is OpenRequest {
  return (
    Array.isArray(event) &&
    event.length === 2 &&
    event[0] === "open" &&
    typeof event[1] === "string" &&
    /^-?\d{1,7}\/-?\d{1,7}\/-?\d{1,5}\/\d{1,2}$/.test(event[1]) &&
    onFoot(state) &&
    state[0] === "world"
  );
}

// Only broadcast the sender's animation. A client cannot name another
// participant or apply a reaction to one through this packet.
export function validGesture(
  event: unknown,
  state: State,
): event is GestureRequest {
  return (
    Array.isArray(event) &&
    event.length === 2 &&
    event[0] === "gesture" &&
    [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].includes(event[1]) &&
    onFoot(state)
  );
}

// A player on foot asks to take the car another player is sitting in.
// The server finds the driver and checks they are both at the car.
export function validSteal(
  event: unknown,
  state: State,
): event is StealRequest {
  return (
    Array.isArray(event) &&
    event.length === 2 &&
    event[0] === "steal" &&
    validCar(event[1]) &&
    onFoot(state)
  );
}
// Taking a car out of traffic puts the thief in a parked car from far away.
// The request names both, and the bay the parked car belongs in.
export function validTraffic(
  event: unknown,
  state: State,
): event is TrafficRequest {
  return (
    Array.isArray(event) &&
    event.length === 5 &&
    event[0] === "traffic" &&
    Number.isInteger(event[1]) &&
    event[1] >= -1 &&
    event[1] < 64 &&
    validCar(event[2]) &&
    !isSpare(event[2]) &&
    Number.isFinite(event[3]) &&
    Number.isFinite(event[4]) &&
    (onFoot(state) || (validSnapshot(state) && carOf(state) >= 0)) &&
    state[0] === "world"
  );
}
const beside = (state: State, x: number, z: number, reach: number) =>
  validSnapshot(state) &&
  state[0] === "world" &&
  Math.hypot(state[1] - x, state[2] - z) < reach;
const numbers = (list: unknown, n: number) =>
  Array.isArray(list) && list.length === n && list.every(Number.isFinite);
// A parked car that someone hit and that now stands somewhere else, with the
// bay it belongs in.
export function validShunt(
  event: unknown,
  state: State,
): event is ShuntRequest {
  return (
    Array.isArray(event) &&
    event.length === 3 &&
    event[0] === "shunt" &&
    numbers(event[1], 5) &&
    numbers(event[2], 2) &&
    validCar(event[1][0]) &&
    beside(state, event[1][1], event[1][2], 90) &&
    Math.abs(event[1][3]) < 1000 &&
    event[1][4] >= -20 &&
    event[1][4] <= 300
  );
}
// A player on foot calls a new car or their own bike to stand beside them.
export function validSummon(
  event: unknown,
  state: State,
): event is SummonRequest {
  if (
    !Array.isArray(event) ||
    (event.length !== 3 && event.length !== 4) ||
    event[0] !== "summon" ||
    !numbers(event[1], 5) ||
    !numbers(event[2], 2) ||
    (event.length === 4 && !validStyle(event[3]))
  )
    return false;
  const [id, x, z, angle, y] = event[1] as number[];
  return (
    (isSpare(id) ||
      (Number.isInteger(id) && id >= bikeCode && id < boardLimit)) &&
    onFoot(state) &&
    beside(state, x, z, 60) &&
    Math.abs(angle) < 1000 &&
    y >= -20 &&
    y <= 300
  );
}
export function validDent(event: unknown, state: State): event is DentRequest {
  return (
    Array.isArray(event) &&
    event.length === 3 &&
    event[0] === "dent" &&
    validCar(event[1]) &&
    validDents(event[2]) &&
    validSnapshot(state) &&
    state[0] === "world"
  );
}
// One driver ran into another. The server passes it to that driver only.
export function validHit(event: unknown, state: State): event is HitRequest {
  return (
    Array.isArray(event) &&
    event.length === 3 &&
    event[0] === "hit" &&
    validCar(event[1]) &&
    carOf(state) >= 0 &&
    carOf(state) !== event[1] &&
    numbers(event[2], 5) &&
    beside(state, event[2][0], event[2][1], 12) &&
    Math.abs(Math.hypot(event[2][2], event[2][3]) - 1) < 0.05 &&
    event[2][4] > 0 &&
    event[2][4] < 75
  );
}
// How late each bus near the sender is, and how fast that changes. A bus
// on its own is one they no longer have.
export function validBuses(
  event: unknown,
  state: State,
): event is BusesRequest {
  return (
    Array.isArray(event) &&
    event.length === 3 &&
    event[0] === "buses" &&
    Number.isFinite(event[1]) &&
    Array.isArray(event[2]) &&
    event[2].length <= 64 &&
    event[2].every(
      (bus: unknown) =>
        Array.isArray(bus) &&
        Number.isInteger(bus[0]) &&
        bus[0] >= 0 &&
        bus[0] < trainCode &&
        (bus.length === 1 ||
          (bus.length === 3 &&
            Number.isFinite(bus[1]) &&
            bus[1] >= 0 &&
            bus[1] < 20000 &&
            Math.abs(bus[2]) <= 1)),
    ) &&
    state?.[0] === "world"
  );
}
// The saw must be running beside a bay the client can reach. Steel bars
// bend by hand, so a bend needs only reach.
export function validCut(event: unknown, state: State): event is CutRequest {
  const bay = Array.isArray(event) && fenceLines().get(event[1]);
  return (
    !!bay &&
    event.length === 3 &&
    event[0] === "cut" &&
    (event[2] === 1 || event[2] === -1) &&
    onFoot(state) &&
    state[0] === "world" &&
    state.length === 12 &&
    state[11] >= 2 &&
    state[11] <= 3 &&
    bayDistance(bay, state[1], state[2]) < 2.5
  );
}
export function validBend(event: unknown, state: State): event is BendRequest {
  const bay = Array.isArray(event) && fenceLines().get(event[1]);
  return (
    !!bay &&
    bay[2] === "steel" &&
    event.length === 2 &&
    event[0] === "bend" &&
    onFoot(state) &&
    state[0] === "world" &&
    bayDistance(bay, state[1], state[2]) < 2.5
  );
}
// A car knocked a sign down. The car must be near the sign, with room for
// the distance it covers between two packets.
export function validSign(event: unknown, state: State): event is SignRequest {
  const sign = Array.isArray(event) && signById.get(event[1]);
  return (
    !!sign &&
    event.length === 4 &&
    event[0] === "sign" &&
    Number.isInteger(event[2]) &&
    event[2] >= 0 &&
    event[2] <= 62 &&
    Number.isInteger(event[3]) &&
    event[3] >= 2 &&
    event[3] <= 40 &&
    carOf(state) >= 0 &&
    beside(state, sign.x, sign.z, 30)
  );
}
export function canSteal(thief: State, driver: State, car: number) {
  if (
    !onFoot(thief) ||
    thief[4] > 2 ||
    !validSnapshot(driver) ||
    carOf(driver) !== car ||
    driver[0] !== thief[0] ||
    driver[13] & 12 ||
    Math.abs((driver[9] ?? 0) - (thief[9] ?? 0)) > 1.6
  )
    return false;
  // The displayed car trails its last packet. Allow travel along its lane
  // during that delay, never extra reach across the street.
  const dx = thief[1] - driver[1],
    dz = thief[2] - driver[2];
  const s = Math.sin(driver[3]),
    c = Math.cos(driver[3]);
  const across = Math.abs(dx * c - dz * s);
  const along = (dx * s + dz * c) * (driver[13] & 2 ? -1 : 1);
  return (
    across >= 0.45 &&
    across < 2.75 &&
    along < 3 &&
    along > -Math.min(6.4, 1.8 + driver[5] * 0.24)
  );
}
