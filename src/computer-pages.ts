import type { Payment } from "./account.ts";
import type { MapPlace } from "./large-map.ts";
import type { Store } from "./types.ts";
import { readPayments } from "./account.ts";
import { studyPay } from "./economy.ts";
import { game, p } from "./game.ts";
import { censor } from "./moderation.ts";
import { funds, me, pay, signInLink } from "./my-account.ts";
import { add, dollars, plain } from "./page.ts";
import { close } from "./panel.ts";
import { distance } from "./places.ts";
import { stopName } from "./gig-names.ts";
import { siteName, studySpots } from "./study-spots.ts";
import { drawCars } from "./car-dealer.ts";
import { drawRealty } from "./realty.ts";
import { lotKind, lotTitle } from "./lots.ts";
import { carLot } from "./directory.ts";
import { drawLabel } from "./labelling.ts";
import { drawWorks } from "./waterlooworks.ts";
import { guideTo } from "./waypoint.ts";

export interface Drawn {
  root: HTMLElement;
  // False after the player leaves the page.
  live: () => boolean;
}
type Name =
  | "home"
  | "search"
  | "bank"
  | "shops"
  | "shop"
  | "study"
  | "works"
  | "label"
  | "cars"
  | "realty";
export type Visit = (name: Name, query?: string) => void;
export interface Page {
  title: string;
  address: string;
  draw: (drawn: Drawn, visit: Visit, query?: string) => void;
}
type Shop = MapPlace & { store: Store };

const metres = (place: MapPlace) => {
  const away = distance(place, p);
  return away < 1000
    ? Math.round(away) + " m"
    : (away / 1000).toFixed(1) + " km";
};
const nearest = <P extends MapPlace>(list: P[]) =>
  list.sort((a, b) => distance(a, p) - distance(b, p));
// Shops that sell something, nearest first.
const shops = () =>
  nearest(
    game.map.directory.filter(
      (place): place is Shop => !!place.store?.menu.length,
    ),
  );
const shopKey = (shop: Shop) => [shop.store.name, shop.host?.name].join(" ");
const matches = (query: string, ...texts: (string | undefined)[]) =>
  texts.some((text) => text?.toLowerCase().includes(query));

function lead(place: MapPlace) {
  close();
  guideTo(place);
}

function tile(parent: HTMLElement, shop: Shop, visit: Visit) {
  const { store, host } = shop,
    el = add(parent, "button", "tile");
  el.style.background = store.paint;
  el.style.color = store.ink;
  add(el, "strong", "", store.name);
  add(
    el,
    "span",
    "",
    [host && plain(host.name), metres(shop)].filter(Boolean).join(", "),
  );
  el.onclick = () => visit("shop", shopKey(shop));
}
function spotRow(parent: HTMLElement, spot: MapPlace) {
  const el = add(parent, "button", "entry");
  add(el, "span", "", plain(spot.name));
  add(el, "span", "far", metres(spot));
  add(el, "strong", "", dollars(studyPay));
  el.onclick = () => lead(spot);
}
function finder(
  parent: HTMLElement,
  label: string,
  submit: (text: string) => void,
  text = "",
) {
  const form = add(parent, "form", "finder"),
    input = add(form, "input");
  input.type = "search";
  input.placeholder = input.ariaLabel = label;
  input.value = text;
  input.autocomplete = "off";
  input.spellcheck = false;
  add(form, "button", "", "Search");
  form.onsubmit = (e) => {
    e.preventDefault();
    if (input.value.trim()) submit(input.value.trim());
  };
  return input;
}

const sites: [name: Name, className: string, title: string, about: string][] = [
  ["works", "works", "WaterlooWorks", "Find a co-op job"],
  ["label", "label", "Honk Data", "Label data for pay"],
  ["cars", "cars", "Honk Motors", "Buy a car"],
  ["realty", "realty", "Keystone Realty", "Buy a house or a business"],
  ["bank", "bank", "WatCard", "Balance and payments"],
  ["shops", "shops", "Waterloo Eats", "Food and shops near you"],
  ["study", "study", "Study spots", "Earn " + dollars(studyPay) + " each time"],
];
function banner(
  parent: HTMLElement,
  site: (typeof sites)[number],
  visit: Visit,
) {
  const [name, className, title, about] = site,
    el = add(parent, "button", "banner " + className);
  add(el, "strong", "", title);
  add(el, "span", "", about);
  el.onclick = () => visit(name);
}

