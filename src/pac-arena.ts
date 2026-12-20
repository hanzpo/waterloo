import { own } from "./rho-own.ts";
import type { Group } from "three";
import type { canvas } from "./build.ts";
import type { fitnessFlooring, fitnessTiles } from "./fitness-room.ts";
import * as T from "three";
import { arenaGraphics, floorPaint } from "./pac-art.ts";

// Varnish, two stains and the court printing share the same face. A thin
// second mesh of sporting lines would fight the grain near floor level.
export interface ArenaKit {
  textures: Record<string, T.MeshStandardMaterial>;
  canvas: typeof canvas;
  // The court lab leaves these out and hides the fitness zone.
  fitnessFlooring?: typeof fitnessFlooring;
  fitnessTiles?: typeof fitnessTiles;
}

function maple({ textures, canvas }: ArenaKit) {
  const surface = textures.wood.clone();
  surface.side = T.FrontSide;
  surface.fog = false;
  surface.roughness = 0.436;
  surface.normalScale.setScalar(0.104);
  surface.envMapIntensity = 0.104;
  const paint = canvas(1152, 2048, floorPaint);
  paint.flipY = false;
  surface.onBeforeCompile = own("maple", { map: paint });
  return surface;
}

export const arenaModel = {
  file: "PAC-Court",
  x: -97,
  z: -206,
  radius: 66,
  minY: -3.48,
  install(scene: Group, kit: ArenaKit) {
    const { textures, canvas, fitnessFlooring, fitnessTiles } = kit;
    scene.name = "PAC · Carl Totzke Court";
    scene.position.set(arenaModel.x, 0, arenaModel.z);
    scene.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      if (!fitnessFlooring && m.name.startsWith("Zone ")) {
        o.visible = false;
        return;
      }
      // Stop direct sun from the fitness windows at the internal walls.
      // The dense steelwork and cushions only cast into the baked volume.
      o.castShadow =
        m.name === "Board formed concrete" ||
        m.name === "Athletic block" ||
        m.name === "Acoustic boards";
      o.receiveShadow = true;
      m.fog = false;
      // The LED fixtures supply most of the indoor colour. Balance the
      // blue diffuse contribution from the outdoor sky in the shared room.
      if (!m.emissive.getHex() && m.name !== "Arena publicity")
        m.color.multiply(new T.Color(1.189, 0.948, 0.691));
      switch (m.name) {
        case "Carl Totzke maple":
          o.material = maple(kit);
          break;
        case "Zone concrete":
          o.material = fitnessFlooring!(true);
          o.material.color.setRGB(5.293, 4.684, 3.953);
          break;
        case "Zone brick":
          o.material = fitnessTiles!().chalk;
          o.material.fog = false;
          break;
        case "Zone field":
        case "Zone flooring":
          o.material = fitnessFlooring!(false);
          if (m.name === "Zone field")
            o.material.color.setRGB(0.822, 2.259, 0.427);
          else o.material.color.setRGB(2.156, 2.064, 2.009);
          break;
        case "Board formed concrete":
          o.material = textures.pebbled.clone();
          o.material.side = T.FrontSide;
          o.material.fog = false;
          o.material.color.setRGB(3.273, 2.631, 1.921);
          o.material.normalScale.setScalar(0.142);
          break;
        case "Arena publicity":
          m.map = canvas(1024, 768, arenaGraphics);
          m.map.flipY = false;
          m.side = T.DoubleSide;
          break;
        case "Armoured backboard":
        case "PAC lounge glazing":
          m.transparent = true;
          m.opacity = m.name === "Armoured backboard" ? 0.207 : 0.351;
          m.envMapIntensity = 0.243;
          m.depthWrite = false;
          m.side = T.DoubleSide;
          m.forceSinglePass = true;
          break;
        case "Gold row":
        case "Retractable black":
          m.side = T.DoubleSide;
          break;
      }
    });
    return scene;
  },
};
