import type { Car, Knock } from "./types.ts";
import { dentsOf } from "./car-damage.ts";
import { isFlooded } from "./afloat.ts";
import { carEffects } from "./car-effects.ts";
import { carSound } from "./car-sound.ts";
import { carPoint } from "./driving.ts";
import { game, p } from "./game.ts";
import { jolt } from "./player-camera.ts";
import { mobileGraphics } from "./render-budget.ts";
import { splashes } from "./splashes.ts";
import { isMuted, speaker } from "./tones.ts";

// What the player sees, hears and feels of the cars around them.
let noise: ReturnType<typeof carSound> | undefined,
  effects: ReturnType<typeof carEffects>;

let wet: ReturnType<typeof splashes>;

export function startCrashFeel() {
  effects = carEffects(game.scene, mobileGraphics);
  wet = splashes(game.scene, mobileGraphics, effects.spray, (force, at) => {
    const audio = speaker();
    if (!audio || isMuted()) return;
    noise ??= carSound(audio);
    const eye = game.camera.position;
    noise.splash(force, Math.hypot(at.x - eye.x, at.z - eye.z));
  });
}

// Rings and spray around the people and cars in the water.
export function stirWater(dt: number) {
  if (!p.car && !p.bus && !p.ion) wet.person(p, dt);
  for (const other of game.network.peers.values())
    if (!other.car && !other.aboard) wet.person(other, dt);
  for (const car of game.world.fleet.moving()) wet.car(car, dt);
  wet.step(dt);
}

export function driveNoise(dt: number) {
  const audio = speaker();
  if (!audio) return;
  noise ??= carSound(audio);
  const silent = p.car && (p.car.entry?.mode === "in" || isFlooded(p.car));
  const own = silent ? null : p.car;
  noise.update(
    dt,
    own,
    game.world.fleet.moving(),
    game.camera.position,
    isMuted(),
  );
}
export const driveSmoke = (dt: number) =>
  effects.update(dt, game.world.fleet.moving(), game.camera.position);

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