function drawHome({ root }: Drawn, visit: Visit) {
  const head = add(root, "header");
  add(head, "h1", "", "goosefind");
  const input = finder(head, "Search goosefind", (text) =>
    visit("search", text),
  );
  input.focus();
  const body = add(root, "section"),
    banners = add(body, "div", "banners"),
    tiles = add(body, "div", "tiles");
  for (const site of sites) banner(banners, site, visit);
  for (const shop of shops().slice(0, 10)) tile(tiles, shop, visit);
}

function drawSearch({ root }: Drawn, visit: Visit, query = "") {
  const head = add(root, "header");
  add(head, "h1", "", "goosefind");
  finder(head, "Search goosefind", (text) => visit("search", text), query);
  const body = add(root, "section"),
    word = query.toLowerCase();
  const pages = sites.filter(([, , ...texts]) => matches(word, ...texts)),
    spots = studySpots().filter(({ name }) => matches(word, name)),
    stores = shops().filter(({ store, host }) =>
      matches(
        word,
        store.name,
        host?.name,
        ...store.menu.map(({ title }) => title),
      ),
    );
  if (pages.length) {
    const list = add(body, "div", "banners");
    for (const site of pages) banner(list, site, visit);
  }
  if (spots.length) {
    const list = add(body, "div", "entries");
    for (const spot of spots) spotRow(list, spot);
  }
  if (stores.length) {
    const list = add(body, "div", "tiles");
    for (const shop of stores) tile(list, shop, visit);
  }
  if (!pages.length && !spots.length && !stores.length)
    add(body, "div", "nothing", "No results for " + query);
}

function drawShops({ root }: Drawn, visit: Visit) {
  const head = add(root, "header");
  add(head, "h1", "", "Waterloo Eats");
  const list = add(add(root, "section"), "div", "tiles"),
    all = shops();
  const fill = (word: string) => {
    list.replaceChildren();
    for (const shop of all)
      if (
        matches(
          word,
          shop.store.name,
          shop.host?.name,
          ...shop.store.menu.map(({ title }) => title),
        )
      )
        tile(list, shop, visit);
  };
  const input = finder(head, "Find food or a shop", () => {});
  input.oninput = () => fill(input.value.trim().toLowerCase());
  fill("");
}

function drawShop({ root }: Drawn, visit: Visit, query?: string) {
  const shop = shops().find((other) => shopKey(other) === query);
  if (!shop) return visit("shops");
  const { store, host } = shop,
    head = add(root, "header");
  head.style.background = store.paint;
  head.style.color = store.ink;
  add(head, "h1", "", store.name);
  add(
    head,
    "span",
    "",
    [host && plain(host.name), metres(shop)].filter(Boolean).join(", "),
  );
  const body = add(root, "section"),
    menu = add(body, "dl");
  for (const { title, cost } of store.menu) {
    add(menu, "dt", "", title);
    add(menu, "dd", "", dollars(cost));
  }
  add(body, "button", "main", "Set waypoint").onclick = () => lead(shop);
}

function drawStudy({ root }: Drawn) {
  add(add(root, "header"), "h1", "", "Study spots");
  const list = add(add(root, "section"), "div", "entries");
  for (const spot of studySpots()) spotRow(list, spot);
}

function describe({ kind, item }: Payment) {
  if (kind === "opening") return "Opening balance";
  if (kind === "cheat") return "Test money";
  if (kind === "study") return "Studied at " + plain(siteName(item!));
  if (kind === "send") return "To " + censor(item!);
  if (kind === "receive") return "From " + censor(item!);
  if (kind === "coffee") return item!;
  if (kind === "payday") return "Pay from " + item;
  if (kind === "label") return "Honk Data";
  if (kind === "car")
    return carLot.find((car) => car.kind === item)?.title ?? "Car";
  if (kind === "mod") {
    const [car, part, option] = item!.split("/");
    const title = carLot.find(({ kind }) => kind === car)?.title ?? "Car";
    return title + " " + part + ", " + option.toLowerCase();
  }
  if (kind === "lot" || kind === "sell" || kind === "earnings") {
    const title = lotTitle(lotKind(item!) ?? "house");
    if (kind === "lot") return "Bought " + title.toLowerCase();
    if (kind === "sell") return "Sold " + title.toLowerCase();
    return "Earnings from " + title.toLowerCase();
  }
  if (kind === "dropoff") {
    const [gig, to] = item!.split("/");
    return (gig === "ride" ? "Uber to " : "Uber Eats to ") + stopName(to);
  }
  const cut = item?.lastIndexOf("/") ?? -1;
  return cut < 0 ? kind : item!.slice(cut + 1) + ", " + item!.slice(0, cut);
}
const dayOf = (at: number) =>
  new Date(at).toLocaleDateString([], { month: "short", day: "numeric" });

