import type { Frontage, FrontageMesh } from "./king-student-mesh.ts";
import type { GroundSheet } from "./types.ts";

export interface Site {
  main: FrontageMesh;
  trim: FrontageMesh;
  ring: number[][];
  path: GroundSheet;
}

export function side({ main, ring }: Site, i: number) {
  return main.face(ring[(i + 1) % ring.length], ring[i]);
}

export function entrance(
  f: Frontage,
  x: number,
  width = 2.2,
  skin = "door",
  y = 2.54,
) {
  const a = x - width / 2,
    b = x + width / 2;
  f.panel(a - 0.072, b + 0.072, 0.018, y + 0.09, 0x393936, 0.028);
  f.panel(a, b, 0.039, y, skin, 0.052);
  f.deck(a - 0.24, b + 0.24, 0, 1.52, 0.046, "concrete");
}

export function plantRoom(
  f: Frontage,
  x: number,
  d: number,
  y: number,
  w: number,
  h: number,
  skin: string | number = "flutes",
) {
  f.box(
    x - w / 2,
    x + w / 2,
    y - 0.06,
    y + h,
    d - w * 0.42,
    d + w * 0.42,
    skin,
    skin,
    true,
  );
  f.box(
    x - w * 0.51,
    x + w * 0.51,
    y + h - 0.021,
    y + h + 0.09,
    d - w * 0.43,
    d + w * 0.43,
    "roof",
    "roof",
    true,
  );
}

export function balconies(
  site: Site,
  f: Frontage,
  l: number,
  r: number,
  base: number,
  top: number,
  levels: number,
  count: number,
  rail: string,
) {
  const depth = rail === "silver" ? 1.45 : 1.81;
  const step = (top - base) / levels;
  const concrete =
    rail === "silver" ? 0x918c85 : rail === "rail" ? 0xb8a083 : 0xd8cebb;
  const span = (r - l) / count;
  for (let i = 0; i < count; i++) {
    const a = l + i * span,
      b = a + span;
    const x = a + 0.093,
      z = b - 0.093;
    f.panel(a, x, base, top, concrete);
    f.panel(z, b, base, top, concrete);
    site.main.wall(
      f.point(x),
      f.point(x, -depth),
      base,
      top,
      "concrete",
      concrete,
    );
    site.main.wall(
      f.point(z, -depth),
      f.point(z),
      base,
      top,
      "concrete",
      concrete,
    );
    for (let j = 0; j < levels; j++) {
      const y = base + step * j;
      f.panel(
        x,
        z,
        y,
        y + step,
        "suite" + ((j * 7 + i + Math.floor(l)) % 3),
        -depth,
        0xc7c3bf,
      );
      f.deck(x, z, -depth, 0, y, 0x89847c);
      f.deck(x, z, 0, -depth, y + step - 0.16, 0xa49d90);
      f.panel(x, z, y + step - 0.16, y + step, concrete);
      f.panel(x, z, y, y + 1.12, rail, 0.014);
      f.panel(z, x, y, y + 1.12, rail, 0.014, 0xb3b3b3);
    }
  }
}
