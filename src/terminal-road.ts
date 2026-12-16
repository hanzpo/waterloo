import type { ringPaving } from "./ring-paving.ts";
import { textures as t } from "./build.ts";
import { offsetLine } from "./ring-paving.ts";
import { atDeck, zebra } from "./tutte-junction.ts";

// These two offset platforms and the cross at the car parks are surveyed
// separately. The north concrete bus pad starts 20 m before the south one.
// The two farther platforms line up, but the pads taper at different points.
const xy = (edge: any[]) => edge.map(([x, z]) => [x, z]);
export function terminalRoad(p: ReturnType<typeof ringPaving>) {
  const { slab, curb, line, white } = p;
  const platform = (ring: number[][] | (number[] | undefined)[]) =>
    slab(ring, t.path, 0.041);
  const apron = (ring: (number[] | undefined)[]) => slab(ring, t.stone, 0.015);
  // Two tails leave the ION table. One turns around the abutment and
  // the other goes straight along the upper bank of the pond.
  const n = [
    atDeck(1, -4.147),
    [319.782, -183.299],
    [321.474, -183.676],
    [323.827, -184.844],
    [329.563, -188.227],
    [411.96, -190.03],
  ];
  const s = [
    atDeck(1, 4.053),
    [319.736, -175.385],
    [337.97, -176.379],
    [342.182, -176.623],
    [343.49, -176.54],
    [344.958, -176.177],
    [350.47, -173.63],
    [412.98, -175.16],
  ];
  const wk = [329.09, -195.05],
    wq = [411.79, -196.85],
    sk = [350.67, -166.45],
    sq = [413.18, -167.99];
  const a = [329.127, -184.433],
    b = [411.726, -186.462],
    c = [412.693, -178.923],
    d = [342.182, -176.623];
  // A continuous dark asphalt travel lane, with concrete stopping
  // strips beyond. Each material terminates on the adjacent edge.
  slab([...n.slice(0, 4), a, b, c, d, ...s.slice(0, 3).reverse()]);
  apron([n[3], n[4], n[5], b, a]);
  apron([...s.slice(3), c]);
  platform([
    ...n,
    wq,
    wk,
    [325.427, -194.79],
    [325.791, -192.743],
    [325.207, -191.283],
    [321.309, -185.871],
    [319.513, -185.512],
    [317.491, -185.484],
  ]);
  platform([
    ...s,
    sq,
    sk,
    [347.703, -167.427],
    [343.634, -169.929],
    [341.596, -170.971],
    [339.037, -171.306],
    [319.581, -170.41],
    atDeck(1, 7.498),
  ]);
  curb(n, 1);
  curb(s, -1);
  p.stripe(
    [
      [321.472, -180.049],
      [411.947, -182.64],
    ],
    0.09,
  );
  for (const x of [321.099, 321.652])
    line([x, -183.051], [x + 0.196, -179.921], 0.191);
  line([318.67, -175.106], [318.709, -173.555], 0.13, white, 0.052);
  line([321.722, -185.883], [322.619, -185.037], 0.13, white, 0.052);
  // At the centre a pale raised table spans all four crossings. Its
  // textured corner aprons have a lighter path across the middle.
  const nw = [
    n.at(-1),
    [420.406, -186.403],
    [421.505, -186.121, 0.058],
    [424.312, -186.062, 0.052],
    [425.854, -186.458],
    [427.581, -187.138],
    [428.97, -188.266],
    [429.826, -189.941],
    [430.088, -191.388],
    [430.078, -192.923, 0.047],
    [430.283, -195.991, 0.046],
  ];
  const sw = [
    s.at(-1),
    [420.607, -178.083],
    [421.532, -178.356, 0.058],
    [424.432, -178.45, 0.052],
    [425.778, -178.294],
    [427.487, -177.619],
    [428.695, -176.339],
    [429.591, -175.059],
    [429.965, -173.212],
    [430.083, -171.924, 0.049],
    [430.192, -168.633, 0.052],
  ];
  const en = [
    [438.01, -196.184, 0.05],
    [437.973, -193.097, 0.052],
    [438.166, -191.381],
    [438.775, -189.82],
    [439.815, -188.387],
    [441.094, -187.379],
    [442.753, -186.856],
    [443.784, -186.692],
    [444.139, -186.664, 0.05],
    [446.858, -186.743, 0.052],
    [447.917, -186.882],
    [456.39, -190.927],
  ];
  const es = [
    [438.084, -168.977, 0.047],
    [437.958, -172.094, 0.05],
    [438.405, -173.669],
    [439.089, -175.128],
    [440.096, -176.612],
    [441.674, -177.871],
    [443.056, -178.476],
    [444.342, -178.736, 0.047],
    [446.934, -178.788, 0.047],
    [448.302, -178.652],
    [456.711, -175.871],
  ];
  const n1 = [456.239, -198.011],
    s1 = [456.854, -168.864];
  const postN = [431.313, -212.287],
    postS = [437.079, -212.561],
    trackN = [437.125, -159.304],
    trackS = [442.257, -159.579];
  // Two outside corners return at different radii into the end
  // crosswalks, with a narrow run to each of the parking lanes.
  slab(
    [
      ...xy(nw),
      postN,
      postS,
      ...xy(en),
      [456.564, -187.49],
      [456.707, -179.632],
      ...xy(es).reverse(),
      trackS,
      trackN,
      ...xy(sw).reverse(),
      c,
      b,
    ],
    t.stone,
    0.015,
  );
  const quarter = (
    outside: number[][][],
    inside: number[][],
    far: number[][],
    bl: number[],
    br: number[],
  ) => {
    const [i, j] = outside;
    const [u, v] = inside;
    slab([...xy(i), u, bl], t.court, 0.034);
    slab([...xy(j), br, v], t.court, 0.034);
    platform([xy(i).at(-1), u, v, xy(j)[0]]);
    platform([bl, u, v, br, ...far]);
  };
  quarter(
    [nw.slice(0, 3) as any, nw.slice(3, 10) as any],
    [
      [421.531, -192.886],
      [423.664, -192.929],
    ],
    [nw.at(-1)!.slice(0, 2), wq],
    [411.916, -192.688],
    [430.078, -192.923],
  );
  quarter(
    [sw.slice(0, 3) as any, sw.slice(3, 10) as any],
    [
      [421.902, -171.712],
      [423.962, -171.758],
    ],
    [sw.at(-1)!.slice(0, 2), sq],
    [413.097, -171.504],
    [430.083, -171.924],
  );
  quarter(
    [en.slice(1, 9), en.slice(9)],
    [
      [444.171, -193.383],
      [446.233, -193.436],
    ],
    [n1, en[0].slice(0, 2)],
    [437.973, -193.097],
    [456.334, -193.715],
  );
  quarter(
    [es.slice(1, 8), es.slice(8)],
    [
      [444.478, -172.219],
      [446.531, -172.253],
    ],
    [s1, es[0].slice(0, 2)],
    [437.958, -172.094],
    [456.798, -172.553],
  );
  for (const [q, side] of [
    [nw, 1],
    [sw, -1],
    [en, 1],
    [es, -1],
  ])
    curb(q, side);
  platform([
    [423.663, -196.301],
    [423.812, -211.463],
    [426.603, -211.501],
    [429.118, -204.95],
    [430.104, -201.027],
    [430.283, -195.991],
  ]);
  platform([
    [444.611, -168.893],
    [446.825, -168.904],
    [447.677, -157.128],
    [445.427, -157.09],
  ]);
  zebra(
    p,
    [421.384, -186.112],
    [421.572, -178.304],
    [424.035, -186.044],
    [424.227, -178.353],
    9,
    0.408,
  );
  zebra(
    p,
    [444.041, -186.64],
    [444.262, -178.74],
    [446.738, -186.732],
    [446.95, -178.806],
    9,
    0.403,
  );
  zebra(
    p,
    [430.283, -195.991],
    [438.01, -196.184],
    [430.078, -192.923],
    [437.973, -193.097],
    10,
    0.397,
  );
  zebra(
    p,
    [430.083, -171.924],
    [437.958, -172.094],
    [430.192, -168.633],
    [438.084, -168.977],
    10,
    0.4,
  );
  for (const [a, b] of [
    [
      [419.799, -181.837],
      [419.861, -178.151],
    ],
    [
      [448.081, -186.629],
      [448.192, -183.129],
    ],
    [
      [431.611, -197.462],
      [434.535, -197.523],
    ],
    [
      [435.463, -167.478],
      [438.213, -167.533],
    ],
  ])
    line(a, b, 0.39);
  // The two longer roofs serve the GO and east GRT stops. The north
  // walk stays level with the parked cars and faces across a grass bed
  // to the curved, flared throat on Phillip Street.
  const n2 = [
    en.at(-1),
    [541.143, -192.974],
    [543.244, -192.718],
    [552.706, -189.761],
    [583.681, -190.531],
    [586.396, -190.927],
    [588.711, -191.936],
    [590.144, -193.224, 0.047],
    [591.811, -195.533, 0.047],
    [592.74, -198.742],
  ];
  const s2 = [
    es.at(-1),
    [558.797, -178.23],
    [561.185, -178.425],
    [568.136, -180.442],
    [583.992, -180.838],
    [586.49, -180.272],
    [588.489, -179.494],
    [589.621, -178.361, 0.046],
    [591.867, -175.914, 0.049],
    [593.86, -171.196],
  ];
  const e0 = [456.564, -187.49],
    e1 = [456.707, -179.632];
  slab([e0, ...n2.slice(3), [593.24, -185.04], ...s2.slice(3).reverse(), e1]);
  apron([...n2.slice(0, 4), e0]);
  apron([...s2.slice(0, 4), e1]);
  platform([
    ...n2.slice(0, 3),
    [543.098, -196.226],
    [543.183, -200.026],
    n1,
    [456.334, -193.715],
  ]);
  // Follow the back of the dropped curb through the turns. A straight
  // chord across the southern kink put paving over the gutter by the bay.
  const northPad = offsetLine(n2, 0.15);
  const southPad = offsetLine(s2, -0.15);
  platform([s2[0], southPad[1], [561.081, -171.287], s1, [456.798, -172.553]]);
  platform([
    [543.098, -196.226],
    [543.183, -200.026],
    [588.073, -201.042],
    [588.522, -196.514],
    northPad[7],
    northPad[6],
    northPad[5],
    northPad[4],
    [579.476, -190.705],
    [579.348, -197.111],
  ]);
  platform([
    [588.073, -201.042],
    [591.602, -201.111],
    northPad[8],
    northPad[7],
    [588.522, -196.514],
  ]);
  slab(
    [
      [588.514, -208.54],
      [590.917, -208.54],
      [591.602, -201.111],
      [588.073, -201.042],
    ],
    t.road,
    0.021,
  );
  platform([
    southPad[1],
    southPad[2],
    [564.088, -179.107],
    [564.293, -175.987],
    [585.767, -176.501],
    southPad[6],
    southPad[7],
    southPad[8],
    [593.233, -170.063],
    [590.03, -169.524],
    [586.838, -172.779],
    [561.081, -171.287],
  ]);
  slab(
    [
      [590.03, -169.524],
      [593.233, -170.063],
      [594.25, -139.48],
      [590.93, -139.48],
    ],
    t.road,
    0.021,
  );
  p.decal(592.232, -163.239, Math.PI + 0.045, 1.312, 3.386, 3);
  curb(n2, 1);
  curb(s2, -1);
  p.stripe(
    [
      [456.613, -183.543],
      [553.41, -185.891],
    ],
    0.09,
  );
  for (const u of [588.992, 591.805]) {
    for (const z of [
      -194.521, -193.55, -192.564, -191.509, -190.468, -189.461, -188.411,
      -187.429, -186.36, -185.39, -184.361, -183.326, -182.24, -181.183,
      -180.146, -179.102, -178.057, -177.029,
    ])
      line(
        [u + 0.031 * (z + 194), z],
        [u + 0.031 * (z + 194), z + 0.375],
        0.23,
      );
  }
}
