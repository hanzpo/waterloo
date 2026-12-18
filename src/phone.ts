import type { Item, Screen } from "./handset.ts";
import type { Contact } from "./multiplayer.ts";
import type { Thread } from "./texts.ts";
import { openComputer } from "./computer.ts";
import { activity, game, p } from "./game.ts";
import type { GigKind } from "./gigs.ts";
import {
  currentGig,
  gigNames,
  offers,
  onShift,
  startName,
  stopWork,
  take,
} from "./gig-work.ts";
import { handset } from "./handset.ts";
import { saveProgress, settings, showMap } from "./menus.ts";
import { summonBike, summonCar } from "./summon.ts";
import { ownedCars } from "./car-dealer.ts";
import { carLot } from "./directory.ts";
import { stopName } from "./gig-names.ts";
import { censor } from "./moderation.ts";
import { funds, me, pay } from "./my-account.ts";
import { $, dollars } from "./page.ts";
import { distance } from "./places.ts";
import { chatLimit } from "./session.ts";
import {
  addLine,
  block,
  isBlocked,
  phoneSettings,
  savePhone,
  threads,
  threadWith,
  unread,
} from "./texts.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";
import { guideTo } from "./waypoint.ts";

type Person = Pick<Contact, "id" | "name">;

const picture = (paths: string) => `<svg viewBox="0 0 24 24">${paths}</svg>`;

const find = ({ id, name }: Person) => game.network.contact(id, name);
const here = (id: number, name: string) =>
  game.network.contact(id, name)?.id === id;
const threadOf = ({ id, name }: Person) => threadWith(id, name, here);

function conversation(thread: Thread): Screen {
  return {
    title: censor(thread.name),
    lines() {
      thread.unread = 0;
      return thread.lines.map(({ text, mine }) => ({
        text: mine ? text : censor(text),
        mine: !!mine,
      }));
    },
    field: {
      label: "Text",
      limit: chatLimit,
      submit(text) {
        const problem = game.network.text(thread.id, thread.name, text);
        if (problem) notify(problem);
        else addLine(thread, { text, mine: true });
        return !problem;
      },
    },
  };
}

const payment = (person: Person): Screen => ({
  title: "Send money",
  lines: () => [
    { text: "To " + censor(person.name) },
    { text: "You have " + dollars(funds.money ?? 0) },
  ],
  field: {
    label: "Dollars",
    limit: 6,
    numeric: true,
    submit(text) {
      const amount = Number(text);
      phone.back();
      void pay(person, amount).then((problem) =>
        notify(
          problem ?? "Sent " + dollars(amount) + " to " + censor(person.name),
        ),
      );
      return true;
    },
  },
});

function offerMoney(person: Person) {
  if (me.email) return phone.show(payment(person));
  phone.close();
  saveProgress();
}

const contact = (person: Person): Screen => ({
  title: censor(person.name),
  items() {
    const now = find(person),
      blocked = isBlocked(person.name);
    const items: Item[] = [];
    if (now)
      items.push(
        {
          label: "Text",
          run: () => phone.show(conversation(threadOf(now))),
        },
        { label: "Send money", run: () => offerMoney(now) },
        {
          label: "Set waypoint",
          note: Math.round(distance(now, p)) + " m",
          run() {
            guideTo({
              ...now,
              id: "player-" + now.id,
              name: censor(now.name),
              pin: true,
            });
            phone.close();
          },
        },
      );
    items.push({
      label: blocked ? "Unblock texts" : "Block texts",
      run() {
        block(person.name, !blocked);
        phone.draw();
      },
    });
    return items;
  },
});

const contacts: Screen = {
  title: "Contacts",
  items: () =>
    game.network
      .contacts()
      .sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id)
      .map((person) => ({
        label: censor(person.name),
        run: () => phone.show(contact(person)),
      })),
  empty: () =>
    game.network.online() ? "Nobody else is here" : "Not connected",
};

const texts: Screen = {
  title: "Texts",
  items: () => [
    { label: "New text", run: () => phone.show(contacts) },
    ...threads
      .filter((thread) => thread.lines.length)
      .map((thread) => ({
        label: censor(thread.name),
        badge: thread.unread,
        run: () => phone.show(conversation(thread)),
      })),
  ],
};

