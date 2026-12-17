import type { ParkedPose } from "./types.ts";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import { axes } from "./plan.ts";
import { plan } from "./utd-plan.ts";
import { collegeGrade } from "./college-grade.ts";

// The paths between the Graduate Apartments, Watson’s and the east green
// follow the new landings and the court. Key by the first mapped point so
// a data update can insert or remove roads without altering other sites.
const paths = new Map([
  [-332.88, 264.21],
  [-344.61, 251.14],
  [-362.73, 283.47],
  [-331.73, 251.96],
  [-350.12, 255.69],
  [-355.17, 259.21],
  [-354.79, 250.51],
  [-354.43, 240.54],
  [-305.13, 244.47],
  [-318.76, 229.74],
  [-319.98, 206.34],
  [-315.06, 210.25],
  [-293.07, 230.23],
  [-283.9, 249.51],
  [-269.32, 233.68],
  [-285.69, 231.42],
]);
export function unitedWalk(t: string, p: number[][]) {
  const [x, z] = p[0];
  return (
    (t === "footway" && paths.get(x) === z) ||
    (t === "steps" && x === -321.95 && z === 204.76)
  );
}

const { point } = axes(...(plan.datum as [number, number, number]));

// Individual crown peaks from the 2018 laser survey, checked against
// the later grass and pavilion edges. Omit the old trees under the court.
// prettier-ignore
export const unitedTrees = [
  [-7.54,11.463,1,.842,2.262],[-5.68,40.63,0,1.051,4.461],
  [-8.977,92.21,0,.681,2.424],[-7.412,97.16,1,.644,2.927],
  [28.889,59.318,0,1.096,.883],[46.097,65.129,1,1.19,3.662],
  [43.651,70.616,0,.821,5.318],[47.832,73.481,1,.763,.146],
  [58.27,92.561,1,1.109,4.598],[66.431,63.762,0,1.238,1.339],
  [68.412,70.364,0,.973,5.27],[73.132,78.132,1,.882,3.609],
  [77.283,93.423,0,1.251,1.866],[101.371,95.108,1,.723,.432],
  [107.34,83.661,0,1.123,2.626],[107.889,-19.756,0,1.136,4.888],
  [124.894,.186,0,1.189,1.774],[128.272,36.384,1,.858,3.929],
  [128.141,33.936,0,.771,2.069],[135.798,-8.81,1,.838,4.183],
  [56.711,77.106,1,.588,3.226],[114.568,76.417,0,.696,.341],
].map(([u,v,kind,size,angle]) => [...point(u,v),kind,size,angle]);

// Spacing follows the two arcs either side of the main entrance and the
// narrow planting strips on the retaining wall below Alumni Hall.
function rooted(
  [u, v, angle, size]: number[],
  sink: number,
): [number, number, number, number, number] {
  const [x, z] = point(u, v);
  return [x, z, angle, size, collegeGrade(x, z)! - sink * size];
}

export function unitedShrubs(): ParkedPose[] {
  // prettier-ignore
  const hedge = [
    [17.39,47.09,1.72,.674],[17.77,48.34,2.75,.83],
    [21.76,46.78,.625,.924],[21.796,48.44,.082,.762],
    [22.02,50.142,-.737,.646],[22.108,51.551,2.176,.699],
    [22.694,54.311,.219,.863],[23.006,55.967,1.37,.718],
    [24.53,60.78,2.31,.919],[26.72,64.011,1.74,1.032],
    [27.733,44.721,2.84,1.19],[29.391,44.94,.02,1.123],
    [31.22,45.341,2.24,1.166],[32.193,46.911,3.634,.895],
    [33.493,47.61,5.333,.89],[31.625,48.392,.718,.709],
    [41.006,44.292,1.81,.782],[42.227,44.004,2.73,.621],
    [43.679,53.735,1.942,.974],[45.071,54.701,2.64,1.069],
    [95.974,48.362,2.487,1.267],[94.66,49.784,.326,1.409],
    [89.121,47.228,1.783,1.077],[91.246,47.973,4.183,.881],
    [101.377,55.484,2.934,1.179],[102.536,53.451,3.529,1.308],
    [101.624,51.952,1.315,1.178],[90.716,71.073,2.814,1.297],
    [72.646,42.927,1.318,.981],[76.783,44.772,.668,1.325],
    [78.673,45.608,4.517,1.122],[81.313,47.666,2.578,1.16],
  ];
  return hedge.map((spot) => {
    const [x, z, a, scale, base] = rooted(spot, 0.136);
    return [x, z, a, scale, null, base];
  });
}

export function unitedFlowers(
  set: (
    model: GLTF,
    width: number,
    points: number[][],
    range: number,
    tint?: number[],
  ) => void,
  sedge: GLTF,
  blooms: GLTF,
) {
  // prettier-ignore
  const beds = [
    [21.319,46.376,21.58,50.056,7],[21.84,51.431,22.842,57.401,8],
    [17.339,46.287,17.697,49.532,6],[19.663,58.014,21.715,64.416,9],
    [26.184,44.818,32.227,49.713,8],[39.825,46.594,44.319,44.483,9],
    [77.239,47.061,82.953,49.831,8],[84.211,48.864,92.71,49.696,10],
    [99.119,53.633,101.816,50.662,7],[97.541,44.011,99.668,47.133,6],
  ];
  const grass: [number, number, number, number, number][] = [],
    flowers: [number, number, number, number, number][] = [];
  for (const [u, v, s, t, count] of beds) {
    for (let i = 0; i < count; i++) {
      const fraction = i / count;
      const x = u + (s - u) * fraction + Math.sin(i * 1.294) * 0.169;
      const z = v + (t - v) * fraction + Math.cos(i * 3.55) * 0.131;
      const angle = i * 4.294 + v;
      const size = 0.869 + Math.sin(i * 5.649 + u) * 0.232;
      grass.push(rooted([x, z, angle, size], 0.076));
      if (i % 3 === 0)
        flowers.push(rooted([x + 0.181, z, angle, size * 0.938], 0.059));
    }
  }
  set(sedge, 1.127, grass, 71, [1.134, 1.189, 0.816]);
  set(blooms, 1.159, flowers, 55);
}
