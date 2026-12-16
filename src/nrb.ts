import type { Build } from "./build.ts";
import { nrbWalls, nrbDoors, nrbLevels } from "./nrb-floor.ts";
import { nrbFrame } from "./nrb-frame.ts";
import { offices } from "./nrb-plan.ts";
import { roomPlates } from "./room-plates.ts";

export function newResidence(b: Build) {
  const { point, angle } = nrbFrame;
  nrbWalls(b.walls);
  for (const y of nrbLevels) {
    const plates = nrbDoors.filter((d) => d.room && d.y === y);
    for (const [room, u, v, h, a] of offices)
      if (h === y) {
        const [x, z] = point(u, v);
        plates.push({
          room,
          x,
          z,
          y,
          angle: a + angle,
        } as (typeof nrbDoors)[number]);
      }
    roomPlates(b, 433, y, 321, plates, 0.577, 0.163);
  }
  const panel = (
    u: number,
    v: number,
    y: number,
    w: number,
    h: number,
    a: number,
    words: string,
  ) => {
    const [x, z] = point(u, v);
    b.panel(
      x,
      y,
      z,
      w,
      h,
      angle + a,
      (g, W, H) => {
        g.fillStyle = "#333534";
        g.fillRect(0, 0, W, H);
        g.fillStyle = "#f2ce29";
        g.fillRect(0, 0, W * 0.043, H);
        g.fillStyle = "#fffdf7";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = "bold " + H * 0.513 + "px Arial";
        g.fillText(words, W * 0.519, H * 0.523, W * 0.919);
      },
      512,
    );
  };
  panel(54.754, 5.447, 0.759, 3.375, 0.574, Math.PI, "Campus Housing");
  panel(6.317, 0.017, 6.922, 1.915, 0.287, Math.PI / 2, "←  CPH  •  Campus");
  panel(
    48.074,
    8.39,
    0.978,
    2.947,
    0.372,
    -Math.PI / 2,
    "New Residence Building",
  );
}
