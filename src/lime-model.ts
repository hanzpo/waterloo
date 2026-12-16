import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import type { SceneMesh } from "./types.ts";
import { Group, Vector3 } from "three";
import { limeLayout, limeSteer } from "./lime-layout.ts";

const axle = new Vector3(...limeLayout.axis);
const clamp = (v: number) => Math.max(0, Math.min(1, v));

export const parkedRange = (mobile: boolean) => (mobile ? 50 : 80);

// Pass the decoded /art/lime-v1.glb once per actor or parked scooter.
// Each instance shares the vertex, index and texture buffers.
export function createLime(
  gltf: Pick<GLTF, "scene" | "scenes">,
  { parked = false }: { parked?: boolean } = {},
) {
  const root = new Group();
  root.name = parked ? "ParkedLime" : "RiderLime";
  const rig = gltf.scene.clone();
  const far = parked ? gltf.scenes[1].clone() : null;
  root.add(rig);
  if (far) {
    far.visible = false;
    root.add(far);
  }
  rig.traverse((o: SceneMesh) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true;
  });
  const steerPivot = rig.getObjectByName("Steerer")!;
  const front = rig.getObjectByName("RollFront")!;
  const rear = rig.getObjectByName("RollRear")!;
  const left = rig.getObjectByName("BrakeL")!;
  const right = rig.getObjectByName("BrakeR")!;
  const stand = rig.getObjectByName("Stand")!;
  const lamp = rig.getObjectByName("RearLight") as SceneMesh;
  // Parked lamps all use the same unlit state.
  if (!parked) lamp.material = lamp.material.clone();
  function update({
    travel = 0,
    steer = 0,
    brake = 0,
    ride = parked ? 0 : 1,
  }: { travel?: number; steer?: number; brake?: number; ride?: number } = {}) {
    steerPivot.quaternion.setFromAxisAngle(axle, limeSteer(steer));
    front.rotation.x = travel / limeLayout.frontAxle[1];
    rear.rotation.x = travel / limeLayout.rearAxle[1];
    stand.rotation.x = clamp(ride) * 1.17;
    left.rotation.y = clamp(brake) * 0.25;
    right.rotation.y = -left.rotation.y;
    if (!parked) lamp.material.emissiveIntensity = 0.27 + 2.8 * clamp(brake);
  }
  function detail(distance: number, mobile = false) {
    if (!far) return;
    const split = mobile ? 10 : 16;
    rig.visible = distance < split + (rig.visible ? 1 : -1);
    far.visible = !rig.visible && distance < parkedRange(mobile);
  }
  function dispose() {
    root.removeFromParent();
    if (!parked) lamp.material.dispose();
  }
  update();
  return { root, update, detail, dispose };
}
