import type { Scene } from "three";
import type { actorLibrary } from "./actor-library.ts";
import type { boardFleet } from "./board-fleet.ts";
import type { busShare } from "./bus-share.ts";
import type { garage } from "./garage.ts";
import type { HoopsEvent, HoopsMessage } from "./basketball-protocol.ts";
import type { Player, Walls } from "./motion.ts";
import type {
  BusReport,
  ClientMessage,
  FenceMode,
  PlayerState,
  ServerEvent,
  SummonRequest,
} from "./protocol.ts";
import type { Peer } from "./multiplayer-players.ts";
import type { SignHit } from "./street-signs.ts";
import type { Aboard, Car, Knock } from "./types.ts";
import { arrivals } from "./multiplayer-arrivals.ts";
import { validDents } from "./car-damage.ts";
import { startGesture } from "./gestures.ts";
import { censor } from "./moderation.ts";
import { groundY } from "./ground-height.ts";
import { remoteParking } from "./multiplayer-parking.ts";
import { hearState, newPeer, remotePlayers } from "./multiplayer-players.ts";
import { roomLink } from "./multiplayer-link.ts";
import { roomMenu } from "./multiplayer-menu.ts";
import {
  campus,
  cleanChat,
  cleanName,
  playerName,
  roomCapacity,
  roomKey,
  snapshot,
  states,
  validSnapshot,
} from "./session.ts";
import { validStyle } from "./car-mods.ts";
export type { Peer } from "./multiplayer-players.ts";

// What the map shows of each player in the room.
export type Friend = Pick<Peer, "name" | "zone" | "x" | "z">;
export type Contact = Pick<Friend, "name" | "x" | "z"> & { id: number };

type Arguments<E, Name> = E extends [infer Names, ...infer Rest]
  ? Name extends Names
    ? Rest
    : never
  : never;
type Handlers = {
  [Name in ServerEvent[0]]: (...data: Arguments<ServerEvent, Name>) => void;
};

const gestures = ["punch", "react", "toss", "shove", "barge"];
const chatBurst = 5;
const round = (v: number) => Math.round(v * 1000) / 1000;
const invite = () => {
  const key = new URLSearchParams(location.hash.slice(1)).get("room") ?? "";
  return roomKey.test(key) ? key : "";
};

export interface Options {
  scene: Scene;
  cast: ReturnType<typeof actorLibrary>;
  player: Player;
  fleet: ReturnType<typeof garage>;
  boards: ReturnType<typeof boardFleet>;
  buses: ReturnType<typeof busShare>;
  walls: Walls;
  paused: () => boolean;
  // The server moves the player during a basketball game.
  playing: () => boolean;
  carry: (peer: Peer, ride: Aboard) => unknown;
  on: {
    joined: () => void;
    door: (p: { x: number; y: number; z: number }, key: string) => void;
    struck: (knocked: boolean) => void;
    chat: (name: string, text: string, mine: boolean) => void;
    notice: (text: string) => void;
    text: (id: number, name: string, text: string) => void;
    missed: (name: string) => void;
    paid: (name: string, amount: number) => void;
    fence: (
      id: string,
      side: number,
      age: number,
      late: boolean,
      mode: FenceMode,
    ) => void;
    sign: (id: string, way: number, speed: number, age: number) => void;
    traffic: (vehicle: number) => void;
    // Each of these says if this player had, or now has, the vehicle.
    refused: (id: number) => boolean;
    yours: (id: number) => boolean;
    stolen: (name: string, id: number) => void;
    hoops: (event: HoopsEvent) => void;
    styled: (id: number, style: number[], mine: boolean) => void;
  };
}

