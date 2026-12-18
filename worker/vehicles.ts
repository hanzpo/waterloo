import type { Client } from "./room.ts";
import type { Parked, PlayerState, ShuntRequest } from "../src/protocol.ts";
import type { SyncKvStorage } from "@cloudflare/workers-types";
import { carReturn, carSight, rideOf, vehicleOf } from "../src/session.ts";
import { isSpare } from "../src/spare-cars.ts";

const claimTime = 3000;

type Vehicle = [
  id: number,
  x: number,
  z: number,
  angle: number,
  y: number,
  left: number,
  homeX: number,
  homeZ: number,
  inside?: number[],
];

// Who has each car, scooter and bike follows from the players' own states.
// A record is kept for each one away from its bay: its number, position,
// heading and height where it was last left, when, and where it belongs. One
// left on a train or bus adds the vehicle and its place and heading inside.
export class Vehicles {
  records = new Map<number, Vehicle>();
  dents = new Map<number, number[]>();
  declare kv: SyncKvStorage;
  constructor(kv: SyncKvStorage) {
    this.kv = kv;
    for (const [, record] of kv.list<Vehicle>({ prefix: "car:" }))
      this.records.set(record[0], record);
    for (const [key, list] of kv.list<number[]>({ prefix: "dent:" }))
      this.dents.set(Number(key.slice(5)), list);
  }
  clear() {
    this.records.clear();
    this.dents.clear();
  }
  // A crash moved a car that nobody sits in.
  move(
    [id, x, z, angle, y]: ShuntRequest[1],
    now: number,
    home: ShuntRequest[2],
  ): Parked {
    const [, , , , , , hx = home[0], hz = home[1]] = this.records.get(id) ?? [];
    this.keep([id, x, z, angle, y, now, hx, hz]);
    return [id, x, z, angle, y];
  }
  // Only a car away from its bay keeps its damage, so every mark goes when
  // the car goes home.
  damage(id: number, list: number[]) {
    if (!this.records.has(id)) return false;
    this.dents.set(id, list);
    this.kv.put("dent:" + id, list);
    return true;
  }
  // Takes a vehicle out of the world at once.
  retire(id: number) {
    if (!this.records.delete(id)) return false;
    this.kv.delete("car:" + id);
    if (this.dents.delete(id)) this.kv.delete("dent:" + id);
    return true;
  }
  keep(record: Vehicle) {
    this.records.set(record[0], record);
    this.kv.put("car:" + record[0], record);
  }
  taken(id: number, peer: Client | null, peers: Iterable<Client>, now: number) {
    for (const other of peers)
      if (
        other !== peer &&
        (vehicleOf(other.state) === id ||
          (other.claim?.id === id && other.claim.until > now))
      )
        return true;
    return false;
  }
  // Holds a vehicle for a player until their own state shows them in it.
  claim(peer: Client, id: number, now: number) {
    peer.claim = { id, until: now + claimTime };
  }
  start(
    id: number,
    [, x, z, angle, , , , , , y]: PlayerState,
    now: number,
    home: ShuntRequest[2] = [x, z],
  ) {
    if (!this.records.has(id)) this.keep([id, x, z, angle, y!, now, ...home]);
  }
  leave(state: PlayerState, now: number) {
    const id = vehicleOf(state);
    const [, x, z, angle] = state;
    const [, , , , , , hx, hz] = this.records.get(id) ?? [];
    const record = [id, x, z, angle, state[9], now, hx, hz] as Vehicle;
    const packet: Parked = [id, x, z, angle, state[9]!];
    if (rideOf(state)) {
      const inside = state.slice(11, 16) as number[];
      record.push(inside);
      packet.push(0, inside);
    }
    this.keep(record);
    return packet;
  }
  // A vehicle goes back to its bay a while after it was left, once neither
  // place is in anyone's view and nothing else stands in the bay.
  tidy(peers: Client[], now: number) {
    const outside: PlayerState[] = [];
    for (const { state } of peers)
      if (state?.[0] === "world") outside.push(state);
    const unseen = (x: number, z: number) =>
      x === undefined ||
      outside.every((s) => Math.hypot(s[1] - x, s[2] - z) > carSight);
    const done: number[] = [];
    const riding = new Set(peers.map(({ state }) => rideOf(state)?.code));
    for (const [id, [, x, z, , , at, hx, hz, inside]] of this.records) {
      const seen = inside ? riding.has(inside[0]) : !unseen(x, z),
        spare = isSpare(id);
      if (now - at < carReturn * 1000 || seen || (!spare && !unseen(hx, hz)))
        continue;
      if (this.taken(id, null, peers, now)) continue;
      let clear = true;
      for (const [other, record] of this.records)
        if (
          !spare &&
          other !== id &&
          !record[8] &&
          Math.hypot(record[1] - hx, record[2] - hz) < 3
        )
          clear = false;
      if (!clear) continue;
      this.retire(id);
      done.push(id);
    }
    return done;
  }
  list(peers: Client[], now: number) {
    const held: number[] = [];
    for (const { state } of peers)
      if (vehicleOf(state) >= 0) held.push(vehicleOf(state));
    const parked: Parked[] = [];
    for (const [id, record] of this.records)
      if (!held.includes(id))
        parked.push([
          ...record.slice(0, 5),
          (now - record[5]) / 1000,
          ...record.slice(8),
        ] as Parked);
    return { held, parked };
  }
}
