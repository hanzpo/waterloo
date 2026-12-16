import type { SceneMesh } from "./types.ts";
import * as T from "three";
import { glazing } from "./glazing.ts";
import { canvas, texture } from "./build.ts";
import { perimeterBubblers } from "./perimeter-floor.ts";
import { waterSurface, creekTime } from "./water-surface.ts";

// Existing scanned materials use metre repeats. The GLBs contain no
// duplicate texture images, only metres divided by the capture width.
const palette: Record<string, [string, number, number, number, number]> = {
  "worn road": ["road", 1.12, 1.103, 1.126, 0.186] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "broom finish": ["path", 1.137, 1.089, 1.031, 0.236] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "traffic kerb": ["pebbled", 2.352, 2.267, 2.156, 0.237] as [
    string,
    number,
    number,
    number,
    number,
  ],
  boulevard: ["grass", 0.719, 0.97, 0.819, 0.273] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "rink block": ["stone", 1.584, 1.417, 1.338, 0.219] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "rink white": ["pebbled", 3.237, 3.341, 3.579, 0.091] as [
    string,
    number,
    number,
    number,
    number,
  ],
  felt: ["road", 0.822, 0.816, 0.81, 0.117] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "stadium turf": ["grass", 0.182, 1.064, 1.228, 0.105] as [
    string,
    number,
    number,
    number,
    number,
  ],
  endzone: ["pebbled", 0.67, 0.156, 1.19, 0.077] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "smooth parge": ["pebbled", 2.28, 2.41, 2.65, 0.168] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "arena apron": ["road", 0.884, 0.871, 0.911, 0.213] as [
    string,
    number,
    number,
    number,
    number,
  ],
  blacktop: ["road", 0.797, 0.802, 0.816, 0.146] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "copper brown": ["brick", 0.934, 0.722, 0.71, 0.236] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "charcoal rubber": ["pebbled", 0.46, 0.489, 0.559, 0.197] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "moss rubber": ["pebbled", 0.427, 1.113, 0.809, 0.196] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "sunflower rubber": ["pebbled", 2.918, 1.874, 0.53, 0.166] as [
    string,
    number,
    number,
    number,
    number,
  ],
  corn: ["wood", 1.418, 1.22, 0.681, 0.202] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "bronze patina": ["pebbled", 0.33, 0.43, 0.399, 0.65] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "artificial grass": ["grass", 0.43, 0.856, 0.858, 0.27] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "wet apron": ["road", 0.591, 0.691, 0.847, 0.141] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "buff edging": ["stone", 1.486, 0.972, 0.692, 0.308] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "shade cloth": ["road", 0.61, 0.59, 0.528, 0.13] as [
    string,
    number,
    number,
    number,
    number,
  ],
  hardscape: ["road", 0.86, 0.893, 0.95, 0.19] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "ball dirt": ["ballast", 3.24, 2.17, 1.68, 0.14] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "muted green": ["pebbled", 0.754, 1.917, 1.386, 0.14] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "blue hardcourt": ["pebbled", 0.427, 1.157, 2.299, 0.16] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "batting mat": ["grass", 1.007, 0.817, 0.724, 0.213] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "teak shingle": ["shingle", 0.64, 0.457, 0.489, 0.291] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "tensile white": ["pebbled", 3.231, 3.809, 3.814, 0.065] as [
    string,
    number,
    number,
    number,
    number,
  ],
  windscreen: ["pebbled", 0.144, 2.047, 1.73, 0.099] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "ivory block": ["stone", 1.853, 1.786, 1.421, 0.211] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "butter brick": ["buff", 1.546, 1.635, 1.674, 0.126] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "chimney clay": ["clay", 0.821, 0.715, 0.704, 0.328] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "terracotta roof": ["shingle", 2.8, 1.62, 1.86, 0.29] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "auburn oak": ["wood", 0.811, 0.572, 0.408, 0.418] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "enamel green": ["shingle", 0.128, 1.034, 0.917, 0.322] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "smoke shingle": ["shingle", 0.398, 0.728, 0.872, 0.31] as [
    string,
    number,
    number,
    number,
    number,
  ],
  membrane: ["stone", 0.71, 0.7, 0.67, 0.32] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "fine cast": ["stone", 1.69, 1.62, 1.47, 0.43] as [
    string,
    number,
    number,
    number,
    number,
  ],
  aggregate: ["pebbled", 2.69, 2.59, 2.34, 0.26] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "cut stone": ["stone", 1.1, 1.05, 1.01, 0.64] as [
    string,
    number,
    number,
    number,
    number,
  ],
  limestone: ["streambed", 1.94, 1.79, 1.62, 0.44] as [
    string,
    number,
    number,
    number,
    number,
  ],
  erratics: ["streambed", 1.51, 1.41, 1.33, 0.36] as [
    string,
    number,
    number,
    number,
    number,
  ],
  granite: ["slateTile", 0.49, 0.52, 0.55, 0.26] as [
    string,
    number,
    number,
    number,
    number,
  ],
  cedar: ["wood", 1.01, 0.65, 0.44, 0.44] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "silvered fir": ["wood", 0.94, 1.03, 1.17, 0.33] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "mill oak": ["wood", 0.34, 0.29, 0.27, 0.72] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "weathered steel": ["stone", 0.58, 0.254, 0.143, 0.118] as [
    string,
    number,
    number,
    number,
    number,
  ],
  "grey bark": ["bark", 0.67, 0.58, 0.48, 0.71] as [
    string,
    number,
    number,
    number,
    number,
  ],
  shake: ["shingle", 0.72, 0.52, 0.43, 0.48] as [
    string,
    number,
    number,
    number,
    number,
  ],
  pavers: ["pavers", 1.06, 1.01, 0.99, 0.4] as [
    string,
    number,
    number,
    number,
    number,
  ],
};
export const schoolJoinery = new T.MeshStandardMaterial({
  name: "Park • heritage joinery",
  color: 0x716150,
  roughness: 0.81,
});
export const workshopJoinery = new T.MeshStandardMaterial({
  name: "Park • workshop joinery",
  color: 0x3e564d,
  roughness: 0.76,
});

