import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { Build } from "./build.ts";
import type { Campus, ParkedPose } from "./types.ts";
import { axes } from "./plan.ts";
import { plan } from "./hs-plan.ts";

// The service circle and forecourt are joined surfaces in the HS mesh.
// Keep the draped ends of both approaches on the fluctuating survey grade.
export function clinicApproach(type: string, p: number[][]) {
  const [x, z] = p[0];
  if (type === "service" && x === -196.98 && z === -42.17) return p.slice(-3);
  if (type !== "footway") return p;
  if (x === -153.11 && z === 10.34) return [p[0], [-150.62, 6.86]];
  if ((x === -134.71 && z === -17.03) || (x === -146.89 && z === 1.63))
    return [];
  return p;
}

const { point, angle } = axes(...(plan.datum as [number, number, number]));

export function clinicTrees(b: Build, data: Campus) {
  // Fit the existing campus tree to the small island between the paths.
  data.trees = data.trees.filter(([x, z]) => x !== -130.98 || z !== -12.71);
  for (const [u, v, kind, size, heading] of [
    [50.577, -9.241, 0, 0.749, 0.324],
    [45.114, 8.669, 1, 0.868, 1.241],
    [42.918, 13.711, 0, 0.854, -1.562],
    [47.239, 3.614, 0, 0.625, 0.367],
    [57.634, 2.848, 0, 0.413, 2.379],
    [39.935, -19.833, 1, 0.466, -0.957],
    [34.669, -12.285, 0, 0.418, -2.19],
    [26.621, -5.052, 1, 0.333, 0.282],
    [18.826, -4.126, 0, 0.326, -0.317],
    [-19.243, -40.326, 0, 0.831, 2.131],
    [-23.956, -37.418, 0, 0.758, 1.935],
    [-30.012, -33.229, 1, 1.039, 0.804],
    [-36.821, -30.513, 0, 1.178, 2.326],
    [-38.432, -22.127, 0, 0.853, -0.941],
    [-38.682, -14.938, 1, 0.932, 1.228],
    [-41.198, -5.546, 0, 0.691, 0.456],
  ]) {
    const [x, z] = point(u, v);
    data.trees.push([x, z, kind, size, heading]);
    b.contact(x, z, 5.633 * size, 5.745 * size, 0.009);
  }
}

export function clinicCycles(): ParkedPose[] {
  return [0, 2].map((slot, i) => {
    const x = 8.783 + 0.817 * (slot - 1.5) + 0.123;
    return [
      ...point(x, -2.547),
      angle + i * Math.PI,
      0.937,
      i ? 0x385876 : 0x71342c,
      0.057,
    ];
  });
}

export function clinicShrubs() {
  const poses: ParkedPose[] = [];
  function bed(
    x: number,
    z: number,
    u: number,
    v: number,
    n: number,
    size: number,
  ) {
    for (let j = 0; j < n; j++) {
      const k = (j + 0.5) / n;
      const px = x + (u - x) * k + 0.103 * Math.sin(j * 8.95);
      const pz = z + (v - z) * k + 0.148 * Math.cos(j * 7.37);
      poses.push([
        ...point(px, pz),
        2.4 * j,
        size * (1 + 0.137 * Math.sin(5.44 * j)),
        null,
        -0.019,
      ]);
    }
  }
  // Low planting against the cast concrete, facing the courtyard path.
  bed(15.184, 1.755, 29.619, 1.698, 14, 0.843);
  bed(16.41, 0.854, 20.749, 0.723, 6, 0.557);
  bed(23.957, 0.584, 29.368, 0.534, 6, 0.641);
  bed(6.722, -9.654, 16.816, -4.411, 8, 0.736);
  bed(17.052, -4.723, 20.127, -3.331, 4, 0.866);
  bed(24.534, -4.718, 27.737, -6.164, 5, 0.656);
  bed(2.166, -0.913, 6.627, 1.724, 7, 0.386);
  bed(7.829, 0.512, 11.354, 1.479, 5, 0.364);
  // Along the old wings and the edge of the lake.
  bed(-9.917, -43.29, 6.892, -34.147, 17, 1.018);
  bed(-7.237, -43.938, 3.125, -39.054, 10, 0.994);
  bed(19.719, -28.132, 27.193, -23.816, 9, 0.872);
  bed(24.574, -26.291, 30.125, -28.538, 5, 1.02);
  bed(28.031, -27.165, 33.887, -24.243, 5, 1.143);
  bed(40.141, -21.967, 48.719, -19.764, 10, 0.974);
  bed(53.311, -19.423, 57.882, -20.338, 5, 0.873);
  bed(61.261, -22.953, 66.935, -28.936, 8, 0.926);
  // Forest margin to the north of the service lane.
  bed(-36.203, -19.882, -36.031, -9.516, 8, 1.428);
  bed(-35.738, -29.098, -31.867, -27.505, 5, 1.291);
  bed(-27.138, -32.133, -23.059, -31.474, 5, 1.473);
  return poses;
}

