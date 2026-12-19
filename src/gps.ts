// Follows the player along the route to the waypoint and draws it. A worker
// looks for the route, so the search never holds up a frame.
import type { Ask, Mode, Route } from "./gps-route.ts";
import type { MapPlace } from "./large-map.ts";
import type { Player } from "./motion.ts";
import { inCabin } from "./activity.ts";
import { asset } from "./asset.ts";
import { distance } from "./places.ts";
import { clamp } from "./scalar.ts";

export const routeColour = "#b46cff",
  routeEdge = "#26133d";
// How far the player can be from the line before the route changes.
const slack: Record<Mode, number> = { walk: 16, ride: 18, drive: 24 };
const patience = 900,
  pause = 2500;

export function gps(player: Player) {
  let worker: Worker | null = null,
    serial = 0,
    route: Route | null = null,
    ends: number[] = [],
    target: MapPlace | null = null,
    mode: Mode | null = null,
    asked = -Infinity,
    waiting = false,
    astray = 0,
    room = 0,
    // The segment that the player is on, the point there and its distance.
    at = 0,
    here = [0, 0],
    along = 0;

  function clear() {
    serial++;
    route = null;
    waiting = false;
    target = null;
    mode = null;
    worker?.terminate();
    worker = null;
  }

  function accept(found: Route | null) {
    waiting = false;
    astray = 0;
    route = found && found.points.length >= 4 ? found : null;
    if (!route) return;
    const { points } = route;
    ends = [0];
    for (let i = 2; i < points.length; i += 2)
      ends.push(
        ends.at(-1)! +
          Math.hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]),
      );
    at = 0;
    along = 0;
    here = points.slice(0, 2);
    room = Infinity;
    follow();
  }

  function ask(now: number) {
    if (!worker) {
      worker = new Worker(new URL("./gps-worker.ts", import.meta.url), {
        type: "module",
      });
      worker.onmessage = ({
        data,
      }: MessageEvent<{ id: number; route: Route | null }>) => {
        if (data.id === serial) accept(data.route);
      };
    }
    asked = now;
    waiting = true;
    const facing: Ask["facing"] = player.car
      ? [Math.sin(player.car.angle), Math.cos(player.car.angle)]
      : undefined;
    worker.postMessage({
      id: ++serial,
      url: new URL(asset("/city/gps.json"), location.href).href,
      ask: {
        mode,
        x: player.x,
        z: player.z,
        facing,
        to: { x: target!.x, z: target!.z },
      },
    });
  }

  // Moves along the line with the player and gives the distance from it.
  function follow() {
    const { points } = route!,
      { x, z } = player;
    let best = Infinity,
      index = at,
      point = here,
      s = along;
    for (let i = Math.max(0, at - 1); i + 1 < ends.length; i++) {
      if (ends[i] > along + 60 && i > at + 1) break;
      const ax = points[2 * i],
        az = points[2 * i + 1],
        dx = points[2 * i + 2] - ax,
        dz = points[2 * i + 3] - az,
        l = ends[i + 1] - ends[i],
        t = l ? clamp(((x - ax) * dx + (z - az) * dz) / (l * l), 0, 1) : 0;
      const d = Math.hypot(x - ax - dx * t, z - az - dz * t);
      // Where the line crosses itself, the near part of it wins.
      if (d < best - 0.5) {
        best = d;
        index = i;
        point = [ax + dx * t, az + dz * t];
        s = ends[i] + l * t;
      }
    }
    at = index;
    here = point;
    along = s;
    return best;
  }

  const modeNow = (): Mode | null =>
    inCabin(player) || (player.jet && player.air)
      ? null
      : player.car
        ? "drive"
        : player.board
          ? "ride"
          : "walk";

  function tick(to: MapPlace | null) {
    if (!to) {
      if (target) clear();
      return;
    }
    const now = performance.now(),
      want = modeNow(),
      moved = !target || distance(target, to) > 4;
    target = to;
    if (!want) {
      mode = null;
      route = null;
      serial++;
      waiting = false;
      return;
    }
    if (moved || want !== mode) {
      if (moved || want === "drive" || mode === "drive") route = null;
      mode = want;
      ask(now);
      return;
    }
    if (!route) {
      if (!waiting && now - asked > 4 * pause) ask(now);
      return;
    }
    const off = follow();
    // A route can start at a road that is some way off. That gap only shrinks.
    room = Math.min(room, off + slack[mode]);
    if (off <= Math.max(room, slack[mode])) astray = now;
    else if (!waiting && now - astray > patience && now - asked > pause)
      ask(now);
  }

  // What comes next: a turn, or the end of the line.
  function next() {
    if (!route) return null;
    const left = ends.at(-1)! - along,
      turn = route.turns.find((t) => t.at > along + 1);
    return { left, turn, metres: turn ? turn.at - along : left };
  }

  // Draws the rest of the line in map coordinates. "px" is one screen point.
  function draw(g: CanvasRenderingContext2D, px: number) {
    if (!route || !target) return;
    const { points } = route;
    g.save();
    g.lineCap = g.lineJoin = "round";
    const path = new Path2D();
    path.moveTo(here[0], here[1]);
    for (let i = 2 * at + 2; i < points.length; i += 2)
      path.lineTo(points[i], points[i + 1]);
    for (const [colour, width] of [
      [routeEdge, 9],
      [routeColour, 6],
    ] as const) {
      g.strokeStyle = colour;
      g.lineWidth = width * px;
      g.stroke(path);
    }
    // Dots join the line to the player and to the waypoint.
    const n = points.length,
      dots = new Path2D();
    dots.moveTo(points[n - 2], points[n - 1]);
    dots.lineTo(target.x, target.z);
    if (Math.hypot(here[0] - player.x, here[1] - player.z) > 6) {
      dots.moveTo(here[0], here[1]);
      dots.lineTo(player.x, player.z);
    }
    g.setLineDash([0, 9 * px]);
    g.lineWidth = 5 * px;
    g.strokeStyle = routeColour;
    g.stroke(dots);
    g.restore();
  }
  return { tick, next, draw };
}

// A map pin with its point on the waypoint.
export function waypointPin(g: CanvasRenderingContext2D, size: number) {
  g.save();
  g.scale(size / 24, size / 24);
  g.beginPath();
  g.arc(0, -17, 9, Math.PI * 0.85, Math.PI * 0.15);
  g.lineTo(0, 0);
  g.closePath();
  g.lineWidth = 5;
  g.lineJoin = "round";
  g.strokeStyle = routeEdge;
  g.stroke();
  g.fillStyle = routeColour;
  g.fill();
  g.beginPath();
  g.arc(0, -17, 3.4, 0, 7);
  g.fillStyle = "#fff";
  g.fill();
  g.restore();
}
