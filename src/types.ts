import type {
  BufferGeometry,
  Group,
  InstancedMesh,
  Material,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  SkinnedMesh,
  Vector3,
} from "three";
import type { Build } from "./build.ts";
import type { Entry } from "./garage-entry.ts";
import type { Run } from "./ion.ts";
import type { Bus } from "./road-types.ts";
import type { createCar } from "./car-model.ts";
import type { RareCar } from "./rare-cars.ts";
import type { Player, WallEdge, Walls, Struck } from "./motion.ts";

// What traversing a loaded scene yields once "isMesh" has been checked.
export type SceneMesh = Mesh<BufferGeometry, MeshStandardMaterial> &
  Partial<
    Pick<
      InstancedMesh,
      | "isInstancedMesh"
      | "boundingBox"
      | "count"
      | "instanceMatrix"
      | "instanceColor"
      | "getMatrixAt"
      | "dispose"
    >
  > &
  Partial<Pick<SkinnedMesh, "isSkinnedMesh" | "skeleton" | "bindMatrix">>;

export type Point = [x: number, z: number];

export type CrossingSite = [
  x: number,
  z: number,
  angle: number,
  width: number,
  span: number,
  kind?: string | null,
  skew?: number,
];

export type BikePose = [
  x: number,
  z: number,
  angle: number,
  scale: number,
  paint: number,
  y: number,
  normal: Vector3,
];

export type TreeSpot = [
  x: number,
  z: number,
  size: number,
  wood?: number | boolean,
  kind?: number,
];

export type Painter = (
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
) => void;

export type Edge = [
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  radius?: number,
  foot?: number,
  ceiling?: number,
];

// One surveyed line across a slope, as pairs of x and height.
export interface Transect {
  z: number;
  points: number[][];
}

export type Detail = (position: Vector3, phone?: boolean) => void;

export interface CityTile {
  a: number[][];
  b: number[][];
  r: number[][];
  walls?: number[][];
  seams?: number[][];
  joints?: number[][];
}

export interface StreetTile {
  ways?: [id: number, width: number][] | undefined;
  surfaces?: (number[] | number[][])[][] | undefined;
  verge?: number[] | undefined;
  tails?: Record<string, number[][]> | undefined;
  cycles?: number[][] | undefined;
  separators?: number[][] | undefined;
  bollards?: number[][] | undefined;
  mallTrees?: number[] | undefined;
  highway?: boolean | undefined;
  allen?: boolean | undefined;
}

// Written by scripts/town. Lists hold steps on a 2 cm grid from the corner
// of the tile, and rows of marks hold centimetres.
export interface TownTile {
  ways: number[];
  wrong?: number[];
  ground?: Record<string, (number[] | number[][])[]>;
  drives?: [kind: number, tone: number, ring: number[]][];
  curbs?: number[][];
  paint?: number[][];
  combs?: number[][];
  arrows?: number[][];
  cycles?: number[][];
  stalls?: number[][];
  track?: [spans: number[], line: number[]][];
  trees?: number[];
  things?: number[][];
  verge?: number[];
  houses?: number[][];
  homes?: Record<string, { use?: string; floors?: number }>;
}

export interface Spot {
  x: number;
  z: number;
  angle: number;
  y?: number | undefined;
}

// A place inside a bus or train, in its own frame.
export interface Aboard {
  code: number;
  x: number;
  y: number;
  z: number;
  heading: number;
  seat?: number | undefined;
}

// A scooter or a bike.
export interface Board extends Spot {
  code?: number | undefined;
  kind?: string | undefined;
  paint?: number | undefined;
  // The scale of a bike in its rack.
  size?: number | undefined;
  index?: number | undefined;
  batch?: Group | undefined;
  held?: boolean | undefined;
  away?: boolean | undefined;
  moved?: boolean | undefined;
  home?: Spot | undefined;
  aboard?: Aboard | null | undefined;
}

export interface CabinSeat {
  x: number;
  y: number;
  z: number;
  yaw: number;
  approach: number[];
  // The train section that the seat is in.
  car?: number | undefined;
}

export interface CabinWalk {
  legs: {
    x: number;
    z: number;
    u: number;
    v: number;
    start: number;
    d: number;
  }[];
  t: number;
  length: number;
  duration: number;
  target?: CabinSeat | undefined;
}

