import type { Walls } from "./motion.ts";
import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { flight } from "./levels.ts";
import { earthGrade } from "./earth-grade.ts";
import { surveySurface } from "./survey-surface.ts";

// The canopy of 3003–3012 covers a public route at grade. Its north
// end crosses the mine roof at the same height as the ESC entrance.
// The lidar returns stop inside the covered area. The ramp, stair and
// exterior walk all meet at these stations, in metres.
const lobby = 1.514;
const across = [129.05, 133.112, 136.26, 142.014, 147.988, 151.852];
const approach = surveySurface(across, [
  [42.079, lobby, lobby, lobby, lobby, lobby, lobby],
  [47.063, 1.058, 1.058, 1.058, 1.058, 1.058, 1.058],
  [51.824, 0.837, 0.863, 0.879, 0.905, 0.914, 0.901],
  [54.187, 0.729, 0.731, 0.746, 0.812, 0.857, 0.857],
  [55.261, 0.665, 0.684, 0.71, 0.784, 0.839, 0.839],
  [56.818, ...across.map((x) => earthGrade(x, 56.818))],
]);

// The two legs of the wide stair turn in plan at the west edge of 3003.
// Keep the outer tread edges continuous through the turn.
export const ramp2817 = flight(
  [143.608, 1.058, 47.063],
  [142.587, lobby, 51.957],
  1.347,
  12,
);
export const stepFront = (x: number) =>
  54.187 + Math.min(0, x - 148.368) * 0.21;
export const steps2817 = [143.268, 148.368, 151.428].map((x) => [
  x,
  stepFront(x),
]);

export function coveredLevel(x: number, z: number, y: number) {
  if (x < 129.05 || x > 151.852 || z < 42.079 || z > 56.818) return;
  if (z < 43.2 && y < -0.57) return;
  if (z <= 42.079 && y > 3.53) return;
  const ramp = ramp2817.tread(x, z);
  if (ramp !== undefined) return ramp;
  if (
    ((x >= 144.616 || (x >= 143.268 && z >= 51.435)) && x <= 151.428) ||
    (x > 151.428 && z <= 50.18)
  ) {
    const along = z - stepFront(x);
    if (along <= 0) return lobby;
    if (along < 1.074) {
      const end = approach.height(x, stepFront(x) + 1.074)!;
      return lobby + ((end - lobby) * along) / 1.074;
    }
  }
  // Widen the turning space on the high end of the angled ramp.
  if (
    z >= 51.957 + (x - 142.587) * 0.208 &&
    z <= 53.596 + (x - 142.32) * 0.208 &&
    x >= 141.52 &&
    x < 143.62
  )
    return lobby;
  return approach.height(x, z);
}

export function passagePaving(b: Build, material: MeshStandardMaterial) {
  approach.draw(b, approach.cut, material);
}

export function underpassWalls(walls: Walls) {
  const court = walls.between(-0.095, 1.362);
  for (const { x, z, r } of arcadeBowls) court.add([x, z], [x, z], r, false);
  court.add(
    benchPoint(-0.866, -0.086),
    benchPoint(0.866, -0.086),
    0.278,
    false,
  );
  court.add([135.294, 61.487], [135.25, 61.685], 0.166, false);
  const passage = walls.between(-0.21, 2.832);
  passage.poly([
    [129.05, 42.079],
    [129.05, 55.996],
    [136.26, 55.996],
    [136.26, 55.015],
  ]);
  passage.add([136.26, 48.15], [136.26, 51.43], 0.2);
  passage.add([136.26, 42.079], [136.26, 43.7], 0.2);
  passage.add([151.852, 49.97], [151.852, 45.26]);
  passage.add([151.852, 45.26], [156.227, 45.26]);
  // Door bank 2818 in the open court and the pair at the inner wall.
  for (const x of [145.094, 147.958]) {
    passage.add([x, 39.009], [x, 39.312]);
    passage.add([x, 41.302], [x, 42.079]);
  }
  passage.add([145.094, 41.948], [144.616, 41.948]);
  passage.add([145.094, 42.079], [145.094, 43.267]);
  passage.add([145.094, 43.267], [148.943, 43.267]);
  passage.add([148.943, 43.267], [148.943, 42.079]);
  passage.add([144.616, 48.228], [144.616, 50.996]);
  passage.add([144.616, 50.996], [145.535, 50.996]);
  passage.add([147.489, 50.996], [147.929, 50.996]);
  passage.add([144.616, 48.228], [145.535, 48.228]);
  passage.add([147.489, 48.228], [147.929, 48.228]);
  passage.add([147.929, 48.228], [147.929, 50.996]);

  for (const k of [-1, 1])
    passage.add(
      ramp2817.at(0, k * 0.678),
      ramp2817.at(ramp2817.run, k * 0.678),
      0.06,
      false,
    );
  passage.add([143.268, 54.193], [143.268, 52.892], 0.08, false);
  passage.add(ramp2817.at(ramp2817.run, 0.678), [141.582, 53.447], 0.06, false);
  passage.add([141.582, 53.447], [143.268, 53.8], 0.07, false);
  passage.add([151.428, 55.688], [151.428, 53.928], 0.09, false);
}

// Plan view of the planted tubs and stone-ended bench on Physics Walk.
// Use the same centres for the bowl profiles, planting and collisions.
export const arcadeBowls = [
  [145.53, 60.384, 0.506],
  [146.596, 57.642, 0.461],
].map(([x, z, r]) => ({ x, z, r, base: earthGrade(x, z)! + 0.017 }));
export const bench2817 = {
  x: 134.433,
  z: 62.586,
  angle: Math.atan2(1, 0.217),
  base: earthGrade(134.433, 62.586)! + 0.017,
};
export function benchPoint(u: number, d: number): [number, number] {
  const { x, z, angle } = bench2817;
  return [
    x + u * Math.cos(angle) + d * Math.sin(angle),
    z - u * Math.sin(angle) + d * Math.cos(angle),
  ];
}
