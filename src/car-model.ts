import type { CarModel, SceneMesh } from "./types.ts";
import * as T from "three";
import { maxSteer, seatLayout, steeringRotation } from "./car-layout.ts";
import { fadeVehicle } from "./scenery-fade.ts";
import { mountDoor } from "./car-door.ts";
import { crushable } from "./car-crush.ts";
import { wear } from "./car-damage.ts";
import { fit, type Style } from "./car-mods.ts";

export const bodyPaint = (name: string) => /^paint(_body)?$|body2/.test(name);

// Parked batches and distant cars keep opaque glass. Close moving cars
// have a cabin behind the panes and use single-pass alpha blending.
export function carFinish(source: T.MeshStandardMaterial, paint = 0xffffff) {
  const mat = source.clone();
  if (bodyPaint(mat.name)) {
    mat.map = null;
    mat.color.set(paint);
    mat.roughness = 0.29;
    mat.metalness = 0.48;
  }
  if ((mat as T.MeshPhysicalMaterial).transmission) {
    (mat as T.MeshPhysicalMaterial).transmission = 0;
    mat.transparent = false;
    mat.opacity = 1;
    const lens = mat.name === "lens" || mat.name === "lens_red";
    mat.color.set(
      mat.name === "lens_red" ? 0xa61518 : lens ? 0x9ca8b2 : 0x293847,
    );
    mat.metalness = lens ? 0.27 : 0.58;
    mat.roughness = lens ? 0.23 : 0.19;
  }
  if (mat.name === "light_cover" || mat.name === "glass_smoke") {
    mat.transparent = true;
    mat.depthWrite = false;
    mat.forceSinglePass = true;
  }
  if (mat.name === "light_front") {
    mat.emissive.set(0xe4f1ff);
    mat.emissiveIntensity = 0;
  }
  if (/^light_rear/.test(mat.name)) {
    mat.emissive.set(0xff2110);
    mat.emissiveIntensity = 0.06;
  }
  if (mat.name === "reverse") {
    mat.emissive.set(0xfff9e9);
    mat.emissiveIntensity = 0;
  }
  return mat;
}

const sizes = new WeakMap<T.Object3D, { center: T.Vector3; size: T.Vector3 }>();
function dimensions(scene: T.Object3D) {
  if (sizes.has(scene)) return sizes.get(scene);
  scene.updateMatrixWorld(true);
  const bounds = new T.Box3().setFromObject(scene, true);
  const center = bounds.getCenter(new T.Vector3());
  const size = bounds.getSize(new T.Vector3());
  center.y = bounds.min.y;
  const data = { center, size };
  sizes.set(scene, data);
  return data;
}

// Both glTFs face +Z. Their left front wheels are on +X. A positive
// steering angle turns towards the driver's left. The two right wheels
// already have a half turn in the source, so roll in the axle frame.
interface Wheel {
  object: T.Object3D;
  code: string;
  x: number;
  y: number;
  z: number;
  pivot: T.Group;
  spin: T.Group;
  rest: T.Vector3;
  up: T.Vector3;
  out: T.Vector3;
  // The same wheel on the close model.
  near?: Wheel | undefined;
}

interface Api {
  root: T.Group;
  cabin: T.Object3D;
  door: NonNullable<ReturnType<typeof mountDoor>> | null;
  layout: string;
  steering: number;
  wheelbase: number;
  radius: number;
  axles: { front: Wheel; rear: Wheel };
  width: number;
  detail: (distance: number, mobile?: boolean) => void;
  update: (pose: Options) => void;
  crush: (list?: number[], id?: number) => void;
  dispose: () => void;
}

export interface Options {
  x: number;
  y: number;
  z: number;
  angle: number;
  slope?: T.Matrix4;
  steer?: number;
  travel?: number;
  brake?: boolean;
  reverse?: boolean;
  driver?: object | null;
  lamps?: boolean;
  rig?: object | null;
  body?: { drop?: number[] | undefined } | null;
  pitch?: number;
  roll?: number;
  heave?: number;
}

