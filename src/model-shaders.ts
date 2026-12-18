import type { WebGLProgramParametersWithUniforms } from "three";

type Shader = WebGLProgramParametersWithUniforms;

// Three.js tells programs apart by the source of these functions, so each one
// must hold its own GLSL. Never build them with a shared factory.
function after(shader: Shader, chunk: string, code: string) {
  const include = `#include <${chunk}>`;
  shader.fragmentShader = shader.fragmentShader.replace(
    include,
    include + "\n" + code,
  );
}
// Gives the fragment shader the world position of each point.
function worldPoint(shader: Shader, type: string, name: string, value: string) {
  const declare = `varying ${type} ${name};\n`,
    include = "#include <worldpos_vertex>";
  shader.vertexShader =
    declare +
    shader.vertexShader.replace(
      include,
      `${include}\n${name}=(modelMatrix*vec4(transformed,1.)).${value};`,
    );
  shader.fragmentShader = declare + shader.fragmentShader;
}

export function splitface(shader: Shader) {
  after(
    shader,
    "map_fragment",
    `vec2 unit=vMapUv*vec2(3.773,7.546);
    unit.x+=.5*mod(floor(unit.y),2.);
    vec2 edge=abs(fract(unit+.5)-.5);
    float groove=min(edge.x,edge.y*.5);
    float vari=fract(52.982*fract(dot(floor(unit),vec2(.0671,.00583))));
    float seam=smoothstep(.003,.018+min(.02,fwidth(groove)),groove);
    diffuseColor.rgb *= vec3(.99,1.02,1.04)*(.81+.4*vari)*(.54+.46*seam);`,
  );
}

// A single running bond continues across the painted circles and light strips,
// including the angled leg of the tunnel.
export function tunnelTile(shader: Shader) {
  after(
    shader,
    "color_fragment",
    `vec3 linkPoint=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec2 unit=vec2(linkPoint.x/.4064,(linkPoint.y+6.492)/.2032);
    unit.x+=.5*mod(floor(unit.y),2.);
    vec2 grad=max(fwidth(unit),vec2(.00001));
    vec2 mortar=1.-smoothstep(vec2(.003,.009)-grad*.5,vec2(.011,.024)+grad*.5,abs(fract(unit+.5)-.5));
    mortar*=min(vec2(1.),vec2(.022,.043)/grad);
    float shade=max(mortar.x*.26,mortar.y*.44);
    diffuseColor.rgb*=1.-shade;
    diffuseColor.rgb+=.014*mortar.y*step(.5,fract(unit.y));`,
  );
}

export function paintedBlock(shader: Shader) {
  after(
    shader,
    "color_fragment",
    `vec3 p=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec2 cell=vec2((p.x+p.z)/.4064,(p.y-.054)/.2032);
    vec2 grad=max(fwidth(cell),vec2(.00001));
    vec2 joint=1.-smoothstep(vec2(.003,.006)-grad*.5,vec2(.011,.022)+grad*.5,abs(fract(cell+.5)-.5));
    joint*=min(vec2(1.),vec2(.018,.036)/grad);
    diffuseColor.rgb*=1.-.288*max(joint.x,joint.y);
    diffuseColor.rgb+=.037*joint.y*step(.5,fract(cell.y));`,
  );
}

export function eastColumn(shader: Shader) {
  after(
    shader,
    "map_fragment",
    `diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.509,.486,.431),.747);`,
  );
}

export function honedColumn(shader: Shader) {
  after(
    shader,
    "map_fragment",
    `diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.426,.405,.369),.481);`,
  );
}

export function computerColumn(shader: Shader) {
  after(
    shader,
    "map_fragment",
    `diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.713,.687,.629),.672);`,
  );
}

// Circular voids at the ends of precast planks, visible in Straube's tour. The
// dark bore is recessed behind a narrow lip.
export function hollowCore(shader: Shader) {
  after(
    shader,
    "color_fragment",
    `vec3 dcPoint=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec3 dcNormal=(vec4(normalize(vNormal),0.)*viewMatrix).xyz;
    float horizontal=abs(dcNormal.z)>.5?dcPoint.x:dcPoint.z;
    float y=dcPoint.y-(dcPoint.y<6.?4.048:dcPoint.y<10.?8.208:12.368);
    vec2 local=vec2(fract(horizontal/.349)-.5,y/.349);
    float r=length(local);
    float aa=min(.19,max(fwidth(r),.004));
    float inside=(1.-smoothstep(.341-aa,.341+aa,r))*(1.-abs(dcNormal.y));
    float lining=.124+smoothstep(.128,.35,r)*(.306+.319*local.y);
    diffuseColor.rgb*=mix(1.,lining,inside);`,
  );
}

