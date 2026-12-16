import type { SqlStorage } from "@cloudflare/workers-types";
import type { AccountRequest, AccountProfile } from "../src/account.ts";
import type {
  BusNews,
  FenceMode,
  PlayerState,
  ServerEvent,
  ServerMessage,
} from "../src/protocol.ts";
import type { Context, Env, ServerRequest, Socket, State } from "./env.ts";
import { DurableObject } from "cloudflare:workers";
import {
  roomKey,
  publicKey,
  roomCapacity,
  inSight,
  cleanName,
  playerName,
  validSnapshot,
  validDoorRequest,
  validGesture,
  validChat,
  cleanChat,
  validSteal,
  validTraffic,
  validShunt,
  validDent,
  validHit,
  validCut,
  validBend,
  canSteal,
  validBuses,
  rideOf,
  carOf,
  vehicleOf,
  withoutVehicle,
  nearest,
  relayTick,
  states,
} from "../src/session.ts";
import { Buses } from "./buses.ts";
import { Vehicles } from "./vehicles.ts";
import { updateAccount } from "../src/account.ts";
import { cents } from "../src/economy.ts";
import { mendTime } from "../src/fence-lines.ts";
import { findUser, getUser, handleAuth } from "./hanzpo-auth.ts";
import { adminPage } from "./admin-page.ts";

const pack = (message: ServerMessage) => JSON.stringify(message);
const events = new Set<unknown>([
  "gesture",
  "chat",
  "steal",
  "traffic",
  "open",
  "cut",
  "bend",
  "shunt",
  "dent",
  "hit",
]);
const json = (data: object | null, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });

