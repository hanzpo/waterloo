import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import { canvas, textures as t } from "./build.ts";
import { planWalls } from "./plan-walk.ts";
import { ringGrade } from "./ring-grade.ts";
import { courtDrives, courtFixtures } from "./uwp-drives.ts";
import { millarHall } from "./cmh.ts";
import { towerApproaches } from "./uwp-towers.ts";
import { southCourts } from "./south-courts.ts";
import { layers } from "./uwp-walls.ts";
import { uwpRows, bayPoint } from "./uwp-parking.ts";

export function uwpLot(p: number[][]) {
  return (
    p[0][0] === 575.87 ||
    p[0][0] === 652.25 ||
    p[0][0] === 564.19 ||
    p[0][0] === 613.07 ||
    p[0][0] === 544.41
  );
}

// The meandering garden paths stay on the map centre lines. The loops,
// sidewalks and entrance aprons have their own kerbs and dropped edges.
const oldWalks = new Set([
  "583.99,315.43",
  "600.03,312.71",
  "588.06,332.89",
  "526.49,339.14",
  "593.46,488.12",
  "567.5,423.93",
  "554.17,411.38",
  "575.82,398.34",
  "576.9,360.08",
  "582.63,366.2",
  "614.31,361.81",
  "597.26,388.23",
  "473.63,221.89",
  "474.23,222.97",
  "476.81,229.47",
  "471.94,219",
  "540.91,202.01",
  "554.6,220.25",
  "597.71,222.75",
  "601.32,218.24",
  "602.65,193.52",
  "621.07,193.48",
  "616.69,200.64",
  "602.32,206.23",
  "668.8,187.8",
]);
export function uwpPath(t: string, p: number[][]) {
  const [x, z] = p[0];
  if (x < 471 || x > 675 || z < 187) return false;
  if (t === "service")
    return (
      x === 559.78 ||
      x === 583.99 ||
      x === 664.12 ||
      x === 588.26 ||
      x === 568.67
    );
  if (t === "footway" || t === "steps") return oldWalks.has(x + "," + z);
  return false;
}

