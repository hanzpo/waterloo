import type { Build } from "./build.ts";
import { textures as t } from "./build.ts";
import { biologyFloors } from "./science-levels.ts";
import { biologyWells } from "./biology-two-floor.ts";

export function biologySigns(b: Build) {
  const [g, m, h] = biologyFloors;
  const pi = Math.PI;
  function plaque(
    x: number,
    y: number,
    z: number,
    w: number,
    a: number,
    label: string,
  ) {
    const at = (d: number): [number, number, number] => [
      x + d * Math.sin(a),
      y,
      z + d * Math.cos(a),
    ];
    b.box(...at(0.029), w, 0.303, 0.053, 0x2c353e, a);
    b.sign(...at(0.058), w - 0.024, 0.274, a, label);
  }
  // A flush strip of concrete under the canopy joins the herringbone walk.
  b.floor(
    [
      [-28.553, 25.635],
      [-26.121, 25.635],
      [-26.121, 26.349],
      [-25.898, 26.349],
      [-25.898, 28.394],
      [-26.121, 28.394],
      [-26.121, 40.034],
      [-28.511, 40.034],
    ],
    g - 0.016,
    t.path,
  );
  b.floor(
    [
      [36.482, 13.681],
      [39.125, 12.803],
      [42.784, 14.296],
      [43.524, 17.551],
      [36.474, 17.551],
    ],
    g - 0.017,
    t.path,
  );
  for (const x of [-23.511, -16.899])
    plaque(x, h + 2.684, 26.156, 1.127, 0, "B2   350");
  b.actions.push({
    building: "B2",
    x: -22.169,
    y: h,
    z: 22.951,
    name: "Study in B2 350",
  });
  plaque(-26.233, g + 2.906, 27.374, 2.343, -pi / 2, "BIOLOGY 2");
  plaque(41.657, g + 2.787, 17.379, 1.887, pi, "BIOLOGY 2");
  plaque(37.871, m + 2.752, 17.723, 2.29, 0, "QUANTUM NANO CENTRE");
  for (const [i, y] of biologyFloors.entries()) {
    plaque(38.082, y + 2.784, 40.168, 2.06, 0, "BIOLOGY 2   ↑");
    plaque(38.082, y + 2.784, 39.829, 1.978, pi, "STC   ↑");
    plaque(
      -23.551,
      y + 2.704,
      28.535,
      1.042,
      pi,
      "STAIR   " + biologyWells[0].names[i],
    );
    plaque(
      36.314,
      y + 2.688,
      i === 0 ? 38.173 : 36.286,
      1.1,
      pi / 2,
      "STAIR   " + biologyWells[1].names[i],
    );
    plaque(
      39.668,
      y + 2.463,
      27.352,
      2.378,
      -pi / 2,
      "B1     ↑   |   STC    →",
    );
  }
}
