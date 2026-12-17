import type { Door, SceneMesh } from "./types.ts";
import type { Build } from "./build.ts";
import type { MeshStandardMaterial } from "three";
import { tcDoors, tcLevels, tcWalls } from "./tatham-floor.ts";
import { offices } from "./tatham-plan.ts";
import { roomPlates } from "./room-plates.ts";
import { tathamSigns } from "./tatham-signs.ts";

export function tatham(b: Build) {
  tcWalls(b.walls);
  tathamSigns(b);
  const plates = [
    ...tcDoors.filter((d) => d.room),
    ...offices.map(([room, x, z, y, angle]) => ({ room, x, z, y, angle })),
  ];
  for (const y of tcLevels)
    roomPlates(
      b,
      99.4,
      y,
      301,
      plates.filter((d) => d.y === y),
      0.443,
      0.165,
    );

  const [lower, main, second] = tcLevels;
  b.actions.push(
    {
      building: "TC",
      name: "Visit the Visitors Centre",
      x: 101.571,
      z: 282.722,
      y: main,
      message:
        "Welcome to Waterloo! The CEE Hub is beside the waiting area on this floor.",
    },
    {
      building: "TC",
      name: "Ask at the CEE Hub",
      x: 97.523,
      z: 301.257,
      y: main,
      message:
        "Interview rooms begin on the lower level. Group interviews are in TC 2218 on the second floor.",
    },
    {
      building: "TC",
      name: "Study at Tatham",
      x: 103.641,
      z: 301.552,
      y: lower,
      room: "TC 0201",
    },
    {
      building: "TC",
      name: "Attend a career workshop",
      x: 97.711,
      z: 299.361,
      y: second,
      room: "TC 2218",
    },
  );
}

// Narrow red and white doors in the interview aisles with a single
// vertical vision slit and a satin lever beside it.
export function interviewLeaf(
  leaf: Build,
  door: Pick<Door, "angle" | "room">,
  w: number,
  side: number,
  glass: MeshStandardMaterial,
) {
  const centre = -side * w * 0.5;
  const red = door.angle > 0 && door.room![1] === "2";
  const paint = red ? 0x9d2116 : 0xe7e4d9;
  const slit = -side * (w - 0.183);
  leaf.box(centre, 0.388, 0, w, 0.776, 0.074, paint);
  leaf.box(centre, 2.326, 0, w, 0.219, 0.074, paint);
  leaf.box((-side * (w - 0.24)) / 2, 1.495, 0, w - 0.24, 1.443, 0.074, paint);
  leaf.box(-side * (w - 0.063), 1.495, 0, 0.126, 1.443, 0.074, paint);
  leaf.box(slit, 1.495, 0, 0.114, 1.444, 0.024, 0xffffff, 0, 0, 0, glass);
  for (const face of [-1, 1]) {
    leaf.box(
      -side * (w - 0.095),
      1.015,
      0.05 * face,
      0.066,
      0.086,
      0.046,
      0x9d9f99,
    );
    leaf.box(
      -side * (w - 0.153),
      1.016,
      0.082 * face,
      0.154,
      0.027,
      0.038,
      0xb3b6b6,
    );
  }
}

const finishes: Record<
  string,
  [string, number, number, number, number, number]
> = {
  "Tatham • ruby brick": ["brick", 1.17, 0.67, 0.61, 0.381, 0.816] satisfies [
    string,
    number,
    number,
    number,
    number,
    number,
  ],
  "Tatham • pearl": ["terrazzo", 2.36, 2.68, 2.874, 0.038, 0.359] satisfies [
    string,
    number,
    number,
    number,
    number,
    number,
  ],
  "Tatham • charcoal marl": [
    "broadloom",
    0.554,
    0.606,
    0.695,
    0.121,
    0.879,
  ] satisfies [string, number, number, number, number, number],
  "Tatham • rotary maple": [
    "wood",
    1.624,
    1.783,
    1.551,
    0.126,
    0.446,
  ] satisfies [string, number, number, number, number, number],
  "Tatham • grey gravel": [
    "pebbled",
    1.042,
    1.237,
    1.342,
    0.423,
    0.842,
  ] satisfies [string, number, number, number, number, number],
  "Tatham • precast": ["pebbled", 3.56, 4.01, 4.411, 0.118, 0.824] satisfies [
    string,
    number,
    number,
    number,
    number,
    number,
  ],
};

export function finishTatham(
  mesh: SceneMesh,
  name: string,
  textures: Record<string, MeshStandardMaterial>,
) {
  const surface = finishes[name];
  if (!surface) return;
  const [sample, r, g, b, normal, roughness] = surface;
  const material = textures[sample].clone();
  material.name = name;
  material.color.setRGB(r, g, b);
  material.normalScale.setScalar(normal);
  material.roughness = roughness;
  mesh.material = material;
}
