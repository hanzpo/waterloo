import { canvas, textures } from "./build";
import { fitnessFlooring, fitnessTiles } from "./fitness-room.js";
import { arenaModel } from "./pac-arena.js";

export const arenaDetail = {
  ...arenaModel,
  install(scene) {
    return arenaModel.install(scene, {
      textures,
      canvas,
      fitnessFlooring,
      fitnessTiles,
    });
  },
};
