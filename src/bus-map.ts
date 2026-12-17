import type { BusRoute } from "./bus-guide.ts";
import type { MapView } from "./map-view.ts";
import { distance } from "./places.ts";

export function busDestinations(
  routes: BusRoute[],
  here: { x: number; z: number },
) {
  return routes
    .map((route) => {
      const { number, points, name } = route;
      const nearest = points
        .slice(0, -1)
        .reduce((a, b) => (distance(here, a) <= distance(here, b) ? a : b));
      return {
        route,
        nearest,
        name,
        id: String(number),
        x: nearest.x,
        z: nearest.z,
        aliases: [
          "GRT bus route",
          ...points.map((p) => p.stop + " " + p.name),
        ].join(" "),
      };
    })
    .sort(
      (a, b) =>
        distance(a.nearest, here) - distance(b.nearest, here) ||
        a.id.localeCompare(b.id, "en", { numeric: true }),
    );
}

export function frameBusRoute(
  view: Pick<MapView, "fit">,
  { line, points }: BusRoute,
) {
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity;
  trace(line, points, (x: number, z: number) => {
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, z);
    bottom = Math.max(bottom, z);
  });
  view.fit(
    (left + right) / 2,
    (top + bottom) / 2,
    (right - left) * 1.23 + 90,
    (bottom - top) * 1.44 + 90,
  );
}

function trace(
  line: BusRoute["line"],
  points: BusRoute["points"],
  visit: (x: number, z: number) => void,
) {
  const start = points[0].sample;
  const end = points.at(-1)!.sample;
  let i = start;
  do {
    visit(line.x[i], line.z[i]);
    i = (i + 1) % line.x.length;
  } while (i !== end);
  visit(line.x[i], line.z[i]);
}

export function drawBusRoute(
  g: CanvasRenderingContext2D,
  route: BusRoute,
  scale: number,
) {
  g.save();
  g.beginPath();
  trace(route.line, route.points, (x: number, z: number) => g.lineTo(x, z));
  g.lineJoin = "round";
  g.lineCap = "round";
  g.strokeStyle = "#0a2028";
  g.lineWidth = 6 / scale;
  g.stroke();
  g.strokeStyle = "#5eccff";
  g.lineWidth = 3 / scale;
  g.stroke();
  const radius = (scale < 0.2 ? 2.6 : 4.2) / scale;
  g.beginPath();
  for (const { x, z } of route.points) {
    g.moveTo(x + radius, z);
    g.arc(x, z, radius, 0, Math.PI * 2);
  }
  g.lineWidth = 1.6 / scale;
  g.strokeStyle = "#164259";
  g.fillStyle = "#f1fbff";
  g.fill();
  g.stroke();
  g.restore();
}
