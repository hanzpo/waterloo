import { validLook, type Look } from "./appearance.ts";
import {
  breadIn,
  cents,
  coffeeCounter,
  coffees,
  firstCarry,
  freeItems,
  maxMoney,
  priceOf,
  startingMoney,
  studyGap,
  studyPay,
  studyRest,
  studySites,
} from "./economy.ts";
import type { Application, WorkTerm } from "./coop.ts";
import type { Trip } from "./gigs.ts";
import { carLot, carMods } from "./directory.ts";
import {
  applyLimit,
  cycleGap,
  employerRank,
  interviewLength,
  interviewTime,
  jobs,
  matchJob,
  payStub,
} from "./coop.ts";
import {
  fare,
  labelLimit,
  labelPay,
  labelRest,
  leastTime,
  tipFor,
  tripLength,
} from "./gigs.ts";
import { cleanName } from "./session.ts";
import type { Deed, Listing } from "./property.ts";
import {
  businessLimit,
  earnings,
  homeLimit,
  listings,
  resale,
} from "./property.ts";

export interface AccountProfile {
  name: string;
  look: Look | null;
  money: number;
  at: number;
  studied?: Record<string, number>;
  bread?: number;
  coffee?: string;
  items?: string[];
  applied?: Record<string, Application>;
  term?: WorkTerm;
  // When the last job cycle ended.
  cycle?: number;
  trip?: Trip;
  labelled?: number;
  cars?: string[];
  // The choice for each part of carMods, for each car kind.
  mods?: Record<string, number[]>;
  // Houses, shops and offices, by lot.
  lots?: Record<string, Deed>;
}

// What the browser sends. It names what the player did, never a price.
export interface AccountRequest {
  action?: string;
  id?: string;
  name?: string;
  look?: Look | null;
  money?: number | string | null | undefined;
  site?: string;
  store?: string;
  item?: string;
  room?: string;
  to?: number;
  payee?: string;
  amount?: number;
  job?: string;
  score?: number;
  ranks?: Record<string, number>;
  kind?: string;
  from?: string;
  dropoff?: string;
  stars?: number;
  count?: number;
}

export interface Payment {
  at: number;
  kind: string;
  item: string | null;
  cents: number;
  balance: number;
}

export interface AccountAnswer {
  signedIn: boolean;
  email?: string;
  admin?: boolean;
  profile?: AccountProfile | null;
}

type Details = {
  site: string;
  store: string;
  item: string;
  payee: string;
  amount: number;
  job: string;
  score: number;
  ranks: Record<string, unknown>;
  kind: string;
  from: string;
  dropoff: string;
  stars: number;
  count: number;
};
type Outcome =
  | { profile: AccountProfile; item?: string; error?: undefined }
  | { error: string; profile?: undefined; item?: undefined };

// A new account keeps what the guest had, up to a limit. After that the
// browser can only change the name and the look.
export function settle(
  saved: AccountProfile | null,
  input: AccountRequest,
  now: number,
): AccountProfile {
  const name = cleanName(input?.name) || saved?.name || "";
  const look = validLook(input?.look) ? input.look : (saved?.look ?? null);
  if (saved) return { ...saved, name, look, at: now };
  const carried = Number(input?.money ?? startingMoney);
  const money =
    carried >= 0 ? cents(Math.min(carried, firstCarry)) / 100 : startingMoney;
  return { name, look, money, at: now };
}

function study(
  profile: AccountProfile,
  { site }: Details,
  now: number,
): Outcome {
  if (!studySites.has(site)) return { error: "You cannot study here" };
  const here = profile.studied?.[site] ?? -Infinity;
  const last = Math.max(-Infinity, ...Object.values(profile.studied ?? {}));
  if (now - here < studyRest || now - last < studyGap)
    return { error: "Take a break and come back in a minute" };
  return {
    profile: {
      ...profile,
      studied: { ...profile.studied, [site]: now },
      money: Math.min(maxMoney, cents(profile.money + studyPay) / 100),
    },
    item: site,
  };
}

