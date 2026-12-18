import type { Build } from "./build.ts";
import { biologyFloors } from "./science-levels.ts";
import { biologyOneWells } from "./biology-one-floor.ts";
import { outlets } from "./directory.ts";

export function biologyOneSigns(b: Build) {
  const [g, m, h] = biologyFloors;
  const { PI } = Math;
  function fascia(
    x: number,
    y: number,
    z: number,
    a: number,
    w: number,
    label: string,
    c = 0x2c353e,
  ) {
    const p = (d: number): [number, number, number] => [
      x + Math.sin(a) * d,
      y,
      z + Math.cos(a) * d,
    ];
    b.box(...p(0.017), w, 0.281, 0.037, c, a);
    b.sign(...p(0.039), w - 0.019, 0.251, a, label);
  }
  // Close all three storeys until the matching ESC walkways open.
  b.box(72.641, g + 5.837, 38.462, 0.135, 11.759, 3.179, 0xc0bbb0);
  b.walls.between(g - 0.5, h + 2.61).add([72.641, 36.876], [72.641, 40.05]);
  for (const y of [g, m, h])
    fascia(72.564, y + 1.584, 38.423, -PI / 2, 1.169, "ESC   CLOSED");
  fascia(72.713, g + 2.419, 38.406, PI / 2, 1.199, "CLOSED");
  fascia(71.412, g + 2.688, 38.405, PI / 2, 2.37, "BIOLOGY 1");
  fascia(
    64.063,
    g + 2.596,
    35.082,
    -PI / 2,
    2.874,
    "Science Coffee & Donut Shop",
    0x244a99,
  );
  fascia(67.293, g + 1.994, 33.267, 0, 1.272, "SCIENCE C&D", 0x284e9a);
  fascia(64.887, g + 2.646, 36.96, 0, 1.297, "C&D    →", 0x284e9a);
  for (const [i, y] of biologyFloors.entries()) {
    fascia(
      58.355,
      y + 2.68,
      38.404,
      -PI / 2,
      2.637,
      i ? "ESC    ↑     |    B1    →" : "B1   ↑    |    EXIT    ↑",
    );
    fascia(58.407, y + 2.69, 38.404, PI / 2, 2.357, "STC    |    B2     ↑");
    b.box(58.387, y + 2.947, 38.404, 0.042, 0.528, 0.041, 0xadaca5);
    fascia(
      65.031,
      y + 2.658,
      19.093,
      -PI / 2,
      1.369,
      "STAIR   " + biologyOneWells[0].names[i],
    );
    fascia(
      58.616,
      y + 2.663,
      82.156,
      PI / 2,
      1.411,
      "STAIR   " + biologyOneWells[1].names[i],
    );
    fascia(59.879, y + 2.611, 39.964, PI, 1.6, ["190", "299", "385"][i]);
    fascia(63.304, y + 2.53, 31.611, -PI / 2, 1.188, "ELEVATOR");
  }
  for (const z of [22.005, 35.483])
    fascia(51.558, g + 2.662, z, PI / 2, 1.572, "B1  271");
  fascia(56.761, m + 2.674, 20.51, PI, 1.782, "B1  271");
  fascia(56.761, m + 2.674, 36.973, 0, 1.782, "B1  271");
  fascia(55.123, h + 2.461, 19.174, PI / 2, 0.934, "368");
  b.actions.push({
    building: "B1",
    store: outlets.B1[0],
    name: "Order at Science C&D",
    x: 67.813,
    y: g,
    z: 35.083,
    face: PI,
  });
}
