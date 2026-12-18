import type {
  MeshStandardMaterial,
  WebGLProgramParametersWithUniforms,
} from "three";
// View dependent interior mapping. Trace the window ray to the first wall of
// a virtual room so the jambs, ceiling lights and partitions have parallax.
export function glazing(material: MeshStandardMaterial) {
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.vertexShader =
      "varying vec3 facadePosition;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `
   #include <project_vertex>
   vec4 facade=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   facade=instanceMatrix*facade;
   #endif
   facadePosition=(modelMatrix*facade).xyz;
  `,
      );
    shader.fragmentShader =
      "varying vec3 facadePosition;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
    vec3 normalWorld=inverseTransformDirection(normal,viewMatrix);
    vec3 horizontal=normalize(vec3(normalWorld.z,0.,-normalWorld.x)+vec3(.0001));
    vec3 ray=facadePosition-cameraPosition;
    vec3 direction=vec3(dot(ray,horizontal),ray.y,max(.001,-dot(ray,normalWorld)))/vec3(5.67,3.85,5.4);
    vec2 cell=vec2(dot(facadePosition,horizontal)/5.67,facadePosition.y/3.85);
    vec2 id=floor(cell);
    float seed=fract(sin(dot(id,vec2(18.12,37.74)))*238.71);
    vec3 coord=vec3(fract(cell),0.);
    vec3 distances=abs(step(vec3(0.),direction)-coord)/max(abs(direction),vec3(1.e-7));
    float time=min(min(distances.x,distances.y),distances.z);
    vec3 room=coord+direction*time;
    vec3 light=mix(vec3(.46,.67,.81),vec3(1.,.7,.39),smoothstep(.45,.62,seed));
    vec3 interior=light*(.023+.094*seed)*(.56+.37*room.y);
    float strip=1.-smoothstep(.065,.085,abs(fract(room.z*3.)-.5));
    float lamp=strip*step(.995,room.y)*step(.21,room.x)*step(room.x,.79);
    if(seed>.31)interior+=lamp*light*(.4+.64*seed);
    float blind=step(.99-.47*step(.64,seed)*seed,coord.y);
    interior=mix(interior,vec3(.117,.13,.126)*(.83+.17*sin(coord.y*194.)),blind);
    float fresnel=pow(max(0.,1.-abs(dot(normalWorld,normalize(ray)))),3.);
    float blend=1.-smoothstep(65.,165.,length(ray));
    outgoingLight=mix(outgoingLight, outgoingLight*(.36+.18*seed+.49*fresnel)+interior*(1.-fresnel),blend);
    #include <opaque_fragment>
  `,
      );
  };
}
