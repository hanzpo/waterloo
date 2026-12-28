import type { Object3D } from "three";
import type { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { LoadedCampus } from "./mobile-campus.ts";
import type { Campus, Detail } from "./types.ts";
import { Raycaster } from "three";
import { actorLibrary, loadRig } from "./actor-library.ts";
import { savedProfile } from "./appearance.ts";
import { asset } from "./asset.ts";
import { pickup } from "./basketball-pickup.ts";
import { bounce } from "./bounce.ts";
import { PI, textures } from "./build.ts";
import { installCampusLifts } from "./campus-lifts.ts";
import { restingSaw } from "./chainsaw.ts";
import { city } from "./city.ts";
import { bindControls, chat } from "./controls.ts";
import { bodyImpact, crashed, damaged, startCrashFeel } from "./crash-feel.ts";
import { plantBanks } from "./creek-planting.ts";
import { counterService } from "./davis-service.ts";
import { installPoster } from "./dc-poster.ts";
import { furnitureDetail } from "./detail.ts";
import { installDoors } from "./doors.ts";
import { hitByPedestrian, hitByVehicle, struck } from "./encounters.ts";
import { startEngine } from "./engine.ts";
import { mendTime } from "./fence-lines.ts";
import { stopFence } from "./fence-work.ts";
import { campusPlan } from "./footprints.ts";
import { runLoop, type Loop } from "./game-loop.ts";
import { boards, game, p } from "./game.ts";
import { garage } from "./garage.ts";
import { geese } from "./geese.ts";
import { graphics } from "./graphics.ts";
import { forest, outdoors } from "./grounds.ts";
import { installHGates } from "./h-gates.ts";
import { drawHud, soon } from "./hud.ts";
import { installLibrary } from "./library.ts";
import { bendDone, cutFence, fenceById, mendAll } from "./lot-fence.ts";
import { maps } from "./map.ts";
import { installMath } from "./math.ts";
import { saveProgress } from "./menus.ts";
import { loadCampus } from "./mobile-campus.ts";
import { loadModels } from "./models.ts";
import { groundY } from "./ground-height.ts";
import { loadMoves } from "./moves.ts";
import { multiplayer } from "./multiplayer.ts";
import { accepted, funds, openAccount } from "./my-account.ts";
import { wearJetpack, wheel } from "./my-items.ts";
import {
  knockTown,
  knockTraffic,
  refused,
  stolen,
  styled,
  yours,
} from "./my-vehicle.ts";
import { loadTreeViews } from "./tree-views.ts";
import { townTraffic } from "./town-traffic.ts";
import { trackOcclusion } from "./occlusion.ts";
import { startOpening } from "./opening.ts";
import { installPAC } from "./pac-hall.ts";
import { recreation } from "./pac-service.ts";
import { releaseControls } from "./pads.ts";
import { $ } from "./page.ts";
import { button, close, open, panel } from "./panel.ts";
import { crowd, human } from "./people.ts";
import { byId, firstArrival, scooters } from "./places.ts";
import { face, look, updateView } from "./player-camera.ts";
import { getPaid, hearText, missText } from "./phone.ts";
import { bindPrompts } from "./prompts.ts";
import { mobileGraphics, updateVisibleBranches } from "./render-budget.ts";
import { trainCode } from "./ride-code.ts";
import { installRoadSigns, signDown } from "./road-signs.ts";
import { installBreak } from "./rock-court.ts";
import { installSeagram } from "./seagram.ts";
import { dress, loadFurniture } from "./set-dressing.ts";
import { showroom } from "./car-photos.ts";
import { installStudent } from "./student-centre.ts";
import { beginSigns, finishUploads, surface } from "./surface.ts";
import { notify } from "./toast.ts";
import { isMuted, speaker, tone } from "./tones.ts";
import { roadTraffic } from "./traffic.ts";
import { enter, spawn, travel } from "./travel.ts";
import { focus, refreshVisibility } from "./visibility.ts";
import "./style.css";
import { roadPaths } from "./road-route.ts";

const art = (loader: GLTFLoader, ids: string[]) =>
  Promise.all(ids.map((id) => loader.loadAsync(asset("/art/" + id + ".glb"))));

async function loadBuildings(loader: GLTFLoader) {
  if (window.DecompressionStream)
    return loadCampus(loader, firstArrival(), mobileGraphics, p);
  const campus: Partial<LoadedCampus> & Pick<LoadedCampus, "buildings"> = {
    buildings: await loadModels(loader),
  };
  return campus;
}

// Loads the files that the first picture needs.
async function loadParts(loader: GLTFLoader, account: Promise<void>) {
  let done = 0;
  const load = async (name: string) => {
    const model = await loader.loadAsync(asset("/" + name + ".glb"));
    const progress = Math.min(100, ++done * 14 + 12);
    $("progress").style.setProperty("--p", progress + "%");
    return model;
  };
  const [geo, rig, moves, portrait, lime, trees, campus] = await Promise.all([
    fetch(asset("/campus.json")).then((r): Promise<Campus> => r.json()),
    account.then(() => loadRig(p.appearance as number, load)),
    loadMoves(asset("/anim/moves.json")),
    load("portrait").catch((error: unknown) => {
      console.warn("Using basic characters until portraits load", error);
      return null;
    }),
    load("art/lime-v1"),
    Promise.all(
      ["sugar-maple", "silver-birch", "norway-spruce", "art/Willow"].map(load),
    ),
    loadBuildings(loader),
    loadTreeViews(),
    document.fonts.ready,
  ]);
  rig.model.animations.push(...Object.values(moves));
  return { data: campusPlan(geo), campus, rig, portrait, lime, trees };
}
type Parts = Awaited<ReturnType<typeof loadParts>>;

// Small things that appear after the first picture.
function furnish(loader: GLTFLoader) {
  const { world, traffic } = game;
  const furniture = loadFurniture((name) =>
    loader.loadAsync(asset("/art/" + name + ".glb")),
  );
  furniture
    .then((models) => {
      dress(world, models, true);
      showroom(models);
      boards.bikes(world.bikes);
      surface.precompile?.(world.fleet.cabins)?.catch(() => {});
      traffic.models(models[1], models[2], game.cast);
      game.early("town")?.models(models, game.cast);
    })
    .catch(console.error);
  const herbs = art(loader, [
    "common-reed",
    "sedge-tuft",
    "wildflower-patch",
    "bilberry-bush",
    "limestone-rock-small",
  ]);
  Promise.all([furniture, herbs])
    .then(([models, plants]) => plantBanks(world, [...plants, models[3]]))
    .catch(console.error);
}

// Builds the campus, its vehicles and everything in it that moves.
function buildWorld(
  loader: GLTFLoader,
  { data, campus, trees }: Parts,
  register: (chairs: Object3D) => void,
) {
  const { scene, renderer, camera } = game;
  const world = game.set("world", outdoors(data, { city: true }));
  const details = (world.details ??= []);
  scene.add(restingSaw((x, z) => groundY(x, z, 20)));
  installBreak(world, loader);
  const train = world.track.load(loader).catch((error: unknown) => {
    console.error("ION vehicle unavailable", error);
  });
  world.fleet = garage(world, textures.contact, mobileGraphics);
  world.city = city(scene, world.walls, { mobile: mobileGraphics, trees });
  details.push(world.city.detail as Detail);
  const traffic = roadTraffic(world, {
    mobile: mobileGraphics,
    tone,
    hit: hitByVehicle,
    impact: bodyImpact,
    alarm: (x, z) => game.early("walkers")?.alarm(x, z, 12),
  });
  world.traffic = game.set("traffic", traffic);
  traffic.struck = knockTraffic;
  const town = game.set(
    "town",
    townTraffic(world, {
      mobile: mobileGraphics,
      hit: hitByVehicle,
      impact: bodyImpact,
      alarm: (x, z) => game.early("walkers")?.alarm(x, z, 12),
      *others() {
        yield* traffic.obstacles();
        yield* world.fleet.moving();
        yield* world.fleet.strays();
        yield* game.network.peers.values();
        yield* world.group.pedestrians ?? [];
      },
    }),
  );
  town.events.struck = knockTown;
  const math = installMath(
    world,
    () => loader.loadAsync(asset("/art/comfy-chair.glb")),
    register,
  );
  const library = installLibrary(world);
  game.set("lifts", installCampusLifts(world, library));
  world.hGates = installHGates(world);
  world.seagram = installSeagram(world);
  const student = installStudent(world);
  const athletics = game.set("athletics", installPAC(world));
  game.set("doors", installDoors(world));
  installPoster(world, asset("/art/dc-poster.webp"));
  surface.uploads = campus.uploads;
  if (campus.uploads) scene.add(campus.uploads.group);
  world.group.add(...campus.buildings);
  installRoadSigns(campus);
  const { cache } = campus;
  if (cache) details.push(() => cache.step(p));
  world.sight = trackOcclusion(renderer, camera, campus.buildings);
  scene.add(world.group);
  furnitureDetail(world);
  forest(world, data, trees);
  furnish(loader);
  game.set("flock", geese(world, tone));
  return {
    train,
    halls: [math, library.update, student, athletics.update],
  };
}

function connect(talk: () => ReturnType<typeof chat>) {
  const { scene, cast, world, traffic, doors } = game;
  const network = game.set(
    "network",
    multiplayer({
      scene,
      cast,
      player: p,
      fleet: world.fleet,
      boards,
      buses: traffic.share,
      walls: world.walls,
      paused: () => document.hidden || !!game.screen,
      playing: () => !!game.early("basketball")?.busy,
      carry: (peer, ride) =>
        (ride.code < trainCode ? traffic : world.track).carry(peer, ride),
      on: {
        joined() {
          stopFence();
          mendAll();
          game.signs.mendAll();
        },
        door: doors.use,
        struck,
        chat: (name, text, mine) => talk().add(name, text, mine),
        notice: (text) => talk().event(text),
        text: hearText,
        missed: missText,
        paid: getPaid,
        fence(id, side, age, late, mode) {
          if (age >= mendTime) return;
          const bay = fenceById(id);
          if (mode === "bend") bendDone(bay!, !late, mendTime - age);
          else cutFence(bay, true, side, !late, mendTime - age);
        },
        sign: signDown,
        traffic(i) {
          const car = traffic.plan.vehicles[i];
          if (car?.kind === "car" && car.mesh && !car.gone) traffic.take(car);
        },
        refused,
        yours,
        stolen,
        styled,
        hoops: (event) => game.early("basketball")?.receive(event),
      },
    }),
  );
  Object.assign(world.fleet.on, {
    crash: crashed,
    damaged,
    dent: network.dent,
    shunt: network.shunt,
    hit: network.hit,
  });
}

function openCourts(talk: ReturnType<typeof chat>) {
  const { network, scene, pose, cast, camera } = game;
  game.set(
    "basketball",
    pickup({
      network,
      p,
      scene,
      pose,
      cast,
      camera,
      panel,
      open,
      close,
      notify,
      audio: () => (isMuted() ? undefined : speaker()),
      arrive(court, team, z) {
        talk.close();
        wheel.close(false);
        p.item = null;
        const [x, v] = court.point(team ? 1.55 : -1.55, z);
        const yaw = court.angle + (team && !court.single ? 0 : PI);
        face(yaw, 0.22);
        p.place(x, v, yaw + PI, court.y);
        wearJetpack(false);
        releaseControls();
        soon();
      },
    }),
  );
}

// Puts people on the campus: the player, the staff and the crowd.
function buildPeople(loader: GLTFLoader, { rig, portrait, lime }: Parts) {
  const { scene, camera, world } = game;
  const cast = game.set(
    "cast",
    actorLibrary(
      rig.model,
      rig.id,
      (id) => loader.loadAsync(asset("/" + id + ".glb")),
      mobileGraphics,
      portrait?.scene,
      lime,
    ),
  );
  const avatar = game.set("avatar", cast.make(p.appearance!, true));
  game.set("pose", human(scene, avatar, p, scooters, camera));
  const wash = bounce(scene);
  cast.bind(wash.register, surface.precompile!);
  game.traffic.loadBuses(loader, cast).catch((error: unknown) => {
    console.error("GRT vehicle unavailable", error);
  });
  const staff = recreation(world, loader, cast, wash.register);
  game.set(
    "coffee",
    counterService({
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
      pay: (item) => accepted(funds.buyCoffee(item)),
      waiting: () => funds.coffee,
      collect: () => accepted(funds.collect()),
      light: wash.register,
    }),
  );
  cast.preload();
  return { wash, staff };
}

function fillCampus({ data }: Parts, { wash }: Loop) {
  const { world, cast, camera, network, doors } = game;
  roadPaths(data.paths);
  game.set(
    "walkers",
    crowd(world.group, cast, p, mobileGraphics, world.walls, hitByPedestrian, {
      camera,
      light: wash.register,
      paths: data.paths,
      buildings: data.buildings,
      trips: world.track.trips,
      clock: network.clock,
      openDoor: doors.use,
    }),
  );
}

function firstPicture({ halls, light }: Loop) {
  spawn();
  drawHud();
  game.pose(0);
  updateView(0.016, performance.now());
  light.follow(p);
  for (const update of halls) update(p);
  game.doors.flush(p);
}

async function init() {
  const { loader, light, gate, hitch } = startEngine();
  const profile = savedProfile();
  $("save").onclick = saveProgress;
  const parts = await loadParts(loader, openAccount(profile));
  let wash: Loop["wash"] | undefined;
  const { train, halls } = buildWorld(loader, parts, (chairs) =>
    wash?.register(chairs),
  );
  startCrashFeel();
  const people = buildPeople(loader, parts);
  wash = people.wash;
  connect(() => talk);
  const talk = chat();
  openCourts(talk);
  const loop: Loop = { ...people, light, gate, hitch, halls };
  const { world, scene, camera, renderer, network, traffic } = game;
  const { signs } = game,
    { register } = wash;
  parts.campus.bind?.((model) => {
    register(model);
    signs.register(model);
  }, signs.release);
  for (const model of parts.campus.models?.() ?? []) signs.register(model);
  bindPrompts();
  game.set(
    "map",
    maps({
      data: parts.data,
      player: p,
      go: travel,
      close,
      notify,
      peers: network.everyone,
      actions: world.actions,
      preview: parts.campus.cache?.previewPlace,
      tracks: world.track.lines,
      city: world.city,
      busRoutes: traffic.routes,
    }),
  );
  $("fps").hidden = !graphics.fps;
  bindControls(talk);
  firstPicture(loop);
  fillCampus(parts, loop);
  refreshVisibility();
  world.sight(mobileGraphics, focus);
  await train;
  world.group.updateMatrixWorld = updateVisibleBranches;
  world.city.root.updateMatrixWorld = updateVisibleBranches;
  world.track(0, p, tone, network.clock());
  beginSigns();
  game.draw(scene);
  finishUploads();
  startOpening({ profile, gate, talk, redrawFar: light.redrawFar });
  runLoop(loop);
  if (import.meta.env.DEV)
    window.debugGame = {
      Raycaster,
      flock: game.flock,
      setYaw: (value) => (look.yaw = value),
      p,
      travel,
      enter,
      byId,
      network,
      doors: game.doors,
      world,
      scene,
      camera,
      renderer,
      renderFrame: game.draw,
      student: parts.rig.model,
      pose: game.pose,
      get walkers() {
        return game.walkers;
      },
    };
}
init().catch((error: unknown) => {
  console.error(error);
  $("loading").querySelector("p")!.textContent =
    "Could not load campus. Check WebGL 2 and refresh.";
});
