import type { Lane, SceneMesh } from "./types.ts";
import type { actorLibrary } from "./actor-library.ts";

import type { Player } from "./motion.ts";
import * as T from "three";
import { actorId, dyes, fabrics, naturalHair } from "./appearance.ts";
import { clothDye, curlNormals } from "./actor-library.ts";
import { serving } from "./davis-service.ts";
import { studentPack } from "./davis-pack.ts";
import { lineCapacity } from "./davis-line.ts";

// One row of the joint texture per student in this batch. Walker skins
// are bound at identity. Each row already includes that student's world
// transform, so the standard skin and normal chunks apply without a
// second change of basis.
const joints = `
uniform highp sampler2D poses;
const mat4 bindMatrix = mat4(1.);
const mat4 bindMatrixInverse = mat4(1.);
mat4 getBoneMatrix(const in float i) {
  ivec2 uv = ivec2(int(i)*4,gl_InstanceID);
  return mat4(texelFetch(poses,uv,0),
              texelFetch(poses,uv+ivec2(1,0),0),
              texelFetch(poses,uv+ivec2(2,0),0),
              texelFetch(poses,uv+ivec2(3,0),0));
}
`;

// Four shared walking outfits. A body and its matching hair read the
// same row. Preserve the normal clothing dye mask and interior lighting.
function material(source: SceneMesh, poses: T.DataTexture, curls: boolean) {
  const m = source.material.clone();
  const cloth = source.geometry.hasAttribute("_cloth");
  m.defines = { ...m.defines, USE_SKINNING: "" };
  m.customProgramCacheKey = () =>
    "DC students " + (cloth ? "cloth" : curls ? "curls" : "hair");
  m.onBeforeCompile = (shader: T.WebGLProgramParametersWithUniforms) => {
    shader.uniforms.poses = { value: poses };
    shader.vertexShader = shader.vertexShader.replace(
      "#include <skinning_pars_vertex>",
      joints,
    );
    if (cloth) {
      shader.vertexShader =
        "attribute float _cloth; varying float clothMask;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nclothMask = _cloth;",
        );
      shader.fragmentShader =
        "varying float clothMask;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `vec3 coatTone = vColor.rgb;
        if (dot(coatTone,coatTone) > .0001) { ${clothDye} }`,
        );
    } else if (curls) curlNormals(shader);
  };
  return m;
}

// The customers that share one body shape, drawn in one call for each part.
interface Batch {
  poses: T.DataTexture;
  meshes: T.InstancedMesh[];
  body: T.InstancedMesh;
}

export function davisCrowd(
  world: T.Group,
  {
    camera,
    light,
  }: { camera: T.PerspectiveCamera; light: (mesh: T.InstancedMesh) => void },
  phone: boolean,
) {
  const group = new T.Group();
  group.name = "Pedestrians";
  world.add(group);
  const parts: T.InstancedMesh[] = [];
  const batches = new Map<T.BufferGeometry, Batch>();
  const view = new T.Frustum();
  const matrix = new T.Matrix4();
  const bounds = new T.Sphere(new T.Vector3(), 1.138);
  const colours = fabrics.map(([, c], i) => new T.Color((i ? c : 0)!));
  const capacity = lineCapacity(phone) + (phone ? 12 : 24);
  const cloth = [
    0x28303a, 0x242427, 0x7d4740, 0x395777, 0x59644f, 0xa47b52,
  ].map((c) => new T.Color(c));
  const jointsByBody = new WeakMap<
    object,
    { chest: T.Object3D; wrist: T.Object3D }
  >();
  const cupPin = new T.Matrix4()
    .makeRotationX(Math.PI / 2)
    .setPosition(-0.039, 0.086, -0.066);
  const cupMatrix = new T.Matrix4(),
    bagMatrix = new T.Matrix4();
  let ready = false,
    contacts: T.InstancedMesh,
    phones: T.InstancedMesh,
    packs: T.InstancedMesh,
    cups: { mesh: T.InstancedMesh; local: T.Matrix4 }[];
  function instances(
    source: Pick<T.Mesh, "geometry" | "material" | "receiveShadow">,
    finish = source.material,
  ) {
    const mesh = new T.InstancedMesh(source.geometry, finish, capacity);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.receiveShadow = source.receiveShadow;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(mesh);
    parts.push(mesh);
    return mesh;
  }
  function create(surfaces: SceneMesh[], look: number) {
    const size = surfaces[0].skeleton!.bones.length;
    const poses = new T.DataTexture(
      new Float32Array(size * 16 * capacity),
      size * 4,
      capacity,
      T.RGBAFormat,
      T.FloatType,
    );
    const meshes = surfaces.map((source: SceneMesh) => {
      const m = material(source, poses, naturalHair[actorId(look)].curls!);
      const mesh = instances(source, m);
      light?.(mesh);
      return mesh;
    });
    const body = meshes.find((mesh) => mesh.geometry.hasAttribute("_cloth"))!;
    const batch = { poses, meshes, body };
    batches.set(body.geometry, batch);
    return batch;
  }
  function reset() {
    ready = false;
    for (const mesh of parts) mesh.count = 0;
  }
  function inView(n: Player) {
    if (!camera) return true;
    if (!ready) {
      camera.updateMatrixWorld();
      matrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      );
      view.setFromProjectionMatrix(
        matrix,
        camera.coordinateSystem,
        camera.reversedDepth,
      );
      ready = true;
    }
    bounds.center.set(n.x, n.y + 0.927, n.z);
    return view.intersectsSphere(bounds);
  }
  function add(
    n: Player,
    outfit: ReturnType<ReturnType<typeof actorLibrary>["make"]>,
    shadow: T.Mesh,
    handset: T.Mesh | null | undefined,
    lane: Lane,
    close: boolean,
    animated: boolean,
  ) {
    if (contacts?.count >= capacity) return false;
    const root = n.object!;
    const look = n.appearance as number;
    const bag = lane.bag!;
    const cup = lane.cup && n.reach?.w! > 0.61;
    const surfaces = outfit.surfaces;
    const source = surfaces.find((mesh: SceneMesh) =>
      mesh.geometry.hasAttribute("_cloth"),
    );
    const individual =
      close || !source || source.geometry.attributes.position.count > 5000;
    // Reuse the last palette between idle samples. Moving customers need
    // the new world transform every frame even between footfall updates.
    const refresh = individual || animated || root.parent || n.speed > 0.05;
    if (refresh) root.updateMatrixWorld();
    if (bag >= 0 || cup) {
      let limbs = jointsByBody.get(root);
      if (!limbs) {
        limbs = {
          chest: root.getObjectByName("chest")!,
          wrist: root.getObjectByName("hand_R")!,
        };
        jointsByBody.set(root, limbs);
      }
      if (bag >= 0) {
        if (!packs) {
          packs = instances(studentPack());
          light?.(packs);
        }
        const size = actorId(look) === 1 ? 0.914 : 1;
        bagMatrix.makeScale(size, 1, size).premultiply(limbs.chest.matrixWorld);
        packs.setColorAt(packs.count, cloth[bag]);
        packs.setMatrixAt(packs.count++, bagMatrix);
      }
      if (cup) {
        if (!cups) {
          const hot = serving("hot");
          hot.updateMatrixWorld();
          cups = hot.children.map((m) => {
            const mesh = instances(m as T.Mesh);
            light?.(mesh);
            return { mesh, local: m.matrix };
          });
        }
        for (const { mesh, local } of cups) {
          cupMatrix
            .multiplyMatrices(limbs.wrist.matrixWorld, cupPin)
            .multiply(local);
          mesh.setMatrixAt(mesh.count++, cupMatrix);
        }
      }
    }
    // Near faces retain the regular high-detail actor. Keep using a full
    // model on its own rig until the shared walker mesh has streamed.
    if (individual) return false;
    const { body, meshes, poses } =
      batches.get(source.geometry) ?? create(surfaces, look);
    if (refresh) source.skeleton.update();
    const data = source.skeleton.boneMatrices!;
    // If this rig previously wore a full-detail outfit, Three padded its
    // joint data to a square texture. Copy just the active bone matrices.
    const stride = source.skeleton.bones.length * 16;
    poses.image.data!.set(
      data.length === stride ? data : data.subarray(0, stride),
      body.count * stride,
    );
    body.setColorAt(body.count, colours[look % dyes]);
    for (const mesh of meshes) mesh.count++;
    contacts ??= instances(shadow);
    contacts.setMatrixAt(contacts.count++, shadow.matrixWorld);
    if (handset?.visible) {
      phones ??= instances(handset);
      phones.setMatrixAt(phones.count++, handset.matrixWorld);
    }
    return true;
  }
  function finish() {
    let visible = false;
    for (const mesh of parts) {
      mesh.visible = mesh.count > 0;
      if (!mesh.visible) continue;
      visible = true;
      if (!mesh.geometry.hasAttribute("skinIndex"))
        mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    for (const { body, poses } of batches.values())
      if (body.count) {
        poses.needsUpdate = true;
      }
    group.visible = visible;
  }
  return {
    inView,
    add,
    reset,
    finish,
    hide() {
      group.visible = false;
    },
  };
}