// A player inside a vehicle, in the frame of that vehicle.
export interface Ride {
  x: number;
  y: number;
  z: number;
  heading: number;
  vx: number;
  vz: number;
  side: number;
  sill: { x: number; y: number; z: number } | null;
  walk?: CabinWalk | null | undefined;
  mounting?: boolean | undefined;
}

export interface BusRide extends Ride {
  car: Bus;
  yaw: number;
}

export interface TrainRide extends Ride {
  trip: Run;
  validated?: boolean | undefined;
}

// A seat that a player can take, and where to stand first.
export interface AisleSeat extends SeatTarget {
  id: string;
}

export interface SeatTarget {
  x: number;
  y: number;
  z: number;
  angle: number;
  approach: number[];
}

interface Seated {
  t: number;
  leaving: boolean;
  origin: number[];
}

export interface CampusSitting extends Seated {
  kind: "campus";
  target: SeatTarget;
  angle: number;
}

export interface CabinSitting extends Seated {
  kind: "ion" | "bus";
  target: { angle: number };
  local: CabinSeat;
  heading: number;
}

interface Passenger {
  kind: "passenger";
  // The cabin of a car. A bus or train has none.
  layout?: string;
  t?: undefined;
  leaving?: undefined;
  target?: undefined;
}

export type Driving = "driver" & {
  kind?: undefined;
  t?: undefined;
  leaving?: undefined;
  target?: undefined;
};

export type Sitting = CampusSitting | CabinSitting | Passenger | Driving;

export interface FenceBay {
  id: string;
  a: Point;
  c: Point;
  kind: string;
  lot: number;
  index: number;
  matrix: Matrix4;
  mesh: InstancedMesh;
  walls: Walls;
  r: number;
  high: boolean;
  top: number;
  edge?: WallEdge | null;
  cut?: boolean;
  bent?: boolean;
  pull: number;
  slot?: number | undefined;
  side: number;
  tilt: number;
  lying: Matrix4;
  fall: number;
  mendAt: number;
  touched: number;
}

export interface Bars {
  points: Vector3[];
  effort: number;
}

// One foot of a person who gets in or out of a car.
export interface CarStep {
  t: number;
  stand: Vector3;
}

export interface Knock {
  x: number;
  y: number;
  z: number;
  nx: number;
  nz: number;
  speed: number;
  along: number;
  at: number[];
  other?: Struck | undefined;
}

// The glTF scenes of one car: the body, its cabin and its details.
export interface CarModel {
  scene: Group;
  scenes: Group[];
}

interface Pose {
  x: number;
  y: number;
  z: number;
  angle: number;
}

// How the body of a car stands on the ground or falls.
export interface CarBody {
  h: number;
  p: number;
  q: number;
  vh: number;
  vp: number;
  vq: number;
  calm: boolean;
  air: boolean;
  under: number[];
  bed: number;
  grade: number;
  warp: number;
  drop?: number[] | undefined;
  x?: number | undefined;
  y?: number | undefined;
  z?: number | undefined;
  angle?: number | undefined;
}

// How long a wedged car has pushed each way.
interface Jam {
  x: number;
  z: number;
  ahead: number;
  back: number;
  reach: number;
  out?: boolean | undefined;
}

