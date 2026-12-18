import { Vector3, Matrix4, Quaternion } from "three";
import type { BikePose, ParkedPose } from "./types.ts";
import { gardenGrade as grade } from "./rock-court-grade.ts";

// Wheel stands at MC return around the projecting corner column. A short
// bank on the ESC side faces the gap beneath the two-level link.
export const wheelStands = [
  [68.013, -57.55, 0, 5],
  [72.763, -57.55, 0, 5],
  [78.764, -57.55, 0, 5],
  [83.214, -57.55, 0, 4],
  [86.278, -62.533, Math.PI / 2, 7],
  [96.805, -38.843, 0, 4],
];

const cycles = [
  [66.466, -57.189, 0.283, 0.953, 0x324656],
  [67.245, -57.235, 3.234, 0.919, 0x4f2527],
  [68.762, -57.227, -0.148, 0.97, 0x22272a],
  [69.6, -57.255, 0.052, 0.942, 0x242121],
  [71.214, -57.259, 2.967, 0.964, 0x253c46],
  [72.022, -57.224, -0.036, 0.945, 0xb5ae9d],
  [74.29, -57.239, 0.156, 0.973, 0x292727],
  [77.964, -57.248, 3.256, 0.949, 0x373939],
  [78.765, -57.258, 0.034, 0.938, 0x902729],
  [80.312, -57.263, -0.055, 0.955, 0x3c574b],
  [82.074, -57.205, 0.163, 0.96, 0x5d2a23],
  [82.823, -57.222, -0.102, 0.943, 0x32312d],
  [83.629, -57.239, 3.312, 0.965, 0x2f464c],
  [84.386, -57.281, 0.182, 0.946, 0x343433],
  [86.611, -64.876, 1.597, 0.939, 0x728682],
  [86.614, -63.282, -1.372, 0.971, 0x272929],
  [86.597, -62.509, 1.735, 0.934, 0x474256],
  [86.615, -60.99, 1.457, 0.968, 0x7c2626],
  [96.466, -39.181, -2.79, 0.948, 0x322925],
];

// Place the centre midway between the two wheel contacts. Avoid a floating
// tyre where the rack crosses a change of slope.
export function courtBikePoses(): BikePose[] {
  return cycles.map(([x, z, a, scale, paint]) => {
    const wheel = 0.583 * scale;
    const u = Math.sin(a),
      v = Math.cos(a);
    const front = grade(x + wheel * u, z + wheel * v)!;
    const rear = grade(x - wheel * u, z - wheel * v)!;
    const slope = (front - rear) / (2 * wheel);
    const n = new Vector3(-u * slope, 1, -v * slope).normalize();
    return [x, z, a, scale, paint, (front + rear) / 2 + 0.021, n];
  });
}

export const linkPlanters = [
  [97.866, -46.151],
  [97.898, -40.598],
];

export function courtShrubs(): ParkedPose[] {
  const hedge = [
    [70.543, -49.833, -0.96, 0.781],
    [72.408, -50.437, 0.361, 1.01],
    [74.385, -50.283, -1.066, 0.764],
    [76.344, -50.693, 0.79, 0.938],
    [77.301, -49.863, -1.198, 0.927],
    [78.163, -48.646, 1.247, 0.962],
    [78.864, -47.244, 0.671, 0.847],
    [79.947, -46.107, -0.31, 0.906],
    [81.312, -45.228, 2.479, 0.419],
    [75.267, -46.266, -0.974, 1.16],
    [73.031, -44.301, -0.083, 0.959],
    [72.825, -38.928, 0.968, 0.724],
    [81.395, -40.426, -0.215, 0.67],
    [81.949, -39.136, 0.933, 0.873],
    [82.737, -38.587, 0.253, 0.624],
    [83.958, -38.145, -0.287, 0.583],
    [83.371, -34.827, -0.762, 0.479],
    [84.747, -33.497, 1.543, 0.642],
    [84.512, -30.704, 1.307, 0.673],
    [84.434, -29.444, -1.388, 0.684],
    [84.361, -27.827, -1.415, 0.878],
  ].map(([x, z, a, scale]): ParkedPose => {
    const d = scale * 0.9;
    const n = new Vector3(
      grade(x - d, z)! - grade(x + d, z)!,
      d * 3,
      grade(x, z - d)! - grade(x, z + d)!,
    ).normalize();
    const slope = new Matrix4().makeRotationFromQuaternion(
      new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), n),
    );
    return [x, z, a, scale, null, grade(x, z)! - 0.117, slope];
  });
  for (const [x, z] of linkPlanters)
    for (const a of [0.271, 1.788])
      hedge.push([x, z, a, 0.58, null, grade(x, z)! + 0.017]);
  return hedge;
}
