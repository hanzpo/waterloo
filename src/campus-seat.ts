import type { CampusSitting, SeatTarget } from "./types.ts";
import type { Player } from "./motion.ts";
import { kingDupontWestSeatNear } from "./king-dupont-west-grade.ts";
import { kingWilliamSeatNear } from "./king-william-fronts-seats.ts";
import { rtStationSeat } from "./rt-station-site.ts";
import { rtCommunitySeat } from "./rt-community-city.ts";
import { harperSeat } from "./harper-site.ts";
import { lazSeatNear } from "./lazaridis-seats.ts";
import { cigiSeatNear } from "./cigi-seats.ts";
import { conestogaSeat } from "./conestoga-actions.ts";
import { cifSeatNear } from "./cif-floor.ts";
import { uwpCourtSeat } from "./uwp-court-floor.ts";
import { optSeatNear } from "./opt-floor.ts";
import { brhSeatNear } from "./brh-floor.ts";
import { schoolSeatNear } from "./park-schoolhouse.ts";
import { cityHallSeatNear } from "./city-hall-court.ts";
import { gallerySeatNear } from "./clay-glass-floor.ts";
import { workshopSeatNear } from "./park-workshop.ts";
import { picnicSeatNear } from "./park-picnic.ts";
import { ec2SeatNear } from "./ec2-floor.ts";
import { ec4SeatNear } from "./ec4-floor.ts";
import { towerSeatNear } from "./uwp-floor.ts";
import { collegeSeatNear } from "./college-halls.ts";
import { villageSeatNear } from "./village-floor.ts";
import { echSeatNear } from "./ech-floor.ts";
import { ec1SeatNear } from "./ec1-floor.ts";
import { ev1SeatNear } from "./ev1-floor.ts";
import { ev2SeatNear } from "./ev2-floor.ts";
import { ev3SeatNear } from "./environment-three-floor.ts";
import { environmentSeatNear } from "./environment-seats.ts";
import { westParkSeat } from "./park-west-seats.ts";
import { perimeterSeatNear } from "./perimeter-floor.ts";
import { gardenSeatNear } from "./rock-seats.ts";
import { marslandSeatNear } from "./marsland.ts";
import { pavilionSeatNear } from "./gathering.ts";
import { couttsSeatNear } from "./coutts-floor.ts";
import { m3SeatNear } from "./math-three-seats.ts";
import { pasSeatNear } from "./pas-seats.ts";
import { modernSeatNear } from "./modern-seats.ts";
import { needlesSeatNear } from "./needles-seats.ts";
import { e2SeatNear } from "./e2-floor.ts";
import { quadSeatNear } from "./laurier-quad-seats.ts";
import { northlandSeatNear } from "./northland-seats.ts";
import { farmersMarketSeat } from "./farmers-market-seats.ts";
import { marketSeatNear } from "./grt-market-seats.ts";
import { allenSeatNear } from "./allen-station-seats.ts";
import { kingWestSeatNear } from "./king-west-seats.ts";
import { hospitalSeatNear } from "./hospital-station-seats.ts";
import { e3SeatNear } from "./e3-floor.ts";
import { lakeSeatNear } from "./silver-lake-seats.ts";
import { researchSeatNear } from "./ion-research.ts";
import { conestogaSeatNear } from "./conestoga-station.ts";
import { northfieldSeatNear } from "./ion-northfield.ts";
import { boardwalkSeatNear } from "./boardwalk-seats.ts";
import { boardwalkShelterSeatNear } from "./boardwalk-shelter-seats.ts";
import { boardwalkPlazaSeat } from "./boardwalk-plaza-plan.ts";
import { frederickSeatNear } from "./frederick-floor.ts";
import { centralSeatNear } from "./grt-central-floor.ts";
import { southBench } from "./south-benches.ts";
import { kingUptownSeatNear } from "./king-uptown-seats.ts";
import { ercSeatNear } from "./erc-floor.ts";
import { nrbSeatNear } from "./nrb-floor.ts";
import { gradSeatNear } from "./grad-floor.ts";
import { lectureSeatNear } from "./lecture-floor.ts";
import { hageySeatNear } from "./hagey-floor.ts";
import { ec5SeatNear } from "./ec5-floor.ts";
import { cphSeatNear } from "./cph-floor.ts";
import { dweSeatNear } from "./dwe-floor.ts";
import { tcSeatNear } from "./tatham-floor.ts";
import { schSeatNear } from "./sch-floor.ts";
import { physicsSeatNear } from "./physics-teaching.ts";
import { arenaSeatNear } from "./pac-court-floor.ts";
import { poolSeatNear } from "./pac-pool-floor.ts";
import { healthSeatNear } from "./health-seats.ts";
import { scienceSeatNear } from "./science-seats.ts";
import { porterSeatNear } from "./porter-classes.ts";
import { mcSeatNear } from "./mc-classrooms.ts";
import { davisSeatNear } from "./davis-seats.ts";
import { quantumSeatNear } from "./quantum-classrooms.ts";
import { engineeringSeatNear } from "./engineering-seats.ts";
import { delta } from "./motion.ts";
import { lerp, smoothstep } from "./ease.ts";

