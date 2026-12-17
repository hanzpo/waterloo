// The short south-west path from the ION terminal and the diagonal
// path from EC1 both reach an entrance on the same level.
import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import { textures as t } from "./build.ts";
import { ringPaving, interpolate, offsetLine } from "./ring-paving.ts";
import { eastGrade } from "./east-grade.ts";
import { axes } from "./plan.ts";

function terminalSign(b: Build) {
  const x = 446.588,
    z = -311.541,
    a = -0.8422;
  const y = eastGrade(x, z);
  const { point } = axes(x, z, a);
  b.box(x, y! + 1.218, z, 1.089, 2.564, 0.136, 0x29282a, a);
  b.box(x, y! + 0.144, z, 1.196, 0.34, 0.283, 0x87817c, a);
  b.walls
    .between(y! - 0.526, y! + 2.511)
    .add(point(-0.45, 0), point(0.45, 0), 0.112);
  const [u, v] = point(0, 0.081);
  b.panel(
    u,
    y! + 1.413,
    v,
    1.054,
    2.121,
    a,
    (g, w, h) => {
      g.fillStyle = "#1b1b1e";
      g.fillRect(0, 0, w, h);
      g.fillStyle = "#f5f5ee";
      g.font = "bold " + w * 0.085 + "px Arial";
      g.fillText("UNIVERSITY OF", w * 0.056, h * 0.088);
      g.font = "bold " + w * 0.137 + "px Arial";
      g.fillText("WATERLOO", w * 0.056, h * 0.159);
      ["#ffed85", "#ffda41", "#ffcb05", "#edab00"].forEach((c, i) => {
        g.fillStyle = c;
        g.fillRect((w * i) / 4, h * 0.211, w / 4, h * 0.036);
      });
      g.fillStyle = "#ffffff";
      g.font = "bold " + w * 0.393 + "px Arial";
      g.fillText("EC5", w * 0.041, h * 0.506);
      g.font = w * 0.107 + "px Arial";
      g.fillText("East Campus 5", w * 0.056, h * 0.597);
      g.font = w * 0.073 + "px Arial";
      g.fillText("Enterprise Theatre", w * 0.056, h * 0.728, w * 0.892);
      g.fillText("Waterloo Studio", w * 0.056, h * 0.779);
      g.fillStyle = "#ffcb05";
      g.fillRect(0, h * 0.851, w, h * 0.149);
      g.fillStyle = "#1b1b1e";
      g.font = "bold " + w * 0.172 + "px Arial";
      g.fillText("→", w * 0.081, h * 0.95);
    },
    256,
  );
}

function light(b: Build, x: number, z: number) {
  const y = eastGrade(x, z);
  const c = 0x383637;
  b.pole(x, y! + 0.218, z, 0.322, 0.494, c);
  b.pole(x, y! + 2.035, z, 0.119, 3.738, c);
  b.pole(x, y! + 3.829, z, 0.397, 0.112, c);
  b.pole(x, y! + 4.004, z, 0.526, 0.286, 0xeee7d1);
  b.pole(x, y! + 4.171, z, 0.574, 0.084, c);
  b.walls.between(y! - 0.487, y! + 4.021).add([x, z], [x, z], 0.146);
}

