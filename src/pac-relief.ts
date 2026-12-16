import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { Shape, ShapeUtils, Vector2 } from "three";
import { maple } from "./door-panels.ts";
import { textures as t } from "./build.ts";

const plaque=0x282628;
const steel=0xbfbab2;
const rot=3*Math.PI/4;
// The two boards sit on the raked concrete face above 1817. Measurements
// below are relative to the visible widths of the four leaves.
export function warriorsRelief(b: Build) {
 const at=(x: number,d: number): [number, number]=>[25.367+(d-x)*Math.SQRT1_2,-22.507-(d+x)*Math.SQRT1_2];
 const panel=(h: number,y: number,d: number,w: number,depth: number,c: number,m?: MeshStandardMaterial)=>{
   const [x,z]=at(0,d); b.box(x,y,z,w,h,depth,c,rot,0,0,m);
 };
 const formed=t.stone.clone();
 formed.color.setRGB(4.022,3.891,3.377);
 formed.normalScale.setScalar(.27);
 formed.userData.scale=3.326;
 const veneer=maple().clone();
 veneer.color.setRGB(1.182,.54,.218);
 veneer.emissive.setRGB(.021,.007,.002);
 veneer.roughness=.487;
 const endGrain=veneer.clone();
 endGrain.color.setRGB(.777,.328,.126);
 endGrain.emissive.setRGB(.013,.005,.001);
 b.line(at(2.556,0),at(-2.556,0),1.894,.218,4.262,0xcfccc2);
 b.wall(at(-2.556,.115),at(2.556,.115),-.235,4.266,formed);
 panel(1.049,.29,.138,4.796,.053,plaque);
 panel(.093,.886,.155,5.082,.117,steel,t.zinc);
 panel(.062,.883,.219,5.036,.017,0xffefc8,t.lit);
 panel(1.822,2.042,.143,1.667,.054,plaque);
 for(const x of [-1.318,1.318]){
   const [l,z]=at(x,.226);
   b.box(l,.887,z,.021,.079,.021,steel,rot);
 }
 // Draw the relief as pieces with cutouts and a common veneer, so the
 // projecting edge still reads in profile from either upper flight.
 function cut(profile: number[][] | number | number[][][],holes: any=[],x=0,y=0,sx=1,sy=1) {
   const loop=(p: any)=>p.map(([u,v]: number[])=>new Vector2(x+u*sx,y+v*sy));
   const outline=loop(profile);
   const counters=holes.map(loop);
   const triangles=ShapeUtils.triangulateShape(outline,counters);
   const vertices=[outline,...counters].flat();
   const skin=({x,y}: { x: number; y: number },d: number): [number, number, number]=>{const [l,z]=at(x,d);return [l,y,z];};
   const uv=({x,y}: { x: number; y: number }): [number, number]=>[.468*(x+y),.863*(y-x)];
   const front=.209;
   b.face(vertices.map(p=>skin(p,front)),veneer,vertices.map(uv),triangles.flat());
   for(const [i,ring] of [outline,...counters].entries()){
      if(ShapeUtils.isClockWise(ring)!==(i>0))ring.reverse();
      for(const [j,p] of ring.entries()){
        const q=ring[(j+1)%ring.length],d=p.distanceTo(q);
        b.face([skin(p,.165),skin(q,.165),skin(q,front),skin(p,front)],endGrain,[[0,0],[d,0],[d,.044],[0,.044]]);
      }
   }
 }
 // Four distinct walnut inlays leave dark, tapered reveals through
 // the plume and at the neck. The crest has no printed backing.
 function curved(start: number[],parts: number[][]){
   const shape=new Shape();
   shape.moveTo(...(start as [number, number]));
   for(const p of parts) {
     if(p.length===2)shape.lineTo(...(p as [number, number]));
     else shape.bezierCurveTo(...(p as [number, number, number, number, number, number]));
   }
   cut(shape.getPoints(6).map(p=>[p.x,p.y]),[],0,2.02,.0155,.0164);
 }
 curved([-43,-48],[
   [-32,-32,-36,-19,-40,-6],[-54,41,1,72,44,34],[35,22],
   [5,46,-33,29,-32,-7],[-29,-22,-25,-37,-40,-48]
 ]);
 curved([-27,-9],[[-35,19,-3,42,24,27],[22,24],[0,35,-29,17,-24,-8]]);
 curved([-22,-7],[[-27,8,-14,25,-3,25],[-16,18,-24,3,-11,-25],
   [-8,-24,0,-26,4,-29],[-5,-28,-13,-30,-22,-34],[-20,-24,-19,-17,-22,-7]]);
 curved([1,25],[
   [20,26,33,15,33,1],[20,0],[20,-3,23,-6,26,-6],[35,-6],[41,-44],
   [24,-38,6,-28,-7,-20],[-20,-4,-16,17,1,25]
 ]);
 // Original narrow, chamfered block shapes, including the black counters.
 const bowl=[[0,0],[0,1],[.71,1],[.91,.939],[1,.84],[1,.156],[.905,.065],[.713,0]];
 const letters: Record<string, (number | number[][][] | number[][])[]>={
   W:[1.372,[[0,1],[.228,1],[.302,.412],[.434,1],[.568,1],[.692,.412],[.794,1],[1,1],[.817,0],[.614,0],[.491,.533],[.382,0],[.18,0]]] as [number, number[][]],
   A:[1.052,[[0,0],[.337,1],[.665,1],[1,0],[.724,0],[.667,.204],[.332,.204],[.274,0]],[[[.394,.363],[.614,.363],[.497,.708]]]] as [number, number[][], number[][][]],
   R:[1.02,[[0,0],[0,1],[.711,1],[.90,.951],[1,.842],[1,.628],[.938,.527],[.784,.441],[1,0],[.69,0],[.494,.392],[.278,.392],[.278,0]],[[[.278,.552],[.62,.552],[.715,.608],[.715,.772],[.625,.837],[.278,.837]]]] as [number, number[][], number[][][]],
   I:[.363,[[.067,0],[.067,1],[.93,1],[.93,0]]] as [number, number[][]],
   O:[1.023,[[.261,0],[.089,.064],[0,.177],[0,.826],[.079,.927],[.264,1],...bowl.slice(2)],[[[.368,.158],[.634,.158],[.728,.225],[.728,.769],[.639,.835],[.374,.835],[.282,.767],[.282,.224]]]],
   S:[.992,[[0,.278],[.281,.278],[.281,.221],[.394,.157],[.625,.157],[.714,.218],[.714,.326],[.103,.598],[.016,.686],[.016,.836],[.102,.927],[.308,1],[.726,1],[.891,.949],[.989,.856],[.989,.727],[.701,.727],[.701,.775],[.632,.835],[.365,.835],[.287,.775],[.287,.704],[.87,.444],[1,.345],[1,.161],[.908,.065],[.717,0],[.248,0],[.082,.071],[0,.168]]] as [number, number[][]]
 };
 const word=[..."WARRIORS"].map(ch=>letters[ch]);
 const total=word.reduce((w,[d])=>w+(d as number),0)+7*.247;
 const scale=4.517/total;
 let x=-2.2585;
 for(const [w,p,h] of word){
   cut(p,h,x,-.164,scale*(w as number),.907);
   x+=((w as number)+.247)*scale;
 }
}
