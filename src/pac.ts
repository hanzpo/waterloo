import type { Walls } from "./motion.ts";
import { axes } from "./plan.ts";

// The wings follow the original court grid. PAC 1 extends under the
// arrival path and the cardio deck steps back from the weight room.
export const pacFrame = axes(-97, -206, -0.754);
export const courtPoint = pacFrame.point;
export function pacWalls(walls: Walls) {
  const boundary = (layer: Walls, ...points: number[][]) =>
    layer.poly(points.map(([u, v]) => courtPoint(u, v)));
  const lower = walls.between(-4.16, -0.671);
  const high = walls.between(-0.671, 5.11);
  // Pool and emergency stair 2834, open between the two interior jambs.
  boundary(
    walls.below(13.99),
    [-13.62, -38.604],
    [-13.62, -75.18],
    [17.98, -75.18],
    [17.98, -49.014],
    [20.624, -49.014],
    [20.624, -38.636],
  );
  boundary(
    high,
    [20.624, -38.636],
    [23.682, -38.636],
    [23.682, -35.51],
    [29.025, -35.51],
    [29.025, -33.416],
    [37.86, -33.416],
  );
  boundary(
    lower,
    [20.624, -38.579],
    [37.86, -38.579],
    [37.86, -34.014],
    [51.075, -34.014],
    [51.075, -28.429],
  );
  // Level two is open to SLC between the lobby and the stair block.
  boundary(
    high,
    [37.86, -20.39],
    [37.86, -19.95],
    [48.65, -19.95],
    [48.65, 21.21],
    [38.222, 21.21],
    [38.222, 21.629],
  );
  boundary(
    walls.between(-4.16, 0.646),
    [48.65, -19.95],
    [49.148, -19.95],
    [49.148, -9.024],
    [50.485, -9.024],
    [50.485, -17.369],
    [52.758, -17.369],
    [52.758, -9.024],
    [53.469, -9.024],
    [53.469, 9.864],
    [49.148, 9.864],
    [49.148, 20.937],
    [48.65, 20.937],
    [48.65, 21.21],
    [38.222, 21.21],
    [38.222, 23.766],
  );
  boundary(lower, [50.485, -9.024], [52.758, -9.024]);
  // A ramp from the SLC bridge enters 2821 beside the east exit.
  boundary(
    walls.below(14.38),
    [38.222, 23.766],
    [38.222, 36.51],
    [21, 36.51],
    [21, 39.811],
    [-16, 39.811],
    [-16, 36.51],
    [-34.06, 36.51],
    [-34.06, 19.04],
    [-32.2, 19.04],
    [-32.2, 8.633],
    [-35.405, 8.633],
    [-35.405, -7.524],
    [-32.2, -7.524],
    [-32.2, -18.03],
    [-34.06, -18.03],
    [-34.06, -35.51],
  );
  boundary(
    high,
    [-34.06, -35.51],
    [-25.505, -35.51],
    [-25.505, -34.51],
    [-19.694, -34.51],
    [-19.694, -35.51],
    [-18.743, -35.51],
    [-18.743, -38.636],
    [-13.62, -38.636],
  );
  boundary(
    lower,
    [-34.06, -35.51],
    [-33.498, -35.51],
    [-33.498, -38.573],
    [-19.616, -38.573],
    [-19.616, -39.153],
    [-13.62, -39.153],
  );
}
