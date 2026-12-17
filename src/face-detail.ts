// HM08 atlas coordinates are stable across the fitted MakeHuman faces.
// Distances are in thousandths of a UV unit, measured from the lips.
export const skin = `
  uniform vec3 skinTint, lipTint, hairTint, shadowTint, blushTint;
  uniform float facialHair, complexion, liner, ink, scar;
  float grain(vec2 p) {
    vec3 a = fract(p.xyx*vec3(.1031,.1030,.0973));
    a += dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float segment(vec2 p, vec2 a, vec2 b) {
    vec2 e=b-a;
    return length(p-a-e*clamp(dot(p-a,e)/dot(e,e),0.,1.));
  }
  float star(vec2 p) {
    float angle=atan(p.x,-p.y);
    float radius=.48+.52*pow(.5+.5*cos(angle*5.),2.);
    return length(p)-radius;
  }
  float mark(vec2 f) {
    vec2 p=f-vec2(-22.,-20.);
    if(ink==1.) return min(star(p/3.)*3.,min(star((p+vec2(3.8,3.))/1.8)*1.8,star((p-vec2(3.4,2.5))/1.55)*1.55));
    if(ink==2.) {
      p.x=abs(p.x);
      return min(length(p-vec2(1.25,-1.))-1.72,max(p.y-3.+p.x*1.12,-p.y-.58));
    }
    if(ink==3.) {
      p.x+=.32*p.y;
      return min(max(abs(p.x+.9)-.8,abs(p.y+2.4)-3.),
          max(abs(p.x-.88)-1.,abs(p.y-1.9)-2.5));
    }
    if(ink==4.) {
      p=vec2(abs(f.x)-22.,f.y+18.);
      return max(abs(p.x)-6.5, abs(abs(p.y+p.x*.40)-1.65)-.99);
    }
    if(ink==5.) {
      vec2 k=f-vec2(24.,-22.);
      float d=min(segment(k,vec2(-7.,-1.),vec2(2.,-1.)),segment(k,vec2(2.,-1.),vec2(7.,-6.)));
      d=min(d,segment(k,vec2(-1.,1.),vec2(3.,1.)));
      d=min(d,segment(k,vec2(3.,1.),vec2(8.,-4.)));
      return min(d-.38,min(length(k-vec2(-7.,-1.))-.99,length(k-vec2(-1.,1.))-.74));
    }
    return max(length(p)-3.,2.72-length(p-vec2(1.28,-.79)));
  }
  float crease(vec2 p) {
    if(scar==1.)return segment(p,vec2(-21.,-49.),vec2(-16.8,-39.));
    if(scar==2.)return segment(p,vec2(14.,-23.),vec2(25.,-8.));
    if(scar==3.)return segment(p,vec2(-7.,-25.),vec2(7.,-20.));
    return segment(p,vec2(6.,-5.),vec2(4.,11.));
  }
`;

