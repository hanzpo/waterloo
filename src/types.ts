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
import type { createCar } from "./car-model.ts";
import type { Player, WallEdge } from "./motion.ts";

// What traversing a loaded scene yields once "isMesh" has been checked.
export type SceneMesh = Mesh<BufferGeometry, MeshStandardMaterial> &
  Partial<
    Pick<
      InstancedMesh,
      "isInstancedMesh" | "boundingBox" | "count" | "instanceMatrix" | "dispose"
    >
  > &
  Partial<Pick<SkinnedMesh, "isSkinnedMesh" | "skeleton" | "bindMatrix">>;

export type Point = [x: number, z: number];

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

export type Detail = (position: Vector3, phone?: boolean) => void;

export interface CityTile {
  a: number[][];
  b: number[][];
  r: number[][];
}

export interface StreetTile {
  ways?: number[];
  surfaces?: [number[][], number[][]][];
  verge?: number[];
  tails?: Record<string, number[][]>;
  cycles?: number[][];
  mallTrees?: number[];
  highway?: boolean;
  allen?: boolean;
}

export interface Pose {
  x: number;
  y: number;
  z: number;
  angle: number;
}

// Parked and driven cars share one record. The driving state is only
// meaningful once someone takes the wheel or a crash sets the car loose.
export interface Car extends Pose {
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
  model: any;
  base: Matrix4;
  seat: Matrix4;
  slope: Matrix4;
  origin: Pose & { slope: Matrix4 };
  mesh: ReturnType<typeof createCar>;
  rig: ReturnType<typeof createCar> | null;
  edge: WallEdge | null;
  driver: Player | null;
  entry: {
    mode: string;
    t: number;
    start?: { x: number; z: number; angle: number };
    remote?: boolean;
    [key: string]: any;
  } | null;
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
  body: any;
  jam: any;
  trail: any[];
  offset: Pose | null;
  knocks: any[];
  dents?: number[];
  shaped?: number[];
  crushed: number;
  power: number;
  bent: number;
  smoke: number;
  shunt: (() => void) | null;
}

export interface Door {
  building: string;
  x: number;
  y: number;
  z: number;
  angle: number;
  width: number;
  clear: number;
  nx: number;
  nz: number;
  name?: string;
  kind?: string;
  swing?: number;
  internal?: boolean;
  [detail: string]: any;
}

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
  levels: string,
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
}
