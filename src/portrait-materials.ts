import type { SceneMesh } from "./types.ts";
import type { WebGLProgramParametersWithUniforms } from "three";
import { Color } from "three";
import { swatches } from "./traits.ts";
import { skin, makeup } from "./face-detail.ts";

// Use the fitted bind coordinates for fabric and dye patterns. This keeps
// stripes continuous across UV seams, and attached to the moving sleeves.
const clothing = `
  uniform vec3 shirtTint, pantsTint, shoeTint, fabricScale, patternTint;
  uniform float pattern;
  varying float cloth;
  float stripes(float x,float width) {
    float edge=abs(fract(x+.5)-.5);
    float aa=clamp(fwidth(x)*.58,.009,.28);
    return 1.-smoothstep(width-aa,width+aa,edge);
  }
  // Fade only repeating prints to their average coverage as each repeat
  // approaches a pixel. A single stripe or colour block stays local.
  float printSample(float fine, float pixels, float mean) {
    return mix(fine,mean,smoothstep(.34,1.,pixels));
  }
  float weave(vec3 p){
    vec2 a=vec2(p.x+.42*p.z,p.y-.322);
    if(pattern==1.)return printSample(stripes(a.y*12.,.20),fwidth(a.y)*12.,.4);
    if(pattern==2.) {
      float h=abs(a.y);
      float edge=clamp(fwidth(a.y)*.5,.002,.012);
      return max(1.-smoothstep(.03-edge,.03+edge,h),
                 1.-smoothstep(.004-edge,.004+edge,abs(h-.044)));
    }
    if(pattern==3.){
      vec2 q=a*10.5;
      float block=.42*(stripes(q.x,.21)+stripes(q.y,.21));
      float line=.92*max(stripes(q.x+.5,.032),stripes(q.y+.5,.032));
      return printSample(max(block,line),length(fwidth(q)),.44);
    }
    if(pattern==4.){
      vec2 q=vec2(a.x*9.,a.y*7.3);
      vec2 d=vec2(q.x+q.y,q.x-q.y);
      float argyle=stripes(d.x*.5,.25)*stripes(d.y*.5,.25);
      float line=.56*max(stripes(d.x+.5,.021),stripes(d.y+.5,.021));
      return printSample(max(argyle,line),length(fwidth(q)),.29);
    }
    if(pattern==5.){
      vec2 q=a*18.;
      float footprint=length(fwidth(q));
      q.x+=.5*mod(floor(q.y),2.);
      float spot=1.-smoothstep(.121,.198,length(fract(q)-.5));
      return printSample(spot,footprint,.08);
    }
    if(pattern==6.)return smoothstep(.039,.043,a.y-.21*a.x);
    if(pattern==7.)return 1.-smoothstep(.035,.48,p.y);
    return printSample(stripes(a.x*36.,.068),fwidth(a.x)*36.,.136);
  }
`;
const dye = `
  vec3 tint=vec3(0.);
  float mask=1.,contrast=1.;
  if(cloth>.05){tint=shirtTint;mask=cloth;contrast=fabricScale.x;}
  else if(vMapUv.y<.5 && vMapUv.x>.5){tint=shoeTint;contrast=fabricScale.z;}
  else if(vMapUv.y>.5 && vMapUv.x<.75){tint=pantsTint;contrast=fabricScale.y;}
  if(tint.r>0. || (pattern>0. && cloth>.05)){
    float lightness=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    float fold=clamp(lightness*contrast,.04,2.1);
    if(vMapUv.y<.5)fold=sqrt(fold);
    vec3 base=tint.r>0.?tint*fold:diffuseColor.rgb;
    if(pattern>0. && cloth>.05) {
      base=mix(base,patternTint*fold,weave(fittedPoint));
    }
    diffuseColor.rgb=mix(diffuseColor.rgb,base,mask*.975);
  }
`;
const trim = `
  uniform vec3 hairTint, tipTint, irisTint, rightIris, frameTint, skinTone, hatTint, metalTint;
  uniform float hairDye, lowTip, headwearStyle, hatHeight;
  varying float region;
`;
const colour = `
  float level=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
  if(region<.5) {
    float coverage=0.;
    vec3 p=fittedPoint;
    if(hairDye==1.)coverage=1.-smoothstep(lowTip,.824,p.y+.013*sin(216.*p.x));
    if(hairDye==2.)coverage=smoothstep(-.004,.004,p.x);
    if(hairDye==3.) {
      float arc=atan(p.x,p.z+.012);
      float strand=sin(9.*arc+5.7*p.y+.12*sin(121.*arc));
      coverage=smoothstep(.38,.82,strand);
    }
    if(hairDye==4.)coverage=smoothstep(.735,.858,p.y+.016*sin(p.x*387.));
    diffuseColor.rgb=mix(hairTint,tipTint,coverage)*clamp(level*3.1,.1,2.45);
  } else if(region<1.5) {
    // The right and left eyes share an atlas. Use the side of the head
    // to select the iris, preserving catchlights, the pupil and sclera.
    vec2 uv=vMapUv*4.-2.;
    vec2 p=(uv-(uv.x>uv.y?vec2(.705,.298):vec2(.294,.700)))/.116;
    float radius=length(p);
    vec3 iris=(fittedPoint.x<0.?rightIris:irisTint)*clamp(level*3.5,.24,1.2);
    iris=mix(vec3(.004,.003,.005),iris,smoothstep(.36,.45,radius));
    iris*=1.-.78*smoothstep(.77,.97,radius);
    vec3 white=diffuseColor.rgb;
    diffuseColor.rgb=mix(iris,white,smoothstep(.99,1.09,radius));
    diffuseColor.rgb*=.51+.48*smoothstep(-.66,.6,p.y);
    diffuseColor.rgb+=1.12*(1.-smoothstep(.075,.19,length(p-vec2(-.31,-.37))));
  } else if(region<2.5) {
    vec3 brow=mix(vec3(.038,.02,.016),hairTint*.55,.63)*clamp(level*3.,.45,1.45);
    diffuseColor.rgb=mix(skinTone*.64,brow,.56+.44*diffuseColor.a);
  } else if(region<3.5){
    diffuseColor=vec4(frameTint,1.);
  } else if(region<4.5) {
    float y=fittedPoint.y-hatHeight+.025;
    float sheen=.5+.5*smoothstep(-.017,.014,y);
    float glint=1.-smoothstep(.0005,.01,abs(fittedPoint.x+.72*y-.011));
    diffuseColor=vec4(vec3(.014,.033,.057)*sheen+.055*glint,1.);
  } else if(region<5.5){
    vec3 p=fittedPoint;
    float angle=atan(p.x,p.z);
    float h=p.y-hatHeight-.013*cos(angle);
    float seam=0.;
    if(headwearStyle==3.) {
      seam=.33*smoothstep(.25,.97,cos(angle*78.))+.37*(1.-smoothstep(.001,.003,abs(h-.035)));
    }else if(headwearStyle==4.){
      seam=.37*(1.-smoothstep(.001,.003,abs(h-.019)));
    }else if(headwearStyle<3.){
      seam=.48*(1.-smoothstep(.001,.005,abs(h-.006)));
      seam+=.32*smoothstep(.998,1.,cos(6.*angle))*smoothstep(.006,.013,h);
    }
    diffuseColor=vec4(hatTint*(1.-seam),1.);
  } else if(region<6.5) {
    diffuseColor=vec4(.014,.016,.023,1.);
  } else {
    diffuseColor=vec4(metalTint,1.);
  }
`;