async function account(request: ServerRequest, env: Env, ctx: Context) {
  let user: Awaited<ReturnType<typeof findUser>>;
  try {
    user = await findUser(request, env.DEV_EMAIL);
  } catch {
    return json({ error: "Could not check your sign-in" }, 503);
  }
  if (request.method === "GET") {
    if (!user) return json({ signedIn: false });
    const profile = await ctx.exports.Profile.getByName(user.sub).load();
    return json({ signedIn: true, email: user.email, profile });
  }
  if (request.method !== "POST") return new Response(null, { status: 405 });
  if (!user) return json({ error: "Sign in first" }, 401);
  if (request.headers.get("Origin") !== new URL(request.url).origin)
    return new Response(null, { status: 403 });
  const text = await request.text();
  if (text.length > 4096) return new Response(null, { status: 413 });
  let input: AccountRequest;
  try {
    input = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const result = await ctx.exports.Profile.getByName(user.sub).save(input);
  return json(result, result && "error" in result ? 409 : 200);
}

async function telemetry(request: ServerRequest) {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const text = await request.text();
  if (text.length > 16384) return new Response(null, { status: 413 });
  let event: Record<string, unknown>;
  try {
    event = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!event || typeof event !== "object" || Array.isArray(event))
    return new Response(null, { status: 400 });
  console.log(
    JSON.stringify({
      telemetry: event.type,
      ...event,
      browser: request.headers.get("User-Agent")?.slice(0, 200),
      colo: request.cf?.colo,
    }),
  );
  return new Response(null, { status: 204 });
}

const requestId = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

// One per account, and the only writer of its balance.
export class Profile extends DurableObject {
  declare sql: SqlStorage;
  constructor(ctx: State, env: Env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY, at INTEGER NOT NULL, kind TEXT NOT NULL,
      item TEXT, cents INTEGER NOT NULL, balance INTEGER NOT NULL)`);
  }
  load() {
    return this.ctx.storage.kv.get<AccountProfile>("profile") ?? null;
  }
  save(input: AccountRequest) {
    const saved = this.load();
    if (input?.action) {
      if (!requestId.test(input.id!))
        return { error: "Unknown transaction", profile: saved };
      if (
        this.sql.exec("SELECT 1 FROM payments WHERE id = ?", input.id).toArray()
          .length
      )
        return saved;
    }
    const now = Date.now();
    const { profile, entry, error } = updateAccount(saved, input, now);
    if (!profile) return { error, profile: saved };
    if (profile === saved) return saved;
    profile.at = now;
    const balance = cents(profile.money);
    this.ctx.storage.transactionSync(() => {
      this.ctx.storage.kv.put("profile", profile);
      const opening = balance - (entry?.cents ?? 0);
      this.sql.exec(
        `INSERT INTO payments SELECT 'opening', ?, 'opening', NULL, ?, ?
          WHERE NOT EXISTS (SELECT 1 FROM payments)`,
        now,
        opening,
        opening,
      );
      if (entry)
        this.sql.exec(
          "INSERT INTO payments VALUES (?, ?, ?, ?, ?, ?)",
          input.id,
          now,
          entry.kind,
          entry.item,
          entry.cents,
          balance,
        );
    });
    return profile;
  }
}

const isAdmin = (user: { email: string } | null) =>
  user?.email?.toLowerCase() === "hanznathanpo@gmail.com";

async function admin(request: ServerRequest, env: Env, ctx: Context) {
  const url = new URL(request.url);
  const user = await getUser(request, env.DEV_EMAIL);
  if (!user && url.pathname === "/admin")
    return Response.redirect(
      "https://auth.hanzpo.com/login?" +
        new URLSearchParams({ return: url.origin + "/admin" }),
      302,
    );
  if (!isAdmin(user)) return new Response("Not found", { status: 404 });
  const log = ctx.exports.Admin.getByName("admin");
  if (url.pathname === "/admin")
    return new Response(adminPage, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  if (url.pathname === "/admin/data") {
    const before = Number(url.searchParams.get("before")) || Infinity;
    const [events, rooms] = await Promise.all([
      log.history(before),
      log.rooms(Date.now() - 86400000),
    ]);
    const players = (
      await Promise.all(
        rooms.map((key) =>
          ctx.exports.CampusRoom.getByName(key)
            .players()
            .catch(() => []),
        ),
      )
    ).flat();
    return json({ now: Date.now(), players, events });
  }
  if (url.pathname === "/admin/kick" && request.method === "POST") {
    if (request.headers.get("Origin") !== url.origin)
      return new Response(null, { status: 403 });
    const { room, id } = await request.json().catch(() => ({}));
    if ((!roomKey.test(room) && !publicKey.test(room)) || !Number.isInteger(id))
      return new Response(null, { status: 400 });
    return json({
      kicked: await ctx.exports.CampusRoom.getByName(room).kick(id),
    });
  }
  return new Response("Not found", { status: 404 });
}

export class Admin extends DurableObject {
  declare sql: SqlStorage;
  constructor(ctx: State, env: Env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS events (
      at INTEGER, room TEXT, kind TEXT, player INTEGER, name TEXT, text TEXT)`);
    this.sql.exec("CREATE INDEX IF NOT EXISTS events_at ON events (at)");
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS rooms (key TEXT PRIMARY KEY, seen INTEGER)",
    );
  }
  record({
    at,
    room,
    kind,
    player,
    name,
    text = "",
  }: {
    at: number;
    room: string;
    kind: string;
    player: number;
    name: string;
    text?: string;
  }) {
    this.sql.exec(
      "INSERT INTO events VALUES (?, ?, ?, ?, ?, ?)",
      at,
      room,
      kind,
      player,
      name,
      text,
    );
    this.sql.exec(
      "INSERT INTO rooms VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET seen = excluded.seen",
      room,
      at,
    );
    if (Math.random() < 0.01)
      this.sql.exec("DELETE FROM events WHERE at < ?", at - 90 * 86400000);
  }
  history(before: number) {
    return this.sql
      .exec(
        "SELECT * FROM events WHERE at < ? ORDER BY at DESC LIMIT 500",
        Number.isFinite(before) ? before : Number.MAX_SAFE_INTEGER,
      )
      .toArray();
  }
  rooms(since: number) {
    return this.sql
      .exec<{ key: string }>("SELECT key FROM rooms WHERE seen >= ?", since)
      .toArray()
      .map((row) => row.key);
  }
}

