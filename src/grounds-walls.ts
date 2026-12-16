import { conestoga } from "./conestoga-floor.ts";
import { research } from "./ion-research.ts";
import { layers as researchWalls } from "./ion-research-walls.ts";
import { layers as stationWalls } from "./conestoga-station-walls.ts";
import { layers as northfieldWalls } from "./ion-northfield-walls.ts";
import { northfield } from "./ion-north-route.ts";
import { osmows } from "./osmows.ts";
import { layers as osmowsWalls } from "./osmows-walls.ts";
import { bhimas } from "./bhimas-warung.ts";
import { layers as bhimasWalls } from "./bhimas-warung-walls.ts";
import { woods } from "./alvin-woods.ts";
import { layers as woodsWalls } from "./alvin-woods-walls.ts";
import { services } from "./student-services.ts";
import { layers as servicesWalls } from "./student-services-walls.ts";
import { conrad, conradWalls } from "./conrad-hall.ts";
import { macdonald } from "./macdonald-house.ts";
import { layers as macdonaldWalls } from "./macdonald-house-walls.ts";
import { theatre } from "./theatre-auditorium.ts";
import { layers as theatreWalls } from "./theatre-auditorium-walls.ts";
import { mortys } from "./mortys-pub.ts";
import { layers as mortysWalls } from "./mortys-pub-walls.ts";
import { quad } from "./laurier-quad.ts";
import { layers as quadWalls } from "./laurier-quad-walls.ts";
import { dining } from "./laurier-dining.ts";
import { layers as diningWalls } from "./laurier-dining-walls.ts";
import { schlegel } from "./schlegel-building.ts";
import { layers as schlegelWalls } from "./schlegel-building-walls.ts";
import { peters } from "./peters-building.ts";
import { layers as petersWalls } from "./peters-building-walls.ts";
import { king192 } from "./king-192.ts";
import { layers as king192Walls } from "./king-192-walls.ts";
import { alumni } from "./alumni-field.ts";
import { layers as alumniWalls } from "./alumni-field-walls.ts";
import { bricker } from "./bricker-academic.ts";
import { layers as brickerWalls } from "./bricker-academic-walls.ts";
import { science } from "./laurier-science.ts";
import { layers as scienceWalls } from "./laurier-science-walls.ts";
import { king248 } from "./king-248.ts";
import { layers as king248Walls } from "./king-248-walls.ts";
import { king247 } from "./king-247.ts";
import { layers as king247Walls } from "./king-247-walls.ts";
import { kingUniversity } from "./king-university.ts";
import { layers as kingUniversityWalls } from "./king-university-walls.ts";
import { king232 } from "./king-232.ts";
import { layers as king232Walls } from "./king-232-walls.ts";
import { phils } from "./phils.ts";
import { layers as philsWalls } from "./phils-walls.ts";
import { fncc } from "./fred-nichols.ts";
import { layers as fnccWalls } from "./fred-nichols-walls.ts";
import { wll } from "./laurier-library.ts";
import { layers as wllWalls } from "./laurier-library-walls.ts";
import { ksr } from "./king-residence.ts";
import { layers as ksrWalls } from "./king-residence-walls.ts";
import { music } from "./music-building.ts";
import { layers as musicWalls } from "./music-walls.ts";
import { athletic } from "./athletic-complex.ts";
import { layers as athleticWalls } from "./athletic-walls.ts";
import { planWalls } from "./plan-walk.ts";
import { laz } from "./laurier.ts";
import { layers as lazWalls } from "./laurier-walls.ts";
import { layers as conestogaWalls } from "./conestoga-walls.ts";
import type { WallLayer } from "./plan-walk.ts";
import type { Walls } from "./motion.ts";

// The walls inside the modelled buildings off campus, each in the frame of
// its own floor plan.
const plans: [WallLayer[], ((x: number, z: number) => number[])?][] = [
  [conestogaWalls, conestoga.point],
  [stationWalls],
  [researchWalls, research.point],
  [northfieldWalls, northfield.point],
  [lazWalls as WallLayer[], laz.point],
  [athleticWalls, athletic.point],
  [conradWalls, conrad.point],
  [musicWalls, music.point],
  [ksrWalls, ksr.point],
  [wllWalls, wll.point],
  [fnccWalls, fncc.point],
  [osmowsWalls, osmows.point],
  [bhimasWalls, bhimas.point],
  [woodsWalls, woods.point],
  [servicesWalls, services.point],
  [macdonaldWalls, macdonald.point],
  [theatreWalls, theatre.point],
  [mortysWalls, mortys.point],
  [quadWalls, quad.point],
  [diningWalls, dining.point],
  [schlegelWalls, schlegel.point],
  [petersWalls, peters.point],
  [king192Walls, king192.point],
  [alumniWalls, alumni.point],
  [brickerWalls, bricker.point],
  [scienceWalls, science.point],
  [king248Walls, king248.point],
  [king247Walls, king247.point],
  [king232Walls, king232.point],
  [philsWalls, phils.point],
  [kingUniversityWalls, kingUniversity.point],
];

export function townWalls(walls: Walls) {
  for (const [layers, point] of plans) planWalls(walls, layers, point);
}
