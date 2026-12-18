import type { SceneMesh } from "./types.ts";
import * as T from "three";
import { acousticTile } from "./acoustic.ts";
import { texture, textures } from "./build.ts";
import { glazing } from "./glazing.ts";
import { isLaurier } from "./laurier.ts";
import { siteSheathing } from "./m4-site.ts";
import {
  computerBrick,
  computerColumn,
  corrugated,
  eastColumn,
  goldenBrick,
  hollowCore,
  honedColumn,
  ivoryBrick,
  officeBlinds,
  paintedBlock,
  palePrecast,
  serviceBrick,
  splitface,
  staggeredSlate,
  studdedRubber,
  tunnelTile,
  workshopBrick,
} from "./model-shaders.ts";
import { physicsSiding, warningStud } from "./model-textures.ts";
import { snackDisplay } from "./snack-display.ts";
import { waterSurface } from "./water-surface.ts";
import { graphiteFloor } from "./woodbridge-finish.ts";
import { workshopVinyl } from "./workshop-vinyl.ts";

// How a named Blender material looks in the game. `use` shares a texture set,
// `from` copies one, and neither keeps the material of the model. `tint`
// multiplies the colour of the model into the copy.
interface Surface {
  use?: string;
  from?: string;
  tint?: number | undefined;
  rgb?: [r: number, g: number, b: number];
  hex?: number;
  normal?: number;
  roughness?: number;
  metalness?: number;
  opacity?: number;
  reflect?: number;
  ao?: number;
  emissive?: number;
  glow?: number;
  side?: T.Side;
  depthWrite?: boolean;
  vertexColors?: boolean;
  shader?: T.Material["onBeforeCompile"];
  also?: (material: T.MeshStandardMaterial) => void;
}
type Look = Surface | ((code: string) => Surface | undefined);

// A model texture has its first row at the top.
function picture(material: T.MeshStandardMaterial, map: T.Texture) {
  material.map = map;
  map.flipY = false;
}

const only =
  (codes: string[], surface: Surface): Look =>
  (code) =>
    codes.includes(code) ? surface : undefined;
// The first surface is for every building without one of its own.
const per =
  (usual: Surface, own: Record<string, Surface>): Look =>
  (code) =>
    own[code] ?? usual;

const honed: Surface = {
  from: "pebbled",
  rgb: [3.42, 3.84, 4.382],
  normal: 0.074,
  shader: honedColumn,
};
const eastHoned: Surface = { ...honed, normal: 0.041, shader: eastColumn };
const pebbles: Surface = {
  from: "pebbled",
  rgb: [2.281, 2.511, 2.838],
  normal: 0.453,
};
const greyTerrazzo: Surface = {
  from: "terrazzo",
  rgb: [1.293, 1.759, 2.365],
  roughness: 0.323,
};
const atrium: Surface = { from: "atrium", opacity: 0.27, depthWrite: false };
const laurierAtrium: Surface = {
  ...atrium,
  hex: 0x7393a3,
  reflect: 0.83,
  opacity: 0.39,
};
const atriums: Record<string, Surface> = {
  DC: { ...atrium, hex: 0x568ba0, reflect: 0.86, opacity: 0.514 },
  E3: { ...atrium, hex: 0x51637a, reflect: 1.013, opacity: 0.519 },
  LIB: {
    ...atrium,
    hex: 0x41606b,
    reflect: 0.81,
    roughness: 0.155,
    opacity: 0.42,
  },
  C2: {
    ...atrium,
    hex: 0x514e47,
    reflect: 0.881,
    metalness: 0.372,
    opacity: 0.576,
  },
};
const station: Surface = {
  ...atrium,
  side: T.DoubleSide,
  opacity: 0.234,
  reflect: 0.807,
};
const atriumOf = (code: string) =>
  atriums[code] ?? (isLaurier(code) ? laurierAtrium : atrium);
