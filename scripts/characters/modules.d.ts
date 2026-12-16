declare module "sharp" {
  interface Raw {
    width: number;
    height: number;
    channels: 1 | 2 | 3 | 4;
  }
  interface Layer {
    input: Uint8Array;
    left: number;
    top: number;
    raw: Raw;
  }
  interface Sharp {
    resize(width: number, height: number, options: { fit: "fill" }): Sharp;
    toColourspace(space: string): Sharp;
    ensureAlpha(): Sharp;
    raw(): Sharp;
    png(): Sharp;
    composite(layers: Layer[]): Sharp;
    toBuffer(): Promise<Buffer>;
    toFile(path: string): Promise<unknown>;
  }
  export default function sharp(
    input:
      | string
      | {
          create: {
            width: number;
            height: number;
            channels: 3 | 4;
            background: string;
          };
        },
  ): Sharp;
}

declare module "@gltf-transform/core" {
  export interface Accessor {
    setType(type: string): this;
    setBuffer(buffer: object): this;
    setArray(array: Int16Array | Uint16Array): this;
    setNormalized(normalized: boolean): this;
  }
  export interface Texture {
    setImage(image: Uint8Array): this;
    setMimeType(type: string): this;
  }
  export interface Material {
    setBaseColorTexture(texture: Texture): this;
    setDoubleSided(doubleSided: boolean): this;
    setAlphaMode(mode: "OPAQUE" | "MASK" | "BLEND"): this;
    setAlphaCutoff(cutoff: number): this;
    setRoughnessFactor(factor: number): this;
    setMetallicFactor(factor: number): this;
  }
  export interface PrimitiveTarget {
    setAttribute(name: string, accessor: Accessor): this;
  }
  export interface Primitive extends PrimitiveTarget {
    setIndices(accessor: Accessor): this;
    setMaterial(material: Material): this;
    addTarget(target: PrimitiveTarget): this;
  }
  export interface Mesh {
    addPrimitive(primitive: Primitive): this;
    setExtras(extras: object): this;
  }
  export interface Node {
    setMesh(mesh: Mesh): this;
  }
  export interface Scene {
    addChild(node: Node): this;
  }
  export type ExtensionClass = abstract new (...args: never[]) => object;
  export class Document {
    createScene(name?: string): Scene;
    createBuffer(): object;
    createTexture(name?: string): Texture;
    createMaterial(name?: string): Material;
    createAccessor(): Accessor;
    createPrimitive(): Primitive;
    createPrimitiveTarget(name?: string): PrimitiveTarget;
    createMesh(name?: string): Mesh;
    createNode(name?: string): Node;
    createExtension(extension: ExtensionClass): {
      setRequired(required: boolean): unknown;
    };
  }
  export class NodeIO {
    registerExtensions(extensions: ExtensionClass[]): this;
    registerDependencies(dependencies: Record<string, unknown>): this;
    writeBinary(document: Document): Promise<Uint8Array>;
  }
}

declare module "@gltf-transform/extensions" {
  export const EXTMeshoptCompression: import("@gltf-transform/core").ExtensionClass;
  export const KHRMeshQuantization: import("@gltf-transform/core").ExtensionClass;
  export const KHRTextureBasisu: import("@gltf-transform/core").ExtensionClass;
}