export default {
  async fetch(request: ServerRequest, env: Env, ctx: Context) {
    const url = new URL(request.url);
    const auth = await handleAuth(request);
    if (auth) return auth;
    if (url.pathname === "/account") return account(request, env, ctx);
    if (url.pathname === "/telemetry") return telemetry(request);
    if (url.pathname === "/admin" || url.pathname.startsWith("/admin/"))
      return admin(request, env, ctx);
    if (url.pathname !== "/session")
      return new Response("Not found", { status: 404 });
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
      return new Response(null, { status: 426 });
    if (request.headers.get("Origin") !== url.origin)
      return new Response(null, { status: 403 });
    const key = url.searchParams.get("room") || "";
    if (!roomKey.test(key) && !publicKey.test(key))
      return new Response(null, { status: 400 });
    const headers = new Headers(request.headers);
    headers.delete("x-admin");
    if (isAdmin(await getUser(request, env.DEV_EMAIL)))
      headers.set("x-admin", "1");
    return ctx.exports.CampusRoom.getByName(key).fetch(
      new Request(request, { headers }),
    );
  },
};

type Timer = ReturnType<typeof setTimeout>;
type Cut = [side: number, at: number, mode: FenceMode];
type EventData<Kind extends ServerEvent[0]> = Extract<
  ServerEvent,
  [Kind, unknown]
>[1];

