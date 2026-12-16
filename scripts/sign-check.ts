// Knocks down every sign in the finished scene and checks that each one lies
// flat on the ground and then goes back exactly as it was.
import type { SceneMesh } from "../src/types.ts";
import { Matrix4, Vector3 } from "three";
import { offlineWorld } from "./offline-world.ts";

const { world } = await offlineWorld({
  withBuildings: true,
  cityArea: [-10300, -9700, 9700, 9500],
});
const { breakableSigns } = await import("../src/street-signs.ts");
const { signById, streetSigns } = await import("../src/sign-list.ts");
world.group.updateMatrixWorld(true);

if (signById.size !== streetSigns.length) throw Error("Two signs share an id");
const began = performance.now();
const signs = breakableSigns(world);
signs.register(world.group);
const ready = performance.now() - began;

const numbers = (o: SceneMesh) => {
  const a = o.isInstancedMesh
    ? o.instanceMatrix!
    : o.geometry?.attributes.position;
  return a && ("data" in a ? a.data : a).array;
};
const before = new Map<ArrayLike<number>, ArrayLike<number>>();
world.group.traverse((o) => {
  const array = numbers(o);
  if (array) before.set(array, array.slice());
});

const faults: string[][] = [];
const times: [number, string][] = [];
let slowest = 0,
  far = 0;
const point = new Vector3(),
  at = new Matrix4(),
  lo = new Vector3(),
  hi = new Vector3();
for (const [i, sign] of streetSigns.entries()) {
  const way = (i * 7) % 63,
    speed = 3 + ((i * 5) % 32);
  const t = performance.now();
  signs.fell(sign.id, way, speed);
  const took = performance.now() - t;
  if (took > slowest) slowest = took;
  times.push([took, sign.id]);
  const fallen = signs.down.get(sign)!;
  fallen.at -= 100;
  signs.tick(null, () => []);
  far = Math.max(far, fallen.fall.far);
  lo.setScalar(Infinity);
  hi.setScalar(-Infinity);
  let top = -Infinity,
    bottom = Infinity,
    corners = 0;
  for (const { piece } of fallen.parts.values())
    for (const o of (piece?.children ?? []) as SceneMesh[]) {
      const { position } = o.geometry.attributes;
      for (let k = 0; k < (o.isInstancedMesh ? o.count! : 1); k++) {
        at.copy(o.matrix);
        if (o.isInstancedMesh) {
          const m = new Matrix4();
          o.getMatrixAt!(k, m);
          at.multiply(m);
        }
        for (let j = 0; j < position.count; j++) {
          point.fromBufferAttribute(position, j).applyMatrix4(at);
          corners++;
          lo.min(point);
          hi.max(point);
          point.applyMatrix4(piece!.matrix);
          top = Math.max(top, point.y);
          bottom = Math.min(bottom, point.y);
        }
      }
    }
  const want = sign.box;
  const off = Math.max(
    ...lo.toArray().map((n, k) => Math.abs(n - want[k])),
    ...hi.toArray().map((n, k) => Math.abs(n - want[k + 3])),
  );
  if (!corners) faults.push([sign.id, "no geometry"]);
  else if (off > 0.05)
    faults.push([sign.id, "box differs by " + off.toFixed(2), want.join()]);
  const { last } = fallen.fall;
  const wide = Math.max(want[3] - want[0], want[5] - want[2]);
  if (corners && top - last > wide + 0.5)
    faults.push([sign.id, "stands " + (top - last).toFixed(2) + " m high"]);
  if (corners && bottom < last - 1)
    faults.push([sign.id, "buried " + (last - bottom).toFixed(2) + " m"]);
}
signs.mendAll();
for (const [now, held] of before)
  for (let k = 0; k < held.length; k++)
    if (!Object.is(held[k], now[k])) {
      faults.push(["mesh", "not restored"]);
      break;
    }
console.log(
  `${streetSigns.length} signs, ready in ${ready.toFixed(0)} ms, slowest hit ${slowest.toFixed(1)} ms, longest throw ${far.toFixed(1)} m`,
);
times.sort((a, b) => b[0] - a[0]);
console.log(
  "Slowest:",
  times
    .slice(0, 8)
    .map(([ms, id]) => id + " " + ms.toFixed(1))
    .join(", "),
);
for (const fault of faults) console.log(...fault);
process.exitCode = faults.length ? 1 : 0;
