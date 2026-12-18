import * as T from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { carFinish } from "./car-model.ts";
import { fit, type Style } from "./car-mods.ts";

const models = new Map<string, T.Object3D>();
const photos = new Map<string, string>();

export function showroom(list: GLTF[]) {
  for (const model of list) {
    const kind = model.scenes?.[2]?.userData.layout;
    if (typeof kind === "string") models.set(kind, model.scene);
  }
}

// A three-quarter view of each car, drawn once with its own small renderer so
// the game's renderer keeps its state. Cars not loaded yet have no picture.
type Shot = { kind: string; paint: number; style?: Style };
const keyOf = ({ kind, style }: Shot) =>
  style ? kind + "/" + style.join(".") : kind;

export function carPhotos(list: Shot[]) {
  const missing = list.filter(
    (shot) => !photos.has(keyOf(shot)) && models.has(shot.kind),
  );
  if (missing.length) shoot(missing);
  return photos;
}
// One car in an owner's paint and parts.
export const carPhoto = (shot: Shot) => carPhotos([shot]).get(keyOf(shot));

function shoot(list: Shot[]) {
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.setSize(720, 405, false);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.setClearColor(0xffffff, 0);
  const pmrem = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment(),
    scene = new T.Scene();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  const sun = new T.DirectionalLight(0xffffff, 1.6);
  sun.position.set(4, 8, 6);
  scene.add(sun);
  const camera = new T.PerspectiveCamera(26, 16 / 9, 0.1, 100);
  for (const shot of list) {
    const { kind, paint, style } = shot,
      car = models.get(kind)!.clone(),
      made: T.Material[] = [];
    car.traverse((o) => {
      const mesh = o as T.Mesh;
      if (!mesh.isMesh) return;
      const mat = fit(
        carFinish(mesh.material as T.MeshStandardMaterial, paint),
        style,
      );
      made.push(mat);
      mesh.material = mat;
    });
    const box = new T.Box3().setFromObject(car, true),
      center = box.getCenter(new T.Vector3()),
      size = box.getSize(new T.Vector3());
    car.position.set(-center.x, -box.min.y, -center.z);
    scene.add(car);
    const far = size.z * 2.15;
    camera.position.set(far * 0.62, size.y * 1.25, far * 0.78);
    camera.lookAt(0, size.y * 0.42, 0);
    renderer.render(scene, camera);
    photos.set(keyOf(shot), renderer.domElement.toDataURL("image/png"));
    scene.remove(car);
    for (const mat of made) mat.dispose();
  }
  scene.environment?.dispose();
  pmrem.dispose();
  room.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
}
