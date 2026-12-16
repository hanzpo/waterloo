import type { Build } from "./build.ts";
import { gradWalls, gradDoors, gradFrame } from "./grad-floor.ts";
import { outlets } from "./directory.ts";
import { offices } from "./grad-plan.ts";
import { roomPlates } from "./room-plates.ts";

export interface Plate {
  name: string;
  room: string | undefined;
  single: boolean;
  kind: string;
  hardware: number;
  finish: number;
  storey: number;
  building: string;
  x: number;
  z: number;
  width: number;
  angle: number;
  y: number;
  internal: boolean;
  plateHeight?: number;
}

export function gradHouse(b: Build) {
  gradWalls(b.walls);
  const { point, angle } = gradFrame;
  const [store] = outlets.GH;
  const [x, z] = point(7.952, 15.67);
  b.actions.push({
    building: "GH",
    store,
    name: "Order at " + store.name,
    x,
    y: 3.982,
    z,
    face: angle + Math.PI,
  });
  for (const y of [3.982, 7.266]) {
    const plates = gradDoors
      .filter((d) => d.room && d.y === y)
      .map((d) => ({ ...d }) as Plate);
    for (const [room, u, v, h, a] of offices)
      if (h === y) {
        const [x, z] = point(u, v);
        plates.push({ room, x, z, y, angle: a + angle } as any);
      }
    for (const p of plates) {
      if (y === 3.982) {
        p.plateHeight = 2.605;
        continue;
      }
      // No transom space upstairs. Mount the plates beside the door jambs.
      p.plateHeight = 1.65;
      p.x += Math.cos(angle) * 0.976;
      p.z -= Math.sin(angle) * 0.976;
    }
    roomPlates(b, 159, y, 237, plates, 0.49, 0.134);
  }
  const sign = (
    u: number,
    v: number,
    h: number,
    w: number,
    d: number,
    a: number,
    words: string,
    bg: string,
    fg: string,
  ) => {
    const [x, z] = point(u, v);
    b.panel(
      x,
      h,
      z,
      w,
      d,
      angle + a,
      (g, W, H) => {
        g.fillStyle = bg;
        g.fillRect(0, 0, W, H);
        g.fillStyle = fg;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = "bold " + H * 0.642 + "px Arial";
        g.fillText(words, W / 2, H * 0.54, W * 0.94);
      },
      384,
    );
  };
  for (const side of [-1, 1])
    sign(
      18.316 + 0.044 * side,
      11.342,
      4.153,
      2.324,
      0.341,
      (side * Math.PI) / 2,
      "GRADUATE HOUSE",
      "#f7f7f1",
      "#191817",
    );
  sign(
    7.568,
    15.713,
    4.685,
    1.317,
    0.295,
    Math.PI,
    "GRADUATE HOUSE",
    "#a67343",
    "#382420",
  );
  sign(7.91, 8.951, 5.67, 1.01, 0.72, 0, "ON TAP", "#244533", "#e9e4d3");
  sign(
    9.123,
    8.951,
    5.67,
    1.01,
    0.72,
    0,
    "DAILY SPECIALS",
    "#244533",
    "#e9e4d3",
  );
}
