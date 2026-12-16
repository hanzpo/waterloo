import type { Group } from "three";
import type { waterSurface } from "./water-surface.ts";
import * as T from "three";
import { canvas, textures } from "./build.ts";
import { pacFrame } from "./pac.ts";
import { poolArt, loungeCarpet } from "./pac-pool-art.ts";
import { poolWater } from "./pac-pool-water.ts";

// Colour and relief share the same repeat so the glaze stops at the
// joint. A two-course tile fits the stagger in the upper block walls.
function joints(
  material: T.MeshStandardMaterial,
  wide: number,
  high: number,
  running = false,
) {
  const map = canvas(128, 128, (g) => {
    g.fillStyle = "#a4a59e";
    g.fillRect(0, 0, 128, 128);
    for (const j of [0, 1])
      for (let i = -1; i < 2; i++) {
        const x = i * 64 + (running ? 32 * j : 0),
          y = j * 64;
        g.fillStyle = "#ecece8";
        g.fillRect(x + 1, y + 1, 62, 62);
        g.fillStyle = "#fbfaf9";
        g.fillRect(x + 1.5, y + 1.5, 60.4, 60.4);
      }
  });
  map.repeat.set(0.5 / wide, 0.5 / high);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  material.map = material.bumpMap = map;
  material.bumpScale = running ? 0.0015 : 0.0007;
}
function laneFloats(material: T.MeshStandardMaterial) {
  const map = canvas(256, 4, (g) => {
    for (let i = 0; i < 16; i++) {
      g.fillStyle = i < 8 ? "#1b1c1e" : "#ebbc38";
      g.fillRect(i * 16, 0, 16, 4);
      g.fillStyle = i < 8 ? "#393938" : "#f4d963";
      g.fillRect(i * 16 + 2, 0, 5, 4);
      g.fillStyle = "#131313";
      g.fillRect(i * 16 + 14, 0, 2, 4);
    }
  });
  map.wrapS = T.RepeatWrapping;
  map.repeat.x = 1.29;
  material.map = map;
}
const [x, z] = pacFrame.point(2.47, -47.49);
export const poolDetail = {
  file: "PAC-Pool",
  x,
  z,
  radius: 47,
  minY: -3.4,
  install(scene: Group) {
    scene.name = "PAC · Pool and studios";
    scene.position.set(x, 0, z);
    scene.rotation.y = pacFrame.angle;
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      o.castShadow =
        m.name === "PAC · painted block" || m.name === "PAC · glazed wall tile";
      o.receiveShadow = true;
      m.fog = false;
      m.envMapIntensity = 0.194;
      m.color.setRGB(1.163, 0.989, 0.792);
      switch (m.name) {
        case "PAC · lane water":
          o.material = poolWater() as unknown as ReturnType<
            typeof waterSurface
          >;
          break;
        case "PAC · float line":
          laneFloats(m);
          break;
        case "PAC · painted block":
          joints(m, 0.407, 0.204, true);
          break;
        case "PAC · deck mosaic":
          joints(m, 0.032, 0.032);
          m.color.setRGB(1.718, 1.325, 0.868);
          break;
        case "PAC · glazed wall tile":
          joints(m, 0.153, 0.153);
          m.color.setRGB(1.434, 1.218, 0.928);
          break;
        case "PAC · upholstered":
          m.map = canvas(192, 192, loungeCarpet);
          m.color.setRGB(1.98, 1.695, 1.189);
          m.map.wrapS = m.map.wrapT = T.RepeatWrapping;
          m.map.repeat.set(0.681, 0.681);
          break;
        case "PAC · sports maple":
          m.map = textures.wood.map;
          m.normalMap = textures.wood.normalMap;
          m.normalScale.setScalar(0.154);
          m.color.setRGB(2.018, 2.38, 2.381);
          break;
        case "PAC · terrazzo":
          m.map = textures.terrazzo.map;
          m.normalMap = textures.terrazzo.normalMap;
          m.normalScale.setScalar(0.189);
          m.color.setRGB(2.065, 1.697, 1.412);
          break;
        case "PAC · natatorium light":
          m.emissive.set(0xfff1df);
          m.emissiveIntensity = 1.473;
          break;
        case "PAC · office vision":
          m.side = T.DoubleSide;
          m.transparent = true;
          m.opacity = 0.312;
          m.depthWrite = false;
          m.forceSinglePass = true;
          break;
        case "PAC · club artwork":
          m.map = canvas(1024, 1024, poolArt);
          m.map.flipY = false;
          m.alphaTest = 0.403;
          m.side = T.FrontSide;
          m.emissiveMap = m.map;
          m.emissive.setRGB(0.063, 0.066, 0.069);
          break;
      }
    });
    return scene;
  },
};
