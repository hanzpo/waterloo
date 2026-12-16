// Bake from the complete, unculled scene including the original GLBs.
// No graphics context, view-dependent LODs, local server or browser needed.
import type { BufferGeometry, Matrix4 } from "three";
import { offlineWorld } from "../offline-world.ts";
import {
  openSync,
  closeSync,
  writeFileSync,
  mkdtempSync,
  rmSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { volumes } from "../../src/light-zones.ts";
const name = process.argv[2],
  volume = volumes[name];
if (!volume) throw Error("Specify a light volume from src/light-zones.ts");
const tmp = mkdtempSync(join(tmpdir(), "campus-"));
try {
  const { world } = await offlineWorld({ withBuildings: true });
  const { lo, hi } = volume;
  const { group } = world;
  const mesh = join(tmp, "mesh");
  const file = openSync(mesh, "wx");
  try {
    group.updateMatrixWorld(true);
    const vertices = new Float32Array(9 * 32768);
    let used = 0;
    const v = group.position.clone(),
      mat = group.matrix.clone();
    // Multiple instances in a draw call can be many metres apart.
    function include(g: BufferGeometry, matrix: Matrix4) {
      const a = g.getAttribute("position");
      const index = g.index;
      if (!g.boundingBox) g.computeBoundingBox();
      const { min, max } = g.boundingBox!.clone().applyMatrix4(matrix);
      if (
        min.x > hi[0] + 3 ||
        max.x < lo[0] - 3 ||
        min.y > hi[1] + 19 ||
        max.y < lo[1] - 0.5 ||
        min.z > hi[2] + 3 ||
        max.z < lo[2] - 3
      )
        return;
      const tri: number[] = [];
      for (let i = 0; i < (index?.count ?? a.count); i += 3) {
        for (let j = 0; j < 3; j++)
          v.fromBufferAttribute(a, index ? index.getX(i + j) : i + j)
            .applyMatrix4(matrix)
            .toArray(tri, j * 3);
        if (
          Math.max(tri[0], tri[3], tri[6]) < lo[0] - 3 ||
          Math.min(tri[0], tri[3], tri[6]) > hi[0] + 3 ||
          Math.max(tri[2], tri[5], tri[8]) < lo[2] - 3 ||
          Math.min(tri[2], tri[5], tri[8]) > hi[2] + 3
        )
          continue;
        vertices.set(tri, used);
        used += 9;
        if (used === vertices.length) {
          writeFileSync(file, vertices);
          used = 0;
        }
      }
    }
    group.traverse((o) => {
      if (
        !o.isMesh ||
        o.isSkinnedMesh ||
        o.userData.tree ||
        o.userData.drawOnly ||
        o.material.transparent ||
        (!o.castShadow && !o.userData.bakeMatrices) ||
        o.material.emissiveIntensity > 1.1
      )
        return;
      if (o.isInstancedMesh) {
        // The display lists are compacted around the current camera.
        // Baking needs the complete original set even off screen.
        const matrices: ArrayLike<number> =
          o.userData.bakeMatrices ?? o.instanceMatrix!.array;
        for (let i = 0; i < matrices.length; i += 16) {
          mat.fromArray(matrices, i);
          include(o.geometry, mat.premultiply(o.matrixWorld));
        }
      } else include(o.geometry, o.matrixWorld);
    });
    if (used) writeFileSync(file, vertices.subarray(0, used));
  } finally {
    closeSync(file);
  }
  // Share the fixture locations with the actual ceiling geometry.
  const emitters: number[][] = [];
  if (name === "physics") {
    const { physicsLights } = await import("../../src/physics-lighting.ts");
    for (const [x, y, z, w, d, flux] of physicsLights)
      emitters.push([
        x,
        y - 0.144,
        z,
        flux,
        0.24,
        0.63 + Math.max(w, d) * 0.29,
      ]);
  }
  if (name === "student" || name === "pac") {
    const { gymLights } = await import("../../src/fitness-frame.ts");
    const { courtPoint } = await import("../../src/pac.ts");
    const { stairCorners, cornerLighting } =
      await import("../../src/pac-corners-floor.ts");
    const { changingLights } = await import("../../src/pac-changing-floor.ts");
    for (const [u, v] of changingLights) {
      const [x, z] = courtPoint(u, v);
      emitters.push([x, -0.211, z, 5.412, 0.219, 0.883]);
    }
    for (const site of stairCorners) {
      const { lights, clean, strips } = cornerLighting(site);
      function fixture(
        u: number,
        y: number,
        v: number,
        flux: number,
        tint: number,
        radius: number,
      ) {
        const [x, z] = courtPoint(u, v);
        emitters.push([x, y, z, flux, tint, radius]);
      }
      for (const [u, v] of lights) fixture(u, 3.18, v, 6.256, 0.258, 1.094);
      for (const [u, v] of clean) fixture(u, 0.122, v, 6.724, 0.17, 1.02);
      for (const [u, a, b] of strips) {
        for (const ratio of [0.133, 0.5, 0.861])
          fixture(u, 6.127, a + (b - a) * ratio, 7.243, 0.227, 1.237);
      }
      const f = site.flights[0];
      for (const s of [-1.53, 0, 1.53]) {
        const [u, v] = f.at(-0.11, s);
        fixture(u, 0.298, v, 2.094, 0.407, 0.819);
      }
    }
    for (const [u, y, v, length] of gymLights) {
      // Two samples on each long strip keep the light continuous along
      // the platforms and underneath the upper fitness floor.
      for (const sign of [-1, 1]) {
        const [x, z] = courtPoint(u, v + sign * length * 0.237);
        emitters.push([x, y - 0.115, z, length * 1.041, 0.139, 1.288]);
      }
    }
  }
  if (name === "davis") {
    const { basementLamps } = await import("../../src/davis-basement-floor.ts");
    const { lectureLamps } = await import("../../src/davis-lecture-floor.ts");
    for (const [x, y, z] of lectureLamps) {
      const lobby = y < 3;
      emitters.push([
        x,
        y - 0.107,
        z,
        lobby ? 6.22 : 17.34,
        0.136,
        lobby ? 0.87 : 1.66,
      ]);
    }
    for (const [x, y, z] of basementLamps)
      emitters.push([x, y - 0.074, z, 7.034, 0.161, 1.147]);
    for (const y of [-1.31, 2.14])
      emitters.push([225.66, y, -90.177, 4.71, 0.211, 1.04]);
  }
  execFileSync(
    "uv",
    [
      "run",
      "scripts/lighting/bake.py",
      mesh,
      name,
      JSON.stringify({ ...volume, emitters }),
    ],
    { stdio: "inherit" },
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
