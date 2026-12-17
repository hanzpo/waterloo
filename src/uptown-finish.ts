import type {
  WebGLProgramParametersWithUniforms,
  CanvasTexture,
  MeshStandardMaterial,
  Texture,
} from "three";
import type { SceneMesh } from "./types.ts";
import { DoubleSide, ClampToEdgeWrapping, RepeatWrapping } from "three";
import { texture, canvas } from "./build.ts";
import { creekTime } from "./water-surface.ts";

// One original sheet per block, fetched when the first facade streams in.
const sheets = new Map<string, Texture>();
function shopfronts(file = "TownSquare-shopfronts") {
  if (!sheets.has(file)) {
    const sheet = texture("art/" + file);
    sheet.flipY = false;
    sheet.wrapS = sheet.wrapT = ClampToEdgeWrapping;
    sheet.userData.sharedCampus = true;
    sheets.set(file, sheet);
  }
  return sheets.get(file);
}

const surfaces: Record<string, [string, number, number, number]> = {
  "plaza sand": ["path", 1.293, 1.271, 1.234] satisfies [
    string,
    number,
    number,
    number,
  ],
  "rose piers": ["stone", 1.58, 0.83, 0.827] satisfies [
    string,
    number,
    number,
    number,
  ],
  "buff screen": ["stone", 2.03, 1.916, 1.782] satisfies [
    string,
    number,
    number,
    number,
  ],
  "warm stone": ["stone", 1.73, 1.61, 1.5] satisfies [
    string,
    number,
    number,
    number,
  ],
  "ash veneer": ["wood", 1.06, 0.55, 0.263] satisfies [
    string,
    number,
    number,
    number,
  ],
  "pew oak": ["wood", 1.62, 1.25, 0.905] satisfies [
    string,
    number,
    number,
    number,
  ],
  "panel oak": ["wood", 0.618, 0.357, 0.213] satisfies [
    string,
    number,
    number,
    number,
  ],
  terrazzo: ["pebbled", 2.471, 2.329, 2.069] satisfies [
    string,
    number,
    number,
    number,
  ],
  limestone: ["stone", 2.08, 1.75, 1.254] satisfies [
    string,
    number,
    number,
    number,
  ],
  "oak counter": ["wood", 0.704, 0.482, 0.311] satisfies [
    string,
    number,
    number,
    number,
  ],
  "corten steel": ["stone", 0.646, 0.261, 0.144] satisfies [
    string,
    number,
    number,
    number,
  ],
  "weathering steel": ["stone", 0.529, 0.213, 0.149] satisfies [
    string,
    number,
    number,
    number,
  ],
};

// Unlike the horizontal pools the water here moves down a lip. Sample the
// existing normal texture along the fall and reuse the river animation clock.
function cascade(shader: WebGLProgramParametersWithUniforms) {
  shader.uniforms.creekTime = creekTime;
  shader.fragmentShader =
    "uniform float creekTime;\n" +
    shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      `
    vec2 veil = vNormalMapUv * vec2(1.63, .33);
    vec2 drops = texture2D(normalMap, veil + vec2(.008,.53) * creekTime).rg - .5;
    vec2 flow = texture2D(normalMap, veil * vec2(.413,.857) + vec2(-.01,.46) * creekTime).rg - .5;
    normal = normalize(tbn * vec3(.46 * drops + .3 * flow, 1.0));
    diffuseColor.rgb *= .88 + clamp(1.652 * drops.r + .73 * flow.g, -.36, .957);
    `,
    );
}

// Three limestone courses per sheet. Their joints continue through returns.
let sandstone: CanvasTexture;
function churchCourses() {
  if (!sandstone) {
    sandstone = canvas(384, 384, (g, n) => {
      g.fillStyle = "#d8b88e";
      g.fillRect(0, 0, n, n);
      for (let row = 0; row < 3; row++) {
        const v = row * 128;
        g.fillStyle = "#82694e";
        g.fillRect(0, v, n, 1.71);
        g.fillStyle = "#e9cda9";
        g.fillRect(0, v + 1.71, n, 1.42);
        g.fillStyle = "#b79a77";
        g.fillRect(0, v, 1.25, 128);
      }
    });
    sandstone.wrapS = sandstone.wrapT = RepeatWrapping;
  }
  return sandstone;
}

