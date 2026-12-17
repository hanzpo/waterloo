import * as T from "three";
import type { Library, Pose } from "../../src/basketball-motion.ts";
import type { Basketball, Play } from "../../src/basketball.ts";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { actorLibrary, loadRig } from "../../src/actor-library.ts";
import { customLook } from "../../src/appearance.ts";
import { starter } from "../../src/traits.ts";
import { basketballMesh } from "../../src/basketball-mesh.ts";
import { court, pac } from "./court.ts";

const newLook = () => customLook(starter());
const up = new T.Vector3(0, 1, 0);

function cameraRig(
  camera: T.PerspectiveCamera,
  canvas: HTMLCanvasElement,
  floor: T.Object3D,
) {
  const orbit = new OrbitControls(camera, canvas);
  orbit.enablePan = false;
  orbit.minDistance = 0.74;
  orbit.maxDistance = 10;
  orbit.maxPolarAngle = 1.525;
  const focus = new T.Vector3(),
    direction = new T.Vector3(),
    offset = new T.Vector3();
  let manual = false,
    snap = true;
  orbit.addEventListener("start", () => {
    manual = true;
  });
  function frame(engine: Basketball, dt: number) {
    const { play, players, owner, live } = engine;
    const carrier = players[owner].root;
    const partner = players[1 - owner].root;
    focus.copy(carrier).setY(0.94);
    direction.set(-0.64, 0.21, 1);
    let height = 2.85,
      width = 2.62;
    if (live) direction.set(-0.866, 0.34, -0.75);
    if (play.receiver) {
      focus.copy(play.passer.origin).lerp(engine.target, 0.5).setY(0.98);
      width = play.passer.origin.distanceTo(engine.target) + 1.45;
      height = 3.4;
      direction.subVectors(partner, carrier).setY(0).normalize().cross(up);
      if (!live) direction.negate();
      if (direction.z > 0 && live) direction.negate();
      direction.y = 0.32;
    } else if (play.shoot) {
      focus
        .copy(play.passer.origin)
        .lerp(pac.rim, 0.52)
        .setY(play.clip.id === "dunk" ? 1.82 : 2.16);
      width = play.passer.origin.distanceTo(pac.rim) + 1.48;
      height = play.clip.id === "dunk" ? 4.48 : 5.55;
      direction.set(-1, 0.32, -0.43);
    } else if (!play.clip.loop) {
      if (!live) direction.set(-1, 0.26, 0.39);
      height = 3.47;
      width = 3.85;
    }
    const size = Math.max(height, width / camera.aspect);
    const radius = Math.min(
      9.75,
      size / (2 * Math.tan((camera.fov * Math.PI) / 360)),
    );
    floor.localToWorld(focus);
    offset.subVectors(camera.position, orbit.target);
    const blend = snap ? 1 : 1 - Math.exp(-dt * 8.7);
    orbit.target.lerp(focus, blend);
    if (!manual) {
      direction.applyQuaternion(floor.quaternion).setLength(radius);
      const oldLength = offset.length();
      offset
        .normalize()
        .lerp(direction.normalize(), blend)
        .setLength(T.MathUtils.lerp(oldLength, radius, blend));
    }
    camera.position.copy(orbit.target).add(offset);
    orbit.update();
    snap = false;
  }
  return {
    frame,
    reset: () => {
      manual = false;
      snap = true;
    },
    snap: () => {
      snap = true;
    },
  };
}

