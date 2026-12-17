import type { World } from "./world.ts";
import type { NorthLine } from "./ion-north-route.ts";
import type { Build } from "./build.ts";
import type { Campus } from "./types.ts";
import type { Player } from "./motion.ts";
import type { Vector3 } from "three";
import { setJunctionTime } from "./king-university-signals.ts";
import { stationDatum } from "./east-grade.ts";
import { station } from "./station.ts";
import { carolineTrees } from "./caroline-street.ts";
import { allenSignals } from "./allen-wire-signals.ts";
import { streetSignals } from "./ion-uptown-signals.ts";
import { parkTrees } from "./ion-park-station.ts";
import { ionService, gateTime, northArrival } from "./ion.ts";
import { passengerActions } from "./ion-ride.ts";
import { railLine, parkTime } from "./rail.ts";
import { trackSpacing } from "./park-rail.ts";
import { textures as t } from "./build.ts";

import { trackBed, trackBallast, trackTies } from "./track-bed.ts";
import { trackGates } from "./track-gates.ts";
import { overhead } from "./track-wire.ts";
import { crossingDecks } from "./track-crossings.ts";
import { northLine } from "./ion-north-route.ts";
import { northTrack } from "./ion-north-track.ts";
import { northSignals } from "./ion-north-signals.ts";

export function train(b: Build, data: Campus, city: boolean) {
  const line = railLine(data.rail, -trackSpacing);
  const lines = [line, railLine(data.rail, 0)];
  trackBallast(b, lines, t.ballast);
  trackTies(b, lines, t.stone);
  trackBed(b, line, true);
  trackBed(b, lines[1], false);
  const anchors = overhead(b, lines);
  crossingDecks(b, lines, t);
  const serviceLines = city
    ? [northLine(line, true), northLine(lines[1], false)]
    : lines;
  if (city) northTrack(b, serviceLines as NorthLine[], t, anchors);
  parkTrees(data.trees);
  carolineTrees(data.trees);
  // Four small crowns along the planted strip between the Erb switches.
  data.trees.push(
    [1055.12, 1351.44, 0, 0.48, 2.71, 0.145],
    [1054.2, 1357.45, 1, 0.51, 3.36, 0.145],
    [1053.24, 1382.87, 0, 0.42, 1.63, 0.145],
    [1059.47, 1387.34, 0, 0.355, 0.89, 0.145],
  );
  // Mature crowns in the parkette south of William and smaller trees
  // on the approaches to Allen. Keep the trunks behind the sidewalk.
  data.trees.push(
    [1149.61, 1769.44, 0, 0.35, 3.81],
    [1155.05, 1786.17, 0, 0.59, 4.22],
    [1165.44, 1782.45, 0, 0.53, 1.24],
    [1169.3, 1788.37, 0, 0.6, 2.96],
    [1175.68, 1801.88, 0, 1.05, 0.46],
    [1164.11, 1812.83, 0, 0.73, 2.37],
    [1178.08, 1809.66, 0, 1.06, 4.65],
    [1174.48, 1825.66, 0, 0.33, 2.78],
    [1183.03, 1839.33, 0, 0.39, 2.83],
    [1210.82, 1806.58, 0, 0.71, 3.92],
    [1108.22, 1895.16, 0, 0.43, 2.95],
    [1122.78, 1926.74, 0, 0.41, 0.97],
    [1141.98, 1970.81, 0, 0.9, 3.44],
    [1147.09, 1982.8, 0, 0.33, 1.06],
  );
  const pads = station(b.raised(stationDatum), b, lines, data.paths, city);
  const gates = trackGates(b, line, lines[1]);
  const service = ionService(serviceLines!, b.group);
  const signals = city ? northSignals(b) : null;
  const westPark = parkTime(line),
    eastPark = parkTime(lines[1]);
  const riders = passengerActions(service.trips, b.walls);
  let time = -9;
  const update = (
    dt: number,
    player: Player | { x: number; z: number } | Vector3 | null,
    sound: ((f: number, d: number, g?: number, wave?: string) => void) | null,
    clock: number | null = null,
  ) => {
    pads.step(dt);
    time = clock ?? time + dt;
    gates(
      gateTime(time),
      player!,
      gateTime(time - northArrival),
      gateTime(time - westPark),
      gateTime(time - northArrival + eastPark),
    );
    service.tick(time, player as Player, sound!);
    riders.solid(player!, (b.group as World["group"]).pedestrians);
    streetSignals(time, service.trips);
    setJunctionTime(time);
    if (city) allenSignals(time, service.trips);
    signals?.(time, service.trips, player!);
  };
  return Object.assign(update, riders, {
    lines: service.lines,
    trips: service.trips,
    validate: pads.blink,
    load: service.load,
  });
}