export function multiplayer({
  scene,
  cast,
  player,
  fleet,
  boards,
  buses,
  walls,
  paused,
  playing,
  carry,
  on,
}: Options) {
  const peers = new Map<number, Peer>(),
    far = new Map<number, Friend>();
  const badge = document.getElementById("party")!;
  let self = "",
    count = 0,
    nextSend = 0,
    lastSent = "",
    offset = Date.now() - performance.now(),
    welcomed = 0,
    words = chatBurst,
    spoke = 0;

  const guests = arrivals(on.notice);
  const link = roomLink({
    name: () => self,
    heard(packet) {
      const [name, ...data] = packet;
      if (typeof name === "number") update(...packet);
      else
        (handlers[name] as ((...data: unknown[]) => void) | undefined)?.(
          ...data,
        );
    },
    lost() {
      for (const id of peers.keys()) remove(id);
      far.clear();
      guests.clear();
      lastSent = "";
      nextSend = 0;
      on.hoops({ kind: "disconnect" });
    },
    changed: refresh,
  });
  const parking = remoteParking({
    player,
    fleet,
    boards,
    riding(board) {
      for (const id of peers.keys())
        if (remotes.boardOf(id) === board) return true;
      return false;
    },
  });
  const remotes = remotePlayers({
    scene,
    cast,
    player,
    walls,
    fleet,
    boards,
    parking,
    carry,
    hitBack(from) {
      gesture(-2 * from.actionSide!);
      player.knock(from.x, from.z, 1.7);
      on.struck(player.hurt(25));
    },
  });

  function refresh() {
    const summary = !link.online
      ? link.status
      : link.crowd()
        ? count + " online"
        : "Private room, " + count + " of " + roomCapacity(link.room);
    badge.hidden = !link.room;
    badge.textContent = summary;
    const menu = document.getElementById("party-status");
    if (!menu) return;
    const near = [...peers.values()].map((p) => censor(p.name)).join(", ");
    menu.textContent = summary + (near && ". Nearby: " + near);
  }
  function remove(id: number) {
    remotes.forget(id);
    peers.delete(id);
  }
  function update(id: number, data: PlayerState | null, name?: string) {
    if (id === link.slot) return;
    if (!data) {
      remove(id);
      refresh();
      return;
    }
    if (!validSnapshot(data)) return;
    let peer = peers.get(id);
    if (!peer) {
      peer = newPeer(cleanName(name) || playerName(id));
      peers.set(id, peer);
      refresh();
    }
    hearState(peer, data, name);
  }
  const nameOf = (id: number, name: string) =>
    cleanName(name) || playerName(id);
  const other = (id: number, name: string) =>
    id !== link.slot && nameOf(id, name) !== self;

  const handlers: Handlers = {
    hello(slot, time, name) {
      welcomed = performance.now();
      self = cleanName(name) || self;
      offset = time - welcomed;
      parking.clear();
      fleet.reset(player);
      boards.reset(player.board);
      buses.reset(slot);
      link.welcome(slot);
      on.joined();
      send(welcomed);
    },
    count(players) {
      count = players;
      refresh();
    },
    joined([id, name]) {
      if (other(id, name)) guests.joined(nameOf(id, name));
    },
    left([id, name]) {
      far.delete(id);
      if (other(id, name)) guests.left(nameOf(id, name));
    },
    gone: remove,
    where(list) {
      far.clear();
      for (const [id, zone, x, z, name] of list)
        if (id !== link.slot)
          far.set(id, { name: nameOf(id, name), zone, x, z });
    },
    gesture([id, hand]) {
      const peer = peers.get(id);
      if (!peer || peer.zone !== campus || paused()) return;
      const kind = gestures[Math.abs(hand) - 1];
      if (startGesture(peer, kind, Math.sign(hand), 0.11))
        peer.started = performance.now();
    },
    chat([id, name, text]) {
      const line = cleanChat(text);
      if (line && id !== link.slot) on.chat(nameOf(id, name), line, false);
    },
    text([id, name, text]) {
      const line = cleanChat(text);
      if (line) on.text(id, nameOf(id, name), line);
    },
    missed: on.missed,
    paid: ([name, amount]) => on.paid(cleanName(name), amount),
    open([key, state]) {
      if (validSnapshot(state) && state[0] === "world" && state[4] < 3)
        on.door({ x: state[1], z: state[2], y: state[9] ?? 0 }, key);
    },
    cut([bay, side, mode]) {
      on.fence(bay, side, 0, false, mode);
    },
    cuts(list) {
      for (const [bay, side, age, mode] of list)
        on.fence(bay, side, age, true, mode);
    },
    sign: (hit) => on.sign(...hit, 0),
    signs(list) {
      for (const fallen of list) on.sign(...fallen);
    },
    buses: (news) => buses.hear(news),
    traffic: on.traffic,
    park: parking.park,
    parked: (list) => list.forEach(parking.park),
    held: (ids) => ids.forEach(parking.hold),
    home: parking.goHome,
    dents(list) {
      const settled = performance.now() - welcomed < 2000;
      for (const [car, dents] of list)
        if (player.car?.id !== car && validDents(dents))
          fleet.setDents(car, dents, settled);
    },
    styles(list) {
      for (const [id, style, mine] of list)
        if (validStyle(style)) on.styled(id, style, !!mine);
    },
    hit([by, blow]) {
      if (player.car) fleet.struck(player.car, by, blow);
    },
    stolen([thief, car]) {
      on.stolen(peers.get(thief)?.name ?? playerName(thief), car);
    },
    refused(id) {
      if (on.refused(id)) parking.hold(id);
    },
    yours(id) {
      const spot = parking.take(id);
      if (!on.yours(id) && spot) fleet.parkAt(spot);
    },
    hoops: on.hoops,
  };

  // Others see a player who looks at a menu stand still.
  function atRest(state: PlayerState) {
    state[5] = 0;
    state[8] = 0;
    if (player.air) state[9] = groundY(player.x, player.z, player.y);
    const pose = player.car
      ? "drive"
      : player.board
        ? "coast"
        : player.down
          ? "down"
          : "idle";
    state[4] = states.indexOf(pose);
    return state;
  }
  function send(now: number) {
    if (playing() || now < nextSend || !link.open(true)) return;
    const state = snapshot(player);
    const message = JSON.stringify(paused() ? atRest(state) : state);
    if (message === lastSent) return;
    link.send(message);
    lastSent = message;
    nextSend = now + 80;
  }
  function flush() {
    nextSend = 0;
    send(performance.now());
  }
  // The server checks an event against the last state, so that goes first.
  function act(packet: ClientMessage, droppable = false) {
    if (!link.open(droppable)) return;
    flush();
    link.send(packet);
  }
  function report(packet: ClientMessage, droppable = false) {
    if (link.open(droppable)) link.send(packet);
  }
  const gesture = (hand: number) => act(["gesture", hand], true);

  // Returns why the player cannot send a message now. The server has the same
  // limit and drops what is over it.
  function silenced() {
    if (!link.open(true)) return "Not connected";
    const now = performance.now();
    words = Math.min(chatBurst, words + (now - spoke) / 2100);
    spoke = now;
    if (words < 1) return "Wait a moment before your next message";
    words--;
    return "";
  }
  function say(text: string) {
    text = cleanChat(text);
    const problem = text ? silenced() : "Not connected";
    if (problem) return problem;
    link.send(["chat", text]);
    on.chat(self, text, true);
    return "";
  }

  // Everyone else in the room, near or far.
  function contacts() {
    const list = new Map<number, Contact>();
    for (const [id, { name, x, z }] of [...far, ...peers])
      list.set(id, { id, name, x, z });
    return [...list.values()];
  }
  // A player who lost the connection can come back with another slot.
  function contact(id: number, name: string) {
    const list = contacts().filter((other) => other.name === name);
    return list.find((other) => other.id === id) ?? list[0];
  }
  function text(id: number, name: string, line: string) {
    const to = contact(id, name);
    if (!to) return "That player is not in the game";
    const problem = silenced();
    if (!problem) link.send(["text", to.id, name, line]);
    return problem;
  }

  function select(key: string) {
    count = 0;
    link.select(key);
    const hash = key && "#room=" + key;
    if (location.hash !== hash)
      history.replaceState(
        null,
        "",
        location.pathname + location.search + hash,
      );
  }
  addEventListener("hashchange", () => {
    const key = invite();
    if (link.room && key !== link.room && (key || !link.crowd())) select(key);
  });
  addEventListener("pagehide", link.suspend);
  addEventListener("pageshow", link.resume);

  return {
    peers,
    everyone: {
      *values() {
        yield* peers.values();
        for (const [id, friend] of far) if (!peers.has(id)) yield friend;
      },
    },
    id: () => link.slot,
    contacts,
    contact,
    text,
    room: () => link.room,
    online: () => link.online,
    ready: () => link.online || link.ended,
    clock: () => (performance.now() + offset) / 1000,
    join(name: string) {
      self = cleanName(name) || self;
      if (!link.room) select(invite());
    },
    rename(name: string) {
      self = cleanName(name) || self;
      link.reconnect();
    },
    menu(button: Parameters<typeof roomMenu>[0]["button"]) {
      if (!link.room) return;
      roomMenu({ crowd: link.crowd(), select, button });
      refresh();
    },
    tick(dt: number, now: number) {
      if (!link.online) return;
      send(now);
      for (const [id, peer] of peers) remotes.tick(id, peer, dt, now);
    },
    flush,
    say,
    gesture,
    openDoor: (key: string) => act(["open", key], true),
    cut: (bay: string, side: number) => act(["cut", bay, side]),
    bend: (bay: string) => act(["bend", bay]),
    sign: (hit: SignHit) => act(["sign", ...hit]),
    steal: (car: number) => act(["steal", car]),
    stealTraffic(vehicle: number, { id, origin }: Car) {
      report(["traffic", vehicle, id, origin.x, origin.z]);
      flush();
    },
    shunt({ id, x, z, angle, y, origin }: Car) {
      report([
        "shunt",
        [id, round(x), round(z), round(angle), round(y)],
        [round(origin.x), round(origin.z)],
      ]);
    },
    summon: (
      spot: SummonRequest[1],
      home: SummonRequest[2],
      style?: number[],
    ) => act(style ? ["summon", spot, home, style] : ["summon", spot, home]),
    stow: (
      { id, x, z, angle, y }: Car,
      [u, v]: SummonRequest[2],
      style: number[],
    ) =>
      report([
        "stow",
        [id, round(x), round(z), round(angle), round(y)],
        [round(u), round(v)],
        style,
      ]),
    dent: (id: number, dents: number[]) => report(["dent", id, dents]),
    hit(car: Car, { at, speed }: Pick<Knock, "at" | "speed">) {
      const [x, z, nx, nz] = at;
      report([
        "hit",
        car.id,
        [
          round(x),
          round(z),
          round(-nx),
          round(-nz),
          round(Math.min(74, speed / 0.6)),
        ],
      ]);
    },
    hoops: (...message: HoopsMessage) => report(["hoops", ...message]),
    sendBuses(clock: number, list: BusReport[] | null) {
      if (list) report(["buses", Math.round(clock * 100) / 100, list], true);
    },
  };
}
