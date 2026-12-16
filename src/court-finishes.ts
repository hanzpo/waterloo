import type { MeshStandardMaterial } from "three";
import type { SceneMesh } from "./types.ts";
// The shallow grooves on the blockwork continue around the corner of the
// high walk. Keep them in building space, independent of mesh pack order.
const splitBlock = `
 vec3 n=abs(cross(dFdx(plazaPos),dFdy(plazaPos)));
 float u=n.z>n.x?plazaPos.x:plazaPos.z;
 vec2 p=vec2(u,plazaPos.y-5.667)/vec2(.391,.192);
 vec2 w=fwidth(p);
 vec2 gap=abs(fract(p+.5)-.5);
 vec2 mortar=(1.-smoothstep(vec2(.005),vec2(.024,.043)+w*.52,gap))*(1.-smoothstep(vec2(.22),vec2(.67),w));
 float lip=fract(p.x*4.);
 float fluting=min(1.,6.*min(lip,1.-lip));
 float relief=(1.-smoothstep(.024,.196,w.x))*(.16*(fluting-1.)+.078*smoothstep(.64,.92,lip));
 float a=sin(dot(floor(p),vec2(.7181,5.733)))*.057;
 float grains=fract(sin(dot(floor(p*vec2(63.,33.)),vec2(3.017,1.641)))*219.571);
 diffuseColor.rgb*=.858+a+relief-.43*max(mortar.x,mortar.y)+.54*(grains-.5)*(1.-smoothstep(.012,.086,length(w)));
`;
const timber = `
 vec3 n=abs(cross(dFdx(plazaPos),dFdy(plazaPos)));
 vec2 p=n.y>max(n.z,n.x)?plazaPos.xz:(n.x>n.z?plazaPos.zy:plazaPos.xy);
 vec2 w=fwidth(p);
 float lobe=sin(p.x*4.827+1.88*sin(7.91*p.y))*.008;
 float v=p.y+lobe+.006*sin(p.x*16.327+p.y*2.319);
 float grain=sin(390.*v+sin(937.*v)*1.285);
 float knots=sin(v*98.+p.x*.636)+sin(p.x*2.38+37.*v);
 diffuseColor.rgb*=.934+.051*knots*(1.-smoothstep(.022,.094,w.y))+.053*grain*(1.-smoothstep(.002,.016,w.y));
`;
const mosaic = `
 vec2 p=(plazaPos.zy-vec2(89.087,5.174))*52.;
 vec2 gap=abs(fract(p+.5)-.5);
 vec2 w=fwidth(p);
 float light=fract(sin(dot(floor(p),vec2(12.621,9.114)))*1836.42);
 vec3 c=light<.27?vec3(.142,.079,.053):light<.44?vec3(.219,.173,.359):light<.72?vec3(.586,.338,.146):vec3(.933,.902,.774);
 vec2 f=smoothstep(vec2(.03),vec2(.084)+.34*w,gap);
 c=mix(vec3(.861,.798,.714),c,f.x*f.y);
 diffuseColor.rgb=mix(vec3(.518,.414,.333),c,1.-smoothstep(.45,1.23,max(w.x,w.y)));
`;
export function finishCourt(
  o: SceneMesh,
  name: string,
  finish: (m: MeshStandardMaterial, detail: string) => void,
) {
  if (name === "Cabinet diffuser") {
    o.material.emissive.set(0xffcf66);
    o.material.emissiveIntensity = 0.86;
  }
  if (name === "Clay split blocks") finish(o.material, splitBlock);
  if (name === "Hundreds and thousands") finish(o.material, mosaic);
  if (
    [
      "Oiled ash",
      "Honey ash",
      "Amber ash",
      "Bandsawn cedar",
      "Kismet rail",
      "Buffet cherrywood",
      "Burnished teak",
      "Jasmine beech",
      "Tobacco stain",
      "Blond beech",
    ].includes(name)
  )
    finish(o.material, timber);
  if (name === "Cinnamon paint")
    finish(
      o.material,
      `
  vec3 n=abs(cross(dFdx(plazaPos),dFdy(plazaPos)));
  vec2 p=vec2(n.z>n.x?plazaPos.x:plazaPos.z,plazaPos.y)/vec2(.383,.183);
  p.x+=mod(floor(p.y),2.)*.5;
  vec2 w=fwidth(p);
  vec2 g=abs(fract(p+.5)-.5);
  vec2 grout=(1.-smoothstep(vec2(.003),vec2(.032,.053)+.5*w,g))*(1.-smoothstep(vec2(.16),vec2(.643),w));
  float mark=sin(dot(floor(p),vec2(5.423,11.29)));
  diffuseColor.rgb*=.856+.045*mark-.276*max(grout.x,grout.y);
 `,
    );
}
