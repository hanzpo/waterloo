import type { Material } from "three";
import type { Build } from "./build.ts";
import { columbiaCourts } from "./columbia-courts.ts";
import { textures as t } from "./build.ts";
import { ringPaving, interpolate, offsetLine } from "./ring-paving.ts";
import { drape } from "./paving.ts";
import { laneArrow } from "./north-gateway.ts";
import { eastGrade } from "./east-grade.ts";
import { columbiaEnd } from "./columbia-ties.ts";
import { phillipStreet } from "./phillip-street.ts";
import { columbiaFurniture } from "./columbia-fixtures.ts";

// Disable the superseded linework by way and segment. The park walk to EC1,
// the north service drive and the Society garage continue beyond this strip.
export function columbiaWalks(
  type: string,
  line: string | (number[] | undefined)[] | (string | number[] | undefined)[],
  i: number,
) {
  const [x, z] = line[0] as any;
  if (type === "secondary") return x === 591.25 && i <= 6;
  if (type === "tertiary") return x === 591.25;
  if (type === "residential") return x === 798.29 && i <= 3;
  if (type === "cycleway") return x === 581.08 || x === 579.48 || x === 607.65;
  if (type === "platform") return x === 555.88 || x === 581.79;
  if (type === "path") return x === 579.48 && i <= 4;
  if (type === "service") {
    if (x === 492 && z === -449.13) return true;
    if (x === 519.01 && z === -476.04) return true;
    if (x === 715.94) return true;
    if (x === 682.17) return i === 1;
    if (x === 610.08 && z === -413.77) return i === 1 || i === 8;
    if (x === 656.21 && z === -427.12) return i === 1;
    return z < -397.53 && (x === 592.38 || (x >= 615 && x <= 644));
  }
  if (type !== "footway") return false;
  if (x === 407.51) return i >= 4;
  if (x === 413.46) return i >= 3;
  if (x === 623.4) return i >= 30;
  if (z === columbiaEnd && (x === 790.035 || x === 806.115)) return true;
  if (x === 568.31) return z === -424.08 && line.at(-1)![0] === 584.01;
  return x === 601.18 || x === 564.15 || x === 555.82;
}

// The concrete fillets are separate from the crossing beds. Third
// coordinate controls the top of the rolled edge above each gutter.
// prettier-ignore
const nw = [
  [571.8,-457.75,.045],[573.44,-457.86,.042],[575.12,-458.23,.041],[576.97,-458.94,.04],
  [578.63,-459.97,.04],[580.22,-461.24,.04],[581.56,-462.82,.04],[582.48,-464.59,.041],
  [583.18,-466.55,.042],[583.52,-468.58,.047],[583.63,-470.43],[583.29,-482.8],[583.14,-489.95,.05],
];
// prettier-ignore
const ne = [
  [600.27,-489.95,.05],[600.51,-481.27],[600.77,-471.29],[600.86,-469.27,.048],
  [601.16,-467.36,.042],[601.91,-465.28,.04],[602.98,-463.42,.041],[604.32,-461.82,.04],
  [606.09,-460.31,.04],[607.99,-459.17,.041],[610.02,-458.34,.042],[612.09,-457.77,.044],[613.23,-457.67],
];
// prettier-ignore
const sw = [
  [573.26,-437.86,.045],[575.13,-437.67,.042],[577.28,-437.12,.041],[579.34,-436.03,.04],
  [581.04,-434.67,.04],[582.64,-432.93,.04],[583.91,-430.94,.041],[584.68,-428.81,.042],
  [584.96,-426.39,.046],[585.24,-420.6],[585.54,-409.3],[585.74,columbiaEnd],
];
// prettier-ignore
const se = [
  [599.21,columbiaEnd],[598.81,-411.88,.05],[598.55,-418.38,.05],[598.33,-424.65],
  [598.32,-426.91,.046],[598.62,-429.12,.044],[599.21,-431.17,.041],
  [600.24,-433.15,.041],[601.88,-434.92,.042],[603.84,-436.42,.043],[606.02,-437.48,.042],
  [608.55,-438.04,.047],[610.95,-438.15,.05],
];
// prettier-ignore
const lw = [
  [786.31,-438.16,.055],[788.15,-438.08,.04],[789.68,-437.58,.04],[791.01,-436.69,.041],
  [792.03,-435.44,.045],[792.72,-433.98,.096],[792.94,-432.47],[793.16,-414.93],
  [793.18,-413.86,.044],[793.27,-407.72,.046],[793.28,-406.75],[793.359709,columbiaEnd],
];
// prettier-ignore
const le = [
  [802.769709,columbiaEnd],[802.68,-415.4],[802.37,-432.16],[802.6,-433.72,.094],
  [803.15,-435.08,.044],[804.03,-436.33,.042],[805.37,-437.4,.04],[806.88,-437.89,.041],[808.67,-438.08,.05],
];

