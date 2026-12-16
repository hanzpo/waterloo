import type { mcDoors } from "./mc-floor.ts";
import type { Player } from "./motion.ts";
import type { Car } from "./types.ts";
import { distance } from "./places.ts";

export function busDestinations(routes: any, here: Player) {
  return routes
    .map((route: any) => {
      const { number, points, name } = route;
      const nearest = points
        .slice(0, -1)
        .reduce((a: Player, b: Player) =>
          distance(here, a) <= distance(here, b) ? a : b,
        );
      return {
        route,
        nearest,
        name,
        id: String(number),
        aliases: [
          "GRT bus route",
          ...points.map((p: any) => p.stop + " " + p.name),
        ].join(" "),
      };
    })
    .sort(
      (a: any, b: any) =>
        distance(a.nearest, here) - distance(b.nearest, here) ||
        a.id.localeCompare(b.id, "en", { numeric: true }),
    );
}

export function frameBusRoute(
  view: any,
  { line, points }: { line: Car; points: any },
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

function trace(line: Car, points: any[], visit: (x: any, z: any) => void) {
  const start = points[0].sample;
  const end = points.at(-1).sample;
  let i = start;
  do {
    visit((line.x as any)[i], (line.z as any)[i]);
    i = (i + 1) % (line.x as any).length;
  } while (i !== end);
  visit((line.x as any)[i], (line.z as any)[i]);
}

export function drawBusRoute(
  g: CanvasRenderingContext2D,
  route: any,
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