function surface(
  mesh: SceneMesh,
  key: string,
  uniforms: Record<string, { value: Color | number | number[] }>,
  header: string,
  code: string,
  attribute = "",
  varying = "",
) {
  const m = (mesh.material = mesh.material.clone());
  m.flatShading = false;
  m.customProgramCacheKey = () => "portrait-" + key;
  m.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, uniforms);
    const point = attribute ? "varying vec3 fittedPoint;\n" : "";
    if (attribute) {
      shader.vertexShader =
        point +
        "attribute float " +
        attribute +
        "; varying float " +
        varying +
        ";\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n fittedPoint = position; " +
            varying +
            "=" +
            attribute +
            ";",
        );
    }
    shader.fragmentShader =
      point +
      header +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        "#include <map_fragment>\n" + code,
      );
    if (key === "details") {
      // Light the intersecting hair cards as one rounded mass. Long
      // strands follow the sides of the head below the ears.
      shader.vertexShader = shader.vertexShader.replace(
        "#include <beginnormal_vertex>",
        `#include <beginnormal_vertex>
      if (_region < .5) objectNormal = normalize(vec3(
        position.x*1.47, max(position.y-.762,-.023), position.z+.024
      ));`,
      );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <normal_fragment_begin>",
          "#include <normal_fragment_begin>\nif(region<.5)normal*=faceDirection;",
        )
        .replace(
          "#include <roughnessmap_fragment>",
          "#include <roughnessmap_fragment>\n if(region>6.5 || (region>2.5 && region<4.5)) roughnessFactor=.27;",
        );
    }
  };
}
const midtones = ["#cc9175", "#cf9c80"];
// Inverse median luminance sampled from each garment's _CLOTH region,
// denim and footwear. A cream tee and navy jacket take the same dye.
const lightness = [
  [16.1, 29, 18],
  [11.2, 23, 33],
  [3.28, 15.4, 8.3],
  [2.33, 17.5, 60],
];
const palette = {
  skinTone: "skin",
  hairTint: "shade",
  tipTint: "tips",
  irisTint: "iris",
  lipTint: "lipColour",
  shadowTint: "shadow",
  hatTint: "hatColour",
  shirtTint: "fabric",
  patternTint: "accent",
  pantsTint: "pants",
  shoeTint: "shoes",
};
const selectors = {
  facialHair: "beard",
  complexion: "complexion",
  liner: "liner",
  ink: "ink",
  scar: "scar",
  hairDye: "dye",
  pattern: "pattern",
  headwearStyle: "hat",
};
const frames = [
  0, 0x8b795f, 0x17191d, 0x713c24, 0x211e20, 0x651d38, 0xb58b43, 0x252125,
  0x897579,
];
const cheeks = [0, 0xff714b, 0xf33861, 0xac1f51, 0xb0431b];