export const makeup = `
  vec3 skin = diffuseColor.rgb * skinTint;
  vec2 f = (vMapUv.yx-vec2(.2584,.453))*1000.;
  if(abs(f.x)<47. && f.y>-51. && f.y<42.) {
    float x=abs(f.x);
    float tone=dot(skin,vec3(.3,.5,.2));
    vec2 cheek=vec2(x-22.,f.y+16.);
    float flush=1.-smoothstep(.14,1.24,length(cheek/vec2(11.,8.)));
    if(complexion==5.)skin*=mix(vec3(1.),vec3(1.17,.75,.77),flush);
    if(blushTint.r>0.)skin=mix(skin,blushTint*(.13+1.32*tone),flush*.38);
    if(shadowTint.r>0.) {
      float d=length(vec2((x-17.6)/9.4,(f.y+37.+.118*(x-16.6))/5.7));
      skin=mix(skin,shadowTint*(.49+tone),.86*(1.-smoothstep(.32,1.12,d)));
    }
    if(liner>0.&&x>7.&&x<32.) {
      float u=(x-16.85)/7.6;
      float arc=max(0.,1.-u*u);
      float v=f.y+33.45+.105*(x-16.85);
      float lid=abs(v+2.92*arc);
      float width=liner==1.?.58:1.05;
      float mask=(1.-smoothstep(width*.45,width+.54,lid))*(1.-smoothstep(.79,1.1,abs(u)));
      if(liner==2.||liner==4.) {
        float wing=segment(vec2(x,v),vec2(21.,-1.3),vec2(28.,-3.85));
        if(liner==4.)wing=min(wing,segment(vec2(x,v),vec2(22.,.55),vec2(27.,-.72)));
        mask=max(mask,1.-smoothstep(.15,clamp(1.19-.12*(x-21.),.29,1.19),wing));
      } else if(liner==3.) {
        float smoke=min(lid,abs(v-2.4*arc));
        mask=max(mask,(1.-smoothstep(.14,3.6,smoke))*(1.-smoothstep(.75,1.34,abs(u))));
      }
      skin*=1.-mask*.945;
    }
    float lipWidth = 1.-smoothstep(8.,10.1,x);
    float bow=1.25*exp(-.22*(x-3.)*(x-3.));
    float edge=1.-smoothstep(.8,1.05,length(vec2(x/10.,(f.y+bow)/(f.y<0.?6.9:8.5))));
    if(lipTint.r>0.)skin=mix(skin,lipTint*clamp(.35+tone*2.2,.1,1.4),edge*.87);
    if(complexion==1.||complexion==3.) {
      vec2 cell=f*(complexion==1.?1.24:.95);
      vec2 offset=vec2(grain(floor(cell)),grain(floor(cell)+37.));
      float d=length(fract(cell)-.12-.76*offset);
      float band=(1.-smoothstep(3.,9.,abs(f.y+19.)))*(1.-smoothstep(18.,30.,x));
      if(complexion==3.)band=max(band,flush);
      skin*=1.-band*(1.-smoothstep(.12,complexion==1.?.31:.39,d))*step(.43,grain(floor(cell)+.2))*.58;
    }
    if(complexion==2.)skin*=.15+.85*smoothstep(.54,.84,length(f-vec2(-14.6,-6.1)));
    if(complexion==4.){
      float d=min(length(f-vec2(17.,-18.)),min(length(f-vec2(-12.,-8.)),length(f-vec2(8.,12.))));
      skin*=.16+.84*smoothstep(.53,.89,d);
    }
    if(facialHair>0.) {
      float side=smoothstep(13.,26.,x);
      float alongJaw=smoothstep(8.-side*14.,13.-side*14.,f.y);
      float upper=lipWidth*smoothstep(-11.,-8.,f.y)*(1.-smoothstep(-6.,-1.,f.y));
      float sides=smoothstep(7.,10.,x)*(1.-smoothstep(9.,12.,x))*smoothstep(-9.,-3.,f.y)*(1.-smoothstep(8.,15.,f.y));
      float mask=max(upper,alongJaw);
      if(facialHair==2.)mask=upper;
      if(facialHair==3.) {
        float chin=length(vec2(x/11.,(f.y-14.)/14.));
        mask=max(upper,max(sides,alongJaw*(1.-smoothstep(.7,1.1,chin))));
      }
      if(facialHair==5.)mask=smoothstep(15.-side*19.,19.-side*19.,f.y);
      if(facialHair==6.)mask=1.-smoothstep(.64,1.,length(vec2(x/4.3,(f.y-10.2)/5.)));
      if(facialHair==7.)mask=smoothstep(27.,34.,x)*smoothstep(-31.,-23.,f.y)*(1.-smoothstep(-2.,2.5,f.y));
      mask*= (1.-edge)*(1.-smoothstep(25.,34.,f.y))*(1.-smoothstep(31.,39.,x));
      float fuzz=grain(floor(f*5.));
      float density=facialHair==1.?.45:.94;
      skin=mix(skin,hairTint*(.42+fuzz*.92),mask*density*(.6+.4*fuzz));
    }
    if(ink>0.) {
      float coverage=1.-smoothstep(-.12,.18,mark(f));
      vec3 pigment=(ink==2.||ink==4.)?vec3(.49,.014,.034):vec3(.007,.009,.022);
      skin=mix(skin,pigment*(.55+tone),coverage*.95);
    }
    if(scar>0.) {
      vec2 p=f+vec2(.12*sin(f.y*1.31),.09*sin(f.x*.98));
      float line=1.-smoothstep(.18,.66,crease(p));
      float ridge=1.-smoothstep(.15,.69,crease(p+vec2(.43,-.35)));
      skin=mix(skin,skin*1.31+vec3(.045,.025,.019),ridge*.93);
      skin=mix(skin,skin*vec3(.81,.41,.39),line*.79);
    }
  }
  diffuseColor.rgb=skin;
`;
