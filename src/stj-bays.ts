import type { ParkedPose } from "./types.ts";
import type { Matrix4 } from "three";
import { collegeGrade } from "./college-grade.ts";
import { stj as college } from "./college-halls.ts";
import { axlePlane } from "./parking-grade.ts";

const finish = [
  0xd9d9d4, 0x374054, 0x323235, 0xd6d4ce, 0x772527, 0x8f9699, 0x253956,
  0xb4bcc2,
];
const { point, angle } = college.frame;

// Coordinates follow the back line of each painted row. Numbered spaces are
// occupied. Leave both accessible spaces and the pedestrian clearways open.
export function stjBays() {
  const parking: [number, number, number, number, number, number, Matrix4][][] =
    [[], []];
  let i = 0;
  function row(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    count: number,
    depth: number,
    stalls: number[],
  ) {
    const dx = x2 - x1,
      dz = z2 - z1;
    const heading = Math.atan2(-dz, dx);
    for (const stall of stalls) {
      const step = (stall + 0.5) / count;
      const [x, z] = point(
        x1 + dx * step + Math.sin(heading) * depth * 0.507,
        z1 + dz * step + Math.cos(heading) * depth * 0.507,
      );
      const a =
        angle +
        heading +
        (i % 3 === 1 ? Math.PI : 0) +
        Math.sin(i * 13.71) * 0.031;
      const { slope, height } = axlePlane(x, z, a, collegeGrade);
      parking[(i * 13) % 7 < 3 ? 1 : 0].push([
        x,
        z,
        a,
        0.967,
        finish[i % finish.length],
        height + 0.051,
        slope,
      ]);
      i++;
    }
  }
  row(-60.071, 2.131, -30.29, -14.718, 12, 5.493, [1, 4, 5, 9]);
  row(-24.001, -0.147, -43.49, 10.365, 8, 5.256, [1, 5]);
  row(
    -9.993,
    -25.867,
    30.913,
    -43.692,
    16,
    5.317,
    [1, 3, 5, 6, 9, 10, 11, 13, 15],
  );
  row(27.838, -24.744, 1.535, -13.441, 11, 5.363, [1, 2, 3, 5, 9]);
  row(15.135, -18.958, 28.417, -18.944, 5, 5.506, [0, 2, 4]);
  row(35.429, -2.861, -5.826, -2.917, 15, 5.219, [0, 1, 3, 4, 7, 8, 12, 14]);
  row(40.669, -38.733, 40.726, -7.554, 11, 5.155, [0, 2, 3, 6, 9]);
  row(35.524, -47.071, 64.928, -57.079, 11, 4.973, [1, 3, 4, 7, 8, 10]);
  row(-2.673, 1.949, -2.673, 18.411, 5, 5.186, [3]);
  row(-19.344, 18.975, -19.555, 2.68, 5, 5.118, [1, 3]);
  row(43.367, 89.823, 47.238, 93.523, 2, 5.328, [0, 1]);
  row(50.819, 101.716, 56.908, 107.297, 3, 5.347, [0]);
  row(42.891, 117.696, 29.846, 105.986, 6, 5.309, [0, 2, 4, 5]);
  return parking;
}

export function stjCycles() {
  const poses: ParkedPose[] = [];
  function rack(
    u: number,
    v: number,
    a: number,
    n: number,
    pitch: number,
    occupied: number[],
  ) {
    for (const i of occupied) {
      const d = (i - (n - 1) * 0.5) * pitch + 0.137;
      const [x, z] = point(u + d * Math.cos(a), v - d * Math.sin(a));
      const yaw = angle + a + (i % 2 ? Math.PI : 0);
      const { slope, height } = axlePlane(x, z, yaw, collegeGrade, 0.528);
      poses.push([
        x,
        z,
        yaw,
        0.948,
        finish[(poses.length + 2) % finish.length],
        height + 0.083,
        slope,
      ]);
    }
  }
  rack(66.174, 52.864, 0, 6, 0.969, [0, 1, 3, 5]);
  rack(15.692, 65.638, 0.089, 4, 0.954, [1, 3]);
  rack(77.021, -2.797, 0.071, 3, 0.856, [0, 2]);
  rack(-19.793, 24.179, Math.PI / 2, 5, 0.896, [0, 1, 4]);
  return poses;
}

export function stjShrubs() {
  const specimens: ParkedPose[] = [];
  function bed(
    u: number,
    v: number,
    x: number,
    z: number,
    n: number,
    scale: number,
  ) {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const [px, pz] = point(
        u + (x - u) * t + Math.sin(i * 7.32) * 0.12,
        v + (z - v) * t + Math.cos(i * 11.152) * 0.1,
      );
      specimens.push([
        px,
        pz,
        2.532 * i,
        scale * 1.49 * (1 + 0.103 * Math.sin(i * 1.723)),
        null,
        collegeGrade(px, pz)! - 0.042,
      ]);
    }
  }
  bed(-21.931, 14.28, -21.914, 26.71, 9, 0.57);
  bed(-9.817, 33.976, 3.317, 33.979, 10, 0.55);
  bed(11.093, 52.072, 39.839, 52.489, 17, 0.824);
  bed(44.325, -36.463, 44.357, -26.477, 7, 0.731);
  bed(75.993, -38.776, 85.365, -38.951, 7, 0.556);
  bed(86.136, -36.508, 86.277, -21.638, 12, 0.502);
  bed(47.411, -5.827, 60.683, -5.884, 8, 0.601);
  bed(75.953, -3.781, 75.963, 4.446, 5, 0.61);
  bed(46.961, 16.319, 57.137, 16.143, 7, 0.789);
  bed(77.929, 81.291, 78.641, 86.379, 4, 0.957);
  bed(94.328, 79.633, 97.302, 80.057, 4, 0.815);
  bed(32.611, 60.671, 42.127, 60.332, 7, 0.644);
  bed(103.913, 55.604, 109.118, 56.363, 6, 0.719);
  return specimens;
}
