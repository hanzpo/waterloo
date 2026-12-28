import type { BusRoute } from "./bus-guide.ts";
import type { city } from "./city.ts";
import type { Atlas, MapPlace } from "./large-map.ts";
import type { Player } from "./motion.ts";
import type { Friend } from "./multiplayer.ts";
import type { Action, Campus, Destination } from "./types.ts";
import type { parkChart } from "./waterloo-park.ts";
import { lotIcon, ownedSpots } from "./lots.ts";
import { funds } from "./my-account.ts";
import "./atlas.css";
import "./gps-card.css";
import { atlasLabels } from "./atlas-labels.ts";
import { drawBusRoute } from "./bus-map.ts";
import { tileSize } from "./city-plan.ts";
import { outlets } from "./directory.ts";
import { gps, waypointPin } from "./gps.ts";
import { gpsCard } from "./gps-card.ts";
import { openAtlas } from "./large-map.ts";
import { mapChart, playerArrow } from "./map-chart.ts";
import { parkStops, streetStops } from "./map-view.ts";
import { byId, counterAction, distance, iconTowers, places } from "./places.ts";
import { campus } from "./session.ts";
import { clamp } from "./scalar.ts";
import { scooterGrid } from "./vehicle-grid.ts";
import { carIcon, carsOut } from "./own-cars.ts";

export type City = ReturnType<typeof city>;
// The small map shows more of the road ahead at speed, as in a car's GPS.
const nearScale = 1.44,
  farScale = 0.8,
  fullSpeed = 22;

// Everything that the map can find: places, towers, stops and shops.
function listPlaces(actions: Action[]): MapPlace[] {
  const shops = [...places, byId.SLCB].flatMap((host) =>
    (outlets[host.id as keyof typeof outlets] ?? []).map((store, counter) => {
      const zone = host.walkIn && counterAction(actions, host, counter);
      return {
        ...host,
        ...(zone && { x: zone.x, y: zone.y, z: zone.z }),
        name: store.name,
        host,
        counter,
      };
    }),
  );
  return [...places, ...iconTowers, ...parkStops, ...streetStops, ...shops];
}

const tag = (p: MapPlace, long: string) => (p.id.length > 7 ? long : p.id);
const reached = (target: MapPlace, player: Player) =>
  distance(target, player) < 5 &&
  Math.abs((target.y ?? player.y) - player.y) <= 1.85;

const ownedLots = () => ownedSpots(Object.keys(funds.held?.lots ?? {}));

