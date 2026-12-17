import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { ec4Frame, ec4Levels, ec4Doors } from "./ec4-frame.ts";
import { ec4Walls } from "./ec4-floor.ts";
import { ec4Court } from "./ec4-court.ts";
import { ec4Paving } from "./ec4-approaches.ts";
import { offices } from "./ec4-plan.ts";
import { roomPlates } from "./room-plates.ts";
import { textures } from "./build.ts";

const { point, angle } = ec4Frame;
const [main, upper] = ec4Levels;
const half = Math.PI / 2;

function project(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#153034";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#ffcf21";
  g.fillRect(0, 0, w * 0.028, h);
  g.font = "bold " + h * 0.061 + "px Arial";
  g.fillText("UNIVERSITY OF WATERLOO", w * 0.092, h * 0.187);
  g.fillStyle = "#f8f6df";
  g.font = "bold " + h * 0.142 + "px Arial";
  g.fillText("Graduate", w * 0.089, h * 0.474);
  g.fillText("seminar", w * 0.089, h * 0.623);
  g.fillStyle = "#afdcd6";
  g.font = h * 0.061 + "px Arial";
  g.fillText("EAST CAMPUS 4   /   1104", w * 0.092, h * 0.849);
  for (let i = 0; i < 13; i++) {
    const r = (0.045 + i * 0.025) * h;
    g.beginPath();
    g.arc(0.861 * w, 0.541 * h, r, 0, Math.PI * 2);
    g.strokeStyle = i % 4 ? "#478d85" : "#ffcf21";
    g.lineWidth = 2.37;
    g.stroke();
  }
}

export function eastCampusFour(b: Build, data: Campus) {
  ec4Walls(b.walls);
  ec4Paving(b, textures);
  ec4Court(b, data);
  const plates = [
    ...ec4Doors.filter((d) => d.room && d.room !== "1801"),
    ...offices.map(([room, u, v, y, a]) => {
      const [x, z] = point(u, v);
      return { room, x, z, y, angle: a + angle };
    }),
  ];
  roomPlates(b, 497, 7.42, -227, plates);
  const sign = (
    u: number,
    v: number,
    y: number,
    w: number,
    h: number,
    a: number,
    text: string,
  ) => {
    const [x, z] = point(u, v);
    b.sign(x, y, z, w, h, a + angle, text);
  };
  sign(38.803, 1.946, 6.347, 2.651, 0.174, Math.PI, "EAST CAMPUS 4");
  sign(34.661, 33.302, main + 2.827, 2.128, 0.269, 0, "EC4   •   1047");
  sign(31.437, 26.874, main + 1.597, 1.424, 0.277, half, "1047    ←");
  sign(
    38.912,
    10.736,
    main + 2.749,
    2.434,
    0.246,
    Math.PI,
    "1104  ←    |    →   1047",
  );
  sign(
    38.912,
    10.736,
    upper + 2.749,
    2.434,
    0.246,
    Math.PI,
    "2101  ←    |    →   2051",
  );
  sign(44.655, 7.236, upper + 2.403, 1.746, 0.201, -half, "BOARDROOM");
  const [x, z] = point(52.732, 16.586);
  b.panel(x, main + 1.782, z, 3.054, 1.691, angle, project, 640);
}
