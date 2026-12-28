import type { Rig } from "./pose.ts";
import type { Building, LanePose, SceneMesh } from "./types.ts";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { Trip } from "./ion-riders.ts";
import type { actorLibrary } from "./actor-library.ts";
import type { Player, Walls } from "./motion.ts";
import { level } from "./graphics.ts";
import { scooterGrid } from "./vehicle-grid.ts";
import { tapPhase, tapWeight } from "./ion-fare.ts";
import { groundY } from "./ground-height.ts";
import { davisCrowd } from "./davis-crowd.ts";
import { crowdLooks } from "./appearance.ts";
import { pedestrianPaths } from "./pedestrian-paths.ts";
import { studentPose } from "./pose.ts";
import * as T from "three";
import { scooters } from "./places.ts";
import { limeRigs } from "./lime-rider.ts";
import { commuters } from "./commuters.ts";
import { chainsaw } from "./chainsaw.ts";
import { foodBag } from "./food-bag.ts";
import { holding } from "./session.ts";
import { jetpack } from "./people-jetpack.ts";
import { shadow } from "./people-shadow.ts";
import { pedestrian, shuttle } from "./people-walker.ts";

export function human(
  scene: T.Scene,
  gltf: Rig & { lime?: GLTF | undefined; phone?: boolean },
  p: Player,
  parked = scooters,
  camera?: T.PerspectiveCamera,
) {
  const body = gltf.scene,
    root = new T.Group(),
    contact = shadow(),
    bikes = limeRigs(
      scene,
      root,
      gltf,
      parked === scooters ? scooterGrid : parked,
      camera,
    );
  root.add(body, contact);
  scene.add(root);
  body.traverse((o: SceneMesh) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });
  let card: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>,
    pack: ReturnType<typeof jetpack>,
    saw: T.Group,
    bag: T.Group;
  const animate = studentPose(gltf, p);
  const update = (dt: number) => {
    root.position.set(0, 0, 0);
    root.rotation.set(0, 0, 0);
    root.scale.setScalar(1);
    const riding = animate(dt);
    const paying = p.tap && !p.tap.reader.collect;
    if (paying && !card) {
      card = new T.Mesh(
        new T.BoxGeometry(0.0017, 0.0856, 0.054),
        new T.MeshStandardMaterial({ color: 0xf5f2e7, roughness: 0.316 }),
      );
      card.name = "WatCard";
      card.position.set(-0.038, 0.146, 0);
      const band = new T.Mesh(
        new T.BoxGeometry(0.0026, 0.014, 0.054),
        new T.MeshStandardMaterial({ color: 0xeec32c }),
      );
      band.position.y = 0.022;
      const strip = new T.Mesh(
        new T.BoxGeometry(0.0026, 0.009, 0.054),
        new T.MeshStandardMaterial({ color: 0x1b1d20 }),
      );
      strip.position.y = 0.0335;
      card.add(band, strip);
      body.getObjectByName("hand_R")?.add(card);
    }
    if (card) card.visible = !!paying && tapWeight(tapPhase(p.tap!)) > 0.066;
    if (p.jet && !pack) pack = jetpack();
    if (pack) {
      const chest = p.jet && body.getObjectByName("chest");
      if (chest && pack.parent !== chest) chest.add(pack);
      pack.visible = !!chest && !p.car && !p.seated;
      for (const flame of pack.flames) {
        flame.visible = pack.visible && !!p.thrust;
        flame.scale.y = 0.8 + Math.random() * 0.4;
      }
    }
    contact.visible = !p.seated;
    const sawing = holding(p);
    if (sawing && !saw) {
      saw = chainsaw();
      root.add(saw);
    }
    if (saw) saw.visible = sawing;
    if (sawing) {
      saw.position.copy(p.saw!.position);
      saw.quaternion.copy(p.saw!.quaternion);
    }
    const carrying = !!p.bag && !sawing && !p.seated && !p.down;
    if (carrying && !bag) {
      bag = foodBag();
      root.add(bag);
    }
    if (bag) bag.visible = carrying;
    if (carrying) {
      body.getObjectByName("hand_R")?.getWorldPosition(bag.position);
      bag.position.x *= 1.12;
    }
    if (p.seatFrame) {
      p.seatFrame.decompose(root.position, root.quaternion, root.scale);
    } else {
      root.position.set(p.x, p.y ?? groundY(p.x, p.z), p.z);
      root.rotation.set(0, p.angle, p.lean, "YXZ");
    }
    bikes(p, riding);
  };
  update(0);
  update.root = root;
  update.avatar = body;
  update.bounds = gltf.updateBounds;
  return update;
}

