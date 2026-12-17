import * as T from "three";
import type { Bus, LoopCar } from "./road-types.ts";
import type { Car } from "./types.ts";

const projector: Record<string, [number, number, number]> = {
  sedan: [0.647, 0.71, 2.29],
  suv: [0.683, 0.88, 2.31],
  electric: [0.626, 0.628, 2.238],
  sport: [0.647, 0.679, 2.227],
  supercar: [0.627, 0.47, 2.051],
};

// Keep the light count fixed so entering a car never recompiles the city.
export function carBeams(scene: T.Scene, mobile = false) {
  const beams = (mobile ? [0] : [-1, 1]).map((side) => {
    const light = new T.SpotLight(
      0xf3f7ff,
      0,
      25,
      mobile ? 0.44 : 0.36,
      0.71,
      1.6,
    );
    scene.add(light, light.target);
    return { side, light };
  });
  let previous: Car["mesh"] | null = null;
  let source: Car["mesh"] | null;
  let closest: number;

  function consider(mesh: Car["mesh"], eye: T.Vector3) {
    if (!mesh.root.visible) return;
    const d = mesh.root.position.distanceToSquared(eye);
    const score = mesh === previous ? d * 0.75 : d;
    if (score < closest) {
      closest = score;
      source = mesh;
    }
  }

  return (
    eye: T.Vector3,
    own: Pick<Car, "mesh"> | null | undefined,
    active: Iterable<Car>,
    traffic: { obstacles(): Iterable<LoopCar | Bus> },
  ) => {
    source = own?.mesh ?? null;
    if (!source) {
      closest = 32 ** 2;
      for (const car of active) consider(car.mesh, eye);
      for (const car of traffic.obstacles())
        if (car.kind === "car" && car.mesh) consider(car.mesh, eye);
    }
    previous = source;
    if (!source) {
      for (const { light } of beams) light.intensity = 0;
      return;
    }
    const { root, layout } = source;
    const [x, y, z] = projector[layout] ?? projector.sedan;
    const power = own
      ? 1
      : 1 - T.MathUtils.smoothstep(root.position.distanceTo(eye), 19, 32);
    for (const { side, light } of beams) {
      light.position
        .set(side * x, y, z)
        .multiply(root.scale)
        .applyQuaternion(root.quaternion)
        .add(root.position);
      light.target.position
        .set(side * 0.052, -0.085, 1)
        .applyQuaternion(root.quaternion)
        .add(light.position);
      light.intensity = (mobile ? 238 : 119) * power;
    }
  };
}
