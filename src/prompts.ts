import type { Action, FenceBay, Offer, Reader } from "./types.ts";
import { inCabin, mounting } from "./activity.ts";
import { leaveSeat, seatNear, takeSeat } from "./campus-seat.ts";
import { sawSpot } from "./chainsaw.ts";
import { cphLocation } from "./cph-floor.ts";
import { dweLocation } from "./dwe-floor.ts";
import { feed } from "./encounters.ts";
import { atFence, startBend, startCut, startSqueeze } from "./fence-work.ts";
import { activity, boards, game, p } from "./game.ts";
import { gigOffer } from "./gig-work.ts";
import { iconActions } from "./icon-actions.ts";
import { lotOffer } from "./lot-actions.ts";
import { readerAt, tapCard } from "./ion-fare.ts";
import { fenceBayAt } from "./lot-fence.ts";
import { study } from "./my-account.ts";
import { takeSaw } from "./my-items.ts";
import {
  drive,
  getOut,
  ride,
  steal,
  stealTown,
  stealTraffic,
} from "./my-vehicle.ts";
import { $, plain } from "./page.ts";
import { button, close, open, panel } from "./panel.ts";
import { distance } from "./places.ts";
import { shopAt } from "./plaza-floor.ts";
import { schLocation } from "./sch-floor.ts";
import { holding } from "./session.ts";
import { orderShawarma, showBalance, visitStore } from "./shop-menu.ts";
import { tcLocation } from "./tatham-floor.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";
import { enter } from "./travel.ts";
import { inVestibule } from "./west-plaza-floor.ts";

// Null means that nothing else may be offered here.
type Answer = Offer | null | undefined;
const none = null;

const rideOffer = (board: NonNullable<ReturnType<typeof boards.nearest>>) => ({
  name: board.kind === "bike" ? "Ride bike" : "Ride Lime",
  run: () => ride(board),
});
const boardExit = (): Answer =>
  mounting(p) ? none : { name: "Get off", run: getOut };

// The doors and seats of a bus or train. In a cabin, only cabin actions
// apply, even while beside a platform reader.
function cabinOffer(): Answer {
  const { world, traffic, network } = game;
  const cabin = p.ion ?? p.bus;
  const parked =
    cabin &&
    !p.seated &&
    !p.board &&
    !cabin.walk &&
    boards.nearest(p, world.bikes);
  const near =
    world.track.prompt(p, network.peers) || traffic.prompt(p, network.peers);
  if (
    near &&
    !(parked && Math.hypot(parked.x - p.x, parked.z - p.z) < (near.gap ?? 0))
  )
    return { name: near.label, run: () => near.use(notify) };
  if (!inCabin(p)) return;
  if (parked) return rideOffer(parked);
  return p.board && !cabin!.sill ? boardExit() : none;
}

function seatOffer(): Answer {
  if (p.seated?.kind === "campus")
    return p.seated.leaving
      ? none
      : { name: "Stand up", run: () => leaveSeat(p) };
  if (seatNear(p)) return { name: "Sit down", run: () => takeSeat(p) };
  return undefined;
}

function readerOffer(): Answer {
  const gate: Reader | null | undefined = game.athletics.reader(p);
  const reader = gate || readerAt(p);
  if (reader)
    return {
      name: "Tap WatCard",
      run: () => (gate ? game.athletics.tap(p, gate) : tapCard(p, reader)),
    };
  return undefined;
}

// Davis has two stops. Other buildings use the floor chooser.
function liftOffer(): Answer {
  const { lifts } = game,
    { davisLift } = lifts.cars;
  const floor = davisLift.at(p);
  if (floor)
    return {
      name: "Use elevator to " + floor.toLowerCase(),
      run: () => davisLift.call(p, open, button, close, tone),
    };
  const lift = lifts.at(p);
  if (lift)
    return {
      name: "Use elevator",
      run: () => lift.call(p, open, button, close, tone),
    };
  return undefined;
}

function fenceOffer(): Answer {
  if (atFence()) return none;
  let bay: FenceBay | undefined;
  if (holding(p)) {
    bay = fenceBayAt(p.x, p.z, 0.95);
    if (bay) return { name: "Cut fence", run: () => startCut(bay!) };
  }
  if (
    p.item !== "chainsaw" &&
    Math.hypot(p.x - sawSpot.x, p.z - sawSpot.z) < sawSpot.reach
  )
    return { name: "Pick up chainsaw", run: takeSaw };
  if (holding(p)) return;
  bay = fenceBayAt(p.x, p.z, 1.1, (b) => b.kind === "steel");
  if (!bay) return;
  if (!bay.bent) return { name: "Bend bars", run: () => startBend(bay) };
  const [ax, az] = bay.a,
    [cx, cz] = bay.c;
  if (Math.hypot(p.x - (ax + cx) / 2, p.z - (az + cz) / 2) < 1.3)
    return { name: "Squeeze through", run: () => startSqueeze(bay) };
  return undefined;
}

function doorOffer(): Answer {
  if (p.bread && game.flock.near(p))
    return { name: "Feed geese (" + p.bread + ")", run: feed };
  if (game.doors.nearby(p))
    return {
      name: "Open door",
      run: () => {
        const key = game.doors.use(p);
        if (key) game.network.openDoor(key);
      },
    };
  return undefined;
}

// The point of these buildings works only from inside its own room.
const roomAt: Record<
  string,
  (x: number, z: number, y: number) => string | null | undefined
