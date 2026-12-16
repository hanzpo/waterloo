// A ray reflected in the dark resilient floor meets the two side windows,
// the atrium wall or the gallery soffit. The clipped highlight falls off at
// the concrete columns. Only the E6 floor material pays for this pass.
import type { WebGLProgramParametersWithUniforms } from "three";
import { woodbridge as grid, e6Levels } from "./woodbridge-floor.ts";
export function graphiteFloor(shader: WebGLProgramParametersWithUniforms) {
  const o = grid,
    angle = o.angle;
  shader.uniforms.sixOrigin = { value: [o.x, o.z] };
  shader.uniforms.sixBasis = { value: [Math.cos(angle), Math.sin(angle)] };
  shader.uniforms.overlook6 = { value: e6Levels[1] };
  shader.fragmentShader =
    `
 uniform vec2 sixOrigin, sixBasis;
 uniform float overlook6;
 vec2 localE6(vec2 p){return vec2(dot(sixBasis*vec2(1.,-1.),p),dot(sixBasis.yx,p));}
 float pane6(float p, float l, float r,float w) {
   return smoothstep(l-w,l+w,p)*(1.-smoothstep(r-w,r+w,p));
 }
 ` +
    shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
   vec3 loc=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
   vec2 pos6=localE6(loc.xz-sixOrigin);
   vec2 look6=pos6-localE6(cameraPosition.xz-sixOrigin);
   float elevation=cameraPosition.y-loc.y;
   float shine=0.;
   if(pos6.y<7.08 && pos6.x>5.08 && pos6.x<33.26 && elevation>.034){
     bool below=loc.y<(overlook6-.1);
     bool second=abs(loc.y-overlook6)<.12;
     vec2 ray6=look6/elevation;
     float north6=(pos6.y-.782)/max(-ray6.y,.002);
     float east6=(33.25-pos6.x)/max(.002,ray6.x);
     float west6=(pos6.x-5.12)/max(.002,-ray6.x);
     float side6=min(east6,west6);
     bool endView=side6<north6;
     float dist6=min(side6,north6);
     vec2 hit6=pos6+ray6*dist6;
     float fuzz6=min(1.14,.13+.041*length(look6)+.088*dist6);
     float reveal6=pane6(dist6,.131,below?7.89:3.11,fuzz6);
     if(endView){
       float v6=hit6.y;
       if(east6<west6 && !below && !second){
         // Station 418 runs back toward the east end of the window wall.
         shine=pane6(v6,1.444,2.327,fuzz6)+pane6(v6,3.207,4.91,fuzz6)+pane6(v6,6.157,7.044,fuzz6);
       }else if(below||second)shine=.78*pane6(v6,.84,7.14,fuzz6);
     }else{
       float m6=abs(fract((hit6.x-7.506)/5.838+.5)-.5)*5.838;
       float bay6=abs(fract((hit6.x-5.63)/1.697+.5)-.5)*1.697;
       shine=(below || second ? .85 : .42)*smoothstep(.29-fuzz6,.45+fuzz6,m6)*(.67+.33*smoothstep(.017-fuzz6,.041+fuzz6,bay6));
     }
     shine*=reveal6*(1.-smoothstep(6.,16.,length(look6)))/(1.+fuzz6*1.25);
   }
   outgoingLight+=vec3(.244,.275,.316)*shine;
   #include <opaque_fragment>
 `,
    );
}
