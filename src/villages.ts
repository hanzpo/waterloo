import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { communitySpaces } from "./village-floor.ts";
import { villageTrees } from "./village-trees.ts";
import { villageGrade } from "./village-grade.ts";
import { villageFittings } from "./village-fittings.ts";
import { MeshStandardMaterial } from "three";
import { canvas } from "./build.ts";
import { housePlan, v1Houses, v1Links, v1Stairs } from "./v1-house-plan.ts";

// The old campus data uses separate footprints for the houses and the
// elevated links. The latter would fill in the open undercrofts.
export function villageShell(code: string, name: string, [x, z]: number[]) {
  if (code === "MKV" || name === "Mackenzie King Village") return true;
  if (code === "TH" || code === "V1") return true;
  return !code && x > -565 && x < -264 && z > -389 && z < -162;
}
function numberPlates(b: Build) {
  const ids = Object.keys(v1Houses);
  const map = canvas(1024, 512, (g) => {
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "bold 42px Arial";
    ids.forEach((name, i) => {
      for (const j of [0, 1]) {
        const x = (i % 8) * 128,
          y = (Math.floor(i / 8) + 4 * j) * 64;
        g.fillStyle = j ? "#ddd5c3" : "#292423";
        g.fillRect(x, y, 128, 64);
        g.fillStyle = j ? "#2c2927" : "#ffdc93";
        g.fillText(name, x + 64, y + 34, 105);
      }
    });
  });
  const mat = new MeshStandardMaterial({
    map,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  mat.side = 0;
  return (
    key: string,
    x: number,
    y: number,
    z: number,
    nx: number,
    nz: number,
    pale = false,
  ) => {
    const i = ids.indexOf(key),
      c = i % 8,
      r = Math.floor(i / 8) + (pale ? 4 : 0);
    const w = pale ? 0.56 : 0.48,
      h = w * 0.51;
    const corners = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
    b.face(
      corners.map(([u, v]) => [
        x + nx * 0.005 + (u - 0.5) * w * nz,
        y + (v - 0.5) * h,
        z + nz * 0.005 - (u - 0.5) * w * nx,
      ]),
      mat,
      corners.map(([u, v]) => [
        (c + 0.02 + u * 0.96) / 8,
        1 - (r + 0.98 - v * 0.96) / 8,
      ]),
    );
  };
}
export function villages(b: Build, data: Campus) {
  const plate = numberPlates(b);
  data.trees = data.trees.filter(([x, z]) => villageGrade(x, z) === undefined);
  data.trees.push(...villageTrees);
  villageFittings(b);
  communitySpaces(b);
  for (const [key, [x, z, roof, turn, hand]] of Object.entries(v1Houses)) {
    const c = Math.cos((turn * Math.PI) / 2),
      s = Math.sin((turn * Math.PI) / 2);
    const point = ([u, v]: number[]): [number, number] => [
      x + u * c - v * s * hand,
      z + u * s + v * c * hand,
    ];
    const walls = b.walls.between(-12, roof);
    const p = housePlan.map(point);
    for (let i = 0; i < p.length; i++)
      walls.add(p[i], p[(i + 1) % p.length], 0.045, true);
    const [u, v] = point([-3.135, -14.77]);
    plate(key, u, roof - 4.14, v, s * hand, -c * hand);
    const stair = v1Stairs[key];
    if (!stair) continue;
    const [x0, x1, z0, z1] = stair;
    const a = (x0 + x1) / 2,
      d = (z0 + z1) / 2;
    const corners = [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ];
    const wall = b.walls.between(-12, roof + 2.5);
    for (let j = 0; j < 4; j++)
      wall.add(corners[j], corners[(j + 1) % 4], 0.045, true);
    if (x1 - x0 > z1 - z0) {
      plate(key, a, roof - 4.22, z0, 0, -1, true);
      plate(key, a, roof - 4.22, z1, 0, 1, true);
    } else {
      plate(key, x0, roof - 4.22, d, -1, 0, true);
      plate(key, x1, roof - 4.22, d, 1, 0, true);
    }
  }
  for (const [low, high, ...chain] of v1Links) {
    const wall = b.walls.between(low, high);
    for (let i = 2; i < chain.length; i += 2)
      wall.add(
        [chain[i - 2], chain[i - 1]],
        [chain[i], chain[i + 1]],
        0.045,
        true,
      );
  }
}
