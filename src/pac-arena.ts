import type { Group } from "three";
import type { canvas } from "./build.ts";
import type { fitnessFlooring, fitnessTiles } from "./fitness-room.ts";
import * as T from "three";
import { arenaGraphics, floorPaint } from "./pac-art.ts";

// Varnish, two stains and the court printing share the same face. A thin
// second mesh of sporting lines would fight the grain near floor level.
export interface ArenaKit {
  textures: Record<string, T.MeshStandardMaterial>;
  canvas: typeof canvas;
  // The court lab leaves these out and hides the fitness zone.
  fitnessFlooring?: typeof fitnessFlooring;
  fitnessTiles?: typeof fitnessTiles;
}

function maple({ textures, canvas }: ArenaKit) {
  const surface = textures.wood.clone();
  surface.side = T.FrontSide;
  surface.fog = false;
  surface.roughness = 0.436;
  surface.normalScale.setScalar(0.104);
  surface.envMapIntensity = 0.104;
  const paint = canvas(1152, 2048, floorPaint);
  paint.flipY = false;
  surface.customProgramCacheKey = () => "totzke-maple";
  surface.onBeforeCompile = (shader) => {
    shader.uniforms.playingMarks = { value: paint };
    shader.fragmentShader =
      "uniform sampler2D playingMarks;\n" +
      shader.fragmentShader
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
          vec2 court = vec2(vMapUv.x, 1.0 - vMapUv.y) * vec2(.674, 1.792);
          vec2 absolute = abs(court);
          float timber = dot(diffuseColor.rgb, vec3(.8, .34, .126));
          vec3 maple = vec3(.274,.144,.034) + vec3(2.481,1.49,.517) * timber;
          vec2 w = max(fwidth(court), vec2(.009));
          float vball = 1.0 - smoothstep(-.019, .019, max(absolute.x-4.5,absolute.y-9.0));
          maple += vec3(.119,.116,.09) * vball;

          // The cross courts retain their lower contrast grey and white
          // marks under the varsity paint. The small gym is rotated 90°.
          float lane = court.y < -5.03 ? -11.41 : court.y < 5.03 ? 0.0 :
                       court.y < 21.205 ? 11.41 : 30.463;
          vec2 point = vec2(absolute.x, abs(court.y - lane));
          float crossLine = min(abs(point.x-14.),abs(point.y-7.5));
          float d = min(crossLine, point.x);
          d = min(d, abs(length(point)-1.8));
          d = min(d, abs(length(point-vec2(12.425,0.))-6.75));
          d = min(d, abs(length(point-vec2(8.2,0.))-1.8));
          d = min(d, abs(max(8.2-point.x,point.y-2.45)));
          float width = clamp(max(w.x,w.y),.008,.093);
          float lines = 1.0-smoothstep(.023-width*.5,.026+width*.5,d);
          if(point.x<14.035 && point.y<7.535)
            maple *= 1.0 - lines * (lane>20. ? .688 : .352);
          vec4 coat = texture2D(playingMarks, court / vec2(18.,32.) + .5);
          diffuseColor.rgb = mix(maple, coat.rgb*(.927+timber*.406), coat.a);

          // Contact between the retractable skirts and the floor, and
          // the two exposed bases of the portable baskets.
          vec2 baseEdge = absolute - vec2(court.x<0. ? 9.05 : 10.194, 14.512);
          vec2 pad = abs(vec2(court.x, absolute.y-16.422))-vec2(.612,1.224);
          float gap = min(length(max(vec2(-baseEdge.x,baseEdge.y),0.)),
                          length(max(pad,0.)));
          diffuseColor.rgb *= .53 + .47 * smoothstep(-.031,.62,gap);`,
        )
        .replace(
          "#include <opaque_fragment>",
          // Project the observed bank of twin lamps into the polished
          // floor. The field ends at the last real lamp on every side.
          // Camera movement moves the broken highlights over the grain.
          `vec2 deltaXZ = cameraPosition.xz + vec2(97.,206.);
           vec2 eye = mat2(.728956,-.684561,.684561,.728956)*deltaXZ - vec2(2.43,.525);
           float eyeY = max(.33,cameraPosition.y+2.427);
           vec2 impact = court + (court-eye) * (11.945 / eyeY);
           float draw = 1.0-smoothstep(18.83,19.45,max(abs(impact.x),abs(impact.y)));
           impact += (timber-.19)*vec2(.86,.63);
           vec2 lens = abs(mod(impact+2.25,4.5)-2.25);
           lens = max(lens - vec2(.421,.109),0.)*vec2(2.74,3.12);
           float glint = exp2(-dot(lens,lens)) * draw;
           float fre = 1.0-eyeY*inversesqrt(dot(court-eye,court-eye)+eyeY*eyeY);
           // Suppress sky reflections under the opaque roof. Three uses
           // the scene intensity when the shared sky probes are active.
           outgoingLight -= totalSpecular * .819;
           outgoingLight += vec3(1.,.985,.932)*glint*(.115 + .88*fre*fre)*(.293+3.01*timber);
           #include <opaque_fragment>`,
        );
  };
  return surface;
}

