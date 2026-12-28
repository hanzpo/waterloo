import { delta, damp } from "./motion.ts";
import { groundY } from "./ground-height.ts";
import { limitCamera } from "./camera-limits.ts";
import { PI } from "./build.ts";
import { topSpeed } from "./driving.ts";
import { game, p } from "./game.ts";
import { $ } from "./page.ts";
import { dragging } from "./pointer-look.ts";
import { clamp, ease } from "./scalar.ts";
import { transitView } from "./transit-view.ts";
import { isIndoors, planLocation } from "./whereabouts.ts";

const canvas = $("game");
// The view from outside a bus or train that the player rides in.
const rideView = transitView();
export const look = { yaw: 0, pitch: 0.022, zoom: 5.55 };
let distance = look.zoom,
  lastTurn = -Infinity,
  shake = 0,
  // The seat height that the view follows, and its shift to a car door.
  rideY = 0,
  shiftX = 0,
  shiftZ = 0;

export const heading = () => rideView.yaw ?? look.yaw;
export const outsideView = () => rideView.active;

export function face(yaw: number, pitch: number) {
  look.yaw = yaw;
  look.pitch = pitch;
}
export const resetDistance = () => (distance = look.zoom);
// Lets the view swing behind the vehicle at once.
export const followVehicle = () => (lastTurn = -Infinity);
export const jolt = (amount: number) => (shake = Math.min(1, shake + amount));

export function turnView(dx: number, dy: number, now: number) {
  if (rideView.orbit(dx, dy, now)) return;
  look.yaw += dx;
  look.pitch =
    p.ion || p.bus
      ? clamp(look.pitch + dy, -0.58, 0.98)
      : clamp(look.pitch + dy, -PI / 2, PI / 2);
  lastTurn = now;
}
export function zoomView(amount: number) {
  if (!rideView.scroll(amount))
    look.zoom = clamp(look.zoom + amount * 0.006, 2.3, 8);
}
export function changeRideView() {
  if (!p.ion && !p.bus) return;
  rideView.toggle(p);
  $("rideCamera").ariaPressed = String(rideView.active);
  canvas.animate([{ opacity: 0.35 }, { opacity: 1 }], {
    duration: 160,
    easing: "ease-out",
  });
}

// Turns the view with the vehicle, into the seat or with the elevator,
// unless the player is looking around.
function steer(dt: number, now: number, driving: boolean, pace: number) {
  // Keep a parked driver's chosen view until the car moves again.
  const followCar = driving && (lastTurn === -Infinity || p.speed > 0.15);
  if ((p.board || followCar) && now - lastTurn > 1250 && !dragging()) {
    // In a slide the view turns towards where the car goes.
    const { velocity: ahead = 0, slide = 0 } = p.car ?? {};
    const lead = driving && ahead > 4 ? 0.55 * Math.atan2(slide, ahead) : 0;
    look.yaw +=
      delta(look.yaw, p.angle + lead + PI) *
      (1 - Math.exp(-(driving ? 5.2 : 4) * dt));
    if (driving) look.pitch = damp(look.pitch, 0.302 - 0.07 * pace, 4.5, dt);
  }
  const seat = p.seated;
  if (
    (seat?.kind === "campus" || seat?.kind === "ion" || seat?.kind === "bus") &&
    !seat.leaving &&
    seat.t < 1 &&
    !dragging()
  ) {
    look.yaw +=
      delta(look.yaw, seat.target.angle + PI) * (1 - Math.exp(-5.55 * dt));
    look.pitch = damp(look.pitch, 0.165, 6, dt);
  }
  const trip = game.lifts.moving()?.camera;
  if (trip) {
    look.yaw += delta(look.yaw, trip.heading + PI) * (1 - Math.exp(-12 * dt));
    look.pitch = damp(look.pitch, 0.012, 12, dt);
  }
  return trip;
}

const probe = { x: 0, y: 0, z: 0, overCars: false };
// How far the camera can go back before a wall.
function clearDistance(wanted: number, x: number, z: number, driving: boolean) {
  const flat = Math.cos(look.pitch),
    dx = Math.sin(look.yaw) * flat,
    dz = Math.cos(look.yaw) * flat;
  // Wall height intervals use the occupant's floor. A raised follow camera
  // must stay on the same side of the facade.
  probe.y = p.y;
  probe.overCars = driving;
  for (let t = 0.22; t < wanted; t += 0.16) {
    probe.x = x + dx * t;
    probe.z = z + dz * t;
    if (game.world.walls.resolve(probe, 0.18, true))
      return Math.max(0.21, t - 0.15);
  }
  return wanted;
}

function rattle(now: number) {
  const { camera } = game,
    t = now * 0.001;
  camera.position.x += 0.16 * shake * Math.sin(t * 71);
  camera.position.y += 0.13 * shake * Math.sin(t * 83 + 1);
  camera.position.z += 0.16 * shake * Math.sin(t * 64 + 2);
  camera.rotateZ(0.022 * shake * Math.sin(t * 57));
}

