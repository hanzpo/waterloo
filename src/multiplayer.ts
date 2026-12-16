import type { Aboard, Car, Driving, Knock, Sitting } from "./types.ts";
import { clamp } from "./scalar.ts";
import type { busShare } from "./bus-share.ts";
import type { Scene } from "three";
import type { actorLibrary } from "./actor-library.ts";
import type { garage } from "./garage.ts";
import type { boardFleet } from "./board-fleet.ts";
import type { Cutting, Walls } from "./motion.ts";
import type {
  BusReport,
  ClientMessage,
  FenceMode,
  Parked,
  PlayerState,
  ServerMessage,
} from "./protocol.ts";
import { Sprite, SpriteMaterial, SRGBColorSpace } from "three";
import { startGesture, tickGesture, inReach } from "./gestures.ts";
import { dyes } from "./appearance.ts";
import { canvas } from "./build.ts";
import { human } from "./people.ts";
import { Player, delta, groundY } from "./motion.ts";
import { censor, segments } from "./moderation.ts";
import { fenceBayAt, pullBars } from "./lot-fence.ts";
import { bikeCode, limeCode } from "./ride-code.ts";
import { validDents } from "./car-damage.ts";
import {
  playerName,
  cleanName,
  publicKey,
  publicRoom,
  roomCapacity,
  roomKey,
  snapshot,
  states,
  boardOf,
  carOf,
  rideOf,
  validSnapshot,
  cleanChat,
} from "./session.ts";

