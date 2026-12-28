import { Group, type Object3D } from "three";
import type { actorLibrary, Avatar } from "./actor-library.ts";
import { actors, appearance, dyes, outerwear } from "./appearance.ts";
import { maxSteer, seatLayout } from "./car-layout.ts";
import { Player } from "./motion.ts";
import { studentPose } from "./pose.ts";

type Cast = ReturnType<typeof actorLibrary>;

export function seatedDriver(
  cast: Cast,
  parent: Object3D,
  layout: string,
  look: number,
  uniform?: string,
) {
  const pivot = new Group();
  pivot.name = layout === "lfs" ? "Operator" : "Driver";
  pivot.position.fromArray(seatLayout(layout).cushion);
  parent.add(pivot);
  let rig: Avatar,
    state: Player,
    animate: (dt: number) => void,
    previous: number;
  return (steer: number) => {
    if (!rig) {
      if (!cast.available(look)) return;
      rig = cast.make(look, false, uniform);
      state = new Player();
      state.seated = "driver";
      state.seatBlend = 1;
      state.carLayout = layout;
      animate = studentPose(rig, state, () => 0);
    }
    const dressed = rig.detail(100);
    if (
      !dressed &&
      previous !== undefined &&
      Math.abs(previous - steer) < 0.003
    ) {
      rig.hold(true);
      return;
    }
    rig.hold(false);
    state.steer = (previous = steer) / maxSteer;
    // Solve the wheel and pedal contacts in cabin coordinates, before the
    // vehicle's scale and slope are applied to the driver.
    rig.scene.removeFromParent();
    animate(1 / 30);
    pivot.add(rig.scene);
  };
}

export function trafficDriver(cast: Cast, index: number) {
  // Ring Road vehicles have the same index in every player's game.
  const face = (index * 3 + Math.floor(index / actors.length)) % actors.length;
  const look = appearance(
    face,
    (index + (index >> 1)) % outerwear.length,
    (index * 5 + (index >> 2)) % dyes,
  );
  return (cabin: Object3D, layout: string) =>
    seatedDriver(cast, cabin, layout, look);
}
