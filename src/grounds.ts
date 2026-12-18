import type { Campus } from "./types.ts";
import type { World } from "./world.ts";
import { conestogaCounters } from "./conestoga-actions.ts";
import { laurierDining } from "./laurier-dining-actions.ts";
import { foodCourtChairs } from "./laurier-quad-seats.ts";
import { northfieldShops } from "./northfield-shops.ts";
import { lionsCurbCuts } from "./lions-aprons.ts";
import { westmountTrees } from "./westmount-trees.ts";
import { westmountPaint } from "./westmount.ts";
import { resurrectionTrees } from "./resurrection-survey.ts";
import { collegeGrade } from "./college-grade.ts";
import { phillipTrees } from "./phillip-fittings.ts";
import { joinResidenceGrass } from "./nrb-grade.ts";
import { environmentCurbs } from "./environment-grade.ts";
import { kingStreet } from "./king-street.ts";
import { bridgeportPlaza } from "./bridgeport.ts";
import { grtFlags } from "./grt-flags.ts";
import { cityHallFlags } from "./city-hall-court.ts";
import { campusFlags } from "./south-gateway.ts";
import { southTrees } from "./south-trees.ts";
import { northGrade } from "./north-grade.ts";
import { trailPlanting } from "./laurel-south.ts";
import { uwpTrees } from "./uwp-gardens.ts";
import { avenueSigns } from "./avenue-signs.ts";
import { avenueFittings } from "./avenue-fittings.ts";
import { trailEntrance } from "./ring-trail.ts";
import { westGrade } from "./porter-grade.ts";
import { drape, gatewayCurbCuts } from "./paving.ts";
import { ringGrade } from "./ring-grade.ts";
import { interpolate, ringPaving } from "./ring-paving.ts";
import { joinStreets } from "./street-joins.ts";
import { scienceGrade } from "./earth-grade.ts";
import { libraryGarden } from "./arts-quad.ts";
import { isPond, isLake, shoreline } from "./creek-floor.ts";
import { tompaApproaches } from "./hagey-tompa.ts";
import { train } from "./transit.ts";
import { plazaFloor } from "./set-dressing.ts";
import { Build, texture, textures as tx } from "./build.ts";
import { architecture } from "./architecture.ts";
import { streetPlan } from "./grounds-roads.ts";
import {
  benches,
  lamps,
  bikeRacks,
  drainGrates,
  approachGrade,
} from "./grounds-fittings.ts";
import {
  campusLawn,
  lots,
  campusLand,
  collegeLand,
} from "./grounds-terrain.ts";
import { townWalls } from "./grounds-walls.ts";
import { vergeTrees } from "./grounds-trees.ts";
import { distanceFilter } from "./grounds-visibility.ts";
export { width } from "./grounds-roads.ts";
export { forest } from "./grounds-trees.ts";

function streets(b: Build, paths: Campus["paths"], oneway: Campus["oneway"]) {
  const finish = ringPaving(
    b,
    (x, z) =>
      ringGrade(x, z) ??
      approachGrade(x, z) ??
      collegeGrade(x, z) ??
      northGrade(x, z) ??
      scienceGrade(x, z) ??
      westGrade(x, z) ??
      0,
  );
  joinStreets(streetPlan(paths, oneway), {
    curbCuts: [...gatewayCurbCuts, ...lionsCurbCuts],
    surface(p: number[][], asphalt: boolean, cut?: number[][]) {
      drape(b, p, asphalt ? 0.012 : 0.023, asphalt ? tx.road : tx.path, cut);
    },
    curb: (edge: number[][]) => environmentCurbs(edge, finish),
    paint: (edge: number[][]) =>
      finish.stripe(edge, 0.09, finish.yellow, 0.021),
    mark(edge, style) {
      if (style !== "dash")
        return finish.stripe(
          edge,
          0.1,
          style === "yellow" ? finish.yellow : finish.white,
          0.021,
        );
      let phase = 0;
      for (let i = 1; i < edge.length; i++) {
        const a = edge[i - 1],
          c = edge[i],
          length = Math.hypot(c[0] - a[0], c[1] - a[1]);
        for (let d = -phase; d < length; d += 9) {
          const start = Math.max(0, d),
            end = Math.min(d + 3, length);
          if (end - start > 0.05)
            finish.line(
              interpolate(a, c, start / length),
              interpolate(a, c, end / length),
              0.1,
              finish.white,
              0.021,
            );
        }
        phase = (phase + length) % 9;
      }
    },
  });
  westmountPaint(finish);
}

export function outdoors(
  data: Campus,
  { city = false }: { city?: boolean } = {},
): World {
  const b = new Build(75);
  b.faceSize = 246;
  const shore = shoreline(data.water.find(isLake)!, data.water.find(isPond)!);
  data.water = data.water.filter((p) => !isPond(p) && !isLake(p));
  b.actions = [];
  b.layout = [];
  const lawn = campusLawn(b, shore);
  collegeLand(b, lawn, data);
  kingStreet(b.walls, data);
  bridgeportPlaza(b.walls, b.actions);
  campusFlags(
    b,
    "Waterloo City Centre",
    cityHallFlags,
    texture("art/CivicFlags"),
  );
  conestogaCounters(b.actions);
  townWalls(b.walls);
  laurierDining(b.actions);
  northfieldShops(b.walls, b.actions);
  foodCourtChairs(b.walls);
  campusLand(b, data, shore);
  lots(lawn, data);
  streets(lawn, city ? tompaApproaches(data.paths) : data.paths, data.oneway);
  drape(
    b,
    [
      [383.67, 39.64],
      [480.041, 39.64],
      [479.09, 97.248],
      [479.21, 146.25],
      [476.36, 146.25],
      [469.8, 152.39],
      [465.41, 153.76],
      [464.74, 154.23],
      [464.74, 158.78],
      [455.77, 158.78],
      [455.77, 156.967],
      [443.342, 156.967],
      [397.53, 80.89],
      [383.85, 81.23],
    ],
    0.028,
    tx.road,
  );
  plazaFloor(b);
  drainGrates(b);
  libraryGarden(data);
  trailPlanting(data);
  phillipTrees(data);
  uwpTrees(data);
  avenueSigns(b);
  benches(b, data);
  lamps(b, data);
  bikeRacks(b);
  vergeTrees(b, data);
  data.trees.push(...(resurrectionTrees as number[][]), ...westmountTrees);
  southTrees(data);
  trailEntrance(b, data);
  architecture(b, data);
  const track = train(b, data, city);
  joinResidenceGrass(b, tx.grass);
  if (city)
    data.trees = data.trees.filter(
      ([x, z]) =>
        !(x === 28.78 && z === -697.68) &&
        !(x === 29.19 && z === 255.29) &&
        !(x === -175.62 && z === -286.02) &&
        !(x === 340.84 && z === 58.23) &&
        !(x === 343.28 && z === 62.19),
    );
  const flags = city ? grtFlags(b) : null;
  const group = b.finish();
  const visibility = distanceFilter(group, flags);
  return {
    group,
    walls: b.walls,
    icon: b.icon,
    track,
    avenueSignals: avenueFittings,
    visibility,
    actions: b.actions,
    layout: b.layout,
  } as Partial<World> as World;
}
