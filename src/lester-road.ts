import type { Build } from "./build.ts";

import type { ringPaving } from "./ring-paving.ts";
import { lesterCourt } from "./lester-court.ts";
import { lesterFittings } from "./lester-fittings.ts";
import { textures as t } from "./build.ts";
import { lesterAxis, lesterNorth } from "./lester-grade.ts";
import { eastGrade } from "./east-grade.ts";

// Waterloo 2024 orthophoto. Each street section goes from the property
// side of the west sidewalk through both gutters to the far sidewalk.
// The offsets are relative to a straight line through the camera track.
// prettier-ignore
const plan = [
 [-397.53,-8.498,-6.908,-4.378,5.032,7.582,9.172],
 [-376.42,-8.552,-6.951,-4.493,4.931,7.473,9.035],
 [-354.37,-8.643,-7.054,-4.667,4.783,7.266,8.881],
 [-328.06,-8.818,-7.232,-4.866,4.551,6.989,8.624],
 [-302.93,-9.091,-7.461,-5.071,4.377,6.848,8.409],
 [-274.21,-9.239,-7.65,-5.294,4.144,6.637,8.208],
 [-246.77,-9.504,-7.895,-5.492,3.966,6.436,8.037],
 [-221.35,-9.677,-8.085,-5.717,3.762,6.207,7.799],
 [-196.32,-9.904,-8.274,-5.858,3.663,6.061,7.721],
 [-178.04,-10.009,-8.399,-5.935,3.574,6.064,7.797],
 [-155.15,-10.074,-8.428,-5.93,3.628,6.088,7.856],
 [-129.6,-10.021,-8.392,-5.833,3.749,6.144,7.96],
 [-104.35,-9.935,-8.31,-5.762,3.779,6.208,8.012],
 [-84.27,-9.821,-8.178,-5.627,3.884,6.232,8.077],
 [-65.17,-9.796,-8.184,-5.579,3.943,6.284,8.146],
 [-41.93,-9.656,-7.98,-5.51,3.984,6.358,8.228],
 [-21.75,-9.474,-7.891,-5.461,3.917,6.312,8.119],
 [1.536,-9.651,-8.024,-5.412,3.933,6.336,8.104],
 [21.501,-9.701,-8.064,-5.452,3.976,6.354,8.159],
 [47.92,-9.638,-8.028,-5.356,4.029,6.334,8.066],
 [67.948,-9.597,-7.989,-5.366,4.063,6.33,8.037],
 [92.356,-9.614,-7.976,-5.411,4.035,6.441,8.078],
 [116.682,-9.571,-7.928,-5.448,4.063,6.436,8.101],
 [130.348,-9.585,-7.917,-5.506,4.011,6.521,8.297],
 [136.13,-9.925,-7.785,-5.487,3.871,6.777,8.616],
 [140.73,-9.91,-7.756,-5.485,3.548,6.965,9.062],
];

function point(k: number, z: number, offset = 0): [number, number] {
  let i = 1;
  while (i < plan.length - 1 && z > plan[i][0]) i++;
  const a = plan[i - 1],
    c = plan[i];
  return [
    lesterAxis(z) +
      a[k] +
      ((c[k] - a[k]) * (z - a[0])) / (c[0] - a[0]) +
      offset,
    z,
  ];
}
function run(k: number, a: number, c: number, end?: number[]) {
  const line = [point(k, a)];
  for (const [z] of plan) if (z > a && z < c) line.push(point(k, z));
  line.push((end ?? point(k, c)) as any);
  return line;
}

