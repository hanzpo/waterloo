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
  carReturn,
  validSteal,
  canSteal,
  carOf,
  nearest,
  relayTick,
} from "../src/session.js";
import { settle } from "../src/account.js";
import { getUser, handleAuth } from "./hanzpo-auth.js";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });

async function account(request, env, ctx) {
  const user = await getUser(request, env.DEV_EMAIL);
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
  let input;
  try {
    input = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  return json(await ctx.exports.Profile.getByName(user.sub).save(input));
}

async function telemetry(request) {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const text = await request.text();
  if (text.length > 16384) return new Response(null, { status: 413 });
  let event;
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

export class Profile extends DurableObject {
  async load() {
    return (await this.ctx.storage.get("profile")) ?? null;
  }
  async save(input) {
    const saved = await this.ctx.storage.get("profile");
    const next = settle(saved, input, Date.now());
    await this.ctx.storage.put("profile", next);
    return next;
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const auth = await handleAuth(request);
    if (auth) return auth;
    if (url.pathname === "/account") return account(request, env, ctx);
    if (url.pathname === "/telemetry") return telemetry(request);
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
    const user = await getUser(request, env.DEV_EMAIL);
    const admins = (env.ADMIN_EMAILS ?? "").toLowerCase().split(/[\s,]+/);
    if (user?.email && admins.includes(user.email.toLowerCase()))
      headers.set("x-admin", "1");
    return ctx.exports.CampusRoom.getByName(key).fetch(
      new Request(request, { headers }),
    );
  },
};
export class CampusRoom extends DurableObject {
  clients = new Map();
  key = "";
  listed = 0;
  waiting = false;
  timer = null;
  constructor(ctx, env) {
    super(ctx, env);
    for (const ws of ctx.getWebSockets()) {
      const { id, state, key, name, admin } = ws.deserializeAttachment();
      this.key = key;
      this.clients.set(ws, client(id, state, name, admin));
    }
    // After a wake, assume each client still shows everyone in sight. The
    // next relay sends them fresh states and drops the extras.
    for (const a of this.clients.values())
      for (const b of this.clients.values())
        if (a !== b && b.state && this.near(a, b)) a.known.set(b.id, -1);
  }
  near(a, b) {
    return !publicKey.test(this.key) || inSight(a.state, b.state);
  }
  post(target, message) {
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
    const message = JSON.stringify(["count", this.clients.size]);
    for (const target of this.clients.keys()) this.post(target, message);
  }
  // Public rooms only relay nearby players. Everyone still gets a coarse
  // list of where the rest are, for the map.
  roster(now) {
    if (!publicKey.test(this.key)) return;
    if (now - this.listed < 2000) {
      if (!this.waiting) {
        this.waiting = true;
        this.ctx.storage.setAlarm(this.listed + 2000);
      }
      return;
    }
    this.listed = now;
    const list = [];
    for (const { id, state, name } of this.clients.values())
      if (state)
        list.push([
          id,
          state[0],
          Math.round(state[1]),
          Math.round(state[2]),
          name,
        ]);
    const message = JSON.stringify(["where", list]);
    for (const target of this.clients.keys()) this.post(target, message);
  }
  alarm() {
    this.waiting = false;
    this.roster(Date.now());
  }
  // Where drivers left cars in this room, for everyone and for late joiners.
  park(state) {
    const packet = [state[11], state[1], state[2], state[3], state[9]];
    this.ctx.storage.put("car:" + state[11], [...packet, Date.now()]);
    const message = JSON.stringify(["park", packet]);
    for (const target of this.clients.keys()) this.post(target, message);
  }
  async fetch(request) {
    const url = new URL(request.url);
    this.key = url.searchParams.get("room");
    const pair = new WebSocketPair(),
      ws = pair[1];
    const used = new Set(Array.from(this.clients.values(), (c) => c.id));
    let id = 0;
    while (used.has(id)) id++;
    if (id >= roomCapacity(this.key)) {
      ws.accept();
      ws.close(4001, "Room full");
      return new Response(null, { status: 101, webSocket: pair[0] });
    }
    const name = cleanName(url.searchParams.get("name")) || playerName(id);
    const admin = request.headers.get("x-admin") === "1";
    this.ctx.acceptWebSocket(ws);
    ws.serializeAttachment({ id, state: null, key: this.key, name, admin });
    this.clients.set(ws, client(id, null, name, admin));
    ws.send(JSON.stringify(["hello", id, Date.now(), name]));
    const parked = [];
    for (const [key, packet] of await this.ctx.storage.list({
      prefix: "car:",
    })) {
      const age = (Date.now() - (packet[5] ?? 0)) / 1000;
      if (age < carReturn) parked.push([...packet.slice(0, 5), age]);
      else this.ctx.storage.delete(key);
    }
    if (parked.length) this.post(ws, ["parked", parked]);
    this.census();
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  watchers(source, peer) {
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
    const live = [];
    for (const [ws, peer] of this.clients) {
      if (!peer.state) continue;
      live.push(peer);
      if (!peer.dirty) continue;
      peer.dirty = false;
      ws.serializeAttachment({
        id: peer.id,
        state: peer.state,
        key: this.key,
        name: peer.name,
        admin: peer.admin,
      });
    }
    const crowd = publicKey.test(this.key);
    for (const [target, me] of this.clients) {
      if (!me.state) continue;
      const shown = crowd
        ? nearest(me, live)
        : live.filter((other) => other !== me);
      const parts = [],
        keep = new Set();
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
  webSocketMessage(ws, message) {
    const peer = this.clients.get(ws);
    if (!peer) return;
    const now = Date.now();
    peer.credit = Math.min(20, peer.credit + (now - peer.time) * 0.018) - 1;
    peer.time = now;
    if (
      typeof message !== "string" ||
      message.length > (message.startsWith('["chat"') ? 600 : 180)
    ) {
      ws.close(1008, "Invalid packet");
      return;
    }
    // A stalled connection can deliver a burst. Drop the excess and close
    // only a client that keeps flooding.
    if (peer.credit < 0) {
      if (peer.credit < -120) ws.close(1008, "Too many packets");
      return;
    }
    let state;
    try {
      state = JSON.parse(message);
    } catch {}
    if (validGesture(state, peer.state)) {
      const hand = state[1];
      const key = Math.abs(hand) === 2 ? "reaction" : "swing";
      if (now - (peer[key] ?? 0) > 520) {
        peer[key] = now;
        const out = JSON.stringify(["gesture", [peer.id, hand]]);
        for (const [target] of this.watchers(ws, peer)) this.post(target, out);
      }
      return;
    }
    if (validChat(state)) {
      peer.active = now;
      if (peer.admin && state[1].trim().startsWith("/")) {
        this.command(ws, cleanChat(state[1]), now);
        return;
      }
      peer.words = Math.min(5, peer.words + (now - peer.spoke) / 2000);
      peer.spoke = now;
      if (peer.words < 1) return;
      peer.words--;
      const out = JSON.stringify([
        "chat",
        [peer.id, peer.name, cleanChat(state[1])],
      ]);
      for (const target of this.clients.keys())
        if (target !== ws) this.post(target, out);
      return;
    }
    if (validSteal(state, peer.state)) {
      if (now - (peer.stole ?? 0) < 1000) return;
      peer.stole = now;
      for (const [target, other] of this.clients)
        if (other !== peer && canSteal(peer.state, other.state, state[1]))
          this.post(target, ["stolen", [peer.id, state[1]]]);
      return;
    }
    if (validDoorRequest(state, peer.state)) {
      const out = JSON.stringify(["open", [state[1], peer.state]]);
      for (const [target] of this.watchers(ws, peer)) this.post(target, out);
      return;
    }
    if (!validSnapshot(state)) {
      ws.close(1008, "Invalid state");
      return;
    }
    const car = carOf(peer.state);
    if (car >= 0 && carOf(state) !== car) this.park(peer.state);
    if (
      !peer.state ||
      peer.state[0] !== state[0] ||
      Math.hypot(peer.state[1] - state[1], peer.state[2] - state[2]) > 0.05 ||
      peer.state[3] !== state[3]
    )
      peer.active = now;
    peer.state = state;
    peer.version++;
    peer.packed = "";
    peer.dirty = true;
    this.schedule();
    this.roster(now);
  }
  // Replies reach only the admin who typed the command.
  command(ws, text, now) {
    const reply = (line) => this.post(ws, ["chat", [-1, "Admin", line]]);
    const [verb, ...rest] = text.slice(1).split(" ");
    const arg = rest.join(" ").trim();
    const others = Array.from(this.clients).filter(([target]) => target !== ws);
    const idle = (peer) => Math.floor((now - peer.active) / 60000);
    const kick = (list) => {
      for (const [target] of list) {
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
  webSocketClose(ws) {
    const peer = this.clients.get(ws);
    if (!peer) return;
    const message = JSON.stringify([peer.id, null]);
    for (const [target, other] of this.watchers(ws, peer)) {
      other.known.delete(peer.id);
      this.post(target, message);
    }
    this.clients.delete(ws);
    if (carOf(peer.state) >= 0) this.park(peer.state);
    if (!this.clients.size) this.ctx.storage.deleteAll();
    else this.schedule();
    this.census();
  }
  webSocketError(ws) {
    this.webSocketClose(ws);
  }
}
function client(id, state, name, admin = false) {
  return {
    id,
    state,
    name,
    admin,
    active: Date.now(),
    known: new Map(),
    version: 0,
    packed: "",
    dirty: false,
    credit: 20,
    time: Date.now(),
    words: 5,
    spoke: Date.now(),
  };
}
