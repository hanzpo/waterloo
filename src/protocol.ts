import type { Look } from "./appearance.ts";
import type { HoopsEvent, HoopsRequest } from "./basketball-protocol.ts";

// Every message is JSON text: an array that starts with its name. A player's
// own state and the updates about others have no name, to keep them short.

// [zone, x, z, angle, state, speed, ride, lean, waving, y, look]. What follows
// depends on what the player is doing. See `snapshot` in session.ts.
export type PlayerState = [
  zone: string,
  x: number,
  z: number,
  angle: number,
  state: number,
  speed: number,
  ride: number,
  lean: number,
  waving: number,
  y?: number,
  look?: Look | undefined,
  ...rest: number[],
];

// Where a vehicle stands. A board left on a bus or train adds how long ago it
// was left and its place in that vehicle: [code, x, y, z, heading].
export type Parked = [
  id: number,
  x: number,
  z: number,
  angle: number,
  y: number,
  age?: number,
  inside?: number[],
];

export type BusReport =
  [code: number] | [code: number, delay: number, rate: number];
export type BusNews = [owner: number, clock: number, list: BusReport[]];
export type FenceMode = "cut" | "bend";
export type Blow = [
  x: number,
  z: number,
  nx: number,
  nz: number,
  speed: number,
];

export type GestureRequest = ["gesture", hand: number];
export type ChatRequest = ["chat", text: string];
export type TextRequest = ["text", to: number, name: string, text: string];
export type StealRequest = ["steal", car: number];
export type TrafficRequest = [
  "traffic",
  vehicle: number,
  car: number,
  x: number,
  z: number,
];
export type OpenRequest = ["open", door: string];
export type CutRequest = ["cut", bay: string, side: number];
export type BendRequest = ["bend", bay: string];
export type SignRequest = ["sign", id: string, way: number, speed: number];
export type ShuntRequest = [
  "shunt",
  spot: [id: number, x: number, z: number, angle: number, y: number],
  home: [x: number, z: number],
];
export type SummonRequest = [
  "summon",
  spot: [id: number, x: number, z: number, angle: number, y: number],
  home: [x: number, z: number],
  style?: number[],
];
// An own car that stands at its owner's home.
export type StowRequest = [
  "stow",
  spot: SummonRequest[1],
  home: SummonRequest[2],
  style: number[],
];
export type DentRequest = ["dent", car: number, dents: number[]];
export type HitRequest = ["hit", car: number, blow: Blow];
export type BusesRequest = ["buses", clock: number, list: BusReport[]];

export type ClientMessage =
  | PlayerState
  | GestureRequest
  | ChatRequest
  | TextRequest
  | StealRequest
  | TrafficRequest
  | OpenRequest
  | CutRequest
  | BendRequest
  | SignRequest
  | ShuntRequest
  | SummonRequest
  | StowRequest
  | DentRequest
  | HitRequest
  | BusesRequest
  | HoopsRequest;

export type PlayerUpdate = [
  id: number,
  state: PlayerState | null,
  name?: string,
];

export type ServerEvent =
  | ["hello", id: number, now: number, name: string]
  | ["parked", list: Parked[]]
  | ["held", ids: number[]]
  | ["dents", list: [car: number, dents: number[]][]]
  | ["styles", list: [car: number, style: number[], mine: number][]]
  | ["cuts", list: [bay: string, side: number, age: number, mode: FenceMode][]]
  | ["signs", list: [id: string, way: number, speed: number, age: number][]]
  | ["buses", news: BusNews[]]
  | ["count", players: number]
  | ["joined" | "left", player: [id: number, name: string]]
  | [
      "where",
      list: [id: number, zone: string, x: number, z: number, name: string][],
    ]
  | ["park", spot: Parked]
  | ["home" | "refused" | "yours", id: number]
  | ["stolen", theft: [thief: number, car: number]]
  | ["traffic", vehicle: number]
  | ["hit", knock: [car: number, blow: Blow]]
  | ["cut", fence: [bay: string, side: number, mode: FenceMode]]
  | ["sign", hit: [id: string, way: number, speed: number]]
  | ["open", use: [door: string, state: PlayerState]]
  | ["gesture", move: [id: number, hand: number]]
  | ["chat", line: [id: number, name: string, text: string]]
  | ["text", line: [id: number, name: string, text: string]]
  // A text that did not reach the player with this name.
  | ["missed", name: string]
  | ["paid", gift: [name: string, amount: number]]
  | ["gone", id: number]
  | ["hoops", event: HoopsEvent];

export type ServerMessage = ServerEvent | PlayerUpdate;
