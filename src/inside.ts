import type { Campus, Destination } from "./types.ts";
import { shopFloor } from "./furnishings.ts";
import { fitOut } from "./retail.ts";
import { outlets } from "./directory.ts";
import { Build, PI, textures as tx } from "./build.ts";
const plaster = 0xd9d5c8,
  blue = 0x25616d,
  metal = 0x343c40,
  wood = 0xba8051;
export type Room = ReturnType<typeof room>;

export function room(place: Destination, data: Campus) {
  const { id } = place;
  const b = new Build(),
    actions: { name: string; x: number; z: number }[] = [];
  const [w, d, h] = place.store ? [8.8, 13.8, 3.66] : [25, 23, 4.4];
  const layout: number[][] = [];
  const wall = (
    x: number,
    z: number,
    W: number,
    D: number,
    c = plaster,
    H = h,
  ) => {
    layout.push([x, z, W, D]);
    b.box(x, H / 2, z, W, H, D, c);
    b.walls.rect(x, z, W, D, H > 1.6);
  };
  // Directional light through high ribbon windows, with a continuous sill.
  for (let side of [-1, 1]) {
    const x = side * (w / 2 - 0.16);
    for (let z = -d / 2 + 1.6; z < d / 2; z += 3.2) {
      if (place.store) continue;
      b.box(x, 2.06, z, 0.062, 1.99, 3.1, 0x80a0a9, 0, 0, 0, tx.glass);
      b.box(x, 1, z, 0.29, 0.097, 3.17, 0x817971);
      b.box(x, 2.06, z - 1.52, 0.082, 2.07, 0.074, metal);
    }
  }
  const zone = (name: string, x: number, z: number) =>
    actions.push({ name, x, z });
  const entrance = [0, d / 2 - 2];
  const start = [0, d / 2 - 4.4];
  b.floor(
    [
      [-w / 2, -d / 2],
      [w / 2, -d / 2],
      [w / 2, d / 2],
      [-w / 2, d / 2],
    ],
    0,
    place.store ? shopFloor(id) : tx.tile,
  );
  b.box(0, h + 0.1, 0, w, 0.2, d, 0xe9e9e3);
  for (const s of [-1, 1]) {
    wall((s * w) / 2, 0, 0.22, d);
    wall(0, (s * d) / 2, w, 0.22);
    b.box(s * (w / 2 - 0.12), 0.21, 0, 0.075, 0.42, d, metal);
    b.box(0, 0.21, s * (d / 2 - 0.12), w, 0.42, 0.075, metal);
  }
  for (let x = -w / 2 + 2; x < w / 2; x += 4)
    for (let z = -d / 2 + 2; z < d / 2; z += 5)
      b.box(x, h - 0.038, z, 2.2, 0.072, 0.35, 0xffffff, 0, 0, 0, tx.lit);
  if (h <= 4) {
    for (let x = -w / 2; x < w / 2; x += 1.2)
      b.box(x, h - 0.012, 0, 0.017, 0.02, d, 0x827d73);
    for (let z = -d / 2; z < d / 2; z += 1.2)
      b.box(0, h - 0.012, z, w, 0.02, 0.017, 0x827d73);
  }
  const [ex] = entrance;
  b.box(ex, 1.34, d / 2 - 0.18, 3.4, 2.7, 0.14, blue, 0);
  b.sign(ex, 2.9, d / 2 - 0.27, 1.15, 0.4, PI, "EXIT", "#1d7045");
  const table = (...a: number[]) =>
    studyTable(b, layout, ...(a as [number, number]));
  function couch(x: number, z: number) {
    wall(x, z, 2.85, 1.08, 0x9e3c38, 0.46);
    b.box(x, 0.79, z - 0.39, 2.85, 0.67, 0.32, 0x8e3432);
    for (const s of [-1, 1])
      b.box(x + s * 1.3, 0.61, z, 0.29, 0.39, 1.08, 0x923e38);
  }
  if (!place.store && !outlets[id as keyof typeof outlets]) {
    for (let z = -11; z < 12; z += 5) {
      for (let s of [-1, 1]) {
        table(4 * s, z);
        couch(10 * s, z);
      }
    }
    b.sign(0, 2.6, -d / 2 + 0.2, 9, 1, 0, place.name.toUpperCase());
    zone("Meet friends at " + place.name, 2, 9);
  }
  fitOut(b, place, actions, layout, table, couch);
  return {
    group: b.finish(),
    walls: b.walls,
    actions,
    entrance,
    start,
    layout,
    w,
    d,
  };
}
export function studyTable(
  b: Build,
  layout: number[][],
  x: number,
  z: number,
  lab = false,
) {
  b.contact(x, z + 0.2, 3.91, 2.89, 0.012);
  b.box(x, 0.76, z, 2.4, 0.09, 1.28, wood);
  for (const s of [-1, 1]) {
    b.box(x + s, 0.37, z, 0.09, 0.74, 1.04, metal);
    b.box(x + s * 0.53, 0.47, z + 0.87, 0.51, 0.09, 0.52, blue);
    b.pole(x + s * 0.53, 0.22, z + 0.87, 0.085, 0.44, metal);
    b.box(x + s * 0.53, 0.73, z + 1.08, 0.5, 0.53, 0.074, blue);
    if (lab) {
      b.box(x + s * 0.55, 1.18, z - 0.18, 0.76, 0.47, 0.065, metal);
      b.box(x + s * 0.55, 1.18, z - 0.14, 0.68, 0.39, 0.01, 0x3772a0);
      b.box(x + s * 0.55, 0.92, z - 0.18, 0.07, 0.28, 0.07, metal);
      b.box(x + s * 0.55, 0.823, z + 0.21, 0.47, 0.025, 0.17, metal);
    }
  }
  layout.push([x, z + 0.2, 2.4, 1.7]);
  b.walls.rect(x, z + 0.2, 2.4, 1.7, false);
}