// Returns how far the view is inside an elevator, from 0 to 1.
function follow(dt: number, now: number) {
  const { camera, world, traffic } = game,
    { avatar } = game.pose;
  // While walking up to a car door or climbing in, follow the person, not
  // the car. Swing behind the car once they are mostly seated.
  const seat = p.car?.entry && p.seatBlend < 0.6 ? p.seatFrame : null;
  const driving = !!p.car && !seat;
  const pace = driving ? Math.min(1, p.speed / topSpeed) : 0;
  rideY =
    driving && Math.abs(rideY - p.y) < 1.5 ? damp(rideY, p.y, 10, dt) : p.y;
  const rate = 1 - Math.exp(-6 * dt);
  shiftX += ((seat ? seat.elements[12] - p.x : 0) - shiftX) * rate;
  shiftZ += ((seat ? seat.elements[14] - p.z : 0) - shiftZ) * rate;
  const fx = p.x + shiftX + p.aside * Math.cos(p.angle),
    fz = p.z + shiftZ - p.aside * Math.sin(p.angle);
  const trip = steer(dt, now, driving, pace);
  const { yaw, pitch, zoom } = look;
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw),
    cp = Math.cos(pitch);
  const plan = !!planLocation(p);
  const wanted = driving
    ? Math.max(6.9, zoom + 2.2) + 1.7 * pace
    : plan || isIndoors(p)
      ? Math.min(2.85, zoom)
      : zoom + (p.board ? 1 : 0);
  const d = clearDistance(wanted, fx, fz, driving);
  distance = Math.min(d, damp(distance, d, driving ? 3.2 : 7, dt));
  const r = trip ? distance * (1 - trip.inside) : distance;
  const tilt = Math.sin(pitch),
    rise = tilt * r,
    reach = cp * r;
  const focus =
    rideY +
    1.23 -
    (p.seated?.target ? p.seatBlend * 0.441 : 0) +
    (driving ? 0 : p.ride * 0.15 - (p.crouch ?? 0) * 0.42);
  // Raise the eye and its aim together to clear the roof or the ground.
  const clearance = driving ? 1.29 : 0.45 * Math.min(0, tilt) ** 2;
  const sight = focus + Math.max(rise, clearance);
  const aim = sight - rise;
  const x = fx + sin * reach,
    z = fz + cos * reach;
  // When a wall shortens the chase view, lift over the car. Ease out of
  // this correction as the driver pans up through the horizon.
  const chase = driving
    ? focus + clearance + Math.max(0, 5.94 - r) * 1.045 * ease(pitch / (PI / 4))
    : sight;
  camera.position.set(x, Math.max(groundY(x, z, p.y) + 0.35, sight, chase), z);
  const tooClose = limitCamera(camera.position, p, {
    plan,
    sight,
    lift: !!trip,
  });
  avatar.visible =
    !tooClose && r > 0.69 && (reach > 0.69 || camera.position.y > focus + 0.95);
  if (trip) camera.position.y = p.y + 1.42 + 0.132 * trip.inside;
  if (trip && trip.inside > 0.01) {
    const g = trip.inside;
    camera.lookAt(p.x - g * sin, aim + 0.623 * g, p.z - g * cos);
  } else if (cp < 0.000001) {
    // At a pole lookAt has no horizontal direction from which to recover yaw.
    camera.rotation.set(-pitch, yaw, 0, "YXZ");
  } else camera.lookAt(fx, aim, fz);
  shake *= Math.exp(-5.5 * dt);
  if ((driving || p.bus) && shake > 0.01) rattle(now);
  if (p.ion) avatar.visible = world.track.camera(p, camera, yaw, pitch);
  else if (p.bus) avatar.visible = traffic.camera(p, camera, yaw, pitch);
  return trip?.inside ?? 0;
}

export function updateView(dt: number, now: number) {
  const { camera, world, basketball } = game;
  const fov = innerWidth < 680 ? 63 : 54;
  const outside = rideView.update(
    p,
    camera,
    world.walls,
    dt,
    now,
    dragging(),
    fov,
  );
  const inside = outside || basketball.active ? 0 : follow(dt, now);
  if (basketball.active) basketball.cameraView(dt);
  if (outside) game.pose.avatar.visible = true;
  if (p.ion) {
    const fade = world.track.fade(p);
    if (fade || canvas.style.opacity)
      canvas.style.opacity = fade ? String(1 - fade) : "";
  }
  const rush = p.car
    ? 13 * Math.min(1, p.speed / topSpeed) ** 1.3
    : Math.min(p.speed * 0.8, 6);
  camera.fov = damp(
    camera.fov,
    outside
      ? rideView.fieldOfView(fov)
      : basketball.active
        ? Math.max(fov, 63)
        : fov + rush + inside * 18,
    5,
    dt,
  );
  camera.updateProjectionMatrix();
}