// Plugs on the dry side and reed roots partway down the sloped bank.
// The opening under the cantilever preserves the view from the waiting area.
export function clinicBanks(
  set: (
    model: GLTF,
    width: number,
    points: number[][],
    range: number,
    tint?: number[],
  ) => void,
  reed: GLTF,
  sedge: GLTF,
  blooms: GLTF,
) {
  set(
    reed,
    1.961,
    [
      [-136.436, -29.73, 0.18, 1.02, -0.81],
      [-138.146, -31.461, 0.63, 0.93, -0.539],
      [-139.451, -33.679, 1.56, 1.19, -0.758],
      [-140.291, -35.761, -0.77, 0.951, -0.685],
      [-141.172, -37.94, 0.49, 0.809, -0.777],
      [-142.371, -38.815, -0.23, 1.041, -0.738],
      [-144.763, -39.216, -2.71, 0.828, -0.684],
      [-147.06, -39.827, -1.811, 1.063, -0.562],
      [-148.445, -39.327, 2.358, 0.947, -0.856],
      [-150.877, -38.124, 1.616, 0.729, -0.649],
      [-152.851, -39.993, 0.451, 0.937, -0.414],
      [-159.861, -54.731, -0.473, 0.819, -0.387],
      [-161.734, -56.373, -1.982, 0.873, -0.663],
      [-162.263, -58.216, 2.114, 0.938, -0.632],
      [-162.411, -60.315, 0.442, 0.787, -0.534],
      [-162.537, -62.56, 1.138, 1.284, -0.571],
    ],
    96,
  );
  const tuft = (points: number[][]) =>
    points.map(([u, v, s], i) => [...point(u, v), i * 2.97, s, -0.039]);
  set(
    sedge,
    1.207,
    tuft([
      [4.726, -0.425, 0.76],
      [6.624, 1.089, 0.88],
      [7.915, 0.389, 0.88],
      [11.198, 0.389, 0.79],
      [12.516, 1.341, 0.729],
      [14.357, 1.056, 0.827],
      [17.531, 0.126, 0.682],
      [19.721, 0.774, 0.818],
      [24.164, 0.889, 0.87],
      [27.637, 0.326, 0.637],
      [30.072, 0.481, 0.861],
      [11.27, -6.227, 0.853],
      [14.431, -5.437, 0.814],
      [18.673, -4.284, 0.79],
    ]),
    64,
  );
  set(
    blooms,
    0.779,
    tuft([
      [3.87, 0.352, 1.103],
      [6.23, -0.525, 1.267],
      [8.758, 0.123, 0.961],
      [10.067, 1.733, 1.161],
      [12.054, 0.317, 1.049],
      [14.78, -0.017, 1.08],
      [17.112, 0.599, 0.821],
      [19.841, 0.773, 1.083],
      [23.917, 0.161, 0.871],
    ]),
    51,
  );
}
