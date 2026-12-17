import type { MeshStandardMaterial } from "three";
import { Vector2 } from "three";
import { breakSplashes } from "./break.ts";
import { creekTime } from "./water-surface.ts";
import { breakPool } from "./rock-court-grade.ts";

// Each pair of red pavers turns a quarter turn. Use the granular finish
// already in the C2 base course for the sand, wear and fine surface relief.
export function redPavers(concrete: MeshStandardMaterial) {
  const brick = concrete.clone();
  brick.name = "Break · basket weave";
  brick.color.setRGB(2.36, 0.739, 0.548);
  brick.normalScale.setScalar(0.54);
  brick.userData.scale = 1;
  brick.customProgramCacheKey = () => "break-pavers";
  brick.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <map_fragment>",
        `
        #include <map_fragment>
        vec2 cell=(vMapUv-vec2(88.47,-49.52))/.2;
        vec2 block=floor(cell);
        vec2 span=mix(vec2(1.,2.),vec2(2.,1.),mod(block.x+block.y,2.));
        vec2 centre=fract(cell*span)-.5;
        vec2 seam=(.5-abs(centre))/span;
        float edge=min(seam.x,seam.y);
        float filterSize=min(.26,.53*max(fwidth(cell.x),fwidth(cell.y)));
        float wear=1.-smoothstep(.007-filterSize,.014+filterSize,edge);
        vec2 offset=block+floor(fract(cell)*span)*.5;
        vec3 seed=fract(offset.xyx * vec3(.1031,.1013,.0973));
        seed+=dot(seed,seed.yzx+33.33);
        float shade=fract((seed.x+seed.y)*seed.z);
        vec3 grit=diffuseColor.rgb;
        vec3 clay=grit*mix(vec3(.83,.76,.77),vec3(1.17,1.25,1.24),shade);
        vec3 sand=mix(vec3(.213,.173,.145),vec3(.54,.477,.393),shade);
        diffuseColor.rgb=mix(clay,sand,wear*(1.-smoothstep(.012,.18,filterSize)));
        `,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `
        #include <normal_fragment_maps>
        vec2 bevel=sign(centre)*(1.-smoothstep(vec2(.008),vec2(.032),seam));
        normal=normalize(normal+tbn*vec3(bevel*.33*(1.-smoothstep(.018,.087,filterSize)),0.));
        `,
      );
  };
  return brick;
}

// Panel UVs are centred at the plinth, in metres. Phase advances out from
// the point where the stream mesh meets the pool. Wind ruffles the far end
// much less than in the open creek. No extra scene pass or animation loop.
export function basinWater(source: MeshStandardMaterial) {
  const water = source.clone();
  water.name = "Break · basin";
  water.color.set(0x786a39);
  water.userData.scale = 1;
  water.roughness = 0.184;
  water.envMapIntensity = 1.148;
  water.customProgramCacheKey = () => "break-basin";
  water.onBeforeCompile = (s) => {
    s.uniforms.creekTime = creekTime;
    s.uniforms.streamAt = { value: new Vector2(...breakSplashes[0]) };
    s.uniforms.basinHalf = {
      value: new Vector2(breakPool.halfX, breakPool.halfZ),
    };
    s.fragmentShader =
      "uniform float creekTime;\nuniform vec2 streamAt, basinHalf;\n" +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          `
          #include <color_fragment>
          vec2 mill=vNormalMapUv;
          vec2 delta=mill-streamAt;
          vec2 edge=basinHalf-abs(mill);
          float radius=length(delta);
          vec2 direction=delta/max(.001,radius);
          vec2 wind=vec2(.017,.024)*creekTime;
          vec2 chop=texture2D(normalMap,mill*.61-wind).xy-.5;
          vec2 swell=texture2D(normalMap,mill.yx*.297+wind*.57).yx-.5;
          float phase=43.*radius+1.56*chop.x+1.34*swell.y-16.64*creekTime;
          float crest=sin(phase)+.427*sin(phase*1.58+.4);
          float halo=exp2(-2.98*radius);
          float ebullition=1.-smoothstep(.013,.144,radius+.032*swell.x);
          float sparkle=smoothstep(.96,1.25,crest+chop.y)*halo;
          float glint=ebullition*(.39+.39*sin(61.*phase+17.*swell.y))+.181*sparkle;
          vec2 ripple=.26*chop+.17*swell+.178*crest*halo*direction;
          float occlusion=.52+.48*smoothstep(0.,.143,min(edge.x,edge.y));
          occlusion*=.62+.38*smoothstep(.52,1.,length(mill));
          diffuseColor.rgb*=occlusion*(.877+.362*swell.y+.284*chop.x+crest*.089*halo);
          diffuseColor.rgb+=vec3(.291,.31,.271)*glint;
          totalEmissiveRadiance+=vec3(.27,.34,.32)*glint;
          `,
        )
        .replace(
          "#include <normal_fragment_maps>",
          "normal=normalize(tbn*vec3(ripple+glint*chop,1.));",
        );
  };
  return water;
}
