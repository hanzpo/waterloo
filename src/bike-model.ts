import type { Board, SceneMesh } from "./types.ts";
import type { Player } from "./motion.ts";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import * as T from "three";
import { bodyPaint } from "./car-model.ts";
import { bikeLayout } from "./bike-layout.ts";
import { rollWheels } from "./wheel-contact.ts";

export { bikeLayout };

let source: GLTF | null = null,
  frame: T.Matrix4 | null = null;
const vector = new T.Vector3(),
  turn = new T.Quaternion(),
  spin = new T.Quaternion(),
  axisX = new T.Vector3(1, 0, 0),
  axisY = new T.Vector3(0, 1, 0);

function vertices(
  mesh: SceneMesh,
  into: T.Matrix4,
  each: (v: T.Vector3) => void,
) {
  const a = mesh.geometry.attributes.position;
  for (let i = 0; i < a.count; i++)
    each(vector.fromBufferAttribute(a, i).applyMatrix4(into));
}
const under = (o: SceneMesh, name: string) => {
  for (let a = o; a; a = a.parent as SceneMesh)
    if (a.name === name) return true;
  return false;
};

// Measure the saddle, grips and pedals once from the parked model.
export function setBikeModel(gltf: GLTF, length: number) {
  if (source) return;
  source = gltf;
  const root = gltf.scene;
  root.updateMatrixWorld(true);
  const bounds = new T.Box3().setFromObject(root, true);
  const size = bounds.getSize(new T.Vector3()),
    center = bounds.getCenter(new T.Vector3());
  const fit = length / Math.max(size.x, size.z);
  frame = new T.Matrix4()
    .makeScale(fit, fit, fit)
    .multiply(
      new T.Matrix4().makeTranslation(-center.x, -bounds.min.y, -center.z),
    );
  const node = (name: string) => root.getObjectByName(name);
  const at = (name: string) =>
    node(name)!
      .getWorldPosition(new T.Vector3())
      .applyMatrix4(frame!)
      .toArray();
  const bar = node("handlebar");
  bikeLayout.pivot = at("handlebar");
  bikeLayout.axis = axisY
    .clone()
    .applyQuaternion(bar!.getWorldQuaternion(new T.Quaternion()))
    .normalize()
    .toArray();
  const crank = at("cranks");
  bikeLayout.crank = crank;
  bikeLayout.pedals = [-1, 1].map((side) => {
    const p = at(side > 0 ? "pedal_L_mesh" : "pedal_R_mesh");
    return [p[0], p[1] - crank[1], p[2] - crank[2]];
  });
  const [, frontRadius, front] = at("wheel_F"),
    [, rearRadius, rear] = at("wheel_R");
  bikeLayout.axles = {
    front,
    rear,
    radii: [frontRadius, rearRadius],
    belly: bikeLayout.axles.belly,
  };
  const grips = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  const edge = [Infinity, -Infinity];
  const meshes: SceneMesh[] = [];
  root.traverse((o) => o.isMesh && meshes.push(o));
  const bars = meshes.filter(
    (o) => under(o, "handlebar_mesh") || under(o, "handlebar_fittings"),
  );
  const place = new T.Matrix4();
  for (const mesh of bars)
    vertices(mesh, place.multiplyMatrices(frame, mesh.matrixWorld), (v) => {
      edge[0] = Math.min(edge[0], v.x);
      edge[1] = Math.max(edge[1], v.x);
    });
  for (const mesh of bars)
    vertices(mesh, place.multiplyMatrices(frame, mesh.matrixWorld), (v) => {
      const k = v.x > 0 ? 1 : 0;
      if (Math.abs(v.x - edge[k]) > 0.06) return;
      grips[k][0] += v.x - (k ? 0.035 : -0.035);
      grips[k][1] += v.y;
      grips[k][2] += v.z;
      grips[k][3]++;
    });
  bikeLayout.grips = grips.map(([x, y, z, n]) => [x / n, y / n, z / n]);
  let top = -Infinity,
    seat = [0, 0, 0];
  const moving = ["handlebar", "cranks", "kickstand", "wheel_R", "wheel_F"];
  const frameParts = meshes.filter((o) => !moving.some((n) => under(o, n)));
  const span = [crank[2] - 0.4, crank[2] + 0.05];
  for (const mesh of frameParts)
    vertices(mesh, place.multiplyMatrices(frame, mesh.matrixWorld), (v) => {
      if (v.z > span[0] && v.z < span[1] && Math.abs(v.x) < 0.12)
        top = Math.max(top, v.y);
    });
  let n = 0;
  for (const mesh of frameParts)
    vertices(mesh, place.multiplyMatrices(frame, mesh.matrixWorld), (v) => {
      if (v.z > span[0] && v.z < span[1] && v.y > top - 0.02) {
        seat[0] += v.x;
        seat[1] += v.y;
        seat[2] += v.z;
        n++;
      }
    });
  bikeLayout.saddle = [0, top, seat[2] / n];
  bikeLayout.ready = true;
}

