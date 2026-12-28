import type { Frontage, FrontageMesh, Skin } from "./king-student-mesh.ts";

export interface Site {
  ring: number[][];
  main: FrontageMesh;
  trim: FrontageMesh;
  side(i: number, mesh?: FrontageMesh): Frontage;
  opening(i: number, clearance: number): void;
}

export const charcoal = 0x323538,
  coping = 0xa7a8a3;

export function entry(
  f: Frontage,
  u: number,
  w = 2.18,
  h = 2.69,
  skin = "door",
  d = 0.072,
) {
  const a = u - w / 2,
    b = u + w / 2;
  f.panel(a - 0.087, b + 0.087, 0.014, h + 0.11, charcoal, d - 0.01);
  f.panel(a, b, 0.023, h, skin, d);
  f.deck(a - 0.24, b + 0.24, d - 0.08, d + 1.39, 0.043, "concrete");
}

export function plant(
  f: Frontage,
  u: number,
  d: number,
  y: number,
  w: number,
  h = 1.1,
  skin: Skin = "vent",
) {
  const a = u - w / 2,
    b = u + w / 2;
  f.box(
    a,
    b,
    y - 0.025,
    y + h,
    d - w * 0.33,
    d + w * 0.33,
    skin,
    0xabaeaa,
    true,
  );
  f.box(
    a - 0.05,
    b + 0.05,
    y + h - 0.04,
    y + h + 0.09,
    d - w * 0.34,
    d + w * 0.34,
    "plate",
    0xc8cbca,
    true,
  );
}

export function pier(
  mesh: FrontageMesh,
  foot: number[],
  head: number[],
  y: number,
  h: number,
  r: number,
  tint: number,
  facets = 9,
) {
  const at = ([x, z]: number[], i: number) => [
    x + r * Math.cos((i * 2 * Math.PI) / facets),
    z - r * Math.sin((i * 2 * Math.PI) / facets),
  ];
  for (let j = 0; j < facets; j++)
    mesh.quad(
      at(foot, j),
      at(foot, j + 1),
      at(head, j + 1),
      at(head, j),
      y,
      h,
      tint,
    );
}

export function perimeter(
  mesh: FrontageMesh,
  ring: number[][],
  draw: (f: Frontage, i: number) => void,
) {
  ring.forEach((a, i) => draw(mesh.face(a, ring[(i + 1) % ring.length]), i));
}