const tooPoor = "Not enough money. Study in a building to earn $5.";

function order(
  profile: AccountProfile,
  { store, item }: Pick<Details, "store" | "item">,
): Outcome {
  const cost = priceOf(store, item);
  if (cost === undefined) return { error: "That item is not for sale" };
  const left = cents(profile.money) - cents(cost);
  if (left < 0) return { error: tooPoor };
  const bread = breadIn(store, item);
  return {
    profile: {
      ...profile,
      money: left / 100,
      ...(bread && { bread: (profile.bread ?? 0) + bread }),
    },
    item: store + "/" + item,
  };
}

function coffee(profile: AccountProfile, { item }: Details): Outcome {
  if (!coffees.has(item)) return { error: "That item is not for sale" };
  if (coffees.has(profile.coffee!))
    return { error: "Pick up your last order first" };
  const paid = order(profile, { store: coffeeCounter.name, item });
  if (!paid.profile) return paid;
  return { ...paid, profile: { ...paid.profile, coffee: item } };
}

function collect(profile: AccountProfile): Outcome {
  const { coffee: item, ...rest } = profile;
  if (!item) return { error: "You already picked up that order" };
  return { profile: rest, item };
}

function feed(profile: AccountProfile): Outcome {
  if (!profile.bread) return { error: "You have no bread left" };
  return { profile: { ...profile, bread: profile.bread - 1 } };
}

function take(profile: AccountProfile, { item }: Details): Outcome {
  if (!freeItems.has(item)) return { error: "You cannot take that" };
  const items = profile.items ?? [];
  if (items.includes(item)) return { profile };
  return { profile: { ...profile, items: [...items, item] }, item };
}

function send(profile: AccountProfile, { payee, amount }: Details): Outcome {
  if (!Number.isInteger(amount) || amount < 1)
    return { error: "Send a whole number of dollars" };
  const left = cents(profile.money) - cents(amount);
  if (left < 0) return { error: tooPoor };
  return { profile: { ...profile, money: left / 100 }, item: payee };
}

const earn = (profile: AccountProfile, dollars: number) =>
  Math.min(maxMoney, cents(profile.money + dollars) / 100);

function apply(
  profile: AccountProfile,
  { job }: Details,
  now: number,
): Outcome {
  const { applied = {}, term } = profile;
  if (!jobs.has(job)) return { error: "That job is not posted" };
  if (term && !term.done)
    return { error: "You already have a job for this work term" };
  if (now - (profile.cycle ?? 0) < cycleGap)
    return { error: "The next job cycle is not open yet" };
  if (Object.hasOwn(applied, job)) return { error: "You already applied" };
  if (Object.keys(applied).length >= applyLimit)
    return { error: "You can apply to " + applyLimit + " jobs each cycle" };
  return {
    profile: { ...profile, applied: { ...applied, [job]: { at: now } } },
    item: job,
  };
}

function interview(
  profile: AccountProfile,
  { job, score }: Details,
  now: number,
): Outcome {
  const { applied = {} } = profile,
    entry = Object.hasOwn(applied, job) ? applied[job] : undefined;
  if (!entry || entry.score !== undefined)
    return { error: "You have no interview for that job" };
  if (
    !Number.isInteger(score) ||
    score < 0 ||
    score > interviewLength ||
    now - entry.at < interviewTime
  )
    return { error: "That interview did not count" };
  return {
    profile: {
      ...profile,
      applied: {
        ...applied,
        [job]: {
          ...entry,
          score,
          rank: employerRank(score, jobs.get(job)!, Math.random()),
        },
      },
    },
    item: job,
  };
}

function buyCar(profile: AccountProfile, { item }: Details): Outcome {
  const car = carLot.find(({ kind }) => kind === item);
  if (!car) return { error: "That car is not for sale" };
  if (profile.cars?.includes(car.kind))
    return { error: "You already own this car" };
  const left = cents(profile.money) - cents(car.cost);
  if (left < 0) return { error: "Not enough money" };
  return {
    profile: {
      ...profile,
      money: left / 100,
      cars: [...(profile.cars ?? []), car.kind],
    },
    item: car.kind,
  };
}

