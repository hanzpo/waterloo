import rows from "./street-signs.json" with { type: "json" };

// Written by scripts/street-signs.ts from the finished scene: the two feet
// of each sign, the box around it and the way its plate faces.
export interface StreetSign {
  id: string;
  x: number;
  z: number;
  u: number;
  v: number;
  box: number[];
  facing: number;
}

export const signMendTime = 600;
export const streetSigns = rows.map(
  ([x, z, u, v, x0, y0, z0, x1, y1, z1, facing]): StreetSign => ({
    id: Math.round(x * 10) + "_" + Math.round(z * 10),
    x,
    z,
    u,
    v,
    box: [x0, y0, z0, x1, y1, z1],
    facing,
  }),
);
export const signById = new Map(streetSigns.map((s) => [s.id, s]));
