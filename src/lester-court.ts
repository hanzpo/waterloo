import type { Build } from "./build.ts";
import { shopApron } from "./university-residences.ts";
import { planWalls } from "./plan-walk.ts";
import { layers } from "./lester-court-walls.ts";
import { lesterLandings, lesterLobbies } from "./lester-lobbies.ts";
import { lesterWalls } from "./lester-parcels.ts";

export function lesterCourt(b: Build) {
  planWalls(b.walls, layers);
  planWalls(b.walls, lesterWalls);
  for (const { apron, r, y, length, steps } of lesterLandings)
    if (!steps) shopApron(b, apron, -r, r, y, length);
  for (const { apron, r, y, length, steps } of lesterLobbies)
    if (!steps) shopApron(b, apron, -r, r, y, length);
}
