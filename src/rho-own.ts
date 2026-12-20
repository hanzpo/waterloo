import type { BufferGeometry, Material } from "three";
import type { OwnShading } from "./rho/index.js";
import type { MeshStandardMaterial } from "three";

// The cases of the switch in own_shading in rho-shading.wgsl.
export const kinds = {
  glazing: 1,
  vision: 2,
  visionFrit: 3,
  hallFloor: 4,
  printedGlass: 5,
  redPavers: 6,
  basin: 7,
  quarry: 8,
  fascia: 9,
  serviceAsphalt: 10,
  grass: 11,
  verge: 12,
  splitface: 13,
  eastColumn: 14,
  honedColumn: 15,
  computerColumn: 16,
  goldenBrick: 17,
  serviceBrick: 18,
  ivoryBrick: 19,
  palePrecast: 20,
  workshopBrick: 21,
  computerBrick: 22,
  tunnelTile: 23,
  paintedBlock: 24,
  hollowCore: 25,
  corrugated: 26,
  officeBlinds: 27,
  studdedRubber: 28,
  staggeredSlate: 29,
  cascade: 30,
  kitchenTile: 31,
  towerPanel: 32,
  weathered: 33,
  rill: 34,
  ripples: 35,
  cpaMark: 36,
  print: 37,
  financeWeave: 38,
  cubeWeave: 39,
  deckWeave: 40,
  battens: 41,
  blockwork: 42,
  limestone: 43,
  webbing: 44,
  perforations: 45,
  ivoryStone: 46,
  iconBrick: 47,
  maple: 48,
  poolWater: 49,
  graphiteFloor: 50,
  workshopVinyl: 51,
  acousticTile: 52,
  loopCarpet: 53,
  quadBrick: 54,
  interlock: 55,
  pouredFloor: 56,
  clearPrint: 57,
  twoSidedFlag: 58,
  formedConcrete: 59,
  ribbon: 60,
  fabric: 61,
  mcBrick: 62,
  boards: 63,
  ribbedMetal: 64,
  joints: 65,
  wcriShingle: 66,
  plazaSiding: 67,
  plazaShingle: 68,
  plazaDiamond: 69,
  plazaCubes: 70,
  plazaStripes: 71,
  plazaStone: 72,
  plazaFieldstone: 73,
  plazaTile: 74,
  plazaGreyTile: 75,
  courtBlock: 76,
  courtTimber: 77,
  courtMosaic: 78,
  courtPaint: 79,
  westBoards: 80,
  westBroom: 81,
  westCeramic: 82,
  westDamask: 83,
  westTile: 84,
  westLeaves: 85,
  phoSheet: 86,
  phoSilk: 87,
  phoCork: 88,
  phoLaminate: 89,
  phoSlabs: 90,
  phoFilm: 91,
  walkerCloth: 92,
  walkerHair: 93,
  curls: 94,
  outfit: 95,
  details: 96,
  face: 97,
  city: 98,
  busDisplay: 99,
  fenceBand: 100,
  leaves: 101,
  flag: 102,
  jet: 103,
  puff: 104,
  spark: 105,
};
export type Kind = keyof typeof kinds;
export type LocalFinish = (material: MeshStandardMaterial, kind: Kind) => void;

// Gives a material one of the game's own shadings. A clone of the material does
// not keep it, as with the GLSL patches of three.js.
export function own(
  kind: Kind,
  more: Omit<OwnShading, "kind"> = {},
): Material["onBeforeCompile"] {
  return Object.assign(() => {}, { rho: { kind: kinds[kind], ...more } });
}

// Packs an attribute into the four bytes that a shading gets for each vertex.
export const perVertex =
  (name: string, ...scale: number[]) =>
  ({ attributes }: BufferGeometry) => {
    const from = attributes[name];
    const bytes = new Uint8Array(from.count * 4);
    for (let i = 0; i < from.count; i++)
      scale.forEach((size, j) => {
        const value = from.getComponent(i, j) * size;
        bytes[i * 4 + j] = Math.max(0, Math.min(255, Math.round(value)));
      });
    return bytes;
  };
