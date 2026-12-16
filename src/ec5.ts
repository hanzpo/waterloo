import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { ec5Frame, ec5Levels, ec5Doors } from "./ec5-frame.ts";
import { ec5Walls } from "./ec5-floor.ts";
import { ec5Paving } from "./ec5-approaches.ts";
import { ec5Court } from "./ec5-court.ts";
import { offices } from "./ec5-plan.ts";
import { roomPlates } from "./room-plates.ts";
import { outlets } from "./directory.ts";
import { textures } from "./build.ts";

const { point } = ec5Frame;
const [main] = ec5Levels;
const half = Math.PI / 2;

function projector(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = "#142437";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "bold " + h * 0.084 + "px Arial";
  g.fillText("UNIVERSITY OF", w * 0.5, h * 0.367);
  g.font = "bold " + h * 0.16 + "px Arial";
  g.fillText("WATERLOO", w * 0.5, h * 0.506);
  ["#ffed85", "#ffda41", "#ffcb05", "#edab00"].forEach((c, i) => {
    g.fillStyle = c;
    g.fillRect(w * (0.248 + i * 0.126), h * 0.639, w * 0.127, h * 0.039);
  });
}

// The curved counter is in 1023. Orders are collected on the 1024 side.
function coffeeBar(b: Build) {
  const [tim] = outlets.EC5;
  const [x, z] = point(36.025, 33.554);
  b.actions.push({
    building: "EC5",
    store: tim,
    name: "Order at " + tim.name,
    x,
    y: main,
    z,
    face: Math.PI,
  });
  b.panel(
    x + 1.287,
    main + 2.681,
    z + 0.904,
    3.992,
    0.566,
    Math.PI,
    (g, w, h) => {
      g.fillStyle = "#bd1725";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#fff9e9";
      g.font = "italic bold " + h * 0.91 + "px Georgia";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("Tim Hortons", w * 0.5, h * 0.529, w * 0.888);
    },
    768,
  );
  // Hang the second sign above the pickup side of the counter.
  const side = x - 2.11;
  b.box(side, main + 2.311, z + 3.227, 0.08, 0.377, 2.461, 0x91192a);
  for (const dz of [2.366, 4.105])
    b.box(side, main + 2.856, z + dz, 0.033, 0.752, 0.035, 0x908b83);
  b.sign(
    side - 0.054,
    main + 2.311,
    z + 3.227,
    2.432,
    0.363,
    -half,
    "Tim Hortons",
    "#bd1725",
  );
  tim.menu.forEach(({ title, cost }, i) => {
    b.panel(
      x - 0.363 + i * 0.986,
      main + 2.105,
      z + 3.496,
      0.864,
      0.605,
      Math.PI,
      (g, w, h) => {
        g.fillStyle = "#fff1d9";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#991d2d";
        g.fillRect(0, 0, w, h * 0.286);
        g.fillStyle = "#fff8e9";
        g.font = "bold " + h * 0.146 + "px Arial";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(
          ["COFFEE", "ICED", "DONUTS", "BITES"][i],
          w * 0.5,
          h * 0.151,
        );
        g.fillStyle = "#48362e";
        g.font = "bold " + h * 0.173 + "px Arial";
        g.fillText(title, w * 0.5, h * 0.52, w * 0.906);
        g.font = "bold " + h * 0.197 + "px Arial";
        g.fillText("$" + cost.toFixed(2), w * 0.5, h * 0.763);
      },
      192,
    );
  });
}

export function eastCampusFive(b: Build, data: Campus) {
  ec5Walls(b.walls);
  ec5Paving(b, textures);
  ec5Court(b, data);
  const plates = [
    ...ec5Doors.filter((d) => d.room),
    ...offices.map(([room, u, v, y, angle]) => {
      const [x, z] = point(u, v);
      // Mount the prep room number below the café menu.
      const plateHeight = room === "1022" ? 1.663 : 2.568;
      return { room, x, z, y, angle, plateHeight };
    }),
  ];
  roomPlates(b, 471, 11.03, -327, plates);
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
    b.sign(x, y, z, w, h, a, text);
  };
  sign(6.893, 32.712, main + 2.396, 3.016, 0.39, -half, "ENTERPRISE  THEATRE");
  sign(
    17.621,
    37.546,
    main + 2.411,
    3.293,
    0.302,
    0,
    "←  Theatre     |     Tim Hortons  →",
  );
  sign(5.858, 28.331, main + 2.813, 2.714, 0.298, 0, "WATERLOO   STUDIO");
  sign(
    26.789,
    39.999,
    main + 2.729,
    3.217,
    0.255,
    0,
    "Training rooms   1026 · 1027   →",
  );
  for (const { x, z, y, angle, width, internal } of ec5Doors) {
    if (internal || width < 2) continue;
    b.sign(
      x + 0.11 * Math.sin(angle),
      y + 2.876,
      z + 0.11 * Math.cos(angle),
      1.958,
      0.282,
      angle,
      "EAST CAMPUS 5",
    );
  }
  sign(
    21.513,
    30.087,
    ec5Levels[1] + 2.968,
    2.91,
    0.229,
    0,
    "SEMINAR ROOM   2301",
  );
  sign(
    24.296,
    30.062,
    ec5Levels[2] + 2.576,
    3.314,
    0.318,
    0,
    "MULTIPURPOSE   3167",
  );
  coffeeBar(b);
  const [x, z] = point(22.519, 32.027);
  b.panel(x, 4.816, z, 6.208, 3.193, -half, projector, 768);
}