// Changes one part of a car. Paying for a car you do not own changes nothing
// in the world, so only the price is checked.
function modCar(
  profile: AccountProfile,
  { kind, item, count }: Details,
): Outcome {
  if (!carLot.some((car) => car.kind === kind))
    return { error: "That car is not for sale" };
  const index = carMods.findIndex(({ part }) => part === item),
    option = carMods[index]?.options[count];
  if (!option || !Number.isInteger(count))
    return { error: "That part is not for sale" };
  const style = carMods.map((_, i) => profile.mods?.[kind]?.[i] ?? 0);
  if (style[index] === count) return { error: "Your car already has this" };
  const left = cents(profile.money) - cents(option.cost);
  if (left < 0) return { error: "Not enough money" };
  style[index] = count;
  return {
    profile: {
      ...profile,
      money: left / 100,
      mods: { ...profile.mods, [kind]: style },
    },
    item: [kind, item, option.name].join("/"),
  };
}

type Find = (id: string) => Listing | undefined;

function buyLot(
  profile: AccountProfile,
  { item }: Details,
  now: number,
  find: Find,
): Outcome {
  const listing = typeof item === "string" ? find(item) : undefined;
  if (!listing) return { error: "That is not for sale" };
  const lots = profile.lots ?? {};
  if (Object.hasOwn(lots, item)) return { error: "You already own this" };
  const owned = Object.values(lots).filter((d) => d.use === listing.use);
  if (listing.use === "home" && owned.length >= homeLimit)
    return { error: "You can own " + homeLimit + " homes" };
  if (listing.use === "business" && owned.length >= businessLimit)
    return { error: "You can own " + businessLimit + " businesses" };
  const left = cents(profile.money) - cents(listing.price);
  if (left < 0) return { error: "Not enough money" };
  const deed: Deed = { use: listing.use, price: listing.price, at: now };
  return {
    profile: { ...profile, money: left / 100, lots: { ...lots, [item]: deed } },
    item,
  };
}

// A sale pays part of the price back, and what a business earned.
function sellLot(
  profile: AccountProfile,
  { item }: Details,
  now: number,
): Outcome {
  const lots = profile.lots ?? {};
  if (typeof item !== "string" || !Object.hasOwn(lots, item))
    return { error: "You do not own this" };
  const { [item]: deed, ...rest } = lots;
  if (!deed) return { error: "You do not own this" };
  const back = Math.round(deed.price * resale);
  const earned = deed.use === "business" ? earnings(deed, now) : 0;
  return {
    profile: { ...profile, money: earn(profile, back + earned), lots: rest },
    item,
  };
}

function collectEarnings(
  profile: AccountProfile,
  { item }: Details,
  now: number,
): Outcome {
  const lots = profile.lots ?? {},
    deed = Object.hasOwn(lots, item) ? lots[item] : undefined;
  if (deed?.use !== "business")
    return { error: "You do not own this business" };
  const amount = earnings(deed, now);
  if (amount < 1) return { error: "Nothing to collect yet" };
  return {
    profile: {
      ...profile,
      money: earn(profile, amount),
      lots: { ...lots, [item]: { ...deed, collected: now } },
    },
    item,
  };
}

// The CHEAT setting gives a local test account all of this on each load.
export function everything(profile: AccountProfile): AccountProfile {
  const { cycle: _, ...rest } = profile;
  return {
    ...rest,
    money: maxMoney,
    bread: Math.max(profile.bread ?? 0, 50),
    items: [...new Set([...(profile.items ?? []), ...freeItems])],
    cars: carLot.map(({ kind }) => kind),
  };
}

