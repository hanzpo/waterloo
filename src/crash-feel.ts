import type { Car, Knock } from "./types.ts";
import { dentsOf } from "./car-damage.ts";
import { carEffects } from "./car-effects.ts";
import { carSound } from "./car-sound.ts";
import type { Surroundings } from "./campus-sound.ts";
import { carPoint } from "./driving.ts";
import { game, p } from "./game.ts";
import { heading, jolt } from "./player-camera.ts";
import { mobileGraphics } from "./render-budget.ts";
import { isMuted, speaker } from "./tones.ts";

// What the player sees, hears and feels of the cars around them.
let noise: ReturnType<typeof carSound> | undefined,
  effects: ReturnType<typeof carEffects>;

export const startCrashFeel = () =>
  (effects = carEffects(game.scene, mobileGraphics));

// Pan a single tyre wash towards the loudest vehicle on a nearby street.
function passingTraffic(sound: ReturnType<typeof carSound>, cabin: boolean) {
  let volume = 0,
    side = 0;
  const yaw = heading();
  function hear(car: { x: number; z: number; v: number }) {
    if (car.v < 1 || car === p.bus?.car) return;
    const x = car.x - p.x,
      z = car.z - p.z;
    const d = 16 + x * x + z * z;
    if (d > 1600) return;
    const level = (Math.min(1, car.v / 13) * 16) / d;
    if (level <= volume) return;
    volume = level;
    side = (x * Math.cos(yaw) - z * Math.sin(yaw)) / Math.sqrt(d);
  }
  for (const car of game.traffic.obstacles()) hear(car);
  for (const car of game.early("town")?.obstacles() ?? []) hear(car);
  sound.passing(cabin ? volume * 0.72 : volume, side);
}

let nextPass = 0;
export function driveNoise(dt: number, out: GainNode, place: Surroundings) {
  noise ??= carSound(out);
  if (out.context.currentTime >= nextPass) {
    nextPass = out.context.currentTime + 0.1;
    if (place === "room") noise.passing(0, 0);
    else passingTraffic(noise, place === "cabin");
  }
  const own = p.car?.entry?.mode === "in" ? null : p.car;
  noise.update(
    dt,
    own,
    game.world.fleet.moving(),
    game.camera.position,
    place === "room",
    p.bus?.car.v ??
      p.ion?.trip.speed ??
      (p.seated?.kind === "passenger" ? p.speed : 0),
  );
}
export const driveSmoke = (dt: number) =>
  effects.update(dt, game.world.fleet.moving(), game.camera.position);

export function bodyImpact({ x, z }: { x: number; z: number }, speed: number) {
  if (!noise || isMuted()) return;
  const dx = x - p.x,
    dz = z - p.z,
    yaw = heading();
  const distance = Math.hypot(dx, dz);
  const side =
    (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / Math.max(4, distance);
  noise.impact(speed, distance, side);
}

export function crashed(
  car: Car,
  hit: Pick<Knock, "y" | "z" | "at" | "speed" | "along">,
  own: boolean,
  marks: boolean,
) {
  effects.crash(car, hit, marks);
  const bus = game.traffic.bump(hit, game.network.clock());
  if (own || (bus && bus === p.bus?.car))
    jolt(Math.max(0, hit.speed - 1.5) / 18);
  if (!speaker() || isMuted()) return;
  const eye = game.camera.position;
  noise?.crash(
    hit.speed,
    hit.along,
    marks && hit.speed > 8,
    Math.hypot(car.x - eye.x, car.z - eye.z),
  );
}
// Someone else's car got a new dent. Their game knows the crash, and this one
// shows it from the dent.
export function damaged(car: Car, more: number) {
  const d = dentsOf(car.dents).at(-1)!;
  const at = carPoint(car, d.x, d.z);
  if (Math.hypot(at.x - p.x, at.z - p.z) > 90) return;
  const s = Math.sin(car.angle),
    c = Math.cos(car.angle);
  crashed(
    car,
    {
      y: d.y,
      z: d.z,
      at: [at.x, at.z, c * d.nx + s * d.nz, c * d.nz - s * d.nx],
      speed: 2 + more * 0.4,
      along: 0,
    },
    false,
    true,
  );
}