// Parked and driven cars share one record. The driving state is only
// meaningful once someone takes the wheel or a crash sets the car loose.
export interface Car extends Pose {
  spec?: RareCar;
  // A new car for the phone, which waits out of the world.
  spare?: boolean;
  // A spare that a player owns: their choice of each mod, the paint it had
  // before, and the engine power the mods give.
  style?: number[];
  stock?: number;
  tune?: number;
  // Another player owns it, so only they can drive it.
  locked?: boolean;
  // Seconds in deep water.
  soak?: number | undefined;
  id: number;
  index: number;
  kind: string;
  label: string;
  paint: number;
  length: number;
  wheelbase: number;
  clearance: number;
  cog: number;
  batch: Group;
  model: CarModel;
  base: Matrix4;
  seat: Matrix4;
  slope: Matrix4;
  origin: Pose & { slope: Matrix4 };
  mesh: ReturnType<typeof createCar>;
  rig: ReturnType<typeof createCar> | null;
  edge: WallEdge | null;
  driver: Player | null;
  entry: Entry | null;
  held: boolean;
  loose: boolean;
  velocity: number;
  slide: number;
  yaw: number;
  steer: number;
  travel: number;
  shift: number;
  shifting: number;
  gear: number;
  spin: number;
  skid: number;
  slip: number;
  pitch: number;
  roll: number;
  nod: number;
  sway: number;
  load: number;
  burn: number;
  heave: number;
  sink: number;
  stall: number;
  drift: number;
  turning: number;
  brake: boolean;
  reverse: boolean;
  pushing: boolean;
  glance: number;
  left: number;
  fume: number;
  met: number;
  clock: number;
  range: number;
  gone: boolean;
  body: CarBody | null;
  jam: Jam | null;
  trail: { x: number; z: number; angle: number }[];
  offset: Pose | null;
  knocks: Knock[];
  dents?: number[] | undefined;
  shaped?: number[] | undefined;
  crushed: number;
  power: number;
  bent: number;
  smoke: number;
  fumeEnd?: number;
  shunt: (() => void) | null;
}

// Where a player stands and looks.
export interface Person {
  x: number;
  y: number;
  z: number;
  angle: number;
}

// A player, a friend or a parked scooter that a bus or a train carries.
export interface Carried {
  x: number;
  y?: number | undefined;
  z: number;
  angle: number;
  base?: number;
}

// Where a walker is now and where it looks.
export interface LanePose {
  x: number;
  y?: number | undefined;
  z: number;
  angle: number;
  speed: number;
  stance?: number;
}

// A WatCard reader, or the shelf where an order waits.
export interface Reader {
  x: number;
  y: number;
  z: number;
  nx: number;
  nz: number;
  machine?: boolean | undefined;
  vertical?: boolean | undefined;
  offset?: number | undefined;
  duration?: number | undefined;
  pac?: boolean | undefined;
  collect?: boolean | undefined;
  flat?: boolean | undefined;
  drink?: boolean | undefined;
  number?: number | undefined;
  item?: Store["menu"][number] | undefined;
}

// A player who steps to a reader and puts the card on it.
export interface Tap {
  reader: Reader;
  x: number;
  z: number;
  angle: number;
  dx: number;
  dz: number;
  da: number;
  t: number;
  span: number;
  inward?: number | undefined;
  outward?: number | undefined;
}

// The way that a walker goes: a pavement, a queue or a walk to a train.
export interface Lane {
  h: number;
  pace: number;
  step(dt: number): void;
  at(): LanePose;
  // Holds a walker who steps aside within the free space around x and z.
  keep?:
    ((p: { x: number; z: number }, x: number, z: number) => void) | undefined;
  done?: boolean;
  left?: number;
  length?: number;
  coffee?: boolean;
  cup?: boolean;
  bag?: number;
  quad?: boolean;
}

export type WalkerKind = "walker" | "rider" | "city" | "tea" | "coffee";

// A train rider comes to a spot, waits there and boards. One who is late for
// the doors comes back. One who got off the train is leaving.
export type RiderState = "coming" | "waiting" | "boarding" | "leaving";

// A pedestrian from the shared pool and what it does now.
export interface WalkerSlot {
  n: Player;
  on: boolean;
  kind: WalkerKind | null;
  lane?: Lane;
  state?: RiderState | null;
  side?: { direction: number; face: number } | null;
  spot?: WaitingSpot | null;
  route?: object | null;
  phoneChance?: boolean;
  opened?: boolean;
  exit?: { x: number; z: number };
}

export interface WaitingSpot {
  x: number;
  z: number;
  s: number;
  door: number;
  direction: number;
  taken?: WalkerSlot | null;
}

// A shop and what it sells. Prices are game values.
export interface Store {
  name: string;
  kind: string;
  paint: string;
  ink: string;
  menu: {
    title: string;
    cost: number;
    bread?: number | undefined;
    pack?: string | undefined;
  }[];
  subtitle: string;
}

