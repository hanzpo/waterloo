import type { GigKind } from "./gigs.ts";
import type { Action } from "./types.ts";
import { bystander } from "./bystander.ts";
import { game, p } from "./game.ts";
import { stopName } from "./gig-names.ts";
import {
  counters,
  fare,
  leastTime,
  stops,
  tipFor,
  tripLength,
} from "./gigs.ts";
import { groundY } from "./ground-height.ts";
import { funds } from "./my-account.ts";
import { $, dollars } from "./page.ts";
import { distance } from "./places.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";
import "./gig-card.css";

export interface Offer {
  kind: GigKind;
  from: string;
  to: string;
  metres: number;
  pay: number;
}
interface Gig extends Offer {
  who: string;
  // The server knows about the trip: the rider got in, or the food is here.
  started: boolean;
  begun: number;
  due: number;
  stars: number;
  late: number;
  dents: string;
  // Since when the rider stands beside a car without its driver.
  alone: number;
}

const names =
  "Alex Sam Jordan Priya Wei Noor Robin Chidi Mina Taylor Arjun Yuki Casey Fatima Leo Quinn".split(
    " ",
  );
const offerCount = 4,
  offerTime = 60000,
  boardingRange = 15,
  standingSpeed = 0.4,
  jump = 60,
  longWait = 60000,
  pause = 5000;
const pick = <V>(list: V[]) => list[Math.floor(Math.random() * list.length)];
export const gigNames: Record<GigKind, string> = {
  ride: "Uber",
  food: "Uber Eats",
};
export const startName = ({ kind, from }: Offer) =>
  kind === "ride" ? stopName(from) : from.slice(from.indexOf("/") + 1);

const people = [bystander(), bystander()];
let person = people[0],
  gig: Gig | null = null,
  // The kind of work that goes on after each trip.
  shift: GigKind | null = null,
  nextAt = 0,
  boarding = false,
  busy = false,
  last = { x: 0, z: 0 },
  listed: { kind: GigKind; at: number; x: number; z: number; list: Offer[] };

export const onShift = () => shift;
export const currentGig = () => gig;

// Trips that start near the player.
function makeOffers(kind: GigKind) {
  const starts: [string, { x: number; z: number }][] =
    kind === "ride"
      ? [...stops].map(([id, { car }]) => [id, car])
      : [...counters];
  const near = starts
    .map(([id, at]) => ({ id, away: distance(at, p) }))
    .sort((a, b) => a.away - b.away)
    .slice(0, kind === "ride" ? 10 : 16);
  const list: Offer[] = [];
  for (let i = 0; i < 200 && list.length < offerCount; i++) {
    const from = pick(near).id,
      to = pick([...stops.keys()]),
      metres = tripLength(kind, from, to);
    if (
      metres === undefined ||
      list.some((o) => o.from === from || o.to === to)
    )
      continue;
    const [low, high] = kind === "ride" ? [300, 1900] : [150, 1100];
    if (metres < low || metres > high) continue;
    list.push({ kind, from, to, metres, pay: fare(kind, metres) });
  }
  return list;
}
export function offers(kind: GigKind) {
  const now = performance.now();
  if (
    listed?.kind !== kind ||
    now - listed.at > offerTime ||
    distance(listed, p) > 200
  )
    listed = { kind, at: now, x: p.x, z: p.z, list: makeOffers(kind) };
  return listed.list;
}

function lead(name: string, at: { x: number; z: number; y?: number }) {
  game.map.guide({
    id: "gig-stop",
    name,
    x: at.x,
    z: at.z,
    y: at.y ?? groundY(at.x, at.z),
    pin: true,
    quiet: true,
  });
}
const counterOf = (from: string): Action | undefined =>
  game.world.actions.find(
    ({ building, store, coffee }) =>
      !coffee &&
      (store ? building + "/" + store.name === from : from === lazeezKey) &&
      (store || building === "LZ"),
  );
const lazeezKey = [...counters.keys()].find((key) => key.startsWith("LZ/"));

