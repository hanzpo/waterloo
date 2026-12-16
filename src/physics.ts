import { physicsLobby } from "./physics-lobby.ts";
import { physicsClassrooms } from "./physics-classrooms.ts";

import { Build, textures as t } from "./build.ts";
import { physicsPerimeter } from "./physics-floor.ts";
import { physicsLevels, physicsWalls } from "./physics-plan.ts";
import { physicsLights } from "./physics-lighting.ts";
import { roomPlates } from "./room-plates.ts";
import { ceiling } from "./engineering-furniture.ts";

function wayfinding(b: Build) {
  const markers: {
    room: string;
    x: number;
    z: number;
    y: number;
    angle: number;
    plateHeight: number;
    plateOffset: number;
  }[] = [];
  for (const { across, y, at, gaps, thickness, surface } of physicsWalls) {
    if (surface === "skin" || surface === "glass") continue;
    for (const { centre, name } of gaps) {
      if (!/^\d/.test(name)) continue;
      markers.push({
        room: name.split(" ")[0],
        x: across ? centre : at,
        z: across ? at : centre,
        y,
        angle: across ? 0 : -Math.PI / 2,
        plateHeight: 2.403,
        plateOffset: thickness * 0.5 + 0.009,
      });
    }
  }
  roomPlates(b, 150, 5.31, 103, markers, 0.396, 0.146);
}

function lighting(b: Build) {
  const [g, two, three] = physicsLevels;
  for (const [x, y, z, w, d] of physicsLights) {
    const u = w * 0.5,
      v = d * 0.5;
    b.floor(
      [
        [x - u, z - v],
        [x + u, z - v],
        [x + u, z + v],
        [x - u, z + v],
      ],
      y,
      t.daylight,
      [],
      true,
    );
    if (w > 0.1 && d > 0.1)
      b.box(x, y + 0.023, z, w + 0.046, 0.034, d + 0.046, 0xb4b3ab);
  }
  for (const y of [g, two, three]) {
    ceiling(b, 164.548, 45.374, 167.138, 158.494, y + 2.927);
    ceiling(b, 156.302, 129.36, 164.638, 132.878, y + 2.912);
  }
  for (const y of [two, three]) {
    ceiling(b, 108.607, 127.001, 144.339, 128.948, y + 2.958);
    ceiling(b, 186.962, 121.984, 188.493, 152.325, y + 2.86);
    ceiling(b, 179.25, 144.041, 186.96, 146.256, y + 2.99);
  }
  ceiling(b, 114.104, 124.45, 125.02, 133.546, g + 3.063);
  ceiling(b, 125.04, 124.487, 142.142, 127.67, g + 3.007);
  ceiling(b, 129.736, 116.209, 142.112, 124.487, g + 3.007);
  ceiling(b, 156.025, 108.636, 164.57, 124.509, two + 3.021);
  ceiling(b, 167.202, 132.789, 177.573, 143.944, three + 3.001);
}
export function physics(b: Build) {
  physicsPerimeter(b.walls);
  physicsClassrooms(b);
  physicsLobby(b);
  wayfinding(b);
  lighting(b);
}