export interface Campus {
  camera: T.PerspectiveCamera;
  light: (root: T.Object3D) => void;
  paths: [string, number[][]][];
  buildings: Building[];
  trips: Trip[];
  clock: () => number;
  openDoor: (n: { x: number; y?: number | undefined; z: number }) => unknown;
}

export function crowd(
  world: T.Group & { pedestrians?: Player[] },
  library: ReturnType<typeof actorLibrary>,
  player: Player,
  phone: boolean,
  walls: Walls,
  hit: (side: number, from: Player) => void,
  campus: Campus,
) {
  const pool = campus ? (phone ? (level === "low" ? 8 : 16) : 40) : 0;
  const looks = crowdLooks(pedestrianPaths.length + pool, player.appearance);
  const residents = pedestrianPaths.map((path, i) => {
    const n = pedestrian(looks[i]);
    return n.reset!(shuttle(path, n.stature!));
  });
  const extras =
    pool &&
    commuters({
      ...campus,
      streetLane: shuttle,
      walls,
      visibleStart: (point) =>
        !!camera &&
        Math.hypot(point.x - player.x, point.z - player.z) < 60 &&
        inView(point),
      phone,
      people: looks.slice(residents.length).map((look) => pedestrian(look)),
    });
  const people = [...residents];
  const nearby: Player[] = [];
  let batch: ReturnType<typeof davisCrowd>;
  world.pedestrians = people;
  const view = new T.Frustum(),
    matrix = new T.Matrix4(),
    reach = new T.Sphere(new T.Vector3(), 5.6),
    camera = campus?.camera;
  // Someone behind the camera needs no pose. The radius also covers the
  // longest shadow a person casts, which can reach into the picture.
  function look() {
    if (!camera) return;
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(
      matrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
      camera.coordinateSystem,
      camera.reversedDepth,
    );
  }
  function inView(n: Pick<LanePose, "x" | "y" | "z">) {
    if (!camera) return true;
    reach.center.set(n.x, (n.y ?? player.y) + 0.9, n.z);
    return view.intersectsSphere(reach);
  }
  const alarm = (x: number, z: number, radius = 14, source?: Player) => {
    for (const n of people)
      if (n !== source && Math.hypot(n.x - x, n.z - z) < radius) n.alarm!();
  };
  const update = (dt: number, p: Player) => {
    look();
    if (extras) {
      extras(dt, p);
      people.length = residents.length;
      people.push(...extras.active);
    }
    nearby.length = 0;
    let drawing!: ReturnType<typeof davisCrowd>;
    for (const n of people) {
      n.move!(dt, p, walls, hit);
      if (n.provoked) {
        n.provoked = false;
        alarm(n.x, n.z, 14, n);
      }
      const d = Math.hypot(n.x - p.x, n.z - p.z, n.y - p.y);
      if (
        !drawing &&
        campus &&
        (n.inLine || (d < 83 && d >= (phone ? 12 : 20)))
      ) {
        drawing = batch ??= davisCrowd(world, campus, phone);
        drawing.reset();
      }
      if (n.inLine) {
        if (!n.action && d > 2.4 && !drawing.inView(n)) {
          n.range = Infinity;
          continue;
        }
      }
      n.range = d;
      n.seen = n.inLine || inView(n);
      if (!n.seen) continue;
      if (n.inLine && d > (phone ? 2.8 : 3.75)) continue;
      if (d < (phone ? 10 : 17)) nearby.push(n);
    }
    // Bound the cost of close-up figures even if a group converges in one
    // lane. The smaller mesh uses the same actor, clothing and live rig.
    const limit = phone ? 4 : 8;
    if (nearby.length > limit) {
      nearby.sort((a, b) => a.range! - b.range!);
      nearby.length = limit;
    }
    for (const n of people)
      n.render!(
        world,
        library,
        dt,
        n.range!,
        nearby.includes(n),
        drawing,
        n.seen,
      );
    if (drawing) drawing.finish();
    else batch?.hide();
  };
  update.alarm = alarm;
  update.extras = extras;
  return update;
}

export type Human = ReturnType<typeof human>;
