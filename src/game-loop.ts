import type { Reader } from "./types.ts";
import type { bounce } from "./bounce.ts";
import type { startEngine } from "./engine.ts";
import { inCabin, mounting, riding } from "./activity.ts";
import { parkedBikes } from "./bike-model.ts";
import { creekTime, PI } from "./build.ts";
import { campusSound, type Surroundings } from "./campus-sound.ts";
import { advanceSeat } from "./campus-seat.ts";
import { driveNoise, driveSmoke } from "./crash-feel.ts";
import { hitByVehicle, separate } from "./encounters.ts";
import {
  atFence,
  guide,
  steerWork,
  stopFence,
  updateFenceWork,
} from "./fence-work.ts";
import { countFrame, reportStats } from "./frame-meter.ts";
import { activity, boards, game, p } from "./game.ts";
import { shoveNearest, tickGesture, touchNearest } from "./gestures.ts";
import { pacer } from "./graphics.ts";
import { drawHealth, drawHud, due, soon } from "./hud.ts";
import { moveGig, tickGig } from "./gig-work.ts";
import { advanceTap } from "./ion-fare.ts";
import { fenceTick } from "./lot-fence.ts";
import { damp, Player } from "./motion.ts";
import { groundY } from "./ground-height.ts";
import { music } from "./music.ts";
import { brakeToLeave } from "./my-vehicle.ts";
import { readPads, releasePads } from "./pads.ts";
import { panel } from "./panel.ts";
import { phone } from "./phone.ts";
import { heading, look, updateView } from "./player-camera.ts";
import { updatePrompt } from "./prompts.ts";
import { stepBodies } from "./ragdoll.ts";
import { mobileGraphics } from "./render-budget.ts";
import { trainCode } from "./ride-code.ts";
import { beginSigns, beginUploads, finishUploads, resize } from "./surface.ts";
import { notify } from "./toast.ts";
import { quietWorld, tone, worldOutput } from "./tones.ts";
import { recoverySpot } from "./recovery.ts";
import { focus, refreshVisibility } from "./visibility.ts";
import { isIndoors } from "./whereabouts.ts";
import { warmFrame } from "./warm-up.ts";
import { showChauffeur, stepChauffeur } from "./chauffeur.ts";

type Engine = ReturnType<typeof startEngine>;
export interface Loop extends Pick<Engine, "light" | "gate" | "hitch"> {
  wash: ReturnType<typeof bounce>;
  // Each hall updates its detail for the place of the player.
  halls: ((p: Player) => void)[];
  staff: (p: Player, dt: number) => void;
}
type Input = ReturnType<typeof readPads>;

const fixed = 1 / 90;
let loop: Loop,
  last = 0,
  behind = 0,
  listen: ReturnType<typeof campusSound> | undefined,
  surroundings: Surroundings = "outside",
  nextRoom = 0,
  bikeStands: ReturnType<typeof parkedBikes> | undefined;

// A slow game gets fewer pixels when the player stands still, or after ten
// seconds.
let rescaleBy = 0;
const pace = pacer({
  rescale: () => (rescaleBy = performance.now() + 10000),
  relevel: () => notify("Reload the game for faster graphics", 6000),
});

// A menu stops the world only for a player who is standing still. Everyone
// else first lands, brakes or finishes the ride, as others see them do.
function underway() {
  const now = activity();
  if (now === "train" || now === "bus" || now === "lift") return true;
  if (now === "tap" || now === "down") return true;
  return !!(
    p.air ||
    p.hop ||
    p.leap ||
    p.action ||
    p.car?.entry ||
    atFence() ||
    mounting(p) ||
    p.speed > 0.05
  );
}

function acceptPass(reader: Reader) {
  if (reader.item) {
    void game.coffee.contact(reader);
    return;
  }
  if (reader.pac) {
    if (!game.athletics.accept(reader)) return;
    tone(962, 0.158, 0.043);
    notify("WatCard accepted");
    return;
  }
  p.ionPass = true;
  game.world.track.validate(reader);
  tone(1036, 0.28, 0.046);
  notify("U-Pass accepted");
}

