// The messages of a basketball game. The client sends a key and its values.
export type HoopsMessage = [key: string, a?: unknown, b?: unknown, c?: unknown];
export type HoopsRequest = ["hoops", ...message: HoopsMessage];

export type Sound = [type: string, speed?: number | undefined];

export type PlayerRow = [
  id: number,
  team: number,
  number: number,
  x: number,
  z: number,
  angle: number,
  clip: string,
  t: number,
  flip: number,
  mode: string,
  seq: number,
  step?: number,
  heading?: number,
  speed?: number,
];

export interface GameFrame {
  court: string;
  phase: string;
  wait: number;
  time: number;
  score: number[];
  side: number;
  // Null in practice.
  clock: number | null;
  owner: number | null;
  ball: number[] | null;
  bounce?: number[] | undefined;
  pass?: number | undefined;
  clear: boolean;
  half?: boolean | undefined;
  check?: number | undefined;
  inbound?: number | undefined;
  note: string;
  sounds: Sound[];
  meter: [cue: number, half: number, locked: number | null] | null;
  players: PlayerRow[];
}

export interface RosterPlayer {
  id: number;
  name?: string | undefined;
  team: number;
  ready: boolean;
}

export interface LobbyNews {
  court: string;
  size: number;
  half: boolean;
  host: number;
  roster: RosterPlayer[];
  online: [id: number, name: string, status: string][];
}

export interface Invitation {
  name: string;
  court: string;
  token: number;
}

export type HoopsEvent =
  | ({ kind: "invite" } & Invitation)
  | ({ kind: "lobby" } & LobbyNews)
  | ({ kind: "frame" } & GameFrame)
  | { kind: "cancel" | "disconnect" }
  | { kind: "exit"; reason: string }
  | { kind: "notice"; text: string }
  | { kind: "finish"; reason: string; score: number[] };