// A point where the player can press F: a counter, a desk or a study table.
export interface Action {
  building?: string;
  name: string;
  x: number;
  y?: number | null;
  z: number;
  store?: Store | undefined;
  face?: number;
  reach?: number;
  shop?: boolean;
  message?: string;
  room?: string;
  kind?: string;
  tower?: string;
  balance?: boolean;
  coffee?: boolean;
}

// What the player can do here with F.
export interface Offer {
  name: string;
  run: () => unknown;
}

// A destination with an arrival point and maybe a door.
export interface Place {
  id: string;
  name: string;
  x: number;
  y?: number | undefined;
  z: number;
  angle: number;
  aliases?: string | undefined;
  interior?: string | undefined;
  store?: Store | undefined;
  walkIn?: number[] | undefined;
  walkHeight?: number | undefined;
  walkAngle?: number | undefined;
  exitOffset?: number | undefined;
  tower?: string | undefined;
  arrival?: number[] | undefined;
}

// A place on the map. Shops inside a building have that building as host.
export interface Destination extends Place {
  host?: Place;
  counter?: number;
  parkStop?: boolean;
  streetStop?: boolean;
  stop?: string | number;
  pin?: boolean;
}

export interface Door {
  building?: string;
  x: number;
  y: number;
  z: number;
  angle: number;
  width: number;
  // The opening between the jambs.
  clear?: number;
  nx: number;
  nz: number;
  name?: string;
  kind?: string;
  swing?: number;
  internal?: boolean;
  assist?: boolean;
  swingLimit?: number;
  vestibule?: number;
  post?: number;
  banks?: number;
  storey?: number | string;
  single?: boolean;
  hinge?: number;
  head?: number;
  finish?: number;
  style?: string;
  hardware?: number;
  parallel?: boolean;
  floor?: number;
  // Details that only one building uses.
  blind?: boolean;
  classroom?: string;
  commons?: boolean;
  concourse?: boolean;
  court?: string | number;
  crown?: number;
  dark?: boolean;
  entry?: boolean;
  headerDepth?: number;
  kickPlate?: boolean;
  library?: boolean;
  // How far the gap between two leaves is off the centre.
  meeting?: number;
  mme?: boolean;
  // The name of a paint on the Engineering Central Hall doors.
  paint?: string;
  passagePaint?: number;
  poolColour?: number;
  poolGlass?: boolean;
  returnWidth?: number;
  restaurant?: boolean;
  room?: string;
  rotunda?: string;
  shopfront?: boolean;
  side?: number;
  smokedGlass?: boolean;
  studioLight?: boolean;
  transom?: boolean;
  veneer?: boolean;
  wellness?: boolean;
  well?: number;
}

// A door whose maker reads these fields.
export type DoorWith<K extends keyof Door> = Door & Required<Pick<Door, K>>;

// What a ground pass draws into: a whole Build, or only its two surface calls.
export type GroundTarget = Pick<Build, "face"> & Partial<Pick<Build, "floor">>;

// A flat mesh under construction, with one material for the whole sheet.
export interface GroundSheet {
  position: number[];
  uv: number[];
  index: number[];
  scale: number;
  point(x: number, y: number, z: number): number;
  polygon(ring: number[][], y: number): void;
  ribbon(line: number[][], half: number, y: number): void;
  mesh(material: Material): Mesh | null;
}

export type Building = [
  code: string,
  name: string,
  levels: string | number,
  material: string,
  ring: number[][],
];

// The contents of campus.json.
export interface Campus {
  buildings: Building[];
  paths: [kind: string, line: number[][]][];
  trees: number[][];
  lights: number[][];
  doors: number[][];
  water: number[][][];
  lots: number[][][];
  shops: [name: string, ring: number[][]][];
  rail: number[][][];
  rooms: [name: string, ring: number[][]][];
  benches: number[][];
  bridges: number[][][];
  dc: [id: string, name: string, ring: number[][]][];
  oneway?: [
    x: number,
    z: number,
    u: number,
    v: number,
    lanes: number,
    bike: number,
  ][];
}

// One parked copy of a model.
export type ParkedPose = [
  x: number,
  z: number,
  angle: number,
  scale?: number,
  paint?: number | null,
  y?: number,
  slope?: Matrix4,
];
export interface ParkedGroup {
  type: number;
  poses: ParkedPose[];
}