function walk(input: Input) {
  const { world, traffic } = game,
    { x, z } = p,
    goal = guide();
  p.step(
    fixed,
    input,
    goal ? Math.atan2(goal[0] - p.x, goal[1] - p.z) - PI : look.yaw,
    world.walls,
  );
  world.track.cross(p, x, z, notify, hitByVehicle);
  traffic.cross(p, x, z);
}

function gesture() {
  if (p.ion || p.bus) return;
  const { walls, group } = game.world,
    kind = p.action;
  if (!tickGesture(p, fixed)) return;
  if (kind === "punch" && touchNearest(p, group.pedestrians!, walls))
    tone(114, 0.097, 0.048, "triangle");
  else if (
    kind === "shove" &&
    shoveNearest(p, group.pedestrians!, walls, 2.2, true)
  )
    tone(130, 0.1, 0.045, "triangle");
}

// Moves the player by one fixed step.
function step(input: Input) {
  const { world, traffic, lifts, doors, athletics, network } = game;
  doors.step(p, fixed, network.peers);
  athletics.step(p, fixed);
  const now = activity();
  if (
    p.seated ||
    (now !== "car" && now !== "board" && now !== "down" && now !== "foot")
  ) {
    p.recover(fixed);
    p.crouching = false;
    p.crouch = damp(p.crouch, 0, 10, fixed);
  }
  switch (now) {
    case "train":
      world.track.step(p, fixed, input, heading());
      break;
    case "bus":
      traffic.step(p, fixed, input, heading());
      break;
    case "lift":
      lifts.moving()!.advance(p, fixed);
      break;
    case "tap":
      advanceTap(p, fixed, groundY, acceptPass);
      break;
    case "seat":
      advanceSeat(p, fixed, input);
      break;
    case "car":
      world.track.ram(p.car!);
      traffic.ram(p.car!);
      world.fleet.step(p, input, fixed);
      break;
    default:
      if (game.basketball.active) p.recover(fixed);
      else walk(input);
  }
  gesture();
  world.fleet.roll(fixed, p);
  stepChauffeur(fixed);
}

function readInput(menu: boolean) {
  const input = readPads();
  if (brakeToLeave() || menu) input.brake = true;
  steerWork(input);
  return input;
}

// The vehicles around the player, for a body that falls in front of them.
function* onRoad() {
  yield* game.world.fleet.nearby(p, 90);
  yield* game.traffic.obstacles();
  const town = game.early("town");
  if (town) yield* town.obstacles();
}
const onlyMe = [p],
  nobody: Player[] = [];

function sounds(dt: number) {
  const out = worldOutput();
  music(p, heading(), out);
  if (!out) return;
  listen ??= campusSound(out);
  if (out.context.currentTime >= nextRoom) {
    nextRoom = out.context.currentTime + 0.16;
    if (p.car || p.seated?.kind === "passenger" || inCabin(p))
      surroundings = p.car?.entry ? "outside" : "cabin";
    else
      surroundings = game.lifts.moving() || isIndoors(p) ? "room" : "outside";
  }
  listen(p, surroundings);
  driveNoise(dt, out, surroundings);
}

function moveWorld(dt: number) {
  const { world, traffic, network } = game,
    clock = network.clock();
  // Evaluate the train once before stepping the passenger in its local
  // frame.
  world.track(dt, p, tone, clock);
  traffic(dt, p, clock, network.peers);
  game.early("town")?.(
    dt,
    p,
    clock,
    game.camera,
    game.world.group.pedestrians ?? [],
  );
  if (network.online()) network.sendBuses(clock, traffic.report(p, clock));
  world.city.update(p.x, p.z);
}

function movePlayer(input: Input) {
  const { world, traffic } = game;
  for (; behind >= fixed; behind -= fixed) step(input);
  loop.hitch.lap("step");
  if (p.ion) world.track.sync(p);
  if (p.bus) look.yaw += traffic.sync(p);
  boards.travel((board, ride) =>
    (ride.code < trainCode ? traffic : world.track).carry(board, ride),
  );
}

