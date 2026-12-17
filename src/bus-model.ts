import type { Shift } from "./bus-crush.ts";
import type { BusDent } from "./road-types.ts";
import type { Driving, SceneMesh } from "./types.ts";
import type { actorLibrary } from "./actor-library.ts";
import {
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  Matrix4,
  Sphere,
  Vector3,
} from "three";
import { maxSteer, seatLayout, steeringRotation } from "./car-layout.ts";
import { appearance } from "./appearance.ts";
import { Player } from "./motion.ts";
import { studentPose } from "./pose.ts";
import { busDisplay } from "./bus-display.ts";
import { busCrush } from "./bus-crush.ts";

// Nova LFS HEV, +Z toward the bike rack. Axle centres are asymmetric
// about the centre of the bus. Keep the lane solver and rig in one frame.
export const lfs = {
  length: 12.19,
  width: 2.59,
  height: 3.33,
  front: 3.4826,
  rear: -2.715,
};
const radius = 0.481;
const cab = seatLayout("lfs");
const axis = new Vector3(...cab.axis);

function operator(
  cast: ReturnType<typeof actorLibrary>,
  index: number,
  parent: Group,
) {
  const look = appearance(index ? 0 : 2, 2, 0);
  const state = new Player();
  state.seated = "driver" as Driving;
  state.carLayout = "lfs";
  state.seatBlend = 1;
  const pivot = new Group();
  pivot.name = "Operator";
  pivot.position.fromArray(cab.cushion);
  parent.add(pivot);
  let rig: ReturnType<ReturnType<typeof actorLibrary>["make"]>,
    animate: (dt: number) => void,
    previous: number;
  return (steer: number) => {
    if (!rig) {
      if (!cast.available(look)) return;
      rig = cast.make(look, false, "#273c59");
      animate = studentPose(rig, state, () => 0);
      rig.detail(100);
    }
    if (previous !== undefined && Math.abs(previous - steer) < 0.003) return;
    // Contacts are solved relative to the cushion, before applying a moving
    // vehicle's slope, heading or translation. Refresh only on steering input.
    state.steer = (previous = steer) / maxSteer;
    const body = rig.scene;
    body.removeFromParent();
    animate(1 / 30);
    pivot.add(body);
  };
}

