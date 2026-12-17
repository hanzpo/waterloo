import type { Group } from "three";
import { canvas, textures } from "./build.ts";
import { fitnessFlooring, fitnessTiles } from "./fitness-room.ts";
import { arenaModel } from "./pac-arena.ts";

export const arenaDetail = {
  ...arenaModel,
  install: (scene: Group) =>
    arenaModel.install(scene, {
      textures,
      canvas,
      fitnessFlooring,
      fitnessTiles,
    }),
};