type Textures = Record<string, MeshStandardMaterial>;

function printed(
  m: MeshStandardMaterial,
  sheet: string | undefined,
  glow: number,
) {
  m.map = m.emissiveMap = shopfronts(sheet)!;
  m.color.setScalar(1);
  m.emissive.setScalar(glow);
}
function glazed(
  m: MeshStandardMaterial,
  textures: Textures,
  intensity: number,
  roughness = m.roughness,
) {
  m.envMap = textures.windows.envMap;
  m.envMapIntensity = intensity;
  m.roughness = roughness;
}
function film(m: MeshStandardMaterial) {
  m.transparent = true;
  m.depthWrite = false;
  m.side = DoubleSide;
}
function replaced(o: SceneMesh, name: string, source: MeshStandardMaterial) {
  const material = (o.material = source.clone());
  material.name = name;
  return material;
}

export function finishUptown(o: SceneMesh, name: string, textures: Textures) {
  const kind = name.slice("Mall • ".length);
  const m = o.material;
  switch (kind) {
    case "Marsland glass":
      printed(m, "Marsland-details", 0.079);
      return glazed(m, textures, 1.09, 0.17);
    case "civic print":
    case "BMO enamel":
      return printed(m, "Civic-details", 0.247);
    case "civic glass":
      printed(m, "Civic-details", 0.115);
      return glazed(m, textures, 0.83, 0.286);
    case "cut sandstone":
      m.map = churchCourses();
      m.color.setScalar(1);
      return;
    case "library vision": {
      const pane = replaced(o, name, textures.atrium);
      pane.color.set(0x49626a);
      pane.opacity = 0.33;
      pane.side = DoubleSide;
      pane.depthWrite = false;
      pane.roughness = 0.136;
      pane.envMapIntensity = 0.76;
      return;
    }
    case "rubble stone":
      return printed(m, "WPL-details", 0.08);
    case "books":
    case "library print":
      return printed(m, "WPL-details", 0.34);
    case "library film":
      printed(m, "WPL-details", 0.34);
      return film(m);
    case "strip lights":
      m.emissive.set(0xfff4da);
      m.emissiveIntensity = 1.28;
      m.side = DoubleSide;
      return;
    case "library slate carpet": {
      const carpet = replaced(o, name, textures.broadloom);
      carpet.color.set(0x908f89);
      carpet.emissive.set(0x252528);
      return;
    }
    case "Atrium rooflights":
      glazed(m, textures, 0.83);
      m.side = DoubleSide;
      return;
    case "Erb lettering":
      return printed(m, "ErbLot-details", 0.115);
    case "Erb vision":
      printed(m, "ErbLot-details", 0.115);
      return glazed(m, textures, 0.6, 0.37);
    case "enamel signs":
      return printed(m, undefined, 0.33);
    case "fitted bays":
    case "doors":
      printed(m, undefined, 0.22);
      return glazed(m, textures, 0.6, 0.37);
    case "plantings":
      m.map = shopfronts()!;
      m.color.setScalar(1);
      m.alphaTest = 0.44;
      m.side = DoubleSide;
      return;
    // One alpha-painted transom. Lettering and glass share the same UVs.
    case "entry lettering":
      printed(m, undefined, 0.31);
      film(m);
      return glazed(m, textures, 0.52);
    case "falling water": {
      const fall = replaced(o, name, textures.water);
      fall.color.set(0x617881);
      fall.roughness = 0.184;
      fall.envMapIntensity = 0.82;
      fall.onBeforeCompile = cascade;
      return;
    }
    case "feather grass":
    case "straw tips":
    case "glossy leaves":
    case "geranium petals":
    case "cobalt canvas":
    case "pine canvas":
    case "vermilion":
    case "raspberry umbrella":
    case "storefront aluminium":
      m.side = DoubleSide;
      return;
  }
  if (!surfaces[kind]) return;
  const [key, r, g, b] = surfaces[kind];
  const surface = replaced(o, name, textures[key]);
  surface.color.setRGB(r, g, b);
  if (surface.normalMap) surface.normalScale.setScalar(0.19);
  if (kind.endsWith("steel")) surface.metalness = 0.31;
}