// The get-up animation aligns the feet with the fallen body. Check that
// final position, and check again if traffic moved during the animation.
let rising = false;
function recover() {
  if (p.down > Player.riseTime || !!p.down === rising) return;
  rising = !!p.down;
  if (rising) {
    stopFence();
    releasePads();
    p.pushX = p.pushZ = p.vy = 0;
    p.air = false;
    soon();
  }
  const spot = recoverySpot(p, game.world.walls, onRoad());
  if (spot) Object.assign(p, spot);
  else game.world.walls.resolve(p, 0.34);
  game.pose.root.position.set(p.x, p.y, p.z);
}

function act(dt: number) {
  const { world, network, basketball } = game,
    afoot = !riding(p) && !basketball.active;
  stepBodies(dt, {
    walls: world.walls,
    vehicles: onRoad(),
    people: afoot && !p.down ? onlyMe : nobody,
    mine: p.car,
  });
  if (afoot && !p.down) separate(dt);
  drawHealth();
  if (p.car) world.fleet.sync(p.car);
  showChauffeur(dt);
  if (!network.online()) world.fleet.restock(p);
  sounds(dt);
  updateFenceWork(dt);
  fenceTick(dt, p);
  game.signs.tick(p, (spot) => world.fleet.nearby(spot, 8));
  updatePrompt();
  loop.wash(p, dt);
}

function movePeers(dt: number, now: number) {
  const { network, lifts } = game;
  network.tick(dt, now);
  lifts.watch(
    [...network.peers.values()].filter((o) => !o.car),
    dt,
  );
}

function stageCampus(dt: number, now: number) {
  const { world, network, camera, doors, walkers, flock } = game;
  world.fleet.stage(camera.position, now);
  loop.light.headlights(
    camera.position,
    p.car,
    world.fleet.active,
    game.traffic,
  );
  driveSmoke(dt);
  creekTime.value = now * 0.001;
  for (const update of loop.halls) update(p);
  loop.staff(p, dt);
  doors.flush(p);
  world.hGates(p, dt, network.peers);
  world.seagram(p, network.clock());
  walkers(dt, p);
  moveGig(dt);
  flock(dt, p);
}

function play(dt: number, now: number, menu: boolean) {
  const { hitch, light } = loop,
    { world, camera, scene } = game;
  const gap = hitch.begin(now),
    began = performance.now();
  countFrame(now, gap);
  if (rescaleBy && (p.speed < 0.05 || now > rescaleBy)) {
    rescaleBy = 0;
    resize();
  }
  // A full-resolution selection can finish loading after Play.
  game.avatar.detail(0, p.appearance);
  behind += dt;
  const input = readInput(menu);
  game.basketball.tick(input, now);
  moveWorld(dt);
  hitch.lap("world");
  movePlayer(input);
  act(dt);
  hitch.lap("actions");
  movePeers(dt, now);
  hitch.lap("players");
  game.pose(dt);
  recover();
  game.basketball.render(dt, now);
  if (world.bikes)
    (bikeStands ??= parkedBikes(scene, world.bikes))(p, camera.position);
  game.coffee.update(dt);
  updateView(dt, now);
  light.follow(p);
  hitch.lap("camera");
  stageCampus(dt, now);
  hitch.lap("campus");
  if (due(now)) {
    drawHud();
    phone.tick(now);
    tickGig();
    refreshVisibility();
  }
  hitch.lap("hud");
  beginUploads();
  world.sight(mobileGraphics, focus);
  beginSigns();
  hitch.lap("streaming");
  game.draw(scene);
  hitch.lap("render");
  finishUploads();
  hitch.lap("uploads");
  hitch.end(gap);
  pace(gap, performance.now() - began);
  if (import.meta.env.DEV) reportStats(now);
}

function frame(now: number) {
  requestAnimationFrame(frame);
  if (now - last < 11) return;
  const dt = Math.min(0.1, (now - last) * 0.001);
  last = now;
  const { screen, basketball } = game,
    menu = panel.open && !basketball.active;
  const stopped = menu && !underway();
  if (document.hidden || screen || stopped) {
    quietWorld();
    loop.hitch.pause();
  }
  if (document.hidden || (menu && screen)) return;
  if (screen) {
    warmFrame(loop.gate);
    screen(dt);
  } else if (stopped) game.network.tick(dt, now);
  else play(dt, now, menu);
}

export function runLoop(parts: Loop) {
  loop = parts;
  last = performance.now();
  requestAnimationFrame(frame);
}