export function take(offer: Offer) {
  listed = undefined!;
  shift = offer.kind;
  nextAt = 0;
  gig = {
    ...offer,
    who: pick(names),
    started: false,
    begun: 0,
    due: 0,
    stars: 5,
    late: 0,
    dents: "",
    alone: 0,
  };
  boarding = false;
  person = people[1 - people.indexOf(person)];
  if (offer.kind === "ride") {
    const { kerb, car } = stops.get(offer.from)!;
    person.appear(kerb, car);
    lead("Pickup", car);
  } else {
    const zone = counterOf(offer.from),
      at = counters.get(offer.from)!;
    person.leave();
    lead(startName(offer), {
      ...at,
      ...(typeof zone?.y === "number" && { y: zone.y }),
    });
  }
  tone(740, 0.12, 0.03);
  drawCard();
}

// Ends the trip and the shift.
export function stopWork(reason?: string) {
  if (gig) {
    if (person.car) person.getOut();
    else person.stop();
  }
  gig = shift = null;
  nextAt = 0;
  boarding = false;
  p.bag = false;
  game.map.endGig();
  drawCard();
  if (reason) notify(reason, 3500);
}

// A short cut to black hides the moment at the passenger's door.
const dip = () =>
  $("game").animate([{ opacity: 0.1 }, { opacity: 1 }], {
    duration: 250,
    easing: "ease-out",
  });

async function start() {
  const now = gig!,
    { kind, from, to, metres } = now;
  now.started = true;
  now.begun = performance.now();
  now.due = now.begun + 45000 + metres * (kind === "ride" ? 190 : 260);
  now.dents = String(p.car?.dents);
  const { car, door } = stops.get(to)!;
  if (kind === "food") person.appear(door, p);
  lead(stopName(to), kind === "ride" ? car : door);
  drawCard();
  const error = await funds.pickup(kind, from, to);
  if (error && gig === now) stopWork(error);
}

async function finish() {
  const done = gig!,
    tip = tipFor(done.pay, done.stars);
  busy = true;
  gig = null;
  boarding = false;
  p.bag = false;
  nextAt = performance.now() + pause;
  game.map.endGig();
  drawCard();
  const error = await funds.dropoff(done.stars);
  busy = false;
  if (error) return notify(error);
  tone(880, 0.2, 0.03);
  notify(
    "You earned " +
      dollars(done.pay + tip) +
      (tip ? " with a " + dollars(tip) + " tip" : ""),
    3500,
  );
}

const parkedNear = (at: { x: number; y: number; z: number }) =>
  !!p.car &&
  !p.car.entry &&
  Math.abs(p.car.velocity) < standingSpeed &&
  Math.abs(p.car.y - at.y) < 2.5 &&
  distance(p.car, at) < boardingRange;

function tickRide(now: Gig) {
  const { me } = person;
  if (person.car) {
    const { car, kerb } = stops.get(now.to)!,
      dents = String(p.car!.dents);
    if (dents !== now.dents) {
      now.dents = dents;
      now.stars = Math.max(1, now.stars - 1);
    }
    const early = performance.now() - now.begun < leastTime(now.metres) + 500;
    if (early || !parkedNear({ ...car, y: groundY(car.x, car.z) })) return;
    dip();
    person.getOut();
    person.walkFrom(p.car!, kerb);
    tone(117, 0.12, 0.049, "triangle");
    void finish();
    return;
  }
  if (!parkedNear(me)) {
    if (boarding) person.stop();
    boarding = false;
    if (p.car && distance(p.car, me) < 45) {
      person.face(p.car);
      person.wave();
    }
  } else if (!boarding) {
    boarding = true;
    person.walkToCar(p.car!);
  } else if (!person.walking) {
    boarding = false;
    dip();
    person.sitIn(p.car!);
    tone(117, 0.12, 0.049, "triangle");
    if (now.started) {
      now.dents = String(p.car!.dents);
      lead(stopName(now.to), stops.get(now.to)!.car);
    } else void start();
  }
  if (!now.started || person.car) return;
  const time = performance.now();
  if (p.car || !now.alone) now.alone = time;
  else if (time - now.alone > longWait)
    stopWork(now.who + " found another ride");
}

