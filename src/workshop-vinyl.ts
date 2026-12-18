import type { WebGLProgramParametersWithUniforms } from "three";
// The luminous diffusers repeat at the ceiling grid in each of the four
// passages. Mirror the eye ray in the finish to place their soft reflections.
// A ray that reaches the side wall first cannot see the next corridor's lights.
export function workshopVinyl(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader =
    `
 float fluorescent(vec2 hit, float center, float first, float last, float spacing, float spread){
    float end=clamp(floor((hit.y-first)/spacing+.5),0.,last);
    vec2 d=abs(hit-vec2(center,first+spacing*end))-vec2(.566,.181);
    return (1.-smoothstep(-spread,spread,d.x))*(1.-smoothstep(-spread,spread,d.y));
 }
` +
    shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    vec3 p3=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec3 v3=cameraPosition-p3;
    float d3=length(v3);
    float reflection=0.;
    if(v3.y>.015 && d3<20. && p3.y>6.042){
      vec2 hit=p3.xz-v3.xz*2.794/max(.01,v3.y);
      float blur=min(.672,.062+.048*d3);
      if(p3.z>37.74 && hit.y>38.53 && hit.y<40.94){
        reflection=fluorescent(hit.yx,39.758,270.71,6.,3.1,blur);
      }else if(p3.z<16.12 && hit.y>13.68 && hit.y<16.04 && v3.x*v3.x>v3.z*v3.z){
        reflection=fluorescent(hit.yx,14.879,258.956,3.,2.921,blur);
      }else if(p3.x>265.7 && hit.x>266.45 && hit.x<269.0){
        reflection=fluorescent(hit,267.768,17.39,7.,3.142,blur);
      }else if(p3.x<262. && hit.x>259.07 && hit.x<261.47){
        reflection=fluorescent(hit,260.224,-5.05,5.,3.111,blur);
      }
      reflection*=.39/max(.39,blur*2.5);
    }
    vec2 tile3=p3.xz/.3048;
    vec2 edge3=abs(fract(tile3+.5)-.5);
    vec2 seam3=1.-smoothstep(vec2(.001),.004+fwidth(tile3),edge3);
    vec2 ink3=seam3*min(vec2(1.),.005/max(vec2(.001),fwidth(tile3)));
    outgoingLight=outgoingLight*vec3(1.244,1.037,.845)*(1.-.19*max(ink3.x,ink3.y));
    outgoingLight+=reflection*vec3(.627,.533,.417);
    #include <opaque_fragment>
 `,
    );
}
