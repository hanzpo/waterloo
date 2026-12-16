import type { Build } from "./build.ts";
import type { Flight } from "./levels.ts";
import { textures as t } from "./build.ts";
import { pane } from "./door-joinery.ts";

const steel=0xaba8a0;

export function stairs(b: Build,f: Flight,colour=0x58585a,edge=0xbebdb8) {
  const {steps,width,angle,landing,start,run}=f;
  // Seat the risers between the stringers, leaving a small nosing overhang.
  const tread=width-.018;
  const dx=(run-landing)/steps;
  const halfway=steps/2;
  for(let i=0;i<steps;i++){
    const u=i*dx+(i>=halfway ? landing:0);
    const y=f.surface(u+dx);
    const lower=f.surface(u);
    const [x,z]=f.at(u+dx*.5,0);
    const [a,c]=f.at(u+.022,0);
    b.box(x,(lower+y)/2-.058,z,dx,y-lower+.116,tread,colour,angle);
    b.box(a,y+.002,c,.048,.006,width-.009,edge,angle,0,0,t.zinc);
    b.box(a-.0237*Math.cos(angle),y-.017,c+.0237*Math.sin(angle),.006,.029,width-.01,edge,angle,0,0,t.zinc);
  }
  if (landing>0) {
    const [x,z]=f.at(run*.5,0);
    b.box(x,f.surface(start)-.135,z,landing,.27,tread,colour,angle);
  }
  for(const [u,end] of landing>0 ? [[0,start],[start+landing,run]]:[[0,run]]) {
    const [x,z]=f.at((u+end)/2,0);
    const y0=f.surface(u),y1=f.surface(end);
    b.box(x,(y0+y1)/2-.138,z,Math.hypot(end-u,y1-y0)+.112,.199,width-.016,colour,angle,0,Math.atan2(y1-y0,end-u));
  }
}
export function balustrade(b: Build,f: Flight,lateral: number,paint=steel,glass=false) {
  const {run,angle,start,landing}=f;
  function post(u: number){
    const [x,z]=f.at(u,lateral);
    const y=f.surface(u);
    b.box(x,y+.464,z,.046,1.137,.052,paint,angle,0,0,t.zinc);
    b.box(x,y+.062,z,.093,.172,.091,paint,angle,0,0,t.zinc);
  }
  post(0);
  for(const [a,c] of landing>0?[[0,start],[start,start+landing],[start+landing,run]]:[[0,run]]){
    const n=Math.ceil((c-a)/1.31);
    const [x,z]=f.at((a+c)/2,lateral);
    const h1=f.surface(a),h2=f.surface(c),y=(h1+h2)/2;
    const length=Math.hypot(c-a,h2-h1), pitch=Math.atan2(h2-h1,c-a);
    b.box(x,y+1.039,z,length+.011,.049,.054,paint,angle,0,pitch,t.zinc);
    if(!glass)b.box(x,y+.579,z,length,.028,.031,paint,angle,0,pitch,t.zinc);
    if(glass){
      const [u,v]=f.at(a,lateral),[p,q]=f.at(c,lateral);
      b.face([[u,h1+.113,v],[p,h2+.113,q],[p,h2+1.018,q],[u,h1+1.018,v]],t.insideGlass,[[0,0],[1,0],[1,1],[0,1]]);
    }
    for(let i=1;i<=n;i++)post(a+(c-a)*i/n);
  }
}
export function guard(b: Build,a: number[],c: number[],y: number,paint=steel) {
 const w=Math.hypot(c[0]-a[0],c[1]-a[1]);
 b.line(a,c,y+.069,.065,.126,paint,t.zinc);
 b.line(a,c,y+1.096,.047,.036,paint,t.zinc);
 pane(b,(a[0]+c[0])/2,y+.612,(a[1]+c[1])/2,w-.004,.956,t.insideGlass,0xffffff,Math.atan2(a[1]-c[1],c[0]-a[0]));
 const count=Math.ceil(w/1.35);
 for(let i=0;i<=count;i++){
  const x=a[0]+(c[0]-a[0])*i/count,z=a[1]+(c[1]-a[1])*i/count;
  b.box(x,y+.61,z,.012,.966,.014,0x94aca5);
 }
}