// Start and end of the driveway at the lip, depth from the kerb,
// and the narrowing at the back of each apron. The broad one on the
// west of Hickory leads into the paved court between the red blocks.
// prettier-ignore
const westDrive=[
 [-380.35,-375.39,12.31,.82],[-371.91,-364.84,14.07,.81],
 [-331.35,-322.81,41.62,1.06],[-310.25,-303.14,14.49,.786],
 [-201.79,-190.98,15.99,1.14],[-128.59,-122.34,10.589,.848],
 [-106.38,-102.921,10.688,.43],[-91.69,-84.351,16.168,.864],
 [-53.69,-45.764,12.723,1.458],[-36.48,-31.121,12.819,.743],
 [-8.565,-1.412,11.359,.866],[13.01,17.426,4.348,.318],
 [59.62,67.28,4.487,.972],[85.408,90.998,4.363,.473],
 [124.962,132.984,4.532,1.173],
];
// prettier-ignore
const eastDrive=[
 [-384.63,-379.31,26.19,.739],[-353.53,-348.19,18.844,.617],[-347.86,-342.018,18.426,.927],
 [-322.368,-313.279,19.57,.944],[-300.445,-293.125,17.362,.915],
 [-277.58,-269.613,32.842,.966],[-91.688,-82.026,36.684,1.424],
 [-72.339,-64.363,7.751,1.129],[-39.617,-30.968,14.687,.656],
 [-25.902,-17.905,14.381,.56],[-12.131,-3.793,14.114,.587],
 [36.293,44.965,42.618,1.35],[74.996,90.492,39.123,1.205],
 [123.535,131.114,39.41,.967],
];
function approaches(
  p: ReturnType<typeof ringPaving>,
  k: number,
  start: number,
  end: number,
  drives: number[][],
  first?: number,
  last?: number[],
) {
  const side = k === 3 ? -1 : 1;
  const edge: number[][] = [];
  const at = (z: number, d = 0) => point(k, z, d * side);
  function push(z: number, h?: number) {
    const q = at(z);
    if (h) q.push(h);
    edge.push(q);
  }
  function stretch(z1: number, z2: number) {
    for (const [z] of plan) if (z > z1 && z < z2) push(z);
  }
  edge.push((first ?? at(start)) as any);
  let prev = start;
  const drop = 0.621,
    rise = 0.619;
  for (const [i, [a, c, d, n]] of drives.entries()) {
    const lip = Math.max(prev, a - drop);
    stretch(prev, lip);
    if (lip > prev + 0.01) push(lip);
    push(a, 0.044);
    push(c, 0.044);
    // The two north driveways are only 33 cm apart. Keep the curb low
    // across a shared cut so the return never doubles back on itself.
    const next = drives[i + 1]?.[0];
    if (next !== undefined && next - c < rise + drop) {
      prev = next;
    } else {
      prev = Math.min(c + rise, end);
      if (prev > c + 0.01) push(prev);
    }
    const apron = d > 22 ? t.road : t.path;
    const far = (z: number, depth: number): [number, number] => [
      at(z, depth)[0],
      z - depth * side * 0.031,
    ];
    p.slab(
      [at(a, 0.175), far(a + n, 2.393), far(c - n, 2.393), at(c, 0.175)],
      t.path,
      0.046,
    );
    p.slab(
      [far(a + n, 2.393), far(a + n, d), far(c - n, d), far(c - n, 2.393)],
      apron,
      apron === t.path ? 0.031 : 0.021,
    );
  }
  stretch(prev, end);
  if (prev < end - 0.003) edge.push(last ?? at(end));
  p.curb(edge, side);
}

