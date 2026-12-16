import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { ringPaving } from "./ring-paving.ts";
import { facilitiesSigns } from "./facilities-finish.ts";
import { serviceOutlines } from "./campus-services-plan.ts";

export function campusServices(b: Build) {
  const wall = b.walls.between(-1.1, 7.7);
  const line = (
    points:
      | [
          number[],
          number[],
          number[]?,
          number[]?,
          number[]?,
          number[]?,
          number[]?,
          number[]?,
        ]
      | number[][],
    radius = 0.075,
  ) => {
    for (let i = 1; i < points.length; i++)
      wall.add(points[i - 1]!, points[i]!, radius, true);
  };
  for (const outline of Object.values(serviceOutlines)) line(outline);
  // Boiler stack, switchgear screen, exterior stair and shelter columns.
  line(
    [
      [172.001, -250.016],
      [172.001, -250.016],
    ],
    3.414,
  );
  line(
    [
      [135.9, -277.97],
      [135.9, -288.702],
      [147.186, -288.702],
      [147.186, -277.97],
    ],
    0.108,
  );
  line(
    [
      [148.94, -246.44],
      [153.48, -246.44],
    ],
    0.584,
  );
  for (const z of [-286.444, -279.869, -273.341, -266.813, -260.294])
    line(
      [
        [194.735, z],
        [194.735, z],
      ],
      0.111,
    );
  // Keep the shipping court and the west loading doors accessible.
  line([
    [226.72, -238.88],
    [223.961, -238.88],
    [223.961, -236.991],
    [224.66, -236.991],
    [224.66, -235.66],
    [226.12, -235.66],
    [226.12, -236.991],
    [226.72, -236.991],
  ]);
  for (const x of [180.21, 196.98, 212.286, 225.018])
    line(
      [
        [x, -216.49],
        [x, -216.49],
      ],
      0.111,
    );
  // The Commissary garage is open. A low divider turns back from
  // its canopy and the raised receiving dock stops short of the gate.
  line(
    [
      [207.06, -259.49],
      [207.06, -266.64],
      [212.17, -266.64],
      [212.17, -261.63],
    ],
    0.067,
  );
  for (const pair of [
    [207.06, -267.95],
    [207.06, -259.49],
    [212.08, -259.49],
  ])
    line([pair, pair], 0.125);
  line([
    [235.35, -259.16],
    [235.35, -251.97],
    [240.37, -251.97],
    [240.37, -259.16],
  ]);
  serviceYard(b);
  facilitiesSigns(b);
}

// Replace the surveyed routing circle with the single paved yard in
// the aerial view. Its east joint follows north-laurel's asphalt edge.
function serviceYard(b: Build) {
  const p = ringPaving(b);
  const road = (points: number[][]) => b.floor(points, 0.014, t.road);
  const walk = (points: number[][]) => b.floor(points, 0.032, t.path);
  // prettier-ignore
  {
    road([
      [198.151198,-293.645419],[203.151187,-293.634579],[206.8,-293.621],
      [206.8,-274.62],[217.02,-274.62],[217.02,-259.16],[218.482,-259.16],
      [218.482,-258.549],[218.303205,-251.014608],[219.326509,-249.728278],
      [220.216751,-248.346517],[220.965097,-246.883038],[221.673693,-245.308381],
      [226.72,-245.414],[226.72,-213.96],[179.414,-213.96],
      [179.414,-245.34],[179.414,-247.514],[181.074,-250.136],
      [183.863,-253.561],[186.13,-255.619],[186.13,-259.57],
      [186.139,-259.683],[195.389,-259.683],[195.389,-259.952],
      [186.139,-259.952],[186.139,-286.71],[195.453,-286.71],
      [195.453,-290.73],[197.833,-291.028],
    ]);
    // Apron in front of the chiller shutters, curling past the stack.
    walk([[167.2,-259.57],[186.13,-259.57],[186.13,-255.619],[183.863,-253.561],
      [181.074,-250.136],[179.414,-247.514],[175.177,-247.514],[173.205,-249.736],
      [171.13,-251.283],[167.2,-251.726]]);
    // The north fleet bay and the gap behind the parking island.
    road([[211.86,-292.1],[212.035,-293.536],[213.015,-295.182],
      [214.697,-296.11],[216.691,-296.339],[219.681,-296.042],
      [219.653,-292.1],[219.141,-292.1],[219.141,-282.9],[211.86,-282.9]]);
    road([[219.4,-292.1],[219.653,-292.1],[219.59,-283.24],
      [232.531,-283.211],[232.563,-290.452],[233.75,-290.452],[233.75,-282.9],[219.4,-282.9]]);
    road([[218.482,-259.16],[235.35,-259.16],[235.353,-258.425],[218.482,-258.549]]);
    road([[235.318,-251.204],[235.35,-251.97],[261.769,-251.97],[261.769,-251.371]]);
    road([[221.673693,-245.308381],[260.361,-246.131],[261.768,-245.065],[226.72,-245.065],[226.72,-245.414]]);
    // Walk beside the western trades wall, the two Key Control doors
    // and the three covered entrances that face the garden.
    walk([[148.289,-245.337],[150.99,-245.337],[150.99,-188.87],
      [151.79,-188.87],[151.79,-186.428],[150.72,-186.44],[148.288,-186.49]]);
    const kerb = (x: number) => -186.44 + (x-150.72) * .892 / 79.77;
    for (const x of [178.1,201.1])
      walk([[x-1.367,-188.87],[x+1.375,-188.87],
        [x+1.375,kerb(x+1.375)],[x-1.367,kerb(x-1.367)]]);
    walk([[226.72,-198.096],[235.42,-198.096],[235.42,-197.191],
      [234.125,-195.084],[226.72,-195.084]]);
    p.slab([[246.996,-199.174],[249.485,-199.174],
      [249.485,-197.163],[246.996,-197.168]],t.path,.054);
    p.slab([[266.333,-218.578],[266.93,-218.578],[266.95,-216.921],
      [266.918,-216.013],[266.333,-216.013]],t.path,.055);
  }
  // Single white turning circle on the delivery apron.
  const circle = Array.from({ length: 41 }, (_, i) => {
    const a = (i * Math.PI) / 20;
    return [201.1 + 14.07 * Math.cos(a), -236.26 + 14.07 * Math.sin(a)];
  });
  p.stripe(circle, 0.09, p.white, 0.028);
}
