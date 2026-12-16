import type { Lane } from "./types.ts";
import type { Walls } from "./motion.ts";
import { MathUtils, Vector3 } from "three";
import { clamp } from "./scalar.ts";
import { PI, rand } from "./build.ts";
import { stepY } from "./stair-steps.ts";
import { byVehicle, open, pushedBy, stand, wayRound } from "./footing.ts";
import { Player, damp, delta } from "./motion.ts";
import { groundY } from "./ground-height.ts";
import { gestureTiming } from "./gesture-timing.ts";
import { inReach, startGesture, tickGesture } from "./gestures.ts";
import { walkerOutfit } from "./people-outfit.ts";

// Each walking leg accelerates from rest, travels at a steady pace and
// decelerates to an exact stop. A pause at the end gives feet time to
// settle before the turn. Use the same distance phase as the player.
export function shuttle([x, z, u, v, h = 0]: number[], height: number): Lane {
  const length = Math.hypot(u - x, v - z);
  const heading = Math.atan2(u - x, v - z);
  const pace = (1.217 + rand() * 0.492) * height;
  const ease = 0.506;
  const duration = length / pace + ease;
  const pause = 1.23 + rand() * 3.43;
  const period = duration + pause;
  let clock = rand() * period * 2;
  const state = { x, z, angle: heading, speed: 0, y: undefined };
  return {
    h,
    pace,
    step(dt: number) {
      clock = (clock + dt) % (2 * period);
    },
    at() {
      const back = clock >= period,
        time = clock % period;
      const tail = Math.max(0, Math.min(time, duration - time));
      const d =
        tail < ease
          ? (0.5 * pace * tail * tail) / ease
          : pace * (tail - ease * 0.5);
      const distance = time < duration * 0.5 !== back ? d : length - d;
      const reverse = MathUtils.smoothstep(
        time,
        duration + pause * 0.38,
        duration + pause * 0.95,
      );
      state.angle = heading + (Number(back) + reverse) * PI;
      state.x = x + (u - x) * (distance / length);
      state.z = z + (v - z) * (distance / length);
      state.speed = pace * Math.min(1, tail / ease);
      return state;
    },
  };
}

// What the hand of a walker holds, and how much the arm is raised for it.
export interface Hold {
  side: number;
  point: Vector3;
  w: number;
  prop?: string | null;
}

// A walker follows the path of their lane. A push, a hit or an alarm takes
// them off it. They flee or fight for a time, then walk back to the path.
type Mood = "path" | "back" | "flee" | "fight";

type Hit = (side: number, from: Player) => void;

