import type { Box } from "./atlas-labels.ts";
import type { BusRoute } from "./bus-guide.ts";
import type { City } from "./map.ts";
import type { MapView } from "./map-view.ts";
import type { Player } from "./motion.ts";
import type { LineBus } from "./road-types.ts";
import type { Destination } from "./types.ts";
import { showMarks, showShops } from "./atlas-labels.ts";
import { atlasList } from "./atlas-list.ts";
import { loadRoads } from "./atlas-roads.ts";
import { atlasTiles } from "./atlas-tiles.ts";
import { busDestinations, frameBusRoute } from "./bus-map.ts";
import { cityExtent } from "./city-extent.ts";
import { districts, mapGestures, mapView } from "./map-view.ts";
import { distance } from "./places.ts";
import { clamp } from "./scalar.ts";

// What the map lists and marks: a place, a bus route or a stop on it.
export interface MapPlace extends Omit<Partial<Destination>, "stop" | "y"> {
  id: string;
  name: string;
  x: number;
  z: number;
  y?: number | null | undefined;
  stop?: string | number;
  route?: BusRoute;
  nearest?: BusRoute["points"][number];
  // A gig clears this waypoint itself, so arriving says nothing.
  quiet?: boolean;
}

export interface Atlas {
  view: MapView;
  controls: Box[];
  drawTiles: ReturnType<typeof atlasTiles>;
  route: BusRoute | undefined;
  ratio: number;
  // The names that the last drawing shows, for a tap on one.
  labels: { box: Box; place: MapPlace }[];
}

export interface Options {
  draw: (g: CanvasRenderingContext2D, atlas: Atlas) => void;
  directory: MapPlace[];
  player: Player;
  target: MapPlace | null;
  select: (p: MapPlace | undefined, request: boolean) => void;
  pin: (p: MapPlace) => void;
  travel: (p: MapPlace) => void;
  city: City;
  routes: BusRoute[] | undefined;
}

// The list shows places, bus routes or the stops of one route. On the list
// of routes, "route" is the chosen one.
type Mode =
  | { kind: "places" }
  | { kind: "routes"; route?: BusRoute | undefined }
  | { kind: "stops"; route: BusRoute };

const zoomStep = 1.65;
// The place that each district starts on.
const defaults: Record<string, string> = {
  Campus: "DC",
  Plaza: "LZ",
  Park: "WP",
  Laurier: "WQD",
  Uptown: "WPS",
  Bridgeport: "WMT",
  Conestoga: "CM",
  Area: "SL",
};

const markup = (buses: boolean) => `
    <h2>Waterloo</h2>
    <input id="searchMap" type="search" autocomplete="off" placeholder="Find a place or street" aria-label="Find a place or street">
    <div class="atlas">
      <section class="map-sheet">
        <canvas id="large" aria-label="Map of Waterloo. Drag to move, scroll or pinch to zoom. Use arrow keys and plus or minus with the keyboard." tabindex="0"></canvas>
        <nav aria-label="Map views">${Object.keys(districts)
          .map((name) => "<button>" + name + "</button>")
          .join("")}${buses ? '<button id="busMap">Buses</button>' : ""}</nav>
        <div class="map-zoom">
          <button aria-label="Zoom in">+</button>
          <button aria-label="Zoom out">−</button>
          <button aria-label="Show my location"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 0v4m0 16v4M0 12h4m16 0h4"/></svg></button>
        </div>
        <span class="map-scale"></span>
      </section>
      <div id="list" aria-label="Destinations"></div>
    </div>
    <div class="map-caption"><strong></strong><span></span></div>
    <footer><button id="pin"></button><button id="travel" class="gold">Fast travel</button></footer>`;

type Spot = { x: number; z: number };
const nearestTo = <P extends Spot>(p: Spot, list: P[]) =>
  list.reduce((a, b) => (distance(p, a) <= distance(p, b) ? a : b));

function districtOf(p: Spot & Partial<Pick<MapPlace, "id" | "parkStop">>) {
  const inside = (name: string) => {
    const [x, z, w, h] = districts[name];
    return Math.abs(p.x - x) < w / 2 && Math.abs(p.z - z) < h / 2;
  };
  if (p.parkStop || p.id === "LWP" || (p.z > 505 && inside("Park")))
    return "Park";
  if (inside("Plaza")) return "Plaza";
  return Object.keys(districts).find(
    (name) => name !== "Area" && name !== "Park" && inside(name),
  );
}

