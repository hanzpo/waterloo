// 037DC floor 01. Two separate short passages flank washrooms 1569 and
// 1570. The pair by the stair opens into a shallow recess, 1568D.
export const meetingDoors = [
  {
    x: 194.079,
    z: -47.183,
    width: 1.017,
    clear: 0.915,
    single: true,
    hinge: 1,
  },
  {
    x: 194.079,
    z: -39.645,
    width: 1.017,
    clear: 0.915,
    single: true,
    hinge: -1,
  },
  {
    x: 189.426,
    z: -37.473,
    width: 1.889,
    clear: 1.797,
    single: false,
    name: "DC 1568D",
  },
].map((d) => ({
  name: "DC 1568",
  angle: Math.PI / 2,
  swing: -1,
  internal: true,
  kind: "study",
  ...d,
}));

export const sideTables = [-44.517, -41.494, -38.313];
export const spineTables = [-44.949, -43.422, -41.895, -40.368];
export const meetingSeats: {
  id: string;
  x: number;
  z: number;
  angle: number;
  y: number;
  approach: number[] | undefined;
}[] = [];
function taskChair(x: number, z: number, angle: number, approach?: number[]) {
  meetingSeats.push({
    id: "DC/1568/" + meetingSeats.length,
    x,
    z,
    angle,
    y: 0.502,
    approach: approach ? [...approach, 0.046] : undefined,
  });
}
for (const [i, z] of sideTables.entries()) {
  for (const side of [-1, 1]) {
    const v = z + 0.946 * side;
    taskChair(184.293, v, side === 1 ? Math.PI + 0.033 : -0.061);
    taskChair(184.939, v - 0.047 * side, side === 1 ? Math.PI - 0.068 : 0.05);
    taskChair(185.566, v, side === 1 ? Math.PI + 0.074 : -0.073, [186.504, v]);
  }
  if (i !== 1) taskChair(183.797, z, Math.PI / 2 + (i === 2 ? 0.066 : -0.031));
}
for (const [i, z] of spineTables.entries()) {
  taskChair(188.534, z - 0.364, -Math.PI / 2 + 0.034, [189.539, z - 0.364]);
  taskChair(188.559, z + 0.373, -Math.PI / 2 + (i === 3 ? 0.079 : -0.058), [
    189.539,
    z + 0.373,
  ]);
}
taskChair(187.903, -39.197, Math.PI + 0.051);
taskChair(185.671, -46.561, 0.4);

export function meetingLabel(x: number, z: number) {
  if (z < -47.81 || z > -35.838 || x < 183.15 || x > 194.09) return;
  if (x >= 189.426 && x < 190.374 && z > -38.845)
    return "Davis Centre Library · 1568D";
  if (
    z < -46.54 ||
    (x < 190.377 && z <= -38.845) ||
    (x < 189.426 && z > -38.845)
  )
    return "Davis Centre Library · DC 1568";
  if (z > -40.326 && z < -38.845) return "Davis Centre Library · 1826C";
}

export function meetingSeatNear(x: number, z: number, y: number) {
  if (
    x < 184.5 ||
    x > 190.264 ||
    z < -46.14 ||
    z > -36.693 ||
    Math.abs(y - 0.046) > 0.19
  )
    return;
  let seat!: {
      id: string;
      x: number;
      z: number;
      angle: number;
      y: number;
      approach: number[] | undefined;
    },
    nearest = 0.447 ** 2;
  for (const chair of meetingSeats) {
    if (!chair.approach) continue;
    const [px, pz] = chair.approach,
      d = (x - px) ** 2 + (z - pz) ** 2;
    if (d < nearest) {
      nearest = d;
      seat = chair;
    }
  }
  return seat;
}
