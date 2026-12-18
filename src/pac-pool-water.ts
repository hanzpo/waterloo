import {
  DataTexture,
  LinearFilter,
  LinearMipMapLinearFilter,
  RepeatWrapping,
  ShaderMaterial,
} from "three";

// A tile of crossed waves. R and G hold surface slopes, B and A two
// caustic bands. Only the two sampling offsets move each frame.
function waterNormals() {
  const size = 128,
    texels = new Uint8Array(size * size * 4),
    cycle = (2 * Math.PI) / size;
  const waves = [
    [2, 3, 0.8],
    [-3, 1, 0.54],
    [4, -5, 0.56],
    [7, 2, 0.31],
    [3, 11, 0.21],
    [-10, 9, 0.14],
  ];
  for (let j = 0, k = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      let dx = 0,
        dz = 0,
        h = 0;
      for (const [x, z, a] of waves) {
        const phase = cycle * (i * x + j * z);
        const gradient = a * Math.cos(phase);
        dx += gradient * x;
        dz += gradient * z;
        h += Math.sin(phase) * a;
      }
      texels[k++] = Math.round(128 + dx * 9);
      texels[k++] = Math.round(128 + dz * 9);
      texels[k++] = Math.round(255 * Math.max(0, 1 - Math.abs(h) * 5.5));
      texels[k++] = Math.round(255 * Math.max(0, 1 - Math.abs(dx + dz) * 0.68));
    }
  const map = new DataTexture(texels, size, size);
  map.generateMipmaps = true;
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipMapLinearFilter;
  map.wrapS = map.wrapT = RepeatWrapping;
  map.needsUpdate = true;
  return map;
}

// Read dimensions directly in PAC metres. Both the six bottom marks
// and their turns share the refracted ray. The ceiling reflection uses
// the actual fixture bays, avoiding a second camera and render target.
const vertex = `
varying vec2 basin;
void main() {
  basin=vec2(uv.x,1.-uv.y)*vec2(26.,28.)-vec2(10.,71.);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const fragment = `
varying vec2 basin;
uniform sampler2D waves;
uniform float phase;
void main() {
  vec2 eye=mat2(.728956,-.684561,.684561,.728956)*(cameraPosition.xz+vec2(97.,206.));
  vec2 delta=eye-basin;
  float dy=max(.045,cameraPosition.y+2.529);
  vec3 viewRay=normalize(vec3(delta.x,dy,delta.y));
  vec4 a=texture2D(waves,basin*.387+vec2(.03125,.015625)*phase);
  vec4 b=texture2D(waves,basin.yx*.738-vec2(.015625,.03125)*phase);
  vec2 slopes=(a.rg-.5)*.104+(b.gr-.5)*.071;
  vec3 normal=normalize(vec3(slopes.x,1.,slopes.y));
  vec3 ray=refract(-viewRay,normal,.751);
  float deep=1.-smoothstep(-60.4,-59.6,basin.y);
  vec2 low=vec2(basin.y< -59.63?3.086:-8.96,basin.x<3.086?-59.63:-69.86);
  vec2 high=vec2(13.9,-44.94);
  vec2 floorAt=basin+ray.xz*((1.6+deep*1.54)/max(.2,-ray.y));
  float wallDepth=length(floorAt-clamp(floorAt,low,high));
  vec2 p=clamp(floorAt,low,high);
  float lane=abs(mod(-p.y-44.946,2.448)-1.224);
  float end=abs(p.x-2.47)-9.49;
  float turn=max(abs(end)-.115,lane-.603);
  float stripe=min(max(end,lane-.12),turn);
  float aa=clamp(fwidth(stripe)*.56,.006,.082);
  float paint=(1.-smoothstep(-aa,aa,stripe))*step(-59.624,p.y);
  vec2 seam=abs(fract(p*19.685)-.5);
  float tile=smoothstep(.399,.489,max(seam.x,seam.y));
  float ripple=a.b*b.a+a.a*b.b;
  vec3 blue=mix(vec3(.097,.317,.389),vec3(.036,.196,.259),deep);
  blue*=mix(1.,.78,smoothstep(.03,.31,wallDepth));
  blue*=1.-tile*.091*(1.-smoothstep(2.,6.,length(delta)));
  blue=mix(blue,vec3(.012,.046,.077),paint*.975);
  blue*=.937+.133*a.g+.31*ripple;
  vec3 mirror=reflect(-viewRay,normal);
  vec2 hit=basin+mirror.xz*(7.41/max(.032,mirror.y));
  float bay=floor((hit.y+73.343)/3.043);
  float first=mod(bay,2.)>.5?-10.536:-7.415;
  vec2 nearest=mod(hit-vec2(first,-71.81)+vec2(3.121,1.5215),vec2(6.242,3.043))-vec2(3.121,1.5215);
  float room=1.-smoothstep(0.,.94,max(abs(hit.x-2.47)-14.89,abs(hit.y+55.269)-18.714));
  float beam=smoothstep(1.361,1.513,abs(nearest.y));
  float light=1.-smoothstep(.098,.541,length(nearest));
  float fresnel=pow(1.-clamp(dot(normal,viewRay),0.,1.),4.);
  vec3 ceiling=mix(vec3(.374,.407,.441),vec3(.065,.097,.133),beam);
  // Rays that miss the ceiling catch either tile and block, or the
  // low gallery and strip lights along the edge of the shallow end.
  vec2 span=mix(vec2(-12.426,-74.713),vec2(17.366,-39.5),step(vec2(0.),mirror.xz));
  vec2 bound=abs(span-basin)/max(abs(mirror.xz),vec2(.001));
  float wallY=min(bound.x,bound.y)*mirror.y;
  float gallery=step(bound.y,bound.x)*step(0.,mirror.z);
  vec3 tileTone=mix(vec3(.303,.313,.339),vec3(.156,.184,.212),smoothstep(1.7,2.1,wallY));
  vec3 wall=mix(tileTone,vec3(.081,.092,.126),gallery*smoothstep(2.19,2.36,wallY));
  vec3 reflected=mix(wall,ceiling,room);
  vec3 result=mix(blue,reflected,.064+.694*fresnel)+vec3(1.,.946,.87)*light*room*(.482+1.133*fresnel);
  gl_FragColor=vec4(result,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function poolWater() {
  const phase = { value: 0 };
  const m = new ShaderMaterial({
    name: "PAC · lane water",
    uniforms: { waves: { value: waterNormals() }, phase },
    vertexShader: vertex,
    fragmentShader: fragment,
  });
  m.onBeforeRender = () => {
    phase.value = (performance.now() * 0.001) % 64;
  };
  return m;
}