const spandrel: Surface = {
  from: "pebbled",
  normal: 0.176,
  rgb: [2.682, 2.937, 3.113],
  side: T.FrontSide,
};
const tactile: Surface = {
  normal: 0.73,
  also: (m) => (m.normalMap = warningStud()),
};
const diffuser: Surface = { emissive: 0xfff4dc, glow: 1.97 };
const tunnel: Surface = { shader: tunnelTile };
const block: Surface = { shader: paintedBlock };
const vinyl: Surface = {
  shader: workshopVinyl,
  roughness: 0.331,
  reflect: 0.219,
};
const twoSided: Surface = { side: T.DoubleSide };
const eitPrecast: Surface = {
  from: "pebbled",
  normal: 0.053,
  ao: 0.195,
  rgb: [0.76, 0.76, 0.77],
  shader: palePrecast,
};
const bridgeGlass: Look = (code) => ({
  from: "insideGlass",
  opacity: code === "DC" ? 0.352 : 0.169,
  hex: 0x7392a2,
  roughness: 0.099,
  reflect: 0.817,
});
const castWall: Surface = {
  from: "stone",
  normal: 0.273,
  rgb: [1.436, 1.413, 1.405],
};
const oxidised: Surface = {
  from: "pebbled",
  normal: 0.174,
  metalness: 0.337,
  tint: 2.701,
};
const residencePrecast: Surface = {
  from: "pebbled",
  normal: 0.107,
  tint: 5.28,
};
const residenceTimber: Surface = { from: "wood", normal: 0.107, tint: 4.32 };
const gradWood: Surface = { from: "wood", normal: 0.129, tint: 3.86 };
const gradStone: Surface = { from: "stone", normal: 0.142, tint: 2.1 };
const broadloom: Surface = { use: "broadloom" };
const lazUpholstery: Surface = {
  normal: 0.21,
  also: (m) => (m.normalMap = textures.broadloom.normalMap),
};

