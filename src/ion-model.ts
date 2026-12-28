import { fadeAtRange } from "./scenery-fade.ts";
import type { SceneMesh } from "./types.ts";
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Bone,
  Skeleton,
  SkinnedMesh,
  DoubleSide,
  DynamicDrawUsage,
  Sphere,
  Vector3,
} from "three";

// +Z points toward the A cab. The line solver is at grade. Rail heads are
// 154 mm higher, the same datum used by the bogies and boarding deck.
export const ionFloor = 0.48;
export const ionCushion = 0.446;
export const ionJointHalf = 0.299;
export const ionLengths = [7.65, 5.25, 5, 5.25, 7.65];
export const ionCenters = [11.575, 5.125, 0, -5.125, -11.575];
export const ionDoors = [0, 1, 3, 4].map((car) => {
  const single = car === 0 || car === 4;
  const z = single ? (car === 0 ? 0.925 : -0.925) : 0;
  return { car, z, center: ionCenters[car] + z, width: single ? 0.94 : 1.47 };
});

// Four facing rows per bogie. Next to the cab vestibules the outer seat
// pair narrows to one. The three-seat benches face the accessible bays.
export const ionSeats: {
  car: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  approach: number[];
}[] = [];
const seating: {
  car: number;
  x: number;
  z: number;
  yaw: number;
  style: string;
  rise: number;
}[] = [];
const footwellRise = (i: number) => (i === 1 || i === 2 ? 0.056 : 0);
function row(
  car: number,
  x: number,
  z: number,
  yaw: number,
  style: string,
  count: number,
  rise = 0,
) {
  seating.push({ car, x, z, yaw, style, rise });
  const c = Math.round(Math.cos(yaw)),
    s = Math.round(Math.sin(yaw));
  for (let k = 0; k < count; k++) {
    const u = 0.426 * (k - (count - 1) / 2);
    const sx = x + u * c,
      sz = z - u * s;
    ionSeats.push({
      car,
      x: sx,
      y: ionFloor + rise + ionCushion,
      z: sz,
      yaw,
      approach: [s ? Math.sign(sx) * 0.387 : Math.sign(sx) * 0.058, sz],
    });
  }
}
for (const side of [-1, 1]) {
  for (const [i, z] of [-2.68, -2.077, -0.746, -0.143].entries()) {
    const single = i === 3;
    const yaw = i % 2 ? 0 : Math.PI;
    const style = single ? "Solo" : "Twin";
    const count = single ? 1 : 2;
    row(0, side * 0.748, z, yaw, style, count, footwellRise(i));
    row(4, side * 0.748, -z, Math.PI - yaw, style, count, footwellRise(i));
  }
  for (const [i, z] of [-1.28, -0.677, 0.677, 1.28].entries()) {
    row(2, side * 0.748, z, i % 2 ? 0 : Math.PI, "Twin", 2, footwellRise(i));
  }
  for (const car of [1, 3])
    row(car, side * 0.95, -side * 1.565, (-side * Math.PI) / 2, "Triple", 3);
}

const limit = (x: number, min: number, max: number) =>
  Math.max(min, Math.min(x, max));
// The cab-end leaves slide in one direction. The centre pairs part at
// the middle. Use the same clearance for feet crossing in either direction.
export function throughDoor(z: number, open: number) {
  if (!open) return false;
  const f = limit((open - 0.17) / 0.83, 0, 1);
  for (const { center, width } of ionDoors) {
    const dz = (z - center) * Math.sign(center);
    if (
      Math.abs(dz) < width / 2 - 0.193 &&
      f > 0 &&
      (width > 1
        ? Math.abs(dz) < (width * f) / 2 - 0.193
        : dz > width * (0.5 - f) + 0.193)
    )
      return true;
  }
  return false;
}
function clearSpan(x: number, z: number, open: number) {
  if (throughDoor(z, open)) return 1.71;
  const s = Math.abs(z);
  // Aisle widths here include clearance for an avatar's shoulders.
  if (s > 12.002) return 0.94;
  if (s > 11.56) return 0.118 + 1.86 * (s - 11.56);
  if (s > 8.51) return 0.118;
  if (s > 8.089) return 0.118 + 0.598 * (8.51 - s);
  if (s > 7.42) return 0.37;
  if (s > 2.85) {
    const dz = s - 5.125;
    const bench = x * z * dz < 0;
    const aisle = bench ? 0.456 : 0.674;
    const mid = limit((1.1 - Math.abs(dz)) / 0.553, 0, 1);
    return Math.min(0.947, aisle + mid * (0.947 - aisle));
  }
  if (s > 2.16) return 0.37;
  return 0.118 + 0.252 * limit((s - 1.685) / 0.475, 0, 1);
}
export function clampIon(
  x: number,
  z: number,
  plusX = 0,
  minusX = 0,
): [number, number] {
  z = limit(z, -12.933, 12.933);
  const w = clearSpan(x, z, x < 0 ? minusX : plusX);
  return [limit(x, -w, w), z];
}

