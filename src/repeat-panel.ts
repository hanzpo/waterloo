import type { Material } from "three";
import type { Build } from "./build.ts";
import { BufferGeometry, Float32BufferAttribute, FrontSide } from "three";

// One lazily rasterized image and one mesh for displays in the same room.
// A row is [centre x, centre y, centre z, yaw, width, height].
export function repeatPanel(
  b: Build,
  panels: number[][],
  paint: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  pixels = 512,
) {
  const [ox, oy, oz, , width, height] = panels[0];
  const position: number[] = [],
    uv: number[] = [],
    index: number[] = [];
  for (const [x, y, z, a, w, h] of panels) {
    const base = position.length / 3,
      c = Math.cos(a),
      s = Math.sin(a);
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      const off = (u - 0.5) * w;
      position.push(x - ox + c * off, y - oy + h * (v - 0.5), z - oz - s * off);
      uv.push(u, v);
    }
    index.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const panel = b.panel(ox, oy, oz, width, height, 0, paint, pixels);
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(position, 3));
  geo.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geo.setIndex(index);
  panel.geometry.dispose();
  panel.geometry = geo;
  (panel.material as Material).side = FrontSide;
  return panel;
}
