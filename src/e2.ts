import type { Build } from "./build.ts";
import { e2Doors, e2Walls } from "./e2-floor.ts";
import { offices } from "./e2-plan.ts";
import { roomPlates } from "./room-plates.ts";
import { repeatPanel } from "./repeat-panel.ts";

export function engineeringTwo(b: Build) {
  e2Walls(b.walls);
  civilDisplays(b);
  const staticPlates = offices.map(([room, x, z, y, angle]) => ({
    room,
    x,
    y,
    z,
    angle,
  }));
  const plaques = [...e2Doors.filter((d) => d.room), ...staticPlates];
  roomPlates(
    b,
    258,
    2,
    145,
    plaques.filter((d) => d.z < 156 && d.z > 131),
  );
  roomPlates(
    b,
    266,
    2,
    189,
    plaques.filter((d) => d.z >= 156),
  );
  roomPlates(
    b,
    281,
    1,
    111,
    plaques.filter((d) => d.z <= 131),
  );

  for (const [x, a] of [
    [260.842, -Math.PI / 2],
    [268.113, Math.PI / 2],
  ]) {
    b.panel(
      x,
      1.069,
      164.261,
      2.554,
      0.362,
      a,
      (g, w, h) => {
        g.fillStyle = "#cacac0";
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#282825";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = "bold " + h * 0.57 + "px Arial";
        g.fillText("ENGINEERING   2", w * 0.5, h * 0.527, w * 0.904);
      },
      512,
    );
  }
  b.sign(292.202, 1.059, 129.712, 2.19, 0.295, 0, "1792   •   WEEF LAB");
  b.sign(314.019, 1.059, 129.712, 2.19, 0.295, 0, "1792   •   WEEF LAB");
  b.sign(
    203.414,
    1.064,
    149.144,
    1.98,
    0.287,
    Math.PI,
    "↓    RCH    /    COUTTS",
  );
  b.sign(
    199.109,
    8.528,
    145.156,
    1.986,
    0.255,
    Math.PI / 2,
    "PHYSICS     •     3",
  );
  b.sign(260.998, 3.887, 92.538, 2.097, 0.279, 0, "ENGINEERING    3");
}

function civilDisplays(b: Build) {
  const screens = [[263.313, 0.259, 184.948, Math.PI, 1.968, 1.196]];
  for (const z of [169.62, 175.432, 181.244]) {
    screens.push(
      [266.582, 0.555, z, -Math.PI / 2, 1.616, 0.919],
      [260.059, 0.555, z, Math.PI / 2, 1.616, 0.919],
    );
  }
  repeatPanel(
    b,
    screens,
    (g: CanvasRenderingContext2D, w: number, h: number) => {
      g.fillStyle = "#bcd4f7";
      g.fillRect(0, 0, w, h);
      g.scale(w / 512, h / 304);
      g.fillStyle = "#5c2c88";
      g.fillRect(0, 0, 512, 19);
      g.fillStyle = "#321552";
      g.fillRect(0, 283, 512, 21);
      g.fillStyle = "#22324f";
      g.font = "bold 15px Arial";
      g.fillText("CIVIL AND ENVIRONMENTAL ENGINEERING", 21, 51);
      g.fillText("E2 1717", 425, 51);
      g.font = "bold 22px Arial";
      g.fillText("Structures", 21, 93);
      g.font = "14px Arial";
      g.fillText("Deflection under load", 21, 114);
      g.fillStyle = "#dde8f7";
      g.fillRect(21, 128, 326, 133);
      g.fillRect(361, 73, 131, 188);
      g.lineWidth = 1;
      g.strokeStyle = "#b7c6dc";
      g.fillStyle = "#b7c6dc";
      for (let x = 29; x < 345; x += 11) g.fillRect(x, 136, 1, 115);
      for (let z = 137; z < 253; z += 11) {
        g.beginPath();
        g.moveTo(27, z);
        g.lineTo(340, z);
        g.stroke();
      }
      g.strokeStyle = "#43526c";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(37, 207);
      g.lineTo(331, 207);
      g.stroke();
      for (let i = 0; i < 7; i++) {
        const x = 37 + i * 42;
        g.beginPath();
        g.moveTo(x, 207);
        g.lineTo(x + 21, 167);
        g.lineTo(x + 42, 207);
        if (i < 6) {
          g.moveTo(x + 21, 167);
          g.lineTo(x + 63, 167);
        }
        g.stroke();
      }
      g.strokeStyle = "#995967";
      g.beginPath();
      g.moveTo(37, 207);
      g.quadraticCurveTo(184, 243, 331, 207);
      g.stroke();
      g.fillStyle = "#536484";
      g.font = "bold 13px Arial";
      g.fillText("Displacement", 373, 94);
      for (let i = 0; i < 9; i++)
        g.fillRect(
          376,
          109 + i * 15,
          88 * Math.sin(((i + 1) * Math.PI) / 10),
          9,
        );
    },
  );
}
