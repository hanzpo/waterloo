import type { SceneMesh } from "./types.ts";
import type { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import type { World } from "./world.ts";

import type { actorLibrary } from "./actor-library.ts";
import { canvas } from "./build.ts";
import { lockerEnamel } from "./pac-locker-art.ts";
import { poolDetail } from "./pac-pool.ts";
import { exerciseKits } from "./fitness-gear.ts";
import { Group } from "three";
import { appearance } from "./appearance.ts";
import { Player, delta } from "./motion.ts";
import { studentPose } from "./pose.ts";
import { arenaDetail } from "./pac-court.ts";
import { furnishRoom } from "./room-detail.ts";
import { courtPoint, pacFrame } from "./pac.ts";
import { playing } from "./pac-entry.ts";

const [x, z] = courtPoint(40, -29);
export const pacMillwork = {
  x,
  z,
  file: "PAC-East",
  radius: 34,
  minY: -3.66,
  install(scene: Group) {
    scene.name = "PAC East · desks and changing rooms";
    scene.position.set(x, 0, z);
    scene.rotation.y = pacFrame.angle;
    scene.traverse((o) => {
      if (o.isMesh) {
        if (o.material.name === "PAC cubby") {
          o.material.map = canvas(1024, 1024, lockerEnamel);
          o.material.map.flipY = false;
        }
        o.castShadow = o.material.emissiveIntensity < 1.1;
        o.receiveShadow = true;
      }
    });
    return scene;
  },
};

function attendant(
  group: Group,
  cast: ReturnType<typeof actorLibrary>,
  u: number,
  v: number,
  y: number,
  a: number,
  look: number,
  colour: string | undefined,
  phase: number,
) {
  const staff = new Player();
  const actor = cast.make(look, false, colour);
  const root = new Group();
  root.name = y > 0.5 ? "Athletics & Recreation" : "Jugo Juice";
  group.add(root);
  root.add(actor.scene);
  const [x, z] = courtPoint(u, v);
  const front = a + pacFrame.angle;
  staff.place(x, z, front, y);
  staff.time = phase;
  const pose = studentPose(actor, staff, () => y);
  let elapsed = 0;
  return (p: { x: number; y: number; z: number }, dt: number) => {
    const dx = p.x - x,
      dz = p.z - z;
    const r = Math.hypot(dx, dz);
    root.visible = r < 20 && p.y < 4.8;
    if (!root.visible) return;
    elapsed += dt;
    if (r > 7 && elapsed < 0.081) return;
    dt = Math.min(0.115, elapsed);
    elapsed = 0;
    staff.time += dt;
    const da = delta(front, Math.atan2(dx, dz));
    const angle =
      r < 4.2 && Math.abs(da) < 1.1
        ? front + da * 0.462
        : front + 0.092 * Math.sin(0.573 * staff.time);
    staff.angle += delta(staff.angle, angle) * (1 - Math.exp(-4.3 * dt));
    actor.detail(r);
    root.position.set(0, 0, 0);
    root.rotation.y = 0;
    pose(dt);
    root.position.set(x, y, z);
    root.rotation.y = staff.angle;
  };
}

export function recreation(
  world: World,
  loader: GLTFLoader,
  cast: ReturnType<typeof actorLibrary>,
  light: (root: SceneMesh | Group) => void,
) {
  for (const item of [pacMillwork, arenaDetail, poolDetail, ...exerciseKits])
    furnishRoom(world, loader, {
      ...item,
      install(scene: Group) {
        const root = item.install(scene);
        // Separate the floors at the solid lobby slab. Lower lockers
        // and the upstairs tills share a download and a light volume.
        if (item === pacMillwork) {
          const desk = root.getObjectByName("CampusRec")!;
          const rooms = root.getObjectByName("PACLockers")!;
          world.details!.push((eye) => {
            if (!root.visible) return;
            desk.visible = eye.y > -0.86;
            rooms.visible = eye.y < 0.518;
          });
        }
        light(root);
        return root;
      },
    });
  let staff: ((p: { x: number; y: number; z: number }, dt: number) => void)[];
  return (p: { x: number; y: number; z: number }, dt: number) => {
    if (!staff && (p.x - x) ** 2 + (p.z - z) ** 2 < 20 ** 2 && p.y < 5) {
      staff = [
        attendant(
          world.group,
          cast,
          44.696,
          -24.762,
          playing,
          Math.PI,
          appearance(1, 3, 0),
          "#d19a09",
          2.623,
        ),
        attendant(
          world.group,
          cast,
          46.291,
          -24.737,
          playing,
          Math.PI - 0.245,
          appearance(2, 2, 0),
          "#d59d0d",
          0.763,
        ),
        attendant(
          world.group,
          cast,
          45.902,
          -37.869,
          0.052,
          Math.PI / 2,
          appearance(0, 3, 3),
          undefined,
          4.147,
        ),
      ];
    }
    if (staff) for (const animate of staff) animate(p, dt);
  };
}
