import * as T from "three";
import type { Engine } from "./rho.js";
import type { MeshJob } from "./messages.js";
import type { Textures } from "./textures.js";
/** Set `material.userData.rho` to one of these to choose a shading from the WGSL that the game gave. */
export type OwnShading = {
    kind: number;
    a?: number;
    b?: number;
    thin?: boolean;
};
type Standard = T.MeshStandardMaterial & T.MeshBasicMaterial;
export type Worn = {
    index: number;
    frame: number;
    hidden: boolean;
    turn: number;
};
export declare class Materials {
    worn: Map<T.Material<T.MaterialEventMap>, Worn & {
        floats: Float32Array;
        words: Uint32Array;
    }>;
    next: Float32Array<ArrayBuffer>;
    nextWords: Uint32Array<ArrayBuffer>;
    engine: Engine;
    textures: Textures;
    constructor(engine: Engine, textures: Textures);
    /** Returns nothing while a texture is still on its way. `turn` grows when objects must be set again. */
    wear(material: T.Material, frame: number): Worn | undefined;
    drop(material: T.Material): void;
    describe(material: Standard): boolean;
}
export type Shape = {
    key: number;
    version: number;
    first: number;
    count: number;
    part: number;
    turn: number;
    waits: boolean;
};
/** Geometry that the worker turns into meshes. */
export declare class Shapes {
    byName: Map<string, Shape>;
    byKey: Map<number, Shape>;
    parts: Map<number, {
        shapes: Shape[];
        live: number;
    }>;
    jobs: MeshJob[];
    arriving: {
        part: number;
        meshes: {
            key: number;
            first: number;
            count: number;
        }[];
    }[];
    next: number;
    engine: Engine;
    constructor(engine: Engine);
    /** Returns the meshes for this part of the geometry, or nothing while they are not on the GPU yet. */
    find(geometry: T.BufferGeometry, start: number, count: number, uv: T.Matrix3 | undefined, flip: boolean, inside: boolean, metres: number): Shape | undefined;
    arrive(bytes: Uint8Array, meshes: {
        key: number;
        first: number;
        count: number;
    }[]): void;
    /** Puts finished packs to use. Returns whether there were any. */
    settle(): boolean;
    drop(name: string, shape: Shape): void;
    dropped: boolean;
    leave(shape: Shape): void;
    old: number[];
    /** Call this after no object uses the replaced meshes any more. */
    sweep(): void;
}
export declare function versionOf({ index, attributes }: T.BufferGeometry): number;
export {};