export async function courtStage(
  canvas: HTMLCanvasElement,
  lib: Library,
  count: number,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NeutralToneMapping;
  const scene = new T.Scene();
  scene.background = new T.Color(0x353434);
  const pmrem = new T.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.045).texture;
  scene.environmentIntensity = 0.55;
  room.dispose();
  pmrem.dispose();
  const camera = new T.PerspectiveCamera(39, 1, 0.035, 100);
  const ktx = new KTX2Loader().setWorkerLimit(2).detectSupport(renderer);
  const loader = new GLTFLoader()
    .setKTX2Loader(ktx)
    .setMeshoptDecoder(MeshoptDecoder);
  const load = (name: string) => loader.loadAsync("/" + name + ".glb");
  const first = newLook();
  const [model, portrait, arena] = await Promise.all([
    loadRig(first as number, load),
    load("portrait"),
    load("art/PAC-Court"),
  ]);
  const { floor, ripple } = court(scene, arena);
  const cast = actorLibrary(model.model, model.id, load, false, portrait.scene);
  const team = Array.from({ length: count }, (_, i) =>
    i ? newLook() : first,
  ).map((look) => {
    const actor = cast.make(look, true),
      bones: Record<string, T.Object3D> = {};
    floor.add(actor.scene);
    actor.scene.traverse((o) => {
      if ((o as T.Object3D as T.Bone).isBone) bones[o.name] = o;
    });
    const write = lib.bind(bones);
    return {
      actor,
      dress: () => {
        look = newLook();
      },
      update(pose: Pose) {
        actor.detail(0, look as number);
        write(pose);
        actor.updateBounds(bones as { head: T.Object3D; hips: T.Object3D });
      },
    };
  });
  const ball = basketballMesh();
  floor.add(ball);
  const key = new T.DirectionalLight(0xfff4e7, 2.22);
  key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.bias = -0.00021;
  key.shadow.normalBias = 0.013;
  Object.assign(key.shadow.camera, {
    left: -5.4,
    right: 5.4,
    top: 5.4,
    bottom: -5.4,
    near: 1,
    far: 24,
  });
  const fill = new T.HemisphereLight(0xfffcf6, 0xf1caaa, 0.52);
  scene.add(key, key.target, fill);
  const direction = new T.Vector3(-3.4, 10, 3.3);
  function draw(target: T.Vector3) {
    key.target.position.copy(floor.localToWorld(target));
    key.position.copy(key.target.position).add(direction);
    renderer.render(scene, camera);
  }
  return { renderer, camera, floor, ripple, team, ball, draw };
}

export async function setup(canvas: HTMLCanvasElement, lib: Library) {
  const { renderer, camera, floor, ripple, team, ball, draw } =
    await courtStage(canvas, lib, 2);
  const rig = cameraRig(camera, canvas, floor);
  const axis = new T.Vector3();
  const orientation = new T.Quaternion();
  let lastPlay: Play | null = null;
  const body = new T.Vector3();
  const size = new T.Vector2();
  function render(engine: Basketball, dt: number) {
    const { players, play, clock, clip } = engine;
    for (let i = 0; i < team.length; i++) {
      const player = team[i];
      player.actor.scene.visible = engine.showPartner || i === engine.owner;
      if (player.actor.scene.visible) player.update(players[i]);
    }
    ball.visible = !!clip.ball;
    ball.position.copy(engine.ball);
    const free =
      clock > clip.release!
        ? Math.min(clock - clip.release!, play.flight!.duration)
        : 0;
    axis.set(1, 0, 0).applyAxisAngle(up, play.passer.angle);
    if (play !== lastPlay) {
      if (engine.live && (engine.blendTime || clip.held))
        orientation.copy(ball.quaternion);
      else orientation.identity();
      lastPlay = play;
    }
    const spin = !clip.bounces?.length
      ? 0
      : clip.loop
        ? (Math.PI * 2 * Math.max(1, Math.round(play.events.length / 3))) /
          engine.duration
        : 3.28;
    ball.quaternion
      .setFromAxisAngle(
        axis,
        engine.time * spin - (play.receiver ? 9.6 : 16.5) * free,
      )
      .multiply(orientation);
    const net = clock - clip.release! - play.flight?.score!;
    ripple.value =
      play.flight?.score != null && net > 0 && net < 0.67
        ? Math.sin(net * 22) * Math.exp(-net * 5.1)
        : 0;
    const { clientWidth: w, clientHeight: h } = canvas.parentElement!;
    if (!w || !h) return;
    if (size.x !== w || size.y !== h) {
      size.set(w, h);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = Math.min(
        88,
        Math.max(39, (Math.atan(0.495 / camera.aspect) * 360) / Math.PI),
      );
      camera.updateProjectionMatrix();
      rig.snap();
    }
    rig.frame(engine, dt);
    body.copy(players[engine.owner].root);
    if (engine.showPartner) body.lerp(players[1 - engine.owner].root, 0.5);
    body.setY(0.25);
    draw(body);
  }
  return {
    render,
    start: (fn: (now: number) => void) => renderer.setAnimationLoop(fn),
    reset: rig.reset,
    snap: rig.snap,
    newLooks: () => team.forEach((a) => a.dress()),
  };
}
