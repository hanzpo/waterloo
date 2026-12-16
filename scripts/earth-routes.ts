import { earthGrade } from "../src/earth-grade.ts";

const lab = -2.546,
  second = 1.514,
  third = 5.53;
const outside = (
  x: number,
  z: number,
): [number, number, number | undefined] => [x, z, earthGrade(x, z)];
const n = (y: number): [number, number, number] => [108.626, -41.504, y];
const s = (y: number): [number, number, number] => [108.616, 40.307, y];

// prettier-ignore
export const earthRoutes: [string, any[]][] = [
  ["ESC from C2 court through to the Rock Garden",
    [[108.493,-40.33,-2.592],[108.493,-36.218,lab],[108.517,-11.273,lab],
     [99.413,-11.235,lab],[94.284,-11.235],outside(89.917,-11.235)]],
  ["ESC west recess to east loading doors",
    [outside(91.486,-11.242),[99.928,-11.235,lab],[108.221,-12.481,lab],
    [120.442,-12.581,lab],[126.04,-12.581],outside(129.003,-12.581)]],
  ["ESC arcade to B1 under the classrooms",
    [outside(83.396,26.92),[83.396,40.181],[91.672,40.181],
     [98.639,40.181,lab],[108.609,40.181,lab]]],
  ["ESC north stair to the upper C2 link",
    [[99.585,-11.651,lab],[97.263,-12.928,lab],
    [97.263,-18.038,-.516],[98.835,-18.038,-.516],[98.835,-12.87,second],
    [97.263,-12.43,second],[97.263,-18.038,3.522],[98.835,-18.038,3.522],
    [98.835,-12.865,third],[108.626,-12.838,third],n(third)]],
  ["ESC south stair from C2 level two to the mine",
    [n(second),s(second),[118.387,40.493,second],[118.387,45.995,-.516],
    [116.815,45.995,-.516],[116.815,40.181,lab],[112.212,40.181,lab]]],
  ["ESC classroom bridge above the Biology court",
    [[74.237,39.778,third],[93.918,39.778,third],s(third),[120.719,40.307,third]]],
];
const museum = [171.22, -8.031, -1.865],
  lifts = [171.23, 1.669, lab];
const entry = outside(171.22, -17.238);
const water = [166.81, 16.262, lab],
  base = [165.707, 21.947, lab];
const stair12 = [
  [163.714, 23.114, lab],
  [160.872, 32.762, second],
];
const stair23 = [
  [165.988, 23.343, second],
  [163.239, 32.738, third],
];
const display = [167.09, 26.444, lab],
  samples = [168.21, 33.86, lab];
const s2 = [155.881, 40.307, second],
  s3 = [155.881, 40.307, third];
const mineRoute = [
  [118.628, 40.031, lab],
  [124.781, 40.321, lab],
  [131.952, 40.321, lab],
  [148.36, 40.031, lab],
  [148.37, 36.991, lab],
  [160.981, 36.991, lab],
  [160.991, 34.055, lab],
  samples,
  display,
  base,
];
const toDavis = [
  [171.228, 34.619, third],
  [171.217, 20.407, third],
  [191.593, 20.407, third],
  [195.619, 20.413, third],
  [195.631, 11.843, third],
  [211.201, 11.843],
  [217.696, 11.843, 4.23],
  [222.151, 11.843, 4.23],
];
// prettier-ignore
earthRoutes.push(
 ["EIT north vestibule to the fossil pit",
 [entry,museum,lifts,[170.832,6.282,lab],[164.113,6.284,lab],
 [160.931,6.286,-3.069],[160.372,9.442,-3.069]]],
 ["EIT lecture foyer past the Dino Room window",
 [lifts,[169.13,4.089,lab],[167.002,10.719,lab],[166.701,17.474,lab],
 [162.781,17.499,lab],[159.593,16.942,lab],[155.54,15.881,lab],[147.58,15.627,lab]]],
 ["EIT accessible lobby ramp to Water Room",
 [entry,museum,[171.209,-10.231,-1.865],[165.679,-10.25,-1.865],
 [165.679,.414,lab],[167.202,2.512,lab],water]],
 ["EIT mineral stair to ESC level 2",
 [entry,museum,lifts,[167.128,5.726,lab],water,base,...stair12,
 [159.746,36.896,second],s2,s(second),n(second)]],
 ["EIT underground mine through to ESC and the Biology court",
 [s(lab),...mineRoute,water,[167.812,6.332,lab],lifts,museum,entry]],
 ["EIT from ESC to DC 2836D over both upper links",
 [n(third),s(third),s3,[164.519,40.307,third],...toDavis]],
 ["EIT level 2 north stair to the café",
 [entry,museum,[171.209,-10.231,-1.865],[167.27,-10.258,-1.865],
 [167.27,-1.211,second],[171.122,.014,second],[171.128,6.372,second],
 [157.037,6.372,second],[156.802,10.168,second]]],
 ["EIT upper stairs from Earth Sciences Museum to 2836D",
 [base,...stair12,[166.317,34.134,second],[171.052,33.288,second],
 [171.052,22.597,second],...stair23,...toDavis]],
 ["EIT service drive through the bridge piers to the Physics apron",
 [outside(202.015,-8.955),outside(201.944,5.649),outside(201.813,19.421),outside(202.182,32.902),
 outside(201.209,55.174),outside(200.99,59.979),outside(199.809,68.273)]],
 ["EIT steps up from the loading apron",
 [outside(199.124,63.121),[196.053,60.977,-.43],[196.053,48.476,.113],[196.053,46.018,1.447],
 [196.053,42.773,1.447],[194.337,42.773,1.447]]],
 ["EIT drive to the raised door at E3 2121G",
 [outside(201.759,39.517),outside(205.627,38.617),outside(205.627,36.321),[205.627,34.10,.78],[205.627,33.21,.78]]],
 ["EIT west stair through the open arcade to Physics Walk",
 [outside(141.2,6.6),[141.2,17.849,second],[141.224,40.305,second],
 [139.73,44.192],[139.733,53.119],outside(139.731,58.521),outside(134.309,69.752)]],
 ["EIT from the angled ramp to 2802 and gallery 2910",
 [outside(139.693,58.19),[139.917,46.207],[143.709,46.366],[143.608,47.063],
 [142.587,51.957,second],[142.405,52.829,second],[144.659,52.312,second],
 [146.512,52.31,second],[146.512,45.755,second],[150.184,44.888,second],
 [150.184,40.307,second],s2]],
 ["EIT from the broad south treads to the courtyard vestibule",
 [outside(138.343,68.125),outside(144.017,58.51),[146.512,55.63],[146.512,52.598,second],
 [146.512,45.761,second],[150.182,44.884,second],[150.182,40.307,second],
 [141.204,40.307,second],[141.2,27.33,second]]],
 ["EIT east landing to the ESC upper walk",
 [outside(150.068,57.33),[150.068,53.251,second],[146.512,52.39,second],
 [146.512,45.755,second],[150.184,44.888,second],[150.184,40.307,second],s(second)]],
);
