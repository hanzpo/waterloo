import type {
  BendRequest,
  BusNews,
  BusesRequest,
  ChatRequest,
  CutRequest,
  DentRequest,
  FenceMode,
  GestureRequest,
  HitRequest,
  OpenRequest,
  Parked,
  PlayerState,
  ServerEvent,
  ServerMessage,
  ShuntRequest,
  SummonRequest,
  SignRequest,
  StealRequest,
  StowRequest,
  TextRequest,
  TrafficRequest,
} from "../src/protocol.ts";
import type { Env, ServerRequest, Socket, State } from "./env.ts";
import { DurableObject } from "cloudflare:workers";
import { mendTime } from "../src/fence-lines.ts";
import { signMendTime } from "../src/sign-list.ts";
import {
  canSteal,
  carOf,
  cleanChat,
  cleanName,
  inSight,
  nearest,
  playerName,
  publicKey,
  relayTick,
  rideOf,
  roomCapacity,
  states,
  validBend,
  validBuses,
  validChat,
  validCut,
  validDent,
  validDoorRequest,
  validGesture,
  validHit,
  validShunt,
  validSummon,
  validSign,
  validSnapshot,
  validSteal,
  validStow,
  validText,
  validTraffic,
  vehicleOf,
  withoutVehicle,
} from "../src/session.ts";
import { Buses } from "./buses.ts";
import { hoopsRequest, PickupRooms, type Lobby } from "./pickup.ts";
import { runCommand } from "./commands.ts";
import { Vehicles, ownerOf } from "./vehicles.ts";
import { isSpare, kindOf } from "../src/spare-cars.ts";

type Timer = ReturnType<typeof setTimeout>;
type Cut = [side: number, at: number, mode: FenceMode];
type Felled = [way: number, speed: number, at: number];
type EventData<Kind extends ServerEvent[0]> = Extract<
  ServerEvent,
  [Kind, unknown]
>[1];

export interface Client {
  known: Map<number, number>;
  version: number;
  packed: string;
  dirty: boolean;
  credit: number;
  time: number;
  events: number;
  acted: number;
  words: number;
  spoke: number;
  id: number;
  state: PlayerState | null;
  name: string;
  admin: boolean;
  // The account of a player who signed in.
  account: string | null;
  tab: string | null;
  active: number;
  joined: number;
  stole?: number;
  summoned?: number;
  sawed?: number;
  swing?: number;
  reaction?: number;
  rejected?: number;
  claim?: { id: number; until: number } | null;
  hoops?: number;
  played?: number;
  invited?: number;
  pickup?: Lobby | null;
}

// What survives while the room sleeps.
type Saved = Pick<Client, "id" | "state" | "name" | "tab"> &
  Partial<Pick<Client, "admin" | "account" | "active" | "joined">>;

interface Sender {
  ws: Socket;
  peer: Client;
  now: number;
}

const events = new Set<unknown>([
  "gesture",
  "chat",
  "text",
  "steal",
  "traffic",
  "open",
  "cut",
  "bend",
  "sign",
  "shunt",
  "summon",
  "stow",
  "dent",
  "hit",
]);
const rosterGap = 2000;
const busGap = 200;
const reach = 120;
const summonGap = 10000;

const pack = (message: ServerMessage | ServerEvent[]) =>
  JSON.stringify(message);
const apart = (a: PlayerState, b: PlayerState) =>
  Math.hypot(a[1] - b[1], a[2] - b[2]);
