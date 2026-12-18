import type { AccountAnswer } from "./account.ts";
import type { Look } from "./appearance.ts";
import { awaitAccount, loadAccount, signInUrl, wallet } from "./account.ts";
import { savedProfile, saveProfile } from "./appearance.ts";
import { game, p } from "./game.ts";
import { $, dollars } from "./page.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";

export type Profile = ReturnType<typeof savedProfile> & { shown?: boolean };

const answer = loadAccount();
export const me = {
  name: "",
  // The address of the account, for a player who signed in.
  email: null as string | null | undefined,
  // The owner of the game, who has every car.
  admin: false,
  // The account does not have the character of this page yet.
  unsaved: true,
};
export const owned = new Set<string>(
  JSON.parse(localStorage.getItem("items") || "[]"),
);
export const funds = wallet(
  ({ money, bread, items }) => {
    $("cash").textContent = money === null ? "$--" : dollars(money);
    p.bread = bread;
    for (const item of items) owned.add(item);
  },
  () => ($("save").hidden = false),
  notify,
);

// True if the account accepted the request.
export async function accepted(request: Promise<string | undefined>) {
  const error = await request;
  if (error) notify(error);
  return !error;
}

export async function remember() {
  if (funds.money === null)
    return notify(
      "Your account is not answering. You cannot earn or spend money yet.",
    );
  if (me.email && me.unsaved)
    await accepted(funds.save(me.name, p.appearance!));
}

// Sends money to a player in the room. Returns what went wrong.
export function pay(
  person: { id: number; name: string },
  amount: number,
): Promise<string | undefined> {
  const { network } = game,
    to = network.contact(person.id, person.name);
  if (!to) return Promise.resolve("That player is not in the game");
  return funds.give(network.room(), to.id, to.name, amount);
}

// The page can load again and give the money back to a guest.
function keepGuestMoney() {
  if (funds.money !== null)
    sessionStorage.setItem("guestMoney", String(funds.money));
}
export function signInLink() {
  keepGuestMoney();
  return signInUrl();
}
export function reload() {
  if (!me.email) keepGuestMoney();
  location.reload();
}

// The browser holds an item only until the account has it.
export async function claimItems() {
  if (!me.email || !localStorage.getItem("items")) return;
  if (!(await funds.take("chainsaw"))) localStorage.removeItem("items");
}
export function own(item: string) {
  owned.add(item);
  localStorage.setItem("items", JSON.stringify([...owned]));
  void claimItems();
}

// The creator may open before the account answers. A character that the
// player did not change there must not replace the one in the account.
function meet(saved: AccountAnswer, profile: Profile) {
  funds.connect(saved);
  $("save").hidden = saved.signedIn;
  if (!saved.signedIn) return;
  me.email = saved.email;
  me.admin = !!saved.admin;
  if (!saved.profile) me.unsaved = true;
  else if (!profile.shown) {
    me.unsaved = true;
    if (saved.profile.name) profile.name = saved.profile.name;
    if (saved.profile.look !== null) {
      profile.look = saved.profile.look;
      profile.fresh = false;
    }
    p.appearance = profile.look;
  }
  void claimItems();
  if (me.name) void remember();
}

export async function openAccount(profile: Profile) {
  const saved = await answer;
  p.appearance = profile.look;
  if (saved) return meet(saved, profile);
  me.unsaved = false;
  void awaitAccount().then((late) => meet(late, profile));
}

export function choose(name: string, look: Look) {
  const before = savedProfile();
  if (!before.fresh && (before.name !== name || before.look !== look))
    me.unsaved = true;
  saveProfile(name, look);
  p.appearance = look;
  if (name !== me.name && me.name) game.network.rename(name);
  me.name = name;
}

let reminded = false;
export async function study(id: string) {
  if (!(await accepted(funds.study(id)))) return;
  tone(627, 0.3);
  notify(
    me.email || reminded
      ? "You studied and earned $5"
      : "You earned $5. Sign in to keep it.",
  );
  reminded = true;
}
