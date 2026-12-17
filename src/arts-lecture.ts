import type { Build } from "./build.ts";
import { outlets } from "./directory.ts";
import { lectureDoors, lectureLevels, lectureWalls } from "./lecture-floor.ts";
import { offices } from "./lecture-plan.ts";
import { roomPlates } from "./room-plates.ts";

export function artsLecture(b: Build) {
  lectureWalls(b.walls);
  const [store] = outlets.AL;
  b.actions.push({
    building: "AL",
    store,
    name: "Order at " + store.name,
    x: 54.48,
    y: 1.675,
    z: 292.47,
    face: Math.PI,
  });
  const plates = [
    ...lectureDoors.filter((d) => d.room),
    ...offices.map(([room, x, z, y, angle]) => ({ room, x, z, y, angle })),
  ];
  for (const y of [...lectureLevels, 0.801]) {
    const doors = plates.filter((d) => d.y === y);
    roomPlates(b, 51, y, 290, doors);
  }
  b.panel(
    31.574,
    2.809,
    282.836,
    0.824,
    1.619,
    -Math.PI / 2,
    (g, w, h) => {
      g.fillStyle = "#302e2a";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#ffc527";
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(w, 0);
      g.lineTo(w, h * 0.11);
      g.lineTo(0, h * 0.319);
      g.fill();
      g.fillStyle = "#fff";
      g.font = "bold " + h * 0.21 + "px Arial";
      g.fillText("AL", w * 0.121, h * 0.553);
      g.font = "bold " + h * 0.059 + "px Arial";
      ["ARTS", "LECTURE", "HALL"].forEach((s, i) =>
        g.fillText(s, w * 0.121, h * (0.713 + i * 0.077)),
      );
    },
    192,
  );
  b.panel(
    52.828,
    4.599,
    290.576,
    2.622,
    0.431,
    -Math.PI / 2,
    (g, w, h) => {
      g.fillStyle = "#202b33";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#efaa51";
      g.fillRect(0, h * 0.901, w, h * 0.099);
      g.fillStyle = "#f4f2e8";
      g.font = "bold " + h * 0.556 + "px Arial";
      g.textAlign = "center";
      g.fillText("ASU TUCK SHOP", w * 0.5, h * 0.657, w * 0.951);
    },
    384,
  );
}
