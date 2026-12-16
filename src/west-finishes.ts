import type { MeshStandardMaterial } from "three";
import type { SceneMesh } from "./types.ts";
// Level and colour changes are keyed to actual finishes in West.blend.
export function finishWest(
  o: SceneMesh,
  name: string,
  finish: (m: MeshStandardMaterial, detail: string) => void,
) {
  if (name === "Linen lap boards") {
    finish(
      o.material,
      `
   float k=fract(plazaPos.y/.143);
   float w=fwidth(plazaPos.y/.143);
   float occlusion=(1.-smoothstep(.09,.157+w,k))+.24*smoothstep(.85,1.,k);
   diffuseColor.rgb*=vec3(.696,.756,.769)*(.96-.315*occlusion*(1.-smoothstep(.39,1.05,w)));
  `,
    );
  }
  if (name === "Apron broom finish" || name === "Curb aggregate") {
    finish(
      o.material,
      `
    vec2 p=plazaPos.xz;
    vec2 u=floor(169.*p);
    float a=fract(sin(dot(u,vec2(21.613,3.782)))*1957.9);
    float b=sin(3.63*p.x+sin(2.52*p.y+sin(p.x*1.177)));
    float c=sin(89.43*p.y+sin(p.x*2.43));
    float w=length(fwidth(p));
    float seam=smoothstep(.16,1.,abs(.45*p.y-.86));
    diffuseColor.rgb*=.834+.068*b-.063*seam+(.352*(a-.5)+.026*c)*(1.-smoothstep(.006,.039,w));
  `,
    );
  }
  if (name === "Pearl ceramic") {
    finish(
      o.material,
      `
    vec2 p=plazaPos.xz/.423;
    vec2 w=fwidth(p);
    vec2 e=abs(fract(p+.5)-.5);
    vec2 line=(1.-smoothstep(vec2(.002),w+.006,e))*(1.-smoothstep(.016,.1,w));
    vec2 t=floor(p);
    float k=mod(2.*t.x+t.y,19.);
    float d=sin(t.x*7.11+t.y*24.023);
    vec3 motif=mix(vec3(.33,.428,.086),vec3(.486,.193,.301),step(d,0.));
    if(plazaPos.x>78.2&&plazaPos.x<84.95&&k<=1.)diffuseColor.rgb=motif;
    diffuseColor.rgb*=1.+.057*d-.37*max(line.x,line.y);
  `,
    );
  }

  if (name === "Black tea damask") {
    finish(
      o.material,
      `
   vec2 p=plazaPos.zy*vec2(4.84,4.91);
   vec2 d=abs(fract(p+.5)-.5);
   vec2 v=abs(d-.5);
   vec2 q=dot(d,d)<dot(v,v)?d:v;
   float stem=abs(q.x-.028-.087*sin(16.*q.y));
   float leaf=abs(length((q-vec2(.081,.172))*vec2(1.23,1.737))-.08);
   float curl=abs(length(q-vec2(.175,.07))-.062);
   float w=length(fwidth(p));
   float vine=1.-smoothstep(.009,.027+w*.221,min(stem,min(leaf,curl)));
   diffuseColor.rgb*=vec3(.76,.85,.96)*(.683+.894*vine*(1.-smoothstep(.081,.61,w)));
  `,
    );
  }
  if (name === "Stacked white tile") {
    finish(
      o.material,
      `
    vec2 p=plazaPos.xy/vec2(.217,.094);
    p.x+=.5*mod(floor(p.y),2.);
    vec2 gr=abs(fract(p+.5)-.5);
    vec2 w=fwidth(p);
    float k=sin(dot(floor(p),vec2(4.246,13.725)));
    float seam=max(1.-smoothstep(.003,.013+w.x,gr.x),1.-smoothstep(.022,.047+w.y,gr.y));
    diffuseColor.rgb*=1.+.064*k-.34*seam*(1.-smoothstep(.21,.74,length(w)));
  `,
    );
  }
  if (["Basil", "Bottle leaf", "Rosemary", "Fern tips"].includes(name)) {
    o.material.side = 2;
    finish(
      o.material,
      `
   float v=sin(dot(plazaPos.xyz,vec3(24.,32.,19.)));
   float c=smoothstep(3.671,4.694,plazaPos.y);
   diffuseColor.rgb*=.785+.634*c+.15*v;
  `,
    );
  }
  if (name === "Dairy case") {
    o.material.emissive.set(0xfafcfa);
    o.material.emissiveIntensity = 0.287;
  }
}
