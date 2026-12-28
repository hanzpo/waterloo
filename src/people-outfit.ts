import type { Lane } from "./types.ts";
import type { actorLibrary } from "./actor-library.ts";
import type { davisCrowd } from "./davis-crowd.ts";
import type { Player } from "./motion.ts";
import type { Hold } from "./people-walker.ts";
import * as T from "three";
import { studentPose } from "./pose.ts";
import { shadow } from "./people-shadow.ts";

let phoneTemplate: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
function phoneMesh() {
  phoneTemplate ??= new T.Mesh(
    new T.BoxGeometry(0.009, 0.148, 0.072),
    new T.MeshStandardMaterial({ color: 0x1c1d21, roughness: 0.35 }),
  );
  const mesh = phoneTemplate.clone();
  mesh.name = "Phone";
  mesh.position.set(-0.034, 0.125, 0.012);
  return mesh;
}

type Library = ReturnType<typeof actorLibrary>;
type Actor = ReturnType<Library["make"]>;

// The figure of a walker. It is made the first time that it is in view, and
// its pose is worked out less often when it is far away.
export function walkerOutfit(
  p: Player,
  look: number,
  height: number,
  hold: Hold,
  path: () => Lane,
) {
  let outfit: Actor,
    animate: ReturnType<typeof studentPose>,
    handset: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>,
    contact: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>,
    elapsed = 0;
  return (
    world: T.Group,
    library: Library,
    dt: number,
    range: number,
    close: boolean,
    batch: ReturnType<typeof davisCrowd>,
    seen = true,
  ) => {
    const lane = path();
    const visible = range < 83 && (seen || (!p.object && range < 20));
    elapsed += dt;
    if (!visible) {
      if (p.object) p.object.visible = false;
      return;
    }
    if (!outfit) {
      if (!library.available(look)) return;
      outfit = library.make(look, close);
      animate = studentPose(outfit, p);
      p.object = new T.Group();
      contact = shadow();
      p.object.add(outfit.scene, contact);
      world.add(p.object);
      elapsed = 0.26;
      p.object.visible = false;
    }
    if (p.reach && !lane.cup && !handset) {
      handset = phoneMesh();
      outfit.scene.getObjectByName("hand_R")?.add(handset);
    }
    if (handset) handset.visible = hold.w > 0.6 && !lane.cup;
    const o = p.object!;
    const first = !o.visible;
    o.visible = true;
    const dressed = outfit.detail(close ? range : 100);
    const animateNow =
      first ||
      p.action ||
      p.down ||
      close ||
      elapsed > (range > 39 || (p.inLine && p.speed < 0.05) ? 1 / 10 : 1 / 24);
    if (animateNow) {
      o.position.set(0, 0, 0);
      o.rotation.set(0, 0, 0);
      o.scale.setScalar(1);
      animate(Math.min(0.31, elapsed));
      // Spread the stationary group's pose updates across frames.
      elapsed = first && p.inLine ? Math.random() * 0.097 : 0;
      o.scale.setScalar(height);
    }
    o.position.set(p.x, p.y, p.z);
    o.rotation.y = p.angle;
    const shared =
      p.inLine ||
      (batch && range >= (outfit.phone ? 12 : 20) && !p.down && !p.action);
    outfit.hold(!animateNow && !dressed && !shared && !handset?.visible);
    const batched =
      shared &&
      batch.add(
        p,
        outfit,
        contact,
        handset,
        lane,
        close,
        animateNow as boolean,
      );
    // Keep batched rigs out of Three's second matrix traversal. Their
    // visible root is still the pedestrian contact used by the simulation.
    if (batched) o.removeFromParent();
    else if (!o.parent) world.add(o);
  };
}