function nameTag(name: string) {
  const map = canvas(256, 64, (g, w, h) => {
    g.fillStyle = "#11191fe6";
    g.beginPath();
    g.roundRect(0, 0, w, h, 19);
    g.fill();
    g.fillStyle = "#57ede2";
    g.beginPath();
    g.arc(33, 32, 10, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "white";
    g.font = "800 35px Manrope,sans-serif";
    g.textBaseline = "middle";
    const parts = segments(name).map((part) => ({
      ...part,
      width: g.measureText(part.text).width,
    }));
    const fit = Math.min(1, 175 / parts.reduce((sum, p) => sum + p.width, 0));
    g.translate(59, 33);
    g.scale(fit, 1);
    let x = 0;
    for (const part of parts) {
      if (part.hidden) {
        const small = document.createElement("canvas");
        small.width = Math.ceil(part.width / 18);
        small.height = 4;
        const s = small.getContext("2d")!;
        s.scale(1 / 18, 1 / 18);
        s.font = g.font;
        s.fillStyle = "white";
        s.textBaseline = "middle";
        s.fillText(part.text, 0, 35);
        g.drawImage(small, x, -36, small.width * 18, 72);
      } else g.fillText(part.text, x, 0);
      x += part.width;
    }
  });
  map.colorSpace = SRGBColorSpace;
  const label = new Sprite(new SpriteMaterial({ map, depthWrite: false }));
  label.position.y = 2.14;
  return label;
}

const passenger: Sitting = { kind: "passenger" };
const pack = (message: ClientMessage) => JSON.stringify(message);
// The server closes this page's old connection when it comes back.
const tab = Math.random().toString(36).slice(2, 10);

type PoseFn = ReturnType<typeof human>;

interface Rig {
  pose: PoseFn;
  other: Player;
  actor: ReturnType<ReturnType<typeof actorLibrary>["make"]>;
  tag?: Sprite;
  label?: string;
}

// Another player as the server last described them.
// What the map shows of each player in the room.
export type Friend = Pick<Peer, "name" | "zone" | "x" | "z">;

export interface Peer extends Omit<Player, "board"> {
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

export interface Options {
  boards: ReturnType<typeof boardFleet>;
  refused: (id: number) => unknown;
  yours: (id: number) => unknown;
  traffic: (i: number) => void;
  joined: () => void;
  buses: ReturnType<typeof busShare>;
}

export function multiplayer(
  scene: Scene,
  cast: ReturnType<typeof actorLibrary>,
  player: Player,
  zone: () => string,
  paused: () => boolean,
  notify: (msg: string, time?: number) => void,
  useDoor: (p: { x: number; y: number; z: number }, key: string) => void,
  walls: () => Walls,
  fleet: ReturnType<typeof garage>,
  struck: (knocked: boolean) => void,
  heard: (name: string, text: string, mine: boolean) => void,
  robbed: (name: string, id: number) => void,
  noticed: (text: string) => void,
  sawed: (
    id: string,
    side: number,
    age: number,
    late: boolean,
    mode: FenceMode,
  ) => void,
  carry: (peer: Peer, ride: Aboard) => unknown,
  { boards, refused, yours, traffic, joined, buses }: Options,
) {
  const pool = new Map<number, Rig>(),
    peers = new Map<number, Peer>(),
    far = new Map<number, Friend>();
  const badge = document.getElementById("party")!;
  let room = "",
    socket: WebSocket | null,
    slot = -1,
    timer: ReturnType<typeof setTimeout>,
    retries = 0,
    next = 0,
    last = "",
    offset = Date.now() - performance.now(),
    ended = false,
    words = 5,
    spoke = 0,
    count = 0,
    shard = 0,
    since = 0,
    self = "",
    status = "";
  const crowd = () => publicKey.test(room);
  // Joins are grouped for a moment. A leave waits so a quick reconnect
  // shows nothing at all.
  const arriving: string[] = [],
    leaving = new Map<string, number>();
  let soon: ReturnType<typeof setTimeout> | undefined,
    later: ReturnType<typeof setTimeout> | undefined;
  function tell(names: string[], verb: string) {
    if (!names.length) return;
    const shown = names.map(censor);
    noticed(
      (shown.length === 1
        ? shown[0]
        : shown.length === 2
          ? shown[0] + " and " + shown[1]
          : shown.length + " people") +
        " " +
        verb,
    );
  }
  function arrived(name: string) {
    if (leaving.delete(name)) return;
    arriving.push(name);
    soon ??= setTimeout(() => {
      soon = undefined;
      tell(arriving.splice(0), "joined");
    }, 2000);
  }
  function departed(name: string) {
    const i = arriving.indexOf(name);
    if (i >= 0) return void arriving.splice(i, 1);
    leaving.set(name, performance.now() + 10000);
    settle();
  }
  function settle() {
    if (later || !leaving.size) return;
    const due = Math.min(...leaving.values()) - performance.now();
    later = setTimeout(
      () => {
        later = undefined;
        const cut = performance.now() + 1500,
          gone: string[] = [];
        for (const [name, at] of leaving)
          if (at <= cut) {
            gone.push(name);
            leaving.delete(name);
          }
        tell(gone, "left");
        settle();
      },
      Math.max(0, due),
    );
  }
  function forget() {
    clearTimeout(soon);
    clearTimeout(later);
    soon = later = undefined;
    arriving.length = 0;
    leaving.clear();
  }
  function refresh() {
    const summary =
      slot < 0
        ? status
        : crowd()
          ? count + " online"
          : "Private room, " + count + " of " + roomCapacity(room);
    badge.hidden = !room;
    badge.textContent = summary;
    const menu = document.getElementById("party-status");
    if (menu)
      menu.textContent =
        summary +
        (peers.size
          ? ". Nearby: " +
            [...peers.values()].map((p) => censor(p.name)).join(", ")
          : "");
  }
  function remove(id: number) {
    const remote = peers.get(id);
    if (remote?.pose) remote.pose.root.visible = false;
    const rig = pool.get(id);
    if (rig?.other.car) release(rig.other);
    if (rig?.other.board) dismount(rig.other);
    peers.delete(id);
  }
  // A park can arrive before the driver's last interpolated sample. Hold it
  // until that driver has let go, or the car would end where they faded out.
  const pending = new Map<number, Parked>();
  function parked(packet: Parked) {
    const id = packet?.[0];
    if (id >= limeCode) {
      if (player.board?.code === id) return;
      if (rider(id)) pending.set(id, packet);
      else boards.parkAt(packet);
      return;
    }
    const car = fleet?.cars[id];
    if (!car || car.driver === player) return;
    if (car.driver) pending.set(car.id, packet);
    else fleet.parkAt(packet);
  }
  function held(id: number) {
    pending.delete(id);
    if (id >= limeCode) {
      if (player.board?.code !== id) boards.hold(id);
    } else if (player.car?.id !== id) fleet.hold(id);
  }
  function goHome(id: number) {
    pending.delete(id);
    if (id >= limeCode) boards.goHome(id);
    else fleet.goHome(id);
  }
  function rider(code: number) {
    for (const id of peers.keys())
      if (pool.get(id)?.other.board?.code === code) return true;
    return false;
  }
  function dismount(other: Player) {
    const code = other.board!.code!;
    other.board = null;
    const packet = pending.get(code);
    if (!packet || rider(code)) return;
    pending.delete(code);
    boards.parkAt(packet);
  }
  function release(other: Player) {
    const id = other.car!.id;
    fleet.release(other);
    const packet = pending.get(id);
    pending.delete(id);
    if (packet) fleet.parkAt(packet);
  }
  function disconnect() {
    clearTimeout(timer);
    const old = socket;
    socket = null;
    old?.close(1000);
    for (const id of peers.keys()) remove(id);
    far.clear();
    forget();
    slot = -1;
    last = "";
    next = 0;
  }
  function send(now: number) {
    if (
      slot < 0 ||
      socket?.readyState !== 1 ||
      now < next ||
      socket.bufferedAmount > 8192
    )
      return;
    const state = snapshot(player, zone());
    if (paused()) {
      state[5] = 0;
      state[8] = 0;
      if (player.air && !player.indoor)
        state[9] = groundY(player.x, player.z, player.y);
      state[4] = states.indexOf(
        player.car
          ? "drive"
          : player.board
            ? "coast"
            : player.down
              ? "down"
              : "idle",
      );
    }
    const message = pack(state);
    if (message === last) return;
    socket.send(message);
    last = message;
    next = now + 80;
  }
  function flush() {
    next = 0;
    send(performance.now());
  }
  function openDoor(key: string) {
    if (slot < 0 || socket?.readyState !== 1 || socket.bufferedAmount > 8192)
      return;
    flush();
    socket.send(pack(["open", key]));
  }
  function gesture(hand: number) {
    if (slot < 0 || socket?.readyState !== 1 || socket.bufferedAmount > 8192)
      return;
    flush();
    socket.send(pack(["gesture", hand]));
  }
  function say(text: string) {
    text = cleanChat(text);
    if (
      !text ||
      slot < 0 ||
      socket?.readyState !== 1 ||
      socket.bufferedAmount > 8192
    )
      return "Not connected";
    // The server has the same limit and drops what is over it.
    const now = performance.now();
    words = Math.min(5, words + (now - spoke) / 2100);
    spoke = now;
    if (words < 1) return "Wait a moment before your next message";
    words--;
    socket.send(pack(["chat", text]));
    heard(self, text, true);
    return "";
  }
  function cut(id: string, side: number) {
    if (slot < 0 || socket?.readyState !== 1) return;
    flush();
    socket.send(pack(side ? ["cut", id, side] : ["bend", id]));
  }
  function steal(car: number) {
    if (slot < 0 || socket?.readyState !== 1) return;
    flush();
    socket.send(pack(["steal", car]));
  }
  function stealTraffic(vehicle: number, car: Car) {
    if (slot < 0 || socket?.readyState !== 1) return;
    const { x, z } = car.origin;
    socket.send(pack(["traffic", vehicle, car.id, x, z]));
    flush();
  }
  const round = (v: number) => Math.round(v * 1000) / 1000;
  function tellCrash(packet: ClientMessage) {
    if (slot < 0 || socket?.readyState !== 1) return;
    socket.send(pack(packet));
  }
  function shunt({ id, x, z, angle, y, origin }: Car) {
    tellCrash([
      "shunt",
      [id, round(x), round(z), round(angle), round(y)],
      [round(origin.x), round(origin.z)],
    ]);
  }
  const dent = (id: number, list: number[]) => tellCrash(["dent", id, list]);
  const hit = (other: Car, { at, speed }: Pick<Knock, "at" | "speed">) =>
    tellCrash([
      "hit",
      other.id,
      [
        round(at[0]),
        round(at[1]),
        round(-at[2]),
        round(-at[3]),
        round(Math.min(74, speed / 0.6)),
      ],
    ]);
  function sendBuses(clock: number, list: BusReport[] | null) {
    if (
      !list ||
      slot < 0 ||
      socket?.readyState !== 1 ||
      socket.bufferedAmount > 8192
    )
      return;
    socket.send(pack(["buses", Math.round(clock * 100) / 100, list]));
  }
  function connect() {
    status = retries ? "Reconnecting…" : "Connecting…";
    refresh();
    const ws = (socket = new WebSocket(
      "/session?room=" +
        room +
        "&tab=" +
        tab +
        "&name=" +
        encodeURIComponent(self),
    ));
    ws.onmessage = (event) => {
      if (socket !== ws) return;
      const packet = JSON.parse(event.data) as ServerMessage | ServerMessage[];
      if (Array.isArray(packet[0]))
        (packet as ServerMessage[]).forEach(receive);
      else receive(packet as ServerMessage);
    };
    function receive(packet: ServerMessage) {
      if (packet[0] === "gesture") {
        const [, data] = packet;
        const [who, hand] = data,
          peer = peers.get(who);
        if (
          peer &&
          peer.zone === zone() &&
          !paused() &&
          startGesture(
            peer,
            ["punch", "react", "toss", "shove", "barge"][Math.abs(hand) - 1],
            Math.sign(hand),
            0.11,
          )
        )
          peer.started = performance.now();
        return;
      }
      if (packet[0] === "chat") {
        const [, data] = packet;
        if (!Array.isArray(data)) return;
        const [who, name, text] = data;
        const line = cleanChat(text);
        if (line && who !== slot)
          heard(cleanName(name) || playerName(who), line, false);
        return;
      }
      if (packet[0] === "joined" || packet[0] === "left") {
        const [id, data] = packet;
        if (!Array.isArray(data)) return;
        if (id === "left") far.delete(data[0]);
        const [who, name] = data,
          clean = cleanName(name) || playerName(who);
        if (who !== slot && clean !== self)
          (id === "joined" ? arrived : departed)(clean);
        return;
      }
      if (packet[0] === "stolen") {
        const [, data] = packet;
        if (!Array.isArray(data)) return;
        const [who, car] = data;
        robbed(peers.get(who)?.name || playerName(who), car);
        return;
      }
      if (packet[0] === "open") {
        const [, data] = packet;
        const [key, s] = data;
        if (validSnapshot(s) && s[0] === "world" && s[4] < 3)
          useDoor({ x: s[1], z: s[2], y: s[9] ?? 0 }, key);
        return;
      }
      if (packet[0] === "park") {
        const [, data] = packet;
        parked(data);
        return;
      }
      if (packet[0] === "dents") {
        const [, data] = packet;
        if (Array.isArray(data))
          for (const [car, list] of data)
            if (player.car?.id !== car && validDents(list))
              fleet.setDents(car, list, performance.now() - since < 2000);
        return;
      }
      if (packet[0] === "hit") {
        const [, data] = packet;
        if (Array.isArray(data)) fleet.struck(player.car!, data[0], data[1]);
        return;
      }
      if (packet[0] === "held") {
        const [, data] = packet;
        if (Array.isArray(data)) data.forEach(held);
        return;
      }
      if (packet[0] === "home") {
        const [, data] = packet;
        goHome(data);
        return;
      }
      if (packet[0] === "refused") {
        const [, data] = packet;
        if (refused(data)) held(data);
        return;
      }
      if (packet[0] === "yours") {
        const [, data] = packet;
        const spot = pending.get(data);
        pending.delete(data);
        if (!yours(data) && spot) fleet.parkAt(spot);
        return;
      }
      if (packet[0] === "traffic") {
        const [, data] = packet;
        traffic(data);
        return;
      }
      if (packet[0] === "buses") {
        const [, data] = packet;
        if (Array.isArray(data)) buses.hear(data);
        return;
      }
      if (packet[0] === "cut") {
        const [, data] = packet;
        if (Array.isArray(data)) sawed(data[0], data[1], 0, false, data[2]);
        return;
      }
      if (packet[0] === "cuts") {
        const [, data] = packet;
        if (Array.isArray(data))
          for (const [bay, side, age, mode] of data)
            sawed(bay, side, age, true, mode);
        return;
      }
      if (packet[0] === "parked") {
        const [, data] = packet;
        if (Array.isArray(data)) data.forEach(parked);
        return;
      }
      if (packet[0] === "count") {
        const [, data] = packet;
        count = data;
        refresh();
        return;
      }
      if (packet[0] === "where") {
        const [, data] = packet;
        far.clear();
        if (Array.isArray(data))
          for (const [who, zone, x, z, name] of data)
            if (
              who !== slot &&
              typeof zone === "string" &&
              isFinite(x) &&
              isFinite(z)
            )
              far.set(who, {
                name: cleanName(name) || playerName(who),
                zone,
                x,
                z,
              });
        return;
      }
      if (packet[0] === "gone") {
        const [, data] = packet;
        remove(data);
        return;
      }
      if (packet[0] === "hello") {
        const [, me, time, label] = packet;
        slot = me;
        since = performance.now();
        self = cleanName(label) || self;
        offset = time - performance.now();
        retries = 0;
        pending.clear();
        fleet.reset(player);
        boards.reset(player.board);
        buses.reset(slot);
        joined();
        refresh();
        send(performance.now());
        return;
      }
      const [id, data, name] = packet;
      if (
        !Number.isInteger(id) ||
        id < 0 ||
        id >= roomCapacity(room) ||
        id === slot
      )
        return;
      if (!data) {
        remove(id);
        refresh();
        return;
      }
      if (!validSnapshot(data)) return;
      const now = performance.now();
      let peer = peers.get(id);
      if (!peer) {
        peer = {
          ...new Player(),
          name: cleanName(name) || playerName(id),
          samples: [],
          zone: null,
        } as unknown as Peer;
        peers.set(id, peer);
        refresh();
      } else if (cleanName(name)) peer.name = cleanName(name);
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
      peer.board = data[4] >= 3 && data[4] <= 7;
      peer.samples.push({ at: now, data });
      if (peer.samples.length > 6) peer.samples.shift();
    }
    ws.onclose = (e: CloseEvent) => {
      if (socket !== ws) return;
      disconnect();
      if (e.code === 4001 && crowd() && shard < 63) {
        room = publicRoom(++shard);
        connect();
        return;
      }
      if (e.code === 4001 || (e.code === 1008 && e.reason === "Kicked")) {
        ended = true;
        status = e.code === 4001 ? "Room full" : "Session ended";
        refresh();
        return;
      }
      status = "Reconnecting…";
      refresh();
      timer = setTimeout(
        connect,
        Math.min(30000, 800 * 2 ** retries++) * (0.5 + Math.random()),
      );
    };
  }
  function select(key: string) {
    disconnect();
    ended = false;
    shard = 0;
    room = key || publicRoom(shard);
    retries = 0;
    count = 0;
    const hash = key ? "#room=" + key : "";
    if (location.hash !== hash)
      history.replaceState(
        null,
        "",
        location.pathname + location.search + hash,
      );
    connect();
  }
  function tick(dt: number, now: number) {
    if (slot < 0) return;
    send(now);
    const at = now - 110;
    for (const [id, p] of peers) {
      const q = p.samples;
      while (q.length > 1 && q[1].at <= at) q.shift();
      const a = q[0],
        b = q[1] || a;
      const t = clamp((at - a.at) / Math.max(1, b.at - a.at), 0, 1);
      const blend = (i: number) => {
        const from = a.data[i] as number;
        return from + ((b.data[i] as number) - from) * t;
      };
      const packet = t > 0.5 ? b.data : a.data;
      const { x: fromX, y: fromY, z: fromZ, aboard: seat } = p;
      p.x = blend(1);
      p.z = blend(2);
      p.y = (a.data[9] ?? 0) * (1 - t) + (b.data[9] ?? 0) * t;
      p.angle = a.data[3] + delta(a.data[3], b.data[3]) * t;
      // A passenger is drawn in the local copy of the vehicle, which can be
      // a moment away from the one on their own screen.
      const ride = rideOf(packet);
      if (
        ride &&
        a.data.length === b.data.length &&
        a.data[11] === b.data[11]
      ) {
        ride.x = blend(12);
        ride.y = blend(13);
        ride.z = blend(14);
        ride.heading = a.data[15] + delta(a.data[15], b.data[15]) * t;
        ride.seat = blend(16);
      }
      const carried = !!ride && carry(p, ride);
      const vehicle = carried ? ride.code : -1;
      p.aboard = ride;
      let dist = 0;
      if (p.vehicle !== vehicle) {
        const shift = [fromX - p.x, fromY - p.y, fromZ - p.z];
        p.shift =
          p.vehicle !== undefined && Math.hypot(...shift) < 3 ? shift : null;
        p.vehicle = vehicle;
      } else if (carried) dist = Math.hypot(ride.x - seat!.x, ride.z - seat!.z);
      else dist = Math.hypot(p.x - fromX, p.z - fromZ);
      if (p.shift) {
        const fade = Math.exp(-9 * dt);
        p.shift = p.shift.map((v: number) => v * fade);
        p.x += p.shift[0];
        p.y += p.shift[1];
        p.z += p.shift[2];
        if (Math.hypot(...p.shift) < 0.005) p.shift = null;
      }
      const { x, z } = p;
      p.speed = now - p.last > 450 ? 0 : blend(5);
      // Let automatic doors anticipate an approaching friend even when
      // their character is outside the current visibility radius.
      p.car = fleet?.cars[carOf(packet)] ?? null;
      p.seated = p.car ? ("driver" as Driving) : null;
      p.vx = Math.sin(p.angle) * p.speed;
      p.vz = Math.cos(p.angle) * p.speed;
      const swing = p.action === "punch";
      if (
        tickGesture(p, dt) &&
        swing &&
        p.zone === zone() &&
        now - p.started < 950 &&
        inReach(p as unknown as Player, player, walls(), 1.3) &&
        startGesture(player, "react", -p.actionSide!)
      ) {
        gesture(-2 * p.actionSide!);
        player.knock(p.x, p.z, 1.7);
        struck?.(player.hurt(25));
      }
      const range = Math.hypot(player.x - x, player.z - z, player.y - p.y);
      // Remote rigs are allocated on first sight and reused by room slot.
      if (p.zone !== zone() || range > 78 || (ride && !carried)) {
        if (p.pose) p.pose.root.visible = false;
        const rig = pool.get(id);
        if (rig?.other.car) {
          Object.assign(rig.other, { x, z, y: p.y, angle: p.angle });
          if (carOf(packet) >= 0 && p.zone === zone())
            fleet.remote(rig.other, packet[11], packet[12], packet[13], range);
          else release(rig.other);
        }
        if (rig?.other.board && rig.other.board.code !== boardOf(packet))
          dismount(rig.other);
        continue;
      }
      if (!pool.has(id)) {
        const other = new Player();
        other.remote = true;
        const actor = cast.make(a.data[10] ?? id % dyes, range < 14);
        const pose = human(scene, actor, other, []);
        pool.set(id, { pose, other, actor });
      }
      const rig = pool.get(id)!;
      if (rig.label !== p.name) {
        rig.tag?.removeFromParent();
        rig.tag?.material.map!.dispose();
        rig.tag?.material.dispose();
        rig.tag = nameTag(p.name);
        rig.label = p.name;
        rig.pose.root.add(rig.tag);
      }
      const { pose, other, tag, actor } = rig;
      const look = a.data[10] ?? id % dyes;
      actor.detail(range, look);
      actor.warm(look);
      p.pose = pose;
      pose.root.visible = true;
      other.indoor = p.zone !== "world";
      other.x = x;
      other.z = z;
      other.y = p.y;
      other.angle = p.angle;
      other.change(states[packet[4]]);
      p.state = other.state;
      other.time += dt;
      other.limp?.pull(x, z, dt);
      other.speed = p.speed;
      const riding = packet[4] >= 3 && packet[4] <= 7;
      other.ride = riding ? blend(6) : 0;
      other.jet = !riding && packet[6] >= 0.25;
      other.thrust = other.jet && packet[6] > 0.75;
      other.crouch =
        riding || other.thrust
          ? 0
          : Math.min(1, Math.max(0, (packet[6] - (other.jet ? 0.5 : 0)) / 0.2));
      other.lean = blend(7);
      other.aboard = carried ? ride : null;
      const board = boardOf(packet);
      other.item =
        packet.length === 12 && board < 0 && packet[11] < 4 ? "chainsaw" : null;
      other.sawing = (packet.length === 12 &&
        packet[11] === 3) as unknown as Cutting;
      if (packet.length === 12 && packet[11] === 4) {
        other.bending ??= {
          bay: fenceBayAt(x, z, 1.1, (b) => b.kind === "steel" && !b.bent),
          pull: 0,
        } as NonNullable<Player["bending"]>;
        if (other.bending.bay) pullBars(other, other.bending, dt);
      } else other.bending = other.bars = null;
      if (other.board && other.board.code !== board) dismount(other);
      if (board >= 0) {
        const own = boards.get(board);
        other.board ??= {
          x,
          z,
          angle: other.angle,
          code: board,
          kind: board >= bikeCode ? "bike" : undefined,
          paint: own?.paint ?? 0x294150,
        };
        // Until the rider is on it, it stays where it stood.
        const at = other.state === "mount" && own ? own : other;
        other.board.x = at.x;
        other.board.z = at.z;
        other.board.angle = at.angle;
      }
      other.action = p.action;
      other.actionSide = p.actionSide;
      other.actionTime = p.actionTime;
      other.waving = packet[8] ? 0.5 : 0;
      if (carOf(packet) >= 0 && fleet)
        fleet.remote(other, packet[11], packet[12], packet[13], range);
      else if (other.car) release(other);
      if (ride) {
        other.seated = ride.seat > 0 ? passenger : null;
        other.seatBlend = ride.seat;
      } else if (other.seated === passenger) {
        other.seated = null;
        other.seatBlend = 0;
      }
      if (!other.board) other.stride += dist / Player.strideLength(other.speed);
      pose(dt);
      const width = clamp(range * 0.108, 0.814, 3.2);
      tag!.scale.set(width, width * 0.25, 1);
    }
  }
  function menu(
    button: (label: string, fn: () => void, gold?: boolean) => void,
  ) {
    if (!room) return;
    const panel = document.getElementById("panel")!;
    const section = document.createElement("section");
    section.id = "friends";
    const summary = document.createElement("strong");
    summary.id = "party-status";
    section.append(summary);
    panel.append(section);
    if (crowd()) {
      button("Create private room", () => {
        select(crypto.randomUUID().replaceAll("-", ""));
        (panel as HTMLDialogElement).close();
      });
    } else {
      const hint = document.createElement("p");
      hint.textContent =
        "Anyone with this link can join your room and see your in-game location.";
      const input = document.createElement("input");
      input.readOnly = true;
      input.value = location.href;
      input.setAttribute("aria-label", "Room invite");
      input.onclick = () => input.select();
      section.append(hint, input);
      button(
        "Copy invite link",
        async () => {
          try {
            await navigator.clipboard.writeText(location.href);
            hint.textContent = "Invite link copied.";
          } catch {
            input.select();
            hint.textContent = "Copy the selected invite link.";
          }
        },
        true,
      );
      button("Leave private room", () => {
        select("");
        (panel as HTMLDialogElement).close();
      });
    }
    refresh();
  }
  const invite = () => {
    const key = new URLSearchParams(location.hash.slice(1)).get("room")!;
    return roomKey.test(key) ? key : "";
  };
  function rename(name: string) {
    self = cleanName(name) || self;
    if (socket) {
      disconnect();
      connect();
    }
  }
  function join(name: string) {
    self = cleanName(name) || self;
    if (!room) select(invite());
  }
  addEventListener("hashchange", () => {
    const key = invite();
    if (room && key !== room && (key || !crowd())) select(key);
  });
  addEventListener("pagehide", disconnect);
  addEventListener("pageshow", () => {
    if (room && !socket) connect();
  });
  return {
    join,
    rename,
    tick,
    peers,
    everyone: {
      *values() {
        yield* peers.values();
        for (const [id, other] of far) if (!peers.has(id)) yield other;
      },
    },
    menu,
    send,
    say,
    crowd,
    steal,
    stealTraffic,
    shunt,
    dent,
    hit,
    sendBuses,
    cut,
    openDoor,
    gesture,
    flush,
    online: () => slot >= 0,
    ready: () => slot >= 0 || ended,
    clock: () => (performance.now() + offset) / 1000,
  };
}
