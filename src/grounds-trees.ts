import type { Campus, SceneMesh } from "./types.ts";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { World } from "./world.ts";
import { lakeGrade } from "./clv-grade.ts";
import { collegeGrade } from "./college-grade.ts";
import { villageGrade } from "./village-grade.ts";
import { pineCrown } from "./rock-planting.ts";
import { gradGrade } from "./grad-grade.ts";
import { artsGrade } from "./arts-grade.ts";
import { pasGrade } from "./pas-grade.ts";
import { environmentGrade } from "./environment-grade.ts";
import { modernGrade } from "./modern-grade.ts";
import { parkGrade } from "./park-grade.ts";
import { needlesGrade } from "./needles-grade.ts";
import { southGrade } from "./south-grade.ts";
import { dweGrade } from "./dwe-grade.ts";
import { couttsGrade } from "./coutts-grade.ts";
import { e2Grade } from "./e2-grade.ts";
import { physicsGrade } from "./physics-grade.ts";
import { northGrade } from "./north-grade.ts";
import { uwpCrown } from "./uwp-gardens.ts";
import { engineeringHeight } from "./engineering.ts";
import { eastGrade } from "./east-grade.ts";
import { serviceGrade } from "./service-grade.ts";
import { addTreeViews, treeFinish } from "./tree-views.ts";
import { distanceBatches } from "./detail.ts";
import { westGrade } from "./porter-grade.ts";
import { pacGrade } from "./pac-grounds.ts";
import { groundShade } from "./ground-shade.ts";
import { scienceGrade } from "./earth-grade.ts";
import { healthGrade } from "./health-grade.ts";
import * as T from "three";
import { Build, PI, textures as tx, rand } from "./build.ts";

// Trees that the map data does not have: x, z, species, size and turn.
const verge = [
  // Keep the trees along the west and south edges of the work yard.
  [97.31, -123.94],
  [100.92, -117.99],
  [105.41, -111.68],
  [95.62, -109.72],
  [226.24, -166.72],
  [218.39, -166.75],
  [209.15, -166.63],
  [201.26, -166.67],
  [111.78, -115.49],
  [48.382, -45.931, 0, 0.706, 0.73],
  // The two Ring Road trees sit in the verge beyond the SLC windows.
  [-100.172, -88.281],
  [-87.925, -75.931],
  // Beside the patio steps, on the narrow verge between rail and path.
  [-25.51, -90.04],
  [-121.44, -164.7],
  [-129.07, -169.33],
];

export function vergeTrees(b: Build, data: Campus) {
  for (const tree of verge) {
    const [x, z] = tree;
    data.trees.push(tree);
    if (x === -25.51 && z === -90.04) b.contact(x, z, 1.53, 4.22, 0.006);
    else if (scienceGrade(x, z) !== undefined || eastGrade(x, z) !== undefined)
      groundShade(b, x, z, 5.8, 5.35);
    else b.contact(x, z, 5.8, 5.35);
  }
}

export function forest(world: World, data: Campus, models: GLTF[]) {
  const groups = new Map<string, T.Matrix4[]>();
  const trees = data.trees;
  for (const [x, z, species, size, angle, soil, spread] of trees) {
    if (x === 9.95 && z === -148.89) continue;
    const k =
      Math.floor(x / 70) +
      "," +
      Math.floor(z / 70) +
      "," +
      (species ?? Math.floor(rand() * 3));
    if (!groups.has(k)) groups.set(k, []);
    const m = new T.Matrix4()
      .makeRotationY(angle ?? rand() * PI * 2)
      .scale(new T.Vector3().setScalar(size ?? 0.59 + rand() * 0.42))
      .setPosition(
        x,
        x > 345 && x < 367 && z > -28 && z < 17
          ? engineeringHeight(x, z)
          : (soil ??
              lakeGrade(x, z) ??
              villageGrade(x, z) ??
              collegeGrade(x, z) ??
              parkGrade(x, z) ??
              gradGrade(x, z) ??
              artsGrade(x, z) ??
              environmentGrade(x, z) ??
              southGrade(x, z) ??
              pasGrade(x, z) ??
              modernGrade(x, z) ??
              needlesGrade(x, z) ??
              physicsGrade(x, z) ??
              dweGrade(x, z) ??
              e2Grade(x, z) ??
              couttsGrade(x, z) ??
              pacGrade(x, z) ??
              northGrade(x, z) ??
              healthGrade(x, z) ??
              westGrade(x, z) ??
              scienceGrade(x, z) ??
              serviceGrade(x, z) ??
              eastGrade(x, z) ??
              0),
        z,
      );
    if (spread) m.scale(new T.Vector3(spread, 1, spread));
    groups.get(k)!.push(m);
    const base = m.elements[13];
    world.walls
      .between(base - 0.42, base + 4.092)
      .add([x, z], [x, z], species === 3 ? 0.562 : 0.18);
  }
  addTreeViews(world.group, groups);
  for (const batch of treeBatches(groups, models)) {
    world.group.add(batch);
    distanceBatches(world, batch, "tree");
  }
}

// One instanced group per cell and species, keyed "x,z,species".
export function treeBatches(groups: Map<string, T.Matrix4[]>, models: GLTF[]) {
  const batches: T.Group[] = [];
  for (const [k, list] of groups) {
    const model = models[+k.split(",")[2]].scene;
    model.updateMatrixWorld(true);
    const batch = new T.Group();
    batch.name = "Trees";
    model.traverse((o: SceneMesh) => {
      if (!o.isMesh || o.material.name.includes("autumn")) return;
      if (o.material.name === "Salix bark") o.material = tx.bark;
      if (o.material.name === "Salix leaves") o.material = tx.catkins;
      // Thin only foliage obstructing the camera. Keep distant trees and their shadows intact.
      if (
        o.material.isMeshStandardMaterial &&
        /leaves|needles|twig/.test(o.material.name)
      ) {
        o.material.onBeforeCompile = (
          shader: T.WebGLProgramParametersWithUniforms,
        ) => {
          shader.fragmentShader = shader.fragmentShader
            .replace(
              "#include <alphatest_fragment>",
              `
            #include <alphatest_fragment>
            float foreground=1.0-smoothstep(5.45,7.4,vViewPosition.z);
            float middle=1.0-smoothstep(1.0,2.6,length(vViewPosition.xy));
            float threshold=fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
            if (threshold < foreground*middle) discard;
          `,
            )
            .replace(
              "#include <opaque_fragment>",
              `#if NUM_DIR_LIGHTS > 0
            float backlit=pow(clamp(dot(normalize(-vViewPosition),directionalLights[0].direction),0.,1.),4.);
            outgoingLight+=diffuseColor.rgb*directionalLights[0].color*(.05+.3*backlit);
            #endif
            #include <opaque_fragment>`,
            );
        };
      }
      const mesh = new T.InstancedMesh(
        o.geometry,
        treeFinish(o.material),
        list.length,
      );
      list.forEach((m: T.Matrix4, i: number) =>
        mesh.setMatrixAt(
          i,
          m.clone().multiply(uwpCrown(m, o) ?? pineCrown(m, o)),
        ),
      );
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      mesh.userData.tree = true;
      batch.add(mesh);
    });
    batches.push(batch);
  }
  return batches;
}
