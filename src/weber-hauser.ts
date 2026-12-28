import type { FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";
import { apron, asphalt, stalls } from "./king-weber-lots.ts";

export function weberHauser(
  main: FrontageMesh,
  detail: FrontageMesh,
  signs: FrontageMesh,
  road: GroundSheet,
  ring: number[][],
) {
  road.polygon(
    [
      [2066.9, -321.8],
      [2083.4, -321.8],
      [2128, -322.5],
      [2128, -308.8],
      [2218, -307.5],
      [2217.7, -218.7],
      [2182.5, -218.9],
      [2160, -226],
      [2083.6, -227.2],
      [2083.6, -308.6],
      [2067.6, -308.6],
    ],
    asphalt,
  );
  stalls(detail, [2083.45, -302], [2083.45, -245], 20);
  stalls(detail, [2112, -240], [2112.7, -302.7], 22);
  const side = (i: number, mesh = main) =>
    mesh.face(ring[(i + 1) % ring.length], ring[i]);
  const cap = 0x444a51;
  ring.forEach((_, i) => {
    const f = side(i),
      w = f.length;
    f.bays(0, w, -0.04, 8.24, Math.ceil(w / 4.2), 2, "core", 0, 0xebecea);
    f.panel(0, w, 0.04, 0.48, "concrete", 0.014);
    f.panel(0, w, 8.11, 8.32, cap, 0.018);
  });
  main.cap(ring, 8.32, "roof", 0xd9dcde);
  const west = side(14);
  west.deck(0, west.length, 0, 1.26, apron, "paving");
  west.box(-0.044, 40.44, 3.52, 8.45, -0.02, 0.34, cap, "cladding", true);
  west.bays(0.08, 40.36, 3.61, 8.34, 25, 2, "goodGlass", 0.352, 0x60788e);
  west.bays(1.09, 39.14, 0.66, 3.32, 18, 1, "ribbon", 0.043, 0x86a2aa);
  west.panel(29.3, 32.07, 0.05, 3.33, "entry", 0.072);
  for (let i = 0; i < 6; i++) {
    const u = 41.54 + i * 2.57;
    west.panel(u, u + 1.25, 4.18, 6.49, "glass", 0.039, 0x5d717b);
  }
  west.panel(57.82, 71.46, 0.42, 3.41, 0x242721, 0.045);
  west.bays(58.1, 71.2, 0.51, 3.21, 6, 1, "glass", 0.06);
  west.box(56.83, 72.78, 3.42, 3.89, 0, 3.84, cap, "metal", true);
  for (const u of [57.06, 64.92, 72.55]) {
    west.box(u - 0.11, u + 0.11, 0.04, 3.42, 3.38, 3.61, cap, undefined, true);
    west.stop(u, u, 3.49, 0.13, -0.1, 3.42);
  }
  const back = side(9);
  back.panel(13.4, 15.62, 0.04, 2.62, "poolDoor", 0.046);
  for (const u of [0.8, 6.16, 19.2, 24.38])
    back.panel(u, u + 3.93, 0.05, 4.72, "wash", 0.043);
  const roof = side(14, detail);
  for (const u of [12.34, 29.84, 54.21])
    for (const d of [18.25, 38.67, 59.54])
      roof.box(
        u - 1.73,
        u + 1.73,
        8.32,
        9.11,
        -d - 1.84,
        -d,
        "louver",
        "metal",
        true,
      );

  const a = [2068.3, -296.68],
    b = [2072.62, -296.87];
  const p = main.face(a, b),
    s = signs.face(a, b);
  p.box(0, p.length, 0.004, 5.37, -0.28, 0.28, "metal", cap, true);
  p.stop(0, p.length, 0, 0.28, -0.1, 5.37);
  for (const d of [-1, 1]) {
    const l = d > 0 ? 0.06 : p.length - 0.06;
    s.panel(l, p.length - l, 3.81, 5.28, "hauser", 0.294 * d);
    s.panel(l, p.length - l, 1.27, 3.78, "hauserPost", 0.294 * d);
  }
}