const surfaces: Record<string, Look> = {
  "Acoustic tile": { shader: acousticTile },
  "Amber film": {
    from: "atrium",
    hex: 0xb7320e,
    opacity: 0.434,
    roughness: 0.12,
    metalness: 0.491,
    emissive: 0x751609,
    reflect: 0.941,
  },
  "Amber insulating glass": {
    from: "glass",
    hex: 0xf06421,
    reflect: 1.641,
    roughness: 0.094,
    metalness: 0.536,
    emissive: 0x75200a,
  },
  "Amber troffers": { emissive: 0xff6e03, glow: 2.993 },
  "Atrium laminate": atriumOf,
  "Batten diffuser": diffuser,
  "Blue curtain glass": {
    from: "glass",
    hex: 0x50677a,
    reflect: 1.04,
    roughness: 0.116,
  },
  "Blue stair laminate": {
    from: "insideGlass",
    opacity: 0.569,
    hex: 0x285277,
  },
  "Board formed concrete": per(
    { use: "stone" },
    { QNC: { from: "stone", normal: 0.296, rgb: [1.584, 1.719, 1.91] } },
  ),
  "Boardwalk plaque": {
    also: (m) => picture(m, texture("art/park-boardwalk")),
  },
  Brick: per(
    { use: "brick" },
    { ERC: { from: "brick", normal: 0.28, rgb: [1.12, 1.39, 1.54] } },
  ),
  "Bridge tile": {
    from: "terrazzo",
    rgb: [1.712, 1.915, 2.153],
    roughness: 0.434,
  },
  "Buff masonry": per(
    { use: "buff" },
    {
      PHY: { from: "buff", normal: 0.37, rgb: [1.19, 1.05, 0.91] },
      E3: { from: "buff", normal: 0.262, shader: workshopBrick },
      C2: { from: "buff", normal: 0.322, shader: computerBrick },
    },
  ),
  "Bush hammered soffit": { ...spandrel, rgb: [3.052, 3.18, 3.5] },
  "Campus Court cedar": per(
    { from: "shingle", rgb: [0.87, 0.729, 0.613], roughness: 0.886 },
    { TH: { from: "shingle", rgb: [0.61, 1.1, 1.63], roughness: 0.886 } },
  ),
  "Carpet tiles": only(["EC4", "EC5"], broadloom),
  "Ceiling panels": only(["STC"], { shader: acousticTile }),
  "Cleanroom orange": { emissive: 0x992409, glow: 0.85 },
  "Clear interior glazing": { from: "insideGlass", opacity: 0.203 },
  "Concrete spandrels": spandrel,
  "Conrad LED": { emissive: 0x338aff, glow: 3.14 },
  "Conrad coffers": { emissive: 0x002caa, glow: 1.345 },
  "Coutts • basalt tile": {
    from: "terrazzo",
    rgb: [0.541, 0.642, 0.733],
    roughness: 0.491,
  },
  "Coutts • oak": { from: "wood", rgb: [1.026, 0.885, 0.658], normal: 0.157 },
  "Coutts • quarry tile": {
    from: "terrazzo",
    rgb: [2.863, 1.129, 0.688],
    roughness: 0.269,
  },
  "CPH • CnD tile": {
    from: "terrazzo",
    rgb: [2.586, 1.829, 1.054],
    roughness: 0.457,
  },
  "CPH • face brick": { from: "buff", normal: 0.36, rgb: [1.35, 1.19, 1.028] },
  "CPH • lobby quarry tile": {
    from: "terrazzo",
    rgb: [1.24, 0.971, 0.774],
    roughness: 0.457,
  },
  "CPH • precast": { from: "pebbled", rgb: [1.235, 1.132, 0.97] },
  "Dark textured union masonry": {
    from: "brick",
    normal: 0.42,
    rgb: [0.425, 0.455, 0.484],
  },
  "Davis bridge laminate": bridgeGlass,
  "Davis broadloom": broadloom,
  "Davis corrugated trim": { shader: corrugated },
  "Deli wrappers": {
    metalness: 0.084,
    roughness: 0.283,
    also: (m) => picture(m, snackDisplay()),
  },
  "E3 bridge glass": bridgeGlass,
  "E3 cream block": block,
  "E3 linen border": vinyl,
  "E6 bridge glass": {
    from: "atrium",
    opacity: 0.211,
    hex: 0x97b3c0,
    reflect: 0.63,
    roughness: 0.142,
    depthWrite: false,
  },
  "E7 insulated base": {
    from: "windows",
    hex: 0x74929a,
    metalness: 0.56,
    reflect: 0.651,
    also: glazing,
  },
  "East 5 limestone precast": {
    from: "pebbled",
    rgb: [2.984, 2.641, 2.251],
    normal: 0.151,
  },
  "EC4 bronze insulating": {
    from: "atrium",
    hex: 0x41302a,
    opacity: 0.825,
    reflect: 0.942,
  },
  "EC4 fluted spandrels": {
    from: "pebbled",
    rgb: [1.612, 1.269, 1.042],
    normal: 0.281,
  },
  "EC4 white cast piers": {
    from: "pebbled",
    rgb: [3.662, 3.478, 3.241],
    normal: 0.151,
  },
  "EC5 low-E laminated": {
    from: "atrium",
    hex: 0x3a3231,
    opacity: 0.711,
    reflect: 1.058,
  },
  "EIT cantilever soffit": eitPrecast,
  "EIT exposed aggregate": {
    from: "pebbled",
    rgb: [1.392, 1.368, 1.29],
    normal: 0.367,
  },
  "EIT ivory face brick": { from: "buff", normal: 0.19, shader: ivoryBrick },
  "EIT pale precast": eitPrecast,
  "EIT service brick": { from: "buff", normal: 0.196, shader: serviceBrick },
  "EIT vertical louvers": { shader: officeBlinds },
  "Enamel spots": tunnel,
  "Engineering skylight": {
    from: "atrium",
    opacity: 0.424,
    emissive: 0xafcee5,
    glow: 0.75,
  },
  "Engineering • ash": { from: "wood", normal: 0.147, rgb: [1.81, 1.83, 1.76] },
  "Engineering • monitor": { emissive: 0x345371 },
  "Engineering • rail": {
    from: "wood",
    normal: 0.147,
    rgb: [1.279, 0.697, 0.387],
  },
  "Engineering • sandstock": {
    from: "buff",
    normal: 0.34,
    rgb: [1.46, 1.018, 0.774],
  },
  "Exposed hollow core": { shader: hollowCore },
  "Extruded graphite fins": twoSided,
  "Gallery light": { emissive: 0xffedbf },
  "Garden specimens": {
    from: "marble",
    normal: 0.39,
    vertexColors: true,
    rgb: [2.28, 2.41, 2.73],
    also: (m) => (m.map = textures.streambed.map),
  },
  "Glacial splitface block": {
    from: "quartz",
    normal: 0.68,
    shader: splitface,
  },
  "GlasRoc sheathing": { also: (m) => (m.map = siteSheathing()) },
  "Golden buff face brick": { from: "buff", normal: 0.37, shader: goldenBrick },
  "Graduate • amber wood": gradWood,
  "Graduate • bar top": gradWood,
  "Graduate • cedar": gradWood,
  "Graduate • exposed timber": gradWood,
  "Graduate • red shingle": gradStone,
  "Graduate • sawn stone": gradStone,
  "Graduate • stained oak": gradWood,
  "Graduate • white limewash": { from: "pebbled", normal: 0.092, tint: 4.62 },
  "Hagey • clinker": {
    from: "brick",
    normal: 0.309,
    rgb: [0.981, 0.781, 0.717],
  },
  "Hagey • stage maple": {
    from: "wood",
    normal: 0.124,
    rgb: [0.87, 0.61, 0.48],
  },
  "Heated glazing": (code) =>
    code === "ION" || code === "ION-Park" ? station : atriumOf(code),
  "Honed column": per(honed, {
    PSE: eastHoned,
    E5: eastHoned,
    E6: eastHoned,
    C2: { ...honed, shader: computerColumn },
  }),
  "Internal glass": { hex: 0x56636e, emissive: 0x262521, reflect: 0.202 },
  "Ironspot clay brick": { use: "ironspot" },
  "LAZ • aubergine": only(["LAZ"], lazUpholstery),
  "LAZ • blue grey": only(["LAZ"], lazUpholstery),
  "LAZ • grasses": twoSided,
  "LAZ • lime upholstery": only(["LAZ"], lazUpholstery),
  "Mature cast wall": castWall,
  "Millar buff brick": {
    from: "buff",
    rgb: [1.48, 1.16, 0.991],
    normal: 0.328,
  },
  "Millar ironspot brick": {
    from: "brick",
    rgb: [1.06, 0.924, 0.821],
    normal: 0.328,
  },
  "Oiled teak": only(["PHY"], {
    from: "wood",
    rgb: [0.974, 0.523, 0.295],
    normal: 0.13,
  }),
  "Opal pendant lens": { emissive: 0xffc57d, glow: 2.4 },
  "Orientation tie": twoSided,
  "Overpass lens": diffuser,
  "Oxidised channel steel": oxidised,
  "Pale fieldstone": { use: "marble" },
  "Pebble infill": per(pebbles, { C2: { ...pebbles, shader: computerColumn } }),
  "Platform concrete": {
    from: "pebbled",
    rgb: [3.406, 3.227, 3.097],
    normal: 0.231,
  },
  "Polished cream mosaic": {
    from: "terrazzo",
    rgb: [1.853, 2.154, 2.4],
    roughness: 0.323,
  },
  "Polished graphite": { shader: graphiteFloor },
  "Polished grey terrazzo": per(greyTerrazzo, {
    PHY: { ...greyTerrazzo, rgb: [0.58, 0.63, 0.68] },
  }),
  "Polycarbonate light wells": { emissive: 0xfff8e6, glow: 0.94 },
  "Porcelain cylinder": diffuser,
  "Porter limestone": { ...spandrel, normal: 0.078, rgb: [4.163, 4.541, 5.12] },
  "Reflective insulating glass": {
    from: "glass",
    hex: 0x617a8e,
    reflect: 1.04,
    roughness: 0.116,
  },
  "Residence • amber precast": {
    ...residencePrecast,
    tint: undefined,
    rgb: [2.967, 2.543, 2.323],
  },
  "Residence • ash": residenceTimber,
  "Residence • buff brick": {
    from: "buff",
    normal: 0.271,
    rgb: [1.116, 1.239, 1.582],
  },
  "Residence • laminated birch": residenceTimber,
  "Ribbon glazing": { use: "windows" },
  "Roof laminate": twoSided,
  "Sandstone block": block,
  "Sawn tread": castWall,
  Sedum: { use: "grass" },
  "Shop floor laminate": {
    from: "glass",
    hex: 0x5f686f,
    roughness: 0.093,
    reflect: 1.242,
    metalness: 0.716,
  },
  "Skylight frit": { use: "daylight" },
  Slate: { from: "stone", hex: 0x696970 },
  "Staggered slate": { from: "quartz", shader: staggeredSlate },
  "Stained ash battens": {
    from: "wood",
    rgb: [0.707, 0.465, 0.348],
    normal: 0.145,
  },
  "Steel enamel": { hex: 0xededeb, emissive: 0x525354 },
  "Studded stair rubber": { shader: studdedRubber },
  "Tactile black": tactile,
  "Tactile yellow": tactile,
  "Tunnel blue": tunnel,
  "Union brick": { from: "brick", normal: 0.42, rgb: [1.36, 1.269, 1.04] },
  "UWP brown aggregate": { from: "pebbled", tint: 5.15, normal: 0.465 },
  "UWP precast panels": { from: "pebbled", tint: 6.33, normal: 0.081 },
  "Viridian insulating units": {
    from: "atrium",
    hex: 0x428f8f,
    reflect: 1.18,
    roughness: 0.124,
    opacity: 0.384,
  },
  "Walnut veneer": { from: "wood", rgb: [0.793, 0.715, 0.583], normal: 0.104 },
  "Waterstruck clay": { use: "clay" },
  "Wayfinding yellow": tunnel,
  "Weathering scale": oxidised,
  "West lab insulating glass": {
    from: "glass",
    hex: 0x64738a,
    roughness: 0.146,
    reflect: 1.134,
    metalness: 0.758,
  },
  "WLL • carpet sand": broadloom,
  "WLL • garden": { use: "grass" },
  "Woodbridge insulating glass": {
    from: "atrium",
    opacity: 0.338,
    hex: 0x70929f,
    reflect: 0.873,
    roughness: 0.142,
    depthWrite: false,
  },
  "Workshop vinyl": vinyl,
  "WQD • lawn": { use: "grass" },
  "Wright vision": only(["DWE"], {
    from: "atrium",
    opacity: 0.447,
    hex: 0x8799a1,
  }),
};