function hickory(b: Build, p: ReturnType<typeof ringPaving>) {
  const a = point(4, -197.221),
    c = point(4, -177.274);
  // The two corners have different radii. The westbound stop line sits
  // behind the sidewalk. Hickory has no matching vehicle exit to the west.
  // prettier-ignore
  const n=[a,[808.927,-195.514],[809.704,-194.081,.05],[810.99,-192.956,.044],
  [812.689,-192.267,.043],[814.561,-192.028],[824.136,-191.956],
  [842.497,-191.787],[868.776,-191.436],[892.51,-191.057],[916.445,-190.6]];
  // prettier-ignore
  const s=[c,[809.455,-179.233],[810.463,-180.87,.052],[811.919,-182.297,.044],
  [813.894,-183.113,.045],[816.041,-183.486],[824.136,-183.431],
  [842.497,-183.291],[868.776,-183.124],[892.51,-183.271],[916.355,-183.6]];
  p.band(n, s, t.road, 0.014);
  p.curb(n, 1);
  p.curb(s, -1);
  // prettier-ignore
  p.slab([point(5,-197.01),[810.971,-193.073],[812.646,-192.398],[812.835,-194.979],
  [916.4,-194.876],[916.385,-196.764],[812.88,-196.644],point(6,-197.01)],t.path,.051);
  // prettier-ignore
  p.slab([point(5,-177.94),[811.316,-181.439],[812.011,-182.096],[813.759,-182.885],
   [815.681,-182.584],[815.738,-180.933],[859.89,-181.23],[859.89,-179.03],
   [814.823,-178.969],[813.452,-178.191],point(6,-177.94)],t.path,.051);
  for (const x of [811.275, 812.956])
    p.line([x, -192.129], [x + 0.33, -181.84], 0.118, p.white, 0.032);
  p.line([814.119, -191.763], [814.233, -188.237], 0.43, p.white, 0.033);
  p.stripe(
    [
      [814.04, -187.724],
      [826.658, -187.605],
      [835.411, -187.519],
    ],
    0.104,
    p.yellow,
    0.029,
  );
  b.pole(
    814.293,
    eastGrade(814.293, -193.478) + 1.553,
    -193.478,
    0.071,
    3.217,
    0x929a99,
  );
  const stop = b.panel(
    814.35,
    eastGrade(814.293, -193.478) + 2.527,
    -193.478,
    0.773,
    0.773,
    1.55,
    (g, w, h) => {
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) * Math.PI) / 4;
        g.lineTo(
          w * (0.5 + 0.516 * Math.cos(a)),
          h * (0.5 + 0.516 * Math.sin(a)),
        );
      }
      g.closePath();
      g.fillStyle = "#b72726";
      g.fill();
      g.lineWidth = 6;
      g.strokeStyle = g.fillStyle = "#f6f3e9";
      g.stroke();
      g.textAlign = "center";
      g.font = "bold 57px sans-serif";
      g.fillText("STOP", w / 2, h * 0.619, w * 0.773);
    },
    192,
  );
  stop.userData.range = 96;
}

// The offset entrances and the covered parking lanes are separate
// walks. The pair at 341 and 343 continue through the buildings.
// prettier-ignore
function northCourts(p: ReturnType<typeof ringPaving>) {
  p.slab([[752.1,-401.89],[783.72,-401],[789.32,-401.36],
    [793.14,-402.48],[793.42,-397.73],[789.33,-397.51],
    [783.59,-397.39],[752.1,-398.28]],t.road,.023);
  p.slab([[753.07,-379.32],[780.93,-379.36],[782.47,-379.31],
    [782.47,-375.66],[753.14,-375.61]],t.road,.024);
  p.slab([[776.22,-369.89],[781.58,-369.91],[781.75,-365.11],
    [776.31,-365.04]],t.road,.022);
  p.slab([[806.21,-428.49],[807.81,-429.81],[810.64,-429.96],
    [813.04,-429.59],[816.09,-429.29],[816.03,-422.53],
    [813.21,-422.31],[811.01,-424.72],[806.31,-424.86]],t.path,.034);
  // Columbia Street's south sidewalk and lowered curb meet the drive.
  p.slab([[839.19,-435.3],[845.96,-435.24],[845.93,-429.33],
    [839.16,-429.34]],t.path,.038);
  p.slab([[835.1,-429.4],[852.8,-429.3],[852.7,-396],
    [835,-396.1]],t.road,.021);
  p.slab([[833.19,-417.51],[835.07,-417.51],[835.05,-414.84],
    [833.19,-414.84]],t.path,.035);
  for (const [x,dx] of [[835.64,4.77],[852.15,-4.77]]) {
    for(let i=0;i<12;i++) {
      const z=-428.17+i*2.753;
      p.line([x,z],[x+dx,z+.014],.088,p.white,.032);
    }
  }
}