// Each ramp returns to a particular sidewalk edge rather than following
// the radius of the vehicle lane at a constant offset.
function roads(b: Build, p: ReturnType<typeof ringPaving>) {
  const { slab, band, curb } = p;
  const asphalt = (points: (number[] | undefined)[] | number[][]) =>
    slab(points, t.road, 0.013);
  const pavement = (points: number[][]) => slab(points, t.path, 0.0215);
  const walk = (points: (number[] | undefined)[], width: number) =>
    band(points, offsetLine(points, width), t.path, 0.0215);

  // The west approach narrows to the existing rail crossing approach.
  // prettier-ignore
  const north=[[454.28,-455.23],[486.37,-458.63],[504.89,-458.47],[544.31,-458.01],nw[0]];
  // prettier-ignore
  const south=[[454.28,-444.17],[486.37,-438.32],[504.89,-438.24],[544.31,-437.99],sw[0]];
  band(north, south, t.road, 0.013);
  asphalt([nw[0], ne.at(-1), se.at(-1), sw[0]]);
  asphalt([...nw, ...ne]);
  asphalt([...sw, ...se]);

  // prettier-ignore
  const upper=[ne.at(-1),[631.82,-457.29],[651.65,-456.69],[674.27,-456.04],
    [708,-455.12],[730.24,-454.58],[758.42,-453.93],[779.23,-453.44],[792.3,-453.11],
    [802.73,-453.01],[828.79,-452.92],[844.08,-452.84],[860.7,-452.66]];
  // prettier-ignore
  const lower=[se.at(-1),[631.82,-438.22],[651.65,-438.39],[674.27,-438.48],
    [709.136,-439.034],[730.24,-438.66],[758.42,-438.42],[779.23,-438.24],
    lw[0],le.at(-1),[828.79,-437.85],[844.08,-437.73],[860.7,-437.55]];
  // The forecourt changes direction at the dropped entrance.
  const frontage = lower.slice();
  frontage.splice(4, 0, [677.6426, -438.3437], [684.456, -438.493]);
  const other = upper.slice();
  other.splice(4, 0, [677.6426, -455.948], [684.456, -455.762]);
  band(other, frontage, t.road, 0.013);
  slab([...lw, ...le], t.road, 0.014);

  // East Campus walk, both ways around the University pylon at SW.
  pavement([
    [455.39, -460.93],
    [486, -461.14],
    [521, -460.91],
    [552.38, -460.41],
    [571.71, -460.08],
    nw[0],
    ...north.slice(0, -1).reverse(),
    [455.39, -458.47],
  ]);
  pavement([
    [441.63, -438.88],
    [454.28, -439.22],
    [486.37, -438.32],
    ...south.slice(2),
    [573.34, -434.07],
    [545.81, -434.45],
    [515.81, -434.85],
    [486.37, -435.32],
    [441.63, -436.42],
  ]);
  pavement([
    ...nw,
    [581.07, -489.95],
    [581.29, -470.78],
    [580.98, -468.36],
    [580.04, -465.86],
    [578.48, -463.78],
    [576.36, -461.93],
    [574.18, -460.72],
    [571.71, -460.08],
  ]);
  pavement([
    ...ne,
    [613.17, -460.2],
    [611.53, -460.59],
    [609.36, -461.39],
    [607.67, -462.63],
    [605.66, -464.46],
    [604.49, -466.75],
    [603.93, -469.2],
    [603.45, -489.95],
  ]);
  pavement([
    ...sw,
    [581.02, columbiaEnd],
    [580.5, -423.25],
    [566.98, -423.1],
    [566.96, -425.21],
    [580.2, -425.42],
    [580.02, -427.63],
    [579.37, -429.78],
    [578.18, -431.49],
    [576.23, -432.86],
    [573.34, -434.07],
  ]);
  pavement([
    ...se,
    [610.89, -435.66],
    [609.32, -435.42],
    [608.08, -434.79],
    [606.36, -433.35],
    [604.15, -430.87],
    [602.03, -427.34],
    [601.81, -425.09],
    [602.91, -400],
    [603.03, columbiaEnd],
  ]);
  curb(
    [
      [454.28, -455.23, 0.043],
      [486.37, -458.63],
      [487.4, -458.62, 0.044],
      [496.43, -458.55, 0.044],
      [497.24, -458.53],
      [501.21, -458.5],
      [502.34, -458.49, 0.043],
      [506.88, -458.45, 0.044],
      [507.5, -458.43],
      [544.31, -458.01],
      ...nw,
    ],
    1,
  );
  curb([...south.slice(0, -1), ...sw], -1);
  curb(
    [
      ...ne,
      [614.17, -457.65],
      [615.26, -457.62, 0.043],
      [625.77, -457.42, 0.043],
      [626.79, -457.4],
      [647.76, -456.81],
      [648.55, -456.79, 0.045],
      [658.89, -456.48, 0.045],
      [659.84, -456.46],
      [674.27, -456.04],
      [708, -455.12],
      [717.88, -454.89],
      [718.93, -454.86, 0.045],
      [729.47, -454.6, 0.043],
      [730.48, -454.57],
      [757.8, -453.95],
      [758.46, -453.93, 0.044],
      [764.48, -453.78, 0.044],
      [765.12, -453.77],
      [779.23, -453.44],
      [790.51, -453.16],
      [791.57, -453.13, 0.044],
      [805.73, -452.99, 0.044],
      [806.52, -453],
      [828.79, -452.92],
      [844.08, -452.84],
      [860.7, -452.66, 0.04],
    ],
    1,
  );

  // The garage frontage comes right up to the back of the sidewalk.
  band(
    upper,
    offsetLine(upper, 1).map(([x, z], i) =>
      interpolate(upper[i]!, [x, z], i < 3 ? 2.53 : 2.27),
    ),
    t.path,
    0.0215,
  );
  const southEdge = [se.at(-1), ...lower.slice(1, 4), [677.6426, -438.3437]];
  walk(southEdge, -2.49);
  // Connect to the Society 145 forecourt, with a grass buffer beside the
  // coffee shop. The rolled curb follows the back of the bike lane.
  const cafe = [709.136, -439.034],
    alley = [711.81, -438.988];
  pavement([
    cafe,
    [709.17, -437.19],
    [710.17, -436.61],
    [711.57, -436.31],
    [712.75, -436.29],
    [718.7, -436.211],
    [718.743, -438.88],
    alley,
  ]);

  walk([[718.75, -438.88], ...lower.slice(5, 9)], -2.36);
  walk(lower.slice(9), -2.47);

  curb(
    [
      ...se,
      [620.41, -438.18, 0.043],
      [621.87, -438.19],
      [628.61, -438.21],
      [629.63, -438.21, 0.044],
      [644.76, -438.33, 0.044],
      [645.72, -438.34],
      [667.92, -438.45],
      [669.16, -438.46, 0.043],
      [677.6426, -438.3437, 0.044],
      [684.46, -438.49, 0.044],
      [685.57, -438.66],
      [705.68, -438.98],
      [709.136, -439.034, 0.046],
      [718.77, -438.88, 0.046],
      [719.74, -438.84],
      [730.24, -438.66],
      [744.65, -438.54],
      [745.66, -438.529, 0.044],
      [749.62, -438.495, 0.044],
      [750.74, -438.484],
      [758.42, -438.42],
      [763.81, -438.373],
      [764.815, -438.365, 0.044],
      [768.33, -438.334, 0.044],
      [769.41, -438.325],
      [779.23, -438.24],
      ...lw,
    ],
    -1,
  );
  curb(
    [
      ...le,
      lower[10],
      [838.09, -437.777],
      [839.19, -437.768, 0.044],
      [845.96, -437.71, 0.044],
      [846.96, -437.699],
      lower[12],
    ],
    -1,
  );
  // Lester's two sidewalks have planted boulevards. The east corner
  // incorporates the paved forecourt and bike stands for 325 Lester.
  pavement([
    ...lw.slice(0, 7),
    [790.13, -432.41],
    [789.77, -433.56],
    [788.87, -434.89],
    [787.66, -435.53],
    [786.31, -435.8],
  ]);
  // The Lester paving has a 49 mm tread. Feather the concrete from
  // the accessible corner to that height before the common section.
  function lesterWalk(points: number[][]) {
    const tie = {
      face(
        vertices: number[][],
        material: Material,
        uv: number[][],
        index: number[],
      ) {
        b.face(
          vertices.map(([x, y, z]) => [
            x,
            y + 0.0275 * Math.max(0, (z + 419) / (columbiaEnd + 419)),
            z,
          ]),
          material,
          uv,
          index,
        );
      },
    };
    drape(tie, points, 0.0215, t.path);
  }
  lesterWalk([
    [788.25, -435.0],
    [789.94, -432.71],
    [790.829709, columbiaEnd],
    [789.239709, columbiaEnd],
  ]);
  pavement([
    ...le.slice(2),
    [808.622, -435.61],
    [811.41, -435.47],
    [811.56, -431.01],
    [810.64, -429.96],
    [807.81, -429.81],
    [806.21, -428.49],
    [804.41, -428.5],
    [804.22, -432.14],
  ]);
  lesterWalk([
    [804.41, -428.5],
    [806.21, -428.49],
    [806.909709, columbiaEnd],
    [805.319709, columbiaEnd],
  ]);
  slab(
    [
      [787.04, -413.71],
      [793.18, -413.86],
      [793.27, -407.72],
      [787.15, -407.62],
    ],
    t.road,
    0.012,
  );
  // North plaza ramp. The single zebra is set behind the boulevard.
  slab(
    [
      [791.57, -455.38],
      [792.65, -457.29],
      [793.02, -457.89],
      [792.93, -464.1],
      [802.49, -464.17],
      [802.58, -457.92],
      [803.19, -456.23],
      [805.73, -455.28],
    ],
    t.road,
    0.011,
  );
  asphalt([
    [792.93, -464.1],
    [792.42, -484.51],
    [801.94, -484.62],
    [802.49, -464.17],
  ]);
  curb(
    [
      [791.8, -455.4, 0.04],
      [792.61, -457.62],
      [793, -460.52],
      [792.94, -463.17, 0.045],
    ],
    -1,
  );
  curb(
    [
      [802.5, -463.48, 0.044],
      [802.59, -458.95],
      [803.08, -456.91],
      [804.07, -455.3, 0.04],
    ],
    1,
  );
}

