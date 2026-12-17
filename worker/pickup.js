import { courtAt, halfCourt } from "../src/basketball-courts.js";
import { PickupGame } from "./basketball-game.js";

const inviteLife = 45000;
const tick = 50;

function lineup(lobby) {
  return lobby.members.concat(lobby.cpus);
}

function addCPU(lobby, team) {
  let id = -1;
  while (lobby.cpus.some((p) => p.id === id)) id--;
  lobby.cpus.push({ id, team, ready: true });
}

export class PickupRooms {
  courts = new Map();
  invites = new Map();
  next = 0;
  timer = null;
  constructor(room) {
    this.room = room;
  }
  post(ws, kind, data = {}) {
    this.room.post(ws, ["hoops", { kind, ...data }]);
  }
  cancel(ws) {
    if (this.invites.delete(ws)) this.post(ws, "cancel");
  }
  cancelAll(lobby) {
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
      const online = [];
      for (const [ws, p] of this.room.clients) {
        if (p.pickup === lobby) continue;
        online.push([
          p.id,
          p.name,
          p.pickup ? "Playing" : this.invites.has(ws) ? "Invited" : "",
        ]);
      }
      const data = {
        court: lobby.court.id,
        size: lobby.size,
        half: lobby.half,
        host: roster[0].id,
        roster,
        online,
      };
      for (const p of lobby.members) this.post(p.ws, "lobby", data);
    }
  }
  leave(ws, peer, reason = "") {
    const invite = this.invites.get(ws);
    this.cancel(ws);
    const lobby = peer.pickup;
    if (!lobby) {
      if (invite) this.refresh();
      return;
    }
    this.post(ws, "exit", { reason });
    peer.pickup = null;
    lobby.members = lobby.members.filter((p) => p !== peer);
    delete peer.ws;
    delete peer.ready;
    delete peer.team;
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
  join(ws, peer, lobby, now) {
    const { members, size } = lobby;
    const roster = lineup(lobby);
    if (!peer.state || lobby.game || roster.length >= size * 2) {
      this.cancel(ws);
      this.post(ws, "notice", { text: "Court full" });
      return;
    }
    this.cancel(ws);
    const team =
      roster.filter((p) => p.team === 0).length > roster.length / 2 ? 1 : 0;
    peer.pickup = lobby;
    peer.team = team;
    peer.ready = false;
    peer.ws = ws;
    members.push(peer);
    lobby.active = now;
    if (roster.length + 1 === 2 * size) this.cancelAll(lobby);
    this.place(peer, lobby.court, {
      x: (team ? 1 : -1) * 1.55,
      z: (Math.ceil(members.length / 2) - 3) * 1.5,
      angle: team ? -Math.PI / 2 : Math.PI / 2,
    });
    this.refresh();
    this.schedule();
  }
  place(peer, court, player) {
    const [x, z] = court.point(player.x, player.z);
    const angle = (court.angle + player.angle) % (2 * Math.PI);
    const state = [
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
      peer.state[10],
    ];
    if (peer.state[1] === x && peer.state[2] === z && peer.state[3] === angle)
      return;
    peer.state = this.room.board(peer.ws, peer, state, Date.now());
    this.room.changed(peer);
  }
  message(ws, peer, [, key, a, b, c], now) {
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
          state?.[0] === "world" && courtAt(state[1], state[2], state[9]);
        if (!court || court.id !== a || state[4] > 2)
          return this.post(ws, "notice", { text: "Step onto the court first" });
        let open = this.courts.get(court.id);
        if (!open) {
          open = {
            court,
            size: 1,
            half: true,
            members: [],
            cpus: [],
            game: null,
          };
          this.courts.set(court.id, open);
        }
        this.join(ws, peer, open, now);
      } else if (key === "move")
        this.post(ws, "exit", { reason: "Game ended" });
      return;
    }
    if (lobby.game) {
      this.advance(lobby, now);
      if (key !== "move" || a || b) lobby.active = now;
      lobby.game.input(peer.id, key, a, b, c);
      return;
    }
    const { members, size } = lobby;
    const host = members[0] === peer;
    const roster = lineup(lobby);
    const count = (team) => roster.filter((p) => p.team === team).length;
    if (key === "invite" && roster.length < size * 2) {
      for (const [target, p] of this.room.clients) {
        if (p.id !== a || p.pickup || this.invites.has(target) || !p.state)
          continue;
        if ((p.invited ?? 0) + 5000 > now) return;
        p.invited = now;
        const token = ++this.next;
        this.invites.set(target, { lobby, token, expires: now + inviteLife });
        this.post(target, "invite", {
          name: peer.name,
          court: lobby.court.id,
          token,
        });
        break;
      }
    } else if (
      key === "size" &&
      host &&
      Number.isInteger(a) &&
      a >= 1 &&
      a <= 5
    ) {
      if (count(0) > a || count(1) > a)
        return this.post(ws, "notice", {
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
      a !== peer.team &&
      count(a) < size
    ) {
      peer.team = a;
      peer.ready = false;
    } else if (key === "remove" && host) {
      const p = roster.find((p) => p.id === a && p !== peer);
      if (!p) return;
      if (p.id >= 0) return this.leave(p.ws, p, "Removed from roster");
      lobby.cpus.splice(lobby.cpus.indexOf(p), 1);
      for (const member of members) member.ready = false;
    } else if (key === "ready" && typeof a === "boolean") {
      peer.ready = a;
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
  start(lobby, now, practice = false) {
    this.cancelAll(lobby);
    const court =
      lobby.half && !practice ? halfCourt(lobby.court) : lobby.court;
    lobby.game = new PickupGame(court, lineup(lobby), practice);
    lobby.last = now;
    lobby.moved = 0;
    this.broadcast(lobby, now);
    clearTimeout(this.timer);
    this.timer = null;
    this.schedule();
  }
  stop(lobby, reason) {
    const score = lobby.game.score;
    for (const p of lobby.members) {
      p.ready = false;
      this.post(p.ws, "finish", { reason, score });
    }
    lobby.game = null;
    lobby.active = Date.now();
  }
  advance(lobby, now) {
    let remaining = Math.min(0.25, (now - lobby.last) / 1000);
    lobby.last = now;
    while (remaining > 0) {
      const dt = Math.min(1 / 60, remaining);
      lobby.game.step(dt);
      remaining -= dt;
    }
  }
  broadcast(lobby, now) {
    const { game, court } = lobby;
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
          Math.abs(s[9] - court.y) < 9 &&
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
            this.leave(p.ws, p, "Roster closed after inactivity");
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
