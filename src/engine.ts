import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { activity, game, p } from "./game.ts";
import { prepare } from "./build.ts";
import { film, installGrade } from "./film.ts";
import { graphics, handheld, level, viewDistance } from "./graphics.ts";
import { programGate } from "./program-gate.ts";
import { mobileGraphics } from "./render-budget.ts";
import { cacheShadows } from "./shadow-cache.ts";
import { listShown } from "./shown-children.ts";
import { installAtmosphere, skyMaps } from "./sky.ts";
import { sunlight } from "./sunlight.ts";
import { resize, surface } from "./surface.ts";
import { hitches } from "./telemetry.ts";

function makeRenderer() {
  const renderer = new T.WebGLRenderer({
    canvas: document.querySelector<HTMLCanvasElement>("#game")!,
    antialias: mobileGraphics && (handheld || level !== "low"),
    // Keep the depth interval usable across the parking aisles. Three
    // falls back to the conventional projection without EXT_clip_control.
    reversedDepthBuffer: !mobileGraphics,
    powerPreference: "high-performance",
  });
  // Each check waits for the GPU process to finish every pipeline it has
  // queued, which turns a background shader build into a frozen frame.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.CustomToneMapping;
  renderer.toneMappingExposure = 1.5;
  return renderer;
}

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
export function startEngine() {
  const renderer = game.set("renderer", makeRenderer());
  const scene = game.set("scene", new T.Scene());
  installAtmosphere();
  installGrade();
  scene.fog = new T.FogExp2(0xffffff, 0.0021);
  const camera = game.set(
    "camera",
    new T.PerspectiveCamera(54, 1, 0.16, viewDistance),
  );
  camera.layers.enable(2);
  resize();
  addEventListener("resize", resize);
  const light = sunlight(scene);
  const sky = skyMaps(renderer, mobileGraphics);
  scene.background = sky.background;
  scene.environment = sky.environment;
  scene.environmentIntensity = 0.55;
  const loader = new GLTFLoader()
    .setKTX2Loader(new KTX2Loader().setWorkerLimit(2).detectSupport(renderer))
    .setMeshoptDecoder(MeshoptDecoder);
  prepare();
  const draw = game.set("draw", film(renderer, camera, mobileGraphics));
  listShown(renderer, scene);
  const gate = programGate(renderer, scene, light.lights);
  cacheShadows(renderer, light.near, gate);
  if (draw.prepare) surface.precompile = (group) => draw.prepare!(group, scene);
  return { loader, light, gate, hitch: hitches(renderer, describeGame) };
}
