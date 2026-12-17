import type { Group, Object3D } from "three";
import type { PoseRow, SceneMesh } from "./types.ts";
import type { World } from "./world.ts";
import { lionsBeds } from "./lions-planting.ts";
import { oldPostBeds } from "./old-post-planting.ts";
import { Mesh } from "three";
import { collegeGrade } from "./college-grade.ts";

// Height, spread, spacing and planting mix followed by each bed's centre
// line in campus metres. The raised chapel bed carries the red euonymus.
// prettier-ignore
const beds = [
  [1.11,2.27,1.63,"bjj",[-583.05,105.67,-583.44,96.41,-582.44,88.51]],
  [1.66,2.49,1.09,"bj",[-582.46,89.67,-581.56,82.43,-578.55,80.45]],
  [1.93,2.61,1.28,"r",[-583.81,100.02,-583.95,92.51]],
  [1.03,2.34,1.19,"jb",[-584.25,106.02,-585.52,101.44]],
  [1.5,2.53,1.4,"rb",[-581.04,82.23,-577.55,80.61,-575.0,79.43]],
  [1.11,2.27,1.63,"bjr",[-566.36,105.67,-565.96,96.41,-566.96,88.51]],
  [1.66,2.49,1.09,"bj",[-566.94,89.67,-567.84,82.43,-570.85,80.45]],
  [1.93,2.61,1.28,"r",[-565.59,100.02,-565.45,92.51]],
  [1.03,2.34,1.19,"jb",[-565.15,106.02,-563.88,101.44]],
  [1.5,2.53,1.4,"jb",[-568.36,82.23,-571.85,80.61,-574.4,79.43]],
  [1.43,1.69,1.16,"j",[-566.27,110.22,-558.28,107.51,-550.52,104.76]],
  [0.78,1.73,1.04,"bj",[-565.15,105.74,-558.76,103.38]],
  [1.13,1.64,1.22,"jb",[-551.7,103.58,-543.66,101.91]],
  [1.89,2.23,1.45,"jb",[-582.95,109.32,-599.73,103.23]],
  [1.73,2.65,1.71,"bj",[-612.88,99.79,-621.4,96.91,-633.44,92.22]],
  [1.84,1.86,1.25,"j",[-617.82,71.45,-627.09,73.09,-640.73,73.64,-652.91,71.82]],
  [2.48,3.49,1.66,"jb",[-475.82,99.45,-473.09,104.73,-472.0,116.55]],
  [2.08,3.27,1.41,"jbr",[-522.73,87.64,-514.73,91.64,-507.09,92.0,-493.82,91.27]],
  [1.65,2.05,1.39,"rb",[-593.45,71.27,-586.0,70.73,-580.91,72.73]],
  [1.11,2.03,1.42,"b",[-555.27,69.27,-562.0,64.91]],
  [1.27,2.32,1.14,"bj",[-545.45,81.64,-542.0,80.18,-537.64,81.82]],
  [0.91,1.58,1.22,"b",[-564.37,103.06,-561.28,103.14,-559.71,102.69]],
  [0.68,1.38,1.14,"b",[-561.67,101.34,-563.53,101.88]],
  [0.53,1.26,0.91,"jbb",[-562.66,98.21,-563.66,95.45]],
  [0.66,1.39,0.82,"bj",[-561.24,110.59,-556.86,108.49,-552.61,106.42]],
  [0.61,1.57,1.04,"b",[-583.22,82.38,-580.53,79.24,-575.81,78.28]],
  [0.82,1.86,1.09,"bbj",[-575.13,77.98,-569.48,79.21,-566.49,82.39]],
  // Low thickets on the west bank and the scrub beyond the drive.
  [1.65,3.9,2.71,"bj",[-504.7,30,-499,44,-493,51,-488,59]],
  [2.38,3.7,2.59,"jjb",[-514,36,-508,48,-507,57,-494,57]],
  [1.43,3.49,2.58,"bbj",[-470,139,-466,156,-462,173]],
  [1.61,3.83,2.8,"bj",[-454.3,207,-451.74,218,-449.4,232,-446.2,249]],
  [2.63,4.41,2.62,"jjb",[-450,246,-448,257,-446,270,-442,281,-439.0,294]],
  [2.48,4.71,2.54,"jbb",[-439.6,290,-434.6,317,-431.8,328,-428.0,343]],
  [2.74,4.86,2.32,"jb",[-429.6,337,-425.3,354,-417.6,380,-413.8,390,-404.8,411]],
  [2.09,4.12,2.24,"bj",[-416.1,384,-410.2,399,-402.3,416,-392.2,435]],
  [1.81,3.57,2.38,"jb",[-389.3,440,-382.43,452,-379.76,458]],
  [1.89,3.72,2.49,"jjb",[-371.52,488,-361,505,-348.5,532,-340.5,540]],
  ...oldPostBeds,
  ...lionsBeds,
];

export function resurrectionPlanting(
  world: World,
  hazel: { scene: Object3D },
  placeCopies: (
    world: World,
    model: { scene: Mesh },
    poses: (null | number)[][] | PoseRow[],
    length: number,
    axis?: string,
    heightScale?: number,
  ) => Group,
) {
  let seed = 1926;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const poses = {
    j: [] as (number | null)[][],
    b: [] as (number | null)[][],
    r: [] as (number | null)[][],
  };
  for (const [h, w, spacing, mix, path] of beds) {
    for (let i = 2; i < (path as string).length; i += 2) {
      const dx = (path as number[])[i] - (path as number[])[i - 2],
        dz = (path as number[])[i + 1] - (path as number[])[i - 1];
      const count = Math.max(
        1,
        Math.round(Math.hypot(dx, dz) / (spacing as number)),
      );
      for (let k = i === 2 ? 0 : 1; k <= count; k++) {
        const x =
          (path as number[])[i - 2] +
          (dx * k) / count +
          0.363 * (random() - 0.5);
        const z =
          (path as number[])[i - 1] +
          (dz * k) / count +
          0.363 * (random() - 0.5);
        const kind = (mix as string)[
          Math.floor(random() * (mix as string).length)
        ];
        const width =
          (0.65 * (w as number) + 0.756 * (h as number)) *
          (0.98 + 0.15 * random());
        poses[kind as keyof typeof poses].push([
          x,
          z,
          6.28 * random(),
          width,
          null,
          (collegeGrade(x, z) ?? 0) - 0.167,
        ]);
      }
    }
  }
  // Keep the existing leaf atlas, alpha cut and normal map. Tints on
  // separate instanced groups distinguish clipped hedging and autumn foliage.
  for (const [kind, height, rgb] of [
    ["j", 1.54, [0.94, 0.91, 0.89]],
    ["b", 1.23, [1.44, 1.19, 1.08]],
    ["r", 1.34, [3.577, 0.384, 0.683]],
  ] satisfies [string, number, number[]][]) {
    const material = (hazel.scene as SceneMesh).material.clone();
    material.color.setRGB(...(rgb as [number, number, number]));
    material.emissiveMap = material.map;
    material.emissive.copy(material.color).multiplyScalar(0.093);
    const foliage = new Mesh((hazel.scene as SceneMesh).geometry, material);
    placeCopies(
      world,
      { scene: foliage },
      poses[kind as keyof typeof poses],
      1,
      "z",
      height,
    );
  }
}
