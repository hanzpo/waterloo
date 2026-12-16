import type {
  Action,
  Board,
  Campus,
  Car,
  Destination,
  Detail,
  FenceBay,
  Knock,
  Place,
  Reader,
  SceneMesh,
  Store,
} from "./types.ts";
import type { AccountAnswer } from "./account.ts";
import type { LoadedCampus } from "./mobile-campus.ts";
import type { Room } from "./inside.ts";
import type { Peer } from "./multiplayer.ts";
import { clamp } from "./scalar.ts";
import type { installDavisLift } from "./davis-lift.ts";
import type { installEc5Lift } from "./ec5-lift.ts";
import type { libraryLift } from "./library-lift.ts";
import type { driveDoors } from "./door-motion.ts";
import type { World } from "./world.ts";
import { openTextParkingCeiling } from "./open-text-parking-grade.ts";
import { conestogaName } from "./conestoga-floor.ts";
import { scooterGrid } from "./vehicle-grid.ts";
import { boardFleet } from "./board-fleet.ts";
import {
  choices,
  graphics,
  handheld,
  level,
  nextLevel,
  pacer,
  saveGraphics,
  smallShadows,
  viewDistance,
} from "./graphics.ts";
import { amenitiesAt } from "./icon-amenity-floor.ts";
import { lobbyAt, galleryHeight } from "./icon-floor.ts";
import { iconActions } from "./icon-actions.ts";
import { laurierName } from "./laurier.ts";
import { cifLocation, cifCeiling, cifCameraFloor, inCif } from "./cif-floor.ts";
import { uwpCourtRoom } from "./uwp-court-floor.ts";
import { optLocation, optCeiling, optCameraFloor } from "./opt-floor.ts";
import { galleryName, galleryCeiling } from "./clay-glass-floor.ts";
import { brhLocation, brhCeiling } from "./brh-floor.ts";
import { schoolCeiling } from "./park-schoolhouse.ts";
import { perimeterLocation } from "./perimeter-floor.ts";
import { workshopCeiling } from "./park-workshop.ts";
import { ec1Location } from "./ec1-floor.ts";
import { ec2Location } from "./ec2-floor.ts";
import { millarLocation } from "./cmh-floor.ts";
import { towerLocation } from "./uwp-floor.ts";
import { installPoster } from "./dc-poster.ts";
import { serviceLocation } from "./campus-services-plan.ts";
import { villageLocation } from "./village-floor.ts";
import { echLocation } from "./ech-floor.ts";
import { playClaw } from "./claw-machine.ts";
import { wcriLocation } from "./wcri-floor.ts";
import { ev1Name, ev1Ceiling } from "./ev1-floor.ts";
import { ev2Name, ev2Ceiling } from "./ev2-floor.ts";
import { ev3Location } from "./environment-three-floor.ts";
import { counterService } from "./davis-service.ts";
import { readerAt, tapCard, advanceTap } from "./ion-fare.ts";
import { lotBLocation } from "./lot-b.ts";
import { m3Name, m3Ceiling } from "./math-three-floor.ts";
import { pasName, pasCeiling } from "./pas-floor.ts";
import { modernName, modernCeiling } from "./modern-floor.ts";
import { garage } from "./garage.ts";
import { carEffects } from "./car-effects.ts";
import { carSound } from "./car-sound.ts";
import { dentsOf } from "./car-damage.ts";
import { carPoint, topSpeed } from "./driving.ts";
import { needlesName, needlesCeiling } from "./needles-floor.ts";
import { limpBodies, stepBodies } from "./ragdoll.ts";
import { roadTraffic } from "./traffic.ts";
import { transitView } from "./transit-view.ts";
import { trainCode } from "./ride-code.ts";
import { actorLibrary, loadRig } from "./actor-library.ts";
import { loadMoves } from "./moves.ts";
import { savedProfile, saveProfile } from "./appearance.ts";
import { awaitAccount, loadAccount, signInUrl, wallet } from "./account.ts";
import { lazeez } from "./directory.ts";
import { moveLength } from "./pose.ts";
import { startScreen } from "./start.ts";
import { homeScreen } from "./home.ts";
import { chatBox } from "./chat.ts";
import { hitches } from "./telemetry.ts";
import { listShown } from "./shown-children.ts";
import { cacheShadows } from "./shadow-cache.ts";
import { programGate } from "./program-gate.ts";
import { censor } from "./moderation.ts";
import {
  inDetailRange,
  mobileGraphics,
  surfaceScale,
  updateVisibleBranches,
} from "./render-budget.ts";
import { inVestibule } from "./west-plaza-floor.ts";
import { asset } from "./asset.ts";
import { city } from "./city.ts";
import { kingName } from "./king-floor.ts";
import { parkName } from "./park-grade.ts";
import { uptownName } from "./uptown-floor.ts";
import { onCampus } from "./city-plan.ts";
import { shopAt } from "./plaza-floor.ts";
import {
  engineeringCeiling,
  engineeringLocation,
  engineeringOutside,
} from "./engineering.ts";
import { ercLocation } from "./erc-floor.ts";
import { nrbLocation } from "./nrb-floor.ts";
import { gradLocation } from "./grad-floor.ts";
import { lectureLocation } from "./lecture-floor.ts";
import { hageyLocation } from "./hagey-floor.ts";
import { cphLocation } from "./cph-floor.ts";
import { dweLocation } from "./dwe-floor.ts";
import { tcLocation } from "./tatham-floor.ts";
import { schLocation } from "./sch-floor.ts";
import { furnitureDetail } from "./detail.ts";
import { trackOcclusion } from "./occlusion.ts";
import { installCampusLifts } from "./campus-lifts.ts";
import { installLibrary } from "./library.ts";
import {
  libraryLocation,
  closestFloor,
  levels as libraryLevels,
  inWell,
} from "./library-floor.ts";
import { installStudent } from "./student-centre.ts";
import { studentLocation } from "./student-floor.ts";
import { recreation } from "./pac-service.ts";
import { arenaHeight, courtLevel } from "./pac-court-floor.ts";
import { retailRoom } from "./university-retail.ts";
import { universityLocation } from "./avenue-location.ts";
import {
  gatheringName,
  seatNear,
  takeSeat,
  leaveSeat,
  advanceSeat,
} from "./campus-seat.ts";
import { installPAC } from "./pac-hall.ts";
import { pacLocation, pacCeiling } from "./pac-entry.ts";
import { plantBanks } from "./creek-planting.ts";
import { creekTime, prepare, PI, signs, textures } from "./build.ts";
import { installBreak } from "./rock-court.ts";
import { bounce } from "./bounce.ts";
import { qLocation } from "./quantum-floor.ts";
import { scienceLocation } from "./science-floor.ts";
import { fedLocation } from "./federation-floor.ts";
import { healthLocation } from "./health-floor.ts";
import { multiplayer } from "./multiplayer.ts";
import { installDoors } from "./doors.ts";
import { earthHeadroom, earthLocation } from "./earth-floor.ts";
import { physicsLocation } from "./physics-floor.ts";
import { chemistryLabel, inTunnel, wellAt } from "./chemistry-floor.ts";
import { libraryCamera } from "./davis-view.ts";
import { southLocation } from "./h-grade.ts";
import { installSeagram } from "./seagram.ts";
import { installHGates } from "./h-gates.ts";
import { inDavis, davisLocation } from "./davis-floor.ts";
import { installMath } from "./math.ts";
import { upperLabel } from "./math-link.ts";
import { inMath, mcDoors, mathLabel } from "./mc-floor.ts";
import { loadModels } from "./models.ts";
import { loadCampus } from "./mobile-campus.ts";
import { sunDirection, shadowGrid } from "./daylight.ts";
import { installAtmosphere, skyMaps } from "./sky.ts";
import { campusPlan } from "./footprints.ts";
import { dress } from "./set-dressing.ts";
import "./style.css";
import { film, installGrade } from "./film.ts";
import { groundY, Player, delta, damp } from "./motion.ts";
import {
  closeIn,
  lockOn,
  shoveNearest,
  startGesture,
  tickGesture,
  touchNearest,
} from "./gestures.ts";
import { bindStick } from "./touch.ts";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { outdoors, forest } from "./grounds.ts";
import { human, crowd } from "./people.ts";
import { parkedBikes } from "./bike-model.ts";
import { itemWheel } from "./item-wheel.ts";
import { restingSaw, sawSound, sawSpot, sawTime } from "./chainsaw.ts";
import {
  bendDone,
  bendFence,
  pullBars,
  cutFence,
  fenceBayAt,
  fenceById,
  fenceTick,
  mendAll,
  squeeze,
} from "./lot-fence.ts";
import { mendTime } from "./fence-lines.ts";
import { holding } from "./session.ts";
import {
  places,
  entries,
  byId,
  distance,
  scooters,
  arrival,
  counterAction,
  counterArrival,
  firstArrival,
} from "./places.ts";
import { geese } from "./geese.ts";
import { maps } from "./map.ts";
import { room } from "./inside.ts";

const touchUI = matchMedia("(any-pointer: coarse), (max-width: 730px)");
const mouseFirst = matchMedia("(pointer: fine)");
const inSafariTab =
  navigator.standalone === false && !document.fullscreenEnabled;
const $ = (id: string) => document.getElementById(id);
const rideView = transitView();
const p = new Player(),
  panel = $("panel") as HTMLDialogElement,
  canvas = $("game");
let network: ReturnType<typeof multiplayer>,
  mathHall: ReturnType<typeof installMath>,
  libraryHall: {
    update: (p: Player) => void;
    lift: ReturnType<typeof libraryLift>;
  },
  elevators: ReturnType<typeof installCampusLifts>,
  coffee: ReturnType<typeof counterService>,
  interactAtIcon: ReturnType<typeof iconActions>,
  studentHall: (p: Player) => void,
  athletics: ReturnType<typeof installPAC>,
  recreationStaff: ReturnType<typeof recreation>,
  doors: ReturnType<typeof driveDoors>,
  renderer: T.WebGLRenderer,
  uploads: LoadedCampus["uploads"] | undefined,
  precompile: ((group: T.Object3D) => Promise<unknown>) | undefined,
  gate: ReturnType<typeof programGate>,
  renderFrame: ReturnType<typeof film>,
  wash: ReturnType<typeof bounce>,
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  world: World,
  active: World | Room,
  data: Campus,
  map: ReturnType<typeof maps>,
  interior: Place | null = null,
  hemi: T.HemisphereLight,
  sun: T.DirectionalLight,
  farSun: T.DirectionalLight,
  sky: { background: T.CubeTexture; environment: T.CubeTexture },
  pose: ReturnType<typeof human>,
  walkers: ReturnType<typeof crowd>,
  traffic: ReturnType<typeof roadTraffic>,
  flock: ReturnType<typeof geese>;
let yaw: number,
  pitch = 0.022,
  zoom = 5.55,
  cameraDistance = zoom,
  px = 1,
  action = null as { name: string; fn: () => unknown } | null,
  shownAction: string | undefined,
  funds: ReturnType<typeof wallet>,
  myName = "",
  signedIn: string | null | undefined = null,
  unsaved = true,
  studioCast: ReturnType<typeof actorLibrary>,
  respawning = false;
const accountLoad = loadAccount();
async function remember() {
  if (funds.money === null)
    return notify(
      "Your account is not answering. You cannot earn or spend money yet.",
    );
  if (!signedIn || !unsaved) return;
  const error = await funds.save(myName, p.appearance!);
  if (error) notify(error);
}
async function accepted(request: Promise<string | undefined>) {
  const error = await request;
  if (error) notify(error);
  return !error;
}
const pay = (store: string, item: string) => accepted(funds.order(store, item));
function signInLink() {
  if (funds.money !== null)
    sessionStorage.setItem("guestMoney", String(funds.money));
  return signInUrl();
}
// The creator may open before the account answers. A character that the
// player did not change there must not replace the one in the account.
function meetAccount(
  saved: AccountAnswer,
  profile: ReturnType<typeof savedProfile> & { shown?: boolean },
) {
  funds.connect(saved);
  $("save")!.hidden = saved.signedIn;
  if (!saved.signedIn) return;
  signedIn = saved.email;
  if (!saved.profile) unsaved = true;
  else if (!profile.shown) {
    unsaved = true;
    if (saved.profile.name) profile.name = saved.profile.name;
    if (saved.profile.look !== null) {
      profile.look = saved.profile.look;
      profile.fresh = false;
    }
    p.appearance = profile.look!;
  }
  claimItems();
  if (myName) remember();
}
function saveProgress() {
  open("Save your progress");
  const why = document.createElement("p");
  why.textContent = signedIn
    ? "You are signed out. Sign in again to save what you earn."
    : "You are playing as a guest. You lose your money when you close the game. Sign in to keep it.";
  panel.append(why);
  button("Sign in with Google", () => (location.href = signInLink()), true);
  button(signedIn ? "Keep playing" : "Keep playing as a guest", close);
}
const keys = new Set<string>(),
  stick = { x: 0, y: 0, run: false },
  cache = new Map<string, Room>();
let touchCrouch = false,
  touchBrake = false,
  touchLift = false,
  clearPads = () => {},
  standUp = () => {},
  freedAt = -Infinity,
  lockHinted = false,
  helpTimer: ReturnType<typeof setTimeout>,
  orbit: number | null = null,
  lastDrag = 0,
  audio: AudioContext,
  muted = true,
  timer: ReturnType<typeof setTimeout>,
  talk: ReturnType<typeof chatBox>,
  hitch: ReturnType<typeof hitches>,
  lastStep = 0;