export function pedestrian(look: number, height = 0.939 + rand() * 0.111) {
  let lane: Lane,
    mood: Mood = "path",
    moodTime = 0,
    wait = 0,
    dodge = 0,
    greet = 0,
    facing = 0,
    bumped = 0,
    closest = Infinity,
    blocked = 0,
    cooldown = 0,
    glance = rand() * 0.12,
    halted = 0,
    veer: number | null = 0,
    hand = 1;
  const hold: Hold = { side: -1, point: new Vector3(-0.11, 1.08, 0.3), w: 0 };
  const brave = rand() < 0.35;
  const p = new Player();
  p.appearance = look;
  p.brave = brave;
  p.stature = height;
  p.phoneOut = false;
  function turn(next: Mood, seconds = 0) {
    mood = next;
    moodTime = seconds;
    closest = Infinity;
    blocked = 0;
  }
  function leavePath() {
    if (mood === "path") turn("back");
  }
  p.reset = (next: Lane) => {
    lane = next;
    turn("path");
    p.inLine = !!next.coffee;
    p.stance = 0;
    hold.prop = null;
    hold.point.set(-0.11, 1.08, 0.3);
    wait = dodge = greet = facing = bumped = cooldown = halted = veer = 0;
    p.air = false;
    p.turned = 0;
    p.down = 0;
    p.limp = null;
    p.health = 100;
    p.action = null;
    p.speed = p.pushX = p.pushZ = 0;
    p.provoked = p.fighting = p.phoneOut = false;
    hold.w = 0;
    p.reach = null;
    p.move!(0);
    return p;
  };
  p.react = (
    side = 1,
    damage = 0,
    from?: { x: number; z: number } | null,
    force = 0,
  ) => {
    if (p.action === "react" || p.down) return false;
    if (damage) p.provoked = true;
    if (from) p.knock(from.x, from.z, damage ? 1.7 : 1);
    if (damage && p.hurt(damage)) {
      p.down += clamp((force - 7) * 0.5, 0, 6);
      turn("flee", 7);
      return true;
    }
    if (damage) p.provoke!();
    p.action = "react";
    p.actionSide = side;
    p.actionTime = 0;
    wait = gestureTiming.react.duration + (damage ? 1.6 : 0.907);
    return true;
  };
  p.provoke = () => {
    if (p.down) return;
    if (mood === "fight") moodTime = 12;
    else if (brave) turn("fight", 12);
    else turn("flee", 6 + rand() * 3);
  };
  p.alarm = () => {
    if (p.down || mood === "flee" || mood === "fight") return;
    turn("flee", 4 + rand() * 4);
    greet = 0;
  };
  p.greet = () => {
    if (p.down || p.action || greet) return false;
    greet = 2.6;
    wait = Math.max(wait, 2.9);
    return true;
  };
  p.free = () => mood === "path";
  // A shove or a shoulder sends a pedestrian back a step. A deliberate
  // shove can start a fight; a runner brushing past only gets a look.
  p.stumble = (
    side: number,
    from: { x: number; z: number },
    strength: number,
    deliberate: boolean,
  ) => {
    if (bumped > 0 || p.down || p.action === "react") return false;
    bumped = 1.2;
    p.action = "stagger";
    p.actionSide = side;
    p.actionTime = 0;
    p.knock(from.x, from.z, strength);
    if (deliberate) p.provoke!();
    else leavePath();
    greet = 0;
    return true;
  };
  p.move = (dt: number, player?: Player, walls?: Walls, hit?: Hit) => {
    p.recover(dt);
    bumped = Math.max(0, bumped - dt);
    if (p.down) return lie(dt, player!, walls);
    const contact = tickGesture(p, dt);
    if (mood === "path") followPath(dt, player, walls);
    else roam(dt, player!, walls!, hit!, contact);
  };
  function lie(dt: number, player: Player, walls?: Walls) {
    p.time += dt;
    p.speed = hold.w = 0;
    p.reach = null;
    p.fighting = false;
    leavePath();
    if (walls) drift(dt, player, walls, 0);
  }
  // Stop for a car across the path. One that stays there is walked around.
  // Returns whether the walker left the path.
  function meetCar(speed: number, player: Player, walls: Walls) {
    glance = 0.12;
    const fx = Math.sin(p.angle),
      fz = Math.cos(p.angle);
    const ahead =
      speed > 0 &&
      byVehicle(walls, player.car, p.x + fx * 0.85, p.z + fz * 0.85, p.y);
    halted = ahead ? halted + 0.12 : 0;
    if (ahead) wait = Math.max(wait, 0.2);
    if (halted <= 0.7) return false;
    halted = 0;
    p.x += fz * 0.01;
    p.z -= fx * 0.01;
    for (let i = 0; i < 12; i++) {
      lane.step(0.5);
      const next = lane.at();
      if (
        Math.hypot(next.x - p.x, next.z - p.z) > 1.5 &&
        !byVehicle(walls, player.car, next.x, next.z, p.y, 0.4)
      )
        break;
    }
    leavePath();
    return true;
  }
  // Give way to the player, and look at one who says hello. Returns how far
  // to step aside.
  function meetPlayer(dt: number, player: Player, px: number, pz: number) {
    const fx = Math.sin(p.angle),
      fz = Math.cos(p.angle);
    const rx = player.x - px,
      rz = player.z - pz;
    const ahead = rx * fx + rz * fz,
      lateral = rx * fz - rz * fx;
    const close = Math.hypot(rx, rz) < 1.2 && player.speed < 0.5;
    let aside = 0;
    if (close || wait > 0 || player.speed > 3) aside = dodge;
    else if (ahead > -0.4 && ahead < 2.4 && Math.abs(lateral - dodge) < 0.8)
      aside = lateral > 0 ? -0.8 : 0.8;
    if (
      ahead > -0.2 &&
      ahead < 0.9 &&
      Math.abs(lateral - dodge) < 0.5 &&
      (!p.inLine || rx * rx + rz * rz < 0.43)
    )
      wait = Math.max(wait, 0.35);
    facing = damp(facing, greet ? 1 : 0, 5, dt);
    if (facing > 0.001) p.angle += delta(p.angle, Math.atan2(rx, rz)) * facing;
    if (greet && facing > 0.6) p.waving = Math.max(p.waving, 0.3);
    return aside;
  }
  function roomAt(x: number, z: number, fx: number, fz: number, walls: Walls) {
    return (
      open(p, x, z, walls, null) &&
      open(p, x + fx * 0.6, z + fz * 0.6, walls, null)
    );
  }
  function sidestep(
    dt: number,
    aside: number,
    px: number,
    pz: number,
    fx: number,
    fz: number,
    walls?: Walls,
  ) {
    if (!walls || p.inLine || (!aside && Math.abs(dodge) <= 0.05)) {
      dodge = damp(dodge, aside, 2.6, dt);
      return;
    }
    if (aside && !roomAt(px + fz * aside, pz - fx * aside, fx, fz, walls))
      aside = roomAt(px - fz * aside, pz + fx * aside, fx, fz, walls)
        ? -aside
        : 0;
    const next = damp(dodge, aside, 2.6, dt);
    dodge = roomAt(px + fz * next, pz - fx * next, fx, fz, walls)
      ? next
      : damp(dodge, 0, 9, dt);
  }
  // The cup or the phone in the right hand.
  function carry(dt: number, stance?: number) {
    const carrying = lane.cup && !p.action;
    if (p.inLine) {
      p.stance = stance;
      hold.prop = carrying ? "cup" : "screen";
      if (carrying) hold.point.set(-0.212, 1.052, 0.282);
      else hold.point.set(-0.122, 1.234, 0.262);
    }
    hold.w = damp(
      hold.w,
      carrying || (p.phoneOut && p.speed < 0.05 && !p.action) ? 1 : 0,
      4,
      dt,
    );
    p.reach = hold.w > 0.01 ? hold : null;
  }
  function stride(dt: number) {
    p.time += dt;
    p.stride += (dt * p.speed) / height / Player.strideLength(p.speed / height);
  }
  function followPath(dt: number, player?: Player, walls?: Walls) {
    wait = Math.max(0, wait - dt);
    greet = Math.max(0, greet - dt);
    if (wait === 0) lane.step(dt);
    const at = lane.at();
    p.angle = at.angle;
    const px = at.x,
      pz = at.z;
    const fx = Math.sin(p.angle),
      fz = Math.cos(p.angle);
    const near = walls && !lane.keep && !p.inLine && p.object?.visible;
    if (near && pushedBy(player!.car, p)) return leavePath();
    glance -= dt;
    if (near && glance <= 0 && at.y === undefined)
      if (meetCar(at.speed, player!, walls)) return;
    const aside =
      player && Math.abs(player.y - p.y) < 0.9
        ? meetPlayer(dt, player, px, pz)
        : 0;
    sidestep(dt, aside, px, pz, fx, fz, walls);
    p.x = px + fz * dodge;
    p.z = pz - fx * dodge;
    lane.keep?.(p, px, pz);
    if (at.y === undefined) stand(p, stepY(p.x, p.z, lane.h), dt);
    else {
      p.y = at.y;
      p.air = false;
    }
    p.speed = wait > 0 ? 0 : at.speed;
    carry(dt, at.stance);
    p.change(p.air ? "jump" : p.speed < 0.05 ? "idle" : "walk");
    stride(dt);
  }
  // Move by the walker's own speed and any push, and stop at what a person
  // cannot walk through, climb or step off. A push can send them off a ledge.
  function drift(dt: number, player: Player, walls: Walls, goal: number) {
    const x = p.x,
      z = p.z,
      pushed = Math.hypot(p.pushX, p.pushZ) > 0.6;
    p.x += (Math.sin(p.angle) * p.speed + p.pushX) * dt;
    p.z += (Math.cos(p.angle) * p.speed + p.pushZ) * dt;
    p.pushX = damp(p.pushX, 0, 7, dt);
    p.pushZ = damp(p.pushZ, 0, 7, dt);
    pushedBy(player.car, p);
    walls.resolve(p, 0.3);
    let floor = groundY(p.x, p.z, p.y);
    const rise = floor - p.y;
    if (!p.air && (rise > Player.leg.up || (rise < -0.9 && !pushed))) {
      p.x = x;
      p.z = z;
      floor = groundY(x, z, p.y);
    }
    stand(p, stepY(p.x, p.z, floor + 0.1), dt);
    if (dt && goal)
      p.speed = Math.min(p.speed, Math.hypot(p.x - x, p.z - z) / dt);
  }
  // Something can stand in the way back. Walk on along the path until it can
  // be reached, or rejoin it once nobody is looking. Returns whether the
  // walker still has to go.
  function seekPath(dt: number, d: number, px: number, pz: number) {
    if (d < closest - 0.05) {
      closest = d;
      blocked = 0;
    } else blocked += dt;
    if (blocked > 2) lane.step(dt);
    if (d >= 0.12 && !(blocked > 2 && !p.object?.visible) && blocked <= 25)
      return true;
    turn("path");
    dodge = 0;
    p.x = px;
    p.z = pz;
    if (Math.abs(groundY(px, pz, lane.h) - p.y) > 1)
      stand(p, stepY(px, pz, lane.h), 0);
    wait = 0.6;
    return false;
  }
  function fight(range: number, heading: number) {
    if (
      range < 1.05 &&
      cooldown === 0 &&
      Math.abs(delta(p.angle, heading)) < 0.4 &&
      startGesture(p, "punch", hand)
    ) {
      hand *= -1;
      cooldown = 0.75 + rand() * 0.5;
    }
    return range > 0.82 ? (range > 3 ? 4.2 : 2) * height : 0;
  }
  function roam(
    dt: number,
    player: Player,
    walls: Walls,
    hit: Hit,
    contact: boolean,
  ) {
    hold.w = 0;
    p.reach = null;
    moodTime -= dt;
    cooldown = Math.max(0, cooldown - dt);
    const rx = player.x - p.x,
      rz = player.z - p.z,
      range = Math.hypot(rx, rz);
    const over =
      mood === "fight" &&
      (player.down || range > 15 || player.car || player.bus || player.ion);
    if (mood !== "back" && (over || moodTime <= 0)) turn("back");
    let goal = 0,
      heading = p.angle;
    if (mood === "flee") {
      heading = Math.atan2(-rx, -rz);
      goal = range < 22 ? 4.6 * height : 0;
    } else if (mood === "fight") {
      heading = Math.atan2(rx, rz);
      if (contact && walls && inReach(p, player, walls))
        hit?.(-p.actionSide!, p);
      goal = fight(range, heading);
    } else {
      const { x: px, z: pz } = lane.at();
      const dx = px - p.x,
        dz = pz - p.z,
        d = Math.hypot(dx, dz);
      if (seekPath(dt, d, px, pz)) {
        heading = Math.atan2(dx, dz);
        goal = Math.min(lane.pace, d * 3);
      }
    }
    glance -= dt;
    if (goal && walls && glance <= 0) {
      glance = 0.1;
      const way = wayRound(
        p,
        heading,
        walls,
        player.car!,
        Math.min(0.9, Math.max(0.3, mood === "fight" ? range - 0.5 : 0.9)),
      );
      veer = way === null ? null : way - heading;
    } else if (!goal) veer = 0;
    if (veer === null) goal = 0;
    else heading += veer;
    p.angle += delta(p.angle, heading) * Math.min(1, dt * 9);
    if (p.action === "react" || p.action === "stagger") goal = 0;
    p.fighting = mood === "fight";
    p.speed = damp(p.speed, goal, 6, dt);
    if (walls) drift(dt, player, walls, goal);
    if (p.air) p.change("jump");
    else p.change(p.speed < 0.05 ? "idle" : p.speed > 3 ? "run" : "walk");
    stride(dt);
  }
  p.render = walkerOutfit(p, look, height, hold, () => lane);
  return p;
}
