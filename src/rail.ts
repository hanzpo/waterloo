import { eastGrade } from "./east-grade.ts";
import { fitTrack, location, boardingCentre } from "./island.ts";
import { CatmullRomCurve3, Vector3 } from "three";
import { lakeApproach, lakeRailY } from "./park-rail.ts";
import { fitParkTrack, parkLocation, parkCentre } from "./ion-park.ts";
import { ionLengths } from "./ion-model.ts";

export const halfLength = ionLengths.reduce((sum, n) => sum + n, 0) / 2;
export const campusDwell = 25,
  parkDwell = 20,
  cruise = 11.7,
  ramp = 12;

export function parkTime(line: ReturnType<typeof railLine>) {
  return (
    (campusDwell + parkDwell) / 2 + ramp + (line.park - line.station) / cruise
  );
}

// Build an arc-length table for each *running line*. The source ways have
// duplicated endpoints and wildly different vertex spacing. Interpolating
// curve parameter directly makes a short vehicle pulse at every survey point.
interface RailLine {
  sample: (d: number, out?: Vector3) => Vector3;
  park: number;
  length: number;
  station: number;
}

// A whole running line. The parts past the campus are set when it has them.
export interface TrackLine extends RailLine {
  uptown?: number | undefined;
  junction?: number | undefined;
  allen?: number | undefined;
  hospital?: number | undefined;
  turnback?: number | undefined;
  allenAt?: ((s: number) => number) | undefined;
  hospitalAt?: ((s: number) => number) | undefined;
  conestoga?: number | undefined;
  northfield?: number | undefined;
  research?: number | undefined;
  kingTurn?: number | undefined;
  northfieldTurn?: number | undefined;
  start?: number | undefined;
  king?: number | undefined;
}

export type CityLine = {
  [K in keyof TrackLine]-?: Exclude<TrackLine[K], undefined>;
};

export function railLine(ways: number[][][], offset: number): TrackLine {
  const points = ways
    .flat()
    .filter(([, z]) => z > -930 && z < 900)
    .concat(lakeApproach)
    .sort((a, b) => a[1] - b[1])
    .filter(([, z], i, a) => !i || z - a[i - 1][1] > 0.05)
    .map(([x, z]) => new Vector3(x, 0, z));
  const center = new CatmullRomCurve3(points);
  center.arcLengthDivisions = 16384;
  const n = Math.ceil(center.getLength() * 4),
    table: Vector3[] = [],
    distance: number[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      pt = center.getPointAt(u),
      v = center.getTangentAt(u);
    pt.x += v.z * offset;
    pt.z -= v.x * offset;
    fitTrack(pt, offset < 0);
    fitParkTrack(pt, offset < 0);
    pt.y = lakeRailY(pt.z) ?? eastGrade(pt.x, pt.z) ?? 0;
    distance.push(i ? distance[i - 1] + pt.distanceTo(table[i - 1]) : 0);
    table.push(pt);
  }
  const sample = trackSampler(table, distance);
  // A common longitudinal datum, independent of the sampling table
  // and the stagger in world Z between the two platform edges.
  const edge = table.findIndex((p) => p.z >= -134);
  const q = table[edge];
  const station = distance[edge] + boardingCentre - location(q.x, q.z)[0];
  const parkIndex = table.findIndex((p) => p.z >= 544);
  const v = table[parkIndex];
  const park = distance[parkIndex] + parkCentre - parkLocation(v.x, v.z)[0];
  return {
    sample,
    park,
    length: distance[n],
    station,
  };
}
// Distance is the cumulative length along the rail, in metres.
export function trackSampler(table: Vector3[], distance: number[]) {
  return function sample(d: number, out = new Vector3()) {
    let lo = 0,
      hi = table.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (distance[mid] <= d) lo = mid;
      else hi = mid;
    }
    return out.lerpVectors(
      table[lo],
      table[hi],
      (d - distance[lo]) / (distance[hi] - distance[lo]),
    );
  };
}

export function articulated(line: Pick<TrackLine, "sample">) {
  const axles = Array.from({ length: 6 }, () => new Vector3());
  return (d: number) => {
    line.sample(d, axles[0]);
    for (let i = 1; i < axles.length; i++) {
      const prev = axles[i - 1],
        next = axles[i];
      const length = ionLengths[i - 1];
      d -= length;
      // Find the fixed length chord. Both ends of each articulation are
      // represented by the same point, even through changes of curvature.
      for (let j = 0; j < 4; j++) {
        line.sample(d, next);
        const error = prev.distanceTo(next) - length;
        if (Math.abs(error) < 1e-7) break;
        d += error;
      }
    }
    return axles;
  };
}
// Analytically integrated smooth acceleration. Zero velocity during dwell,
// zero acceleration at both ends of the ramp.
export function displacement(time: number, dwell = campusDwell) {
  const t = Math.max(0, Math.abs(time) - dwell / 2),
    u = t / ramp;
  return (
    Math.sign(time) *
    cruise *
    (t < ramp ? ramp * u ** 3 * (1 - u * 0.5) : t - ramp / 2)
  );
}
