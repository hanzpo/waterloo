import type {
  HoopsEvent,
  HoopsRequest,
  LobbyNews,
} from "../src/basketball-protocol.ts";
import type { PlayerState } from "../src/protocol.ts";
import type { Socket } from "./env.ts";
import type { CampusRoom, Client } from "./room.ts";
import { courtAt, halfCourt, type Court } from "../src/basketball-courts.ts";
import { PickupGame } from "./basketball-game.ts";

const inviteLife = 45000;
const tick = 50;

interface Seat {
  id: number;
  name?: string;
  team: number;
  ready: boolean;
}
interface Member extends Seat {
  ws: Socket;
  peer: Client;
}
export interface Lobby {
  court: Court;
  size: number;
  half: boolean;
  // The first member is the host.
  members: Member[];
  cpus: Seat[];
  game: PickupGame | null;
  active: number;
  last: number;
  moved: number;
}

export const hoopsRequest = (packet: unknown): packet is HoopsRequest =>
  Array.isArray(packet) &&
  packet[0] === "hoops" &&
  typeof packet[1] === "string" &&
  packet.length <= 5;

function lineup(lobby: Lobby): Seat[] {
  return [...lobby.members, ...lobby.cpus];
}

function addCPU(lobby: Lobby, team: number) {
  let id = -1;
  while (lobby.cpus.some((p) => p.id === id)) id--;
  lobby.cpus.push({ id, team, ready: true });
}

