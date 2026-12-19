import type { LotPlan } from "./city-buildings.ts";
import type { Built } from "./lot-interior.ts";
import type { Offer } from "./types.ts";
import type { Garage } from "./home-garage.ts";
import { isSunk } from "./afloat.ts";
import { carLot } from "./directory.ts";
import { alight, carPoint } from "./driving.ts";
import { activity, game, p } from "./game.ts";
import { kindsOwned, openBay, openCurb, outCar, putCar } from "./home-cars.ts";
import { buildGarage } from "./home-garage.ts";
import { drive } from "./my-vehicle.ts";
import { routeTo } from "./road-route.ts";
import { groundY } from "./ground-height.ts";
import { setInside } from "./inside.ts";
import { buildInterior } from "./lot-interior.ts";
import { doorstep, lotAt, lotTitle } from "./lots.ts";
import { accepted, funds } from "./my-account.ts";
import { dollars } from "./page.ts";
import { button, close, line, open } from "./panel.ts";
import { earnings, hourlyReturn } from "./property.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";
import { enter } from "./travel.ts";

let here: { lot: LotPlan; built: Built; garage?: Garage } | null = null;

export function deedOf(id: string) {
  const lots = funds.held?.lots;
  return lots && Object.hasOwn(lots, id) ? lots[id] : undefined;
}
const word = (lot: { kind: string }) => lotTitle(lot.kind).toLowerCase();

function arrive(x: number, z: number, y: number, yaw: number, name: string) {
  enter({
    id: "lot",
    name,
    x,
    z,
    angle: yaw,
    walkIn: [x, z],
    walkHeight: y,
    walkAngle: yaw,
    tower: "lot",
  });
}

function shut() {
  if (!here) return;
  here.built.dispose();
  setInside(null);
  here = null;
}

function show(lot: LotPlan, built: Built, name: () => string) {
  game.world.group.add(built.group);
  setInside({
    get name() {
      return name();
    },
    floor: built.floor,
    contains: built.contains,
  });
  const { x, z, y, yaw } = built.door;
  arrive(x, z, y, yaw, lotTitle(lot.kind));
}

function goIn(lot: LotPlan) {
  shut();
  const built = buildInterior(lot, game.world.walls);
  here = { lot, built };
  show(lot, built, () =>
    deedOf(lot.id) ? "Your " + word(lot) : lotTitle(lot.kind) + " for sale",
  );
}

// A car that stands outside near the home is not in the garage as well.
function isAway(lot: LotPlan, kind: string) {
  const car = outCar(kind);
  if (!car) return false;
  if (car.driver || car.held) return true;
  const [x, z] = lot.entry;
  return !isSunk(car) && Math.hypot(car.x - x, car.z - z) < 80;
}

function goToGarage(lot: LotPlan) {
  shut();
  const kinds = kindsOwned(),
    garage = buildGarage(
      lot,
      kinds.length,
      kinds.filter((kind) => !isAway(lot, kind)),
      game.world.walls,
    );
  here = { lot, built: garage, garage };
  show(lot, garage, () => "Your garage");
}

// Out of the garage and into the car, on the driveway or at the curb.
let leaving = false;
async function driveOut(lot: LotPlan, kind: string) {
  if (leaving || !game.network.ready()) return;
  leaving = true;
  const [x, z] = lot.entry,
    route = openBay(lot, 0) ? null : await routeTo(x, z, p).catch(() => null),
    spot = openBay(lot, 0) ?? (route && openCurb(route.stop, lot.datum));
  leaving = false;
  if (!here?.garage || here.lot !== lot) return;
  if (!spot) return notify("There is no room for a car outside");
  const car = putCar(kind, spot, lot.datum);
  if (!car) return notify("Every car of this kind is in use");
  shut();
  const { walls } = game.world,
    side = alight(car, walls) ?? { ...carPoint(car, 1.47, 0.16), y: car.y };
  arrive(side.x, side.z, side.y, car.angle + Math.PI, lotTitle(lot.kind));
  drive(car);
}

function leave(lot: LotPlan) {
  if (!deedOf(lot.id) || lot.use !== "home" || !kindsOwned().length)
    return goOut();
  open("Your " + word(lot));
  button("Go outside", () => {
    close();
    goOut();
  });
  button("Go to the garage", () => {
    close();
    goToGarage(lot);
  });
}

function goOut() {
  if (!here) return;
  const { lot } = here;
  shut();
  const step = doorstep(lot, 0.9);
  arrive(
    step.x,
    step.z,
    groundY(step.x, step.z, lot.datum),
    Math.atan2(-step.nx, -step.nz),
    lotTitle(lot.kind),
  );
}

export const dailyEarnings = (price: number) =>
  Math.floor(price * hourlyReturn * 24);

export async function buyLot(id: string, kind: string) {
  if (!(await accepted(funds.buyLot(id)))) return false;
  tone(523, 0.3);
  notify("You own this " + word({ kind }));
  return true;
}

function offerSale(lot: LotPlan) {
  open(lotTitle(lot.kind) + " for sale");
  line(dollars(lot.price), "price");
  if (lot.use === "business")
    line(
      "Earns " +
        dollars(dailyEarnings(lot.price)) +
        " a day. Collect at the counter.",
    );
  button(
    "Buy for " + dollars(lot.price),
    async () => {
      if (await buyLot(lot.id, lot.kind)) close();
    },
    true,
  );
}

export async function collectLot(id: string) {
  const deed = deedOf(id);
  if (!deed) return false;
  const due = earnings(deed, Date.now());
  if (!(await accepted(funds.collectLot(id)))) return false;
  tone(659, 0.25);
  notify("Collected " + dollars(due));
  return true;
}

export function lotOffer(): Offer | undefined {
  if (here) {
    const { lot, built, garage } = here;
    if (!built.contains(p.x, p.z)) {
      const [x, z] = lot.entry;
      if (Math.hypot(p.x - x, p.z - z) > 60) shut();
      return undefined;
    }
    const { door, till } = built;
    if (
      Math.abs(p.y - door.y) < 0.6 &&
      Math.hypot(p.x - door.x, p.z - door.z) < 1.1
    )
      return garage
        ? { name: "Enter " + word(lot), run: () => goIn(lot) }
        : { name: "Leave", run: () => leave(lot) };
    if (garage) {
      const near = garage.stands.find(
        ({ x, z }) => Math.abs(p.x - x) < 1.7 && Math.abs(p.z - z) < 3.4,
      );
      if (!near) return undefined;
      const { title } = carLot.find(({ kind }) => kind === near.kind)!;
      return {
        name: "Drive " + title.toLowerCase(),
        run: () => void driveOut(lot, near.kind),
      };
    }
    const deed = deedOf(lot.id);
    if (!deed)
      return {
        name: "Buy " + word(lot) + " for " + dollars(lot.price),
        run: () => offerSale(lot),
      };
    if (
      deed.use === "business" &&
      till &&
      Math.abs(p.y - till.y) < 0.6 &&
      Math.hypot(p.x - till.x, p.z - till.z) < 1.6
    ) {
      const due = earnings(deed, Date.now());
      if (due >= 1)
        return {
          name: "Collect " + dollars(due),
          run: () => void collectLot(lot.id),
        };
    }
    return undefined;
  }
  if (activity() !== "foot" || p.air || p.speed > 4) return undefined;
  const lot = lotAt(p.x, p.z, 1.2);
  if (!lot || Math.abs(p.y - lot.datum) > 1.2) return undefined;
  return { name: "Enter " + word(lot), run: () => goIn(lot) };
}
