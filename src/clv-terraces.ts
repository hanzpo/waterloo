import { axes, onPlan } from "./plan.ts";
import { flight } from "./levels.ts";
import { planWalls } from "./plan-walk.ts";
import { plan as north } from "./clvn-plan.ts";
import { layers as northWalls } from "./clvn-walls.ts";
import { townTrees as northTrees } from "./clvn-grounds.ts";
import { plan as south } from "./clvs-plan.ts";
import { layers as southWalls } from "./clvs-walls.ts";
import { townTrees as southTrees } from "./clvs-grounds.ts";

// Only the outdoor stoops and short concrete runs change the survey grade.
// Index them once so that a foot probe tests the nearby doors of one court.
function terraces(plan, layers, trees) {
  const frame = axes(...plan.datum);
  const cells = new Map();
  const bucket = (u, v) => u + 128 * v;
  const grid = (u) => Math.floor(u / 8);
  function add(points, margin, height) {
    const us = points.map(([u]) => u);
    const vs = points.map(([, v]) => v);
    const right = grid(Math.max(...us) + margin);
    const bottom = grid(Math.max(...vs) + margin);
    for (let i = grid(Math.min(...us) - margin); i <= right; i++) {
      for (let j = grid(Math.min(...vs) - margin); j <= bottom; j++) {
        const key = bucket(i, j);
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(height);
      }
    }
  }
  for (const [a, b, w] of plan.climbs) {
    add(
      [
        [a[0], a[2]],
        [b[0], b[2]],
      ],
      w / 2 + 0.01,
      flight(a, b, w, 0).tread,
    );
  }
  for (const [, y, outline] of plan.floors)
    add(outline, 0, (u, v) => (onPlan(u, v, outline) ? y : undefined));
  return {
    level(x, z) {
      const [u, v] = frame.local(x, z);
      const probes = cells.get(bucket(grid(u), grid(v)));
      if (!probes) return;
      for (const height of probes) {
        const y = height(u, v);
        if (y !== undefined) return y;
      }
    },
    build(b, data, lettering) {
      data.trees.push(...trees);
      planWalls(b.walls, layers, frame.point);
      for (const [u, y, v, w, h, a, text, bg, fg] of plan.signs) {
        const [x, z] = frame.point(u, v);
        b.panel(
          x,
          y,
          z,
          w,
          h,
          a + frame.angle,
          lettering(text.split("|"), bg, fg),
          256,
        );
      }
    },
  };
}

export const northTerraces = terraces(north, northWalls, northTrees);
export const southTerraces = terraces(south, southWalls, southTrees);