function visitorPaint() {
  const paint = t.painted.clone();
  paint.map = canvas(256, 256, (g) => {
    g.fillStyle = "#385f91";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = g.fillStyle = "#f1efde";
    g.lineWidth = 4;
    g.strokeRect(5, 5, 118, 118);
    g.lineWidth = 7;
    g.beginPath();
    g.arc(53, 77, 24, 0.31, 4.61);
    g.stroke();
    g.beginPath();
    g.arc(52, 31, 8, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(51, 43);
    g.lineTo(56, 68);
    g.lineTo(81, 68);
    g.lineTo(93, 91);
    g.lineTo(102, 87);
    g.moveTo(54, 50);
    g.lineTo(76, 50);
    g.stroke();
  });
  return paint;
}
function parking(p: ReturnType<typeof ringPaving>) {
  const accessible = visitorPaint();
  courtDrives(p, accessible);
  for (const [key, row] of Object.entries(uwpRows)) {
    const [, , a, , n, d] = row;
    const pt = (i: number, v: number) => bayPoint(row, i, v);
    const parallel = key === "parallel";
    p.slab([pt(0, 0), pt(n, 0), pt(n, d), pt(0, d)], t.road, 0.017);
    p.curb([pt(0, d), pt(n, d)], d > 0 ? -1 : 1);
    for (let i = 0; i <= n; i++) {
      const cut = key === "centre" && (i === 4 || i === 5);
      if (!cut)
        p.line(pt(i, d * 0.04), pt(i, d * 0.946), 0.094, p.white, 0.031);
      if (parallel && i < n)
        p.line(pt(i, 0), pt(i + 0.97, 0), 0.092, p.white, 0.031);
    }
    if (key === "centre") {
      p.decal(...pt(3.61, d * 0.51), a, 1.316, 1.43, 0, 0.047, accessible);
      for (let j = 0; j < 6; j++)
        p.line(
          pt(4.4, j * 0.84),
          pt(5, j * 0.84 + 1.2),
          0.095,
          p.yellow,
          0.041,
        );
    }
  }
  // Wider bay and striped access aisle just west of the Wilmot entrance.
  const w = [543.96, 203.39, 0.147, 1];
  const pt = (i: number, d: number) => bayPoint(w, i, d);
  p.slab([pt(0, 0), pt(5.29, 0), pt(5.29, 5.56), pt(0, 5.56)], t.road, 0.018);
  p.decal(...pt(1.77, 2.21), w[2], 1.245, 1.405, 0, 0.043, accessible);
  for (const i of [0, 3.51, 5.28])
    p.line(pt(i, 0.16), pt(i, 5.5), 0.11, p.yellow, 0.037);
  for (let i = 0; i < 6; i++)
    p.line(
      pt(3.54, i * 0.84 + 0.18),
      pt(5.28, i * 0.84 + 1.18),
      0.098,
      p.yellow,
      0.039,
    );
}

// Two edges for each lane. The Laurel curve and flag court have a wider
// outside radius than the verge in front of Wilmot.
export function universityPlace(b: Build, p: ReturnType<typeof ringPaving>) {
  planWalls(b.walls, layers);
  southCourts(b, p);
  towerApproaches(b, p);
  millarHall(b, p);
  courtFixtures(b, ringGrade);
  // The 20 km/h sign has a separate visitor-parking tab underneath.
  b.panel(
    601.3724,
    6.9572,
    206.039,
    0.377,
    0.569,
    Math.PI - 0.135,
    (g, w, h) => {
      g.fillStyle = "#f6f4e9";
      g.fillRect(0, 0, w, h);
      g.textAlign = "center";
      g.fillStyle = "#131415";
      g.font = "bold 23px Arial";
      g.fillText("MAXIMUM", w * 0.5, h * 0.187, w * 0.915);
      g.font = "bold 114px Arial";
      g.fillText("20", w * 0.5, h * 0.778, w * 0.844);
      g.font = "bold 22px Arial";
      g.fillText("km/h", w * 0.5, h * 0.923, w * 0.792);
    },
    132,
  );
  for (const [x, y, z, a] of [
    [568.4643, 5.1689, 206.6723, -1.94],
    [576.3475, 3.4972, 265.0722, 1.32],
  ]) {
    b.panel(
      x,
      y,
      z,
      1.95,
      1.078,
      a,
      (g, w, h) => {
        g.fillStyle = "#24252b";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#e9ba42";
        g.fillRect(0, 0, w, 0.035 * h);
        g.fillStyle = "#eeeae3";
        g.textAlign = "left";
        g.font = "bold 25px Arial";
        g.fillText("UW PLACE", w * 0.073, h * 0.228);
        g.font = "bold 28px Arial";
        for (const [i, line] of [
          "Wilmot Court",
          "Wellesley Court",
          "Grand Commons",
        ].entries()) {
          const l = h * (0.46 + i * 0.211);
          g.fillText(line, w * 0.071, l, w * 0.756);
          g.fillText(i === 0 ? "←" : i === 1 ? "→" : "↑", w * 0.863, l);
        }
      },
      372,
    );
  }
  const road = (points: number[][], h = 0.015) => p.slab(points, t.road, h);
  const walk = (edge: number[][], w = 2.19, h = 0.039) =>
    p.stripe(edge, w, t.path, h);
  const apron = (points: number[][], h = 0.045) => p.slab(points, t.path, h);
  const band = (lanes: number[][], depth = 0.015) =>
    p.band(
      lanes.map((a) => a.slice(0, 2)),
      lanes.map((a) => a.slice(-2)),
      t.road,
      depth,
    );
  // prettier-ignore
  band([
   [511.78,332.12,516.26,329.89],[509.18,326.14,516.24,322.84],
   [468.05,240.95,475.25,237.56],[466.53,236.19,474.93,235.23],
   [466.49,233.44,475.53,233.33],[467.11,230.28,476.44,231.37],
   [469.44,226.91,476.99,229.57],[472.12,224.02,478.28,226.58],
   [483.38,218.62,486.74,222.47],[500.64,210.29,503.84,214.27],
   [512.29,204.97,514.13,210.29],[522.71,202.23,523.66,208.28],
   [533.25,199.65,534.12,204.86],[550.69,197.04,551.48,202.28],
   [566.24,194.4,567.28,200.87]
 ]);
  // South approach to the Phillip lights, with the throat at the back of
  // the two dropped corner pads on University Avenue.
  // prettier-ignore
  road([[566.24,194.4],[581.61,193.46],[599.74,193.16],[622.16,193.21],
   [655.28,193.76],[658.71,194.51],[662.2,195.78],[664.6,198.04],
   [671.13,199.36],[671.28,215.99],[652.33,216.26],[652.22,206.68],
   [653.07,204.09],[656.03,201.86],[656.17,200.02],[650.96,199.31],
   [624.23,199.02],[615.24,200.72],[609.37,204.94],[603.46,205.82],
   [601.51,205.11],[590.54,204.82],[586.08,205.31],[582.29,207.67],
   [580.32,211.74],[580.41,219.71],[572.19,221.09],[569.27,202.29],
   [567.28,200.87]]);
  // prettier-ignore
  band([[572.19,221.09,580.41,219.71],[576.26,244.52,584.08,243.19],
   [581.4,270.22,589.1,268.65],[588.38,304.73,596.14,303.13],
   [587.79,308.72,596.79,309.28],[585.98,310.61,596.46,313.54],
   [583.48,312.98,584.52,317.88]],.016);
  // Parking return lane behind Wilmot.
  // prettier-ignore
  road([[550.61,312.52],[580.73,306.22],[587.77,304.67],[587.79,308.72],
   [585.98,310.61],[583.48,312.98],[584.52,317.88],[551.12,322.31]],.013);
  // prettier-ignore
  for(const [line,side] of [
   [[[468.05,240.95],[466.53,236.19],[466.49,233.44],[467.11,230.28],
     [469.44,226.91],[472.12,224.02,.052],[475.55,222.39,.041],[483.38,218.62],
     [500.64,210.29],[512.29,204.97],[522.71,202.23],[533.25,199.65],
     [550.69,197.04],[566.24,194.4],[581.61,193.46],[599.74,193.16,.055]],1],
   [[[622.16,193.21,.054],[655.28,193.76],[658.71,194.51],[662.2,195.78],[664.6,198.04]],1],
   [[[475.25,237.56],[474.93,235.23],[475.53,233.33],[476.44,231.37,.042],[476.99,229.57,.041],[478.28,226.58]],-1],
   [[[503.84,214.27],[514.13,210.29],[523.66,208.28],[534.12,204.86],[543.96,203.39]],-1],
   [[[567.28,200.87],[569.27,202.29],[572.19,221.09],[576.26,244.52],[581.4,270.22]],-1],
   [[[580.41,219.71],[580.32,211.74],[582.29,207.67],[586.08,205.31],
     [590.54,204.82],[601.51,205.11,.05],[603.46,205.82,.049],[609.37,204.94],
     [615.24,200.72,.046],[617.54,200.28,.048],[624.23,199.02],[650.96,199.31]],-1],
   [[[580.41,219.71],[584.08,243.19],[589.1,268.65],[596.14,303.13],[596.79,309.28,.051]],1],
 ] satisfies [number[][],number][]) p.curb(line,side);
  parking(p);
  // The end of the parallel row flares into the turning circle.
  // prettier-ignore
  road([[474.51,236.84],[475.31,237.38],[478.42,239.37],[478.83,241.55],
    [475.32,242.18]],.014);
  // Short ramp parallel to the rail-side walk and the dropped crossing.
  // prettier-ignore
  walk([[472.07,219.01],[473.68,222.76],[484.12,216.76],[485.61,212.64]],1.78);
  walk(
    [
      [472.05, 219.49],
      [474.12, 223.11],
    ],
    2.31,
    0.043,
  );
  // prettier-ignore
  apron([[475.86,230.51],[476.77,229.64],[478,229.11],[478.48,232.33],
   [478.14,234.6],[480.58,238.79],[518.28,317.49],[519.41,320.61],
   [522.91,320.57],[523.41,322.64],[518.53,323.38],[515.97,320.13],
   [478.28,239.41],[475.25,237.56],[474.93,235.23],[475.53,233.33]]);
  for (const u of [0, 0.86, 1.69, 2.54, 3.32, 4.18, 5.06, 5.91]) {
    const A = [472.48 + 0.437 * u, 223.98 + 0.899 * u];
    p.line(A, [A[0] + 2.34, A[1] - 1.12], 0.326, p.white, 0.038);
  }
  p.line([472.3, 223.6], [475.34, 229.85], 0.145, p.white, 0.039);
  p.line([474.83, 222.38], [477.94, 228.73], 0.141, p.white, 0.039);
  p.line([472.27, 221.48], [474.06, 220.56], 0.48, p.yellow, 0.056);
  p.line([476.92, 231.36], [478.83, 230.39], 0.49, p.yellow, 0.056);
  // The entrance slabs and ramps share elevation probes with the halls.
  // These walks link their lower edges to the crossings and parking bays.
  // prettier-ignore
  walk([[543.58,204.27],[545.63,215.1],[549.34,217.04],[554.82,215.97],
   [570.91,213.19]],2.39);
  walk(
    [
      [548.23, 207.56],
      [548.62, 210.76],
      [545.72, 214.48],
      [546.34, 217.79],
    ],
    2.721,
  );
  walk(
    [
      [552.27, 212.77],
      [553.63, 218.17],
    ],
    2.621,
  );
  // prettier-ignore
  apron([[590.12,220.01],[599.9,217.82],[601.58,218.92],[605.14,218.03],
   [605.59,220.43],[589.9,223.41]]);
  walk(
    [
      [601.99, 205.04],
      [601.59, 215.55],
      [595.51, 216.84],
      [596.48, 221.11],
    ],
    2.21,
  );
  walk(
    [
      [616.51, 200.03],
      [609.56, 208.31],
      [601.11, 218.44],
    ],
    2.48,
  );
  walk(
    [
      [602.97, 193.51],
      [602.48, 205.69],
    ],
    1.862,
    0.025,
  );
  walk(
    [
      [621.13, 193.54],
      [616.51, 200.03],
    ],
    1.91,
    0.026,
  );
  walk(
    [
      [668.85, 188.21],
      [667.57, 192.1],
      [664.06, 200.44],
    ],
    1.9,
  );
  // prettier-ignore
  walk([[590.43,221.57],[582.42,225.76],[583.06,229.25],[590.3,266.12],
   [593.82,283.31],[597.63,302.86],[599.68,309.91],[604.52,312.05]],2.69);
  walk(
    [
      [583.22, 226.14],
      [590.12, 225.33],
      [591.81, 235.74],
    ],
    1.93,
  );
  walk(
    [
      [513.59, 300.73],
      [515.41, 304.43],
      [519.54, 307.41],
      [530.78, 305.05],
    ],
    2.449,
  );
  walk(
    [
      [526.49, 320.42],
      [525.54, 315.41],
      [524.74, 311.67],
      [523.71, 306.76],
    ],
    2.875,
  );
  walk(
    [
      [666.66, 266.03],
      [665.77, 280.85],
      [665.95, 301.5],
      [665.47, 307.12],
    ],
    4.24,
  );
  walk(
    [
      [666.11, 288.48],
      [661.38, 289.57],
    ],
    2.53,
  );
  walk(
    [
      [665.59, 301.14],
      [661.74, 300.14],
      [659.29, 295.09],
      [657.97, 289.06],
    ],
    2.692,
  );
  // Return steps below the two windows on the inner Wellesley wing.
  walk(
    [
      [594.15, 265.67],
      [597.49, 264.93],
      [599.45, 264.79],
    ],
    2.089,
  );
}
