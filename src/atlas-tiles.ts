import type { MapView } from "./map-view.ts";
import type { City } from "./map.ts";
import { asset } from "./asset.ts";
import { cityExtent } from "./city-extent.ts";
import { tileSize } from "./city-plan.ts";

// Only the open map needs the city overview and map-only detail. Keep a
// bounded cache as the user pans, without holding tiles from the 3D scene.
export function atlasTiles(city: City, refresh: () => void) {
  const overview = new Image();
  overview.onload = refresh;
  overview.src = asset("/city/overview.webp");
  const detail = new Map<string, HTMLCanvasElement | null | undefined>();
  const [l, n, r, s] = cityExtent;
  const tile = (x: number) => Math.floor(x / tileSize);
  let waiting = 0;
  return (g: CanvasRenderingContext2D, view: MapView) => {
    if (overview.naturalWidth) g.drawImage(overview, l, n, r - l, s - n);
    if (!city) return;
    const first = view.at(0, 0);
    const last = view.at(view.width, view.height);
    const x0 = tile(first.x),
      x1 = tile(last.x),
      z0 = tile(first.z),
      z1 = tile(last.z);
    if ((x1 - x0 + 1) * (z1 - z0 + 1) > 36) return;
    for (let i = x0; i <= x1; i++)
      for (let j = z0; j <= z1; j++) {
        const key = i + "_" + j;
        const chart = city.tiles.get(key)?.chart ?? detail.get(key);
        if (chart)
          g.drawImage(chart, i * tileSize, j * tileSize, tileSize, tileSize);
        else if (!detail.has(key) && waiting < 5 && city.chartAt) {
          waiting++;
          detail.set(key, null);
          city
            .chartAt(key)
            .then((result) => detail.set(key, result))
            .catch(() => {})
            .finally(() => {
              waiting--;
              if (detail.size > 56) detail.delete(detail.keys().next().value!);
              refresh();
            });
        }
      }
  };
}