function access(p: ReturnType<typeof ringPaving>) {
  const asphalt = (pts: number[][]) => p.slab(pts, t.road, 0.007);
  const walk = (pts: number[][]) => p.slab(pts, t.path, 0.016);
  walk([
    [554.94, -461.56],
    [564.27, -461.49],
    [564.31, -460.21],
    [554.98, -460.38],
  ]);
  // North service lane, Shell entrances and court between 140/142.
  asphalt([
    [488.13, -460.96],
    [495.21, -461.04],
    [494.91, -464.55],
    [489.36, -464.52],
  ]);
  asphalt([
    [615.16, -460.12],
    [625.55, -459.97],
    [626.03, -464.97],
    [648.07, -464.63],
    [648, -459.38],
    [659, -459.03],
    [658.55, -478.47],
    [615.18, -479.21],
  ]);
  asphalt([
    [718.96, -457],
    [729.48, -456.86],
    [729.04, -478.44],
    [719.07, -478.52],
  ]);
  walk([
    [672.17, -458.39],
    [674, -458.36],
    [673.93, -466.69],
    [672.1, -466.7],
  ]);
  // The two Petro-Canada drives are separated by a planted island. The
  // concrete vehicle apron meets the existing lower driveway to the south.
  asphalt([
    [608.92, -435.33],
    [620.43, -435.67],
    [620.41, -431.89],
    [629.71, -432.06],
    [629.68, -435.73],
    [644.81, -435.87],
    [645.53, -398.41],
    [637.18, -397.53],
    [610.02, -397.53],
    [606.76, -403.37],
    [606.54, -409.02],
    [601.92, -409.04],
    [601.94, -417.97],
    [606.28, -418.09],
    [606.04, -429.9],
  ]);
  asphalt([
    [645.03, -435.88],
    [677.63, -436.07],
    [677.92, -398.35],
    [645.53, -398.41],
  ]);
}

