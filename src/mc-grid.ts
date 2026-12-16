// The third floor and the upper teaching floors are drawn with the Rock
// Garden on the right. Register 3084B against the stair at (35.71,-75.28).
import { axes } from "./plan.ts";
export const mcGrid = axes(60.38, -101.58, -Math.PI / 2);
export const third = 6.34;
export const mcRoom = (u: number, v: number, angle = 0) =>
  axes(...mcGrid.point(u, v), mcGrid.angle + angle);
export const fourth = 10.16;
export const fifth = 13.98;
export const sixth = 17.8;

export type Landing = Omit<
  (typeof westLandings)[number],
  "hinge" | "single"
> & {
  hinge?: number;
  single?: boolean;
  classroom?: string;
};

// Each landing has a different jamb. The uppermost level closes the
// outgoing flight with a low parapet.
export const westLandings = [
  { name: "4101", y: fourth, x: 37.498, width: 1.96, clear: 1.857 },
  {
    name: "5801",
    y: fifth,
    x: 37.131,
    width: 1.012,
    clear: 0.921,
    hinge: -1,
    single: true,
  },
  { name: "6801", y: sixth, x: 36.776, width: 1.96, clear: 1.857 },
].map((d) => ({
  ...d,
  building: "MC",
  internal: true,
  z: -80.318,
  angle: Math.PI,
  swing: -1,
  storey: d.name[0],
}));