// A round length for the scale bar, and its width on the map.
function scaleBar(scale: number) {
  const metres = 84 / scale,
    order = 10 ** Math.floor(Math.log10(metres)),
    digits = metres / order;
  const length = order * (digits >= 5 ? 5 : digits >= 2 ? 2 : 1);
  return {
    text: length >= 1000 ? length / 1000 + " km" : length + " m",
    width: length * scale + "px",
  };
}

export function openAtlas(
  panel: HTMLDialogElement,
  {
    draw,
    directory,
    player,
    target,
    select,
    pin,
    travel,
    city,
    routes,
  }: Options,
) {
  panel.className = "map";
  panel.insertAdjacentHTML("beforeend", markup(!!routes?.length));
  const $ = <E extends HTMLElement>(key: string) =>
    panel.querySelector<E>(key)!;
  const sheet = $<HTMLCanvasElement>("#large"),
    field = $<HTMLInputElement>("#searchMap"),
    bar = $(".map-scale"),
    way = $<HTMLButtonElement>("#pin"),
    jump = $<HTMLButtonElement>("#travel"),
    buses = panel.querySelector<HTMLElement>("#busMap"),
    tabs = [
      ...panel.querySelectorAll<HTMLButtonElement>(
        ".map-sheet nav button:not(#busMap)",
      ),
    ];
  const ctx = sheet.getContext("2d")!;
  const list = atlasList($("#list"), field, (p) => choose(p, { centre: true }));
  const labels: Atlas["labels"] = [];
  const controls: Box[] = [];
  let mode: Mode = { kind: "places" },
    selected: MapPlace | undefined,
    view!: MapView,
    frame = 0;
  const routeOf = () => (mode.kind === "places" ? undefined : mode.route);

  const refresh = () => {
    if (!frame && panel.open && sheet.isConnected)
      frame = requestAnimationFrame(paint);
  };
  const drawTiles = atlasTiles(city, refresh);
  loadRoads(refresh);
  function paint() {
    frame = 0;
    if (!panel.open || !sheet.isConnected) return;
    labels.length = 0;
    draw(ctx, {
      view,
      controls,
      drawTiles,
      route: routeOf(),
      ratio: sheet.width / view.width,
      labels,
    });
    const { text, width } = scaleBar(view.scale);
    bar.textContent = text;
    bar.style.width = width;
  }

  function showTab(name?: string) {
    for (const b of tabs)
      b.setAttribute("aria-pressed", String(b.textContent === name));
    refresh();
  }
  const moved = () => showTab();
  function fit(name: string) {
    const [x, z, w, h] = districts[name];
    view.fit(x, z, w, h);
    showTab(name);
  }

  function showPlaces() {
    mode = { kind: "places" };
    buses?.setAttribute("aria-pressed", "false");
    list.show(directory, "Find a place or street");
  }
  function showRoutes() {
    const last = routeOf(),
      on = player.bus?.car as LineBus | undefined,
      options: MapPlace[] = busDestinations(routes!, player);
    mode = { kind: "routes" };
    buses!.setAttribute("aria-pressed", "true");
    list.show(options, "Find a route or stop");
    const match = options.find(({ route, name }) =>
      last
        ? route === last
        : route!.number === on?.route && name === on?.destination,
    );
    choose(match ?? options[0], { centre: true, scroll: true });
  }
  function showStops(route: BusRoute, stop: MapPlace | undefined) {
    mode = { kind: "stops", route };
    list.show(route.points, "Find a stop on the " + route.number);
    choose(stop, { scroll: true });
  }

  function caption() {
    const route = routeOf(),
      p = selected;
    way.disabled = !p;
    way.textContent =
      target && target === p ? "Clear waypoint" : "Set waypoint";
    if (mode.kind === "routes") {
      jump.disabled = !route;
      jump.textContent = "Show stops";
    } else if (mode.kind === "stops") {
      jump.disabled = false;
      jump.textContent = "All buses";
    } else {
      jump.disabled = !p || !!p.pin;
      jump.textContent = "Fast travel";
    }
    $(".map-caption strong").textContent = !p
      ? "No matching destinations"
      : route
        ? route.number + " to " + route.name + " at " + p.name
        : p.name;
    $(".map-caption span").textContent = p
      ? Math.round(distance(p, player)) + " m"
      : "";
  }
  function choose(
    item: MapPlace | undefined,
    { centre = false, scroll = false, preview = true } = {},
  ) {
    if (mode.kind === "routes") mode.route = item?.route;
    selected = item?.nearest ?? item;
    select(selected, preview && !!selected && !selected.pin);
    list.highlight(item, scroll);
    caption();
    if (mode.kind === "routes" && mode.route) {
      frameBusRoute(view, mode.route);
      moved();
    } else if (centre && selected) {
      const span = selected.store ? 120 : selected.parkStop ? 400 : 520;
      view.fit(selected.x, selected.z, span, span);
      moved();
    } else refresh();
  }

  // Only marked destinations offer fast travel. Blank streets can be pinned
  // without sending a player through a wall or into the lake.
  function placeAt(at: Spot): MapPlace {
    const away = (p: Spot) => distance(p, at) * view.scale;
    if (selected && away(selected) < 9) return selected;
    let found: MapPlace | undefined,
      best = 19;
    if (view.scale > showMarks)
      for (const p of directory) {
        if (p.host || (p.store && view.scale < showShops)) continue;
        const d = away(p);
        if (d >= best) continue;
        found = p;
        best = d;
      }
    return found ?? { ...at, id: "Pin", name: "Custom waypoint", pin: true };
  }
  function tap(u: number, v: number) {
    const at = view.at(u, v),
      [left, top, right, bottom] = cityExtent;
    if (at.x < left || at.x > right || at.z < top || at.z > bottom) return;
    const route = routeOf();
    const label = labels.find(
      ({ box: [l, t, r, b], place }) =>
        (!route || place.stop) && u >= l && v >= t && u <= r && v <= b,
    )?.place;
    if (route) {
      const stop = label ?? nearestTo(at, route.points);
      if (label || distance(stop, at) * view.scale < 19) showStops(route, stop);
      return;
    }
    if (mode.kind !== "places") showPlaces();
    else list.clear();
    choose(label ?? placeAt(at), { scroll: true });
  }

  function size() {
    const { width: w, height: h, x, y } = sheet.getBoundingClientRect(),
      dpi = clamp(devicePixelRatio, 1, 2),
      old = view;
    sheet.width = Math.round(w * dpi);
    sheet.height = Math.round(h * dpi);
    controls.length = 0;
    for (const element of [$(".map-sheet nav"), $(".map-zoom")]) {
      const { left, top, right, bottom } = element.getBoundingClientRect();
      controls.push([left - x, top - y, right - x, bottom - y]);
    }
    if (bar.offsetHeight) controls.push([w / 2 - 46, h - 37, w / 2 + 46, h]);
    view = mapView(w, h);
    mapGestures(sheet, view, moved, tap);
    if (old) {
      const tab = tabs.find((b) => b.ariaPressed === "true");
      if (tab) fit(tab.textContent);
      else view.move(old, w / 2, h / 2, old.scale);
    }
    refresh();
  }

  field.oninput = () =>
    choose(list.search(mode.kind === "routes"), {
      centre: !!field.value.trim(),
    });
  if (buses) buses.onclick = showRoutes;
  const [plus, minus, self] =
    panel.querySelectorAll<HTMLButtonElement>(".map-zoom button");
  plus.onclick = () => {
    view.zoom(zoomStep);
    moved();
  };
  minus.onclick = () => {
    view.zoom(1 / zoomStep);
    moved();
  };
  self.onclick = () => {
    view.fit(player.x, player.z, 453, 453);
    moved();
  };
  const defaultOf = (name: string | undefined) =>
    directory.find((p) => p.id === defaults[name!]);
  for (const b of tabs)
    b.onclick = () => {
      if (mode.kind === "places") list.clear();
      else showPlaces();
      fit(b.textContent);
      choose(defaultOf(b.textContent), { scroll: true });
    };
  way.onclick = () => pin(selected!);
  jump.onclick = () => {
    if (mode.kind === "routes") showStops(mode.route!, selected);
    else if (mode.kind === "stops") showRoutes();
    else travel(selected!);
  };

  showPlaces();
  size();
  const start: Parameters<typeof districtOf>[0] = target ?? player,
    area = districtOf(start);
  if (area) fit(area);
  else view.fit(start.x, start.z, 880, 880);
  choose(target ?? defaultOf(area) ?? nearestTo(player, directory), {
    scroll: true,
    preview: false,
  });
  const observer = new ResizeObserver(size);
  observer.observe(sheet);
  function closeMap() {
    // The shared dialog can reopen before the previous menu's close event.
    if (panel.open && sheet.isConnected) return;
    panel.removeEventListener("close", closeMap);
    observer.disconnect();
    cancelAnimationFrame(frame);
  }
  panel.addEventListener("close", closeMap);
}
