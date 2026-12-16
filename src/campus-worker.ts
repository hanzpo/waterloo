import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { packBuilding } from "./campus-packets.ts";

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
self.onmessage = async ({
  data: { id, url, origin },
}: MessageEvent<{ id: number; url: string; origin: number[] }>) => {
  try {
    const source = await fetch(url);
    if (!source.ok) throw new Error("Campus download " + source.status);
    const { scene } = await loader.parseAsync(await source.arrayBuffer(), "");
    const { surfaces, transfer } = packBuilding(scene, origin);
    self.postMessage({ id, surfaces }, { transfer });
  } catch (e) {
    self.postMessage({ id, error: String(e) });
  }
};