export function createCar(
  model: CarModel,
  { length, paint, style }: { length: number; paint: number; style?: Style },
  operator?: (cabin: T.Object3D, layout: string) => (steer: number) => void,
) {
  const root = new T.Group();
  const { center, size } = dimensions(model.scene)!;
  const scale = length / size.z;
  root.scale.setScalar(scale);
  const interior = model.scenes?.[2];
  const cabin = interior?.clone() ?? new T.Group();
  const layout: string =
    cabin.userData.layout ??
    (model.scene.getObjectByName("suv") ? "suv" : "sedan");
  const handwheel = cabin.getObjectByName("handwheel");
  const axis = handwheel && new T.Vector3(...seatLayout(layout).axis);
  cabin.position.sub(center);
  cabin.traverse((o: SceneMesh) => {
    if (o.isMesh) o.receiveShadow = true;
  });
  const materials = new Map<
      string | T.MeshStandardMaterial,
      T.MeshStandardMaterial
    >(),
    headlights: T.MeshStandardMaterial[] = [],
    stops: T.MeshStandardMaterial[] = [],
    reverseLights: T.MeshStandardMaterial[] = [];
  function assembly(source: T.Object3D) {
    const hull = source.clone();
    hull.position.sub(center);
    hull.updateMatrixWorld(true);
    const wheels: Wheel[] = [];
    hull.traverse((o: SceneMesh) => {
      const code = /^wheel_([FR][LR])(?:_\d+)?$/.exec(o.name)?.[1];
      if (code) {
        const pivot = o.getWorldPosition(new T.Vector3());
        wheels.push({
          object: o,
          code,
          x: pivot.x * scale,
          y: pivot.y * scale,
          z: pivot.z * scale,
          pivot: new T.Group(),
          spin: new T.Group(),
          rest: new T.Vector3(),
          up: new T.Vector3(),
          out: new T.Vector3(),
        });
      }
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      const original = o.material;
      const isPane =
        interior && source === model.scene && original.name === "glass";
      const key = isPane ? "cabin glass" : original;
      if (!materials.has(key)) {
        const mat = carFinish(original, paint);
        fadeVehicle(mat);
        if (isPane) {
          mat.transparent = true;
          mat.opacity = 0.38;
          mat.depthWrite = false;
          mat.forceSinglePass = true;
        }
        fit(mat, style);
        materials.set(key, mat);
        if (mat.name === "light_front") headlights.push(mat);
        if (/^light_rear/.test(mat.name)) stops.push(mat);
        if (mat.name === "reverse") reverseLights.push(mat);
      }
      o.material = materials.get(key)!;
      if (
        isPane ||
        original.name === "light_cover" ||
        original.name === "glass_smoke"
      )
        o.castShadow = false;
    });
    for (const wheel of wheels) {
      const { object, pivot, spin } = wheel;
      pivot.name = "axle_" + wheel.code;
      pivot.position.copy(object.position);
      object.position.set(0, 0, 0);
      object.parent!.add(pivot);
      // The caliper follows the steering knuckle. Only the hub, disc
      // and tyre rotate about the axle as the car travels.
      pivot.add(spin);
      spin.add(object);
      const caliper = hull.getObjectByName("caliper_" + wheel.code);
      if (caliper) {
        caliper.position.sub(pivot.position);
        pivot.add(caliper);
      }
      wheel.rest.copy(pivot.position);
      const local = new T.Matrix3()
        .setFromMatrix4(pivot.parent!.matrixWorld)
        .invert();
      wheel.up.set(0, 1 / scale, 0).applyMatrix3(local);
      wheel.out.set(1 / scale, 0, 0).applyMatrix3(local);
    }
    root.add(hull);
    return { hull, wheels };
  }
  const near = assembly(model.scene);
  const door = interior ? mountDoor(near.hull, cabin) : null;
  const far = model.scenes?.[1] && assembly(model.scenes[1]);
  root.add(cabin);
  const drive = interior && operator?.(cabin, layout);
  const pane = drive && materials.get("cabin glass");
  if (far) far.hull.visible = false;
  const shells = [
    crushable(root, [near.hull, cabin], layout),
    far && crushable(root, [far.hull]),
  ];
  const stale = [false, false];
  let dents: number[],
    bent: Record<string, number> | null,
    seed = 0;
  // Bend the body to match a list of dents. The level that is out of sight
  // waits until it is needed.
  function crush(list?: number[], id = 0) {
    if (list === dents) return;
    dents = list!;
    seed = (id * 0.37) % 6.28;
    bent = list?.length ? wear(list, layout, api.axles).wheels : null;
    stale.fill(true);
    reshape();
  }
  function reshape() {
    const level = far?.hull.visible ? 1 : 0;
    if (!stale[level]) return;
    stale[level] = false;
    const angle = door?.angle;
    door?.set(0);
    shells[level].set(dents, seed);
    if (angle) door.set(angle);
  }
  const front = near.wheels.find((wheel) => wheel.code === "FL")!;
  const rear = near.wheels.find((wheel) => wheel.code === "RL")!;
  const wheels = far ? [...near.wheels, ...far.wheels] : near.wheels;
  const wheelbase = front.z - rear.z;
  const radius = front.y;
  const orientation = new T.Matrix4(),
    body = new T.Matrix4(),
    tilt = new T.Euler(0, 0, 0, "XZY");
  let last = 0,
    steering = 0;
  // Travel is signed, cumulative, and independent of update frequency.
  function update({
    x,
    y,
    z,
    angle,
    slope,
    steer = 0,
    travel = 0,
    brake = false,
    reverse = false,
    driver,
    lamps = !!driver,
    rig,
    body: stands,
    pitch = 0,
    roll: bank = 0,
    heave = 0,
  }: Options) {
    if (rig !== api) pitch = bank = heave = 0;
    root.position.set(x, y + heave, z);
    orientation.makeRotationY(angle);
    if (slope) orientation.premultiply(slope);
    tilt.set(pitch, 0, bank);
    orientation.multiply(body.makeRotationFromEuler(tilt));
    root.quaternion.setFromRotationMatrix(orientation);
    steer = T.MathUtils.clamp(steer, -maxSteer, maxSteer);
    steering = steeringRotation(steer);
    if (cabin.visible) drive?.(steer);
    if (handwheel) handwheel.quaternion.setFromAxisAngle(axis!, steering);
    const curve = Math.tan(steer) / wheelbase;
    const distance = travel - last;
    last = travel;
    for (const wheel of near.wheels) {
      const side = 1 - curve * wheel.x;
      const sweep = wheel.code[0] === "F" ? curve * wheelbase : 0;
      wheel.spin.rotation.x =
        (wheel.spin.rotation.x +
          (distance / wheel.y) * Math.hypot(side, sweep)) %
        (2 * Math.PI);
      wheel.pivot.rotation.set(
        0,
        Math.atan2(sweep, side) +
          (bent
            ? Math.sign(wheel.x) * Math.min(0.2, bent[wheel.code] * 0.5)
            : 0),
        bent ? Math.min(0.14, bent[wheel.code] * 0.4) : 0,
        "YXZ",
      );
    }
    // Keep the pivots in phase across both distance levels.
    if (far)
      for (const wheel of far.wheels) {
        wheel.pivot.rotation.copy(wheel.near!.pivot.rotation);
        wheel.spin.rotation.x = wheel.near!.spin.rotation.x;
      }
    // The body leans on its springs while the tyres stay on the road.
    for (const wheel of wheels)
      wheel.pivot.position
        .copy(wheel.up)
        .multiplyScalar(
          wheel.z * pitch -
            wheel.x * bank -
            heave +
            (stands?.drop?.[(wheel.code[0] === "F" ? 0 : 2) + +(wheel.x > 0)] ??
              0),
        )
        .add(wheel.rest)
        .addScaledVector(
          wheel.out,
          bent
            ? -Math.sign(wheel.x) * Math.min(0.11, bent[wheel.code] * 0.4)
            : 0,
        );
    for (const mat of headlights) mat.emissiveIntensity = lamps ? 3.15 : 0;
    for (const mat of stops)
      mat.emissiveIntensity = brake ? 2.35 : lamps ? 0.39 : 0.06;
    for (const mat of reverseLights) mat.emissiveIntensity = reverse ? 1.43 : 0;
  }
  if (far)
    for (const wheel of far.wheels)
      wheel.near = near.wheels.find((other) => other.code === wheel.code);
  function detail(distance: number, mobile = false) {
    if (!far) return;
    const reach = drive ? (mobile ? 18 : 30) : mobile ? 11 : 23;
    far.hull.visible = distance > reach + (far.hull.visible ? -1.25 : 1.25);
    if (pane)
      pane.opacity =
        0.3 + 0.7 * T.MathUtils.smoothstep(distance, reach - 8, reach - 1.25);
    near.hull.visible = cabin.visible = !far.hull.visible;
    reshape();
  }
  function dispose() {
    root.removeFromParent();
    for (const shell of shells) shell?.clear();
    // Only materials are per car. Geometry and texture storage are shared.
    for (const mat of materials.values()) mat.dispose();
  }
  const api: Api = {
    root,
    cabin,
    door,
    layout,
    get steering() {
      return steering;
    },
    wheelbase,
    radius,
    axles: { front, rear },
    width: size.x * scale,
    detail,
    update,
    crush,
    dispose,
  };
  return api;
}