// The thin north side of 273 is an open drive. Both the rear lot and
// the wider returns beside 268 are accessible under the apartments.
// prettier-ignore
function middleCourts(p: ReturnType<typeof ringPaving>) {
  const lot = (points: number[][]) => p.slab(points, t.road, .024);
  const bays = (x: number,z: number,n: number,dx: number,spacing=2.717) => {
    for(let i=0;i<=n;i++) {
      const v=z+i*spacing;
      p.line([x,v],[x+dx,v-dx*.014],.083,p.white,.036);
    }
  };
  lot([[759.02,-138.4],[768.97,-138.61],[769.24,-127.87],
    [790.89,-128.37],[791.04,-123.61],[759.37,-122.94]]);
  bays(759.56,-137.93,5,4.718);
  lot([[757.23,-106.27],[791.75,-105.73],[791.71,-103.1],
    [763.68,-102.72],[763.84,-96.98],[757.23,-96.91]]);
  lot([[758.02,-91.1],[787.28,-91.58],[787.35,-85.32],
    [766.98,-84.98],[767.34,-64.01],[758.6,-63.82]]);
  bays(758.71,-89.98,9,4.813);
  // The drive beside the bungalow ends at the timber fence.
  lot([[776.73,-49.97],[791.71,-50.11],[791.76,-44.01],
    [776.84,-43.82]]);
  lot([[759.54,-47.51],[772.38,-47.64],
    [772.44,-35.01],[792.33,-35.17],
    [792.36,-31.56],[759.73,-31.21]]);
  bays(760.02,-46.478,5,4.962);
  lot([[760.39,-26.53],[766.63,-26.66],[766.97,-7.04],
    [794.76,-7.46],[794.83,-2.18],[760.74,-1.69]]);
  p.slab([[767.74,-7.11],[773.09,-7.15],[773.15,-4.21],
    [767.78,-4.15]],t.path,.039);
  lot([[820.48,-71.81],[855.23,-72.78],[856.03,-41.21],
    [827.91,-40.45],[827.77,-43.98],[827.15,-64.71],
    [820.55,-64.53]]);
  for(let i=0;i<=8;i++) {
    const x=827.84+i*2.993;
    const z=-64.83-(x-827.84)*.029;
    p.line([x,z],[x+.157,z+5.351],.083,p.white,.036);
  }
  for (let i=0;i<5;i++) {
    const x=828.42+i*2.995;
    const z=-44.09-(x-828.42)*.029;
    p.line([x,z],[x-.138,z-4.527],.083,p.white,.036);
  }
  p.slab([[818.365,-64.46],[820.471,-64.52],[820.614,-59.408],
    [818.607,-59.328]],t.path,.04);
}

// Parking at 251 runs under the upper storeys. A low wall closes
// alternate bays along the west edge of the arcade.
// prettier-ignore
function southCourts(p: ReturnType<typeof ringPaving>) {
  const lot = (points: number[][]) => p.slab(points, t.road, .024);
  const stall = (x: number,z: number,dx: number,tint=p.white) =>
    p.line([x,z],[x+dx,z+dx*.002],.084,tint,.035);
  // A single asphalt surface links both porches to the rear lot.
  lot([[772.86,12.637],[791.37,12.584],[802.303,13.422],
    [802.637,17.282],[791.728,18.919],[791.779,22.93],
    [784.583,22.943],[784.52,19.342],[772.873,19.392]]);
  for(let i=0;i<6;i++)stall(763.05,8.201+2.823*i,4.72);
  for(let i=0;i<7;i++)stall(765.947,43.072+i*2.729,4.624);
  lot([[764.816,59.843],[777.087,59.813],[777.067,58.874],
    [797.188,58.855],[804.136,60.666],[804.366,66.528],
    [797.281,66.146],[786.975,66.113],[786.902,110.731],
    [772.321,110.73],[772.133,104.626],[765.172,104.52]]);
  for(let i=0;i<16;i++)stall(765.354,64.082+2.684*i,4.811);
  for(let i=0;i<6;i++) {
    const z=66.18+i*7.429;
    stall(786.586,z+3.49,-5.482);
    if (i%2===0) p.line([778.73,z+.34],[778.718,z+6.546],.087,p.yellow,.035);
  }
  for(let i=0;i<=4;i++) {
    const x=772.611+i*2.713;
    p.line([x,110.312],[x+.024,105.427],.084,p.yellow,.035);
  }
  // The driveway curves north to the garage under the lower roof at 245.
  p.slab([[806.021,126.221],[806.224,131.993],[798.943,131.806],
    [794.128,130.911],[793.871,128.286],[796.519,128.319],
    [796.551,124.789],[800.488,124.898]],t.path,.034);
}