export function bikeGrip(side: number, steer: number, target: T.Vector3) {
  const { pivot, axis, grips } = bikeLayout;
  const g = grips[side > 0 ? 1 : 0];
  turn.setFromAxisAngle(vector.fromArray(axis), steer);
  return target
    .set(g[0] - pivot[0], g[1] - pivot[1], g[2] - pivot[2])
    .applyQuaternion(turn)
    .add(vector.fromArray(pivot));
}

export function bikePedal(side: number, crank: number, target: T.Vector3) {
  const p = bikeLayout.pedals[side > 0 ? 1 : 0];
  const c = Math.cos(crank),
    s = Math.sin(crank);
  const [x, y, z] = bikeLayout.crank;
  return target.set(x + p[0], y + p[1] * c - p[2] * s, z + p[1] * s + p[2] * c);
}

// A separate bike for a rider or one parked away from its rack.
export function createBike(paint = 0x294150) {
  if (!source) return null;
  const root = new T.Group();
  const rig = source.scene.clone();
  rig.matrixAutoUpdate = false;
  rig.matrix.copy(frame!);
  root.add(rig);
  const tint = new T.Color(paint);
  rig.traverse((o: SceneMesh) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    if (bodyPaint(o.material.name)) {
      o.material = o.material.clone();
      o.material.color.multiply(tint);
    }
  });
  const part = (name: string) => {
    const o = rig.getObjectByName(name)!;
    return { o, base: o.quaternion.clone() };
  };
  const bar = part("handlebar"),
    front = part("wheel_F"),
    rear = part("wheel_R"),
    cranks = part("cranks"),
    stand = part("kickstand"),
    pedals = [part("pedal_L"), part("pedal_R")];
  const fold = new T.Quaternion().setFromAxisAngle(axisX, 1.45);
  function update({
    travel = 0,
    crank = 0,
    steer = 0,
    ride = 0,
  }: { travel?: number; crank?: number; steer?: number; ride?: number } = {}) {
    bar.o.quaternion
      .copy(bar.base)
      .multiply(turn.setFromAxisAngle(axisY, steer));
    front.o.quaternion
      .copy(front.base)
      .multiply(
        spin.setFromAxisAngle(axisX, travel / bikeLayout.axles.radii[0]),
      );
    rear.o.quaternion
      .copy(rear.base)
      .multiply(
        spin.setFromAxisAngle(axisX, travel / bikeLayout.axles.radii[1]),
      );
    cranks.o.quaternion
      .copy(cranks.base)
      .multiply(spin.setFromAxisAngle(axisX, crank));
    for (const p of pedals)
      p.o.quaternion
        .copy(p.base)
        .multiply(spin.setFromAxisAngle(axisX, -crank));
    stand.o.quaternion
      .copy(stand.base)
      .slerp(turn.copy(fold).multiply(stand.base), Math.min(1, ride));
    rig.updateMatrixWorld(true);
  }
  update();
  return { root, update };
}

// Bikes ridden away from a rack stay where their rider left them.
export function parkedBikes(scene: T.Scene, bikes: Board[]) {
  const shown = new Map<
    Board,
    NonNullable<ReturnType<typeof createBike>> & { spot?: string | undefined }
  >();
  return (p: Player, eye: { x: number; z: number }, range = 80) => {
    for (const bike of bikes) {
      const keep =
        bike.moved &&
        !bike.held &&
        !bike.away &&
        bike !== p.board &&
        (bike.x - eye.x) ** 2 + (bike.z - eye.z) ** 2 < range * range;
      let rig = shown.get(bike);
      if (!keep) {
        if (rig) rig.root.visible = false;
        continue;
      }
      if (!rig) {
        const made = createBike(bike.paint);
        if (!made) return;
        rig = made;
        shown.set(bike, rig);
        scene.add(rig.root);
      }
      rig.root.visible = true;
      if (bike.aboard) {
        rig.root.position.set(bike.x, bike.y!, bike.z);
        rig.root.rotation.set(0, bike.angle, 0);
        rig.spot = undefined;
        continue;
      }
      const spot = [bike.x, bike.y, bike.z, bike.angle].join();
      if (rig.spot === spot) continue;
      rig.spot = spot;
      const { x, z, angle } = bike;
      const on = rollWheels(null, x, z, angle, bike.y!, bikeLayout.axles, 0);
      rig.root.position.set(x, on.y, z);
      rig.root.rotation.set(on.pitch, angle, 0, "YXZ");
    }
  };
}
