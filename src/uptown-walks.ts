import type { Car, Point } from "./types.ts";
import { cigiWalks } from "./cigi-walks.ts";
import { galleryWalks } from "./clay-glass-walks.ts";
import { perimeterWalks } from "./perimeter-walks.ts";

const walks = [...cigiWalks, ...galleryWalks, ...perimeterWalks];

export function uptownWalks(player: Car) {
  if (player.x < 800 || player.x > 1100 || player.z < 1050 || player.z > 1550)
    return [];
  const choices: {
    route: {
      points: any;
      gates: any;
      back: any;
      h: number;
      drink?: boolean;
      counter: number | undefined;
    };
    score: number;
  }[] = [];
  // Keep both turnarounds inside the crowd's 92 m release radius.
  for (const route of walks) {
    let near = Infinity;
    let far = 0;
    for (const [x, z] of route.points) {
      const distance = (x - player.x) ** 2 + (z - player.z) ** 2;
      near = Math.min(near, distance);
      far = Math.max(far, distance);
    }
    if (near <= 48 ** 2 && far <= 91 ** 2)
      choices.push({
        route,
        score: near + 9 * ((player.y ?? 0) - (route.h ?? 0)) ** 2,
      });
  }
  return choices.sort((a, b) => a.score - b.score);
}