// Surfaces that need more than the table can say.
const special: Record<string, (o: SceneMesh, code: string) => void> = {
  "Dark grey ribbed metal"(o, code) {
    if (code === "PHY") o.material = physicsSiding();
  },
  "E3 flume surface"(o) {
    const film = waterSurface(textures.water);
    film.name = o.material.name;
    film.color.set(0x79a59b);
    film.envMapIntensity = 0.26;
    o.material = film;
  },
  "FNCC • broadloom"(o) {
    if (!o.geometry.hasAttribute("color")) return;
    o.material = textures.broadloom.clone();
    o.material.color.setScalar(1);
    o.material.vertexColors = true;
  },
};

function apply(o: SceneMesh, s: Surface) {
  const { color } = o.material;
  if (s.use) o.material = textures[s.use];
  if (s.from) o.material = textures[s.from].clone();
  const m = o.material;
  if (s.tint !== undefined) m.color.copy(color).multiplyScalar(s.tint);
  if (s.rgb) m.color.setRGB(...s.rgb);
  if (s.hex !== undefined) m.color.set(s.hex);
  if (s.normal !== undefined) m.normalScale.setScalar(s.normal);
  if (s.emissive !== undefined) m.emissive.set(s.emissive);
  if (s.shader) m.onBeforeCompile = s.shader;
  m.roughness = s.roughness ?? m.roughness;
  m.metalness = s.metalness ?? m.metalness;
  m.opacity = s.opacity ?? m.opacity;
  m.envMapIntensity = s.reflect ?? m.envMapIntensity;
  m.aoMapIntensity = s.ao ?? m.aoMapIntensity;
  m.emissiveIntensity = s.glow ?? m.emissiveIntensity;
  m.side = s.side ?? m.side;
  m.depthWrite = s.depthWrite ?? m.depthWrite;
  m.vertexColors = s.vertexColors ?? m.vertexColors;
  s.also?.(m);
}

export function finishSurface(o: SceneMesh, name: string, code: string) {
  const look = surfaces[name],
    surface = typeof look === "function" ? look(code) : look;
  if (surface) apply(o, surface);
  else if (name.startsWith("Residence • ") && name.endsWith("precast"))
    apply(o, residencePrecast);
  special[name]?.(o, code);
}
