import type { Build } from "./build.ts";
import {
  couttsWalls,
  couttsDoors,
  centre,
  couttsPoint,
} from "./coutts-floor.ts";
import { roomPlates } from "./room-plates.ts";

export function coutts(b: Build) {
  couttsWalls(b.walls);
  roomPlates(
    b,
    centre[0],
    -1.27,
    centre[1],
    couttsDoors.filter((d) => d.room),
  );
  for (const s of [-1, 1]) {
    const angle = s < 0 ? Math.PI : 0;
    const [x, z] = couttsPoint(-3.63, 21.575 * s);
    b.panel(x, 4.319, z, 2.095, 0.728, angle, (g, W, H) => {
      g.fillStyle = "#223035";
      g.textAlign = "center";
      for (const [name, size, h] of [
        ["R C H", 0.127, 0.244],
        ["J.R. COUTTS", 0.165, 0.465],
        ["ENGINEERING LECTURE HALL", 0.144, 0.688],
      ] satisfies [string, number, number][]) {
        g.font = "600 " + size * H + "px Arial";
        g.fillText(name, W * 0.5, H * h, W * 0.94);
      }
    });
    b.panel(
      x - 2.153 * s,
      3.053,
      z + 0.175 * s,
      0.524,
      1.278,
      angle,
      (g, W, H) => {
        g.fillStyle = "#1a1a1a";
        g.fillRect(0, 0, W, H);
        g.fillStyle = "#ffcd00";
        g.fillRect(0, 0, W, 0.099 * H);
        g.textAlign = "center";
        g.font = "bold " + 0.352 * W + "px Arial";
        g.fillText("RCH", W / 2, 0.346 * H, W * 0.93);
        g.fillStyle = "#faf6ec";
        g.font = "bold " + 0.108 * W + "px Arial";
        ["J.R. Coutts", "Engineering", "Lecture Hall"].forEach((line, j) =>
          g.fillText(line, W / 2, (0.498 + 0.058 * j) * H, W * 0.954),
        );
      },
      224,
    );
    const [cx, cz] = couttsPoint(-3.63, s * 8.614);
    b.sign(
      cx,
      4.454,
      cz,
      2.656,
      0.329,
      angle,
      s > 0
        ? "306  ·  307  ·  308   ←     |     →   301  ·  302"
        : "301  ·  302   ←     |     →   308  ·  307  ·  306",
    );
    b.box(cx, 4.454, cz - s * 0.05, 2.702, 0.369, 0.081, 0x272729);
    for (const side of [-1, 1])
      b.pole(cx + side * 1.041, 4.948, cz - s * 0.05, 0.027, 0.718, 0x464042);
  }
}