// The north drive continues into 246 below the limestone corner.
// prettier-ignore
function lesterCourtWalks(p: ReturnType<typeof ringPaving>) {
  p.slab([[827.675,88.74],[855.568,87.763],[855.793,94.908],
    [827.954,95.875]],t.road,.023);
  for(const x of [834.578,840.826,846.935,852.867]){
    const z=90.278-(x-827.018)*.0347;
    p.line([x,z],[x+.172,z+4.939],.082,p.white,.034);
  }
  p.slab([[822.518,89.479],[827.037,89.326],[827.063,90.484],
    [822.538,90.604]],t.path,.043);
  p.slab([[823.429,94.357],[827.246,94.222],[827.519,103.487],
    [823.758,103.613]],t.path,.041);
  p.slab([[821.823,60.245],[827.193,60.059],[827.449,67.564],
    [822.081,67.744]],t.path,.041);
}

function walks(p: ReturnType<typeof ringPaving>) {
  northCourts(p);
  middleCourts(p);
  southCourts(p);
  lesterCourtWalks(p);
  // Sidewalk returns follow the actual apartment steps rather than making
  // one continuous paved strip across the planted frontages.
  const walk = (
    k: number,
    a: number,
    end: number,
    first?: number[],
    last?: number[],
  ) => {
    const left = run(k, a, end, first),
      right = run(k + 1, a, end, last);
    p.band(left, right, t.path, 0.049);
  };
  walk(1, lesterNorth, 136.13, [806.33, 136.18], [808.47, 136.08]);
  walk(5, lesterNorth, -197.01);
  walk(5, -177.94, 140.46, [823.37, 140.5], [825.47, 140.42]);
  function link(
    k: number,
    z: number,
    width: number,
    length: number,
    verge = false,
  ) {
    const side = k === 1 ? -1 : 1;
    const spot = (c: number, d: number) => point(k, c, d * side);
    const a = z - width / 2,
      c = z + width / 2;
    p.slab(
      [spot(a, 0), spot(a, length), spot(c, length), spot(c, 0)],
      t.path,
      0.042,
    );
    if (verge) {
      const m = k === 1 ? 3 : 4,
        j = k === 1 ? 2 : 5;
      p.slab(
        [
          point(j, a),
          point(m, a, side * 0.18),
          point(m, c, side * 0.18),
          point(j, c),
        ],
        t.path,
        0.044,
      );
    }
  }
  // Apartment entries, mail and recycling pads, restaurants and the
  // barrier-free entrance beside the ramp at 246.
  // prettier-ignore
  for(const [z,w,d,both] of [
  [-392.82,2.37,2.85],[-380.607,1.86,6.95],[-356.23,3.41,3.41,true],
  [-335.39,3.02,4.27],[-319.57,1.98,3.09],[-279.78,3.09,5.83],
  [-223.917,2.84,1.045],[-167.619,2.88,1.817,true],[-131.47,1.869,4.13],
  [-97.54,1.914,4.267],[-74.636,2.872,2.915,true],[-54.943,1.976,4.893],
  [-38.182,1.869,4.214],[-17.172,4.193,1.052,true],[9.687,1.583,2.914],
  [24.454,1.742,7.409],[47.557,2.159,3.513,true],[88.47,6.602,.275],
  [135.74,1.734,17.536],
 ] as [number, number, number, boolean?][])link(1,z,w,d,both);
  // prettier-ignore
  for (const [z,w,d,both] of [
  [-372.73,1.74,10.05],[-354.62,2,9.04],[-338.84,1.84,9.64],
  [-327.13,1.767,9.04],[-307.01,1.84,8.5],[-290.22,1.702,9.41],[-262.16,1.886,8.63],[-255.017,2.112,7.393],
  [-247.909,1.864,7.61],[-234.257,3.014,8.793],[-207.291,2.02,6.854],
  [-199.468,1.937,6.516],[-174.946,4.269,7.313],[-160.41,2.51,8.153],
  [-148.907,5.172,7.188,true],[-139.218,2.121,2.413],[-123.847,2.27,2.673,true],
  [-113.419,2.229,2.622],[-104.913,4.016,6.789],[-97.492,1.278,6.191],
  [-54.853,3.117,1.364],[-47.172,1.659,2.593],[8.07,5.847,5.295],[13.45,5.553,2.223,true],
  [20.108,1.494,6.167],[26.895,3.79,6.082,true],[31.097,2.082,6.155],
  [51.89,1.978,8.734],[66.742,2.814,8.553],[99.314,1.941,7.533],
  [115.128,1.331,6.212],
 ] as [number, number, number, boolean?][])link(6,z,w,d,both);
  // The glass fronts at both Hickory corners meet a wide concrete walk.
  // Keep the planting beds outside the residential railings at 308.
  for (const [a, c, d, width] of [
    [-226.289, -198.82, 0, 4.538],
    [-177.323, -96.56, 2.2, 2.713],
    [5.39, 11.101, 2.695, 2.887],
    [16.556, 27.692, 2.695, 2.887],
  ]) {
    const left = run(6, a, c).map(([x, z]) => [x + d, z]);
    p.band(
      left,
      left.map(([x, z]) => [x + width, z]),
      t.path,
      0.047,
    );
  }
  // The south pergola shares the apartment drive. The storefront
  // walk turns up Hickory in front of the large corner windows.
  // prettier-ignore
  p.slab([[816.547,-178.982],[859.827,-179.08],[859.738,-176.951],[816.587,-175.879]], t.path, 0.045);
  // prettier-ignore
  p.slab([[820.154,-97.14],[844.71,-97.82],[844.938,-90.79],[820.303,-90.53]], t.road, 0.024);
  // prettier-ignore
  p.slab([[827.313,-97.28],[842.821,-97.752],[842.965,-94.773],[827.435,-94.356]], t.path, 0.043);
  for (const x of [821.009, 823.457, 825.905])
    p.line([x, -96.695], [x + 0.151, -91.443], 0.083, p.white, 0.036);

  // Parallel bays on Hickory. The north drive serves the rear of 308.
  for (const x of [826.103, 832.497, 838.891, 845.285, 851.679, 858.073]) {
    const z = -183.336 + (x - 826.103) * 0.009;
    p.line([x, z - 0.14], [x, z - 2.127], 0.091, p.white, 0.03);
    p.line(
      [x - 0.312, z - 2.127],
      [x + 0.312, z - 2.127],
      0.091,
      p.white,
      0.03,
    );
  }
  // prettier-ignore
  p.slab([[838.29,-240.733],[849.787,-241.164],[850.075,-202.055],[839.757,-202.174]], t.road, 0.023);
  // prettier-ignore
  p.slab([[840.366,-202.499],[843.917,-202.559],[844.062,-196.673],[840.484,-196.677]], t.path, 0.04);
  // prettier-ignore
  p.slab([[866.022,-215.39],[869.256,-215.399],[869.739,-191.515],[866.612,-191.56]], t.road, 0.026);
  // prettier-ignore
  p.slab([[860.141,-203.437],[866.414,-203.648],[866.424,-202.676],[860.154,-202.477]], t.path, 0.044);
  // Side doors on Hickory, and the covered bay off the north drive.
  // prettier-ignore
  p.slab([[814.622,-198.818],[839.093,-199.504],[839.134,-196.728],[814.689,-196.62]], t.path, 0.045);
  // prettier-ignore
  p.slab([[815.967,-271.977],[827.146,-272.281],[827.504,-258.081],[816.367,-257.785]], t.road, 0.029);
  for (const x of [817.122, 819.693, 822.264, 824.835])
    p.line([x, -264.319], [x + 0.167, -258.477], 0.076, p.white, 0.037);
}