export function createBus(
  scene: Group,
  index = 0,
  cast?: ReturnType<typeof actorLibrary>,
) {
  const root = new Group(),
    near = new Group();
  root.name = "Bus";
  near.name = index ? "GRT 22210" : "GRT 22226";
  root.add(near);
  const part = (name: string) =>
    scene.getObjectByName(name) as SceneMesh | undefined;
  function rigid(name: string, parent = near, shadow = true) {
    const mesh = part(name)!.clone();
    parent.add(mesh);
    mesh.castShadow = shadow;
    mesh.receiveShadow = !mesh.material.transparent;
    return mesh;
  }
  // The authoring scene stores pivots on each source mesh. Its local
  // transformation also decodes the 16-bit positions and must be retained.
  let dented: Shift;
  const placement = new Matrix4(),
    rotation = new Matrix4();
  function batch(name: string, dynamic = true, shadow = true) {
    const source = part(name)!;
    source.updateMatrix();
    const anchors: number[][] = source.userData.anchors;
    const mesh = new InstancedMesh(
      source.geometry,
      source.material,
      anchors.length,
    );
    mesh.name = name;
    mesh.castShadow = shadow;
    mesh.receiveShadow = !mesh.material.transparent;
    if (dynamic) {
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      // Cover the steering arc and full door swing without refitting a
      // bounding sphere each frame. Visibility is gated at vehicle level.
      mesh.boundingSphere = new Sphere(new Vector3(0, 1.4, 0), 6.55);
    }
    near.add(mesh);
    const reset = (turn?: (i: number) => number, spin?: number) => {
      for (let i = 0; i < anchors.length; i++) {
        let [x, y, z, yaw] = anchors[i];
        if (dented) {
          const [u, v] = dented(x, 0.9, z);
          x += u;
          z += v;
        }
        placement.makeRotationY(turn ? turn(i) : 0);
        if (spin) placement.multiply(rotation.makeRotationX(spin));
        if (yaw) placement.multiply(rotation.makeRotationY(yaw));
        placement.setPosition(x, y, z).multiply(source.matrix);
        mesh.setMatrixAt(i, placement);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };
    reset();
    return reset;
  }
  const far = rigid("Range", root);
  far.visible = false;
  const body = rigid("Body");
  const glass = rigid("Glass", near, false);
  glass.material.depthWrite = false;
  glass.material.forceSinglePass = true;
  const interior = rigid("Interior", near, false);
  const display = busDisplay(body, interior, far);
  const number = rigid(index ? "Spare" : "Roster", near, false);
  const tail = rigid("Stop", near, false);
  tail.material = tail.material.clone();
  tail.material.emissiveMap = null;
  tail.material.emissive.set(0xee210a);
  tail.material.emissiveIntensity = 0.08;
  const chairs = batch("Chair", false, false);
  const front = batch("Steer"),
    back = batch("Dual");
  const fore = batch("LeafFore"),
    aft = batch("LeafAft"),
    pane = batch("LeafGlass", true, false);
  const crush = busCrush(
    [body, interior, glass, number, tail],
    glass,
    near,
    (shift) => {
      dented = shift;
      chairs();
      lastOpen = undefined;
    },
  );
  const crushFar = busCrush([far]);
  let dents: BusDent[] | undefined,
    seed: number | undefined,
    stale = false;
  // Only the level of detail that shows is bent.
  function dent(list?: BusDent[], code?: number) {
    [dents, seed, stale] = [list, code, true];
    if (list) return;
    crush.set();
    crushFar.set();
  }
  function reshape() {
    const part = near.visible ? crush : crushFar;
    if (stale && dents) part.set(dents, seed);
    stale = false;
    return part.step();
  }
  const wheel = new Group();
  near.add(wheel);
  wheel.position.fromArray(cab.wheel);
  rigid("Handwheel", wheel, false);
  const drive = cast && operator(cast, index, near);
  let lastOpen: number | undefined = 0,
    sweep = 0;
  const foreAngle = (i: number) => (i ? sweep : -sweep);
  const aftAngle = (i: number) => -foreAngle(i);
  const paneAngle = (i: number) => (i === 0 || i === 3 ? sweep : -sweep);
  let lock = 0;
  const steerFront = () => lock;
  const orientation = new Matrix4();
  function update({
    x,
    y,
    z,
    angle,
    slope,
    steer = 0,
    travel = 0,
    brake = false,
    open = 0,
  }: {
    x: number;
    y: number;
    z: number;
    angle: number;
    slope?: Matrix4;
    steer?: number;
    travel?: number;
    brake?: boolean;
    open?: number;
  }) {
    root.position.set(x, y, z);
    orientation.makeRotationY(angle);
    if (slope) orientation.premultiply(slope);
    root.quaternion.setFromRotationMatrix(orientation);
    if (!near.visible) return;
    lock = Math.max(-maxSteer, Math.min(maxSteer, steer));
    const spin = (travel / radius) % (2 * Math.PI);
    const shift = dented;
    dented = null;
    front(steerFront, spin);
    back(null!, spin);
    dented = shift;
    wheel.quaternion.setFromAxisAngle(axis, steeringRotation(lock));
    drive?.(lock);
    if (open !== lastOpen) {
      lastOpen = open;
      // Entry leaves fold into the bus and rear leaves swing out.
      sweep = 1.535 * open;
      fore(foreAngle);
      aft(aftAngle);
      pane(paneAngle);
    }
    tail.material.emissiveIntensity = brake ? 1.94 : 0.08;
  }
  function detail(d: number, phone: boolean) {
    const reach = (phone ? 36 : 58) + (near.visible ? 5 : 0);
    if (near.visible !== d < reach) stale = true;
    near.visible = d < reach;
    far.visible = !near.visible;
    reshape();
  }
  return {
    root,
    update,
    detail,
    crush: dent,
    reshape,
    setRoute: display.setRoute,
    width: lfs.width,
    length: lfs.length,
    dispose() {
      dent();
      root.removeFromParent();
      display.dispose();
      tail.material.dispose();
      for (const mesh of near.children)
        if ((mesh as InstancedMesh).isInstancedMesh)
          (mesh as InstancedMesh).dispose();
    },
  };
}
