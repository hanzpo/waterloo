import type { Bus } from "./road-types.ts";
import type { BusRide, TrainRide } from "./types.ts";
import type { Walls, Player } from "./motion.ts";
import type { PerspectiveCamera } from "three";
import { Vector3 } from "three";
import { clamp } from "./scalar.ts";
import { damp, delta } from "./motion.ts";
import { ionLengths } from "./ion-model.ts";
import { approachGap, ceiling, clearReach, roofAt } from "./transit-sight.ts";

export function transitView() {
  const focus = new Vector3();
  const bounds = Array.from(
    { length: 8 * ionLengths.length },
    () => new Vector3(),
  );
  const eye = { x: 0, y: 0, z: 0, overCars: true };
  const aim = new Vector3(),
    offset = new Vector3();
  // The line of sight that the last sweep settled on.
  const shot = {
    n: 0,
    sin: 0,
    cos: 0,
    clear: 0,
    span: 0,
    rise: 0,
    limit: 0,
    horizontal: 0,
    vertical: 0,
  };
  let ride: BusRide | TrainRide | null,
    yaw: number | undefined,
    pitch: number,
    zoom: number,
    distance: number | undefined,
    lift: number | undefined,
    last: number,
    reach: number | undefined,
    steering: boolean,
    held: boolean,
    raise: number,
    arm: number,
    near: boolean;

  function toggle(p: Player) {
    const aboard = p.bus || p.ion;
    ride = ride === aboard ? null : aboard;
    yaw = distance = lift = reach = undefined;
    steering = held = near = false;
    zoom = 1;
    last = -Infinity;
  }

  function orbit(dx: number, dy: number, now: number) {
    if (yaw === undefined) return false;
    if (!held) {
      held = true;
      const flat = Math.hypot(offset.x, offset.z);
      yaw = Math.atan2(offset.x, offset.z);
      pitch = Math.atan2(offset.y, flat);
      distance = offset.length();
      arm = 1;
      raise = 0;
    }
    yaw += dx;
    pitch = clamp(pitch + dy, 0.085, 1.12);
    last = now;
    return true;
  }

  function scroll(dy: number) {
    if (!ride) return false;
    zoom = clamp(zoom + dy * 0.0018, 0.84, 1.8);
    return true;
  }

  function range(
    n: number,
    sin: number,
    cos: number,
    up: number,
    horizontal: number,
    vertical: number,
  ) {
    const flat = Math.sqrt(1 - up * up);
    let fit = 0;
    for (let j = 0; j < n; j++) {
      const corner = bounds[j];
      const along = sin * corner.x + cos * corner.z;
      const across = cos * corner.x - sin * corner.z;
      const high = flat * corner.y - up * along;
      const depth = flat * along + up * corner.y;
      fit = Math.max(
        fit,
        depth +
          Math.max(Math.abs(across) / horizontal, Math.abs(high) / vertical),
      );
    }
    return fit;
  }

  function steer(
    walls: Walls,
    dt: number,
    bus: Bus | undefined,
    count: number,
    horizontal: number,
    vertical: number,
  ) {
    const old = Math.atan2(offset.x, offset.z);
    const elevation = Math.atan2(offset.y, Math.hypot(offset.x, offset.z));
    const target = Math.atan2(aim.x, aim.z);
    const tilt = Math.atan2(aim.y, Math.hypot(aim.x, aim.z));
    const length = offset.length();
    const step = Math.max(0.002, dt * (bus ? 1.62 : 1.4));
    const angle = old + clamp(delta(old, target), -step, step);
    const pitch = elevation + clamp(tilt - elevation, -step, step);
    const radius = clamp(
      aim.length(),
      (1 - step) * length,
      (1 + step) * length,
    );
    let best = Infinity;

    // Shorten the arm only as far as the body still fits. A view on the
    // far side of a wall can be clear at both ends and blocked in between.
    function tryView(a: number, incline: number) {
      const v = clamp(incline, 0.006, 1.567);
      const sin = Math.sin(a),
        cos = Math.cos(a);
      const up = Math.sin(v),
        flat = Math.cos(v);
      let fit = 0.923 * range(count, sin, cos, up, horizontal, vertical);
      if (near) fit = Math.min(fit, (1 - step) * length);
      let distance = Math.max(radius, fit);
      const span = distance * flat;
      const clear = clearReach(walls, focus, sin, cos, span, distance * up);
      if (clear < span) {
        distance = clear / flat;
        if (distance < fit) return;
      }
      const cost =
        (v - pitch) ** 2 +
        ((a - angle) * Math.max(0.33, flat)) ** 2 +
        (near ? 0.1 : 1) * ((distance - radius) / length) ** 2;
      if (cost >= best) return;
      eye.x = focus.x + distance * flat * sin;
      eye.y = focus.y + distance * up;
      eye.z = focus.z + distance * flat * cos;
      const roof = roofAt(eye.x, eye.z);
      if (roof! > focus.y + 1.6 && eye.y > roof! - 1.38) return;
      if (
        near &&
        distance * up < roofOver(count, eye.x - focus.x, eye.z - focus.z)
      )
        return;
      if (walls.resolve(eye, 0.25, true)) return;
      best = cost;
      aim.copy(eye).sub(focus);
    }
    tryView(angle, pitch);
    if (best <= step * step * 0.6) return;
    tryView(old, elevation);
    tryView(old, pitch);
    tryView(angle, elevation);
    for (let d = step * 0.6; d < 1.8 && d * d < best * 4; d *= 1.8) {
      for (const side of [-d, d]) {
        tryView(angle + side, pitch);
        tryView(angle, pitch + side);
        tryView(angle + side, pitch + d);
      }
    }
  }

  // How high the eye must be to stay out of the vehicle at this spot.
  function roofOver(count: number, x: number, z: number) {
    let top = -Infinity;
    for (let i = 0; i < count; i += 8) {
      const a = bounds[i],
        b = bounds[i + 1],
        c = bounds[i + 4];
      const inside = (end: Vector3) => {
        const u = end.x - a.x,
          v = end.z - a.z,
          length = Math.hypot(u, v);
        const along = ((x - a.x) * u + (z - a.z) * v) / length;
        return along > -1 && along < length + 1;
      };
      if (inside(b) && inside(c)) top = Math.max(top, bounds[i + 2].y + 0.9);
    }
    return top;
  }

  // Keep the boom inside the street when widening the view. A distant
  // eye can swing to the other side of a block to avoid a single corner.
  function fieldOfView(base: number) {
    if (zoom <= 1) return base;
    return (360 / Math.PI) * Math.atan(Math.tan((base * Math.PI) / 360) * zoom);
  }

  // Point the view at the middle of the vehicle. Returns its heading.
  function centre(p: Player, bus: Bus | undefined) {
    if (bus) {
      focus.copy(bus.mesh!.root.position);
      focus.y += 1.7;
      return bus.angle;
    }
    const { direction, model } = p.ion!.trip;
    const { cars } = model!;
    const a = cars[0].position,
      b = cars[4].position;
    focus.set(0, 0, 0);
    for (const car of cars) focus.add(car.position);
    focus.divideScalar(cars.length);
    focus.y += 1.95;
    return Math.atan2(a.x - b.x, a.z - b.z) + (direction < 0 ? Math.PI : 0);
  }

  // Project each section separately. The cabs swing out on the King bend.
  function outline(p: Player, bus: Bus | undefined) {
    const cars = p.ion?.trip.model!.cars!;
    let n = 0;
    for (let i = 0; i < (bus ? 1 : cars.length); i++) {
      const body = bus ? bus.mesh!.root : cars[i];
      const end = (bus ? bus.length : ionLengths[i]) / 2;
      const side = bus ? bus.width / 2 : 1.335;
      const roof = bus?.height ?? 3.86;
      for (let j = 0; j < 8; j++) {
        const corner = bounds[n++];
        corner.set(j & 1 ? side : -side, j & 2 ? roof : 0, j & 4 ? end : -end);
        corner.applyQuaternion(body.quaternion).add(body.position).sub(focus);
      }
    }
    return n;
  }

  // Use both halves of the cab change to turn. A narrow screen needs
  // more clearance over the buildings when all five cars are broadside.
  function wantedPitch(
    trip: TrainRide["trip"] | undefined,
    swing: number,
    aspect: number,
  ) {
    if (!trip) return 0.33;
    if (!swing) return 0.245;
    const arc = Math.sin(Math.min(Math.abs(swing) * 1.65, Math.PI / 2));
    const rise = trip.stop === "conestoga" ? 0.15 : 1.1;
    return 0.245 + arc * clamp(2.6 - aspect * 1.33, 0, rise);
  }

  // Turn toward the view from behind. A view that the player let go of is
  // free until it is back there.
  function swingBehind(behind: number, elevation: number, dt: number) {
    const pan = 1.45 * dt;
    const turn = delta(yaw!, behind);
    yaw! += clamp(turn * (1 - Math.exp(-6 * dt)), -pan, pan);
    pitch = damp(pitch, elevation, 4, dt);
    return Math.abs(turn) > 0.02 || Math.abs(pitch - elevation) > 0.02;
  }

  // Move the eye in along the boom until nothing is around it.
  function pullIn(
    walls: Walls,
    sin: number,
    cos: number,
    clear: number,
    height: number,
  ) {
    eye.y = focus.y + height;
    do {
      eye.x = focus.x + sin * clear;
      eye.z = focus.z + cos * clear;
      clear -= 0.32;
    } while (clear > 0.1 && walls.resolve(eye, 0.25, true));
  }

  // The player aims the view. Walls only shorten the arm, so the view stays on
  // the cursor.
  function holdView(
    walls: Walls,
    from: number | undefined,
    manual: boolean,
    dt: number,
  ) {
    const { n, span, rise, limit } = shot;
    let { sin, cos, clear } = shot,
      open = clear / span;
    if (!manual && open < arm - 1.6 * dt) {
      // Come in close before swinging past the corner of a building.
      yaw = from;
      sin = Math.sin(yaw!);
      cos = Math.cos(yaw!);
      clear = clearReach(walls, focus, sin, cos, span, rise);
      arm = open = Math.min(arm - 1.6 * dt, clear / span);
    }
    arm = Math.min(open, damp(arm, open, manual ? 8 : 3, dt));
    clear = span * arm;
    const height = Math.min(limit, rise * arm);
    const over = roofOver(n, sin * clear, cos * clear) - height;
    raise = damp(raise, Math.max(0, over), 12, dt);
    pullIn(walls, sin, cos, clear, Math.min(limit, height + raise));
    aim.copy(eye).sub(focus);
    lift = aim.y;
    reach = Math.hypot(aim.x, aim.z);
    near = true;
  }

  // The view follows on its own. Where the arm is short, look down from higher
  // so that the vehicle still fits.
  function trail(walls: Walls, follow: boolean, close: boolean, dt: number) {
    const { n, sin, cos, span, rise, limit, horizontal, vertical } = shot;
    const clear = Math.min(
      shot.clear,
      damp(reach ?? shot.clear, shot.clear, 8, dt),
    );
    reach = clear;
    let height = rise;
    if (clear < span * (follow ? 0.8 : 0.96) && limit > rise) {
      for (let i = 0; i < 5; i++) {
        const d = Math.hypot(clear, height);
        const min = range(n, sin, cos, height / d, horizontal, vertical);
        if (d >= min) break;
        height = Math.sqrt(min * min - clear * clear);
      }
    }
    lift = Math.min(
      limit,
      Math.max(height, damp(lift ?? height, height, 5, dt)),
    );
    if (!follow || close || clear !== span || lift !== rise)
      pullIn(walls, sin, cos, clear, lift);
    aim.copy(eye).sub(focus);
  }

  function update(
    p: Player,
    camera: PerspectiveCamera,
    walls: Walls,
    dt: number,
    now: number,
    dragging: boolean,
    base = camera.fov,
  ) {
    if (!ride) return false;
    if (ride !== (p.bus || p.ion)) {
      ride = null;
      yaw = undefined;
      return false;
    }
    const bus = p.bus?.car,
      trip = p.ion?.trip;
    const heading = centre(p, bus);
    const turned = trip?.fade === 1;

    const manual = held && (dragging || now - last <= 2400);
    if (!manual && turned) held = false;
    const free = held,
      from = yaw;
    const gap =
      steering || free ? Math.max(0, approachGap(focus, bus)) : Infinity;
    const follow = !free && gap >= 36;
    if (distance !== undefined && !follow) steering = true;
    const rear = heading + Math.PI;
    const swing = (trip?.cabTurn || 0) * Math.PI;
    const behind = rear + (bus ? 0.32 : 0.25) - swing;
    const elevation = wantedPitch(trip, follow ? swing : 0, camera.aspect);
    if (yaw === undefined || (follow && turned)) {
      yaw = behind;
      pitch = elevation;
    } else if (follow) swingBehind(behind, elevation, dt);
    else if (free && !manual && gap >= 36)
      held = swingBehind(behind, elevation, dt);

    const n = outline(p, bus);
    const vertical =
      Math.tan((Math.min(camera.fov, base) * Math.PI) / 360) * 0.775;
    const horizontal = vertical * camera.aspect;
    let tilt = pitch;
    if (gap < 66) {
      const limit = (bus ? 0.15 : 0.11) + gap * 0.029;
      const axis = Math.abs(delta(rear, yaw)) > Math.PI / 2 ? heading : rear;
      yaw = axis + clamp(delta(axis, yaw), -limit, limit);
      tilt = Math.min(pitch, 0.112 + gap * 0.022);
    }
    const up = Math.sin(tilt);
    const axial =
      !follow && Math.abs(delta(yaw, rear)) > Math.PI / 2 ? heading : rear;
    const correction = delta(yaw, axial);
    // On an inside corner the line straight behind can hit the same wall.
    // Check both sides of the requested view before bringing the eye in.
    const turn = Math.abs(correction);
    const direction = Math.sign(correction) || 1;
    const outside = follow
      ? Math.min(1.45 * dt + 0.035, Math.PI / 2 - turn)
      : 0;
    let step = 0,
      side = direction;
    for (;;) {
      const angle = yaw + side * step;
      const sin = Math.sin(angle),
        cos = Math.cos(angle);
      const fit = range(n, sin, cos, up, horizontal, vertical);
      const wanted = Math.max(fit, bus ? 14.2 : 27.4) * Math.min(1, zoom);
      const radius = Math.max(fit, damp(distance ?? wanted, wanted, 6, dt));
      const limit = ceiling(focus, sin, cos, radius);
      const target = Math.min(up * radius, limit);
      const rise =
        follow && lift! < target ? damp(lift!, target, 5, dt) : target;
      const span = Math.sqrt(radius * radius - rise * rise);
      const clear = clearReach(walls, focus, sin, cos, span, rise);
      // Under a low deck, look along the vehicle instead of lifting
      // through the road. In open streets only steer the automatic view.
      const constrained = limit < 0.7 * radius;
      const sweep = constrained || !follow ? turn : turn + 0.14;
      eye.x = focus.x + sin * span;
      eye.y = focus.y + rise;
      eye.z = focus.z + cos * span;
      const close = follow && walls.resolve(eye, 0.65, true);
      if (
        (clear < span - 0.14 || close) &&
        step < sweep &&
        (constrained || follow)
      ) {
        if (
          (!constrained || close) &&
          step > 0 &&
          step < outside &&
          side === direction
        ) {
          side = -direction;
        } else {
          step = Math.min(sweep, step + (step < 0.06 ? 0.004 : 0.02));
          side = direction;
        }
        continue;
      }
      distance = radius;
      yaw = angle;
      shot.n = n;
      shot.sin = sin;
      shot.cos = cos;
      shot.clear = clear;
      shot.span = span;
      shot.rise = rise;
      shot.limit = limit;
      shot.horizontal = horizontal;
      shot.vertical = vertical;
      if (free) holdView(walls, from, manual, dt);
      else trail(walls, follow, close, dt);
      break;
    }
    if (steering && follow) {
      const aligned = now - last > 7700 && Math.abs(delta(yaw, behind)) < 0.05;
      if (
        turned ||
        (aligned &&
          aim.distanceToSquared(offset) < (dt * aim.length() * 1.6) ** 2)
      )
        steering = near = false;
    }
    if (steering && !free) {
      steer(walls, dt, bus, n, horizontal, vertical);
      if (!follow) {
        const actual = Math.atan2(aim.x, aim.z);
        yaw = actual + clamp(delta(actual, yaw), -0.42, 0.42);
      }
    }
    offset.copy(aim);
    camera.position.copy(focus).add(offset);
    camera.lookAt(focus);
    return true;
  }

  return {
    toggle,
    update,
    fieldOfView,
    orbit,
    scroll,
    get yaw() {
      return steering && ride && yaw !== undefined
        ? Math.atan2(offset.x, offset.z)
        : yaw;
    },
    get active() {
      return !!ride;
    },
  };
}