function notify(msg: string, time = 2450) {
  msg = msg.replaceAll(" · ", " ");
  clearTimeout(timer);
  $("toast")!.textContent = msg;
  $("toast")!.style.opacity = "1";
  timer = setTimeout(() => ($("toast")!.style.opacity = "0"), time);
}
function tone(f: number, d: number, g = 0.035, wave = "sine") {
  if (!audio || muted) return;
  const o = audio.createOscillator(),
    v = audio.createGain(),
    t = audio.currentTime;
  o.type = wave as OscillatorType;
  o.frequency.value = f;
  v.gain.setValueAtTime(g, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(v);
  v.connect(audio.destination);
  o.start();
  o.stop(t + d);
}
function sound() {
  audio ??= new AudioContext();
  audio.resume();
  muted = !muted;
  $("waves")!.setAttribute(
    "d",
    muted ? "m16 9 6 6m0-6-6 6" : "M15 8q4 4 0 8M18 5q7 7 0 14",
  );
  tone(588, 0.24);
}
function movingLift() {
  return elevators?.moving();
}

// These walk-in buildings share a ceiling limit. Keep the room label and
// both camera adjustments on the same set of floor plans.
function planLocation({ x, z, y }: { x: number; z: number; y: number }) {
  return (
    perimeterLocation(x, z, y) ||
    ec1Location(x, z, y) ||
    ec2Location(x, z, y) ||
    millarLocation(x, z, y) ||
    towerLocation(x, z, y) ||
    uwpCourtRoom(x, z, y) ||
    villageLocation(x, z, y) ||
    echLocation(x, z, y) ||
    ercLocation(x, z, y) ||
    nrbLocation(x, z, y) ||
    gradLocation(x, z, y) ||
    lectureLocation(x, z, y) ||
    hageyLocation(x, z, y) ||
    dweLocation(x, z, y) ||
    tcLocation(x, z, y) ||
    schLocation(x, z, y)
  );
}
function setScene(inside: Place | null) {
  const next = inside && (cache.get(inside.id) ?? room(inside, data));
  stopFence();
  if (p.car || p.board) network?.flush();
  if (p.board) {
    p.board.x = p.x;
    p.board.z = p.z;
    p.board.angle = p.angle;
    p.board.y = p.y;
    if (scooterGrid.has(p.board)) scooterGrid.add(p.board);
  }
  if (p.ion) {
    world.track.leave(p);
    canvas!.style.opacity = "";
  }
  traffic?.leave(p);
  if (p.car) world.fleet.leave(p, true);
  movingLift()?.cancel();
  clearPads();
  if (active !== world) active.group.visible = false;
  interior = inside;
  p.indoor = !!inside;
  if (inside) wearJetpack(false);
  if (inside && !cache.has(inside.id)) {
    if (cache.size >= (mobileGraphics ? 2 : 5)) {
      const oldest = cache.keys().next().value!;
      const { group } = cache.get(oldest)!;
      cache.delete(oldest);
      scene.remove(group);
      group.traverse((o: SceneMesh) => {
        if (!o.isMesh) return;
        if (o.isInstancedMesh) o.dispose();
        if (
          !o.isInstancedMesh ||
          !["BoxGeometry", "CylinderGeometry", "PlaneGeometry"].includes(
            o.geometry.type,
          )
        )
          o.geometry.dispose();
        if (
          (o.material.map as T.CanvasTexture | null)?.isCanvasTexture &&
          !o.isInstancedMesh &&
          o.geometry.type === "PlaneGeometry"
        ) {
          o.material.map!.dispose();
          o.material.dispose();
        }
      });
    }
    cache.set(inside.id, next!);
    scene.add(next!.group);
  }
  active = next || world;
  if (inside)
    active.group.traverse((o: SceneMesh) => {
      if (o.isMesh && o.geometry?.type === "BoxGeometry") o.castShadow = false;
    });
  world.group.visible = !inside;
  if (world.city) world.city.root.visible = !inside;
  active.group.visible = true;
  scene.background = inside ? new T.Color(0xc2cace) : sky.background;
  (scene.fog! as T.FogExp2).density = inside ? 0 : 0.0021;
  hemi.intensity = inside ? 2.5 : 0.2;
  sun.intensity = inside ? 1.45 : 5.6;
  scene.environmentIntensity = inside ? 0.45 : 0.55;
  renderer.toneMappingExposure = inside ? 1.6 : 1.5;
  cameraDistance = inside ? 2.3 : zoom;
}
function travel(place: Destination, exit = false) {
  $("toast")!.style.opacity = "0";
  setScene(null);
  if (place.counter !== undefined) {
    enter(place.host!, place.counter);
    return;
  }
  const view = arrival(place, exit);
  yaw = view.yaw;
  pitch = view.pitch;
  p.place(view.x, view.z, yaw + PI);
  world.walls.resolve(p, 0.33);
  ui = -100;
  proximity();
  hud();
  tone(382, 0.2);
}
function enter(place: Place, counter?: number) {
  setScene(place.walkIn ? null : place);
  ui = -100;
  yaw = place.walkIn ? (place.walkAngle ?? place.angle) : 0;
  pitch = ["DC", "PSE", "E5", "E6"].includes(place.id) ? -0.12 : 0.075;
  const zone = counterAction(active.actions, place, counter!);
  if (zone) {
    const view = counterArrival(zone);
    yaw = view.yaw;
    pitch = 0.036;
    p.place(view.x, view.z, yaw + PI, view.y);
  } else if (place.walkIn)
    p.place(
      ...(place.walkIn as [number, number]),
      yaw + PI,
      place.walkHeight ?? 0,
    );
  else p.place(...((active as Room).start as [number, number]), yaw + PI);
  if (place.tower)
    canvas!.animate([{ opacity: 0.1 }, { opacity: 1 }], {
      duration: 250,
      easing: "ease-out",
    });
  proximity();
  hud();
  $("toast")!.style.opacity = "0";
  tone(262, 0.21);
}
const locked = () => document.pointerLockElement === canvas;
function lock() {
  if ((panel as HTMLDialogElement).open || locked()) return;
  canvas!.requestPointerLock?.()?.catch?.(() => {});
}
function resumeLock() {
  if (mouseFirst.matches) lock();
}
function unlock() {
  if (locked()) document.exitPointerLock();
}
function hintLock() {
  if (lockHinted || choosing || !locked()) return;
  lockHinted = true;
  notify("Press Esc to unlock cursor", 5000);
}
function close() {
  (panel as HTMLDialogElement).close();
  keys.clear();
  resumeLock();
}
function open(title = "") {
  title = title.replaceAll(" · ", " ");
  keys.clear();
  clearPads();
  orbit = null;
  panel.className = "";
  panel.innerHTML =
    '<button id="close" aria-label="Close">×</button>' +
    (title ? "<h2>" + title + "</h2>" : "");
  $("close")!.onclick = close;
  (panel as HTMLDialogElement).showModal();
  unlock();
}
function button(label: string, fn: (() => unknown) | undefined, gold = false) {
  const el = document.createElement("button");
  el.innerHTML = label;
  el.onclick = fn!;
  if (gold) el.className = "gold";
  panel.append(el);
}
function showMap() {
  open();
  map.open(panel as HTMLDialogElement, interior);
}
function pause() {
  open("Paused");
  button("Resume", close, true);
  button("Controls", () => {
    close();
    help(p.car ? "car" : p.board ? "board" : "walk", true);
  });
  button(touchUI.matches ? "Campus map" : "Campus map <b>M</b>", showMap);
  if (touchUI.matches && document.fullscreenEnabled)
    button(
      document.fullscreenElement ? "Exit fullscreen" : "Fullscreen",
      async () => {
        close();
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch {
          notify("Fullscreen is not available");
        }
      },
    );
  else if (inSafariTab)
    button("Fullscreen", () => {
      open("Fullscreen");
      panel.insertAdjacentHTML(
        "beforeend",
        "<p>Tap Share, then Add to Home Screen. Open the game from its new icon.</p>",
      );
    });
  if (touchUI.matches)
    button(muted ? "Turn sound on" : "Turn sound off", () => {
      sound();
      close();
    });
  if (interior)
    button("Return outside", () => {
      travel(interior!, true);
      close();
    });
  network.menu(button);
  button("Edit character", editCharacter);
  button("Settings", settings);
  if (signedIn) {
    const who = document.createElement("p");
    who.className = "account";
    who.textContent = "Signed in as " + signedIn;
    panel.append(who);
    button("Sign out", () => {
      location.href = "/.auth/logout";
    });
  } else if (!funds.trouble)
    button("Sign in to save your progress", saveProgress);
  button("Back to Davis Centre", () => {
    travel(byId.DC);
    close();
  });
  panel.insertAdjacentHTML(
    "beforeend",
    '<p>Made by <a href="https://hanzpo.com" target="_blank" rel="noopener" style="color:inherit">Hanz Po</a></p>' +
      (touchUI.matches
        ? '<p>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" style="color:inherit">OpenStreetMap contributors</a></p>'
        : ""),
  );
}
function settings() {
  open("Settings");
  panel.insertAdjacentHTML(
    "beforeend",
    `<div class="setting"><span>Graphics</span><b></b></div>
<div class="levels" role="group" aria-label="Graphics"></div>
<label class="setting" for="resolution"><span>Resolution</span><output></output></label>
<input id="resolution" type="range" min="50" max="100" step="5">
<label class="setting"><span>Show FPS</span><input type="checkbox"></label>`,
  );
  const row = panel.querySelector(".levels")!,
    actual = panel.querySelector("b")!,
    slider = $("resolution")!,
    shown = panel.querySelector("output")!,
    counter = panel.querySelector<HTMLInputElement>("[type=checkbox]")!;
  const name = (choice: string) => choice[0].toUpperCase() + choice.slice(1);
  for (const choice of choices) {
    const el = document.createElement("button");
    el.textContent = name(choice);
    el.onclick = () => {
      saveGraphics(
        choice === "auto" ? { choice, scale: 1, ownScale: false } : { choice },
      );
      redraw();
      update();
    };
    row.append(el);
  }
  slider.oninput = () => {
    saveGraphics({
      scale: +(slider as HTMLInputElement).value / 100,
      ownScale: true,
    });
    redraw();
    update();
  };
  counter.checked = graphics.fps;
  counter.onchange = () => {
    saveGraphics({ fps: counter.checked });
    $("fps")!.hidden = !graphics.fps;
  };
  button("Reload to apply", reload, true);
  const apply = panel.lastElementChild;
  function update() {
    [...row.children].forEach((el, i) =>
      el.setAttribute("aria-pressed", String(choices[i] === graphics.choice)),
    );
    actual.textContent = graphics.choice === "auto" ? name(nextLevel()) : "";
    (slider as HTMLInputElement).value = String(
      Math.round(graphics.scale * 100),
    );
    shown.textContent = (slider as HTMLInputElement).value + "%";
    (apply as HTMLElement).hidden = nextLevel() === level;
  }
  update();
}
// A new drawing buffer is empty, and the menu may have stopped the frames.
function redraw() {
  resize();
  signs.begin(camera.position);
  renderFrame(scene);
  signs.finish(renderer.initTexture);
}
function reload() {
  if (!signedIn && funds.money !== null)
    sessionStorage.setItem("guestMoney", String(funds.money));
  location.reload();
}
let rescaleBy = 0,
  tally = 0,
  tallied = 0;
const pace = pacer({
  rescale: () => (rescaleBy = performance.now() + 10000),
  relevel: () => notify("Reload the game for faster graphics", 6000),
});
function countFrame(now: number, gap: number) {
  if (!graphics.fps) return;
  if (!gap) {
    tally = 0;
    tallied = now;
    return;
  }
  tally++;
  if (now - tallied < 500) return;
  $("fps")!.textContent = Math.round((tally * 1000) / (now - tallied)) + " FPS";
  tally = 0;
  tallied = now;
}
function buy() {
  if (funds.trouble) return notify(funds.trouble);
  open(lazeez.name);
  panel.insertAdjacentHTML(
    "beforeend",
    "<p>University Plaza &nbsp; / &nbsp; $" +
      funds.money!.toFixed(2) +
      " in your wallet</p>",
  );
  for (const { title: item, cost } of lazeez.menu) {
    button(item + " <b>$" + cost.toFixed(2) + "</b>", async () => {
      close();
      const problem = await funds.lacks(cost);
      if (problem) return notify(problem);
      open("Hot sauce?");
      for (const lines of [0, 2, 4, 8, 12])
        button(lines ? lines + " lines" : "No hot sauce", async () => {
          close();
          if (!(await pay(lazeez.name, item))) return;
          p.boost = 90;
          tone(830, 0.25);
          notify(
            item +
              (lines ? " with " + lines + " lines of hot sauce" : "") +
              ". You run faster for 90 seconds.",
          );
        });
    });
  }
}
function order(store: Store) {
  if (store.kind === "arcade") {
    playClaw(panel, open, tone);
    button("Leave", close);
    return;
  }
  if (store.kind === "desk") {
    open(store.name);
    button("Check in", () => {
      close();
      notify("Checked in at reception");
      tone(612, 0.25);
    });
    button("Leave", close);
    return;
  }
  if (funds.trouble) return notify(funds.trouble);
  open(store.name);
  panel.insertAdjacentHTML(
    "beforeend",
    "<p>$" + funds.money!.toFixed(2) + " in your wallet</p>",
  );
  for (const { title, cost, bread } of store.menu)
    button(title + " <b>$" + cost.toFixed(2) + "</b>", async () => {
      close();
      if (!(await pay(store.name, title))) return;
      if (store.kind !== "retail") p.boost = 60;
      notify(
        bread
          ? "Bought bread for the geese"
          : store.kind === "retail"
            ? "Bought " + title
            : title + ". You run faster for 60 seconds.",
      );
      tone(820, 0.24);
    });
  button("Leave", close);
}
function editCharacter() {
  (panel as HTMLDialogElement).close();
  keys.clear();
  choosing = startScreen(
    { name: myName, look: p.appearance! },
    { renderer, cast: studioCast, avatar, pose },
    (name: string, look: string | number) => {
      choosing = null;
      choose(name, look);
      remember();
      resumeLock();
    },
    { editing: true },
  );
  network.flush();
}
function choose(name: string, look: string | number) {
  const before = savedProfile();
  if (!before.fresh && (before.name !== name || before.look !== look))
    unsaved = true;
  saveProfile(name, look);
  p.appearance = look;
  if (name !== myName && myName) network.rename(name);
  myName = name;
}
function respawn() {
  const { down, state, time, health } = p;
  setScene(null);
  const spawn = firstArrival();
  yaw = spawn.yaw;
  pitch = 0.022;
  p.place(spawn.x, spawn.z, yaw + PI);
  world.walls.resolve(p, 0.33);
  Object.assign(p, { down, state, time, health });
  ui = -100;
  proximity();
  hud();
}
const owned = new Set(JSON.parse(localStorage.getItem("items") || "[]"));
let wheel: ReturnType<typeof itemWheel>,
  engine: { set: (on: boolean, cutting: boolean) => void },
  engineState = "";
function equip(id: string | null) {
  if (id && !owned.has(id)) return;
  p.item = id;
  p.sawing = null;
  tone(id ? 82 : 300, 0.14, 0.04, "triangle");
}
function takeSaw() {
  owned.add("chainsaw");
  localStorage.setItem("items", JSON.stringify([...owned]));
  equip("chainsaw");
  claimItems();
}
// The browser holds an item only until the account has it.
async function claimItems() {
  if (!signedIn || !localStorage.getItem("items")) return;
  if (!(await funds.take("chainsaw"))) localStorage.removeItem("items");
}
// The bay's normal, the player's side of it and the middle of the bay.
function across(bay: { id: string; a: number[]; c: number[]; lot?: number }) {
  const [ax, az] = bay.a,
    dx = bay.c[0] - ax,
    dz = bay.c[1] - az,
    L = Math.hypot(dx, dz);
  const nx = -dz / L,
    nz = dx / L,
    side = (p.x - ax) * nx + (p.z - az) * nz > 0 ? 1 : -1;
  return { nx, nz, side, mx: ax + dx / 2, mz: az + dz / 2 };
}
function startCut(bay: FenceBay) {
  const { nx, nz, side } = across(bay);
  p.sawing = {
    bay,
    side: -side,
    time: 0,
    face: Math.atan2(-nx * side, -nz * side),
  };
}
function startBend(bay: FenceBay) {
  const { nx, nz, side, mx, mz } = across(bay);
  p.bending = {
    bay,
    goal: [mx + nx * side * 0.43, mz + nz * side * 0.43],
    face: Math.atan2(-nx * side, -nz * side),
    time: 0,
    pull: 0,
  };
}
function startSqueeze(bay: FenceBay) {
  const { nx, nz, side, mx, mz } = across(bay);
  squeeze(bay, true);
  p.squeezing = {
    bay,
    goals: [
      [mx + nx * side * 0.45, mz + nz * side * 0.45],
      [mx - nx * side * 0.8, mz - nz * side * 0.8],
    ],
    time: 0,
  };
}
// Where the player is being walked to, if anywhere.
function stopFence() {
  if (p.bending && !p.bending.bay.bent) bendFence(p.bending.bay, 0);
  if (p.squeezing) squeeze(p.squeezing.bay, false);
  p.sawing = p.bending = p.squeezing = p.bars = null;
}
function guide() {
  if (p.squeezing) return p.squeezing.goals[0];
  if (p.bending && !p.bending.pull) return p.bending.goal;
  return null;
}
function pull(dt: number) {
  const bend = p.bending;
  if (bend) {
    const bay = bend.bay;
    if (p.down || p.air || interior || bay.cut || bay.bent || bend.time > 6) {
      if (!bay.bent) bendFence(bay, 0);
      p.bending = p.bars = null;
    } else {
      bend.time += dt;
      if (
        !bend.pull &&
        Math.hypot(p.x - bend.goal[0], p.z - bend.goal[1]) < 0.07
      )
        bend.pull = 0.001;
      if (bend.pull) {
        p.angle += delta(p.angle, bend.face) * Math.min(1, dt * 10);
        p.x = damp(p.x, bend.goal[0], 8, dt);
        p.z = damp(p.z, bend.goal[1], 8, dt);
        pullBars(p, bend, dt);
        if (bend.pull === 1) {
          p.bending = p.bars = null;
          bendDone(bay);
          network.bend(bay.id);
          tone(150, 0.3, 0.04, "triangle");
        }
      }
    }
  }
  const pass = p.squeezing;
  if (pass) {
    pass.time += dt;
    if (Math.hypot(p.x - pass.goals[0][0], p.z - pass.goals[0][1]) < 0.15)
      pass.goals.shift();
    if (!pass.goals.length || pass.time > 5 || p.down || interior) {
      squeeze(pass.bay, false);
      p.squeezing = null;
    }
  }
}
function saw(dt: number) {
  const cut = p.sawing;
  if (cut && cut !== "remote") {
    if (!holding(p) || p.down || p.air || interior || cut.bay.cut)
      p.sawing = null;
    else {
      cut.time += dt;
      p.angle += delta(p.angle, cut.face) * Math.min(1, dt * 10);
      if (cut.time >= sawTime) {
        p.sawing = null;
        cutFence(cut.bay, true, cut.side);
        network.cut(cut.bay.id, cut.side);
        tone(64, 0.5, 0.05, "triangle");
      }
    }
  }
  const state =
    muted || !audio ? "" : holding(p) ? (p.sawing ? "cut" : "idle") : "";
  if (state === engineState) return;
  engineState = state;
  if (state) engine ??= sawSound(audio);
  engine?.set(!!state, state === "cut");
}
let carNoise: ReturnType<typeof carSound>,
  carEffect: ReturnType<typeof carEffects>,
  shake = 0;
function driveNoise(dt: number) {
  if (!audio) return;
  carNoise ??= carSound(audio);
  const own = p.car?.entry?.mode === "in" ? null : p.car;
  carNoise.update(
    dt,
    own,
    world.fleet.moving(),
    camera.position,
    muted || !!interior,
  );
}
function crashed(
  car: Car,
  hit: Pick<Knock, "y" | "z" | "at" | "speed" | "along">,
  own: boolean,
  marks: boolean,
) {
  carEffect.crash(car, hit, marks);
  const bus = traffic.bump(hit, network.clock());
  if (own || (bus && bus === p.bus?.car))
    shake = Math.min(1, shake + Math.max(0, hit.speed - 1.5) / 18);
  if (!audio || muted) return;
  const d = Math.hypot(car.x - camera.position.x, car.z - camera.position.z);
  carNoise?.crash(hit.speed, hit.along, marks && hit.speed > 8, d);
}
// Someone else's car got a new dent. Their game knows the crash, and this one
// shows it from the dent.
function damaged(car: Car, more: number) {
  const d = dentsOf(car.dents).at(-1)!;
  const at = carPoint(car, d.x, d.z);
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  if (Math.hypot(at.x - p.x, at.z - p.z) > 90) return;
  crashed(
    car,
    {
      y: d.y,
      z: d.z,
      at: [at.x, at.z, c * d.nx + s * d.nz, c * d.nz - s * d.nx],
      speed: 2 + more * 0.4,
      along: 0,
    },
    false,
    true,
  );
}
function interact() {
  if (!(panel as HTMLDialogElement).open && action) {
    action.fn();
    proximity();
  }
}
function offer(name: string, fn: () => unknown) {
  action = { name, fn };
}
let reminded = false;
async function study(id: string) {
  const error = await funds.study(id);
  if (error) return notify(error);
  tone(627, 0.3);
  notify(
    signedIn || reminded
      ? "You studied and earned $5"
      : "You earned $5. Sign in to keep it.",
  );
  reminded = true;
}
// Like GTA, asking to get out while moving brakes first and then gets out.
const boards = boardFleet(scooters, scooterGrid);
let stopping: (() => void) | null = null,
  bikeStands: ReturnType<typeof parkedBikes>;
function getOutOfCar() {
  stopping = null;
  if (p.speed >= 0.45) {
    keys.add("autoBrake");
    stopping = getOutOfCar;
  } else if (!exitDriver()) notify("The door is blocked. Park somewhere open.");
  else {
    clearPads();
    tone(117, 0.12, 0.049, "triangle");
  }
}
function getOffLime() {
  stopping = null;
  if (p.speed < 1.5) p.park();
  else {
    keys.add("autoBrake");
    stopping = getOffLime;
  }
}
function horn() {
  tone(392, 0.32, 0.05, "sawtooth");
  tone(466, 0.32, 0.04, "sawtooth");
}
function exitDriver() {
  network.flush();
  return world.fleet.leave(p);
}
function acceptPass(reader: Reader) {
  if (reader.item) return coffee.contact(reader!);
  if (reader.pac) {
    if (athletics.accept(reader)) {
      tone(962, 0.158, 0.043);
      notify("WatCard accepted");
    }
    return;
  }
  p.ionPass = true;
  world.track.validate(reader!);
  tone(1036, 0.28, 0.046);
  notify("U-Pass accepted");
}
const rideOffer = (near: Board): [string, () => void] => [
  near.kind === "bike" ? "Ride bike" : "Ride Lime",
  () => {
    if (!network.ready()) return notify("Connecting to the server");
    p.mount(near);
    if (p.board !== near) return;
    network.flush();
    tone(760, 0.22);
    if (near.kind === "bike" && !near.moved) {
      near.moved = true;
      near.batch!.userData.setParked?.(near.index, false);
    }
  },
];
function proximity() {
  action = null;
  const ride =
    !interior &&
    (world.track.prompt(p, network.peers) || traffic?.prompt(p, network.peers));
  const parkedNear =
    (p.ion || p.bus) &&
    !p.seated &&
    !p.board &&
    !(p.ion ?? p.bus)!.walk &&
    boards.nearest(p, world.bikes);
  const validator = !interior && (athletics.reader(p) || readerAt(p));
  const counter = !interior && coffee?.label();
  let lift:
      | ReturnType<typeof libraryLift>
      | ReturnType<typeof installDavisLift>
      | ReturnType<typeof installEc5Lift>
      | undefined,
    bay: FenceBay | undefined;
  if (p.tap) {
    // Complete the reach before offering a second interaction.
  } else if (
    ride &&
    !(
      parkedNear &&
      Math.hypot(parkedNear.x - p.x, parkedNear.z - p.z) < (ride.gap ?? 0)
    )
  ) {
    offer(ride.label, () => ride.use(notify));
  } else if (p.ion || p.bus) {
    // Only cabin actions apply here, even while beside a platform reader.
    if (parkedNear) offer(...rideOffer(parkedNear));
    else if (
      p.board &&
      !(p.ion ?? p.bus)!.sill! &&
      p.state !== "mount" &&
      p.state !== "dismount"
    )
      offer("Get off", getOffLime);
  } else if (p.seated?.kind === "campus") {
    if (!p.seated.leaving) offer("Stand up", () => leaveSeat(p));
  } else if (seatNear(p)) {
    offer("Sit down", () => takeSeat(p));
  } else if (counter) {
    offer(counter, coffee.interact);
  } else if (validator) {
    offer("Tap WatCard", () =>
      validator.pac ? athletics.tap(p, validator) : tapCard(p, validator),
    );
  } else if (p.car) {
    if (!p.car.entry) offer("Get out", getOutOfCar);
  } else if (movingLift()) {
    // The lift owns the transition until the passenger clears the threshold.
  } else if (!interior && (lift = elevators?.at(p))) {
    // Davis has two stops. Other buildings use the floor chooser.
    if (lift === elevators.cars.davisLift)
      offer("Use elevator to " + lift.at(p)!.toLowerCase(), () =>
        (lift as typeof elevators.cars.davisLift).call(p, tone),
      );
    else
      offer("Use elevator", () =>
        (lift as typeof elevators.cars.libraryLift).call(
          p,
          open,
          button,
          close,
          tone,
        ),
      );
  } else if (p.board) {
    if (p.state !== "mount" && p.state !== "dismount")
      offer("Get off", getOffLime);
  } else if (p.sawing || p.bending || p.squeezing) {
    // The player is busy at the fence.
  } else if (!interior && holding(p) && (bay = fenceBayAt(p.x, p.z, 0.95))) {
    offer("Cut fence", () => startCut(bay!));
  } else if (
    !interior &&
    p.item !== "chainsaw" &&
    Math.hypot(p.x - sawSpot.x, p.z - sawSpot.z) < sawSpot.reach
  ) {
    offer("Pick up chainsaw", takeSaw);
  } else if (
    !interior &&
    !holding(p) &&
    (bay = fenceBayAt(p.x, p.z, 1.1, (b) => b.kind === "steel")) &&
    (!bay.bent ||
      Math.hypot(
        p.x - (bay.a[0] + bay.c[0]) / 2,
        p.z - (bay.a[1] + bay.c[1]) / 2,
      ) < 1.3)
  ) {
    if (bay.bent) offer("Squeeze through", () => startSqueeze(bay!));
    else offer("Bend bars", () => startBend(bay!));
  } else if (interior) {
    if (
      Math.hypot(
        p.x - (active as Room).entrance[0],
        p.z - (active as Room).entrance[1],
      ) < 2.14
    )
      offer("Go outside", () => travel(interior!, true));
    const zone = (active.actions as Action[]).reduce<Action | null>(
      (a, b) => (!a || distance(b, p) < distance(a, p) ? b : a),
      null,
    );
    if (!action && zone && distance(zone, p) < (zone.store ? 2.19 : 3.2))
      offer(zone.name, () => {
        if (zone.store) {
          order(zone.store);
          return;
        }
        study(interior!.id);
      });
  } else if (p.bread && !p.car && flock?.near(p)) {
    offer("Feed geese (" + p.bread + ")", feed);
  } else if (doors.nearby(p)) {
    offer("Open door", () => {
      const key = doors.use(p);
      if (key) network?.openDoor(key);
    });
  } else {
    const place = entries.reduce(
      (a: Place | null, b) =>
        !b.interior || (a && distance(a, p) < distance(b, p)) ? a : b,
      null,
    );
    if (place && distance(place, p) < (place.store ? 2.44 : 3.6))
      offer("Enter " + place.interior, () => enter(place));
    if (!action) interactAtIcon();
    if (!action) {
      let closest = Infinity;
      for (const zone of world.actions) {
        if (zone.coffee) continue;
        if (Math.abs((zone.y ?? 0) - p.y) > 1.9) continue;
        const dist = distance(zone, p);
        if (
          dist >= closest ||
          dist >=
            (zone.reach ?? (zone.store || zone.building === "LZ" ? 2.19 : 3.2))
        )
          continue;
        if (zone.balance && (dist > 1.85 || !inVestibule(p.x, p.z))) continue;
        if (zone.shop && shopAt(p.x, p.z) !== zone.building) continue;
        if (
          zone.building === "CPH" &&
          zone.room &&
          cphLocation(p.x, p.z, p.y) !== zone.room
        )
          continue;
        if (
          zone.building === "DWE" &&
          zone.room &&
          dweLocation(p.x, p.z, p.y) !== zone.room
        )
          continue;
        if (zone.building === "TC") {
          if (zone.room && tcLocation(p.x, p.z, p.y) !== zone.room) continue;
          if (zone.message && (p.z < zone.z - 0.49 || dist > 1.56)) continue;
        }
        if (
          zone.building === "SCH" &&
          zone.room &&
          schLocation(p.x, p.z, p.y) !== zone.room
        )
          continue;
        closest = dist;
        offer(zone.name, () =>
          zone.message
            ? notify(zone.message)
            : zone.balance
              ? notify(
                  funds.trouble ??
                    "Your WatCard has $" + funds.money!.toFixed(2),
                )
              : zone.building === "LZ"
                ? buy()
                : zone.store
                  ? order(zone.store)
                  : study(zone.building!),
        );
      }
    }
    const car = !action && world.fleet.nearest(p);
    if (car)
      offer("Drive " + car.label, () => {
        if (!network.ready()) return notify("Connecting to the server");
        if (world.fleet.enter(p, car)) takeWheel();
      });
    const parked = !action && !interior && traffic?.parked(p, active.walls);
    if (parked)
      offer("Steal " + parked.label, () => {
        if (!network.ready()) return notify("Connecting to the server");
        const others = [...network.everyone.values()].filter(
          (o) => o.zone === "world",
        );
        traffic.take(parked);
        const car = world.fleet.hijack(p, parked!, others);
        if (!car) {
          parked.gone = false;
          return;
        }
        network.stealTraffic(traffic.plan.vehicles.indexOf(parked), car);
        takeWheel();
      });
    const taken = !action && !interior && world.fleet.held(p);
    if (taken)
      offer("Steal " + taken.label, () => {
        if (!network.ready()) return notify("Connecting to the server");
        asked = taken.id;
        network.steal(taken.id);
      });
    const near =
      !action &&
      p.speed <= 3 &&
      !p.air &&
      !p.hop &&
      !p.down &&
      boards.nearest(p, world.bikes);
    if (near) offer(...rideOffer(near));
  }
  const label =
    (action as { name: string } | null)?.name?.replaceAll(" · ", " ") || "";
  $("ride-action")!.hidden = !label;
  $("use")!.hidden = !!(p.ion || p.bus || p.seated) && !label;
  if (shownAction !== label) {
    shownAction = label;
    $("ride-action")!.lastElementChild!.textContent =
      "to " + label.charAt(0).toLowerCase() + label.slice(1);
    const verb = label.split(" ")[0];
    const use = $("use")!;
    (use as HTMLInputElement).disabled =
      !!p.tap || (!!p.board && (!label || verb === "Brake"));
    const name = label
      ? (
          {
            Go: "Exit",
            Take: "Rest",
            Meet: "Meet",
            Work: "Study",
            Order: "Order",
            Pick: "Pick up",
            Brake: p.car ? "Stop" : "Ride",
            Get: p.car ? "Exit" : "Off",
          } as Record<string, string>
        )[verb] || verb
      : p.tap
        ? "Tap"
        : p.board
          ? "Ride"
          : "Wave";
    if (name === "Wave") use.innerHTML = waveIcon;
    else use.textContent = name;
    use.classList.toggle("available", !!label && verb !== "Brake");
    use.setAttribute("aria-label", label || name);
    $("hud")!.classList.toggle("braking", verb === "Brake");
    $("hud")!.classList.toggle("driving", !!p.car);
  }
}
let asked = -1;
function takeWheel() {
  clearPads();
  lastDrag = -Infinity;
  network.flush();
  tone(154, 0.2, 0.032, "triangle");
}
// The server decides who has a vehicle. True if this player had to get off.
function refused(id: number) {
  const riding = p.car?.id === id || p.board?.code === id;
  if (riding || asked === id) notify("Someone else has it");
  asked = -1;
  if (!riding) return false;
  if (p.car) world.fleet.leave(p, true);
  else p.place(p.x, p.z, p.angle, p.y);
  clearPads();
  return true;
}
function yours(id: number) {
  asked = -1;
  if (interior || !world.fleet.snatch(p, world.fleet.cars[id])) return false;
  takeWheel();
  return true;
}
const waveIcon =
  '<svg viewBox="0 0 24 24"><path d="M8 13V6a1.5 1.5 0 0 1 3 0v5V4.5a1.5 1.5 0 0 1 3 0V11V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7c-3 0-4.5-1.5-6-4l-2-3.5a1.5 1.5 0 0 1 2.6-1.5L8 15"/></svg>';
let nextHand = 1,
  choosing: ((dt: number) => void) | null,
  avatar: ReturnType<ReturnType<typeof actorLibrary>["make"]>;
function wave() {
  if (p.ion || p.bus || p.seated || p.board || p.down) return;
  p.waving = 3.5;
  if (interior) return;
  let best: Player | null = null,
    score = 7;
  for (const n of world.group.pedestrians!) {
    const dx = n.x - p.x,
      dz = n.z - p.z,
      d = Math.hypot(dx, dz);
    const facing = (dx * Math.sin(p.angle) + dz * Math.cos(p.angle)) / (d || 1);
    if (d < score && facing > 0.3 && Math.abs(n.y - p.y) < 1) {
      best = n;
      score = d;
    }
  }
  (best as Player | null)?.greet!();
}
function jump() {
  if (p.ion || p.bus || p.tap || movingLift()) return;
  standUp();
  if (p.jump()) tone(200, 0.08, 0.03, "triangle");
}
function wearJetpack(on = !p.jet) {
  if (on === p.jet) return;
  if (
    on &&
    (interior ||
      p.car ||
      p.board ||
      p.seated ||
      p.ion ||
      p.bus ||
      p.tap ||
      p.down ||
      movingLift())
  )
    return;
  if (!on && p.air && !interior) return;
  p.jet = on;
  p.thrust = false;
  $("jump")!.ariaLabel = on ? "Fly" : "Jump";
  if (on) help("jet");
}
let pressing = 0,
  shoveWait = 0;
function separate(dt: number) {
  shoveWait = Math.max(0, shoveWait - dt);
  let leaning = false;
  const push = (o: Player | Peer, r: number) => {
    if (Math.abs(o.y - p.y) > 0.9) return 0;
    const dx = p.x - o.x,
      dz = p.z - o.z,
      d = Math.hypot(dx, dz);
    // Peer positions arrive rounded to millimetres. At the same spawn both
    // clients would push in the same direction on every packet.
    if (d >= r || d < 0.001) return 0;
    p.x = o.x + (dx / d) * r;
    p.z = o.z + (dz / d) * r;
    return Math.sign(dx * Math.cos(o.angle) - dz * Math.sin(o.angle)) || 1;
  };
  let touched = limpBodies.size > 0;
  if (!interior)
    for (const n of world.group.pedestrians!) {
      if (n.range! > 2 || n.down || !n.object?.visible) continue;
      const side = push(n, 0.52);
      if (side) {
        const ahead =
          Math.cos(delta(p.angle, Math.atan2(n.x - p.x, n.z - p.z))) > 0.55;
        if (
          ahead &&
          p.speed > 3 &&
          !shoveWait &&
          !p.action &&
          !p.air &&
          startGesture(p, "barge", side)
        ) {
          shoveWait = 1;
          n.stumble!(side, p, 2.6, false);
          network?.gesture(5 * side);
          tone(150, 0.09, 0.04, "triangle");
        } else if (ahead && p.speed > 0.15) leaning = true;
      }
      touched ||= !!side;
    }
  pressing = leaning ? pressing + dt : 0;
  if (
    pressing > 0.08 &&
    !shoveWait &&
    !p.action &&
    !p.air &&
    startGesture(p, "shove", 1)
  ) {
    pressing = 0;
    shoveWait = 1.4;
    network?.gesture(4);
  }
  const zone = interior?.id || "world";
  for (const peer of network.peers.values())
    if (
      peer.zone === zone &&
      !peer.aboard &&
      peer.pose?.root.visible &&
      peer.state !== "down"
    )
      touched = !!push(peer, 0.55) || touched;
  if (touched) active.walls.resolve(p, 0.31);
}
function struck(knocked: boolean) {
  tone(knocked ? 70 : 120, knocked ? 0.35 : 0.12, 0.06, "triangle");
  if (knocked) notify("Knocked down");
  if (!interior) walkers?.alarm(p.x, p.z, 10);
}
function hitByVehicle(
  from: { x: number; z: number },
  speed: number,
  side: number,
) {
  if (interior || p.ion || p.bus || p.seated || p.car || p.tap || p.down)
    return;
  if (p.board) {
    if (speed <= 4.5) return;
    p.fallOff();
    network?.flush?.();
  }
  if (startGesture(p, "react", side)) network?.gesture(2 * side);
  p.knock(from.x, from.z, 1.6 + speed * 0.45);
  struck(p.hurt(speed > 4.5 ? 100 : 10 + speed * 8));
}
function hitByPedestrian(side: number, from: Player) {
  if (
    interior ||
    p.ion ||
    p.bus ||
    p.seated ||
    p.board ||
    p.car ||
    p.tap ||
    p.down
  )
    return;
  if (startGesture(p, "react", side)) network?.gesture(2 * side);
  p.knock(from.x, from.z, 1.7);
  struck(p.hurt(15));
}
function* onRoad() {
  yield* world.fleet.nearby(p, 90);
  yield* traffic.obstacles();
}
let shownHealth = -1;
function health() {
  const value = Math.ceil(p.health);
  if (value === shownHealth) return;
  shownHealth = value;
  $("health")!.style.setProperty("--hp", String(value / 100));
  $("health")!.classList.toggle("low", value < 30);
}
function feed() {
  if (p.action || p.air || !p.bread) return;
  if (funds.trouble) return notify(funds.trouble);
  if (!startGesture(p, "toss", 1)) return;
  accepted(funds.feed());
  flock.toss(p);
  network?.gesture(3);
}
function punch() {
  if (
    (panel as HTMLDialogElement).open ||
    p.ion ||
    p.bus ||
    p.car ||
    p.tap ||
    holding(p) ||
    movingLift() ||
    !startGesture(p, "punch", nextHand)
  )
    return;
  const zone = interior?.id || "world";
  const target = lockOn(p, [
    ...(interior
      ? []
      : world.group.pedestrians!.filter((n) => n.object?.visible)),
    ...[...network.peers.values()].filter(
      (o) => o.zone === zone && !o.aboard && o.pose?.root.visible,
    ),
  ]);
  if (target) closeIn(p, target);
  network?.gesture(nextHand);
  nextHand *= -1;
}
function changeRideView() {
  if (!p.ion && !p.bus) return;
  rideView.toggle(p);
  $("rideCamera")!.ariaPressed = String(rideView.active);
  canvas!.animate([{ opacity: 0.35 }, { opacity: 1 }], {
    duration: 160,
    easing: "ease-out",
  });
}
function turnView(dx: number, dy: number, now: number) {
  if (rideView.orbit(dx, dy, now)) return;
  yaw += dx;
  pitch = clamp(pitch + dy, -0.58, 0.98);
  lastDrag = now;
}
function controls() {
  $("rideCamera")!.onclick = changeRideView;
  $("sound")!.onclick = sound;
  $("pause")!.onclick = pause;
  $("mini")!.onclick = showMap;
  $("talk")!.onclick = () => talk.open();
  $("strike")!.onpointerdown = (e: PointerEvent) => {
    e.preventDefault();
    punch();
  };
  $("jump")!.onpointerdown = (e: PointerEvent) => {
    e.preventDefault();
    touchLift = true;
    jump();
  };
  $("jump")!.onpointerup =
    $("jump")!.onpointercancel =
    $("jump")!.onpointerleave =
      () => (touchLift = false);
  panel.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  wheel = itemWheel(
    $("hud")!,
    [
      { id: null, name: "Hands", icon: "hand", owned: () => true },
      {
        id: "chainsaw",
        name: "Chainsaw",
        icon: "chainsaw",
        owned: () => owned.has("chainsaw"),
      },
      {
        id: "jetpack",
        name: "Jetpack",
        icon: "jetpack",
        owned: () => p.jet || !interior,
      },
    ],
    (id) => (id === "jetpack" ? wearJetpack() : equip(id)),
    () => p.item ?? null,
  );
  $("items")!.onpointerdown = (e) => {
    e.preventDefault();
    if (wheel.shown) wheel.close(false);
    else if (!(panel as HTMLDialogElement).open) wheel.open();
  };
  addEventListener("keydown", (e) => {
    if (e.code === "Tab" && (e.target as HTMLElement).tagName !== "INPUT") {
      e.preventDefault();
      if (!e.repeat && !choosing && !(panel as HTMLDialogElement).open)
        wheel.open();
      return;
    }
    if (e.repeat || choosing) return;
    if ((panel as HTMLDialogElement).open) {
      if (e.code === "KeyM" && (e.target as HTMLElement).tagName !== "INPUT")
        close();
      return;
    }
    // Use the typed character for / so it also works on the number pad
    // and keyboard layouts where the physical Slash key is something else.
    const slash = e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey;
    if (slash || e.code === "KeyT" || e.code === "Enter") {
      e.preventDefault();
      talk.open();
      return;
    }
    if (e.code === "KeyC" && (p.bus || p.ion)) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      changeRideView();
      return;
    }
    keys.add(e.code);
    switch (e.code) {
      case "KeyF":
        interact();
        break;
      case "KeyE":
        if (p.car && !p.car.entry) horn();
        break;
      case "KeyM":
        showMap();
        break;
      case "Escape":
        e.preventDefault();
        if (!locked() && performance.now() - freedAt > 300) pause();
        break;
      case "KeyV":
        sound();
        break;
      case "KeyR":
        punch();
        break;
      case "KeyG":
        wave();
        break;
      case "KeyJ":
        wearJetpack();
        break;
      case "Space":
        e.preventDefault();
        if (!p.board && !p.car && !p.seated) jump();
        break;
    }
  });
  addEventListener("keyup", (e) => {
    keys.delete(e.code);
    if (e.code === "Tab") wheel.close();
  });
  addEventListener("blur", () => {
    keys.clear();
    wheel.close(false);
    clearPads();
    orbit = null;
  });
  let dragX = 0,
    dragY = 0,
    pressX = 0,
    pressY = 0,
    pressAt = 0;
  canvas!.onpointerdown = (e) => {
    if (e.pointerType === "mouse") {
      if (locked()) return;
      if (!choosing) lock();
    }
    if (orbit !== null) return;
    orbit = e.pointerId;
    pressX = dragX = e.clientX;
    pressY = dragY = e.clientY;
    pressAt = performance.now();
    canvas!.setPointerCapture(orbit!);
  };
  canvas!.onlostpointercapture = () => (orbit = null);
  canvas!.addEventListener("pointerup", (e) => {
    if (
      !canvas!.requestPointerLock &&
      e.pointerType === "mouse" &&
      e.button === 0 &&
      performance.now() - pressAt < 280 &&
      Math.hypot(e.clientX - pressX, e.clientY - pressY) < 6
    )
      punch();
  });
  canvas!.onpointermove = (e) => {
    const mouse = e.pointerType === "mouse";
    if (orbit !== e.pointerId || (mouse && locked())) return;
    const rate = mouse ? 1 : 1.4;
    turnView(
      (dragX - e.clientX) * 0.005 * rate,
      (e.clientY - dragY) * 0.004 * rate,
      performance.now(),
    );
    dragX = e.clientX;
    dragY = e.clientY;
  };
  canvas!.addEventListener("mousedown", (e) => {
    if (!locked()) return;
    if (wheel.shown) wheel.close();
    else if (e.button === 0) punch();
  });
  document.addEventListener("mousemove", (e) => {
    if (!locked() || (!e.movementX && !e.movementY)) return;
    if (wheel.shown) wheel.nudge(e.movementX, e.movementY);
    else
      turnView(-e.movementX * 0.0025, e.movementY * 0.002, performance.now());
  });
  document.addEventListener("pointerlockchange", () => {
    if (!locked()) {
      freedAt = performance.now();
      return;
    }
    if ((panel as HTMLDialogElement).open) return unlock();
    if (orbit !== null && canvas!.hasPointerCapture(orbit))
      canvas!.releasePointerCapture(orbit);
    orbit = null;
    hintLock();
  });
  canvas!.onwheel = (e: WheelEvent) => {
    if (!rideView.scroll(e.deltaY))
      zoom = clamp(zoom + e.deltaY * 0.006, 2.3, 8);
  };
  const resetMove = bindStick($("stick")!, stick);
  const brake = $("brake")!,
    use = $("use")!,
    crouch = $("crouch")!;
  standUp = () => {
    touchCrouch = false;
    crouch.ariaPressed = "false";
  };
  crouch.onpointerdown = (e: PointerEvent) => {
    e.preventDefault();
    touchCrouch = !touchCrouch;
    crouch.ariaPressed = String(touchCrouch);
  };
  let brakeId: number | null = null;
  function liftBrake(e?: PointerEvent) {
    if (e && e.pointerId !== brakeId) return;
    brakeId = null;
    touchBrake = false;
    brake.classList.remove("pressed");
  }
  clearPads = () => {
    resetMove();
    liftBrake();
    standUp();
    touchLift = false;
    orbit = null;
  };
  brake.onpointerdown = (e: PointerEvent) => {
    e.preventDefault();
    if (brakeId !== null) return;
    brakeId = e.pointerId;
    brake.setPointerCapture(e.pointerId);
    touchBrake = true;
    brake.classList.add("pressed");
  };
  brake.onpointerup =
    brake.onpointercancel =
    brake.onlostpointercapture =
      liftBrake;
  use.onpointerdown = (e: PointerEvent) => {
    e.preventDefault();
    if (action) {
      standUp();
      interact();
    } else wave();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      keys.clear();
      clearPads();
      if (p.car) p.car.velocity = 0;
      network?.flush();
    }
  });
  window.addEventListener("orientationchange", clearPads);
  window.addEventListener("contextmenu", (e) => {
    if (touchUI.matches || locked()) e.preventDefault();
  });
}
function resize() {
  if (!innerWidth || !innerHeight) return;
  px = surfaceScale(innerWidth, innerHeight, devicePixelRatio, mobileGraphics);
  const width = Math.floor(innerWidth * px),
    height = Math.floor(innerHeight * px);
  if (
    (canvas! as HTMLCanvasElement).width !== width ||
    (canvas! as HTMLCanvasElement).height !== height
  )
    renderer.setDrawingBufferSize(innerWidth, innerHeight, px);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
const sunOffset = new T.Vector3(...sunDirection);
const lightX = new T.Vector3(sunOffset.z, 0, -sunOffset.x).normalize();
const lightY = sunOffset.clone().cross(lightX).normalize();
let rideY = 0,
  shiftX = 0,
  shiftZ = 0;
function playerView(dt: number, now: number) {
  // While walking up to a car door or climbing in, follow the person, not
  // the car. Swing behind the car once they are mostly seated.
  const boarding = p.car?.entry && p.seatFrame && p.seatBlend < 0.6;
  const driving = !!p.car && !boarding;
  const pace = driving ? Math.min(1, p.speed / topSpeed) : 0;
  rideY =
    driving && Math.abs(rideY - p.y) < 1.5 ? damp(rideY, p.y, 10, dt) : p.y;
  const rate = 1 - Math.exp(-6 * dt);
  shiftX += ((boarding ? p.seatFrame!.elements[12] - p.x : 0) - shiftX) * rate;
  shiftZ += ((boarding ? p.seatFrame!.elements[14] - p.z : 0) - shiftZ) * rate;
  const fx = p.x + shiftX,
    fz = p.z + shiftZ;
  if ((p.board || driving) && now - lastDrag > 1250 && orbit === null) {
    // In a slide the view turns towards where the car goes.
    const { velocity: ahead = 0, slide = 0 } = p.car ?? {};
    const lead = driving && ahead > 4 ? 0.55 * Math.atan2(slide, ahead) : 0;
    yaw +=
      delta(yaw, p.angle + lead + PI) *
      (1 - Math.exp(-(driving ? 5.2 : 4) * dt));
    if (driving) pitch = damp(pitch, 0.302 - 0.07 * pace, 4.5, dt);
  }
  if (
    (p.seated?.kind === "campus" ||
      p.seated?.kind === "ion" ||
      p.seated?.kind === "bus") &&
    !p.seated.leaving &&
    p.seated.t < 1 &&
    orbit === null
  ) {
    yaw += delta(yaw, p.seated.target.angle + PI) * (1 - Math.exp(-5.55 * dt));
    pitch = damp(pitch, 0.165, 6, dt);
  }
  const trip = movingLift()?.camera;
  if (trip) {
    yaw += delta(yaw, trip.heading + PI) * (1 - Math.exp(-12 * dt));
    pitch = damp(pitch, 0.012, 12, dt);
  }
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw),
    cp = Math.cos(pitch);
  const plan = !interior && planLocation(p);
  let d = driving
    ? Math.max(6.9, zoom + 2.2) + 1.7 * pace
    : interior ||
        lobbyAt(p.x, p.z, p.y) ||
        amenitiesAt(p.x, p.z, p.y) ||
        shopAt(p.x, p.z) ||
        retailRoom(p.x, p.z, p.y) ||
        libraryLocation(p.x, p.z, p.y) ||
        pacLocation(p.x, p.z, p.y) ||
        inCif(p.x, p.z) ||
        optLocation(p.x, p.z, p.y) ||
        galleryName(p.x, p.z) ||
        brhLocation(p.x, p.z, p.y) ||
        schoolCeiling(p.x, p.z) !== undefined ||
        workshopCeiling(p.x, p.z, p.y) !== undefined ||
        studentLocation(p.x, p.z, p.y) ||
        upperLabel(p.x, p.z, p.y) ||
        inMath(p.x, p.z) ||
        physicsLocation(p.x, p.z, p.y) ||
        earthLocation(p.x, p.z, p.y) ||
        chemistryLabel(p.x, p.z, p.y) ||
        environmentLocation(p.x, p.z, p.y) ||
        plan ||
        engineeringLocation(p.x, p.z, p.y) ||
        inDavis(p.x, p.z, p.y) ||
        healthLocation(p.x, p.z, p.y) ||
        qLocation(p.x, p.z, p.y) ||
        scienceLocation(p.x, p.z, p.y) ||
        fedLocation(p.x, p.z)
      ? Math.min(2.85, zoom)
      : zoom + (p.board ? 1 : 0);
  for (let t = 0.22; t < d; t += 0.16)
    if (
      active.walls.resolve(
        {
          x: fx + sin * cp * t,
          // Wall height intervals use the occupant's floor. A raised
          // follow camera must stay on the same side of the facade.
          y: p.y,
          overCars: driving,
          z: fz + cos * cp * t,
        },
        0.18,
        true,
      )
    ) {
      d = Math.max(0.21, t - 0.15);
      break;
    }
  cameraDistance = Math.min(d, damp(cameraDistance, d, driving ? 3.2 : 7, dt));
  let r = cameraDistance;
  if (trip) r *= 1 - trip.inside;
  const ty =
    rideY -
    (p.seated?.target ? p.seatBlend * 0.441 : 0) +
    (driving
      ? 1.23
      : 1.23 +
        p.ride * 0.15 -
        (p.crouch ?? 0) * 0.42 +
        Math.max(-pitch, 0) * r);
  pose.avatar.visible = r > 0.69;
  camera.position.set(
    fx + sin * cp * r,
    Math.max(
      (interior ? 0 : groundY(fx + sin * cp * r, fz + cos * cp * r, p.y)) +
        0.35,
      ty +
        (driving
          ? Math.max(1.29 + Math.max(0, 5.94 - r) * 1.045, Math.sin(pitch) * r)
          : Math.sin(pitch) * r),
    ),
    fz + cos * cp * r,
  );
  if (
    !interior &&
    (shopAt(p.x, p.z) ||
      shopAt(camera.position.x, camera.position.z) ||
      retailRoom(p.x, p.z, p.y))
  )
    camera.position.y = Math.min(camera.position.y, p.y + 2.161);
  if (plan) camera.position.y = Math.min(camera.position.y, p.y + 2.387);
  if (!interior && engineeringLocation(p.x, p.z, p.y)) {
    const cam = camera.position;
    cam.y = Math.min(
      cam.y,
      p.y + 2.414,
      engineeringCeiling(cam.x, cam.z, p.y) ?? Infinity,
    );
  }
  if (!interior) {
    const cam = camera.position;
    if (cam.x > -294 && cam.x < -185 && cam.z > -971 && cam.z < -837)
      cam.y = Math.min(cam.y, openTextParkingCeiling(cam.x, cam.z, p.y));
    if (p.x >= -124 && p.x <= 13 && p.z >= 283 && p.z <= 361) {
      const lid =
        ev1Ceiling(cam.x, cam.z, p.y) ?? ev2Ceiling(cam.x, cam.z, p.y);
      if (ev3Location(p.x, p.z, p.y)) cam.y = Math.min(cam.y, p.y + 2.52);
      else if (lid !== undefined && lid > p.y + 1.2)
        cam.y = Math.min(cam.y, lid - 0.12);
    }
    const pasLid = pasCeiling(cam.x, cam.z, p.y);
    if (pasLid !== undefined && pasLid > p.y + 1.2)
      cam.y = Math.min(cam.y, pasLid - 0.12);
    const m3Lid = m3Ceiling(cam.x, cam.z, p.y);
    if (m3Lid !== undefined && m3Lid > p.y + 1.2)
      cam.y = Math.min(cam.y, m3Lid - 0.12);
    const mlLid = modernCeiling(cam.x, cam.z, p.y);
    if (mlLid !== undefined && mlLid > p.y + 1.2)
      cam.y = Math.min(cam.y, mlLid - 0.12);
    const nhLid = needlesCeiling(cam.x, cam.z, p.y);
    if (nhLid !== undefined && nhLid > p.y + 1.2)
      cam.y = Math.min(cam.y, nhLid - 0.12);
    const stands = arenaHeight(cam.x, cam.z, p.y)!;
    if (stands > courtLevel + 0.03 && p.y >= courtLevel - 0.21)
      cam.y = Math.max(cam.y, stands + 1.198);
    const field = cifCameraFloor(cam, p) ?? optCameraFloor(cam.x, cam.z);
    if (field !== undefined) cam.y = Math.max(cam.y, field);
    if (amenitiesAt(p.x, p.z, p.y)) cam.y = Math.min(cam.y, p.y + 2.35);
    if (lobbyAt(cam.x, cam.z, p.y) || lobbyAt(p.x, p.z, p.y)) {
      const floor = p.y > galleryHeight - 0.72 ? galleryHeight : p.y;
      cam.y = Math.min(cam.y, floor + 2.153);
    }
    const roof =
      pacCeiling(cam.x, cam.z, p.y) ??
      cifCeiling(cam.x, cam.z) ??
      optCeiling(cam.x, cam.z, p.y) ??
      schoolCeiling(cam.x, cam.z) ??
      galleryCeiling(cam.x, cam.z) ??
      workshopCeiling(cam.x, cam.z, p.y) ??
      brhCeiling(cam.x, cam.z, p.y);
    if (roof !== undefined)
      camera.position.y = Math.min(camera.position.y, roof);
    const clearance = earthHeadroom(p.x, p.z, p.y);
    if (clearance !== undefined)
      camera.position.y = Math.min(camera.position.y, p.y + clearance);
  }
  if (!interior && chemistryLabel(p.x, p.z, p.y)) {
    const cam = camera.position;
    if (inTunnel(p.x, p.z, p.y)) {
      // A following camera on the lower end of this flight can be
      // underneath the tunnel roof before the player steps down.
      const deck = groundY(cam.x, cam.z, Math.min(-4.5, p.y));
      const rise = deck - p.y;
      // Follow the slope. A horizontal view from the top landing
      // loses the player behind the upper risers as they descend.
      const follow =
        ty + Math.sin(pitch) * r + rise * (rise > 0 ? 0.876 : 0.385);
      cam.y = clamp(follow, deck + 0.657, deck + 2.039);
    } else cam.y = Math.min(cam.y, p.y + (wellAt(p.x, p.z) ? 2.122 : 2.441));
  }
  if (!interior && inDavis(p.x, p.z, p.y)) {
    const cam = camera.position;
    // Stay underneath low suspended fittings, including the low edge of
    // the ramp where the camera may be a step behind the player.
    cam.y = Math.min(
      cam.y,
      p.x < 183.116 && p.z > -84.453 && p.z < -82.056
        ? 7.212
        : p.y + (p.z > -36 ? 2.35 : 2.856),
    );
  }
  if (!interior && !trip && inDavis(p.x, p.z, p.y)) {
    const cam = camera.position;
    libraryCamera(p, cam, ty + Math.sin(pitch) * r);
    if ((cam.x - p.x) ** 2 + (cam.z - p.z) ** 2 < 0.47)
      pose.avatar.visible = false;
  }
  if (!interior && libraryLocation(p.x, p.z, p.y)) {
    const n = closestFloor(p.y);
    const limit =
      inWell(p.x, p.z) >= 0
        ? p.y + 2.337
        : n === 3
          ? 8.774
          : (libraryLevels[n + 1] ?? 34.56) - 0.547;
    camera.position.y = trip
      ? p.y + 1.42 + 0.132 * trip.inside
      : Math.min(camera.position.y, limit);
  }
  if (trip) camera.position.y = p.y + 1.42 + 0.132 * trip.inside;
  if (trip && trip.inside > 0.01) {
    const g = trip.inside;
    camera.lookAt(p.x - g * sin, ty + 0.623 * g, p.z - g * cos);
  } else camera.lookAt(fx, ty, fz);
  shake *= Math.exp(-5.5 * dt);
  if ((driving || p.bus) && shake > 0.01) {
    const t = now * 0.001;
    camera.position.x += 0.16 * shake * Math.sin(t * 71);
    camera.position.y += 0.13 * shake * Math.sin(t * 83 + 1);
    camera.position.z += 0.16 * shake * Math.sin(t * 64 + 2);
    camera.rotateZ(0.022 * shake * Math.sin(t * 57));
  }
  if (p.ion) pose.avatar.visible = world.track.camera(p, camera, yaw, pitch);
  else if (p.bus) pose.avatar.visible = traffic.camera(p, camera, yaw, pitch);
  return trip?.inside ?? 0;
}
function view(dt: number, now: number) {
  const fov = innerWidth < 680 ? 63 : 54;
  const outside = rideView.update(
    p,
    camera,
    active.walls,
    dt,
    now,
    orbit !== null,
    fov,
  );
  const inside = outside ? 0 : playerView(dt, now);
  if (outside) pose.avatar.visible = true;
  if (p.ion) {
    const fade = world.track.fade(p);
    if (fade || canvas!.style.opacity)
      canvas!.style.opacity = fade ? String(1 - fade) : "";
  }
  camera.fov = damp(
    camera.fov,
    outside
      ? rideView.fieldOfView(fov)
      : fov +
          (p.car
            ? 13 * Math.min(1, p.speed / topSpeed) ** 1.3
            : Math.min(p.speed * 0.8, 6)) +
          inside * 18,
    5,
    dt,
  );
  camera.updateProjectionMatrix();
  // Snap in the light's own XY plane so stationary edges keep the same shadow texels.
  const step = (2 * sun.shadow.camera.right) / sun.shadow.mapSize.x;
  const aim = sun.target.position;
  // The still shadows are redrawn each time the light moves, so let the
  // player walk a little way before it follows.
  if (aim.distanceToSquared(p) > 6.25) {
    aim.set(p.x, p.y, p.z);
    const along = aim.dot(lightX),
      up = aim.dot(lightY);
    aim.addScaledVector(lightX, Math.round(along / step) * step - along);
    aim.addScaledVector(lightY, Math.round(up / step) * step - up);
    sun.position.copy(aim).add(sunOffset);
  }
  if (!farSun) return;
  const far = farSun.target.position;
  if (Math.hypot(far.x - p.x, far.z - p.z) > 36) {
    const pitch = (2 * farSun.shadow.camera.right) / farSun.shadow.mapSize.x;
    far.set(p.x, p.y, p.z);
    const along = far.dot(lightX),
      up = far.dot(lightY);
    far.addScaledVector(lightX, Math.round(along / pitch) * pitch - along);
    far.addScaledVector(lightY, Math.round(up / pitch) * pitch - up);
    farSun.position.copy(far).addScaledVector(sunOffset, 5);
    farSun.shadow.needsUpdate = true;
  }
}
let place = "",
  placeTimer: ReturnType<typeof setTimeout>;