export const arenaModel = {
  file: "PAC-Court",
  x: -97,
  z: -206,
  radius: 66,
  minY: -3.48,
  install(scene: Group, kit: ArenaKit) {
    const { textures, canvas, fitnessFlooring, fitnessTiles } = kit;
    scene.name = "PAC · Carl Totzke Court";
    scene.position.set(arenaModel.x, 0, arenaModel.z);
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      if (!fitnessFlooring && m.name.startsWith("Zone ")) {
        o.visible = false;
        return;
      }
      // Stop direct sun from the fitness windows at the internal walls.
      // The dense steelwork and cushions only cast into the baked volume.
      o.castShadow =
        m.name === "Board formed concrete" ||
        m.name === "Athletic block" ||
        m.name === "Acoustic boards";
      o.receiveShadow = true;
      m.fog = false;
      // The LED fixtures supply most of the indoor colour. Balance the
      // blue diffuse contribution from the outdoor sky in the shared room.
      if (!m.emissive.getHex() && m.name !== "Arena publicity")
        m.color.multiply(new T.Color(1.189, 0.948, 0.691));
      switch (m.name) {
        case "Carl Totzke maple":
          o.material = maple(kit);
          break;
        case "Zone concrete":
          o.material = fitnessFlooring!(true);
          o.material.color.setRGB(5.293, 4.684, 3.953);
          break;
        case "Zone brick":
          o.material = fitnessTiles!().chalk;
          o.material.fog = false;
          break;
        case "Zone field":
        case "Zone flooring":
          o.material = fitnessFlooring!(false);
          if (m.name === "Zone field")
            o.material.color.setRGB(0.822, 2.259, 0.427);
          else o.material.color.setRGB(2.156, 2.064, 2.009);
          break;
        case "Board formed concrete":
          o.material = textures.pebbled.clone();
          o.material.side = T.FrontSide;
          o.material.fog = false;
          o.material.color.setRGB(3.273, 2.631, 1.921);
          o.material.normalScale.setScalar(0.142);
          break;
        case "Arena publicity":
          m.map = canvas(1024, 768, arenaGraphics);
          m.map.flipY = false;
          m.side = T.DoubleSide;
          break;
        case "Armoured backboard":
        case "PAC lounge glazing":
          m.transparent = true;
          m.opacity = m.name === "Armoured backboard" ? 0.207 : 0.351;
          m.envMapIntensity = 0.243;
          m.depthWrite = false;
          m.side = T.DoubleSide;
          m.forceSinglePass = true;
          break;
        case "Gold row":
        case "Retractable black":
          m.side = T.DoubleSide;
          break;
      }
    });
    return scene;
  },
};