export function ec5Court(b: Build, data: Campus) {
  const { slab, line, decal, curb, white, yellow } = ringPaving(b, eastGrade);
  const walk = (points: number[][]) => slab(points, t.path, 0.039);
  const asphalt = (points: number[][]) => slab(points, t.road, 0.017);
  // Keep the stripe ends on the court side of the curb. The four
  // accessible stalls follow the bend, with a cross-hatched aisle.
  const west = [
    [441.232, -356.638],
    [441.046, -327.616],
    [441.219, -324.495],
    [441.889, -320.992],
    [442.658, -318.369],
    [444.198, -314.734],
    [445.881, -311.82, 0.059],
  ];
  const outer = [
    [435.32, -356.792],
    [434.637, -327.672],
    [434.887, -323.282],
    [435.782, -319.265],
    [436.929, -316.026],
    [438.826, -311.488],
    [440.69, -308.654],
  ];
  asphalt([...west, ...outer.slice().reverse()]);
  curb(west, 1);
  for (let i = 0; i <= 9; i++) {
    const z = -352.692 + i * 2.77;
    line([434.97, z - 0.052], [440.683, z], 0.093, white, 0.03);
  }
  const edge = [
    [
      [435.187, -325.373],
      [440.683, -325.681],
    ],
    [
      [435.588, -322.562],
      [441.011, -323.301],
    ],
    [
      [436.287, -319.846],
      [441.657, -321.058],
    ],
    [
      [436.732, -318.041],
      [441.995, -319.736],
    ],
    [
      [437.622, -315.319],
      [442.942, -317.521],
    ],
    [
      [438.898, -312.682],
      [443.995, -315.354],
    ],
  ];
  for (const [a, c] of edge) line(a, c, 0.099, yellow, 0.03);
  for (const k of [0, 1, 3, 4]) {
    const [a, c] = edge[k],
      [d, e] = edge[k + 1];
    const [x, z] = interpolate(
      interpolate(a, d, 0.5),
      interpolate(c, e, 0.5),
      0.197,
    );
    decal(x, z, Math.atan2(x - c[0], z - c[1]), 1.58, 1.612, 2, 0.045);
  }
  for (let i = 0; i < 6; i++) {
    line(
      interpolate(...(edge[2] as [number[], number[]]), 0.014 + i * 0.151),
      interpolate(...(edge[3] as [number[], number[]]), 0.193 + i * 0.151),
      0.095,
      yellow,
      0.033,
    );
  }
  // Step-free opening opposite the door in the north parking row.
  walk([
    [441.621, -356.831],
    [470.214, -356.512],
    [470.252, -355.463],
    [441.605, -355.46],
  ]);
  for (let i = 0; i <= 5; i++)
    line(
      [443.197 + i * 2.839, -362.37],
      [443.17 + i * 2.839, -357.106],
      0.09,
      white,
      0.029,
    );
  for (let i = 0; i <= 3; i++)
    line(
      [461.811 + i * 2.748, -362.302],
      [461.782 + i * 2.748, -356.992],
      0.09,
      white,
      0.029,
    );
  const fan = [
    [445.875, -311.868],
    [447.215, -309.032],
    [449.427, -306.691],
    [451.901, -304.39],
    [455.312, -302.172],
    [458.43, -300.641],
    [461.711, -299.396],
    [465.99, -298.312],
    [470.34, -297.87],
    [495.448, -297.794],
  ];
  // At the end of the curve the sidewalk gives way to a planting bed.
  walk([
    ...offsetLine(fan.slice(0, -1), 0.109),
    [470.34, -299.512],
    [465.64, -299.993],
    [461.688, -301.054],
    [456.415, -303.664],
    [454.906, -305.645],
    [451.717, -309.133],
    [448.644, -312.667],
  ]);
  curb(fan.slice(3), 1);
  // The surveyed terminal walk stops at the far side of the service lane.
  // Continue into the flared portion of the ramp on the near side.
  walk([
    [443.706, -300.986],
    [445.255, -299.512],
    [449.193, -304.755],
    [446.821, -306.966],
  ]);
  asphalt([
    [439.867, -307.215],
    [442.078, -309.909],
    [450.365, -303.034],
    [453.581, -300.474],
    [461.711, -299.396],
    [465.99, -298.312],
    [470.34, -297.87],
    [487.388, -297.794],
    [487.386, -296.666],
    [497.297, -296.527],
    [497.471, -290.896],
    [452.415, -291.335],
    [444.748, -298.067],
  ]);
  asphalt([
    [494.161, -299.362],
    [494.174, -314.641],
    [499.743, -314.697],
    [499.743, -327.416],
    [510.671, -327.349],
    [510.639, -291.003],
    [497.472, -290.898],
    [497.297, -296.527],
    [487.386, -296.666],
    [487.388, -297.794],
  ]);
  // Three planting islands on the outside of the bend.
  for (const [x, z, rx, rz] of [
    [434.854, -305.716, 2.52, 2.382],
    [448.811, -289.882, 2.637, 2.189],
    [455.495, -290.319, 2.159, 1.856],
  ]) {
    const edge = Array.from({ length: 12 }, (_, i) => [
      x + rx * Math.cos((i * Math.PI) / 6),
      z + rz * Math.sin((i * Math.PI) / 6),
    ]);
    slab(edge, t.humus, 0.035);
    curb([...edge, edge[0]], -1);
  }
  // The north side of the entrance court has a service walk and a
  // utility pad. The planting island opposite frames the EC1 path.
  walk([
    [470.355, -351.836],
    [473.14, -351.722],
    [482.908, -360.708],
    [484.999, -358.236],
    [473.318, -347.386],
    [470.277, -347.312],
  ]);
  walk([
    [475.219, -332.362],
    [476.796, -330.784],
    [491.664, -345.982],
    [490.177, -347.441],
  ]);
  walk([
    [490.461, -327.479],
    [490.471, -329.211],
    [491.375, -332.736],
    [494.266, -332.582],
    [494.114, -327.49],
  ]);
  slab(
    [
      [485.31, -340.711],
      [492.16, -347.304],
      [494.962, -344.262],
      [498.313, -336.484],
      [498.944, -328.262],
      [494.954, -328.371],
      [492.691, -332.949],
    ],
    t.humus,
    0.029,
  );
  // Six conifers along the curved curb, smaller deciduous trees on
  // the service side. Root heights come from the displayed ground.
  for (const [x, z, kind, scale] of [
    [493.163, -345.001, 2, 0.477],
    [494.568, -342.245, 2, 0.421],
    [496.151, -339.46, 2, 0.503],
    [496.763, -336.166, 2, 0.381],
    [497.276, -333.35, 2, 0.461],
    [497.718, -330.174, 2, 0.541],
    [474.83, -352.396, 0, 0.348],
    [479.968, -353.731, 1, 0.263],
    [455.495, -290.319, 0, 0.616],
    [448.811, -289.882, 1, 0.469],
    [434.854, -305.716, 0, 0.526],
  ])
    data.trees.push([x, z, kind, scale, (x - z) % 6.28]);
  for (const p of [
    [488.316, -348.823],
    [490.442, -343.885],
    [446.045, -310.756],
    [453.626, -303.212],
  ])
    light(b, ...(p as [number, number]));
  terminalSign(b);
}

// Low planting follows the curve below the studio and office windows.
// The two gaps keep the vestibule and east service path clear.
export function ec5Planting() {
  const shrubs: (number | null)[][] = [];
  function shrub(x: number, z: number, i: number) {
    shrubs.push([
      x,
      z,
      1.827 * i,
      0.782 + 0.168 * Math.sin(i * 2.123),
      null,
      eastGrade(x, z)! - 0.039,
    ]);
  }
  for (let i = 0; i < 14; i++) {
    const a =
      ((i < 9 ? 150.77 + i * 3.01 : 104.1 + (i - 9) * 3.1) * Math.PI) / 180;
    shrub(470.14 + 27.151 * Math.cos(a), -327.27 + 27.151 * Math.sin(a), i);
  }
  for (const [x, z, u, v, n] of [
    [471.06, -298.497, 478.137, -298.513, 6],
    [480.964, -299.486, 491.427, -299.493, 8],
    [470.444, -346.492, 470.542, -338.207, 6],
    [472.033, -336.423, 474.281, -334.304, 3],
    [480.886, -327.884, 488.546, -327.887, 6],
  ])
    for (let i = 0; i < n; i++)
      shrub(...interpolate([x, z], [u, v], i / (n - 1)), i);
  return shrubs;
}