export function corrugated(shader: Shader) {
  worldPoint(shader, "float", "ribHeight", "y");
  after(
    shader,
    "color_fragment",
    `float wave = ribHeight*10.9;
    float ridge = sin(wave*6.2831853);
    float fade = 1.0-smoothstep(.14,.49,fwidth(wave));
    diffuseColor.rgb *= .954+.384*ridge*fade;`,
  );
}

export function goldenBrick(shader: Shader) {
  after(
    shader,
    "map_fragment",
    `diffuseColor.rgb=mix(vec3(.498,.268,.123),diffuseColor.rgb,.312);`,
  );
}

export function serviceBrick(shader: Shader) {
  after(
    shader,
    "map_fragment",
    `float value = dot(diffuseColor.rgb,vec3(.426,.404,.17));
    diffuseColor.rgb = vec3(.271,.194,.132)+.764*mix(vec3(value),diffuseColor.rgb,.599);`,
  );
}

export function ivoryBrick(shader: Shader) {
  after(
    shader,
    "map_fragment",
    `vec3 brick = diffuseColor.rgb;
    float shade = dot(brick,vec3(.506,.338,.156));
    diffuseColor.rgb = vec3(.338,.312,.304)+.761*mix(vec3(shade),brick,.139);`,
  );
}

export function palePrecast(shader: Shader) {
  after(
    shader,
    "map_fragment",
    `diffuseColor.rgb = vec3(.525,.511,.483) + .347*diffuseColor.rgb;`,
  );
}

// Vertical blinds in the south-facing offices. Keep the transoms clear. Fade to
// their mean as the ribs get small.
export function officeBlinds(shader: Shader) {
  after(
    shader,
    "color_fragment",
    `vec3 point=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    float blindX = point.x - .082*normalize(cameraPosition-point).x;
    float ribs = blindX / .099;
    float coverage=1.-smoothstep(.17,.67,fwidth(ribs));
    float panel = point.y < 10. ? step(point.y,8.043) : step(point.y,12.298);
    float cut = (blindX<139.711 || blindX>141.216) ? .885 : .38;
    float edge = smoothstep(cut-.07,cut,fract(ribs));
    float fold = mix(.435*cut, (1.-edge)*(.24+.469*fract(ribs)),coverage);
    diffuseColor.rgb = mix(vec3(.056,.101,.147),vec3(.627,.686,.721),panel*fold);`,
  );
}

export function workshopBrick(shader: Shader) {
  after(
    shader,
    "map_fragment",
    `vec3 buff=diffuseColor.rgb;
    float charcoal=dot(buff,vec3(.36,.479,.161));
    diffuseColor.rgb=mix(buff,vec3(charcoal),.354)*.63+vec3(.218,.155,.098);`,
  );
}

// Round moulded studs disappear into a single tone beyond the landing.
export function studdedRubber(shader: Shader) {
  after(
    shader,
    "color_fragment",
    `vec3 center3=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec2 reset3=vec2(center3.x,center3.z)/0.042;
    vec2 coord3=fract(reset3)-.5;
    float aa3=min(.48,max(fwidth(reset3.x),fwidth(reset3.y)));
    float raised3=1.-smoothstep(.305-.47*aa3,.305+.47*aa3,length(coord3));
    diffuseColor.rgb*=1.+(.24*raised3-.39*raised3*coord3.y)*(1.-smoothstep(.12,.4,aa3));`,
  );
}

export function computerBrick(shader: Shader) {
  after(
    shader,
    "map_fragment",
    `float sandstone=dot(diffuseColor.rgb,vec3(.443,.413,.144));
    diffuseColor.rgb=.392*mix(diffuseColor.rgb,vec3(sandstone),.49)+vec3(.236,.144,.075);`,
  );
}

export function staggeredSlate(shader: Shader) {
  worldPoint(shader, "vec3", "tilePos", "xyz");
  after(
    shader,
    "color_fragment",
    `float v=tilePos.y/.303;
    float u=(tilePos.x+tilePos.z)/1.224+mod(floor(v),2.)*.5;
    vec2 f=vec2(u,v);
    vec2 fw=abs(fwidth(f));
    vec2 grout=1.-smoothstep(vec2(.002,.008)-fw*.5,vec2(.005,.013)+fw*.5,abs(fract(f+.5)-.5));
    float grain=fract(sin(dot(floor(f),vec2(67.17,43.78)))*1748.306);
    diffuseColor.rgb*=.714+.514*grain+.415*step(.876,grain);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.158),.71*max(grout.x,grout.y));`,
  );
}
