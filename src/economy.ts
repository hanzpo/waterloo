import { lazeez, outlets, storefronts } from "./directory.ts";

export const startingMoney = 25;
export const firstCarry = 200;
export const maxMoney = 1e6;
export const studyPay = 5;
export const studyRest = 60000;
export const studyGap = 10000;

export const cents = (dollars: number) => Math.round(dollars * 100);

export const studySites = new Set([
  "AHS",
  "B2",
  "CMH",
  "CPH",
  "DC",
  "DWE",
  "E6",
  "FARM",
  "FNCC",
  "ICON",
  "LAZ",
  "LIB",
  "MC",
  "PI",
  "PSE",
  "SCH",
  "SH",
  "SLC",
  "STC",
  "TC",
  "WDH",
]);

const goods = new Map<string, { cost: number; bread?: number }>();
for (const { name, menu } of [
  lazeez,
  ...storefronts.map((place) => place.store!),
  ...Object.values(outlets).flat(),
])
  for (const entry of menu) goods.set(name + "/" + entry.title, entry);

export const priceOf = (store: string, item: string) =>
  goods.get(store + "/" + item)?.cost;
export const breadIn = (store: string, item: string) =>
  goods.get(store + "/" + item)?.bread ?? 0;

// Orders at this counter are paid first and collected later.
export const coffeeCounter = outlets.DC[0];
export const coffees = new Set(coffeeCounter.menu.map(({ title }) => title));

export const freeItems = new Set(["chainsaw"]);
