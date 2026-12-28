import type { Look } from "./appearance.ts";
import type { Profile } from "./my-account.ts";
import type { chatBox } from "./chat.ts";
import type { programGate } from "./program-gate.ts";
import { Vector3 } from "three";
import { creekTime } from "./build.ts";
import { game, p } from "./game.ts";
import { homeScreen } from "./home.ts";
import { help } from "./key-help.ts";
import { choose, funds, me, remember, signInLink } from "./my-account.ts";
import { $, mouseFirst } from "./page.ts";
import { newPatchNotes } from "./patch-notes.ts";
import { hintLock, resumeLock } from "./pointer-look.ts";
import { mobileGraphics } from "./render-budget.ts";
import { startScreen } from "./start.ts";
import {
  beginSigns,
  beginUploads,
  finishUploads,
  resize,
  surface,
} from "./surface.ts";
import { focus } from "./visibility.ts";
import { compileAll, primeShadows, warmSpawn } from "./warm-up.ts";

interface Options {
  profile: Profile;
  gate: ReturnType<typeof programGate>;
  talk: ReturnType<typeof chatBox>;
  redrawFar: () => void;
}

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
// The player first sees the loading screen, then the home page over the
// campus, then the creator, and then plays.
export function startOpening({ profile, gate, talk, redrawFar }: Options) {
  const { camera, renderer, cast, avatar, pose } = game;
  const eye = camera.position.clone(),
    aim = camera.quaternion.clone(),
    { near } = camera,
    began = performance.now();
  let loading = true,
    ground = false,
    spawnReady = false;
  gate.warming = true;

  function reveal() {
    if (!loading) return;
    loading = false;
    gate.warming = false;
    $("loading").style.opacity = "0";
    setTimeout(() => $("loading").remove(), 400);
  }
  void compileAll().then(() => {
    if (game.screen) primeShadows(redrawFar);
  });

  async function play(name: string, look: Look) {
    choose(name, look);
    void remember();
    warmSpawn(false);
    resumeLock();
    game.screen = () => {};
    await Promise.race([
      Promise.resolve(surface.precompile?.(pose.root)).catch(() => {}),
      pause(2500),
    ]);
    game.screen = null;
    game.network.join(name);
    talk.hint();
    help("walk");
    hintLock();
    // The first frames of the campus show behind the notes.
    await pause(700);
    newPatchNotes();
  }
  function create() {
    if (
      navigator.standalone === undefined &&
      !mouseFirst.matches &&
      document.fullscreenEnabled
    )
      document.documentElement
        .requestFullscreen({ navigationUI: "hide" })
        .catch(() => {});
    reveal();
    resize();
    // The character studio compiles its own shaders first. Then start on
    // the campus behind it.
    warmSpawn(true);
    gate.paused = true;
    setTimeout(() => (gate.paused = false), 1200);
    profile.shown = true;
    game.screen = startScreen(
      profile,
      { renderer, cast, avatar, pose },
      (name, look) => void play(name, look),
      {
        signIn: me.email || funds.trouble ? undefined : signInLink,
      },
    );
  }
  const orbit = homeScreen(new Vector3(p.x, p.y + 8, p.z), create);

  function fitSurface() {
    const scale = loading
      ? 0.2
      : mobileGraphics
        ? surface.scale
        : Math.max(surface.scale, Math.sqrt(5e6 / (innerWidth * innerHeight)));
    if (renderer.domElement.width !== Math.floor(innerWidth * scale))
      renderer.setDrawingBufferSize(innerWidth, innerHeight, scale);
  }
  game.screen = (dt) => {
    fitSurface();
    if (ground) {
      beginSigns();
    } else {
      orbit(dt, camera);
      camera.near = 30;
      camera.updateProjectionMatrix();
    }
    creekTime.value = performance.now() * 0.001;
    game.traffic(dt, p, game.network.clock(), game.network.peers);
    game.walkers(dt, p);
    game.world.sight(mobileGraphics, focus, true);
    beginUploads();
    game.draw(game.scene);
    finishUploads(ground);
    // Only the two views the player sees first need to be ready here.
    // The character studio warms the remaining spawn angles.
    if (loading) {
      if (ground) spawnReady = !gate.held;
      else if ((spawnReady && !gate.held) || performance.now() - began > 4000)
        reveal();
      ground = loading && !ground;
    }
    camera.near = near;
    camera.updateProjectionMatrix();
    camera.position.copy(eye);
    camera.quaternion.copy(aim);
    camera.updateMatrixWorld();
  };
}
