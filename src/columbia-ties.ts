// Common cross-sections at the south end of the Columbia survey.
// The narrow sections are dropped crossings, cycle buffers and gutters.
import type { Edge } from "./types.ts";
import { lesterNorth as columbiaEnd } from "./lester-grade.ts";
export { columbiaEnd };
export const columbiaNorth = -648;
export const albertEast = 1140;
export const albertSouth = -251.67;
// prettier-ignore
export const phillipTie = [
  [425,0],[524.5,4.08],[548,3.76],[565,3.93],[574.25,3.92],
  [578.3958333333334,4.57],[582.5416666666666,4.26],[584.3,3.94],[585.1,3.91],
  [586.6875,3.76],[587.9,3.76],[589.46,3.81],[591.34693,3.83],[594.5,3.81],
  [597.44693,3.77],[598,3.76],[599,3.915],[602.44693,4.04],[604.54693,4.12],[607.44693,4.13],
];
// The north end of the Phillip profile had dropped to height zero beside
// the last live lane. Carry the measured crest into the EC1 approach.
export function joinPhillip({ z, points }: { z?: number; points?: Edge }) {
  if (z === columbiaEnd) {
    const i = points!.findIndex(([x]: any) => x === phillipTie[0][0]);
    points!.splice(i, phillipTie.length, ...(phillipTie as any));
  }
  if (z === -365) {
    for (const point of points!) {
      const x = (point! as any)[0];
      if (x < 500 || x > 589.46) continue;
      (point! as any)[1] =
        x < 530 ? 3.98 : x < 575 ? 3.66 : x < 584 ? 4.38 : 4.02;
    }
  }
  return { z, points };
}
