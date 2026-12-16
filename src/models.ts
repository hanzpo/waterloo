import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import * as T from "three";
import { asset } from "./asset.ts";
import { bindKingUniversitySignals } from "./king-university-fixtures.ts";
import { finisher } from "./model-finishes.ts";
import { baseOf, models } from "./model-list.ts";
import { prepareSkyline, skylineColours } from "./skyline.ts";
import { fixedBounds } from "./static-bounds.ts";
import { visiblePages } from "./visible-pages.ts";
export { models } from "./model-list.ts";

type Loader = {
  loadAsync: (path: string) => Promise<Pick<GLTF, "scene">>;
};

async function loadModel(
  loader: Loader,
  code: string,
  [x, z]: number[],
  hasDistant: boolean,
) {
  const { scene } = await loader.loadAsync(asset("/art/" + code + ".glb"));
  scene.position.set(x, baseOf(code), z);
  scene.name = code;
  scene.updateMatrixWorld(true);
  if (code === "KingUniversity") bindKingUniversitySignals(scene);
  const colours = hasDistant ? null : skylineColours(scene);
  const finish = finisher(code);
  scene.traverse((o) => {
    if (!o.isMesh) return;
    finish(o);
    fixedBounds(o);
    if (!hasDistant) return;
    o.layers.set(2);
    visiblePages(o);
  });
  if (colours) prepareSkyline(scene, colours);
  scene.userData.range = 300;
  scene.userData.center = scene.position;
  if (code === "CM" && !hasDistant) {
    const bounds = new T.Box3().setFromObject(scene, true);
    scene.userData.rangeDistance = (focus: T.Vector3) =>
      bounds.distanceToPoint(focus);
  }
  return scene;
}

export const loadModels = (
  loader: Loader,
  catalog = models,
  { hasDistant = false }: { hasDistant?: boolean } = {},
) =>
  Promise.all(
    Object.entries(catalog).map(([code, spot]) =>
      loadModel(loader, code, spot, hasDistant),
    ),
  );
