import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { Painter } from "../../src/types.ts";
import * as T from "three";
import { arenaModel } from "../../src/pac-arena.ts";
import { pacFrame } from "../../src/pac.ts";
import { courtLevel } from "../../src/pac-court-floor.ts";
import { loadTexture } from "../../src/image-texture.ts";
import { materialPath } from "../../src/render-budget.ts";

function texture(path: string) {
  const map = loadTexture(materialPath(path));
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

function canvas(w: number, h: number, draw: Painter) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export const pac = {
  rim: new T.Vector3(0, 3.05, 12.425),
  normal: new T.Vector3(0, 0, 1),
  home: new T.Vector3(-1.75, 0, 5.44),
  partner: new T.Vector3(3.48, 0, 7.58),
};

function finish(name: string) {
  const map = texture("art/" + name + "-Diffuse");
  const normalMap = texture("art/" + name + "-nor_gl");
  const roughnessMap = texture("art/" + name + "-arm");
  normalMap.colorSpace = roughnessMap.colorSpace = T.NoColorSpace;
  return new T.MeshStandardMaterial({ map, normalMap, roughnessMap });
}

export function court(scene: T.Scene, model: GLTF) {
  const [x, z] = pacFrame.point(2.43, 0.525);
  const floor = new T.Group();
  floor.position.set(x, courtLevel, z);
  floor.rotation.y = pacFrame.angle;
  floor.updateMatrixWorld();
  scene.add(floor);
  const textures = {
    wood: finish("wood_floor"),
    pebbled: finish("granular_concrete"),
  };
  const arena = arenaModel.install(model.scene, { textures, canvas });
  const center = floor.localToWorld(pac.rim.clone());
  const ripple = { value: 0 };
  arena.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = false;
    if (o.material.name !== "Athletic block") return;
    // The white twine is part of the arena mesh. Move only the free end.
    o.material.onBeforeCompile = (shader) => {
      shader.uniforms.hoopCenter = { value: center };
      shader.uniforms.ripple = ripple;
      shader.vertexShader =
        "uniform vec3 hoopCenter;\nuniform float ripple;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          `
        #include <project_vertex>
        vec3 net = (modelMatrix*vec4(transformed,1.0)).xyz - hoopCenter;
        float sag = clamp(-net.y / .415,0.,1.);
        if(dot(net.xz,net.xz)<.056 && net.y<.0 && net.y>-.425){
          vec3 displacement = vec3(net.x*.29,-.048,net.z*.29)*ripple*sag;
          mvPosition += viewMatrix*vec4(displacement,0.);
          gl_Position=projectionMatrix*mvPosition;
        }`,
        );
    };
  });
  scene.add(arena);
  return { floor, ripple };
}
