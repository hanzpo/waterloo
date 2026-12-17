import type { Store } from "./types.ts";
import { playClaw } from "./claw-machine.ts";
import { lazeez } from "./directory.ts";
import { p } from "./game.ts";
import { accepted, funds } from "./my-account.ts";
import { dollars } from "./page.ts";
import { button, close, open, panel, write } from "./panel.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";

const priced = (title: string, cost: number) =>
  title + " <b>" + dollars(cost) + "</b>";
const pay = (store: string, item: string) => accepted(funds.order(store, item));

export function showBalance() {
  notify(funds.trouble ?? "Your WatCard has " + dollars(funds.money!));
}

function askSauce(item: string) {
  open("Hot sauce?");
  for (const lines of [0, 2, 4, 8, 12])
    button(lines ? lines + " lines" : "No hot sauce", async () => {
      close();
      if (!(await pay(lazeez.name, item))) return;
      p.boost = 90;
      tone(830, 0.25);
      notify(
        item +
          (lines ? " with " + lines + " lines of hot sauce" : "") +
          ". You run faster for 90 seconds.",
      );
    });
}
export function orderShawarma() {
  if (funds.trouble) return notify(funds.trouble);
  open(lazeez.name);
  write(
    "<p>University Plaza &nbsp; / &nbsp; " +
      dollars(funds.money!) +
      " in your wallet</p>",
  );
  for (const { title, cost } of lazeez.menu)
    button(priced(title, cost), async () => {
      close();
      const problem = await funds.lacks(cost);
      if (problem) notify(problem);
      else askSauce(title);
    });
}

function checkIn(store: Store) {
  open(store.name);
  button("Check in", () => {
    close();
    notify("Checked in at reception");
    tone(612, 0.25);
  });
}
function sell(store: Store) {
  open(store.name);
  write("<p>" + dollars(funds.money!) + " in your wallet</p>");
  const retail = store.kind === "retail";
  for (const { title, cost, bread } of store.menu)
    button(priced(title, cost), async () => {
      close();
      if (!(await pay(store.name, title))) return;
      if (!retail) p.boost = 60;
      notify(
        bread
          ? "Bought bread for the geese"
          : retail
            ? "Bought " + title
            : title + ". You run faster for 60 seconds.",
      );
      tone(820, 0.24);
    });
}
export function visitStore(store: Store) {
  if (store.kind === "arcade") playClaw(panel, open, tone);
  else if (store.kind === "desk") checkIn(store);
  else if (funds.trouble) return notify(funds.trouble);
  else sell(store);
  button("Leave", close);
}