const placeSeen = new Map<string, number>();
function announce(text: string) {
  text = text.replaceAll(" · ", " ");
  const now = performance.now();
  if (text !== place) {
    place = text;
    // Location and announcement have different lifetimes. A return
    // trip can reach the same room before the toast cooldown expires.
    $("location")!.dataset.current = text;
    if (now - (placeSeen.get(text) ?? -Infinity) > 30000) {
      $("location")!.textContent = text;
      $("location")!.classList.add("show");
      clearTimeout(placeTimer);
      placeTimer = setTimeout(
        () => $("location")!.classList.remove("show"),
        4000,
      );
    }
  }
  placeSeen.set(text, now);
}
const controlList: Record<string, string[][]> = {
  walk: [
    ["W A S D", "Move"],
    ["Shift", "Run"],
    ["Space", "Jump"],
    ["C", "Crouch or switch transit view"],
    ["F", "Use, enter, exit"],
    ["R Click", "Punch"],
    ["G", "Wave"],
    ["J", "Jetpack"],
    ["Tab", "Items"],
    ["/", "Chat"],
    ["M", "Map"],
    ["Esc", "Unlock cursor or pause"],
  ],
  car: [
    ["W", "Drive"],
    ["S", "Reverse"],
    ["A D", "Steer"],
    ["Space", "Brake"],
    ["E", "Horn"],
    ["F", "Get out"],
  ],
  jet: [
    ["Space", "Fly up"],
    ["W A S D", "Steer"],
    ["J", "Take off jetpack"],
  ],
  board: [
    ["W", "Ride"],
    ["A D", "Steer"],
    ["S", "Brake"],
    ["F", "Get off"],
  ],
};
function help(kind: string, again?: boolean) {
  if (touchUI.matches && kind !== "walk") return;
  const seen: string[] = JSON.parse(
    localStorage.getItem("seenControls") || "[]",
  );
  const box = $("help")!;
  if ((!again && seen.includes(kind)) || box.dataset.kind === kind) return;
  box.dataset.kind = kind;
  box.innerHTML =
    (touchUI.matches
      ? "<p>Slide your left thumb to move. Slide farther to run. Drag anywhere else to look around.</p>"
      : "<dl>" +
        controlList[kind]
          .map(
            ([keys, label]) =>
              "<dt>" +
              keys
                .split(" ")
                .map((k) => "<kbd>" + k + "</kbd>")
                .join("") +
              "</dt><dd>" +
              label +
              "</dd>",
          )
          .join("") +
        "</dl>") +
    (mouseFirst.matches && (canvas as HTMLElement).requestPointerLock
      ? ""
      : "<button>Got it</button>");
  box.hidden = false;
  const done = () => {
    clearTimeout(helpTimer);
    box.hidden = true;
    delete box.dataset.kind;
    if (!seen.includes(kind))
      localStorage.setItem("seenControls", JSON.stringify([...seen, kind]));
  };
  box.querySelector("button")?.addEventListener("click", done);
  clearTimeout(helpTimer);
  helpTimer = setTimeout(done, 15000);
}
function hud() {
  map.tick(rideView.yaw ?? yaw, interior, active);
  const near = places.reduce((a, b) =>
    distance(p, a) < distance(p, b) ? a : b,
  );
  const lobby = !interior && lobbyAt(p.x, p.z, p.y);
  const text =
    interior?.interior ||
    (amenitiesAt(p.x, p.z, p.y) && "ICON amenities") ||
    (lobby &&
      byId[lobby.id].name +
        (p.y >= galleryHeight - 0.1 ? " study lounge" : " lobby")) ||
    world.track.label(p) ||
    traffic?.label(p) ||
    byId[shopAt(p.x, p.z)!]?.name ||
    wcriLocation(p.x, p.z) ||
    (movingLift() && "Elevator to " + movingLift()!.destination) ||
    libraryLocation(p.x, p.z, p.y) ||
    pacLocation(p.x, p.z, p.y) ||
    cifLocation(p.x, p.z) ||
    optLocation(p.x, p.z, p.y) ||
    brhLocation(p.x, p.z, p.y) ||
    studentLocation(p.x, p.z, p.y) ||
    upperLabel(p.x, p.z, p.y) ||
    physicsLocation(p.x, p.z, p.y) ||
    earthLocation(p.x, p.z, p.y) ||
    chemistryLabel(p.x, p.z, p.y) ||
    mathLabel(p.x, p.z, p.y) ||
    qLocation(p.x, p.z, p.y) ||
    scienceLocation(p.x, p.z, p.y) ||
    davisLocation(p.x, p.z, p.y) ||
    healthLocation(p.x, p.z, p.y) ||
    fedLocation(p.x, p.z) ||
    engineeringLocation(p.x, p.z, p.y) ||
    environmentLocation(p.x, p.z, p.y) ||
    planLocation(p) ||
    serviceLocation(p.x, p.z) ||
    southLocation(p.x, p.z) ||
    conestogaName(p.x, p.z) ||
    laurierName(p.x, p.z, p.y) ||
    kingName(p.x, p.z, p.y) ||
    uptownName(p.x, p.z) ||
    parkName(p.x, p.z) ||
    engineeringOutside(p.x, p.z) ||
    lotBLocation(p.x, p.z) ||
    gatheringName(p.x, p.z) ||
    retailRoom(p.x, p.z, p.y) ||
    universityLocation(p.x, p.z) ||
    (mcDoors.some((d) => distance(d, p) < 8) && byId.MC.name) ||
    ((near.store || near.id === "LZ") &&
      distance(p, near) > 3.52 &&
      "University Shops Plaza") ||
    (distance(near, p) < 72
      ? near.name
      : onCampus(p.x, p.z)
        ? "University of Waterloo"
        : "Waterloo");
  announce(text);
  if (p.car) help("car");
  else if (p.board) help("board");
  const speed =
    (p.car?.reverse ? "R  " : "") + Math.round(p.speed * 3.6) + " km/h";
  const rideCamera = $("rideCamera")!;
  rideCamera.hidden = !(p.bus || p.ion);
  if (rideCamera.hidden && rideCamera.ariaPressed === "true")
    rideCamera.ariaPressed = "false";
  const riding = !!(p.board || p.car || p.seated || p.ion || p.bus);
  for (const id of ["jump", "crouch", "items"]) $(id)!.hidden = riding;
  $("strike")!.hidden = riding || !!movingLift() || holding(p);
  $("brake")!.hidden = !(p.board || p.car);
  $("speed")!.hidden = !(p.board || p.car);
  if (p.board || p.car) $("speed")!.textContent = speed;
}
let last = 0,
  acc = 0,
  frames = 0,
  measure = 0,
  ui = 0;