const longest = (message: string) =>
  /^\["(chat|text)"/.test(message)
    ? 600
    : message.startsWith('["buses"')
      ? 1600
      : 180;

function parse(message: string): unknown {
  try {
    return JSON.parse(message);
  } catch {}
  return undefined;
}

function upgrade(socket: WebSocket) {
  return new Response(null, {
    status: 101,
    webSocket: socket,
  } as ResponseInit);
}

function client(saved: Saved): Client {
  const now = Date.now();
  return {
    admin: false,
    account: null,
    active: now,
    joined: now,
    ...saved,
    known: new Map(),
    version: 0,
    packed: "",
    dirty: false,
    credit: 20,
    time: now,
    events: 20,
    acted: now,
    words: 5,
    spoke: now,
  };
}

export class CampusRoom extends DurableObject {
  declare vehicles: Vehicles;
  clients = new Map<Socket, Client>();
  key = "";
  tidied = 0;
  listed = 0;
  waiting = false;
  timer: Timer | null = null;
  buses = new Buses();
  pickup = new PickupRooms(this);
  busNews: BusNews[] = [];
  busTimer: Timer | null = null;
  busSent = 0;
  constructor(ctx: State, env: Env) {
    super(ctx, env);
    this.vehicles = new Vehicles(ctx.storage.kv);
    for (const ws of ctx.getWebSockets()) {
      const { key, ...saved }: Saved & { key: string } =
        ws.deserializeAttachment();
      this.key = key;
      this.clients.set(ws, client(saved));
    }
    // After a wake, assume each client still shows everyone in sight. The
    // next relay sends them fresh states and drops the extras.
    for (const a of this.clients.values())
      for (const b of this.clients.values())
        if (a !== b && b.state && this.near(a, b)) a.known.set(b.id, -1);
  }
  near(a: Client, b: Client) {
    return !publicKey.test(this.key) || inSight(a.state, b.state);
  }

  post(target: Socket, message: string | ServerMessage | ServerEvent[]) {
    if (target.readyState !== 1) return;
    try {
      target.send(typeof message === "string" ? message : pack(message));
    } catch {
      target.close(1011, "Connection lost");
    }
  }
  tell(packet: ServerMessage, except?: Socket) {
    const message = pack(packet);
    for (const target of this.clients.keys())
      if (target !== except) this.post(target, message);
  }
  watchers(source: Socket, peer: Client) {
    return Array.from(this.clients).filter(
      ([target, other]) => target !== source && other.known.has(peer.id),
    );
  }
  tellWatchers({ ws, peer }: Pick<Sender, "ws" | "peer">, packet: ServerEvent) {
    const message = pack(packet);
    for (const [target] of this.watchers(ws, peer)) this.post(target, message);
  }
  census() {
    this.tell(["count", this.clients.size]);
  }
  // Public rooms only relay nearby players. Everyone still gets a coarse
  // list of where the rest are, for the map.
  roster(now: number) {
    if (!publicKey.test(this.key)) return;
    if (now - this.listed < rosterGap) {
      if (!this.waiting) {
        this.waiting = true;
        void this.ctx.storage.setAlarm(this.listed + rosterGap);
      }
      return;
    }
    this.listed = now;
    const list: EventData<"where"> = [];
    for (const { id, state, name } of this.clients.values())
      if (state)
        list.push([
          id,
          state[0],
          Math.round(state[1]),
          Math.round(state[2]),
          name,
        ]);
    this.tell(["where", list]);
  }
  // An empty room keeps its cars and fences long enough for a dropped
  // player to come back to them.
  alarm() {
    this.waiting = false;
    if (this.clients.size) this.roster(Date.now());
    else {
      this.vehicles.clear();
      void this.ctx.storage.deleteAll();
    }
  }

  attach(ws: Socket, peer: Client) {
    const { id, state, name, admin, account, tab, active, joined } = peer;
    const saved: Saved = {
      id,
      state,
      name,
      admin,
      account,
      tab,
      active,
      joined,
    };
    ws.serializeAttachment({ key: this.key, ...saved });
  }
  note(kind: string, peer: Pick<Client, "id" | "name">, text?: string) {
    this.ctx.waitUntil(
      this.ctx.exports.Admin.getByName("admin")
        .record({
          at: Date.now(),
          room: this.key,
          kind,
          player: peer.id,
          name: peer.name,
          text,
        })
        .catch(() => {}),
    );
  }
  players() {
    const now = Date.now();
    return Array.from(
      this.clients.values(),
      ({ id, name, admin, joined, active, state }) => ({
        room: this.key,
        id,
        name,
        admin,
        joined,
        idle: now - active,
        zone: state?.[0] ?? null,
        x: state ? Math.round(state[1]) : null,
        z: state ? Math.round(state[2]) : null,
        doing: state && (carOf(state) >= 0 ? "drive" : states[state[4]]),
      }),
    );
  }
  named(id: number, name: string) {
    for (const entry of this.clients)
      if (entry[1].id === id && entry[1].name === name) return entry;
    return undefined;
  }
  // Undefined if that player is not here, and null for a guest.
  accountOf(id: number, name: string) {
    return this.named(id, name)?.[1].account;
  }
  paid(account: string, from: string, amount: number) {
    for (const [ws, peer] of this.clients)
      if (peer.account === account) this.post(ws, ["paid", [from, amount]]);
  }
  reject(peer: Client, reason: string, message: string) {
    peer.rejected = (peer.rejected ?? 0) + 1;
    if (peer.rejected <= 3)
      console.log(
        JSON.stringify({
          rejected: reason,
          room: this.key,
          player: peer.id,
          message: String(message).slice(0, 300),
        }),
      );
  }
  dismiss(ws: Socket, peer: Client) {
    this.note("kick", peer);
    ws.close(1008, "Kicked");
    this.webSocketClose(ws);
  }
  kick(id: number) {
    for (const [ws, peer] of this.clients)
      if (peer.id === id) {
        this.dismiss(ws, peer);
        return true;
      }
    return false;
  }

  async fetch(request: ServerRequest) {
    const { searchParams } = new URL(request.url);
    this.key = searchParams.get("room")!;
    const pair = new WebSocketPair(),
      ws = pair[1];
    const tab = searchParams.get("tab");
    // A dropped connection can stay open here after the player is back.
    if (tab)
      for (const [old, peer] of this.clients)
        if (peer.tab === tab) {
          old.close(1000, "Replaced");
          this.webSocketClose(old);
        }
    const used = new Set(Array.from(this.clients.values(), (c) => c.id));
    let id = 0;
    while (used.has(id)) id++;
    if (id >= roomCapacity(this.key)) {
      ws.accept();
      ws.close(4001, "Room full");
      return upgrade(pair[0]);
    }
    this.ctx.acceptWebSocket(ws);
    const now = Date.now();
    this.tidied = 0;
    this.tidy(now);
    const { held, parked } = this.vehicles.list(
      [...this.clients.values()],
      now,
    );
    const peer = client({
      id,
      tab,
      state: null,
      name: cleanName(searchParams.get("name")) || playerName(id),
      admin: request.headers.get("x-admin") === "1",
      account: request.headers.get("x-account"),
    });
    this.clients.set(ws, peer);
    this.attach(ws, peer);
    this.note("join", peer);
    this.tell(["joined", [id, peer.name]], ws);
    this.post(ws, [
      ["hello", id, now, peer.name],
      ["parked", parked],
      ["held", held],
      ["dents", [...this.vehicles.dents]],
      ["styles", this.vehicles.styled(peer)],
      ["cuts", this.cuts(now)],
      ["signs", this.signs(now)],
      ["buses", this.buses.list(now)],
    ]);
    this.census();
    this.pickup.refresh();
    return upgrade(pair[0]);
  }
  webSocketClose(ws: Socket) {
    const peer = this.clients.get(ws);
    if (!peer) return;
    this.note("leave", peer);
    const gone = pack([peer.id, null]);
    for (const [target, other] of this.watchers(ws, peer)) {
      other.known.delete(peer.id);
      this.post(target, gone);
    }
    this.clients.delete(ws);
    // The next guest can get this number.
    if (!peer.account)
      for (const id of this.vehicles.carsOf(ownerOf(peer)))
        if (this.vehicles.stowed.has(id)) this.sendHome(id);
    this.pickup.leave(ws, peer);
    this.pickup.refresh();
    this.tell(["left", [peer.id, peer.name]]);
    if (vehicleOf(peer.state) >= 0) this.park(peer.state!);
    this.shareBuses([peer.id, Date.now() / 1000, this.buses.leave(peer.id)]);
    if (this.clients.size) this.schedule();
    else {
      this.waiting = false;
      void this.ctx.storage.setAlarm(Date.now() + mendTime * 1000);
    }
    this.census();
  }
  webSocketError(ws: Socket) {
    this.webSocketClose(ws);
  }

  webSocketMessage(ws: Socket, message: string) {
    const peer = this.clients.get(ws);
    if (!peer) return;
    const now = Date.now();
    peer.credit = Math.min(20, peer.credit + (now - peer.time) * 0.018) - 1;
    peer.time = now;
    if (typeof message !== "string" || message.length > longest(message))
      return this.reject(peer, "Invalid packet", message);
    // Close only a client that keeps flooding.
    if (peer.credit < -2000) return ws.close(1008, "Too many packets");
    const packet = parse(message),
      sender = { ws, peer, now };
    if (hoopsRequest(packet)) {
      const credit = (peer.hoops ?? 25) + (now - (peer.played ?? now)) * 0.025;
      peer.hoops = Math.min(25, credit) - 1;
      peer.played = now;
      if (peer.hoops < 0 && packet[1] !== "leave") return;
      peer.active = now;
      return this.pickup.message(ws, peer, packet, now);
    }
    if (peer.pickup && !validChat(packet)) return;
    if (validBuses(packet, peer.state)) return this.late(sender, packet);
    // A stalled connection can deliver a burst. The newest state always
    // counts. Only events have an allowance.
    if (Array.isArray(packet) && events.has(packet[0]) && packet.length < 6) {
      peer.events = Math.min(20, peer.events + (now - peer.acted) * 0.018) - 1;
      peer.acted = now;
      if (peer.events >= 0) this.act(sender, packet);
      return;
    }
    if (validSnapshot(packet)) this.move(sender, packet);
    else this.reject(peer, "Invalid state", message);
  }
  act(sender: Sender, packet: unknown) {
    const { state } = sender.peer;
    if (validGesture(packet, state)) this.gesture(sender, packet);
    else if (validChat(packet)) this.chat(sender, packet);
    else if (validText(packet)) this.text(sender, packet);
    else if (validSteal(packet, state)) this.steal(sender, packet);
    else if (validTraffic(packet, state)) this.stealTraffic(sender, packet);
    else if (validShunt(packet, state)) this.shunt(sender, packet);
    else if (validSummon(packet, state)) this.summon(sender, packet);
    else if (validStow(packet, state)) this.stow(sender, packet);
    else if (validDent(packet, state)) this.dent(sender, packet);
    else if (validHit(packet, state)) this.hit(sender, packet);
    else if (validCut(packet, state)) this.cut(sender, packet);
    else if (validBend(packet, state)) this.bend(sender, packet);
    else if (validSign(packet, state)) this.sign(sender, packet);
    else if (validDoorRequest(packet, state)) this.open(sender, packet);
  }

  move({ ws, peer, now }: Sender, state: PlayerState) {
    const next = this.board(ws, peer, state, now);
    if (
      !peer.state ||
      peer.state[0] !== next[0] ||
      apart(peer.state, next) > 0.05 ||
      peer.state[3] !== next[3]
    )
      peer.active = now;
    peer.state = next;
    this.changed(peer);
    this.roster(now);
    this.tidy(now);
  }
  // A state can only put a player in a vehicle that nobody else has.
  board(ws: Socket, peer: Client, state: PlayerState, now: number) {
    const had = vehicleOf(peer.state),
      want = vehicleOf(state);
    if (want === had) return state;
    const refused =
      want >= 0 &&
      (this.taken(want, peer, now) || this.vehicles.lockedFor(want, peer));
    if (refused) this.post(ws, ["refused", want]);
    if (had >= 0) this.park(peer.state!);
    if (refused) return withoutVehicle(state);
    if (want >= 0) {
      peer.claim = null;
      this.vehicles.start(want, state, now);
      this.takeOut(want, peer, now);
      this.tell(["held", [want]], ws);
    }
    return state;
  }
  taken(id: number, peer: Client | null, now: number) {
    return this.vehicles.taken(id, peer, this.clients.values(), now);
  }
  park(state: PlayerState) {
    this.tell(["park", this.vehicles.leave(state, Date.now())]);
  }
  tidy(now: number) {
    if (now - this.tidied < 5000) return;
    this.tidied = now;
    for (const id of this.vehicles.tidy([...this.clients.values()], now))
      this.tell(["home", id]);
  }

  changed(peer: Client) {
    peer.version++;
    peer.packed = "";
    peer.dirty = true;
    this.schedule();
  }
  schedule() {
    this.timer ??= setTimeout(() => this.relay(), relayTick);
  }
  // Moves are merged and sent once a tick, one frame per client, so a full
  // shard costs one send per player per tick instead of one per pair.
  relay() {
    this.timer = null;
    const live: Client[] = [];
    for (const [ws, peer] of this.clients) {
      if (!peer.state) continue;
      live.push(peer);
      if (!peer.dirty) continue;
      peer.dirty = false;
      this.attach(ws, peer);
    }
    const crowd = publicKey.test(this.key);
    for (const [target, me] of this.clients) {
      if (!me.state) continue;
      const shown = crowd
        ? nearest(me, live)
        : live.filter((other) => other !== me);
      if (crowd && me.pickup?.game)
        for (const { peer } of me.pickup.members)
          if (peer !== me && !shown.includes(peer)) shown.push(peer);
      const news = this.news(me, shown);
      if (news.length) this.post(target, "[" + news.join(",") + "]");
    }
  }
  news(me: Client, shown: Client[]) {
    const parts: string[] = [],
      keep = new Set<number>();
    for (const other of shown) {
      keep.add(other.id);
      const sent = me.known.get(other.id);
      if (sent === other.version) continue;
      other.packed ||= JSON.stringify(other.state);
      parts.push(
        sent === undefined
          ? `[${other.id},${other.packed},${JSON.stringify(other.name)}]`
          : `[${other.id},${other.packed}]`,
      );
      me.known.set(other.id, other.version);
    }
    for (const id of me.known.keys())
      if (!keep.has(id)) {
        me.known.delete(id);
        parts.push(`["gone",${id}]`);
      }
    return parts;
  }

  late({ peer, now }: Sender, [, clock, list]: BusesRequest) {
    const riding = (id: number, code: number) => {
      for (const other of this.clients.values())
        if (other.id === id) return rideOf(other.state)?.code === code;
      return false;
    };
    this.shareBuses([
      peer.id,
      Math.abs(clock - now / 1000) < 3 ? clock : now / 1000,
      this.buses.report(peer.id, clock, list, now, riding),
    ]);
  }
  // Bus reports from everyone go out together, at most five times a second.
  shareBuses(report: BusNews) {
    if (!report[2].length) return;
    this.busNews.push(report);
    this.busTimer ??= setTimeout(
      () => {
        this.busTimer = null;
        this.busSent = Date.now();
        this.tell(["buses", this.busNews.splice(0)]);
      },
      Math.max(0, this.busSent + busGap - Date.now()),
    );
  }

  gesture({ ws, peer, now }: Sender, [, hand]: GestureRequest) {
    const kind = Math.abs(hand) === 2 ? "reaction" : "swing";
    if (now - (peer[kind] ?? 0) <= 520) return;
    peer[kind] = now;
    this.tellWatchers({ ws, peer }, ["gesture", [peer.id, hand]]);
  }
  open({ ws, peer }: Sender, [, door]: OpenRequest) {
    this.tellWatchers({ ws, peer }, ["open", [door, peer.state!]]);
  }
  chat({ ws, peer, now }: Sender, [, line]: ChatRequest) {
    peer.active = now;
    const text = cleanChat(line);
    if (peer.admin && text.startsWith("/")) {
      this.note("command", peer, text);
      const others = [...this.clients].filter(([target]) => target !== ws);
      // Replies reach only the admin who typed the command.
      this.post(ws, [
        "chat",
        [
          -1,
          "Admin",
          runCommand(text, others, now, (target, other) =>
            this.dismiss(target, other),
          ),
        ],
      ]);
      return;
    }
    if (!this.maySpeak(peer, now)) return;
    this.note("chat", peer, text);
    this.tell(["chat", [peer.id, peer.name, text]], ws);
  }
  maySpeak(peer: Client, now: number) {
    peer.words = Math.min(5, peer.words + (now - peer.spoke) / 2000);
    peer.spoke = now;
    if (peer.words < 1) return false;
    peer.words--;
    return true;
  }
  // The name guards against a new player who took the slot of the last one.
  text({ ws, peer, now }: Sender, [, to, name, line]: TextRequest) {
    peer.active = now;
    const target = this.maySpeak(peer, now) && this.named(to, name);
    if (target)
      this.post(target[0], ["text", [peer.id, peer.name, cleanChat(line)]]);
    else this.post(ws, ["missed", name]);
  }

  steal({ ws, peer, now }: Sender, [, id]: StealRequest) {
    if (now - (peer.stole ?? 0) < 1000) return;
    peer.stole = now;
    if (this.vehicles.lockedFor(id, peer))
      return this.post(ws, ["refused", id]);
    for (const [target, other] of this.clients) {
      if (other === peer || !canSteal(peer.state, other.state, id)) continue;
      this.park(other.state!);
      other.state = withoutVehicle(other.state!);
      this.changed(other);
      this.vehicles.claim(peer, id, now);
      this.post(target, ["stolen", [peer.id, id]]);
      this.post(ws, ["yours", id]);
      return;
    }
    this.post(ws, ["refused", id]);
  }
  stealTraffic(
    { ws, peer, now }: Sender,
    [, vehicle, id, x, z]: TrafficRequest,
  ) {
    if (this.taken(id, peer, now)) return this.post(ws, ["refused", id]);
    this.vehicles.claim(peer, id, now);
    this.vehicles.start(id, peer.state!, now, [x, z]);
    if (vehicle >= 0) this.tell(["traffic", vehicle], ws);
  }
  shunt({ ws, peer, now }: Sender, [, spot, home]: ShuntRequest) {
    const [id] = spot;
    if (carOf(peer.state) === id || this.taken(id, peer, now)) return;
    const [, x, z] = this.vehicles.records.get(id) ?? [id, ...home];
    if (Math.hypot(x - peer.state![1], z - peer.state![2]) > reach) return;
    this.tell(["park", this.vehicles.move(spot, now, home)], ws);
  }
  // A player has one own car out at a time, next to the ones at home. Taking
  // another sends the last one home.
  takeOut(id: number, peer: Client, now: number) {
    const owner = ownerOf(peer);
    this.vehicles.unstow(id);
    if (!isSpare(id) || this.vehicles.owners.get(id) !== owner) return;
    for (const last of this.vehicles.carsOf(owner))
      if (
        last !== id &&
        !this.vehicles.stowed.has(last) &&
        !this.taken(last, null, now)
      )
        this.sendHome(last);
  }
  sendHome(id: number) {
    if (this.vehicles.retire(id)) this.tell(["home", id]);
  }
  stow({ ws, peer, now }: Sender, [, spot, home, style]: StowRequest) {
    const [id] = spot,
      { vehicles } = this,
      owner = ownerOf(peer);
    if (this.taken(id, null, now) || !vehicles.mayStow(id, owner)) {
      const record = vehicles.records.get(id),
        worn = vehicles.styles.get(id);
      this.post(ws, ["home", id]);
      if (worn) this.post(ws, ["styles", [[id, worn, 0]]]);
      if (record && !this.taken(id, null, now))
        this.post(ws, ["park", record.slice(0, 5) as Parked]);
      return;
    }
    for (const last of vehicles.carsOf(owner))
      if (last !== id && kindOf(last) === kindOf(id)) this.sendHome(last);
    vehicles.own(id, owner, style);
    vehicles.stow(id);
    this.tell(["styles", [[id, style, 0]]], ws);
    this.tell(["park", vehicles.move(spot, now, home)], ws);
  }
  summon({ ws, peer, now }: Sender, [, spot, home, style]: SummonRequest) {
    const [id] = spot,
      spare = isSpare(id),
      owner = ownerOf(peer),
      mine = this.vehicles.owners.get(id) === owner;
    if (now - (peer.summoned ?? 0) < summonGap) return;
    if (
      this.taken(id, peer, now) ||
      this.vehicles.lockedFor(id, peer) ||
      (spare && !mine && this.vehicles.records.has(id))
    )
      return this.post(ws, ["refused", id]);
    peer.summoned = now;
    if (spare && style) {
      this.vehicles.own(id, owner, style);
      this.takeOut(id, peer, now);
      this.post(ws, ["styles", [[id, style, 1]]]);
      this.tell(["styles", [[id, style, 0]]], ws);
    }
    this.tell(["park", this.vehicles.move(spot, now, home)]);
  }
  dent({ ws, peer, now }: Sender, [, id, dents]: DentRequest) {
    if (carOf(peer.state) !== id) {
      const record = this.vehicles.records.get(id);
      if (!record || this.taken(id, peer, now)) return;
      const [, x, z] = record;
      if (Math.hypot(x - peer.state![1], z - peer.state![2]) >= reach) return;
    }
    if (this.vehicles.damage(id, dents))
      this.tell(["dents", [[id, dents]]], ws);
  }
  hit({ peer }: Sender, [, id, blow]: HitRequest) {
    for (const [target, other] of this.clients)
      if (
        other !== peer &&
        carOf(other.state) === id &&
        apart(other.state!, peer.state!) < 20
      )
        this.post(target, ["hit", [carOf(peer.state), blow]]);
  }

  cuts(now: number) {
    const { kv } = this.ctx.storage;
    const cuts: EventData<"cuts"> = [];
    for (const [key, [side, at, mode]] of [
      ...kv.list<Cut>({ prefix: "cut:" }),
    ]) {
      const age = (now - at) / 1000;
      if (age < mendTime) cuts.push([key.slice(4), side, age, mode]);
      else kv.delete(key);
    }
    return cuts;
  }
  // One player cuts or bends at most one bay in this time.
  fenced(peer: Client, now: number) {
    if (now - (peer.sawed ?? 0) < 1500) return false;
    peer.sawed = now;
    return true;
  }
  cut({ ws, peer, now }: Sender, [, bay, side]: CutRequest) {
    if (!this.fenced(peer, now)) return;
    this.ctx.storage.kv.put<Cut>("cut:" + bay, [side, now, "cut"]);
    this.tell(["cut", [bay, side, "cut"]], ws);
  }
  bend({ ws, peer, now }: Sender, [, bay]: BendRequest) {
    if (!this.fenced(peer, now)) return;
    const { kv } = this.ctx.storage,
      old = kv.get<Cut>("cut:" + bay);
    if (old && (now - old[1]) / 1000 < mendTime) return;
    kv.put<Cut>("cut:" + bay, [0, now, "bend"]);
    this.tell(["cut", [bay, 0, "bend"]], ws);
  }

  signs(now: number) {
    const { kv } = this.ctx.storage;
    const fallen: EventData<"signs"> = [];
    for (const [key, [way, speed, at]] of [
      ...kv.list<Felled>({ prefix: "sign:" }),
    ]) {
      const age = (now - at) / 1000;
      if (age < signMendTime) fallen.push([key.slice(5), way, speed, age]);
      else kv.delete(key);
    }
    return fallen;
  }
  sign({ ws, now }: Sender, [, id, way, speed]: SignRequest) {
    const { kv } = this.ctx.storage,
      old = kv.get<Felled>("sign:" + id);
    if (old && (now - old[2]) / 1000 < signMendTime) return;
    kv.put<Felled>("sign:" + id, [way, speed, now]);
    this.tell(["sign", [id, way, speed]], ws);
  }
}
