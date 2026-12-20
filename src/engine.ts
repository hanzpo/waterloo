import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { activity, game, p } from "./game.ts";
import { prepare } from "./build.ts";
import { graphics, level, viewDistance } from "./graphics.ts";
import { asRenderer, openRho } from "./rho.ts";
import { sunlight } from "./sunlight.ts";
import { resize } from "./surface.ts";
import { hitches } from "./telemetry.ts";

function describeGame() {
  const peers = [...(game.early("network")?.peers.values() ?? [])];
  const now = activity();
  return {
    build: import.meta.url.split("/").pop(),
    graphics: level,
    scale: graphics.scale,
    zone: "world",
    at: [Math.round(p.x), Math.round(p.z), Math.round(p.y)],
    mode:
      now === "car" || now === "board" || now === "train" || now === "bus"
        ? now
        : "foot",
    players: peers.length,
    shown: peers.filter((o) => o.pose?.root.visible).length,
  };
}

// Sets up the renderer, the empty scene and the light.
export async function startEngine() {
  const rho = await openRho(
    document.querySelector<HTMLCanvasElement>("#game")!,
  );
  const renderer = game.set("renderer", asRenderer(rho));
  const scene = game.set("scene", new T.Scene());
  const camera = game.set(
    "camera",
    new T.PerspectiveCamera(54, 1, 0.16, viewDistance),
  );
  camera.layers.enable(2);
  resize();
  addEventListener("resize", resize);
  const light = sunlight(scene);
  scene.environmentIntensity = 0.55;
  const textures = Object.assign(new KTX2Loader().setWorkerLimit(2), {
    workerConfig: { bptcSupported: true },
  });
  const loader = new GLTFLoader()
    .setKTX2Loader(textures)
    .setMeshoptDecoder(MeshoptDecoder);
  prepare();
  game.set("draw", () => rho.render(scene, camera));
  const gate = { paused: false, held: 0 };
  return { loader, light, gate, hitch: hitches(renderer, describeGame) };
}