const fixed = 1 / 90;
// Apply the range limits on the first frame, too. Even a single uncapped
// render uploads signs and geometry across the whole campus.
// Range and detail belong to the player. An orbit can move the camera
// sixteen metres without a single step. Cull against the real camera
// separately, and keep the same model and caster through that turn.
const focus = new T.Vector3();
function revealAll(fn: () => void) {
  const shown: SceneMesh[] = [],
    dark: [T.Object3D, boolean][] = [];
  const hidden = (o: SceneMesh) => {
    for (let a = o; a; a = a.parent as SceneMesh) if (!a.visible) return true;
    return false;
  };
  scene.traverse((o) => {
    if ((o as T.Object3D as T.Light).isLight && hidden(o))
      dark.push([o, o.visible]);
  });
  scene.traverse((o) => {
    if (!o.visible) {
      o.visible = true;
      shown.push(o);
    }
  });
  for (const [o] of dark) o.visible = false;
  try {
    fn();
  } finally {
    for (const o of shown) o.visible = false;
    for (const [o, visible] of dark) o.visible = visible;
  }
}
// Most objects share their shaders with others. Compile each look once.
function compileAll() {
  if (!precompile) return Promise.resolve();
  const looks = new T.Group(),
    seen = new Set<string>();
  scene.traverse((o) => {
    if (!o.material) return;
    const { attributes, morphAttributes } = o.geometry,
      key = [
        [o.material].flat().map((m) => m.id),
        Object.entries(attributes).map(([name, a]) => name + a.itemSize),
        Object.entries(morphAttributes).map(([name, a]) => name + a.length),
        o.type,
        o.isSkinnedMesh,
        o.isInstancedMesh,
        (o as unknown as T.BatchedMesh).isBatchedMesh,
        !!(o as unknown as T.InstancedMesh).instanceColor,
        !!(o as unknown as T.InstancedMesh).morphTexture,
        !!(o as { _colorsTexture?: T.Texture })._colorsTexture,
      ].join();
    if (seen.has(key)) return;
    seen.add(key);
    const look: typeof o = Object.create(o);
    look.children = [];
    look.visible = true;
    looks.children.push(look);
  });
  return Promise.resolve(precompile(looks)).catch(() => {});
}
const primer = new T.WebGLRenderTarget(16, 16);
function primeShadows() {
  revealAll(() => {
    const previous = renderer.getRenderTarget(),
      { near, far } = camera;
    camera.near = 0.001;
    camera.far = 0.002;
    camera.updateProjectionMatrix();
    if (farSun) farSun.shadow.needsUpdate = true;
    renderer.setRenderTarget(primer);
    renderer.render(scene, camera);
    renderer.setRenderTarget(previous);
    Object.assign(camera, { near, far }).updateProjectionMatrix();
    if (farSun) farSun.shadow.needsUpdate = true;
  });
}
let ranged: T.Object3D[] = [],
  rangedAmong = -1,
  rangedAge = 0;
