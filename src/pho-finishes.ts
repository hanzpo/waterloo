import type { SceneMesh } from "./types.ts";
import type { MeshStandardMaterial } from "three";
import { DoubleSide } from "three";
import { canvas } from "./build.ts";
import { pen, circle } from "./shop-panel.ts";

// The tree and pendant shades have their own UVs. Four clusters share a
// sheet, so a bloom has distinct scallops even when the player is beside it.
function blossom(g: CanvasRenderingContext2D) {
  const open =
    "M0 1 Q-19 -9 -16 -25 Q-15 -40 -2 -34 L1 -31 Q10 -40 15 -31 C23 -19 11 -7 0 1Z";
  const vein = "M1 0 Q-2 -11 -1 -22 M0 -1 Q-7 -14 -10 -19 M0 -1 Q7 -12 10 -18";
  const petals = [
    ["#be5365", "#ffb4ac", "#fff2da"],
    ["#cc6269", "#ffd3ca", "#fffaf3"],
    ["#a84461", "#fc96b3", "#ffe4ec"],
    ["#c87379", "#fff0d7", "#fffdf6"],
  ];
  function flower(x: number, y: number, r: number, a: number, i: number) {
    const [centre, fold, rim] = petals[i % 4];
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(r / 35, r / 35);
    const colour = g.createRadialGradient(0, -3, 2, 0, -1, 36);
    colour.addColorStop(0, centre);
    colour.addColorStop(0.63, fold);
    colour.addColorStop(1, rim);
    for (const angle of [1.17, 1.31, 1.22, 1.313, 1.265]) {
      g.rotate(angle);
      pen(g, colour, open);
      pen(g, centre + "46", vein, 0.83);
    }
    for (let n = 0; n < 7; n++) {
      g.rotate(0.913);
      pen(g, "#fff1be", "M0 -1 L3 -9", 1.4);
      circle(g, 3, -9, 2, "#c98e36");
    }
    g.restore();
  }
  for (let k = 0; k < 4; k++) {
    g.save();
    g.translate((k % 2) * 256 + 128, Math.floor(k / 2) * 256 + 128);
    g.rotate(k * 1.597);
    pen(
      g,
      "#71342f",
      "M-64 77 Q15 -3 48 -83 M-31 23 Q-45 -9 -58 -68 M-10 28 Q36 16 89 43",
      4,
    );
    for (const [i, [x, y, r]] of [
      [-37, 56, 45],
      [43, -63, 41],
      [-48, -44, 49],
      [54, 29, 54],
      [4, 80, 26],
      [5, -4, 48],
      [44, -15, 23],
      [-73, 10, 28],
      [-9, -78, 28],
      [-12, 34, 27],
    ].entries())
      flower(x, y, r, 1.314 * i + 0.348 * k, k + i);
    g.restore();
  }
}
const dot = `
  vec2 p=plazaPos.xy/.089;
  p.x+=.5*mod(floor(p.y),2.);
  vec2 f=fract(p)-.5;
  float r=length(f);
  float w=max(.001,length(fwidth(p)));
  float hole=1.-smoothstep(.246-w*.33,.281+w*.33,r);
  float lip=1.-smoothstep(.018,.054+w*.32,abs(.318-r));
  diffuseColor.rgb=mix(vec3(.015,.014,.021),mix(vec3(.018,.018,.029)+lip*f.y*.097,vec3(.0026,.0028,.0043),hole),1.-smoothstep(.25,.97,w));
`;
const silk = `
  vec2 f=vMapUv*vec2(108.,31.);
  f.x+=.091*sin(f.y*2.);
  float edge=abs(fract(f.x)-.5);
  float aa=fwidth(f.x);
  float hole=smoothstep(.224,.321+aa*.33,edge);
  float grain=fract(sin(dot(floor(f),vec2(2.994,58.881)))*304.721);
  float painted=.73+.45*grain-hole*.54;
  diffuseColor.rgb*=mix(painted,.86,smoothstep(.4,1.22,aa));
  totalEmissiveRadiance += vec3(1.,.465,.083)*mix(.14+1.91*hole,.739,smoothstep(.31,1.09,aa));
`;
const diagonal = `
 vec2 d=plazaPos.xy/.080;
 float m=abs(fract(d.x+d.y*.452)-.5);
 float n=abs(fract(d.x-d.y*.452)-.5);
 diffuseColor.rgb*=1.-.507*smoothstep(.343,.478,max(m,n))*(1.-smoothstep(.18,.58,fwidth(d.x)));
`;
const laminate = `
 vec2 p=plazaPos.xz/vec2(.152,1.146);
 p.y+=.312*mod(floor(p.x),3.);
 vec2 w=fwidth(p);
 vec2 gap=abs(fract(p+.5)-.5);
 float seams=max(1.-smoothstep(.003,.014+w.x,gap.x),1.-smoothstep(.001,.003+w.y,gap.y));
 float grain=sin(p.x*46.+.99*sin(p.y*7.527)+.3*cos(p.y*11.))*.062;
 diffuseColor.rgb*=1.+.13*sin(floor(p.x)*35.547)+grain*(1.-smoothstep(.038,.16,w.x))-.21*seams;
`;
const slabs = `
 vec2 p=plazaPos.xz/1.515;
 vec2 e=abs(fract(p+.5)-.5);
 vec2 w=fwidth(p);
 vec2 j=1.-smoothstep(vec2(.002),vec2(.006)+w,e);
 float speckle=fract(sin(dot(floor(plazaPos.xz*322.),vec2(.469,.928)))*1892.27);
 diffuseColor.rgb*=1.+.181*(speckle-.5)+.046*sin(dot(floor(p),vec2(.33,772.1)))-.435*max(j.x,j.y);
`;
const triangles = `
 vec2 p=plazaPos.xy/.386;
 float shade=step(fract(p.x),fract(p.y));
 float grain=fract(sin(dot(floor(plazaPos.xy*365.),vec2(.818,27.5)))*482.34);
 diffuseColor.rgb*=.947+.106*shade+.15*(grain-.5)+.068*sin(dot(floor(p),vec2(1.72,6.35)));
`;
export function finishPho(
  o: SceneMesh,
  name: string,
  finish: (m: MeshStandardMaterial, detail: string) => void,
  textures: Record<string, MeshStandardMaterial>,
) {
  if (name === "Cherry sprays") {
    const m = o.material;
    m.map = canvas(512, 512, blossom);
    m.alphaTest = 0.286;
    m.alphaToCoverage = true;
    m.color.set(0xfff7f5);
    m.emissive.set(0x3c2420);
    m.side = DoubleSide;
  }
  if (name === "Braided seagrass") {
    o.material.map = canvas(4, 4, (g) => {
      g.fillStyle = "#fff";
      g.fillRect(0, 0, 4, 4);
    });
    o.material.side = DoubleSide;
    finish(o.material, silk);
  }
  if (name === "Coral split block") {
    o.material = textures.quartz.clone();
    o.material.color.setRGB(1.486, 0.796, 0.535);
    o.material.normalScale.setScalar(0.482);
  }
  const detail = {
    "Pierced anthracite sheet": dot,
    "Diamond cork": diagonal,
    "Washed oak plank": laminate,
    "Limestone warm grey": slabs,
    "Cut limestone film": triangles,
  }[name];
  if (detail) finish(o.material, detail);
}