function tickFood(now: Gig) {
  if (!now.started) return;
  if (distance(person.me, p) < 12) {
    person.face(p);
    person.wave();
  }
}

function tickLate(now: Gig) {
  const over = performance.now() - now.due;
  if (!now.started || over < now.late * 30000) return;
  now.late++;
  now.stars = Math.max(1, now.stars - 1);
}

// Runs ten times each second, with the rest of the screen text.
export function tickGig() {
  const moved = distance(last, p);
  last = { x: p.x, z: p.z };
  if (gig?.started && moved > jump)
    stopWork(
      gig.kind === "ride"
        ? gig.who + " missed the ride"
        : "The order did not arrive",
    );
  if (gig) {
    tickLate(gig);
    if (gig.kind === "ride") tickRide(gig);
    else tickFood(gig);
  } else if (shift && !busy && nextAt && performance.now() > nextAt) {
    const [next] = makeOffers(shift);
    if (next) take(next);
    else stopWork();
  }
  drawCard();
}

// Runs each frame, after the cars have moved.
export function moveGig(dt: number) {
  if (gig && person.car && person.car !== p.car) {
    // The driver got out or lost the car, so the rider gets out as well.
    person.getOut();
    gig.alone = 0;
    lead(gig.who, person.me);
  }
  for (const one of people) one.tick(dt);
}

// What the player can do here with F for the gig.
export function gigOffer() {
  if (gig?.kind !== "food" || busy || p.car || p.board) return;
  if (!gig.started) {
    const at = counters.get(gig.from)!,
      zone = counterOf(gig.from),
      y = zone?.y ?? groundY(at.x, at.z);
    if (distance(at, p) > 2.4 || Math.abs(y - p.y) > 1.9) return;
    return {
      name: "Pick up order",
      run() {
        p.bag = true;
        tone(523, 0.12, 0.035);
        void start();
      },
    };
  }
  const { me } = person;
  if (distance(me, p) > 2.4 || Math.abs(me.y - p.y) > 1.9) return;
  return {
    name: "Hand over order",
    run() {
      person.wave(1.5);
      void finish();
    },
  };
}

let card: HTMLElement | undefined,
  drawn = "";
const star =
  '<svg viewBox="0 0 24 24"><path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4l-5.5 2.9 1-6.2L3 9.7l6.2-.9Z"/></svg>';
function task(now: Gig) {
  if (now.kind === "food")
    return now.started
      ? "Take order to " + now.who + " at " + stopName(now.to)
      : "Get order at " + startName(now);
  if (person.car) return "Take " + now.who + " to " + stopName(now.to);
  if (!p.car) return "Get in a car";
  return "Pick up " + now.who + " at " + stopName(now.from);
}
function drawCard() {
  let text = "",
    time = "",
    stars = 0;
  if (gig) {
    text = task(gig);
    stars = gig.stars;
    if (gig.started) {
      const left = Math.ceil(Math.max(0, gig.due - performance.now()) / 1000);
      time = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
    }
  }
  const next = [text, time, stars].join("|");
  if (next === drawn) return;
  drawn = next;
  if (!card) {
    card = document.createElement("section");
    card.id = "gig";
    card.innerHTML =
      "<strong></strong><p></p><div><b></b><time></time><span></span></div>";
    card.querySelector("span")!.innerHTML = star.repeat(5);
    $("hud").append(card);
  }
  card.hidden = !gig;
  if (!gig) return;
  card.querySelector("strong")!.textContent = gigNames[gig.kind];
  card.querySelector("p")!.textContent = text;
  card.querySelector("b")!.textContent = dollars(gig.pay);
  card.querySelector("time")!.textContent = time;
  card
    .querySelectorAll("svg")
    .forEach((el, i) => el.classList.toggle("on", i < stars));
}
