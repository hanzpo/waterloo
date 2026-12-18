import type { ClientMessage, PlayerUpdate, ServerEvent } from "./protocol.ts";
import { publicKey, publicRoom } from "./session.ts";

type Packet = ServerEvent | PlayerUpdate;
type Phase =
  | { name: "idle" }
  | { name: "connecting"; socket: WebSocket }
  | { name: "online"; socket: WebSocket; slot: number }
  | { name: "waiting"; timer: ReturnType<typeof setTimeout> }
  | { name: "ended"; reason: string };

// The server closes this page's old connection when it comes back.
const tab = Math.random().toString(36).slice(2, 10);
const lastShard = 63;
const roomFull = 4001;
const backlog = 8192;

const socketOf = (phase: Phase) => ("socket" in phase ? phase.socket : null);

// The connection to a room. `enter` is the only place that changes its phase,
// and leaving a socket or a timer behind always closes it.
export function roomLink({
  name,
  heard,
  lost,
  changed,
}: {
  name: () => string;
  heard: (packet: Packet) => void;
  lost: () => void;
  changed: () => void;
}) {
  let phase: Phase = { name: "idle" },
    room = "",
    shard = 0,
    retries = 0;
  const crowd = () => publicKey.test(room);
  function enter(next: Phase) {
    const old = phase,
      socket = socketOf(old);
    phase = next;
    if (old.name === "waiting") clearTimeout(old.timer);
    if (socket && socket !== socketOf(next)) {
      socket.close(1000);
      lost();
    }
    changed();
  }
  function connect() {
    const socket = new WebSocket(
      "/session?" + new URLSearchParams({ room, tab, name: name() }),
    );
    socket.onmessage = (event) => {
      if (socketOf(phase) !== socket) return;
      const packet: Packet | Packet[] = JSON.parse(event.data);
      if (Array.isArray(packet[0])) (packet as Packet[]).forEach(heard);
      else heard(packet as Packet);
    };
    socket.onclose = (event) => {
      if (socketOf(phase) === socket) closed(event);
    };
    enter({ name: "connecting", socket });
  }
  function closed({ code, reason }: CloseEvent) {
    if (code === roomFull && crowd() && shard < lastShard) {
      room = publicRoom(++shard);
      connect();
    } else if (code === roomFull) enter({ name: "ended", reason: "Room full" });
    else if (code === 1008 && reason === "Kicked")
      enter({ name: "ended", reason: "Session ended" });
    else {
      const wait = Math.min(30000, 800 * 2 ** retries++);
      enter({
        name: "waiting",
        timer: setTimeout(connect, wait * (0.5 + Math.random())),
      });
    }
  }
  return {
    get room() {
      return room;
    },
    get slot() {
      return phase.name === "online" ? phase.slot : -1;
    },
    get online() {
      return phase.name === "online";
    },
    get ended() {
      return phase.name === "ended";
    },
    get status() {
      if (phase.name === "ended") return phase.reason;
      return phase.name === "idle"
        ? ""
        : retries
          ? "Reconnecting…"
          : "Connecting…";
    },
    crowd,
    select(key: string) {
      shard = retries = 0;
      room = key || publicRoom(shard);
      connect();
    },
    welcome(slot: number) {
      if (phase.name !== "connecting") return;
      retries = 0;
      enter({ name: "online", socket: phase.socket, slot });
    },
    reconnect() {
      if (socketOf(phase)) connect();
    },
    suspend() {
      if (phase.name !== "ended") enter({ name: "idle" });
    },
    resume() {
      if (room && phase.name === "idle") connect();
    },
    // A state or a gesture can be dropped when the connection is slow. An
    // event that changes the world cannot.
    open(droppable: boolean) {
      return (
        phase.name === "online" &&
        phase.socket.readyState === 1 &&
        !(droppable && phase.socket.bufferedAmount > backlog)
      );
    },
    send(message: ClientMessage | string) {
      socketOf(phase)?.send(
        typeof message === "string" ? message : JSON.stringify(message),
      );
    },
  };
}