function refreshVisibility() {
  focus.set(p.x, p.y + 1.36, p.z);
  world.visibility(focus, mobileGraphics);
  for (const group of world.details!) group(focus, mobileGraphics);
  // Most children have no range of their own. Look for new ones when the
  // group changes, and every two seconds in case one replaced another.
  const { children } = world.group;
  if (children.length !== rangedAmong || ++rangedAge > 20) {
    rangedAmong = children.length;
    rangedAge = 0;
    ranged = children.filter(
      (o) => o.userData.range && !o.userData.perInstance,
    );
  }
  const reach = level === "low" && !p.indoor ? 0.7 : 1;
  for (const o of ranged) o.visible = inDetailRange(o.userData, focus, reach);
}
// Before the player spawns, draw the campus around the spawn point
// off screen in eight directions. The next draw covers the canvas.
// The first steps then reuse these shader pipelines and sign textures.
let warmTurn = 0,
  warmHeld = 0;
const warmAxis = new T.Vector3(0, 1, 0),
  warmView = new T.Quaternion();
function warmSpawn() {
  if (warmTurn >= 600 || !gate) return;
  warmTurn++;
  if (warmTurn % 2) return;
  const turn = (warmTurn / 2) % 8;
  if (turn === 0) {
    if (warmTurn > 16 && !warmHeld) warmTurn = 600;
    warmHeld = 0;
    if (warmTurn >= 600) return;
  }
  warmView.copy(camera.quaternion);
  camera.rotateOnWorldAxis(warmAxis, (turn * PI) / 4);
  camera.updateMatrixWorld();
  uploads?.begin(p, precompile);
  signs.begin(camera.position);
  renderFrame(scene);
  warmHeld += gate.held;
  uploads?.finish();
  signs.finish(renderer.initTexture);
  camera.quaternion.copy(warmView);
  camera.updateMatrixWorld();
}
// A menu stops the world only for a player who is standing still. Everyone
// else first lands, brakes or finishes the ride, as others see them do.
function underway() {
  return (
    p.air ||
    p.hop ||
    p.leap ||
    p.down ||
    p.action ||
    p.tap ||
    p.ion ||
    p.bus ||
    p.car?.entry ||
    p.squeezing ||
    p.bending ||
    p.sawing ||
    p.state === "mount" ||
    p.state === "dismount" ||
    p.speed > 0.05 ||
    movingLift()
  );
}
function frame(now: number) {
  requestAnimationFrame(frame);
  if (now - last < 11) return;
  const dt = Math.min(0.1, (now - last) * 0.001);
  last = now;
  const menu = (panel as HTMLDialogElement).open;
  if (document.hidden || choosing || (menu && !underway())) hitch?.pause();
  if (document.hidden || (menu && choosing)) return;
  if (choosing) {
    warmSpawn();
    return choosing(dt);
  }
  if (menu && !underway()) {
    network.tick(dt, now);
    return;
  }
  const gap = hitch.begin(now),
    began = performance.now();
  countFrame(now, gap);
  if (rescaleBy && (p.speed < 0.05 || now > rescaleBy)) {
    rescaleBy = 0;
    resize();
  }
  // A full-resolution selection can finish loading after Play.
  avatar.detail(0, p.appearance);
  if (stick.run && touchCrouch) standUp();
  acc += dt;
  const down = (a: string, b?: string) => +(keys.has(a) || keys.has(b!));
  if (stopping && !p.car && !p.board) stopping = null;
  if (stopping) stopping();
  if (p.speed < 0.1) keys.delete("autoBrake");
  const goal = guide(),
    still = !!p.sawing || !!p.bending?.pull || !!goal;
  const input = {
    x: still
      ? 0
      : stick.x + down("KeyD", "ArrowRight") - down("KeyA", "ArrowLeft"),
    y: goal
      ? Math.max(
          0.35,
          Math.min(1, Math.hypot(goal[0] - p.x, goal[1] - p.z) * 3),
        )
      : still
        ? 0
        : stick.y + down("KeyW", "ArrowUp") - down("KeyS", "ArrowDown"),
    run: !still && (stick.run || down("ShiftLeft", "ShiftRight")),
    crouch: !!p.squeezing || (!still && (touchCrouch || down("KeyC"))),
    brake: menu || touchBrake || down("Space", "autoBrake"),
    up: touchLift || down("Space", "Space"),
  };
  // Evaluate the train once before stepping the passenger in its local frame.
  if (!interior) world.track(dt, p, tone, network.clock());
  if (!interior) {
    const clock = network.clock();
    traffic(dt, p, clock, network.peers);
    if (network.online()) network.sendBuses(clock, traffic.report(p, clock));
  }
  if (!interior) world.city.update(p.x, p.z);
  hitch.lap("world");
  while (acc >= fixed) {
    if (!interior) {
      doors.step(p, fixed, network.peers);
      athletics.step(p, fixed);
    }
    const lift = movingLift();
    if (p.ion || p.bus || lift || p.tap || p.seated) {
      p.recover(fixed);
      p.crouching = false;
      p.crouch = damp(p.crouch, 0, 10, fixed);
    }
    if (p.ion) world.track.step(p, fixed, input, rideView.yaw ?? yaw);
    else if (p.bus) traffic.step(p, fixed, input, rideView.yaw ?? yaw);
    else if (lift) lift.advance(p, fixed);
    else if (p.tap) advanceTap(p, fixed, groundY, acceptPass);
    else if (p.seated?.kind === "campus") advanceSeat(p, fixed, input);
    else if (p.car) {
      world.track.ram(p.car);
      traffic.ram(p.car);
      world.fleet.step(
        p,
        input as { x: number; y: number; brake?: boolean },
        fixed,
      );
    } else {
      const x = p.x,
        z = p.z;
      const to = guide();
      p.step(
        fixed,
        input,
        to ? Math.atan2(to[0] - p.x, to[1] - p.z) - PI : yaw,
        active.walls,
        !!interior,
      );
      if (!interior) {
        world.track.cross(p, x, z, notify, hitByVehicle);
        traffic.cross(p, x, z);
      }
    }
    const kind = p.action;
    if (!p.ion && !p.bus && tickGesture(p, fixed) && !interior) {
      if (
        kind === "punch" &&
        touchNearest(p, world.group.pedestrians!, world.walls)
      )
        tone(114, 0.097, 0.048, "triangle");
      else if (
        kind === "shove" &&
        shoveNearest(p, world.group.pedestrians!, world.walls, 2.2, true)
      )
        tone(130, 0.1, 0.045, "triangle");
    }
    if (!interior) world.fleet.roll(fixed, p);
    acc -= fixed;
  }
  hitch.lap("step");
  if (p.ion) world.track.sync(p);
  if (p.bus) yaw += traffic.sync(p);
  if (!interior)
    boards.travel((board, ride) =>
      (ride.code < trainCode ? traffic : world.track).carry(board, ride),
    );
  if (!p.down) respawning = false;
  else if (!respawning && p.down <= moveLength.get_up) {
    respawning = true;
    respawn();
  }
  const afoot = !p.ion && !p.bus && !p.car && !p.board && !p.seated;
  stepBodies(dt, {
    walls: active.walls,
    indoor: !!interior,
    vehicles: interior ? [] : onRoad(),
    people: afoot && !p.down ? [p] : [],
    mine: p.car!,
  });
  if (afoot) separate(dt);
  health();
  if (p.car) world.fleet.sync(p.car);
  if (!network.online()) world.fleet.restock(p);
  if (
    !p.board &&
    !p.seated &&
    p.speed > 0.2 &&
    Math.floor(p.stride * 2) !== lastStep
  ) {
    lastStep = Math.floor(p.stride * 2);
    tone(90 + Math.random() * 18, 0.096, 0.052, "triangle");
  }
  saw(dt);
  driveNoise(dt);
  pull(dt);
  fenceTick(dt, (interior ? null : p)!);
  proximity();
  wash(p, interior, dt);
  hitch.lap("actions");
  network.tick(dt, now);
  if (!interior)
    elevators?.watch(
      [...network.peers.values()].filter((o) => o.zone === "world" && !o.car),
      dt,
    );
  hitch.lap("players");
  pose(dt);
  if (world.bikes)
    (bikeStands ??= parkedBikes(scene, world.bikes))(p, camera.position);
  coffee.update(dt);
  view(dt, now);
  hitch.lap("camera");
  if (!interior) {
    world.fleet.stage(camera.position, now);
    carEffect.update(dt, world.fleet.moving(), camera.position);
    creekTime.value = now * 0.001;
    mathHall(p);
    libraryHall.update(p);
    studentHall(p);
    athletics.update(p);
    recreationStaff(p, dt);
    doors.flush(p);
    world.hGates(p, dt, network.peers);
    world.seagram(p, network.clock());
    walkers(dt, p);
    flock(dt, p);
  }
  hitch.lap("campus");
  if (now - ui > 100) {
    ui = now;
    hud();
    if (!interior) refreshVisibility();
  }
  hitch.lap("hud");
  if (!interior) {
    uploads?.begin(p, precompile);
    world.sight(mobileGraphics, focus);
  }
  signs.begin(camera.position);
  hitch.lap("streaming");
  renderFrame(scene);
  hitch.lap("render");
  uploads?.finish();
  signs.finish(renderer.initTexture);
  hitch.lap("uploads");
  hitch.end(gap);
  pace(gap, performance.now() - began);
  if (!import.meta.env.DEV) return;
  measure += dt;
  frames++;
  if (measure > 2) {
    const fps = frames / measure;
    window.stats = {
      fps,
      px,
      calls: renderer.info.render.calls,
      tris: renderer.info.render.triangles,
      state: p.state,
      x: p.x,
      y: p.y,
      z: p.z,
    };
    frames = measure = 0;
  }
}
async function init() {
  renderer = new T.WebGLRenderer({
    canvas: canvas as HTMLCanvasElement,
    antialias: mobileGraphics && (handheld || level !== "low"),
    // Keep the depth interval usable across the parking aisles. Three
    // falls back to the conventional projection without EXT_clip_control.
    reversedDepthBuffer: !mobileGraphics,
    powerPreference: "high-performance",
  });
  // Each check waits for the GPU process to finish every pipeline it has
  // queued, which turns a background shader build into a frozen frame.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  scene = new T.Scene();
  installAtmosphere();
  installGrade();
  scene.fog = new T.FogExp2(0xffffff, 0.0021);
  camera = new T.PerspectiveCamera(54, 1, 0.16, viewDistance);
  resize();
  addEventListener("resize", resize);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.CustomToneMapping;
  renderer.toneMappingExposure = 1.5;
  hemi = new T.HemisphereLight(0xb6d2ff, 0x8a7a66, 0.2);
  sun = new T.DirectionalLight(0xffd49d, 5.6);
  camera.layers.enable(2);
  sun.shadow.camera.layers.enable(1);
  sun.castShadow = true;
  const { span, resolution } = smallShadows ?? shadowGrid(mobileGraphics);
  Object.assign(sun.shadow.camera, {
    left: -span,
    right: span,
    top: span,
    bottom: -span,
    near: 0.5,
    far: mobileGraphics ? 129 : 165,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(resolution, resolution);
  sun.shadow.normalBias = 0.023;
  sun.shadow.radius = 2.15;
  sun.shadow.bias = -0.00015;
  sun.position.copy(sunOffset);
  scene.add(hemi, sun, sun.target);
  if (!mobileGraphics) {
    farSun = new T.DirectionalLight(0xffffff, 0);
    farSun.castShadow = true;
    farSun.shadow.autoUpdate = false;
    farSun.shadow.camera.layers.set(1);
    Object.assign(farSun.shadow.camera, {
      left: -170,
      right: 170,
      top: 170,
      bottom: -170,
      near: 120,
      far: 560,
    });
    farSun.shadow.camera.updateProjectionMatrix();
    farSun.shadow.mapSize.set(2048, 2048);
    farSun.shadow.bias = -0.0004;
    farSun.shadow.normalBias = 0.09;
    farSun.shadow.radius = 1.6;
    farSun.target.position.set(1e5, 0, 0);
    scene.add(farSun, farSun.target);
  }
  sky = skyMaps(renderer, mobileGraphics);
  const ktx = new KTX2Loader().setWorkerLimit(2).detectSupport(renderer);
  const loader = new GLTFLoader()
    .setKTX2Loader(ktx)
    .setMeshoptDecoder(MeshoptDecoder);
  prepare();
  renderFrame = film(renderer, camera, mobileGraphics);
  listShown(renderer, scene);
  gate = programGate(renderer, scene, [sun, farSun].filter(Boolean));
  cacheShadows(renderer, sun, gate);
  hitch = hitches(renderer, () => ({
    build: import.meta.url.split("/").pop(),
    graphics: level,
    scale: graphics.scale,
    zone: interior?.id || "world",
    at: [Math.round(p.x), Math.round(p.z), Math.round(p.y ?? 0)],
    mode: p.car
      ? "car"
      : p.board
        ? "board"
        : p.ion
          ? "train"
          : p.bus
            ? "bus"
            : "foot",
    players: network?.peers.size ?? 0,
    shown: [...(network?.peers.values() ?? [])].filter(
      (o) => o.pose?.root.visible,
    ).length,
  }));
  if (renderFrame.prepare)
    precompile = (group) => renderFrame.prepare!(group, scene);
  let done = 0;
  const load = (name: string) =>
    loader.loadAsync(asset("/" + name + ".glb")).then((o) => {
      const progress = Math.min(100, ++done * 14 + 12);
      $("progress")!.style.setProperty("--p", progress + "%");
      return o;
    });
  const spawn = firstArrival();
  const profile = savedProfile();
  const saved = await accountLoad;
  funds = wallet(
    ({ money, bread, items }) => {
      $("cash")!.textContent = money === null ? "$--" : "$" + money.toFixed(2);
      p.bread = bread;
      for (const item of items) owned.add(item);
    },
    () => ($("save")!.hidden = false),
    notify,
  );
  $("save")!.onclick = saveProgress;
  p.appearance = profile.look!;
  if (saved) meetAccount(saved, profile);
  else {
    unsaved = false;
    awaitAccount().then((late) => meetAccount(late, profile));
  }
  const [geo, campus, rig, moves, portrait, lime, ...trees] = await Promise.all(
    [
      fetch(asset("/campus.json")).then((r): Promise<Campus> => r.json()),
      window.DecompressionStream
        ? loadCampus(loader, spawn, mobileGraphics, p)
        : loadModels(loader).then(
            (
              buildings,
            ): Partial<LoadedCampus> & Pick<LoadedCampus, "buildings"> => ({
              buildings,
            }),
          ),
      loadRig(p.appearance as number, load),
      loadMoves(asset("/anim/moves.json")),
      load("portrait").catch((error: unknown) => {
        console.warn("Using basic characters until portraits load", error);
        return null;
      }),
      load("art/lime-v1"),
      ...["sugar-maple", "silver-birch", "norway-spruce", "art/Willow"].map(
        load,
      ),
      document.fonts.ready,
    ],
  );
  rig.model.animations.push(...Object.values(moves));
  data = campusPlan(geo);
  scene.environment = sky.environment;
  world = outdoors(data, { city: true });
  scene.add(restingSaw((x: number, z: number) => groundY(x, z, 20)));
  installBreak(world, loader);
  const train = world.track.load(loader).catch((error: unknown) => {
    console.error("ION vehicle unavailable", error);
  });
  world.fleet = garage(world, textures.contact, mobileGraphics);
  world.city = city(scene, world.walls, { mobile: mobileGraphics, trees });
  (world.details ??= []).push(world.city.detail as Detail);
  world.traffic = traffic = roadTraffic(world, {
    mobile: mobileGraphics,
    tone,
    hit: hitByVehicle,
    alarm: (x: number, z: number) => walkers?.alarm(x, z, 12),
  });
  mathHall = installMath(
    world,
    () => loader.loadAsync(asset("/art/comfy-chair.glb")),
    (chairs) => wash?.register(chairs),
  );
  libraryHall = installLibrary(world);
  elevators = installCampusLifts(world, libraryHall);
  world.hGates = installHGates(world);
  world.seagram = installSeagram(world);
  studentHall = installStudent(world);
  athletics = installPAC(world);
  doors = installDoors(world);
  installPoster(world, asset("/art/dc-poster.webp"));
  const { buildings } = campus;
  uploads = campus.uploads;
  if (uploads) scene.add(uploads.group);
  world.group.add(...buildings);
  if (campus.cache) (world.details ??= []).push(() => campus.cache!.step(p));
  world.sight = trackOcclusion(renderer, camera, buildings);
  active = world;
  scene.add(world.group);
  furnitureDetail(world);
  forest(world, data, trees);
  const furniture = Promise.all(
    ["city-bicycle", "family-sedan-v1", "suv-v1", "hazel-shrub"].map((id) =>
      loader.loadAsync(asset("/art/" + id + ".glb")),
    ),
  );
  furniture
    .then((models) => {
      dress(world, models);
      boards.bikes(world.bikes);
      precompile?.(world.fleet.cabins)?.catch?.(() => {});
      traffic.models(models[1], models[2]);
    })
    .catch(console.error);
  Promise.all([
    furniture,
    ...[
      "common-reed",
      "sedge-tuft",
      "wildflower-patch",
      "bilberry-bush",
      "limestone-rock-small",
    ].map((id) => loader.loadAsync(asset("/art/" + id + ".glb"))),
  ])
    .then(([models, ...herbs]) => plantBanks(world, [...herbs, models[3]]))
    .catch(console.error);
  flock = geese(world, tone);
  const cast = actorLibrary(
    rig.model,
    rig.id,
    (id) => loader.loadAsync(asset("/" + id + ".glb")),
    mobileGraphics,
    portrait?.scene,
    lime,
  );
  carEffect = carEffects(scene, mobileGraphics);
  traffic.struck = (car) => {
    const others = [...network.everyone.values()].filter(
      (o) => o.zone === "world",
    );
    traffic.take(car);
    const mine = world.fleet.swap(p, car, others);
    if (mine) network.stealTraffic(traffic.plan.vehicles.indexOf(car), mine);
    else car.gone = false;
    return mine;
  };
  Object.assign(world.fleet.on, {
    crash: crashed,
    damaged,
    dent: (...args: Parameters<typeof network.dent>) => network.dent(...args),
    shunt: (car: Car) => network.shunt(car),
    hit: (...args: Parameters<typeof network.hit>) => network.hit(...args),
  });
  network = multiplayer({
    scene,
    cast,
    player: p,
    fleet: world.fleet,
    boards,
    buses: traffic.share,
    zone: () => interior?.id || "world",
    walls: () => active.walls,
    paused: () => document.hidden || !!choosing,
    carry: (peer, ride) =>
      (ride.code < trainCode ? traffic : world.track).carry(peer, ride),
    on: {
      joined() {
        stopFence();
        mendAll();
      },
      door: doors.use,
      struck,
      chat: (name, text, mine) => talk.add(name, text, mine),
      notice: (text) => talk.event(text),
      fence(id, side, age, late, mode) {
        if (age >= mendTime) return;
        if (mode === "bend") bendDone(fenceById(id)!, !late, mendTime - age);
        else cutFence(fenceById(id), true, side, !late, mendTime - age);
      },
      traffic(i) {
        const car = traffic.plan.vehicles[i];
        if (car?.kind === "car" && car.mesh && !car.gone) traffic.take(car);
      },
      refused,
      yours,
      stolen(name, id) {
        if (p.car?.id !== id) return;
        world.fleet.leave(p, true);
        clearPads();
        notify(censor(name) + " stole your car");
      },
    },
  });
  talk = chatBox({
    say: network.say,
    notify,
    stop: () => {
      keys.clear();
      clearPads();
      unlock();
    },
    resume: resumeLock,
  });
  $("party")!.onclick = pause;
  avatar = cast.make(p.appearance, true);
  studioCast = cast;
  pose = human(scene, avatar, p, scooters, camera);
  wash = bounce(scene);
  cast.bind(wash.register, precompile!);
  traffic.loadBuses(loader, cast).catch((error: unknown) => {
    console.error("GRT vehicle unavailable", error);
  });
  recreationStaff = recreation(world, loader, cast, wash.register);
  coffee = counterService({
    world,
    loader,
    cast,
    p,
    open,
    panel,
    button,
    close,
    tone,
    notify,
    balance: () => funds.money!,
    trouble: () => funds.trouble,
    lacks: funds.lacks,
    pay: (item: string) => accepted(funds.buyCoffee(item)),
    waiting: () => funds.coffee,
    collect: () => accepted(funds.collect()),
    light: wash.register,
  });
  cast.preload();
  campus.bind?.(wash.register);
  interactAtIcon = iconActions({
    p,
    open,
    close,
    button,
    enter,
    lobbies: world.icon,
    study,
    offer,
  });
  map = maps(
    data,
    p,
    travel,
    close,
    notify,
    network.everyone,
    world.actions,
    campus.cache?.previewPlace,
    world.track.lines,
    world.city,
    traffic.routes,
  );
  setScene(null);
  $("fps")!.hidden = !graphics.fps;
  yaw = spawn.yaw;
  p.place(spawn.x, spawn.z, yaw + PI);
  active.walls.resolve(p, 0.31);
  controls();
  hud();
  pose(0);
  view(0.016, performance.now());
  mathHall(p);
  libraryHall.update(p);
  studentHall(p);
  athletics.update(p);
  doors.flush(p);
  walkers = crowd(
    world.group,
    cast,
    p,
    mobileGraphics,
    world.walls,
    hitByPedestrian,
    {
      camera,
      light: wash.register,
      paths: data.paths,
      buildings: data.buildings,
      trips: world.track.trips,
      clock: network.clock,
      openDoor: (n) => !interior && doors.use(n),
    },
  );
  refreshVisibility();
  world.sight(mobileGraphics, focus);
  await train;
  world.group.updateMatrixWorld = updateVisibleBranches;
  world.city.root.updateMatrixWorld = updateVisibleBranches;
  world.track(0, p, tone, network.clock());
  signs.begin(camera.position);
  renderFrame(scene);
  uploads?.finish();
  signs.finish(renderer.initTexture);
  const eye = camera.position.clone(),
    aim = camera.quaternion.clone();
  const began = performance.now();
  let shown = false,
    compiled = false,
    turn = 0,
    missed = 0;
  const reveal = () => {
    if (shown) return;
    shown = true;
    $("loading")!.style.opacity = "0";
    setTimeout(() => $("loading")!.remove(), 400);
  };
  // The loading screen covers this work. A shader that links later makes
  // the surfaces that use its material blink.
  warmTurn = 600;
  compileAll().then(() => {
    primeShadows();
    compiled = true;
    turn = missed = 0;
  });
  const orbit = homeScreen(new T.Vector3(p.x, p.y + 8, p.z), () => {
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
    warmTurn = 0;
    if (gate) gate.paused = true;
    setTimeout(() => gate && (gate.paused = false), 1200);
    profile.shown = true;
    choosing = startScreen(
      profile as Parameters<typeof startScreen>[0],
      { renderer, cast, avatar, pose },
      (name: string, look: string | number) => {
        choose(name, look);
        remember();
        warmTurn = 600;
        resumeLock();
        choosing = () => {};
        Promise.race([
          Promise.resolve(precompile?.(pose.root)).catch(() => {}),
          new Promise((done) => setTimeout(done, 2500)),
        ]).then(() => {
          choosing = null;
          network.join(name);
          talk.hint();
          help("walk");
          hintLock();
        });
      },
      { signIn: (signedIn || funds.trouble ? null : signInLink)! },
    );
  });
  const near = camera.near;
  choosing = (dt: number) => {
    const sharp = !shown
      ? 0.2
      : mobileGraphics
        ? px
        : Math.max(px, Math.sqrt(5e6 / (innerWidth * innerHeight)));
    if ((canvas! as HTMLCanvasElement).width !== Math.floor(innerWidth * sharp))
      renderer.setDrawingBufferSize(innerWidth, innerHeight, sharp);
    // Behind the loading screen, draw 16 sides of the orbit and 8 views
    // from the spawn point until nothing waits for a shader.
    const ground = !shown && turn % 24 > 15;
    if (ground) {
      camera.rotateOnWorldAxis(warmAxis, (turn * PI) / 4);
      camera.updateMatrixWorld();
      signs.begin(camera.position);
    } else {
      orbit(dt, camera, shown ? 0 : ((turn % 24) * PI) / 8);
      camera.near = 30;
      camera.updateProjectionMatrix();
    }
    creekTime.value = performance.now() * 0.001;
    traffic(dt, p, network.clock(), network.peers);
    walkers(dt, p);
    world.sight(mobileGraphics, focus, true);
    uploads?.begin(p, precompile);
    renderFrame(scene);
    uploads?.finish();
    if (ground) signs.finish(renderer.initTexture);
    if (!shown) {
      missed += gate?.held ?? 0;
      if (++turn % 24 === 0) {
        if (performance.now() - began > 15000 || (compiled && !missed))
          reveal();
        missed = 0;
      }
    }
    camera.near = near;
    camera.updateProjectionMatrix();
    camera.position.copy(eye);
    camera.quaternion.copy(aim);
    camera.updateMatrixWorld();
  };
  last = performance.now();
  requestAnimationFrame(frame);
  if (import.meta.env.DEV)
    window.debugGame = {
      Raycaster: T.Raycaster,
      flock,
      setYaw: (value: number) => (yaw = value),
      p,
      travel,
      enter,
      byId,
      network,
      doors,
      world,
      scene,
      camera,
      renderer,
      renderFrame,
      student: rig.model,
      pose,
      get active() {
        return active;
      },
      get walkers() {
        return walkers;
      },
    };
}
init().catch((e: number) => {
  console.error(e);
  $("loading")!.querySelector("p")!.textContent =
    "Could not load campus. Check WebGL 2 and refresh.";
});

function environmentLocation(x: number, z: number, y: number) {
  return (
    m3Name(x, z, y) ||
    pasName(x, z, y) ||
    modernName(x, z, y) ||
    needlesName(x, z, y) ||
    ev3Location(x, z, y) ||
    ev1Name(x, z, y) ||
    ev2Name(x, z, y)
  );
}
