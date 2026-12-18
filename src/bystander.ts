import type { Car } from "./types.ts";
import * as T from "three";
import { randomLook } from "./appearance.ts";
import { entryPath } from "./car-entry.ts";
import { seatLayout } from "./car-layout.ts";
import { carPoint, halfWidth } from "./driving.ts";
import { pushedBy, stand } from "./footing.ts";
import { game, p } from "./game.ts";
import { bodyBox } from "./garage-entry.ts";
import { groundY } from "./ground-height.ts";
import { delta, Player } from "./motion.ts";
import { human, type Human } from "./people.ts";

interface Spot {
  x: number;
  z: number;
}
const viewRange = 78,
  pace = 1.45,
  // A walk that takes longer than this is stuck behind something.
  patience = 14;
const inverse = new T.Matrix4(),
  seat = new T.Matrix4(),
  point = new T.Vector3();

// The seat beside the driver, in the frame of the cabin.
const seatOf = (car: Car) => {
  const [x, y, z] = seatLayout(car.mesh.layout).cushion;
  return [-x, y, z] as const;
};

// A person who waits for the player, walks to the car and rides in it. Only
// this player sees them.
export function bystander() {
  const me = new Player();
  me.remote = true;
  let look = randomLook(),
    rig: { pose: Human; actor: ReturnType<typeof game.cast.make> } | undefined,
    here = false,
    path: Spot[] = [],
    facing: Spot | undefined,
    walked = 0,
    car: Car | null = null;

  function reset() {
    path = [];
    walked = 0;
    car = null;
    me.seated = me.seatFrame = null;
    me.seatBlend = me.speed = 0;
    me.change("idle");
  }
  function put({ x, z }: Spot, y?: number) {
    reset();
    me.x = x;
    me.z = z;
    me.y = groundY(x, z, y);
    me.vy = 0;
    me.air = false;
    here = true;
  }

  function walk(dt: number) {
    const next = path[0],
      dx = next.x - me.x,
      dz = next.z - me.z,
      left = Math.hypot(dx, dz),
      { x, z } = me;
    walked += dt;
    if (left < 0.12 || walked > patience) {
      if (walked > patience) path = [];
      else path.shift();
      if (!path.length) {
        me.speed = 0;
        me.change("idle");
      }
      return;
    }
    const step = Math.min(left, pace * dt);
    me.x += (dx / left) * step;
    me.z += (dz / left) * step;
    game.world.walls.resolve(me, 0.22);
    me.angle += delta(me.angle, Math.atan2(dx, dz)) * Math.min(1, 8 * dt);
    me.speed = pace;
    me.change("walk");
    me.stride += Math.hypot(me.x - x, me.z - z) / Player.strideLength(me.speed);
  }

  function ride() {
    const { cabin } = car!.mesh;
    cabin.updateWorldMatrix(true, false);
    me.seatFrame!.multiplyMatrices(
      cabin.matrixWorld,
      seat.makeTranslation(...seatOf(car!)),
    );
    me.x = car!.x;
    me.y = car!.y;
    me.z = car!.z;
    me.angle = car!.angle;
  }

  function draw(dt: number) {
    const range = Math.hypot(me.x - p.x, me.y - p.y, me.z - p.z);
    if (!here || range > viewRange) {
      if (rig) rig.pose.root.visible = false;
      return;
    }
    if (!rig) {
      const actor = game.cast.make(look, range < 14);
      rig = { actor, pose: human(game.scene, actor, me, []) };
    }
    rig.actor.detail(range, look);
    rig.actor.warm(look);
    rig.pose.root.visible = true;
    rig.pose(dt);
  }

  // Where they stand beside the passenger's door.
  function doorOf(target: Car) {
    const [x, , z] = seatOf(target),
      box = bodyBox(target.mesh);
    return { x: (box ? box[0] : x - 0.5) - 0.4, z: z + 0.1, box };
  }

  // The path finder expects a goal on the driver's side, so mirror the car
  // for a goal on the other side.
  function walkRound(target: Car, goal: Spot, box: ReturnType<typeof bodyBox>) {
    const { cabin } = target.mesh,
      side = goal.x < 0 ? -1 : 1;
    cabin.updateWorldMatrix(true, false);
    point.set(me.x, target.y, me.z);
    point.applyMatrix4(inverse.copy(cabin.matrixWorld).invert());
    const way = entryPath(
      { x: side * point.x, z: point.z },
      { x: side * goal.x, z: goal.z },
      box && (side > 0 ? box : [-box[2], box[1], -box[0], box[3]]),
    );
    path = way.slice(1).map((spot) => {
      point.set(side * spot.x, 0, spot.z).applyMatrix4(cabin.matrixWorld);
      return { x: point.x, z: point.z };
    });
    facing = undefined;
    walked = 0;
  }

  return {
    me,
    get walking() {
      return path.length > 0;
    },
    get car() {
      return car;
    },
    // Waits at a place, as a new person.
    appear(at: Spot, toward: Spot) {
      look = randomLook(look);
      put(at);
      facing = toward;
      me.angle = Math.atan2(toward.x - at.x, toward.z - at.z);
    },
    leave() {
      reset();
      here = false;
    },
    face(spot: Spot) {
      facing = spot;
    },
    stop() {
      path = [];
      me.speed = 0;
      me.change("idle");
    },
    walkToCar(target: Car) {
      const { x, z, box } = doorOf(target);
      walkRound(target, { x, z }, box);
    },
    // Walks away from a car, to a place beside the road.
    walkFrom(from: Car, spot: Spot) {
      const { cabin } = from.mesh;
      cabin.updateWorldMatrix(true, false);
      point.set(spot.x, from.y, spot.z);
      point.applyMatrix4(inverse.copy(cabin.matrixWorld).invert());
      walkRound(from, { x: point.x, z: point.z }, bodyBox(from.mesh));
    },
    sitIn(target: Car) {
      reset();
      car = target;
      me.seated = { kind: "passenger", layout: target.mesh.layout };
      me.seatBlend = 1;
      me.seatFrame = new T.Matrix4();
    },
    // Stands beside the car, on the side that has room.
    getOut() {
      const from = car!,
        sides = [-1, 1].map((side) =>
          carPoint(from, side * (halfWidth + 0.45), 0),
        );
      const open = sides.find((spot) => !game.world.walls.blocked(spot, 0.25));
      const { angle } = from;
      put(open ?? sides[0], from.y);
      me.angle = angle;
    },
    wave(time = 0.3) {
      me.waving = Math.max(me.waving, time);
    },
    tick(dt: number) {
      if (!here) return;
      me.time += dt;
      if (car) ride();
      else {
        if (path.length) walk(dt);
        else if (facing)
          me.angle +=
            delta(me.angle, Math.atan2(facing.x - me.x, facing.z - me.z)) *
            Math.min(1, 5 * dt);
        pushedBy(p.car, me);
        stand(me, groundY(me.x, me.z, me.y), dt);
      }
      draw(dt);
    },
  };
}
