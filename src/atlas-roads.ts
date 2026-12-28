import type { Box } from "./atlas-labels.ts";
import type { Street } from "./atlas-roads-worker.ts";
import type { MapView } from "./map-view.ts";
import { asset } from "./asset.ts";
import { kinds, walker } from "./gps-route.ts";

type Road = Street & { at?: ReturnType<typeof walker>; short?: string };
let streets: Road[] = [];
let loading: Promise<void> | undefined;

export function loadRoads(refresh: () => void) {
  if (streets.length) return;
  loading ??= new Promise<void>((resolve) => {
    const worker = new Worker(
      new URL("./atlas-roads-worker.ts", import.meta.url),
      {
        type: "module",
      },
    );
    function finish(lines: Road[] | null) {
      streets = lines ?? [];
      worker.terminate();
      loading = undefined;
      resolve();
    }
    worker.onmessage = ({ data }: MessageEvent<Road[] | null>) => finish(data);
    worker.onerror = () => finish(null);
    worker.postMessage(new URL(asset("/city/gps.json"), location.href).href);
  });
  void loading.then(refresh);
}

const short: Record<string, string> = {
  Street: "St",
  Road: "Rd",
  Avenue: "Ave",
  Boulevard: "Blvd",
  Drive: "Dr",
  Court: "Crt",
  Crescent: "Cres",
  Place: "Pl",
  Parkway: "Pkwy",
  Highway: "Hwy",
  North: "N",
  South: "S",
  East: "E",
  West: "W",
};
const minScale = [0, 0, 0.38, 1.1];

export function roadLabels(
  g: CanvasRenderingContext2D,
  view: MapView,
  taken: Box[],
  obstacles: Box[],
  main: boolean,
) {
  const { width, height, scale } = view,
    first = view.at(0, 0),
    last = view.at(width, height),
    small = width < 500 || height < 300,
    placed: { name: string; u: number; v: number }[] = [];
  // Fixed anchors in world space keep text attached to the road while dragging.
  const step = 2 ** Math.round(Math.log2((small ? 12 : 20) / scale));
  let kind = -1;
  g.lineJoin = "round";
  g.strokeStyle = "#142224";
  for (const road of streets) {
    if (scale < minScale[road.kind]) break;
    const major = road.kind <= kinds.main;
    if (main !== major) continue;
    if (
      road.right < first.x ||
      road.left > last.x ||
      road.bottom < first.z ||
      road.top > last.z ||
      road.length * scale < 32
    )
      continue;
    if (kind !== road.kind) {
      kind = road.kind;
      const size = (main ? 13 : 12) + (scale >= 1.2 ? 1 : 0) - Number(small);
      g.font = (main ? "650 " : "550 ") + size + "px Jost";
      g.fillStyle = main ? "#f7f3df" : "#d1e3de";
      g.lineWidth = main ? 3.7 : 3.2;
    }
    const { length, name } = road;
    road.short ??= name.replace(/[A-Za-z]+/g, (word) => short[word] ?? word);
    const text = scale >= 1.2 && !small ? name : road.short,
      half = g.measureText(text).width / 2 + 5,
      room = length / 2 - half / scale;
    if (room < 0) continue;
    const at = (road.at ??= walker(road.points));
    for (let i = 0; i <= 2 * Math.floor(room / step); i++) {
      const s = length / 2 + ((i % 2 ? -(i + 1) : i) * step) / 2;
      const [x, z] = at(s);
      const u = (x - first.x) * scale,
        v = (z - first.z) * scale;
      if (u < 10 || v < 10 || u > width - 10 || v > height - 10) continue;
      if (
        placed.some(
          (p) =>
            (u - p.u) ** 2 + (v - p.v) ** 2 <
            (p.name === name ? 560 : scale < 0.2 ? 99 : 73) ** 2,
        )
      )
        continue;
      const [a, b] = at(s - half / scale),
        [c, d] = at(s + half / scale);
      // Skip bends that would put either end of the name off the street.
      if (
        Math.hypot((a + c) / 2 - x, (b + d) / 2 - z) * scale > 3.5 ||
        Math.hypot(c - a, d - b) * scale < half * 1.95
      )
        continue;
      const angle = Math.atan2(c < a ? b - d : d - b, Math.abs(c - a)),
        cos = Math.cos(angle),
        sin = Math.sin(angle),
        w = cos * half + Math.abs(sin) * 10,
        h = Math.abs(sin) * half + cos * 10;
      function overlaps([l, t, r, b]: Box) {
        if (u + w <= l || u - w >= r || v + h <= t || v - h >= b) return false;
        // A dot in the empty corner of a diagonal name's box is still clear.
        const gap = Math.abs((u - (l + r) / 2) * sin - (v - (t + b) / 2) * cos);
        return gap < 10 + ((r - l) * Math.abs(sin) + (b - t) * cos) / 2;
      }
      if (
        u < w ||
        v < h ||
        u + w > width ||
        v + h > height ||
        taken.some(overlaps) ||
        obstacles.some(overlaps)
      )
        continue;
      taken.push([u - w, v - h, u + w, v + h]);
      placed.push({ name, u, v });
      g.save();
      g.translate(u, v);
      g.rotate(angle);
      g.strokeText(text, 0, 0);
      g.fillText(text, 0, 0);
      g.restore();
    }
  }
}