export function columbiaWest(b: Build) {
  const p = ringPaving(b, eastGrade);
  roads(b, p);
  phillipStreet(b, p);
  access(p);
  columbiaCourts(b, p);
  markings(p);
  crossrides(b, p);
  columbiaFurniture(b);
}

function markings(p: ReturnType<typeof ringPaving>) {
  const { slab, line, stripe, white, yellow } = p;
  const green = white.clone();
  green.color.set(0x83a96a);
  const rust = white.clone();
  rust.color.set(0xa36744);
  function repeated(
    a: number[],
    b: number[],
    n: number,
    depth: number,
    duty = 0.5,
    material = white,
    height = 0.027,
  ) {
    for (let i = 0; i < n; i++)
      line(
        interpolate(a, b, (i + 0.5 - duty / 2) / n),
        interpolate(a, b, (i + 0.5 + duty / 2) / n),
        depth,
        material,
        height,
      );
  }
  function foot(a: number[], b: number[], n: number, side = 1) {
    // White ladder bars sit outside of a separate two-way cycle crossing.
    // The paired square-dot borders are aligned to each curb tangent.
    repeated(a, b, n, 2.42, 0.51);
    const parallel = (r: number) => offsetLine([a, b], r * side);
    for (const k of [-1.29, 1.29])
      (line as any)(...(parallel(k) as any), 0.082);
    const count = Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.81);
    for (const k of [1.73, 5.15])
      (repeated as any)(...(parallel(k) as any), count, 0.414, 0.49);
  }
  foot([574.36, -457.53], [575.16, -437.69], 16, 1);
  foot([608.23, -457.76], [607.68, -437.94], 16, -1);
  foot([584.07, -463.73], [600.87, -463.48], 14, -1);
  foot([584.85, -429.41], [598.72, -429.92], 11, 1);

  // Indented tactile strips trace the corners rather than a square pad.
  for (const [edge, side] of [
    [nw, 1],
    [ne, 1],
    [sw, -1],
    [se, -1],
    [lw, -1],
    [le, -1],
  ]) {
    const arc = (edge as any).filter(
      (q: number[]) => q[2] && q[2] < 0.05 && q[1] < -421,
    );
    const warning = offsetLine(arc, (side as number) * 0.646);
    stripe(warning, 0.491, rust, 0.032);
  }

  // The northbound and southbound advance boxes have different sizes.
  slab(
    [
      [584.37, -478.25],
      [585.93, -478.24],
      [586.15, -469.56],
      [593.17, -469.35],
      [593.04, -466.6],
      [584.71, -466.87],
    ],
    green,
    0.021,
  );
  slab(
    [
      [595.51, -489.85],
      [597.18, -489.85],
      [597.97, -480.16],
      [596.09, -480.15],
    ],
    green,
    0.021,
  );
  slab(
    [
      [594.28, -428.08],
      [598.02, -428.24],
      [598.19, -420.56],
      [596.53, -420.61],
      [596.42, -425.81],
      [594.26, -425.71],
    ],
    green,
    0.021,
  );
  // Divide the green perimeter at the four changes in width. Each
  // painted panel ends on its neighbour's line, with no common area.
  for (const pts of [
    [
      [583.04, -458.19],
      [587.8, -458.21],
      [587.81, -457.33],
      [596.61, -457.15],
      [596.65, -457.88],
      [598.06, -457.86],
      [598.03, -457.12],
      [601.26, -457.05],
      [601.24, -455.6],
      [597.96, -455.69],
      [596.54, -455.73],
      [587.82, -455.97],
      [587.82, -455.61],
      [586.39, -455.59],
      [584.65, -455.56],
      [583.06, -455.54],
    ],
    [
      [584.65, -455.56],
      [586.39, -455.59],
      [585.98, -439.82],
      [584.24, -439.82],
    ],
    [
      [596.54, -455.73],
      [597.96, -455.69],
      [597.24, -439.86],
      [595.71, -439.85],
    ],
    [
      [582.26, -439.81],
      [584.24, -439.82],
      [585.98, -439.82],
      [595.71, -439.85],
      [597.24, -439.86],
      [600.64, -439.87],
      [600.64, -438.39],
      [597.69, -438.38],
      [597.64, -436.18],
      [594.27, -436.22],
      [594.21, -438.37],
      [582.27, -438.34],
    ],
  ])
    slab(pts, green, 0.021);
  // No traffic control across Columbia at Lester. A simple stop bar
  // follows the oblique ramp, with a narrower zebra at the driveway.
  line([798.17, -434.15], [802.61, -433.77], 0.386);
  line([791.75, -435.87], [803.22, -435.67], 0.124);
  line([789.66, -437.82], [806.44, -437.64], 0.124);
  repeated([793.21, -462.43], [802.55, -462.54], 8, 1.86);
  line([793.36, -461.38], [802.42, -461.47], 0.1);

  // Turn-lane boundaries and bicycle buffers. The westbound left
  // starts before Society and pulls the double buffer outward.
  stripe(
    [
      [464, -448.28],
      [492, -448.94],
      [534, -448.58],
      [548.24, -448.43],
      [572.27, -448.35],
    ],
    0.113,
  );
  stripe(
    [
      [611.03, -445.6],
      [652.52, -445.42],
      [684.34, -445.69],
      [718.35, -445.82],
      [753, -445.78],
      [791.76, -445.38],
    ],
    0.112,
  );
  stripe(
    [
      [802.72, -445.14],
      [843.31, -444.76],
      [858.33, -444.6],
    ],
    0.116,
  );
  stripe(
    [
      [590.93, -489.91],
      [591.18, -478.77],
      [592.99, -471.89],
      [593.14, -466.46],
    ],
    0.106,
  );
  stripe(
    [
      [590.18, -426.43],
      [590.62, -409.24],
      [591.03, columbiaEnd],
    ],
    0.107,
  );
  line([572.13, -448.22], [572.57, -438.08], 0.57, white, 0.032);
  line([611.23, -457.32], [610.96, -445.46], 0.572, white, 0.032);
  line([584.41, -478.22], [592.01, -477.93], 0.475, white, 0.032);
  line([590.19, -425.94], [596.51, -426.23], 0.457, white, 0.032);
  line([592.66, -424.68], [593.1, columbiaEnd], 0.125);
  line([588.34, -489.85], [588.71, -469.89], 0.118);
  line([588.66, -469.83], [592.99, -469.76], 0.115);
  stripe(
    [
      [585.99, -489.91],
      [586.19, -469.73],
    ],
    0.113,
    white,
    0.027,
  );
  stripe(
    [
      [597.58, -489.89],
      [598.35, -465.82],
    ],
    0.123,
    white,
    0.027,
  );
  stripe(
    [
      [599.72, -489.86],
      [600.35, -466.31],
    ],
    0.111,
    white,
    0.027,
  );
  repeated([598.37, -489.88], [599.05, -466.13], 27, 0.315, 0.52);
  stripe(
    [
      [596.45, -425.79],
      [596.88, -410.41],
      [597.19, columbiaEnd],
    ],
    0.112,
    white,
    0.026,
  );
  line([551.6, -445.79], [572.16, -445.68], 0.118);
  line([610.98, -448.99], [656.02, -448.41], 0.128);
  repeated([656.13, -448.41], [684.48, -445.6], 4, 0.128, 0.53);
  repeated([467.64, -452.11], [570.96, -451.62], 12, 0.121, 0.405);
  repeated([474.13, -442.91], [568.69, -442.52], 11, 0.118, 0.373);
  repeated([611.01, -452.53], [694.31, -450.43], 10, 0.124, 0.39);
  repeated([695.8, -450.39], [790.16, -449.11], 11, 0.126, 0.417);
  repeated([805.59, -449.05], [855.8, -448.65], 6, 0.117, 0.395);
  repeated([611.25, -442.61], [789.37, -441.83], 20, 0.113, 0.37);
  repeated([804.62, -441.76], [856.68, -441.21], 6, 0.118, 0.381);
  {
    const l = 1.91,
      r = 2.16;
    for (const s of [0, 0.33]) {
      stripe(
        [
          [490.72, -458.58 + l + s],
          [542, -458.09 + l + s],
          [572.26, -457.76 + l + s],
        ],
        0.104,
        white,
        0.026,
      );
      stripe(
        [
          [485.56, -438.38 - r + s],
          [535.61, -438.06 - r + s],
          [571.91, -437.91 - r + s],
        ],
        0.101,
        white,
        0.026,
      );
      stripe(
        [
          [611.44, -457.73 + l + s],
          [654.81, -456.61 + l + s],
          [705.38, -455.21 + l + s],
          [791.03, -453.14 + l + s],
        ],
        0.102,
        white,
        0.026,
      );
      stripe(
        [
          [610.88, -438.14 - r + s],
          [675.02, -438.5 - r + s],
          [705.93, -438.99 - r + s],
          [788.7, -438.12 - r + s],
        ],
        0.107,
        white,
        0.026,
      );
      stripe(
        [
          [805.46, -452.95 + l + s],
          [857.76, -452.67 + l + s],
        ],
        0.104,
        white,
        0.026,
      );
      stripe(
        [
          [805.86, -438.15 - r + s],
          [857.8, -437.62 - r + s],
        ],
        0.102,
        white,
        0.026,
      );
    }
  }
  repeated([791.01, -451.12], [805.53, -451.01], 7, 0.11, 0.5);
  repeated([788.71, -440.07], [805.87, -440.12], 8, 0.11, 0.5);
  for (const [x, z, a] of [
    [561.63, -447.12, 1.56],
    [625.5, -447.33, -1.586],
    [650.04, -446.94, -1.582],
    [591.45, -416.01, -3.104],
    [591.93, -398.99, -3.114],
    [590.82, -473.08, 0.035],
  ])
    laneArrow(p, x, z, a, -1);
}

