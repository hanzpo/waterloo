import * as T from "three";
import { type Engine } from "./rho.js";
import type { FromMaker, ToMaker } from "./messages.js";
import { Materials, type OwnShading, type Shape, Shapes, type Worn } from "./objects.js";
import { Textures } from "./textures.js";
export type { OwnShading } from "./objects.js";
export type Room = {
    vertices: number;
    triangles: number;
    clusters: number;
    meshes: number;
    objects: number;
    materials: number;
    skinned: number;
    seenClusters: number;
    seenTriangles: number;
    moving: number;
    bones: number;
};
export type Options = {
    canvas: HTMLCanvasElement;
    wasm: string | URL;
    maker: () => Worker;
    room: Room;
    /** For each texture size, how many plain ones and how many sRGB ones fit. */
    textures: Record<number, [plain: number, srgb: number]>;
    /** WGSL with `own_shading`, `own_alpha` and `own_move`, for materials that have an `OwnShading`. */
    shading?: string;
    /** Most bytes that go to the GPU in one frame. */
    budget?: number;
};
export type Look = {
    ambient: number;
    fog: number;
    fogStart: number;
    exposure: number;
    shadowDistance: number;
    contactShade: number;
    bloom: number;
    sharpen: number;
    grain: number;
    own: [number, number, number, number];
};
/** A box with light that was worked out before. `gain` goes to the light, and `weight` mixes it in. */
export type RoomLight = {
    low: [number, number, number];
    size: [number, number, number];
    weight: number;
    gain: number;
};
type Placed = {
    object: T.Mesh;
    frame: number;
    geometry: T.BufferGeometry;
    version: number;
    material: T.Material | T.Material[];
    turns: number;
    copies: number;
    matrices: number;
    tints: number;
    flags: number;
    shapeTurns: number;
    words: Uint32Array;
    floats: Float32Array;
    objects: number;
    first: number;
    moving: boolean;
    still: number;
    world: Float32Array;
    shapes: Shape[];
    waits: boolean;
};
export declare class RhoRenderer {
    engine: Engine;
    domElement: HTMLCanvasElement;
    materials: Materials;
    textures: Textures;
    shapes: Shapes;
    workers: Worker[];
    budget: number;
    look: Look;
    /** What the scene uses that this renderer does not draw, with one example for each. */
    missing: Map<string, string>;
    frame: number;
    reshaped: boolean;
    arrived: boolean;
    live: Map<T.Mesh<T.BufferGeometry<T.NormalBufferAttributes, T.BufferGeometryEventMap>, T.Material<T.MaterialEventMap>[] | T.Material<T.MaterialEventMap>, T.Object3DEventMap>, Placed>;
    movingWords: Uint32Array<ArrayBuffer>;
    bones: Float32Array;
    boneCount: number;
    matrix: T.Matrix4;
    turned: T.Matrix4;
    color: T.Color;
    lit: T.DirectionalLight | undefined;
    lamps: T.Light[];
    lampsOn: boolean;
    nextWorker: number;
    /** The layers that cast shadows in the light of the sun. */
    casting: T.Layers;
    view: T.Frustum;
    scene: T.Scene;
    camera: T.PerspectiveCamera;
    static open(options: Options): Promise<RhoRenderer>;
    constructor(engine: Engine, { canvas, maker, budget, room }: Options);
    ask(message: ToMaker, transfer?: Transferable[]): void;
    hear(message: FromMaker): void;
    miss(what: string, example: string): void;
    setSize(width: number, height: number): void;
    /** `curve` turns linear light into a finished sRGB colour. */
    setFilm(curve: (r: number, g: number, b: number) => [number, number, number]): void;
    /** Four bytes for each texel. Each colour is the square root of a quarter of the light. */
    setRoomTexels(slot: 0 | 1, [width, height, depth]: [number, number, number], texels: Uint8Array): void;
    setRooms(rooms: [RoomLight, RoomLight]): void;
    render(scene: T.Scene, camera: T.PerspectiveCamera): void;
    light(camera: T.PerspectiveCamera): void;
    walk(object: T.Object3D, layers: T.Layers): void;
    lamp(light: T.Light): void;
    /** Runs what the game itself added to a mesh for each frame that shows it. */
    call(mesh: T.Mesh, seen: boolean): void;
    mesh(mesh: T.Mesh, flags: number): void;
    /** Writes the record's objects. It stays as it was while something it needs is on its way. */
    fill(record: Placed, many: T.InstancedMesh | undefined, bent: T.SkinnedMesh | undefined): void;
    /** Loads everything that the group needs. Returns whether all of it is on the GPU. */
    prepare(root: T.Object3D): boolean;
    /** The length of one unit of the mesh in the world. */
    sizeOf(mesh: T.Mesh): number;
    piecesOf(mesh: T.Mesh): {
        list: {
            shape: Shape;
            worn: Worn;
            colored: boolean;
            each: OwnShading["each"];
        }[];
        waits: boolean;
    };
    pose(mesh: T.SkinnedMesh): number;
    place(record: Placed): void;
    settleDown(record: Placed): void;
    release(record: Placed): void;
    stats(): {
        passes: {
            [k: string]: number;
        };
        clusters: number | undefined;
        triangles: number | undefined;
        lost: number | undefined;
        skipped: number;
        objects: number;
        waiting: number;
    };
}