> = {
  CPH: cphLocation,
  DWE: dweLocation,
  TC: tcLocation,
  SCH: schLocation,
};
const reachOf = (zone: Action) =>
  zone.reach ?? (zone.store || zone.building === "LZ" ? 2.19 : 3.2);

function inReach(zone: Action, away: number) {
  if (zone.coffee || Math.abs((zone.y ?? 0) - p.y) > 1.9) return false;
  if (away >= reachOf(zone)) return false;
  if (zone.balance && (away > 1.85 || !inVestibule(p.x, p.z))) return false;
  if (zone.shop && shopAt(p.x, p.z) !== zone.building) return false;
  const room = zone.room && roomAt[zone.building!];
  if (room && room(p.x, p.z, p.y) !== zone.room) return false;
  // The desk in Tatham answers only from its front.
  const behind = p.z < zone.z - 0.49 || away > 1.56;
  return !(zone.building === "TC" && zone.message && behind);
}
function visit(zone: Action) {
  if (zone.message) notify(zone.message);
  else if (zone.balance) showBalance();
  else if (zone.building === "LZ") orderShawarma();
  else if (zone.store) visitStore(zone.store);
  else void study(zone.building!);
}
function deskOffer(): Answer {
  let best: Action | undefined,
    closest = Infinity;
  for (const zone of game.world.actions) {
    const away = distance(zone, p);
    if (away >= closest || !inReach(zone, away)) continue;
    best = zone;
    closest = away;
  }
  if (best) return { name: best.name, run: () => visit(best) };
  return undefined;
}

function vehicleOffer(): Answer {
  const { world, traffic } = game,
    { fleet } = world;
  const car = fleet.nearest(p);
  if (car) return { name: "Drive " + car.label, run: () => drive(car) };
  if (fleet.canTake(p)) {
    const loop = traffic.beside(p, world.walls);
    if (loop)
      return { name: "Steal " + loop.label, run: () => stealTraffic(loop) };
    const town = game.early("town")?.beside(p);
    if (town)
      return { name: "Steal " + town.label, run: () => stealTown(town) };
    const taken = fleet.held(p);
    if (taken) return { name: "Steal " + taken.label, run: () => steal(taken) };
  }
  if (p.speed > 3 || p.air || p.hop || p.down) return;
  const board = boards.nearest(p, world.bikes);
  return board && rideOffer(board);
}

let icon: ReturnType<typeof iconActions>;
export function bindPrompts() {
  icon = iconActions({
    p,
    open,
    close,
    button,
    enter,
    lobbies: game.world.icon,
    study,
  });
}

function choose(): Answer {
  // Complete the reach before offering a second interaction. A player on
  // the ground gets up first.
  if (p.tap || p.down) return none;
  let offer = game.basketball.offer();
  if (offer !== undefined) return offer;
  const coffee = game.coffee.label();
  offer = cabinOffer() ?? (inCabin(p) ? none : seatOffer());
  if (offer !== undefined) return offer;
  if (coffee) return { name: coffee, run: game.coffee.interact };
  offer = readerOffer();
  if (offer) return offer;
  const now = activity();
  if (now === "car")
    return p.car!.entry ? none : { name: "Get out", run: getOut };
  // The lift owns the transition until the passenger clears the threshold.
  if (now === "lift") return none;
  offer = liftOffer();
  if (offer) return offer;
  if (now === "board") return boardExit();
  offer = gigOffer() ?? fenceOffer();
  if (offer !== undefined) return offer;
  return doorOffer() ?? icon() ?? deskOffer() ?? lotOffer() ?? vehicleOffer();
}

const waveIcon =
  '<svg viewBox="0 0 24 24"><path d="M8 13V6a1.5 1.5 0 0 1 3 0v5V4.5a1.5 1.5 0 0 1 3 0V11V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7c-3 0-4.5-1.5-6-4l-2-3.5a1.5 1.5 0 0 1 2.6-1.5L8 15"/></svg>';
// The touch button has room for one short word.
const shortNames: Record<string, string> = {
  Go: "Exit",
  Take: "Rest",
  Work: "Study",
  Pick: "Pick up",
  Hand: "Give",
};
function shortName(label: string) {
  const [verb] = label.split(" ");
  if (verb === "Get") return p.car ? "Exit" : "Off";
  return shortNames[verb] ?? verb;
}

let current: Answer, shown: string | undefined;
export function updatePrompt() {
  current = choose();
  const label = plain(current?.name ?? "");
  const use = $("use") as HTMLButtonElement;
  $("ride-action").hidden = !label;
  use.hidden = (inCabin(p) || !!p.seated) && !label;
  if (shown === label) return;
  shown = label;
  $("ride-action").lastElementChild!.textContent =
    "to " + label.charAt(0).toLowerCase() + label.slice(1);
  use.disabled = !!p.tap || (!!p.board && !label);
  const name = label
    ? shortName(label)
    : p.tap
      ? "Tap"
      : p.board
        ? "Ride"
        : "Wave";
  if (name === "Wave") use.innerHTML = waveIcon;
  else use.textContent = name;
  use.classList.toggle("available", !!label);
  use.setAttribute("aria-label", label || name);
}
// Returns false if there is nothing to do here.
export function interact() {
  if (!current || panel.open) return false;
  current.run();
  updatePrompt();
  return true;
}
