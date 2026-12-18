import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { lionsTrees } from "./lions-planting.ts";
import { layers as gates } from "./lions-gate-walls.ts";
import { layers as homes } from "./lions-court-walls.ts";
import { oldPostTrees } from "./old-post-planting.ts";
import { frame, post } from "./north-fixtures.ts";
import { planWalls } from "./plan-walk.ts";
import { models } from "./model-list.ts";
import { layers as courts } from "./old-post-walls.ts";

// First vertex of each replaced campus footprint. The remaining houses
// come from the western city tile or the bare LiDAR roof data.
// prettier-ignore
const footprints = new Set([
  -616.81, -647.05, -609.71, -607.7, -597.69,
  -739.97, -703.86, -718.29, -658.56, -782.52, -768.69, -748.51,
  -858.48, -858.18, -841.88, -841.3, -834.56, -827.73, -808.2, -804.98,
  -803.58, -802.41, -796.63, -795.33, -787.66, -778.57, -777.92, -777.24,
  -776.65, -772.07, -762.39, -761.51, -756.48, -744.95, -744.38, -742.84,
  -738.27, -736.73, -736.31, -736.14, -734.54, -728.06, -726.37, -723.12,
  -714.05, -702.43, -692.55, -685.68, -682.74, -674.2, -672.25, -668.75,
  -668.44, -668.31, -667.72, -664.81, -657.73, -651.93, -635.78, -618.67,
]);
export function privateHouse(outline: number[][]) {
  return footprints.has(outline[0][0]);
}

// The two Old Post approaches have slender brown visitor plates.
function visitorPlate(b: Build, x: number, z: number, a: number) {
  const at = frame(x, z, a);
  b.pole(x, 1.12, z, 0.035, 2.285, 0x777b75);
  post(b, x, z, 0.048, 2.24, 0);
  const [u, v] = at(0, 0.046);
  b.box(u, 1.822, v, 0.339, 0.956, 0.034, 0x49362e, a);
  const [X, Z] = at(0, 0.068);
  b.panel(
    X,
    1.822,
    Z,
    0.326,
    0.941,
    a,
    (g, w, h) => {
      g.fillStyle = "#442f26";
      g.fillRect(0, 0, w, h);
      g.lineWidth = 2;
      g.strokeStyle = "#ead8c1";
      for (const y of [0.011, 0.511])
        g.strokeRect(w * 0.036, y * h, w * 0.928, h * 0.476);
      g.fillStyle = "#fff7ed";
      g.textAlign = "center";
      g.textBaseline = "middle";
      function label(text: string, y: number, size: number) {
        g.font = "bold " + w * size + "px Arial";
        g.fillText(text, w * 0.5, h * y, w * 0.84);
      }
      label("VISITOR", 0.129, 0.214);
      label("PARKING", 0.217, 0.214);
      label("←", 0.367, 0.484);
      label("PRIVATE", 0.606, 0.207);
      label("NO", 0.706, 0.244);
      label("PUBLIC", 0.804, 0.197);
      label("PARKING", 0.888, 0.193);
    },
    154,
  );
}

export function westmountHouses(b: Build, data: Campus) {
  data.trees.push(...oldPostTrees, ...lionsTrees);
  for (const [layers, [x, z]] of [
    [courts, models.OldPost],
    [gates, models.LionsGate],
    [homes, models.LionsCourt],
  ] satisfies [[number, number, number, number, number[][]][], number[]][]) {
    planWalls(b.walls, layers, (u, v): [number, number] => [x + u, z + v]);
  }
  visitorPlate(b, -691.509, -24.482, -2.94);
  visitorPlate(b, -662.068, -42.617, -2.148);
}
