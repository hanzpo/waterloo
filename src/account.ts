import { validLook } from "./appearance.ts";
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
import { cleanName } from "./session.ts";

// A new account keeps what the guest had, up to a limit. After that the
// browser can only change the name and the look.
export function settle(saved, input, now) {
  const name = cleanName(input?.name) || saved?.name || "";
  const look = validLook(input?.look) ? input.look : (saved?.look ?? null);
  if (saved) return { ...saved, name, look, at: now };
  const carried = Number(input?.money ?? startingMoney);
  const money =
    carried >= 0 ? cents(Math.min(carried, firstCarry)) / 100 : startingMoney;
  return { name, look, money, at: now };
}

function study(profile, { site }, now) {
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

function order(profile, { store, item }) {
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

function coffee(profile, { item }) {
  if (!coffees.has(item)) return { error: "That item is not for sale" };
  if (coffees.has(profile.coffee))
    return { error: "Pick up your last order first" };
  const paid = order(profile, { store: coffeeCounter.name, item });
  if (paid.error) return paid;
  return { ...paid, profile: { ...paid.profile, coffee: item } };
}

function collect(profile) {
  const { coffee: item, ...rest } = profile;
  if (!item) return { error: "You already picked up that order" };
  return { profile: rest, item };
}

function feed(profile) {
  if (!profile.bread) return { error: "You have no bread left" };
  return { profile: { ...profile, bread: profile.bread - 1 } };
}

function take(profile, { item }) {
  if (!freeItems.has(item)) return { error: "You cannot take that" };
  const items = profile.items ?? [];
  if (items.includes(item)) return { profile };
  return { profile: { ...profile, items: [...items, item] }, item };
}

const actions = new Map([
  ["study", study],
  ["order", order],
  ["coffee", coffee],
  ["collect", collect],
  ["feed", feed],
  ["take", take],
]);

// The only way money moves. The server runs it for accounts and the browser
// runs it for guests. An entry describes the change for the payment record.
export function updateAccount(saved, input, now) {
  if (!input?.action) return { profile: settle(saved, input, now) };
  const act = actions.get(input.action);
  if (!act) return { error: "Unknown transaction" };
  const before = saved ?? settle(null, {}, now);
  const { profile, item = null, error } = act(before, input, now);
  if (error) return { error };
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

const signedOut = "You are signed out. Sign in to save your progress.";
export const notAnswering = "Your account is not answering. Try again soon.";

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

// Null means the account did not answer. Only the server can say that the
// player is signed out.
async function readAccount(waits) {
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

// Asks until the account answers. Retries reuse the request id, so a lost
// reply never pays or charges twice.
async function post(input, late) {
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
      if (r.status === 200) return { status: 200, saved: await r.json() };
      if (r.status < 500)
        return { status: r.status, saved: await r.json().catch(() => ({})) };
    } catch {}
    if (tries === 3) late();
    await pause(Math.min(15000, 200 * 3 ** tries));
  }
}

// Until the account answers there is no balance, and nothing can be earned
// or spent.
export function wallet(display, expired, notify) {
  let account = null,
    profile = null,
    opening = false,
    stuck = false,
    feeding = 0,
    collecting = false,
    queue = Promise.resolve();
  const orders = new Set();
  const show = () =>
    display({
      money: profile?.money ?? null,
      bread: Math.max(0, (profile?.bread ?? 0) - feeding),
      items: profile?.items ?? [],
    });
  function connect(answer) {
    account = answer;
    opening = account.signedIn && !account.profile;
    const carried = sessionStorage.getItem("guestMoney");
    profile =
      account.profile ??
      settle(null, { money: carried ?? startingMoney }, Date.now());
    if (!opening) sessionStorage.removeItem("guestMoney");
    show();
  }
  function keepOnDevice(input) {
    const { profile: next, error } = updateAccount(profile, input, Date.now());
    if (error) return error;
    profile = next;
  }
  async function keepOnAccount(input) {
    if (opening && input.action) {
      const error = await keepOnAccount({ money: profile.money });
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
  }
  async function submit(input) {
    const error = await (account.signedIn ? keepOnAccount : keepOnDevice)(
      input,
    );
    show();
    return error;
  }
  function send(input) {
    if (!account || (stuck && input.action))
      return Promise.resolve(notAnswering);
    queue = queue.then(() => submit(input));
    return queue;
  }
  async function refresh() {
    if (!account.signedIn || opening) return;
    const latest = await readAccount([400, 0]);
    if (!latest) return notAnswering;
    if (!latest.signedIn) {
      expired();
      return signedOut;
    }
    profile = latest.profile ?? profile;
    show();
  }
  // Another tab or device may have earned money since the last answer.
  async function lacks(cost) {
    if (!account || stuck) return notAnswering;
    if (profile.money >= cost) return;
    queue = queue.then(refresh);
    return (await queue) || (profile.money < cost ? tooPoor : undefined);
  }
  async function purchase(input) {
    const key = JSON.stringify(input);
    if (orders.has(key)) return "That order is still on its way";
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
    get trouble() {
      return account && !stuck ? undefined : notAnswering;
    },
    save: (name, look) => send({ name, look, money: profile?.money }),
    study: (site) => send({ action: "study", site }),
    order: (store, item) => purchase({ action: "order", store, item }),
    buyCoffee: (item) => purchase({ action: "coffee", item }),
    get coffee() {
      return (!collecting && profile?.coffee) || null;
    },
    collect,
    feed,
    take: (item) => send({ action: "take", item }),
    lacks,
  };
}

export const signInUrl = () =>
  "https://auth.hanzpo.com/login?" +
  new URLSearchParams({ return: location.origin + "/" + location.hash });