function joinery(
  o: SceneMesh,
  name: string,
  material: T.MeshStandardMaterial,
  file: string,
) {
  if (!material.map) {
    const map = texture(file);
    map.flipY = false;
    map.userData.sharedCampus = true;
    material.map = map;
    material.color.setHex(0xffffff);
    material.needsUpdate = true;
  }
  if (name === material.name) o.material = material;
  else {
    o.material.map = material.map;
    o.material.side = T.DoubleSide;
    o.material.color.setHex(0xffffff);
    o.material.alphaTest = 0.4;
  }
}

// Perforations and narrow pickets are cutouts. They cost two triangles
// between supports, including the view back through the guard from shore.
const screens = new Map<string, T.CanvasTexture>();
function screen(label: string) {
  if (screens.has(label)) return screens.get(label);
  const pickets = label === "balusters";
  const map = canvas(128, 128, (g, n) => {
    g.strokeStyle = "#fff";
    g.lineWidth = pickets ? 4.7 : label === "net black" ? 2.4 : 1.46;
    g.beginPath();
    if (pickets)
      for (let k = 0; k < 8; k++) {
        g.moveTo(k * 16 + 8, 0);
        g.lineTo(k * 16 + 8, n);
      }
    else
      for (let k = -8; k <= 8; k++) {
        g.moveTo(0, 16 * k);
        g.lineTo(n, n + 16 * k);
        g.moveTo(0, n + 16 * k);
        g.lineTo(n, 16 * k);
      }
    g.stroke();
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(
    label === "backstop mesh" ? 1.72 : 1,
    label === "backstop mesh" ? 1.72 : 1,
  );
  map.anisotropy = 4;
  // Stadium and park meshes stream separately and reuse these cutouts.
  map.userData.sharedCampus = true;
  screens.set(label, map);
  return map;
}
let pavilion: T.Texture;
export function finishPark(
  o: SceneMesh,
  name: string,
  t: Record<string, T.MeshStandardMaterial>,
) {
  const kind = name.slice("Park • ".length);
  const p = palette[kind];
  if (p) {
    const [base, r, g, b, strength] = p;
    const m = (o.material = t[base].clone());
    m.name = name;
    m.color.setRGB(r, g, b);
    if (m.normalMap) m.normalScale.setScalar(strength);
    if (
      ["shade cloth", "tensile white", "windscreen", "moss rubber"].includes(
        kind,
      )
    )
      m.side = T.DoubleSide;
    if (kind === "tensile white") m.emissive.setHex(0x494b4b);
    if (kind === "wet apron") {
      m.envMap = t.windows.envMap;
      m.envMapIntensity = 0.89;
      m.roughness = 0.287;
    }
    if (kind === "granite") m.roughness = 0.29;
    if (kind === "bronze patina") {
      m.envMap = t.windows.envMap;
      m.metalness = 0.59;
      m.roughness = 0.44;
    }
    if (kind === "weathered steel") {
      m.metalness = 0.26;
      m.roughness = 0.63;
    }
    if (kind === "shake" || kind === "enamel green") m.side = T.DoubleSide;
  } else if (kind === "pavilion fittings") {
    const m = o.material;
    m.map = pavilion ??= texture("art/Hilltop");
    m.map.flipY = false;
    m.map.userData.sharedCampus = true;
    m.color.setHex(0xffffff);
    m.alphaTest = 0.35;
    m.side = T.DoubleSide;
  } else if (
    [
      "balusters",
      "screen",
      "nets",
      "net black",
      "backstop mesh",
      "diamond mesh",
    ].includes(kind)
  ) {
    const m = o.material;
    m.map = screen(kind)!;
    m.side = T.DoubleSide;
    m.alphaTest = 0.39;
  } else if (kind === "heritage joinery" || kind === "heritage lattice") {
    joinery(o, name, schoolJoinery, "art/EastPicnic");
  } else if (kind === "workshop joinery" || kind === "workshop sash") {
    joinery(o, name, workshopJoinery, "art/EbyWorkshop");
  } else if (kind === "Perimeter") {
    const m = o.material;
    m.map = texture("art/Perimeter");
    m.map.flipY = false;
    m.emissiveMap = m.map;
    m.emissive.setScalar(0.35);
    m.alphaTest = 0.41;
  } else if (["rills", "spillway"].includes(kind)) {
    const m = (o.material = waterSurface(t.water));
    m.name = name;
    m.color.set(kind === "rills" ? 0x34515e : 0xabc7cb);
    m.envMapIntensity = kind === "rills" ? 1.185 : 0.63;
  } else if (
    ["twilight glass", "amber glass", "gold frit", "champagne frit"].includes(
      kind,
    ) ||
    kind.startsWith("thermal ")
  ) {
    o.material.envMap = t.windows.envMap;
    o.material.envMapIntensity = 1.57;
    if (kind.startsWith("thermal ")) glazing(o.material);
  } else if (
    [
      "foliage",
      "wine",
      "reed",
      "shrubs",
      "playground tube",
      "butterfly black",
      "monarch orange",
      "monarch red",
      "soft white",
      "woven sail",
    ].includes(kind)
  ) {
    o.material.side = T.DoubleSide;
  }
}

// Water rises from individual nozzles. A droplet follows a parabola
// back to the surface. No per-frame CPU updates or extra render passes.
export function silverFountains(group: T.Group) {
  const sprays = (name: string) => {
    const p: number[] = [],
      v: number[] = [],
      drop: number[] = [];
    const spray = (
      x: number,
      y: number,
      z: number,
      h: number,
      r: number,
      n: number,
      heading?: number,
      fall = 0,
    ) => {
      const duration =
        Math.sqrt((2 * h) / 9.81) + Math.sqrt((2 * (h + fall)) / 9.81);
      for (let i = 0; i < n; i++) {
        p.push(x, y, z);
        drop.push(fall);
        v.push(
          i / n,
          duration * (fall ? 1 : 0.83 + 0.17 * Math.sin(i * 3.851)),
          heading ?? i * 2.3999,
          r,
        );
      }
    };
    return { spray, add: () => drawJets(group, name, p, v, drop) };
  };
  // The splash pad sits 400 m away. Give it its own culling bounds.
  const pad = sprays("Bauer splash pad");
  pad.spray(490.79, -8.063, 903.56, 0.56, 0.24, 26);
  pad.spray(498.3, -8.147, 910.63, 0.394, 0.34, 19);
  pad.spray(501.92, -8.229, 905.87, 1.137, 0.332, 37);
  pad.spray(503.42, -8.15, 913.9, 0.91, 0.22, 32);
  pad.spray(493.7, -8.096, 911.73, 0.47, 0.29, 22);
  pad.spray(506.47, -8.187, 912.63, 0.68, 0.203, 32);
  pad.spray(505.11, -8.303, 901.93, 0.54, 0.24, 26);
  for (const [heading, reach, fall] of [
    [0.318, 1.647, 0.4544],
    [2.731, 1.05, 0.4362],
    [-2.5072, 1.57, 0.4332],
    [-1.4182, 1.61, 0.436],
    [-0.5662, 1.68, 0.4574],
  ])
    pad.spray(491.58, -7.6603, 912.14, 0.173, reach, 22, heading, fall);
  pad.spray(489.0758, -7.0564, 904.023, 0.204, 3.061, 36, 0.1698, 1.0702);
  pad.spray(496.8659, -7.2225, 902.6867, 0.204, 3.061, 36, 0.6098, 0.9892);
  pad.add();
  const pool = sprays("Perimeter reflecting pool");
  for (const [x, z, y] of perimeterBubblers)
    pool.spray(x, y, z, 0.116, 0.097, 11);
  pool.add();
  const lake = sprays("Silver Lake fountain jets");
  const cx = 889.77,
    cz = 970.1,
    a = Math.atan2(4.75, 36.8);
  const jet = (
    u: number,
    y: number,
    z: number,
    h: number,
    r: number,
    n: number,
  ) => {
    const x = cx + u * Math.cos(a) + z * Math.sin(a);
    const d = cz - u * Math.sin(a) + z * Math.cos(a);
    lake.spray(x, y, d, h, r, n);
  };
  for (let i = 0; i < 7; i++) {
    const t = (i * 2 * Math.PI) / 7;
    jet(0.71 * Math.cos(t), -6.594, 0.71 * Math.sin(t), 0.57, 0.158, 17);
  }
  jet(0, -6.594, 0, 1.02, 0.186, 33);
  for (let i = 0; i < 11; i++) {
    const t = (i * 2 * Math.PI) / 11;
    jet(2.23 * Math.sin(t), -8.43, 36.48 + 2.23 * Math.cos(t), 0.41, 0.145, 15);
  }
  for (let i = -3; i <= 3; i++) {
    const height = 1.43 - Math.abs(i) * 0.18;
    jet(i * 0.906, -8.742, 31.41, height, 0.117, 25);
  }
  for (const z of [7.04, 12.14, 17.4]) {
    const y = z < 9 ? -7.26 : z < 14 ? -7.88 : -8.49;
    for (let i = -2; i <= 2; i++) jet(i * 0.36, y, z, 0.112, 0.266, 12);
  }
  lake.add();
}
export function drawJets(
  group: T.Group,
  name: string,
  p: number[],
  v: number[],
  drop: number[],
) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  geometry.setAttribute("flight", new T.Float32BufferAttribute(v, 4));
  geometry.setAttribute("drop", new T.Float32BufferAttribute(drop, 1));
  geometry.computeBoundingSphere();
  geometry.boundingSphere!.radius += drop.some(Boolean) ? 3.3 : 1.3;
  const material = new T.PointsMaterial({
    color: 0xd4e7ec,
    size: 0.081,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.creekTime = creekTime;
    shader.vertexShader =
      "uniform float creekTime; attribute vec4 flight; attribute float drop;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
     float phase=fract(flight.x+creekTime/flight.y);
     transformed.y+=4.905*flight.y*flight.y*phase*(1.-phase)-drop*phase;
     transformed.xz+=vec2(cos(flight.z),sin(flight.z))*flight.w*phase;`,
      );
    shader.vertexShader = shader.vertexShader.replace(
      "#include <logdepthbuf_vertex>",
      `if(drop>0.) gl_PointSize*=.48;
       #include <logdepthbuf_vertex>`,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_particle_fragment>",
      `#include <map_particle_fragment>
     diffuseColor.a*=1.-smoothstep(.073,.49,length(gl_PointCoord-.5));`,
    );
  };
  const jets = new T.Points(geometry, material);
  jets.name = name;
  group.add(jets);
}
