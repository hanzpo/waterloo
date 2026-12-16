import type { WebGLProgramParametersWithUniforms } from "three";
import type { SceneMesh } from "./types.ts";
import type { CanvasTexture, MeshStandardMaterial } from "three";
import { canvas } from "./build.ts";

// Each form liner occupies a different band of U on a common 2.4 m grid.
// The facing next to the stairs is ribbed, while the cantilevers over the
// bike courts are flat. Filter the grooves down to their average at a distance.
function formedConcrete(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader
    .replace(
      "#include <map_fragment>",
      `#include <map_fragment>
      float liner = floor(vMapUv.x / 64. + .5);
      vec2 wall = vec2(vMapUv.x - liner * 64., 1. - vMapUv.y) * 2.4;
      float flute = wall.x / .0635, footprint = fwidth(flute);
      float folds = (1. - smoothstep(.125, .472, footprint)) * float(liner == 2.);
      float groove = fract(flute + .5) - .5;
      float valley = 1. - smoothstep(.092, .238, abs(groove));
      float shoulder = sign(groove) * (1. - smoothstep(.011, .145, abs(abs(groove) - .17)));
      vec2 grid = vec2(wall.x / 3.035, (wall.y - .908) / 3.82);
      if (liner == 3.) grid = wall / vec2(3.04, 2.32);
      if (liner == 4.) grid = vec2((wall.x - .677) / 2.996, 0.5);
      vec2 d = abs(fract(grid + .5) - .5);
      if (liner == 2. || liner == 1.) d.y = min(d.y, abs(fract(grid.y + .18) - .5));
      vec2 fw = max(fwidth(grid), vec2(.00001));
      vec2 seam = 1. - smoothstep(vec2(.0009) - fw*.5, vec2(.0031) + fw*.5, d);
      seam *= min(vec2(1.), vec2(.0045) / fw);
      if (liner == 2.) seam.x *= .27;
      float joint = max(seam.x, seam.y);
      float batch = fract(43.5 * fract(dot(floor(grid), vec2(.0781,.0135))));
      vec3 face = mix(diffuseColor.rgb, vec3(.396,.386,.353), .39);
      if (liner == 2.) face *= vec3(.842,.816,.794);
      if (liner == 4.) face *= vec3(1.28,1.33,1.406);
      float streak = texture2D(map, vMapUv * vec2(2.78,.24)).r - .156;
      float runoff = smoothstep(.35, 1., fract(grid.y + .18));
      face *= .967 + .066*batch + streak*(.897 + 2.95*runoff);
      face *= 1. - .119 * (1. - smoothstep(.0, .71, wall.y));
      diffuseColor.rgb = face * (1. - .431*joint) * (1. + (.108 - .612*valley)*folds);`,
    )
    .replace(
      "#include <normal_fragment_maps>",
      `#include <normal_fragment_maps>
      #ifdef USE_NORMALMAP_TANGENTSPACE
        normal = normalize(normal - .799 * shoulder * folds * tbn[0]);
      #endif`,
    );
}

function aperture(shader: WebGLProgramParametersWithUniforms, effect: string) {
  shader.vertexShader =
    "varying vec2 bay;\n" +
    shader.vertexShader.replace(
      "#include <uv_vertex>",
      "#include <uv_vertex>\n bay = vec2(uv.x, 1. - uv.y);",
    );
  shader.fragmentShader =
    "varying vec2 bay;\n" +
    shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      effect + "\n#include <opaque_fragment>",
    );
}