// Crop only the bicycle portion of the shared trail stencil. Its two
// wheel centres sit on the same grade as the marked approach arrow.
function crossrides(b: Build, p: ReturnType<typeof ringPaving>) {
  function bike(x: number, z: number, u: number, v: number, arrow = true) {
    const point = (a: number, c: number): [number, number] => [
      x + a * u - c * v,
      z + a * v + c * u,
    ];
    const ink = {
      face(verts: number[][], m: Material, coords: number[][], tri: number[]) {
        b.face(
          verts,
          m,
          coords.map(([a, c]): [number, number] => [
            0.7495 + ((a - x) * u + (c - z) * v) * (0.399 / 1.806),
            0.133 + ((a - x) * v - (c - z) * u) * (0.222 / 0.93),
          ]),
          tri,
        );
      },
    };
    drape(
      ink,
      [
        point(-0.903, -0.465),
        point(0.903, -0.465),
        point(0.903, 0.465),
        point(-0.903, 0.465),
      ],
      0.035,
      p.stencil,
    );
    if (arrow)
      p.slab(
        [
          point(1.16, -0.076),
          point(1.98, -0.076),
          point(1.98, -0.277),
          point(2.5, 0),
          point(1.98, 0.277),
          point(1.98, 0.076),
          point(1.16, 0.076),
        ],
        p.white,
        0.033,
      );
  }
  bike(588.62, -432.8, 1, 0);
  bike(595.82, -433.21, -1, 0);
  bike(587.08, -460.62, 1, 0);
  bike(597.17, -460.43, -1, 0);
  bike(577.95, -451.92, 0, 1);
  bike(578.24, -443.03, 0, -1);
  bike(604.78, -453.43, 0, 1);
  bike(604.48, -443.06, 0, -1);
  bike(585.65, -456.82, 1, 0, false);
  bike(595.98, -437.4, -1, 0, false);
  bike(589.95, -468.21, 1, 0, false);
  bike(596.35, -427.11, 1, 0, false);
}