// Ends the cycle, with a job or without one.
function rank(
  profile: AccountProfile,
  { ranks }: Details,
  now: number,
): Outcome {
  const { applied = {}, term: _, ...rest } = profile;
  if (!Object.values(applied).some(({ score }) => score !== undefined))
    return { error: "Do an interview first" };
  const job = matchJob(applied, Object(ranks), Math.random);
  return {
    profile: {
      ...rest,
      cycle: now,
      ...(job && { term: { job, at: now } }),
    },
    ...(job && { item: job }),
  };
}

// The whole work term passes at once and pays what is left after costs.
function payday(profile: AccountProfile): Outcome {
  const { term } = profile;
  if (!term || term.done) return { error: "You have no work term to start" };
  const job = jobs.get(term.job)!;
  return {
    profile: {
      ...profile,
      money: earn(profile, payStub(job).net),
      term: { ...term, done: true },
    },
    item: job.org,
  };
}

function startTrip(
  profile: AccountProfile,
  { kind, from, dropoff: to }: Details,
  now: number,
): Outcome {
  if (tripLength(kind, from, to) === undefined)
    return { error: "That trip is not available" };
  return {
    profile: {
      ...profile,
      trip: { kind: kind as Trip["kind"], from, to, at: now },
    },
    item: from,
  };
}

function endTrip(
  profile: AccountProfile,
  { stars }: Details,
  now: number,
): Outcome {
  const { trip, ...rest } = profile,
    metres = trip && tripLength(trip.kind, trip.from, trip.to);
  if (!trip || metres === undefined) return { error: "You have no trip" };
  if (!Number.isInteger(stars) || stars < 1 || stars > 5)
    return { error: "That trip did not count" };
  if (now - trip.at < leastTime(metres))
    return { error: "That trip was too fast to count" };
  const pay = fare(trip.kind, metres);
  return {
    profile: { ...rest, money: earn(profile, pay + tipFor(pay, stars)) },
    item: trip.kind + "/" + trip.to,
  };
}

function label(
  profile: AccountProfile,
  { count }: Details,
  now: number,
): Outcome {
  if (!Number.isInteger(count) || count < 1 || count > labelLimit)
    return { error: "That batch did not count" };
  if (now - (profile.labelled ?? -Infinity) < labelRest)
    return { error: "The next batch is not ready yet" };
  return {
    profile: {
      ...profile,
      labelled: now,
      money: earn(profile, count * labelPay),
    },
  };
}

const actions = new Map<
  string,
  (profile: AccountProfile, input: Details, now: number, find: Find) => Outcome
>([
  ["study", study],
  ["order", order],
  ["coffee", coffee],
  ["collect", collect],
  ["feed", feed],
  ["take", take],
  ["send", send],
  ["apply", apply],
  ["interview", interview],
  ["rank", rank],
  ["payday", payday],
  ["car", buyCar],
  ["mod", modCar],
  ["pickup", startTrip],
  ["dropoff", endTrip],
  ["label", label],
  ["lot", buyLot],
  ["sell", sellLot],
  ["earnings", collectEarnings],
]);

// The only way money moves. The server runs it for accounts and the browser
// runs it for guests. An entry describes the change for the payment record.
export function updateAccount(
  saved: AccountProfile | null,
  input: AccountRequest,
  now: number,
  find: Find = (id) => listings.get(id),
):
  | {
      profile: AccountProfile;
      entry?: { kind: string; item: string | null; cents: number };
      error?: undefined;
    }
  | { error: string; profile?: undefined; entry?: undefined } {
  if (!input?.action) return { profile: settle(saved, input, now) };
  const act = actions.get(input.action);
  if (!act) return { error: "Unknown transaction" };
  const before = saved ?? settle(null, {}, now);
  const {
    profile,
    item = null,
    error,
  } = act(before, input as Details, now, find);
  if (!profile) return { error };
  if (profile === before) return { profile };
  return {
    profile,
    entry: {
      kind: input.action,
      item,
      cents: cents(profile.money) - cents(before.money),
    },
  };
}