export function maps({
  data,
  player,
  go,
  close,
  notify,
  peers,
  actions,
  preview,
  tracks,
  city,
  busRoutes,
}: {
  data: Campus;
  player: Player;
  go: (place: Destination) => void;
  close: () => void;
  notify: (msg: string, time?: number) => void;
  peers: { values(): Iterable<Friend> };
  actions: Action[];
  preview: ((p: MapPlace) => void) | undefined;
  tracks: Parameters<typeof parkChart>[1];
  city: City;
  busRoutes: () => BusRoute[] | undefined;
}) {
  const directory = listPlaces(actions);
  // A shop or the counter of a building shows only on the large map.
  const marked = directory.filter((p) => !p.store && !p.host);
  const drawChart = mapChart(data, tracks);
  const radar = document
    .querySelector<HTMLCanvasElement>("#radar")!
    .getContext("2d")!;
  const card = gpsCard(document.querySelector<HTMLElement>("#target")!),
    way = gps(player);
  let radarScale = nearScale;
  let target: MapPlace | null = null,
    selected: MapPlace | undefined;

  // Puts the map point in the middle of the canvas.
  function frame(
    g: CanvasRenderingContext2D,
    { x, z, scale, angle }: Record<"x" | "z" | "scale" | "angle", number>,
  ) {
    const { width: w, height: h } = g.canvas;
    g.clearRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(angle);
    g.scale(scale, scale);
    g.translate(-x, -z);
  }

  function drawAtlas(g: CanvasRenderingContext2D, atlas: Atlas) {
    const { view, ratio, route } = atlas,
      scale = view.scale * ratio;
    frame(g, { x: view.x, z: view.z, scale, angle: 0 });
    atlas.drawTiles(g, view);
    drawChart(g, true);
    if (route) drawBusRoute(g, route, view.scale);
    way.draw(g, ratio / scale);
    const lots = ownedLots(),
      cars = [...carsOut(player.car)];
    atlasLabels(g, atlas, {
      places: route?.points ?? directory,
      icons: [...lots, ...cars],
      selected,
      target,
      player,
      peers,
    });
    if (target) {
      g.save();
      g.translate(target.x, target.z);
      g.scale(ratio / scale, ratio / scale);
      waypointPin(g, 26);
      g.restore();
    }
    for (const lot of lots) {
      g.save();
      g.translate(lot.x, lot.z);
      g.scale(ratio / scale, ratio / scale);
      lotIcon(g, 22, lot.kind);
      g.restore();
    }
    for (const car of cars) {
      g.save();
      g.translate(car.x, car.z);
      g.rotate(-car.angle);
      g.scale(ratio / scale, ratio / scale);
      carIcon(g, 22);
      g.restore();
    }
    g.restore();
  }

  function drawRadar(yaw: number) {
    const g = radar,
      { width: w, height: h } = g.canvas,
      { x, z } = player;
    const pace = player.car
      ? clamp(Math.abs(player.speed) / fullSpeed, 0, 1)
      : 0;
    radarScale +=
      (nearScale + (farScale - nearScale) * pace - radarScale) * 0.12;
    const radius = Math.hypot(w, h) / (2 * radarScale) + 25;
    frame(g, { x, z, scale: radarScale, angle: yaw });
    for (const { chart, origin } of city.tiles.values())
      if (chart && origin)
        g.drawImage(chart, origin[0], origin[1], tileSize, tileSize);
    drawChart(g, z - (w + h) / (2 * radarScale) < 0);
    way.draw(g, 1.5 / radarScale);
    function marker(
      p: { x: number; z: number },
      label: string,
      colour: string,
      size: number,
    ) {
      if (Math.abs(p.x - x) > radius || Math.abs(p.z - z) > radius) return;
      g.save();
      g.translate(p.x, p.z);
      g.rotate(-yaw);
      g.scale(1 / radarScale, 1 / radarScale);
      g.fillStyle = colour;
      g.font = "bold " + size + "px Arial";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.strokeStyle = "#121b1c";
      g.lineWidth = 5;
      g.strokeText(label, 0, 0);
      g.fillText(label, 0, 0);
      g.restore();
    }
    const place = (p: MapPlace) => marker(p, tag(p, "◆"), "#fff", 23);
    for (const p of marked) if (p !== target) place(p);
    if (selected && selected !== target && (selected.store || selected.host))
      place(selected);
    for (const s of scooterGrid.near({ x, z }, radius))
      if (s !== player.board) marker(s, "●", "#a6ed45", 22);
    for (const lot of ownedLots())
      if (Math.abs(lot.x - x) < radius && Math.abs(lot.z - z) < radius) {
        g.save();
        g.translate(lot.x, lot.z);
        g.rotate(-yaw);
        g.scale(1 / radarScale, 1 / radarScale);
        lotIcon(g, 21, lot.kind);
        g.restore();
      }
    for (const friend of peers.values())
      if (friend.zone === campus) marker(friend, "◆", "#57ede2", 24);
    g.translate(x, z);
    g.rotate(-player.angle);
    g.scale(1 / radarScale, 1 / radarScale);
    playerArrow(g, [18, 13, 7], { ink: "#141618", width: 5, fill: "#ffca0b" });
    g.restore();
    // The player's car and the waypoint stay on the edge when out of range.
    const edge = Math.min(w, h) / 2 - 16,
      c = Math.cos(yaw),
      s = Math.sin(yaw);
    function onEdge(
      p: { x: number; z: number },
      icon: (inside: boolean) => void,
    ) {
      const dx = (p.x - x) * radarScale,
        dz = (p.z - z) * radarScale,
        fit = Math.min(1, edge / Math.hypot(dx, dz));
      g.save();
      g.translate(
        w / 2 + (dx * c - dz * s) * fit,
        h / 2 + (dx * s + dz * c) * fit,
      );
      icon(fit === 1);
      g.restore();
    }
    for (const car of carsOut(player.car))
      onEdge(car, () => {
        g.rotate(yaw - car.angle);
        carIcon(g, 24);
      });
    if (target)
      onEdge(target, (inside) => {
        // Off the map, the head of the pin marks the edge in place of its point.
        if (!inside) g.translate(0, 24);
        waypointPin(g, 34);
      });
  }

  // Guides the player to a place that another menu chose.
  function guide(place: MapPlace) {
    target = place;
  }
  function endGig() {
    if (target?.quiet) target = null;
  }

  function tick(yaw: number) {
    way.tick(target);
    drawRadar(yaw);
    const next = way.next();
    card(target, player, yaw, next);
    if (!target || target.quiet) return;
    // A point in a building or a field ends where the line to it ends.
    const atEnd =
      target.pin && next && next.left < 6 && distance(target, player) < 40;
    if (!atEnd && !reached(target, player)) return;
    notify("Reached " + target.name);
    target = null;
  }

  function open(panel: HTMLDialogElement) {
    openAtlas(panel, {
      draw: drawAtlas,
      directory,
      player,
      target,
      city,
      routes: busRoutes(),
      select(p, request) {
        selected = p;
        if (p && request) preview?.(p);
      },
      pin(p) {
        target = target === p ? null : p;
        close();
      },
      travel(p) {
        target = null;
        go(p as Destination);
        close();
      },
    });
  }
  return { tick, open, guide, endGig, directory };
}
