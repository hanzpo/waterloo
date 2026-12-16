import type { Bus, LoopVehicle, Obstacle } from "./road-types.ts";
import type { Player } from "./motion.ts";
import type { Peer } from "./multiplayer.ts";
import type { World } from "./world.ts";
import { bridgeLevel } from "./university-bridge.ts";

type Place = { x: number; z: number };
const bodyEnds = [-1, 1],
  bodyPoints = [-1, 0, 1],
  busPoints = [-4.8, -2.4, 0, 2.4, 4.8];

// At the overpass the same X/Z point can be a pedestrian in the
// gallery or a pedestrian on Ring Road. A new vehicle may also inherit
// the observer's height until its first tyre samples are available.
const onOverpass = ({ x, z, y }: { x: number; z: number; y: number }) =>
  bridgeLevel(x, z, y) !== undefined;

export const within = (o: Place, p: Place, r: number) =>
  Math.abs(o.x - p.x) < r && Math.abs(o.z - p.z) < r;

// Everyone and everything that the drivers near this player must look out for.
export function addPeople(
  list: Obstacle[],
  p: Player,
  pedestrians: Player[],
  peers: Map<number, Peer> | undefined,
  range: number,
) {
  if (!p.ion && !p.bus && !p.car && !p.indoor && !onOverpass(p))
    list.push({
      x: p.x,
      z: p.z,
      r: 0.35,
      vx: p.vx,
      vz: p.vz,
      angle: p.angle,
      still: p.speed < 0.3,
      player: true,
    });
  for (const n of pedestrians)
    if (within(n, p, range) && !onOverpass(n))
      list.push({
        x: n.x,
        z: n.z,
        r: n.down ? 0.9 : 0.32,
        vx: Math.sin(n.angle) * n.speed,
        vz: Math.cos(n.angle) * n.speed,
        angle: n.angle,
        still: n.speed < 0.2,
      });
  for (const peer of peers?.values?.() ?? [])
    if (
      peer.zone === "world" &&
      !peer.car &&
      within(peer, p, range) &&
      !onOverpass(peer) &&
      !peer.aboard
    )
      list.push({
        x: peer.x,
        z: peer.z,
        r: 0.35,
        vx: peer.vx,
        vz: peer.vz,
        angle: peer.angle,
        still: (peer.speed ?? 0) < 0.3,
        player: true,
      });
}

// The cars that people drive, push or park.
export function addCars(
  list: Obstacle[],
  p: Player,
  fleet: World["fleet"],
  sense: number,
  range: number,
) {
  for (const car of fleet?.nearby?.(p, sense) ?? fleet?.cars ?? []) {
    if (!within(car, p, range)) continue;
    const s = Math.sin(car.angle),
      c = Math.cos(car.angle),
      end = car.length / 2 - 0.95,
      v = car.driver || car.loose ? (car.velocity ?? 0) : 0;
    for (const k of bodyPoints)
      list.push({
        x: car.x + s * end * k,
        z: car.z + c * end * k,
        r: 0.95,
        vx: s * v,
        vz: c * v,
        car: true,
        player: !!car.driver,
      });
  }
}

// The vehicles of the loop, as the city buses see them.
export function addLoop(list: Obstacle[], vehicles: LoopVehicle[]) {
  for (const car of vehicles) {
    if (!car.mesh?.root.visible || car.gone) continue;
    const s = Math.sin(car.angle),
      c = Math.cos(car.angle);
    for (const f of bodyEnds) {
      const end = f * (car.length / 2 - 0.95);
      list.push({
        x: car.x + s * end,
        z: car.z + c * end,
        y: car.y,
        r: 0.95,
        vx: s * car.v,
        vz: c * car.v,
      });
    }
  }
}

// The city buses around campus, as the vehicles of the loop see them.
export function addBuses(list: Obstacle[], buses: Bus[]) {
  for (const car of buses) {
    if (!car.line || car.x > 462 || car.x < -320 || Math.abs(car.z) > 620)
      continue;
    const s = Math.sin(car.angle),
      c = Math.cos(car.angle);
    for (const u of busPoints)
      list.push({
        x: car.x + u * s,
        z: car.z + u * c,
        r: 1.3,
        car: true,
        vx: s * car.v,
        vz: c * car.v,
      });
  }
}
