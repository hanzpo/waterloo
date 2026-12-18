import type { Destination, Place } from "./types.ts";
import { PI } from "./build.ts";
import { stopFence } from "./fence-work.ts";
import { game, p } from "./game.ts";
import { soon } from "./hud.ts";
import { releasePads } from "./pads.ts";
import { $ } from "./page.ts";
import {
  arrival,
  counterAction,
  counterArrival,
  firstArrival,
} from "./places.ts";
import { face, resetDistance } from "./player-camera.ts";
import { moveLength } from "./pose.ts";
import { hideToast } from "./toast.ts";
import { tone } from "./tones.ts";
import { scooterGrid } from "./vehicle-grid.ts";

// Ends what the player does, so they can stand somewhere else.
function letGo() {
  const { world, traffic, network, lifts } = game;
  stopFence();
  if (p.car || p.board) network.flush();
  if (p.board) {
    const { x, y, z, angle } = p;
    Object.assign(p.board, { x, y, z, angle });
    if (scooterGrid.has(p.board)) scooterGrid.add(p.board);
  }
  if (p.ion) {
    world.track.leave(p);
    $("game").style.opacity = "";
  }
  traffic.leave(p);
  if (p.car) world.fleet.leave(p, true);
  lifts.moving()?.cancel();
  releasePads();
  resetDistance();
}

interface Arrival {
  x: number;
  z: number;
  y?: number;
  yaw: number;
  pitch: number;
}
function stand({ x, z, y, yaw, pitch }: Arrival, clear: boolean) {
  face(yaw, pitch);
  p.place(x, z, yaw + PI, y);
  if (clear) game.world.walls.resolve(p, 0.33);
  soon();
}

export function travel(place: Destination) {
  if (place.counter !== undefined) return enter(place.host!, place.counter);
  hideToast();
  letGo();
  stand(arrival(place), true);
  tone(382, 0.2);
}

export function enter(place: Place, counter?: number) {
  hideToast();
  letGo();
  const zone =
    counter === undefined
      ? undefined
      : counterAction(game.world.actions, place, counter);
  if (zone) stand({ ...counterArrival(zone), pitch: 0.036 }, false);
  else {
    const [x, z] = place.walkIn!;
    const lookUp = ["DC", "PSE", "E5", "E6"].includes(place.id);
    stand(
      {
        x,
        z,
        y: place.walkHeight ?? 0,
        yaw: place.walkAngle ?? place.angle,
        pitch: lookUp ? -0.12 : 0.075,
      },
      false,
    );
  }
  if (place.tower)
    $("game").animate([{ opacity: 0.1 }, { opacity: 1 }], {
      duration: 250,
      easing: "ease-out",
    });
  tone(262, 0.21);
}

export function spawn() {
  const { x, z, yaw } = firstArrival();
  stand({ x, z, yaw, pitch: 0.022 }, true);
}

// A player who was knocked down gets up at a new place, one time.
let moved = false;
export function respawn() {
  if (!p.down) moved = false;
  else if (!moved && p.down <= moveLength.get_up) {
    const { down, state, time, health } = p;
    moved = true;
    letGo();
    spawn();
    Object.assign(p, { down, state, time, health });
  }
}
