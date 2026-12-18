import type {
  BufferGeometry,
  InstancedBufferAttribute,
  Material,
  MeshStandardMaterial,
  Object3D,
  Texture,
} from "three";

// What three.js keeps for a program, outside its public types.
export interface Program {
  isReady(): boolean;
  getUniforms(): unknown;
  getAttributes(): unknown;
}
// The state that an object last drew with.
export interface Drew {
  material?: Material | null;
  geometry?: BufferGeometry;
  surface?: number;
  version?: number;
  side?: number;
  map?: Texture | null | undefined;
  alphaMap?: Texture | null | undefined;
  alphaTest?: number;
  colour?: InstancedBufferAttribute | null | undefined;
  program?: Program;
}
export type Slot = "_shadowDraw" | "_sceneDraw";
export type Drawn = Object3D &
  Partial<Record<Slot, Drew>> & {
    geometry: BufferGeometry;
    material: Material | Material[];
    isSkinnedMesh?: boolean;
    isInstancedMesh?: boolean;
    isBatchedMesh?: boolean;
    instanceColor?: InstancedBufferAttribute | null;
    morphTexture?: Texture | null;
  };
// The material state that changes the program.
export type Look = Material &
  Partial<Pick<MeshStandardMaterial, "map" | "alphaMap" | "displacementMap">>;
function kind(o: Drawn, screen: boolean) {
  return (
    (screen ? 32 : 0) |
    (o.isSkinnedMesh ? 1 : 0) |
    (o.isInstancedMesh ? 2 : 0) |
    (o.instanceColor ? 4 : 0) |
    (o.isBatchedMesh ? 8 : 0) |
    (o.morphTexture ? 16 : 0)
  );
}

// Geometry and material state that change the program. The renderer's
// shadow pass reuses one depth material for many casters and resets its
// side and maps before each draw, so this must be read at draw time.
const features = new WeakMap<BufferGeometry, number>();
function geometryBits(g: BufferGeometry) {
  let bits = features.get(g);
  if (bits === undefined) {
    const a = g.attributes;
    bits =
      (a.uv1 ? 1 : 0) |
      (a.uv2 ? 2 : 0) |
      (a.uv3 ? 4 : 0) |
      (a.color?.itemSize === 4 ? 8 : 0) |
      (a.tangent ? 16 : 0) |
      (g.morphAttributes.position ? 32 : 0) |
      (g.morphAttributes.normal ? 64 : 0) |
      (g.morphAttributes.color ? 128 : 0);
    features.set(g, bits);
  }
  return bits;
}
export function shapeOf(o: Drawn, screen: boolean, g: BufferGeometry, m: Look) {
  return (
    kind(o, screen) +
    64 * geometryBits(g) +
    16384 *
      (m.side +
        4 * (m.map ? 1 : 0) +
        8 * (m.alphaMap ? 1 : 0) +
        16 * (m.alphaTest > 0 ? 1 : 0) +
        32 * (m.displacementMap ? 1 : 0) +
        64 * (m.vertexColors ? 1 : 0) +
        128 * (m.clippingPlanes?.length ?? 0))
  );
}

// The state that the shadow pass resets before each draw.
export type State = {
  [K in "side" | "map" | "alphaMap" | "alphaTest" | "displacementMap"]: Look[K];
};
export const stateOf = (m: Look): State => ({
  side: m.side,
  map: m.map,
  alphaMap: m.alphaMap,
  alphaTest: m.alphaTest,
  displacementMap: m.displacementMap,
});

// The blend state and the target that a pipeline is built for.
export const pipelineKey = (surface: number, material: Material) =>
  surface * 64 +
  (material.transparent ? material.blending * 2 + 1 : 0) +
  (material.colorWrite ? 0 : 32);

const layouts = new WeakMap<BufferGeometry, string>();
export function layout(geometry: BufferGeometry, object: Drawn) {
  let sig = layouts.get(geometry);
  if (sig === undefined) {
    sig = "";
    for (const [name, a] of Object.entries(geometry.attributes))
      sig +=
        name + a.itemSize + (a.array?.constructor.name ?? "") + a.normalized;
    layouts.set(geometry, sig);
  }
  return object.isInstancedMesh
    ? sig + (object.instanceColor ? "#ic" : "#i")
    : sig;
}
