import type { Point } from "./types.ts";
import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import type { ringPaving } from "./ring-paving.ts";
import { PI, textures as t } from "./build.ts";
import { eastGrade, tutteCrossing } from "./east-grade.ts";
import { crossingFrame } from "./track-crossings.ts";
import { interpolate } from "./ring-paving.ts";

// The west half of the terminal narrows from the service loop to the
// shared red crossing. Work from the four edges of the actual deck.
const { at } = crossingFrame(tutteCrossing);
const half = tutteCrossing[4] / 2;
export function atDeck(side: number, v: number) {
  return at(side * half, v);
}
export function zebra(
  p: ReturnType<typeof ringPaving>,
  a: number[],
  c: number[],
  d: number[],
  e: number[],
  count: number,
  w: number,
) {
  p.line(a, c, 0.092);
  p.line(d, e, 0.092);
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    p.line(interpolate(a, c, u), interpolate(d, e, u), w, p.white, 0.032);
  }
}
const xy = (points: any[]) => points.map(([x, z]) => [x, z]);

export function tutteJunction(
  b: Build,
  p: ReturnType<typeof ringPaving>,
  sw: [number, number],
  se: [number, number],
  startWalk: [number, number],
) {
  const { slab, curb, band, line, stripe, yellow } = p;
  const platform = (
    q:
      | number[][]
      | [number, number][]
      | Point[]
      | (number[] | undefined)[]
      | [
          number[] | Point,
          number[] | Point,
          number[] | Point,
          number[] | Point,
          (number[] | Point | undefined)?,
          (Point | undefined)?,
          (number[] | Point | undefined)?,
          (number[] | Point | undefined)?,
          (Point | undefined)?,
          (Point | undefined)?,
          (Point | undefined)?,
          (Point | undefined)?,
          (Point | undefined)?,
        ],
  ) => slab(q, t.path, 0.037);
  const brick = (q: number[][]) => slab(q, t.court, 0.036);
  // Northern lane. The bus turning area is wider than the road beside
  // General Services, and the painted shoulder stops before the turn.
  const w = [
    [273.331, -248.788],
    [272.871, -231.192],
    [271.723, -213.821],
    [271.738, -201.37],
    [271.909, -191.81],
  ];
  const e = [
    [280.329, -248.856],
    [281.321, -231.192],
    [282.05, -213.821],
    [282.411, -201.37],
    [282.768, -191.81],
  ];
  const walk = [
    [266.953, -216.921],
    [265.233, -201.37],
    [265.281, -191.81],
  ];
  band(w, e);
  curb(w, -1);
  curb(e, 1, 0.723);
  stripe([
    [276.83, -248.82],
    [277.379, -230.184],
    [277.59, -213.11],
    [277.58, -192.731],
  ]);
  stripe(
    [
      [275.514, -213.061],
      [275.501, -195.926],
    ],
    0.092,
  );
  for (const z of [
    -211.91, -210.63, -209.35, -208.06, -206.753, -205.447, -204.117, -202.831,
    -201.542, -200.245, -198.914, -197.647, -196.359, -195.09,
  ])
    line([275.55, z - 0.912], [277.548, z], 0.094, yellow, 0.028);
  brick([...walk, [268.122, -191.81], [268.043, -201.37], [269.357, -216.921]]);
  // Corner fillets in driving order. The north-east curve leaves a
  // generous throat for the westbound bus turn from the station.
  const nw = [
    [239.575, -182.919],
    [263.568, -182.902],
    [266.523, -183.096],
    [267.919, -183.487, 0.071],
    [269.542, -184.679, 0.048],
    [270.521, -185.873, 0.048],
    [271.369, -187.468, 0.049],
    [271.769, -189.512, 0.052],
    w.at(-1),
  ];
  const ne = [
    e.at(-1),
    [283.147, -190.246, 0.06],
    [283.714, -188.112, 0.049],
    [284.737, -186.527, 0.049],
    [286.198, -185.194, 0.05],
    [287.947, -184.084, 0.05],
    [290.081, -183.428],
    [292.67, -183.141],
    atDeck(-1, -4.147),
  ];
  const southeast = [
    atDeck(-1, 4.053),
    [290.668, -175.073],
    [288.438, -174.872],
    [286.772, -174.469, 0.052],
    [285.611, -173.426, 0.048],
    [284.968, -172.491, 0.048],
    [284.445, -170.839, 0.052],
    [284.235, -169.142],
    se,
  ];
  const southwest = [
    [239.575, -176.642],
    [263.262, -176.581],
    [266.758, -176.244],
    [269.568, -175.411, 0.048],
    [271.097, -174.471, 0.046],
    [272.568, -172.779, 0.052],
    [273.026, -171.091, 0.053],
    [273.051, -169.461],
    sw,
  ];
  for (const [edge, side] of [
    [nw, 1],
    [ne, 1],
    [southeast, 1],
    [southwest, -1],
  ])
    curb(edge, side);
  slab([...xy(nw), ...xy(ne), ...xy(southeast), ...xy(southwest).reverse()]);
  slab([[230.614, -182.919], nw[0], southwest[0], [230.614, -176.642]]);
  // The back edge of the west path turns toward General Services.
  brick([
    [230.49, -185.418],
    [250.179, -185.206],
    [252.557, -185.182],
    [263.254, -185.071],
    [264.527, -185.731],
    [265.14, -187.436],
    walk[2],
    [268.122, -191.81],
    w.at(-1)!,
    ...xy(nw).slice(0, -1).reverse(),
    [230.614, -182.919],
  ]);
  // The tree lawn is divided by the short walk to the loading doors.
  // The service arm on its west side changes direction at the annex.
  brick([
    [250.179, -185.206],
    [250.446, -193.86],
    [249.864, -194.233],
    [236.795, -194.256],
    [229.831, -185.102],
    [228.123, -185.332],
    [235.42, -197.191],
    [265.245, -197.132],
    [265.268, -194.109],
    [253.372, -194.164],
    [252.748, -193.811],
    [252.557, -185.182],
  ]);
  // Taper to the existing landing by the DC loading doors. Follow the
  // actual diagonal out of the lawn instead of crossing the racks.
  brick([
    [239.241, -176.642],
    ...xy(southwest),
    startWalk,
    [267.963, -170.516],
    [264.686, -172.653],
    [260.478, -172.513],
    [257.067, -170.241],
    [246.62, -163.866],
    [238.65, -156.504],
    [238.65, -159.03],
    [237.071, -160.083],
    [245.271, -166.043],
    [256.871, -173.569],
    [238, -174.56],
  ]);
  // Both sides of the cycle crossing open into concrete splays. The
  // narrow triangle at the inside of the south fork is a planting bed.
  platform([
    ...xy(ne),
    atDeck(-1, -7.498),
    [295.163, -186.731],
    [294.958, -192.505],
    [293.251, -192.014],
    [291.725, -193.062],
    [289.676, -192.164],
    [288.614, -191.785],
    [286.575, -191.057],
    [283.435, -190.293],
  ]);
  platform([
    ...xy(southeast).slice(0, 7),
    [284.981, -170.308],
    [290.871, -170.317],
    [296.911, -170.482],
    atDeck(-1, 7.498),
  ]);
  // Four zebra crossings have different widths, angles and bar counts.
  zebra(
    p,
    [272.17, -188.936],
    [283.158, -188.953],
    [271.739, -186.138],
    [283.491, -186.018],
    13,
    0.481,
  );
  zebra(
    p,
    [267.256, -183.221],
    [267.317, -175.652],
    [270.077, -183.459],
    [270.074, -175.496],
    10,
    0.447,
  );
  zebra(
    p,
    [283.408, -184.978],
    [283.512, -174.097],
    [286.396, -184.841],
    [286.386, -174.266],
    11,
    0.528,
  );
  zebra(
    p,
    [272.753, -173.194],
    [284.547, -173.876],
    [273.453, -171.045],
    [284.127, -171.712],
    12,
    0.48,
  );
  // White stop bars, including the two close-spaced ones at the railway.
  line([272.143, -190.433], [276.344, -190.447], 0.413);
  line([279.778, -168.266], [283.869, -168.519], 0.498);
  line([265.263, -179.207], [265.281, -175.962], 0.427);
  line([287.612, -183.113], [287.715, -179.937], 0.403);
  for (const [x, z] of [
    [296.826, -179.178],
    [297.521, -179.193],
  ])
    line([x, z], [x + 0.108, z + 3.826], 0.153);
  // Dark truncated-dome plates on the north and west corners. The two
  // southeast plates appear yellow in the newer aerial.
  const dark = t.painted.clone();
  dark.color.set(0x815e4d);
  dark.roughness = 0.927;
  for (const [x, z, a, l, m] of [
    [271.151, -187.862, 1.233, 1.819, dark],
    [268.815, -183.989, 0.432, 1.864, dark],
    [268.414, -175.001, -0.169, 1.813, dark],
    [272.411, -171.694, -1.332, 1.749, dark],
    [284.232, -188.928, -1.055, 1.925, dark],
    [286.391, -185.82, -0.529, 1.926, dark],
    [285.781, -172.297, 0.965, 1.719, yellow],
  ] as [number, number, number, number, MeshStandardMaterial][]) {
    const dx = l * 0.5 * Math.cos(a),
      dz = -l * 0.5 * Math.sin(a);
    line([x - dx, z - dz], [x + dx, z + dz], 0.494, m, 0.047);
  }
  stopPosts(b);
  // Truncated-dome plates at each of the smaller terminal crossings.
  for (const [x, z, a] of [
    [422.81, -186.55, 0.029],
    [423.08, -177.937, 0.027],
    [429.612, -194.312, -1.506],
    [438.457, -194.608, -1.544],
    [445.477, -187.254, 0.027],
    [445.691, -178.283, 0.025],
    [429.686, -170.184, -1.528],
    [438.538, -170.441, -1.502],
  ]) {
    const dx = 0.864 * Math.cos(a),
      dz = -0.864 * Math.sin(a);
    line([x - dx, z - dz], [x + dx, z + dz], 0.483, dark, 0.056);
  }
}
function stopPosts(b: Build) {
  // The northern and western approaches use independent poles. Keep the
  // street blades on the far side of the tactile pads.
  for (const [x, z, a, name] of [
    [265.364, -175.964, -PI / 2, "Ring Rd"],
    [271.236, -191.321, PI],
    [284.856, -168.78, -0.056, "William Tutte Way"],
    [288.441, -184.697, PI / 2],
    [419.827, -177.196, -PI / 2],
    [448.617, -188.131, PI / 2],
    [429.346, -198.15, PI],
    [439.447, -167.209, -0.014],
  ] as [number, number, number, string?][]) {
    const y = eastGrade(x, z) ?? 0;
    b.box(x, y + 1.368, z, 0.056, 2.699, 0.053, 0x8e9896, a);
    // Opaque galvanized reverse. The double-sided printed sheet must
    // not show mirrored STOP lettering to someone leaving the junction.
    const outline = Array.from({ length: 8 }, (_, j) => {
      const r = ((j + 0.5) * PI) / 4,
        l = 0.356 * Math.cos(r);
      return [
        x + Math.cos(a) * l + Math.sin(a) * 0.032,
        y + 2.202 + 0.356 * Math.sin(r),
        z - Math.sin(a) * l + Math.cos(a) * 0.032,
      ];
    });
    b.face(
      outline,
      t.zinc,
      outline.map(([x, y]) => [x, y]),
      [0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 5, 4, 0, 6, 5, 0, 7, 6],
    );
    b.panel(
      x + Math.sin(a) * 0.042,
      y + 2.202,
      z + Math.cos(a) * 0.042,
      0.679,
      0.679,
      a,
      (g, w, h) => {
        g.beginPath();
        for (let j = 0; j < 8; j++) {
          const r = ((j + 0.5) * PI) / 4;
          g.lineTo(
            w * (0.5 + 0.524 * Math.cos(r)),
            h * (0.5 + 0.524 * Math.sin(r)),
          );
        }
        g.closePath();
        g.fillStyle = "#b72726";
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = "#fff6ea";
        g.stroke();
        g.fillStyle = "#ffffff";
        g.textAlign = "center";
        g.font = "bold 36px Arial";
        g.fillText("STOP", w / 2, h * 0.597, w * 0.835);
      },
      128,
    );
    if (name) {
      const width = x < 280 ? 0.869 : 1.497;
      b.box(x, y + 2.711, z, width, 0.236, 0.035, 0x363a39, a);
      b.sign(
        x + Math.sin(a) * 0.026,
        y + 2.711,
        z + Math.cos(a) * 0.026,
        width - 0.027,
        0.219,
        a,
        name,
        "#242929",
      );
    }
    b.walls.below(y + 2.8).add([x, z], [x, z], 0.045, false);
  }
}