// The outer rubber folds, inner lining and flexible floor of all four gangways
// share one skin. The lips move rigidly with the neighbouring shells. Between
// them the folds compress on the inside of a bend and spread on the outside.
function connectGangways(part: SceneMesh, cars: Bone[]) {
  const source = part.geometry,
    { position, normal, uv } = source.attributes;
  const n = position.count;
  const p: number[] = [],
    normals: number[] = [],
    coords: number[] = [],
    joints: number[] = [],
    weights: number[] = [],
    index: number[] = [];
  const v = new Vector3();
  for (let i = 0; i < 4; i++) {
    const offset = ionCenters[i] - ionLengths[i] / 2;
    for (let k = 0; k < n; k++) {
      v.fromBufferAttribute(position, k).applyMatrix4(part.matrix);
      const a = limit((v.z + ionJointHalf) / (2 * ionJointHalf), 0, 1);
      p.push(v.x, v.y, v.z + offset);
      joints.push(i, i + 1, 0, 0);
      weights.push(a, 1 - a, 0, 0);
      v.fromBufferAttribute(normal, k).transformDirection(part.matrix);
      normals.push(v.x, v.y, v.z);
      coords.push(uv.getX(k), uv.getY(k));
    }
    for (let k = 0; k < source.index!.count; k++)
      index.push(i * n + source.index!.getX(k));
  }
  const geometry = new BufferGeometry();
  const attr = (
    name: string,
    values: number[],
    n: number,
    Type: Float32ArrayConstructor | Uint16ArrayConstructor = Float32Array,
  ) => geometry.setAttribute(name, new BufferAttribute(new Type(values), n));
  attr("position", p, 3);
  attr("normal", normals, 3);
  attr("uv", coords, 2);
  attr("skinIndex", joints, 4, Uint16Array);
  attr("skinWeight", weights, 4);
  geometry.setIndex(index);
  const inverse = ionCenters.map((z) =>
    new Matrix4().makeTranslation(0, 0, -z),
  );
  const skin = new SkinnedMesh(geometry, part.material);
  skin.name = "ION · gangway lining, folds and floor";
  skin.receiveShadow = true;
  skin.castShadow = true;
  skin.bind(new Skeleton(cars, inverse), new Matrix4());
  return skin;
}