// Parallel parking is on the west side only. The short Ts and the crossed
// boxes leave hydrants and driveways visible. No centre stripe on Lester.
export const lesterBays = [
  [-394.431, -381.122, 2],
  [-364.309, -346.317, 3],
  [-340.057, -333.613, 1],
  [-321.751, -315.72, 1],
  [-300.141, -255.529, 7],
  [-248.172, -206.391, 7],
  [-181.004, -131.595, 8],
  [-116.028, -104.611, 2],
  [-100.117, -94.014, 1],
  [-80.514, -54.694, 4],
  [-43.913, -37.639, 1],
  [-28.094, -8.929, 3],
  [-1.034, 9.691, 2],
  [23.51, 49.967, 4],
  [64.351, 123.764, 9],
  [133.873, 146.933, 2],
];
export const lesterPark = (z: number, offset = 1.461) => point(3, z, offset);
function parking(p: ReturnType<typeof ringPaving>) {
  const line = (a: [number, number], c: [number, number]) =>
    p.line(a, c, 0.081, p.white, 0.034);
  for (const [a, c, n] of lesterBays) {
    for (let i = 0; i <= n; i++) {
      const z = a + ((c - a) * i) / n;
      line(
        lesterPark(z, i === 0 || i === n ? 0.26 : 1.756),
        lesterPark(z, 2.444),
      );
      line(
        lesterPark(z - (i ? 0.37 : 0), 2.419),
        lesterPark(z + (i === n ? 0 : 0.38), 2.419),
      );
    }
  }
  for (const [a, c] of [
    [-346.128, -340.217],
    [-255.26, -248.386],
    [-103.01, -100.304],
    [-83.676, -80.812],
    [50.19, 56.58],
  ]) {
    const nw = lesterPark(a, 0.281),
      ne = lesterPark(a, 2.43);
    const sw = lesterPark(c, 0.281),
      se = lesterPark(c, 2.43);
    p.stripe([nw, ne, se, sw, nw], 0.081, p.white, 0.032);
    line(nw, se);
    line(ne, sw);
  }
}

