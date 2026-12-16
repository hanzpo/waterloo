import type { Build } from "./build.ts";
import { ev2Halls } from "./ev2-halls.ts";
import { ev2Teaching } from "./ev2-teaching.ts";
import { ev2Furniture } from "./ev2-furniture.ts";
import { ev2Walls } from "./ev2-walls.ts";
import {
  ev2Slabs,
  ev2Levels,
  westCut,
  westLandings,
  ev2Flights,
} from "./ev2-floor.ts";
import { textures as t } from "./build.ts";
import { staircase } from "./staircase.ts";
import { stairEdges } from "./levels.ts";
import { plate, rect } from "./health-detail.ts";
export function environmentTwo(b: Build) {
  for (const [i, p] of ev2Slabs.entries())
    plate(b, p, ev2Levels[i], i ? [westCut] : [], 0.267, t.terrazzo);
  for (const [l, r, n, s, y] of westLandings) plate(b, rect(l, r, n, s), y);
  ev2Walls(b);
  ev2Furniture(b);
  ev2Teaching(b);
  ev2Halls(b);
  for (const f of ev2Flights) {
    staircase(b, f);
    stairEdges(b.walls, f, false);
  }
}