export class PickupRooms {
  room: CampusRoom;
  courts = new Map<string, Lobby>();
  invites = new Map<Socket, { lobby: Lobby; token: number; expires: number }>();
  next = 0;
  timer: ReturnType<typeof setTimeout> | null = null;
  constructor(room: CampusRoom) {
    this.room = room;
  }
  post(ws: Socket, event: HoopsEvent) {
    this.room.post(ws, ["hoops", event]);
  }
  cancel(ws: Socket) {
    if (this.invites.delete(ws)) this.post(ws, { kind: "cancel" });
  }
  cancelAll(lobby: Lobby) {
    for (const [ws, invite] of this.invites)
      if (invite.lobby === lobby) this.cancel(ws);
  }
  refresh() {
    if (!this.courts.size) return;
    for (const lobby of this.courts.values()) {
      if (lobby.game) continue;
      const roster = lineup(lobby).map(({ id, name, team, ready }) => ({
        id,
        name,
        team,
        ready,
      }));
      const online: LobbyNews["online"] = [];
      for (const [ws, p] of this.room.clients) {
        if (p.pickup === lobby) continue;
        online.push([
          p.id,
          p.name,
          p.pickup ? "Playing" : this.invites.has(ws) ? "Invited" : "",
        ]);
      }
      const data: LobbyNews = {
        court: lobby.court.id,
        size: lobby.size,
        half: lobby.half,
        host: roster[0].id,
        roster,
        online,
      };
      for (const p of lobby.members)
        this.post(p.ws, { kind: "lobby", ...data });
    }
  }
  leave(ws: Socket, peer: Client, reason = "") {
    const invite = this.invites.get(ws);
    this.cancel(ws);
    const lobby = peer.pickup;
    if (!lobby) {
      if (invite) this.refresh();
      return;
    }
    this.post(ws, { kind: "exit", reason });
    peer.pickup = null;
    lobby.members = lobby.members.filter((p) => p.peer !== peer);
    if (lobby.game) {
      this.stop(lobby, peer.name + " left the game");
    }
    if (!lobby.members.length) {
      this.cancelAll(lobby);
      this.courts.delete(lobby.court.id);
    } else {
      for (const p of lobby.members) p.ready = false;
      lobby.active = Date.now();
    }
    this.refresh();
  }
  join(ws: Socket, peer: Client, lobby: Lobby, now: number) {
    const { members, size } = lobby;
    const roster = lineup(lobby);
    if (!peer.state || lobby.game || roster.length >= size * 2) {
      this.cancel(ws);
      this.post(ws, { kind: "notice", text: "Court full" });
      return;
    }
    this.cancel(ws);
    const team =
      roster.filter((p) => p.team === 0).length > roster.length / 2 ? 1 : 0;
    peer.pickup = lobby;
    const { id, name } = peer;
    const member: Member = { id, name, team, ready: false, ws, peer };
    members.push(member);
    lobby.active = now;
    if (roster.length + 1 === 2 * size) this.cancelAll(lobby);
    this.place(member, lobby.court, {
      x: (team ? 1 : -1) * 1.55,
      z: (Math.ceil(members.length / 2) - 3) * 1.5,
      angle: team ? -Math.PI / 2 : Math.PI / 2,
    });
    this.refresh();
    this.schedule();
  }
  place(
    { ws, peer }: Member,
    court: Court,
    player: { x: number; z: number; angle: number },
  ) {
    const [x, z] = court.point(player.x, player.z);
    const angle = (court.angle + player.angle) % (2 * Math.PI);
    const old = peer.state!;
    const state: PlayerState = [
      "world",
      x,
      z,
      angle,
      0,
      0,
      0,
      0,
      0,
      court.y,
      old[10],
    ];
    if (old[1] === x && old[2] === z && old[3] === angle) return;
    peer.state = this.room.board(ws, peer, state, Date.now());
    this.room.changed(peer);
  }
  message(
    ws: Socket,
    peer: Client,
    [, key, a, b, c]: HoopsRequest,
    now: number,
  ) {
    const lobby = peer.pickup;
    if (key === "leave") return this.leave(ws, peer);
    if (!lobby) {
      if (key === "accept" || key === "decline") {
        const invite = this.invites.get(ws);
        if (!invite || invite.token !== a || invite.expires <= now) return;
        if (key === "accept") this.join(ws, peer, invite.lobby, now);
        else {
          this.cancel(ws);
          this.refresh();
        }
      } else if (key === "join") {
        const state = peer.state;
        const court =
          state?.[0] === "world" &&
          state[4] <= 2 &&
          courtAt(state[1], state[2], state[9]!);
        if (!court || court.id !== a)
          return this.post(ws, {
            kind: "notice",
            text: "Step onto the court first",
          });
        let open = this.courts.get(court.id);
        if (!open) {
          open = {
            court,
            size: 1,
            half: true,
            members: [],
            cpus: [],
            game: null,
            active: now,
            last: now,
            moved: 0,
          };
          this.courts.set(court.id, open);
        }
        this.join(ws, peer, open, now);
      } else if (key === "move")
        this.post(ws, { kind: "exit", reason: "Game ended" });
      return;
    }
    if (lobby.game) {
      this.advance(lobby, now);
      if (key !== "move" || a || b) lobby.active = now;
      lobby.game.input(peer.id, key, a, b, c);
      return;
    }
    const { members, size } = lobby;
    const self = members.find((p) => p.peer === peer)!;
    const host = members[0] === self;
    const roster = lineup(lobby);
    const count = (team: number) =>
      roster.filter((p) => p.team === team).length;
    if (key === "invite" && roster.length < size * 2) {
      for (const [target, p] of this.room.clients) {
        if (p.id !== a || p.pickup || this.invites.has(target) || !p.state)
          continue;
        if ((p.invited ?? 0) + 5000 > now) return;
        p.invited = now;
        const token = ++this.next;
        this.invites.set(target, { lobby, token, expires: now + inviteLife });
        this.post(target, {
          kind: "invite",
          name: peer.name,
          court: lobby.court.id,
          token,
        });
        break;
      }
    } else if (
      key === "size" &&
      host &&
      typeof a === "number" &&
      Number.isInteger(a) &&
      a >= 1 &&
      a <= 5
    ) {
      if (count(0) > a || count(1) > a)
        return this.post(ws, {
          kind: "notice",
          text: "Move a player to the other team first",
        });
      lobby.size = a;
      for (const p of members) p.ready = false;
    } else if (key === "half" && host && typeof a === "boolean") {
      if (lobby.half === a || lobby.court.single) return;
      lobby.half = a;
      for (const p of members) p.ready = false;
    } else if (key === "cpu" && host) {
      if (a !== 0 && a !== 1 && a !== "fill") return;
      for (const team of [0, 1]) {
        if (a === "fill") {
          for (let i = count(team); i < size; i++) addCPU(lobby, team);
        } else if (team === a && count(team) < size) addCPU(lobby, team);
      }
      if (roster.length === members.length + lobby.cpus.length) return;
      for (const p of members) p.ready = false;
    } else if (
      key === "team" &&
      (a === 0 || a === 1) &&
      a !== self.team &&
      count(a) < size
    ) {
      self.team = a;
      self.ready = false;
    } else if (key === "remove" && host) {
      const guest = members.find((p) => p.id === a && p !== self);
      if (guest) return this.leave(guest.ws, guest.peer, "Removed from roster");
      const cpu = lobby.cpus.findIndex((p) => p.id === a);
      if (cpu < 0) return;
      lobby.cpus.splice(cpu, 1);
      for (const member of members) member.ready = false;
    } else if (key === "ready" && typeof a === "boolean") {
      self.ready = a;
      if (roster.length === 2 * size && members.every((p) => p.ready))
        this.start(lobby, now);
    } else if (key === "practice" && host && roster.length === 1) {
      this.start(lobby, now, true);
    } else return;
    if (members.length + lobby.cpus.length === 2 * lobby.size)
      this.cancelAll(lobby);
    lobby.active = now;
    this.refresh();
  }
  start(lobby: Lobby, now: number, practice = false) {
    this.cancelAll(lobby);
    const court =
      lobby.half && !practice ? halfCourt(lobby.court) : lobby.court;
    lobby.game = new PickupGame(court, lineup(lobby), practice);
    lobby.last = now;
    lobby.moved = 0;
    this.broadcast(lobby, now);
    clearTimeout(this.timer ?? undefined);
    this.timer = null;
    this.schedule();
  }
  stop(lobby: Lobby, reason: string) {
    const { score } = lobby.game!;
    for (const p of lobby.members) {
      p.ready = false;
      this.post(p.ws, { kind: "finish", reason, score });
    }
    lobby.game = null;
    lobby.active = Date.now();
  }
  advance(lobby: Lobby, now: number) {
    let remaining = Math.min(0.25, (now - lobby.last) / 1000);
    lobby.last = now;
    while (remaining > 0) {
      const dt = Math.min(1 / 60, remaining);
      lobby.game!.step(dt);
      remaining -= dt;
    }
  }
  broadcast(lobby: Lobby, now: number) {
    const game = lobby.game!,
      { court } = lobby;
    if (now - lobby.moved >= 100) {
      lobby.moved = now;
      for (let i = 0; i < lobby.members.length; i++)
        this.place(lobby.members[i], court, game.players[i]);
      this.room.roster(now);
    }
    const msg = JSON.stringify(["hoops", { kind: "frame", ...game.frame() }]);
    for (const [target, p] of this.room.clients) {
      const s = p.state;
      if (
        p.pickup === lobby ||
        (!p.pickup &&
          s?.[0] === "world" &&
          Math.abs(s[9]! - court.y) < 9 &&
          Math.hypot(s[1] - court.x, s[2] - court.z) < 38)
      )
        this.room.post(target, msg);
    }
  }
  schedule() {
    if (this.timer || !this.courts.size) return;
    const active = [...this.courts.values()].some((l) => l.game);
    this.timer = setTimeout(() => this.tick(), active ? tick : 1000);
  }
  tick() {
    this.timer = null;
    const now = Date.now();
    let changed = false;
    for (const [ws, i] of this.invites) {
      if (i.expires > now) continue;
      this.cancel(ws);
      changed = true;
    }
    for (const lobby of this.courts.values()) {
      const game = lobby.game;
      if (!game) {
        if (now - lobby.active > 180000)
          for (const p of lobby.members)
            this.leave(p.ws, p.peer, "Roster closed after inactivity");
        continue;
      }
      this.advance(lobby, now);
      if (
        (game.phase === "end" && game.wait <= 0) ||
        now - lobby.active > 1800000
      ) {
        this.stop(
          lobby,
          game.phase === "end" ? "Final score" : "Game closed after inactivity",
        );
        changed = true;
      } else this.broadcast(lobby, now);
    }
    if (changed) this.refresh();
    this.schedule();
  }
}