export function seatNear(p: Player) {
  if (
    p.board ||
    p.car ||
    p.tap ||
    p.down ||
    p.air ||
    p.seated ||
    p.action ||
    p.vault ||
    p.speed > 2.8
  )
    return;
  return (
    lazSeatNear(p.x, p.z, p.y) ??
    conestogaSeat(p.x, p.z, p.y) ??
    pavilionSeatNear(p.x, p.z, p.y) ??
    perimeterSeatNear(p.x, p.z, p.y) ??
    gardenSeatNear(p.x, p.z, p.y) ??
    marslandSeatNear(p.x, p.z, p.y) ??
    westParkSeat(p.x, p.z, p.y) ??
    arenaSeatNear(p.x, p.z, p.y) ??
    cigiSeatNear(p.x, p.z, p.y) ??
    cifSeatNear(p.x, p.z, p.y) ??
    brhSeatNear(p.x, p.z, p.y) ??
    schoolSeatNear(p.x, p.z, p.y) ??
    cityHallSeatNear(p.x, p.z, p.y) ??
    gallerySeatNear(p.x, p.z, p.y) ??
    workshopSeatNear(p.x, p.z, p.y) ??
    picnicSeatNear(p.x, p.z, p.y) ??
    optSeatNear(p.x, p.z, p.y) ??
    poolSeatNear(p.x, p.z, p.y) ??
    scienceSeatNear(p.x, p.z, p.y) ??
    healthSeatNear(p.x, p.z, p.y) ??
    porterSeatNear(p.x, p.z, p.y) ??
    mcSeatNear(p.x, p.z, p.y) ??
    davisSeatNear(p.x, p.z, p.y) ??
    quantumSeatNear(p.x, p.z, p.y) ??
    engineeringSeatNear(p.x, p.z, p.y) ??
    couttsSeatNear(p.x, p.z, p.y) ??
    e3SeatNear(p.x, p.z, p.y) ??
    ec2SeatNear(p.x, p.z, p.y) ??
    ec4SeatNear(p.x, p.z, p.y) ??
    villageSeatNear(p.x, p.z, p.y) ??
    towerSeatNear(p.x, p.z, p.y) ??
    collegeSeatNear(p.x, p.z, p.y) ??
    uwpCourtSeat(p.x, p.z, p.y) ??
    echSeatNear(p.x, p.z, p.y) ??
    ercSeatNear(p.x, p.z, p.y) ??
    ec1SeatNear(p.x, p.z, p.y) ??
    nrbSeatNear(p.x, p.z, p.y) ??
    gradSeatNear(p.x, p.z, p.y) ??
    lectureSeatNear(p.x, p.z, p.y) ??
    hageySeatNear(p.x, p.z, p.y) ??
    ec5SeatNear(p.x, p.z, p.y) ??
    cphSeatNear(p.x, p.z, p.y) ??
    dweSeatNear(p.x, p.z, p.y) ??
    ev3SeatNear(p.x, p.z, p.y) ??
    pasSeatNear(p.x, p.z, p.y) ??
    m3SeatNear(p.x, p.z, p.y) ??
    modernSeatNear(p.x, p.z, p.y) ??
    needlesSeatNear(p.x, p.z, p.y) ??
    ev1SeatNear(p.x, p.z, p.y) ??
    ev2SeatNear(p.x, p.z, p.y) ??
    environmentSeatNear(p.x, p.z, p.y) ??
    tcSeatNear(p.x, p.z, p.y) ??
    schSeatNear(p.x, p.z, p.y) ??
    lakeSeatNear(p.x, p.z, p.y) ??
    researchSeatNear(p.x, p.z, p.y) ??
    conestogaSeatNear(p.x, p.z, p.y) ??
    northfieldSeatNear(p.x, p.z, p.y) ??
    boardwalkSeatNear(p.x, p.z, p.y) ??
    boardwalkShelterSeatNear(p.x, p.z, p.y) ??
    boardwalkPlazaSeat(p.x, p.z, p.y) ??
    harperSeat(p.x, p.z, p.y) ??
    rtCommunitySeat(p.x, p.z, p.y) ??
    rtStationSeat(p.x, p.z, p.y) ??
    frederickSeatNear(p.x, p.z, p.y) ??
    centralSeatNear(p.x, p.z, p.y) ??
    southBench(p.x, p.z, p.y) ??
    kingDupontWestSeatNear(p.x, p.z, p.y) ??
    kingUptownSeatNear(p.x, p.z, p.y) ??
    kingWilliamSeatNear(p.x, p.z, p.y) ??
    physicsSeatNear(p.x, p.z, p.y) ??
    e2SeatNear(p.x, p.z, p.y) ??
    northlandSeatNear(p.x, p.z, p.y) ??
    farmersMarketSeat(p.x, p.z, p.y) ??
    marketSeatNear(p.x, p.z, p.y) ??
    allenSeatNear(p.x, p.z, p.y) ??
    hospitalSeatNear(p.x, p.z, p.y) ??
    kingWestSeatNear(p.x, p.z, p.y) ??
    quadSeatNear(p.x, p.z, p.y)
  );
}