function transfer(body: HTMLElement, sent: () => void) {
  const people = game.network.contacts();
  if (!people.length) return;
  people.sort((a, b) => a.name.localeCompare(b.name));
  const form = add(body, "form", "transfer");
  add(form, "h2", "", "Send money");
  const to = add(form, "select"),
    amount = add(form, "input"),
    button = add(form, "button", "main", "Send"),
    result = add(form, "output");
  to.ariaLabel = "Player";
  for (const { name } of people) add(to, "option", "", censor(name));
  amount.inputMode = "numeric";
  amount.placeholder = amount.ariaLabel = "Dollars";
  amount.autocomplete = "off";
  amount.maxLength = 6;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const person = people[to.selectedIndex],
      dollarsSent = Number(amount.value);
    if (!person || !amount.value.trim()) return;
    button.disabled = true;
    result.textContent = "";
    const problem = await pay(person, dollarsSent);
    button.disabled = false;
    result.textContent =
      problem ?? "Sent " + dollars(dollarsSent) + " to " + censor(person.name);
    if (problem) return;
    amount.value = "";
    sent();
  };
}

function drawBank({ root, live }: Drawn) {
  const head = add(root, "header");
  add(head, "h1", "", "WatCard");
  const balance = add(head, "strong"),
    body = add(root, "section");
  const total = () =>
    (balance.textContent = funds.money === null ? "$--" : dollars(funds.money));
  total();
  if (!me.email) {
    add(
      body,
      "div",
      "nothing",
      funds.trouble ?? "Sign in to keep your money and send it to others.",
    );
    if (!funds.trouble)
      add(body, "button", "main", "Sign in with Google").onclick = () =>
        (location.href = signInLink());
    return;
  }
  const table = document.createElement("table");
  async function update() {
    const list = await readPayments();
    if (!live()) return;
    total();
    table.replaceChildren();
    if (!list) {
      add(table, "caption", "", "Your payments did not load");
      return;
    }
    for (const payment of list) {
      const row = add(table, "tr");
      add(row, "td", "", dayOf(payment.at));
      add(row, "td", "", describe(payment));
      add(
        row,
        "td",
        payment.cents > 0 ? "in" : "",
        (payment.cents > 0 ? "+" : "−") +
          dollars(Math.abs(payment.cents) / 100),
      );
      add(row, "td", "", dollars(payment.balance / 100));
    }
  }
  transfer(body, () => void update());
  body.append(table);
  void funds.refresh().then(update);
}

export const pages: Record<Name, Page> = {
  home: { title: "goosefind", address: "goosefind.info", draw: drawHome },
  search: {
    title: "goosefind",
    address: "goosefind.info/search",
    draw: drawSearch,
  },
  bank: { title: "WatCard", address: "watcard.info", draw: drawBank },
  shops: {
    title: "Waterloo Eats",
    address: "waterlooeats.info",
    draw: drawShops,
  },
  shop: {
    title: "Waterloo Eats",
    address: "waterlooeats.info",
    draw: drawShop,
  },
  works: {
    title: "WaterlooWorks",
    address: "waterlooworks.info",
    draw: drawWorks,
  },
  label: { title: "Honk Data", address: "honkdata.info", draw: drawLabel },
  cars: { title: "Honk Motors", address: "honkmotors.info", draw: drawCars },
  realty: {
    title: "Keystone Realty",
    address: "keystonerealty.info",
    draw: drawRealty,
  },
  study: { title: "Study spots", address: "studyspots.info", draw: drawStudy },
};