// The other half of "send". Only the server may run it, so it is not an action
// that a browser can name.
export function receiveMoney(
  saved: AccountProfile | null,
  from: string,
  amount: number,
  now: number,
) {
  const before = saved ?? settle(null, {}, now);
  const total = cents(before.money) + cents(amount);
  return {
    profile: { ...before, money: total / 100 },
    entry: { kind: "receive", item: from, cents: cents(amount) },
  };
}

export async function readPayments(): Promise<Payment[] | null> {
  try {
    const r = await fetch("/account/payments", {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

const signedOut = "You are signed out. Sign in to save your progress.";
const notAnswering = "Your account is not answering. Try again soon.";

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

// Null means the account did not answer. Only the server can say that the
// player is signed out.
async function readAccount(waits: number[]): Promise<AccountAnswer | null> {
  for (const wait of waits) {
    try {
      const r = await fetch("/account", {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      });
      if (r.ok) return await r.json();
    } catch {}
    if (wait) await pause(wait);
  }
  return null;
}

export const loadAccount = () => readAccount([400, 1200, 0]);

export async function awaitAccount() {
  for (;;) {
    await pause(10000);
    const account = await readAccount([0]);
    if (account) return account;
  }
}

type AccountReply = AccountProfile & {
  profile?: AccountProfile;
  error?: string;
};

// Asks until the account answers. Retries reuse the request id, so a lost
// reply never pays or charges twice.
async function post(
  input: AccountRequest,
  late: () => void,
): Promise<{
  status: number;
  saved: AccountReply;
}> {
  const body = JSON.stringify(input);
  for (let tries = 1; ; tries++) {
    try {
      const r = await fetch("/account", {
        method: "POST",
        body,
        keepalive: true,
        signal: AbortSignal.timeout(8000),
        headers: { "content-type": "application/json" },
      });
      if (r.status === 200)
        return { status: 200, saved: (await r.json()) as AccountReply };
      if (r.status < 500)
        return {
          status: r.status,
          saved: (await r.json().catch(() => ({}))) as AccountReply,
        };
    } catch {}
    if (tries === 3) late();
    await pause(Math.min(15000, 200 * 3 ** tries));
  }
}

// Until the account answers there is no balance, and nothing can be earned
// or spent.
export function wallet(
  display: (held: {
    money: number | null;
    bread: number;
    items: string[];
  }) => void,
  expired: () => boolean,
  notify: (msg: string, time?: number) => void,
) {
  let account: AccountAnswer | null = null,
    profile: AccountProfile | null = null,
    opening = false,
    stuck = false,
    feeding = 0,
    collecting = false,
    queue: Promise<string | undefined> =
      Promise.resolve() as Promise<undefined>;
  const orders = new Set<string>();
  const show = () =>
    display({
      money: profile?.money ?? null,
      bread: Math.max(0, (profile?.bread ?? 0) - feeding),
      items: profile?.items ?? [],
    });
  function connect(answer: AccountAnswer) {
    account = answer;
    opening = account.signedIn && !account.profile;
    const carried = sessionStorage.getItem("guestMoney");
    profile =
      account.profile ??
      settle(null, { money: carried ?? startingMoney }, Date.now());
    if (!opening) sessionStorage.removeItem("guestMoney");
    show();
  }
  function keepOnDevice(input: AccountRequest) {
    const { profile: next, error } = updateAccount(profile, input, Date.now());
    if (!next) return error;
    profile = next;
    return undefined;
  }
  async function keepOnAccount(
    input: AccountRequest,
  ): Promise<string | undefined> {
    if (opening && input.action) {
      const error = await keepOnAccount({ money: profile!.money });
      if (error) return error;
    }
    const { status, saved } = await post(
      input.action ? { ...input, id: crypto.randomUUID() } : input,
      () => {
        stuck = true;
        notify(
          input.action === "order" || input.action === "coffee"
            ? "Your account is not answering. Your order will arrive when it does."
            : "Your account is not answering. The game keeps trying.",
        );
      },
    );
    stuck = false;
    if (status === 401) {
      expired();
      return signedOut;
    }
    if (status !== 200) {
      if (saved.profile) profile = saved.profile;
      return saved.error || "Could not update your account";
    }
    profile = saved;
    if (opening) sessionStorage.removeItem("guestMoney");
    opening = false;
    return undefined;
  }
  async function submit(input: AccountRequest) {
    const error = await (account!.signedIn ? keepOnAccount : keepOnDevice)(
      input,
    );
    show();
    return error;
  }
  function send(input: AccountRequest): Promise<string | undefined> {
    if (!account || (stuck && input.action))
      return Promise.resolve(notAnswering);
    queue = queue.then(() => submit(input));
    return queue;
  }
  async function refresh(): Promise<string | undefined> {
    if (!account!.signedIn || opening) return;
    const latest = await readAccount([400, 0]);
    if (!latest) return notAnswering;
    if (!latest.signedIn) {
      expired();
      return signedOut;
    }
    profile = latest.profile ?? profile;
    show();
    return undefined;
  }
  // Another tab or device may have earned money since the last answer.
  async function lacks(cost: number) {
    if (!account || stuck) return notAnswering;
    if (profile!.money >= cost) return;
    queue = queue.then(refresh);
    return (await queue) || (profile!.money < cost ? tooPoor : undefined);
  }
  async function purchase(input: AccountRequest) {
    const key = JSON.stringify(input);
    if (orders.has(key))
      return input.action === "send"
        ? "That payment is still on its way"
        : "That order is still on its way";
    orders.add(key);
    const error = await send(input);
    orders.delete(key);
    return error;
  }
  async function feed() {
    feeding++;
    show();
    const error = await send({ action: "feed" });
    feeding--;
    show();
    return error;
  }
  async function collect() {
    collecting = true;
    const error = await send({ action: "collect" });
    collecting = false;
    return error;
  }
  show();
  return {
    connect,
    get money() {
      return profile?.money ?? null;
    },
    // What the account holds now. Only the actions can change it.
    get held(): Readonly<AccountProfile> | null {
      return profile;
    },
    get trouble() {
      return account && !stuck ? undefined : notAnswering;
    },
    save: (name: string, look: Look) =>
      send({ name, look, money: profile?.money }),
    study: (site: string) => send({ action: "study", site }),
    order: (store: string, item: string) =>
      purchase({ action: "order", store, item }),
    buyCoffee: (item: string) => purchase({ action: "coffee", item }),
    get coffee() {
      return (!collecting && profile?.coffee) || null;
    },
    collect,
    feed,
    take: (item: string) => send({ action: "take", item }),
    apply: (job: string) => purchase({ action: "apply", job }),
    interview: (job: string, score: number) =>
      send({ action: "interview", job, score }),
    rank: (ranks: Record<string, number>) =>
      purchase({ action: "rank", ranks }),
    payday: () => purchase({ action: "payday" }),
    buyCar: (kind: string) => purchase({ action: "car", item: kind }),
    buyLot: (id: string) => purchase({ action: "lot", item: id }),
    sellLot: (id: string) => purchase({ action: "sell", item: id }),
    collectLot: (id: string) => purchase({ action: "earnings", item: id }),
    modCar: (kind: string, part: string, choice: number) =>
      purchase({ action: "mod", kind, item: part, count: choice }),
    pickup: (kind: string, from: string, dropoff: string) =>
      send({ action: "pickup", kind, from, dropoff }),
    dropoff: (stars: number) => send({ action: "dropoff", stars }),
    label: (count: number) => send({ action: "label", count }),
    give: (room: string, to: number, payee: string, amount: number) =>
      account?.signedIn
        ? purchase({ action: "send", room, to, payee, amount })
        : Promise.resolve(account ? "Sign in to send money" : notAnswering),
    refresh() {
      if (account) queue = queue.then(refresh);
      return queue;
    },
    lacks,
  };
}

export const signInUrl = () =>
  "https://auth.hanzpo.com/login?" +
  new URLSearchParams({ return: location.origin + "/" + location.hash });
