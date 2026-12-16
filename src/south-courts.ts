import type { Build } from "./build.ts";
import type { ringPaving } from "./ring-paving.ts";
import { textures as t } from "./build.ts";
import { planWalls } from "./plan-walk.ts";
import { layers } from "./south-courts-walls.ts";

// Each court is laid out in metres parallel to the common long wing.
// The low brick entries and the courtyard returns have different setbacks.
const c = Math.cos(0.20965);
const s = Math.sin(0.20965);
export const waterloo = (u: number, v: number): [number, number] => [
  613 + c * u + s * v,
  429 - s * u + c * v,
];
export const woolwich = (u: number, v: number): [number, number] => [
  738 + c * u + s * v,
  413 - s * u + c * v,
];

export function southCourts(b: Build, p: ReturnType<typeof ringPaving>) {
  planWalls(b.walls, layers);
  const walk = (
    frame: (u: any, v: any) => [number, number],
    points: number[][],
    width: number,
    y: number,
  ) =>
    p.stripe(
      points.map(([u, v]) => frame(u, v)),
      width,
      t.path,
      y,
    );
  // Both south pavilions open onto paved bays beside the parking courts.
  // The diagonal links meet inside the courts, away from the stair returns.
  // prettier-ignore
  {
    walk(waterloo, [[-22.191,-41.457],[-22.191,-42.498],[-16.282,-42.379]],2.64,.052);
    walk(waterloo, [[-27.826,-40.736],[-30.14,-39.82],[-33.44,-35.91],[-35.531,-33.662]],2.36,.039);
    walk(waterloo, [[-33.434,-12.255],[-29.64,-12.26]],1.638,.035);
    walk(waterloo, [[-35.637,11.498],[-35.644,13.938],[-37.314,16.063]],1.967,.042);
    walk(waterloo, [[24.139,42.74],[33,42.74],[39.58,41.18]],2.88,.052);
    walk(waterloo, [[40.2,-16.2],[17.83,-16.2],[6,-16.66],[-6.24,-22.2],[-7.1,-28.61]],2.22,.041);
    walk(waterloo, [[15.82,-31.91],[15.82,-16.17]],2.23,.032);
    walk(waterloo, [[6,-16.7],[3.75,-7.15],[3.48,8.47],[3.81,15.83],[-6.09,22.15],[-14.3,27.71],[-14.42,34.22]],2.39,.051);
    walk(waterloo, [[3.81,15.83],[12,23.68],[18.54,23.68]],2.31,.038);
    walk(woolwich, [[48.21,-21.724],[51.317,-21.724],[55.1,-23.14]],2.79,.052);
    walk(woolwich, [[-28.45,33.38],[-39.56,33.38],[-39.56,16.38]],2.42,.052);
    walk(woolwich, [[-39.56,33.38],[-55.81,32.71]],2.5,.042);
    walk(woolwich, [[-39.56,33.38],[-41.74,32.956],[-41.74,24.27]],1.663,.048);
    walk(woolwich, [[-20.91,-36.31],[-20.71,-15.4],[-18.63,-7.56],[-13.1,.67],[-4.7,3.71],[6.2,4.41],[13.98,3.32],[19.12,-1.91],[26.76,-12.48],[26.76,-16.64]],2.51,.041);
    walk(woolwich, [[-13.1,.67],[-20.41,6.13],[-26.18,10.02],[-28.47,10.02]],2.24,.031);
    walk(woolwich, [[13.98,3.32],[23.09,10.83],[33.81,12.84]],2.34,.031);
  }
}