// The integral UVs index individual bays. The fractional part is local to
// the visible glass inside each gasket, so a blind can't cross a mullion.
function ribbon(shader: WebGLProgramParametersWithUniforms) {
  aperture(
    shader,
    `
    vec2 id = floor(bay);
    vec2 pane = clamp((fract(bay) - .01) / .98, .0, 1.);
    float seed = fract(52.982 * fract(dot(id, vec2(.06711,.00583))));
    float filterWidth = max(.004,fwidth(bay.y));
    float vertical = float(id.y >= 16. && id.y < 18.);
    float lower = float(id.y >= 18. && id.y < 40.);
    float shade = seed > .51 ? .905 + .053*seed : .055 + .768 * seed / .51;
    shade *= (1. - .94*lower);
    float cloth = smoothstep(1. - shade - filterWidth, 1. - shade + filterWidth, pane.y);
    float strips = bay.x * 11.5;
    float blade = (.5 - fract(strips)) * (1. - smoothstep(.18,.79,fwidth(strips)));
    float grazing = pow(1. - clamp(abs(dot(normal, normalize(vViewPosition))),0.,1.), 3.);
    vec2 inset = min(pane, 1. - pane);
    float rim = .55 + .45*smoothstep(.0,.065, min(inset.x, inset.y));
    vec2 ray = (vec4(normalize(vViewPosition), 0.) * viewMatrix).xy;
    float lampDistance = abs(pane.y + .19*ray.y - .683 - .13*seed);
    float lampEnd = abs(pane.x + .26*ray.x - .52);
    float ceiling = .157 * step(.12,seed) * (1. - smoothstep(.01,.026 + filterWidth,lampDistance));
    ceiling *= 1. - smoothstep(.29,.36,lampEnd);
    vec3 room = vec3(.012,.015,.02) + vec3(.89,.827,.66) * ceiling;
    vec3 slats = vec3(.389,.381,.349) * (.84 + seed*.217 + vertical*.39*blade);
    vec3 contents = mix(room, slats, cloth);
    outgoingLight = outgoingLight * (.476 + .36*grazing - .116*cloth)
      + contents * (.414 + .316*pane.y) * rim * (1. - grazing);
  `,
  );
}

function fabric(shader: WebGLProgramParametersWithUniforms) {
  aperture(
    shader,
    `
    vec2 edge = min(bay, 1. - bay) * vec2(2., 12.);
    float w = min(edge.x,edge.y);
    float hem = 1. - smoothstep(.013, .021 + fwidth(w), w);
    float crease = sin(73. * bay.x + 3.2 * sin(5.1 * bay.y) + 7.*bay.y);
    float visible = 1. - smoothstep(.009,.052,fwidth(bay.x));
    outgoingLight *= 1. + .32*hem + .086*visible*crease;
    outgoingLight += vec3(.072,.003,.014) * (1. - hem);
  `,
  );
}

let marker: CanvasTexture;
function alumniLane() {
  if (marker) return marker;
  marker = canvas(512, 248, (g, w, h) => {
    g.fillStyle = "#c28662";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < h; i++) {
      g.fillStyle = i % 3 === 0 ? "#4b2d2110" : "#fff3da0a";
      g.fillRect(0, i, w, 1);
    }
    g.fillStyle = "#35251d";
    g.textAlign = "center";
    g.font = "bold 40px Arial";
    g.fillText("ALUMNI LANE", w / 2, 55);
    g.font = "22px Arial";
    g.fillText("A distinct species of tree", w / 2, 94);
    g.fillText("donated by each graduating class", w / 2, 121);
    g.font = "italic bold 24px Arial";
    g.fillText("Discover yours", w / 2, 163);
    g.fillRect(51, 180, w - 102, 1.25);
    g.font = "16px Arial";
    g.fillText("University of Waterloo Alumni Association", w / 2, 206);
  });
  marker.flipY = false;
  return marker;
}

export function mcConcrete(t: Record<string, MeshStandardMaterial>) {
  const face = t.pebbled.clone();
  face.normalScale.setScalar(0.161);
  face.color.setRGB(2.595, 2.777, 3.146);
  face.aoMapIntensity = 0.41;
  face.onBeforeCompile = formedConcrete;
  return face;
}

export function finishMath(
  o: SceneMesh,
  name: string,
  t: Record<string, MeshStandardMaterial>,
) {
  if (name === "Board formed concrete") {
    o.material = mcConcrete(t);
  } else if (name === "Ribbon glazing") {
    o.material = t.glass.clone();
    o.material.color.set(0x53616b);
    o.material.roughness = 0.146;
    o.material.envMapIntensity = 1.066;
    o.material.onBeforeCompile = ribbon;
  } else if (name === "Orientation tie") {
    o.material.onBeforeCompile = fabric;
  } else if (name === "Alumni Lane") {
    o.material.map = alumniLane();
    o.material.color.setHex(0xffffff);
  } else if (name === "Membrane") {
    o.material = t.pebbled.clone();
    o.material.color.setRGB(1.214, 1.33, 1.61);
    o.material.normalScale.setScalar(0.09);
  } else if (name === "Brick") {
    o.material = t.brick.clone();
    o.material.normalScale.setScalar(0.317);
    o.material.onBeforeCompile = (
      shader: WebGLProgramParametersWithUniforms,
    ) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        float mcGray = dot(diffuseColor.rgb,vec3(.46,.39,.15));
        diffuseColor.rgb = vec3(.08,.048,.037) + 1.23*mix(vec3(mcGray),diffuseColor.rgb,.484);`,
      );
    };
  }
}