// Rotate in the aisle first, then lower the hips onto the cushion. Reverse
// from the current phase on a second press, even partway through sitting.
export function takeSeat(
  p: Player,
  target: SeatTarget | undefined = seatNear(p),
) {
  if (!target) return;
  p.seated = {
    kind: "campus",
    target,
    origin: [p.x, p.z, p.y],
    angle: p.angle,
    t: 0,
    leaving: false,
  };
  p.vx = p.vz = p.turn = p.lean = p.waving = p.speed = p.seatBlend = 0;
  p.change("idle");
  return true;
}

export function leaveSeat(p: Player) {
  const seat = p.seated;
  if (seat?.kind !== "campus" || seat.leaving) return;
  seat.leaving = true;
  if (seat.t >= 1) {
    seat.origin = seat.target.approach;
    seat.angle = seat.target.angle;
  }
}

export function advanceSeat(
  p: Player,
  dt: number,
  input: {
    x: number;
    y: number;
    run?: number | boolean;
    crouch?: number | boolean;
    brake?: number | boolean;
    up?: number | boolean;
  },
) {
  const seat = p.seated as CampusSitting;
  if (seat.t === 1 && Math.hypot(input.x, input.y) > 0.34) leaveSeat(p);
  const { target, origin, leaving } = seat;
  const phase = (seat.t = Math.min(
    1,
    Math.max(0, seat.t + dt * (leaving ? -1.54 : 1.16)),
  ));
  const slide = smoothstep((phase - 0.123) / 0.733);
  p.time += dt;
  p.x = slide === 1 ? target.x : lerp(origin[0], target.x, slide);
  p.z = slide === 1 ? target.z : lerp(origin[1], target.z, slide);
  p.angle =
    seat.angle + delta(seat.angle, target.angle) * smoothstep(phase / 0.673);
  p.seatBlend = smoothstep((phase - 0.37) / 0.63);
  p.y = phase === 1 ? target.y : lerp(origin[2], target.y, p.seatBlend);
  if (phase === 0 && leaving) p.seated = null;
}

export function gatheringName(x: number, z: number) {
  if ((x - 8) ** 2 + (z + 206) ** 2 <= 8.601 ** 2)
    return "Skén:nen Tsi Nón:we Tewaya’taróroks";
  return undefined;
}