export function finishes([body, outfit, hair]: SceneMesh[], actor: number) {
  const uniforms: Record<string, { value: Color | number | number[] }> = {};
  for (const key of [
    ...Object.keys(palette),
    "skinTint",
    "frameTint",
    "metalTint",
    "blushTint",
    "rightIris",
  ])
    uniforms[key] = { value: new Color() };
  for (const key of [
    ...Object.keys(selectors),
    "hatHeight",
    "lowTip",
    "fabricScale",
  ])
    uniforms[key] = { value: 0 };
  surface(body, "face", uniforms, skin, makeup);
  surface(outfit, "outfit", uniforms, clothing, dye, "_cloth", "cloth");
  surface(hair, "details", uniforms, trim, colour, "_region", "region");
  const inverse = new Color(midtones[actor]);
  inverse.setRGB(1 / inverse.r, 1 / inverse.g, 1 / inverse.b);
  return (t: Record<string, number>) => {
    // Always set every uniform, including disabled treatments. Selecting
    // an earlier style must give the same result on an already fitted rig.
    for (const [key, trait] of Object.entries(palette))
      (uniforms[key].value as Color).set(swatches[trait][t[trait]][1] ?? 0);
    for (const [key, trait] of Object.entries(selectors))
      uniforms[key].value = t[trait];
    (uniforms.skinTint.value as Color)
      .copy(uniforms.skinTone.value as Color)
      .multiply(inverse);
    uniforms.fabricScale.value = lightness[t.outfit];
    (uniforms.rightIris.value as Color).set(
      swatches.iris[t.otherEye ? t.otherEye - 1 : t.iris][1]!,
    );
    (uniforms.blushTint.value as Color).set(cheeks[t.blush]);
    const metal = swatches.metal[t.metal][1];
    (uniforms.frameTint.value as Color).set(metal ?? frames[t.glasses]);
    (uniforms.metalTint.value as Color).set(metal ?? 0xc8cbd0);
    uniforms.hatHeight.value =
      (t.sex ? 0.764 : 0.771) + (t.hat === 4 ? 0.014 : 0);
    uniforms.lowTip.value = [5, 8, 9, 12, 13].includes(t.hair) ? 0.53 : 0.733;
  };
}