export class CampusRoom extends DurableObject {
  declare vehicles: Vehicles;
  declare tidied?: number;
  clients = new Map<Socket, Client>();
  key = "";
  listed = 0;
  waiting = false;
  timer: Timer | null = null;
  buses = new Buses();
  busNews: BusNews[] = [];
  busTimer: Timer | null = null;
  busSent = 0;
  constructor(ctx: State, env: Env) {
    super(ctx, env);
    this.vehicles = new Vehicles(ctx.storage.kv);
    for (const ws of ctx.getWebSockets()) {
      const { key, ...saved } = ws.deserializeAttachment();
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
      target.send(
        typeof message === "string" ? message : JSON.stringify(message),
      );
    } catch {
      target.close(1011, "Connection lost");
    }
  }
  census() {
    const message = pack(["count", this.clients.size]);
    for (const target of this.clients.keys()) this.post(target, message);
  }
  announce(
    source: Socket,
    kind: "joined" | "left",
    peer: { id: number; name: string },
  ) {
    const message = pack([kind, [peer.id, peer.name]]);
    for (const target of this.clients.keys())
      if (target !== source) this.post(target, message);
  }
  // Public rooms only relay nearby players. Everyone still gets a coarse
  // list of where the rest are, for the map.
  roster(now: number) {
    if (!publicKey.test(this.key)) return;
    if (now - this.listed < 2000) {
      if (!this.waiting) {
        this.waiting = true;
        this.ctx.storage.setAlarm(this.listed + 2000);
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
    const message = pack(["where", list]);
    for (const target of this.clients.keys()) this.post(target, message);
  }
  // An empty room keeps its cars and fences long enough for a dropped
  // player to come back to them.
  alarm() {
    this.waiting = false;
    if (this.clients.size) this.roster(Date.now());
    else {
      this.vehicles.clear();
      this.ctx.storage.deleteAll();
    }
  }
  attach(ws: Socket, peer: Client) {
    const { id, state, name, admin, tab, active, joined } = peer;
    ws.serializeAttachment({
      key: this.key,
      id,
      state,
      name,
      admin,
      tab,
      active,
      joined,
    });
  }
  note(kind: string, peer: { id: number; name: string }, text?: string) {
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
    return Array.from(this.clients.values(), (p) => ({
      room: this.key,
      id: p.id,
      name: p.name,
      admin: p.admin,
      joined: p.joined,
      idle: now - p.active,
      zone: p.state?.[0] ?? null,
      x: p.state ? Math.round(p.state[1]) : null,
      z: p.state ? Math.round(p.state[2]) : null,
      doing: p.state
        ? carOf(p.state) >= 0
          ? "drive"
          : states[p.state[4]]
        : null,
    }));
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
  kick(id: number) {
    for (const [ws, peer] of this.clients)
      if (peer.id === id) {
        this.note("kick", peer);
        ws.close(1008, "Kicked");
        this.webSocketClose(ws);
        return true;
      }
    return false;
  }
  tell(packet: ServerEvent, except?: Socket) {
    const message = pack(packet);
    for (const target of this.clients.keys())
      if (target !== except) this.post(target, message);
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
      Math.max(0, this.busSent + 200 - Date.now()),
    );
  }
  park(state: PlayerState) {
    this.tell(["park", this.vehicles.leave(state, Date.now())]);
  }
  tidy(now: number) {
    if (now - (this.tidied ?? 0) < 5000) return;
    this.tidied = now;
    for (const id of this.vehicles.tidy([...this.clients.values()], now))
      this.tell(["home", id]);
  }
  // A state can only put a player in a vehicle that nobody else has.
  board(ws: Socket, peer: Client, state: PlayerState, now: number) {
    const had = vehicleOf(peer.state);
    let want = vehicleOf(state);
    if (want === had) return state;
    if (
      want >= 0 &&
      this.vehicles.taken(want, peer, this.clients.values(), now)
    ) {
      this.post(ws, ["refused", want]);
      state = withoutVehicle(state);
      want = -1;
    }
    if (had >= 0) this.park(peer.state!);
    if (want >= 0) {
      peer.claim = null;
      this.vehicles.start(want, state, now);
      this.tell(["held", [want]], ws);
    }
    return state;
  }
  async fetch(request: ServerRequest) {
    const url = new URL(request.url);
    this.key = url.searchParams.get("room")!;
    const pair = new WebSocketPair(),
      ws = pair[1];
    const tab = url.searchParams.get("tab");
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
      return new Response(null, {
        status: 101,
        webSocket: pair[0],
      } as ResponseInit);
    }
    const name = cleanName(url.searchParams.get("name")!) || playerName(id);
    const admin = request.headers.get("x-admin") === "1";
    this.ctx.acceptWebSocket(ws);
    const now = Date.now();
    this.tidied = 0;
    this.tidy(now);
    const { held, parked } = this.vehicles.list(
      [...this.clients.values()],
      now,
    );
    const peer = client({ id, state: null, name, admin, tab });
    this.clients.set(ws, peer);
    this.attach(ws, peer);
    this.note("join", { id, name });
    this.announce(ws, "joined", { id, name });
    const { kv } = this.ctx.storage;
    const cuts: EventData<"cuts"> = [];
    for (const [key, [side, at, mode]] of [
      ...kv.list<Cut>({ prefix: "cut:" }),
    ]) {
      const age = (now - at) / 1000;
      if (age < mendTime) cuts.push([key.slice(4), side, age, mode]);
      else kv.delete(key);
    }
    this.post(ws, [
      ["hello", id, now, name],
      ["parked", parked],
      ["held", held],
      ["dents", [...this.vehicles.dents]],
      ["cuts", cuts],
      ["buses", this.buses.list(now)],
    ]);
    this.census();
    return new Response(null, {
      status: 101,
      webSocket: pair[0],
    } as ResponseInit);
  }
  watchers(source: Socket, peer: Client) {
    return Array.from(this.clients).filter(
      ([target, other]) => target !== source && other.known.has(peer.id),
    );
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
      if (parts.length) this.post(target, "[" + parts.join(",") + "]");
    }
  }
  webSocketMessage(ws: Socket, message: string) {
    const peer = this.clients.get(ws);
    if (!peer) return;
    const now = Date.now();
    peer.credit = Math.min(20, peer.credit + (now - peer.time) * 0.018) - 1;
    peer.time = now;
    if (
      typeof message !== "string" ||
      message.length >
        (message.startsWith('["chat"')
          ? 600
          : message.startsWith('["buses"')
            ? 1600
            : 180)
    ) {
      this.reject(peer, "Invalid packet", message);
      return;
    }
    // Close only a client that keeps flooding.
    if (peer.credit < -2000) {
      ws.close(1008, "Too many packets");
      return;
    }
    let state: unknown;
    try {
      state = JSON.parse(message);
    } catch {}
    if (validBuses(state, peer.state)) {
      const [, clock, list] = state;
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
      return;
    }
    // A stalled connection can deliver a burst. The newest state always
    // counts. Only events have an allowance.
    const event =
      Array.isArray(state) && events.has(state[0]) && state.length < 6;
    if (event) {
      peer.events = Math.min(20, peer.events + (now - peer.acted) * 0.018) - 1;
      peer.acted = now;
      if (peer.events < 0) return;
    }
    if (validGesture(state, peer.state)) {
      const hand = state[1];
      const key = Math.abs(hand) === 2 ? "reaction" : "swing";
      if (now - (peer[key] ?? 0) > 520) {
        peer[key] = now;
        const out = pack(["gesture", [peer.id, hand]]);
        for (const [target] of this.watchers(ws, peer)) this.post(target, out);
      }
      return;
    }
    if (validChat(state)) {
      peer.active = now;
      if (peer.admin && state[1].trim().startsWith("/")) {
        this.note("command", peer, cleanChat(state[1]));
        this.command(ws, cleanChat(state[1]), now);
        return;
      }
      peer.words = Math.min(5, peer.words + (now - peer.spoke) / 2000);
      peer.spoke = now;
      if (peer.words < 1) return;
      peer.words--;
      const text = cleanChat(state[1]);
      this.note("chat", peer, text);
      const out = pack(["chat", [peer.id, peer.name, text]]);
      for (const target of this.clients.keys())
        if (target !== ws) this.post(target, out);
      return;
    }
    if (validSteal(state, peer.state)) {
      if (now - (peer.stole ?? 0) < 1000) return;
      peer.stole = now;
      const id = state[1];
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
      return;
    }
    if (validTraffic(state, peer.state)) {
      const [, vehicle, id, x, z] = state;
      if (this.vehicles.taken(id, peer, this.clients.values(), now)) {
        this.post(ws, ["refused", id]);
        return;
      }
      this.vehicles.claim(peer, id, now);
      this.vehicles.start(id, peer.state!, now, [x, z]);
      this.tell(["traffic", vehicle], ws);
      return;
    }
    if (validShunt(state, peer.state)) {
      const [, spot, home] = state;
      const [id] = spot;
      if (
        carOf(peer.state) === id ||
        this.vehicles.taken(id, peer, this.clients.values(), now)
      )
        return;
      const at = this.vehicles.records.get(id) ?? [id, ...home];
      const [, x, z] = peer.state!;
      if (Math.hypot(at[1] - x, at[2] - z) > 120) return;
      this.tell(["park", this.vehicles.move(spot, now, home)], ws);
      return;
    }
    if (validDent(state, peer.state)) {
      const [, id, dents] = state;
      const [, x, z] = this.vehicles.records.get(id) ?? [];
      if (
        carOf(peer.state) !== id &&
        (this.vehicles.taken(id, peer, this.clients.values(), now) ||
          !(Math.hypot(x! - peer.state![1], z! - peer.state![2]) < 120))
      )
        return;
      if (this.vehicles.damage(id, dents))
        this.tell(["dents", [[id, dents]]], ws);
      return;
    }
    if (validHit(state, peer.state)) {
      for (const [target, other] of this.clients)
        if (
          other !== peer &&
          carOf(other.state) === state[1] &&
          Math.hypot(
            other.state![1] - peer.state![1],
            other.state![2] - peer.state![2],
          ) < 20
        )
          this.post(target, ["hit", [carOf(peer.state), state[2]]]);
      return;
    }
    if (validCut(state, peer.state)) {
      if (now - (peer.sawed ?? 0) < 1500) return;
      peer.sawed = now;
      this.ctx.storage.put("cut:" + state[1], [state[2], now, "cut"]);
      const out = pack(["cut", [state[1], state[2], "cut"]]);
      for (const target of this.clients.keys())
        if (target !== ws) this.post(target, out);
      return;
    }
    if (validBend(state, peer.state)) {
      if (now - (peer.sawed ?? 0) < 1500) return;
      peer.sawed = now;
      const key = "cut:" + state[1];
      this.ctx.storage.get<Cut>(key).then((held) => {
        if (held && (now - held[1]) / 1000 < mendTime) return;
        this.ctx.storage.put(key, [0, now, "bend"]);
      });
      const out = pack(["cut", [state[1], 0, "bend"]]);
      for (const target of this.clients.keys())
        if (target !== ws) this.post(target, out);
      return;
    }
    if (validDoorRequest(state, peer.state)) {
      const out = pack(["open", [state[1], peer.state!]]);
      for (const [target] of this.watchers(ws, peer)) this.post(target, out);
      return;
    }
    if (event) return;
    if (!validSnapshot(state)) {
      this.reject(peer, "Invalid state", message);
      return;
    }
    const next = this.board(ws, peer, state, now);
    if (
      !peer.state ||
      peer.state[0] !== next[0] ||
      Math.hypot(peer.state[1] - next[1], peer.state[2] - next[2]) > 0.05 ||
      peer.state[3] !== next[3]
    )
      peer.active = now;
    peer.state = next;
    this.changed(peer);
    this.roster(now);
    this.tidy(now);
  }
  changed(peer: Client) {
    peer.version++;
    peer.packed = "";
    peer.dirty = true;
    this.schedule();
  }
  // Replies reach only the admin who typed the command.
  command(ws: Socket, text: string, now: number) {
    const reply = (line: string) =>
      this.post(ws, ["chat", [-1, "Admin", line]]);
    const [verb, ...rest] = text.slice(1).split(" ");
    const arg = rest.join(" ").trim();
    const others = Array.from(this.clients).filter(([target]) => target !== ws);
    const idle = (peer: Client) => Math.floor((now - peer.active) / 60000);
    const kick = (list: [Socket, Client][]) => {
      for (const [target, peer] of list) {
        this.note("kick", peer);
        target.close(1008, "Kicked");
        this.webSocketClose(target);
      }
      reply(
        list.length
          ? "Kicked " + list.map(([, p]) => p.name).join(", ")
          : "Nobody to kick",
      );
    };
    if (verb === "players") {
      reply(
        others.length
          ? others
              .map(([, p]) => `#${p.id} ${p.name} (idle ${idle(p)} min)`)
              .join(", ")
          : "Nobody else is here",
      );
    } else if (verb === "kick" && arg) {
      const id = /^#?\d+$/.test(arg) ? Number(arg.replace("#", "")) : null;
      const found = others.filter(([, p]) =>
        id === null ? p.name.toLowerCase() === arg.toLowerCase() : p.id === id,
      );
      if (found.length > 1)
        reply(
          "More than one match: " +
            found.map(([, p]) => `#${p.id} ${p.name}`).join(", ") +
            ". Kick by number.",
        );
      else kick(found);
    } else if (verb === "kickidle") {
      const minutes = Number(arg || 5);
      if (!(minutes >= 0)) return reply("Use /kickidle 5");
      kick(others.filter(([, p]) => !p.admin && idle(p) >= minutes));
    } else
      reply("Commands: /players, /kick name or #number, /kickidle minutes");
  }
  webSocketClose(ws: Socket) {
    const peer = this.clients.get(ws);
    if (!peer) return;
    this.note("leave", peer);
    const message = pack([peer.id, null]);
    for (const [target, other] of this.watchers(ws, peer)) {
      other.known.delete(peer.id);
      this.post(target, message);
    }
    this.clients.delete(ws);
    this.announce(ws, "left", peer);
    if (vehicleOf(peer.state) >= 0) this.park(peer.state!);
    this.shareBuses([peer.id, Date.now() / 1000, this.buses.leave(peer.id)]);
    if (!this.clients.size)
      this.ctx.storage.setAlarm(Date.now() + mendTime * 1000);
    else this.schedule();
    this.census();
  }
  webSocketError(ws: Socket) {
    this.webSocketClose(ws);
  }
}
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
  tab: string | null;
  active: number;
  joined: number;
  stole?: number;
  sawed?: number;
  swing?: number;
  reaction?: number;
  rejected?: number;
  claim?: { id: number; until: number } | null;
}

function client(
  saved: Pick<Client, "id" | "state" | "name" | "tab"> &
    Partial<Pick<Client, "admin" | "active" | "joined">>,
): Client {
  return {
    admin: false,
    active: Date.now(),
    joined: Date.now(),
    ...saved,
    known: new Map<number, number>(),
    version: 0,
    packed: "",
    dirty: false,
    credit: 20,
    time: Date.now(),
    events: 20,
    acted: Date.now(),
    words: 5,
    spoke: Date.now(),
  };
}
