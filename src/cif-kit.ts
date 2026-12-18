// CIF shares equipment with the PAC training room. Positions are
// relative to the campus axes and the blue rubber floor at 4.80 m.
export const cifCardio: {
    part: string;
    u: number;
    v: number;
    angle: number;
    width: number;
    depth: number;
    y: number;
  }[] = [],
  cifStrength: {
    part: string;
    u: number;
    v: number;
    angle: number;
    width: number;
    depth: number;
    y: number;
  }[] = [];
const east = Math.PI / 2,
  west = -east;
const floor = 4.807;
for (const [part, u, start, n, spacing, width, depth] of [
  ["Treadmill", -39.32, -591.52, 7, 1.257, 0.867, 2.12],
  ["Elliptical", -42.99, -591.44, 6, 1.203, 0.661, 1.99],
  ["AirBike", -46.731, -591.698, 6, 1.143, 0.684, 1.339],
  ["RowErg", -50.427, -591.527, 5, 1.177, 0.585, 2.402],
] satisfies [string, number, number, number, number, number, number][]) {
  for (let i = 0; i < n; i++)
    cifCardio.push({
      part,
      u,
      v: start + i * spacing,
      angle: west,
      width,
      depth,
      y: floor,
    });
}
function weight(
  part: string,
  u: number,
  v: number,
  angle: number,
  width: number,
  depth: number,
  y = floor,
) {
  cifStrength.push({ part, u, v, angle, width, depth, y });
}
for (let i = 0; i < 5; i++) {
  const v = -580.492 + i * 3.425;
  weight("WarriorRack", -39.551, v, west, 2.39, 2.868);
  weight(
    i % 2 ? "WarriorLoaded" : "WarriorBar",
    -39.035,
    v,
    west,
    0,
    0,
    floor + 1.385,
  );
  if (i % 2 === 0) weight("FlatBench", -39.416, v, west, 0, 0, floor + 0.076);
}
for (let i = 0; i < 6; i++) {
  const v = -580.032 + i * 2.791;
  weight(
    i % 2 ? "DumbbellsLight" : "DumbbellsHeavy",
    -55.797,
    v,
    east,
    2.423,
    0.737,
  );
  weight(
    i % 2 ? "InclineBench" : "FlatBench",
    -53.326,
    v,
    east + ((i % 3) - 1) * 0.114,
    0.57,
    1.437,
  );
}
for (const v of [-579.847, -576.556, -573.238, -569.851, -566.524]) {
  weight("ChestPress", -49.877, v, west, 1.271, 1.018);
  weight("LegExtension", -44.666, v, east, 1.271, 1.018);
}