export function lesterRoad(b: Build, p: ReturnType<typeof ringPaving>) {
  const endW = [810.93, 140.73],
    endE = [819.95, 140.51];
  p.band(
    run(3, lesterNorth, 140.73, endW),
    run(4, lesterNorth, 140.73, endE),
    t.road,
    0.014,
  );
  approaches(p, 3, lesterNorth, 140.73, westDrive, undefined, endW);
  approaches(
    p,
    4,
    lesterNorth,
    -197.221,
    eastDrive.filter(([a]) => a < -197.221),
  );
  approaches(
    p,
    4,
    -177.274,
    140.51,
    eastDrive.filter(([a]) => a > -177.274),
    undefined,
    [...endE, 0.045],
  );
  hickory(b, p);
  walks(p);
  parking(p);
  p.slab(
    [
      [820.12, 138.947],
      [825.16, 140.067],
      [829.67, 140.15],
      [829.77, 145.556],
      [820.54, 145.901],
    ],
    t.path,
    0.039,
  );
  lesterFittings(b, point);
  lesterCourt(b);
}

// Keep the campus chart intact. Only the old visual road ribbons and
// their curbs stop at the shared Columbia approach.
export function lesterPath(
  type: string,
  path: string | (number[] | undefined)[] | (string | number[] | undefined)[],
) {
  const [x, z] = path[0]!;
  if (type === "residential" && x === 798.29 && z === -446.03)
    return [...path.slice(0, 3), [797.94, lesterNorth]];
  if (type === "footway") {
    if (x === 806.26) return [[790.035, lesterNorth], ...path.slice(-2)];
    if (x === 813.03 && z === -192.31)
      return [[806.115, lesterNorth], path.at(-1)];
    if (x === 813.38) return [];
    if (x === 885.71) return path.slice(0, -1);
  }
  if (type === "service") {
    if (x === 808.81 || x === 755.36) return [];
    if (x === 843.21) return path.slice(0, 2);
  }
  return path;
}