// The GLB is a library of complete components. Each part has a quantization
// transform which belongs after the component placement, including the doors.
export function ionModel(scene: Pick<SceneMesh, "getObjectByName">) {
  const group = new Group();
  group.name = "ION · 504";
  const cars = ionLengths.map((_, i) => {
    const car = new Bone();
    car.name = "ION · section " + i;
    group.add(car);
    return car;
  });
  const sets = new Map<
    string,
    {
      name: string;
      part: SceneMesh;
      items: { car: number; local: Matrix4; slide: number; side: number }[];
    }
  >();
  function put(
    name: string,
    car: number,
    x = 0,
    z = 0,
    yaw = 0,
    slide = 0,
    rise = 0,
  ) {
    const part = scene.getObjectByName(name) as SceneMesh | undefined;
    if (!part?.isMesh) throw new Error("Missing ION component " + name);
    if (!sets.has(name)) sets.set(name, { name, part, items: [] });
    const local = new Matrix4()
      .makeRotationY(yaw)
      .setPosition(x, rise, z)
      .multiply(part.matrix);
    sets.get(name)!.items.push({ car, local, slide, side: Math.sign(x) });
  }
  for (const car of [0, 4]) {
    const yaw = car === 0 ? 0 : Math.PI;
    for (const name of [
      "CabBody",
      "CabWindows",
      car === 0 ? "CabA" : "CabB",
      "Fairway",
      "Conestoga",
      car === 0 ? "Head" : "Tail",
    ]) {
      put(name, car, 0, 0, yaw);
    }
  }
  for (const car of [1, 3]) {
    for (const name of ["Accessible", "AccessibleWindows"])
      put(name, car, 0, 0, car === 1 ? 0 : Math.PI);
  }
  for (const name of ["Centre", "CentreWindows", "Collector"]) put(name, 2);
  for (const car of [0, 2, 4])
    put("Bogie", car, 0, car === 0 ? -1.403 : car === 4 ? 1.403 : 0);
  for (const { car, x, z, yaw, style, rise } of seating)
    put(style, car, x, z, yaw, 0, rise);
  for (const { car, z, center, width } of ionDoors)
    for (const side of [-1, 1]) {
      const single = width < 1;
      for (const d of single ? [-Math.sign(center)] : [-1, 1]) {
        const leaf = single ? "Single" : "Leaf";
        if (single || d === side) {
          put(
            "DoorButton",
            car,
            side * 1.287,
            z + (single ? -d * 0.381 : d * 0.139),
            side > 0 ? 0 : Math.PI,
            d * (single ? 0.966 : 0.76),
          );
        }
        for (const name of [leaf, leaf + "Pane"]) {
          put(
            name,
            car,
            side * 1.287,
            z + (single ? 0 : width * d * 0.25),
            side > 0 ? 0 : Math.PI,
            d * (single ? 0.966 : 0.76),
          );
        }
      }
    }
  const gangways = connectGangways(
    scene.getObjectByName("Gangway")! as SceneMesh,
    cars,
  );
  group.add(gangways);
  fadeAtRange(gangways.material, 130, 164);
  const bounds = new Sphere(new Vector3(), 17);
  gangways.boundingSphere = bounds;
  const batches = Array.from(sets.values(), ({ name, part, items }) => {
    const mat = part.material;
    fadeAtRange(mat, 130, 164);
    if (mat.transparent) {
      mat.depthWrite = false;
      mat.side = DoubleSide;
      mat.forceSinglePass = true;
    }
    const mesh = new InstancedMesh(part.geometry, mat, items.length);
    mesh.name = "ION · " + name;
    mesh.castShadow =
      !mat.transparent &&
      !["Head", "Tail", "Fairway", "Conestoga"].includes(name);
    mesh.receiveShadow = true;
    mesh.boundingSphere = bounds;
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    group.add(mesh);
    return { name, mesh, items };
  });
  const tmp = new Matrix4(),
    flip = new Matrix4().makeRotationY(Math.PI);
  function update(joints: Vector3[], plusX = 0, minusX = 0, direction = 1) {
    for (let i = 0; i < 5; i++) {
      const car = cars[i],
        f = joints[i],
        b = joints[i + 1],
        dx = f.x - b.x,
        dz = f.z - b.z;
      car.position.lerpVectors(f, b, 0.5);
      car.rotation.set(
        -Math.atan2(f.y - b.y, Math.hypot(dx, dz)),
        Math.atan2(dx, dz),
        0,
        "YXZ",
      );
      car.updateMatrixWorld(true);
    }
    bounds.center.copy(cars[2].position);
    bounds.center.y += 2;
    for (const { name, mesh, items } of batches) {
      mesh.visible =
        name === "Fairway"
          ? direction >= 0
          : name === "Conestoga"
            ? direction < 0
            : true;
      if (!mesh.visible) continue;
      const switchEnds = direction < 0 && (name === "Head" || name === "Tail");
      for (let i = 0; i < items.length; i++) {
        const { car, local, slide, side } = items[i];
        tmp.copy(local);
        if (switchEnds) tmp.premultiply(flip);
        if (slide) {
          const t = limit(side > 0 ? plusX : minusX, 0, 1);
          tmp.elements[12] += side * 0.095 * Math.min(1, t / 0.17);
          tmp.elements[14] += (slide * Math.max(0, t - 0.17)) / 0.83;
        }
        tmp.premultiply(cars[switchEnds ? 4 - car : car].matrix);
        mesh.setMatrixAt(i, tmp);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
  update(
    [15.4, 7.75, 2.5, -2.5, -7.75, -15.4].map((z) => new Vector3(0, 0, z)),
  );
  return { group, cars, update };
}