const trips = (kind: GigKind): Screen => ({
  title: gigNames[kind],
  items: () =>
    onShift() === kind
      ? [
          {
            label: currentGig() ? "Cancel trip" : "Stop work",
            run() {
              stopWork();
              phone.draw();
            },
          },
        ]
      : offers(kind).map((offer) => ({
          label: startName(offer),
          about: "to " + stopName(offer.to),
          note: dollars(offer.pay),
          run() {
            if (onShift()) stopWork();
            take(offer);
            phone.close();
          },
        })),
  empty: () => "No trips near you",
});
const gigs: Screen = {
  title: "Side gigs",
  items: () => [
    { label: gigNames.ride, run: () => phone.show(trips("ride")) },
    { label: gigNames.food, run: () => phone.show(trips("food")) },
    { label: "Data annotation", run: leave(() => openComputer("label")) },
  ],
};

const vehicles: Screen = {
  title: "Vehicles",
  items() {
    const owned = ownedCars();
    return [
      ...carLot
        .filter(({ kind }) => owned.includes(kind))
        .map(({ kind, title }) => ({
          label: "Bring my " + title.toLowerCase(),
          run: leave(() => void summonCar(kind)),
        })),
      { label: "Bring my bike", run: leave(summonBike) },
      { label: "Buy a car", run: leave(() => openComputer("cars")) },
    ];
  },
};

const options: Screen = {
  title: "Settings",
  items: () => [
    {
      label: "Text alerts",
      note: phoneSettings.alerts ? "On" : "Off",
      run() {
        savePhone({ alerts: !phoneSettings.alerts });
        phone.draw();
      },
    },
    { label: "Game settings", run: leave(settings) },
  ],
};

// These apps fill the whole screen, so the phone goes away first.
function leave(open: () => void) {
  return () => {
    phone.close();
    open();
  };
}

const home: Screen = {
  title: "Phone",
  grid: true,
  items: () => [
    {
      label: "Texts",
      colour: "#2f9e4f",
      icon: picture('<path d="M4 5h16v11H10l-5 4v-4H4Z"/>'),
      badge: unread(),
      run: () => phone.show(texts),
    },
    {
      label: "Contacts",
      colour: "#a5683a",
      icon: picture(
        '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0Z"/>',
      ),
      run: () => phone.show(contacts),
    },
    {
      label: "Map",
      colour: "#c8473c",
      icon: picture(
        '<path d="M12 21c-4-5-6-8-6-11a6 6 0 0 1 12 0c0 3-2 6-6 11Z"/><circle cx="12" cy="10" r="2"/>',
      ),
      run: leave(showMap),
    },
    {
      label: "Bank",
      colour: "#6a4a9c",
      icon: picture('<path d="M3 6h18v12H3ZM3 10h18M6 14.5h4"/>'),
      run: leave(() => openComputer("bank")),
    },
    {
      label: "WaterlooWorks",
      colour: "#1b1b1b",
      icon: picture(
        '<path d="M3 8h18v12H3ZM9 8V5h6v3M3 13h18M12 12v3" stroke="#fed34c"/>',
      ),
      run: leave(() => openComputer("works")),
    },
    {
      label: "Side gigs",
      colour: "#20694a",
      icon: picture(
        '<path d="M4 16v-4l2-5h12l2 5v4ZM4 12h16"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>',
      ),
      run: () => phone.show(gigs),
    },
    {
      label: "Vehicles",
      colour: "#c26a1f",
      icon: picture(
        '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/>',
      ),
      run: () => phone.show(vehicles),
    },
    {
      label: "Internet",
      colour: "#2878b8",
      icon: picture(
        '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18"/>',
      ),
      run: leave(() => openComputer("home")),
    },
    {
      label: "Settings",
      colour: "#59636b",
      icon: picture(
        '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',
      ),
      run: () => phone.show(options),
    },
  ],
};

const busy = new Set(["train", "bus", "car", "board"]);
const inVehicle = () => busy.has(activity());
export const phone = handset($("hud"), home, {
  allowed: () => !inVehicle() && activity() !== "down",
  online: () => game.network.online(),
  vehicle: inVehicle,
});

export function hearText(id: number, name: string, text: string) {
  if (isBlocked(name)) return;
  const thread = threadOf({ id, name });
  addLine(thread, { text });
  thread.unread++;
  if (phone.shown) phone.draw();
  if (!thread.unread || !phoneSettings.alerts) return;
  tone(880, 0.12, 0.03);
  notify("Text from " + censor(name));
}
export const missText = (name: string) =>
  notify("Your text did not reach " + censor(name));
export function getPaid(name: string, amount: number) {
  void funds.refresh();
  tone(988, 0.2, 0.03);
  notify((censor(name) || "Someone") + " sent you " + dollars(amount));
}
