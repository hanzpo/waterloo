import type { LotPlan } from "./city-buildings.ts";
import type { Built } from "./lot-interior.ts";
import type { Offer } from "./types.ts";
import { activity, game, p } from "./game.ts";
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

let here: { lot: LotPlan; built: Built } | null = null;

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

function goIn(lot: LotPlan) {
  shut();
  const built = buildInterior(lot, game.world.walls);
  game.world.group.add(built.group);
  here = { lot, built };
  setInside({
    get name() {
      return deedOf(lot.id)
        ? "Your " + word(lot)
        : lotTitle(lot.kind) + " for sale";
    },
    shop: built.shop,
    floor: built.floor,
    contains: built.contains,
  });
  const { x, z, y, yaw } = built.door;
  arrive(x, z, y, yaw, lotTitle(lot.kind));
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
    const { lot, built } = here;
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
      return { name: "Leave", run: goOut };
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
