import type { Drawn } from "./computer-pages.ts";
import type { Deed } from "./property.ts";
import { p } from "./game.ts";
import { buyLot, collectLot, dailyEarnings } from "./lot-actions.ts";
import { lotTitle, lotsNear, ownedSpots } from "./lots.ts";
import { funds } from "./my-account.ts";
import { add, dollars } from "./page.ts";
import { close } from "./panel.ts";
import { earnings, resale } from "./property.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";
import { guideTo } from "./waypoint.ts";

const away = (x: number, z: number) => {
  const d = Math.hypot(x - p.x, z - p.z);
  return d < 1000 ? Math.round(d) + " m" : (d / 1000).toFixed(1) + " km";
};

function row(list: HTMLElement, title: string, facts: string[]) {
  const card = add(list, "article", "listing");
  const words = add(card, "div");
  add(words, "h2", "", title);
  for (const fact of facts) add(words, "p", "", fact);
  return add(card, "div", "actions");
}

function mapButton(parent: HTMLElement, name: string, x: number, z: number) {
  add(parent, "button", "plain", "Show on map").onclick = () => {
    close();
    guideTo({ id: "lot-" + Math.round(x) + "," + Math.round(z), name, x, z });
  };
}

export function drawRealty({ root, live }: Drawn) {
  const head = add(root, "header");
  add(head, "h1", "", "Keystone Realty");
  const balance = add(head, "span", "balance");
  const body = add(root, "section");

  function draw() {
    if (!live()) return;
    balance.textContent = "You have " + dollars(funds.money ?? 0);
    body.replaceChildren();
    const deeds: Record<string, Deed> = funds.held?.lots ?? {};
    const ids = Object.keys(deeds);
    if (ids.length) {
      add(body, "h2", "", "Your properties");
      const list = add(body, "div", "listings");
      const spots = new Map(ownedSpots(ids).map((s) => [s.id, s]));
      for (const id of ids) {
        const deed = deeds[id],
          spot = spots.get(id);
        const title = spot
          ? lotTitle(spot.kind)
          : deed.use === "home"
            ? "Home"
            : "Business";
        const due = deed.use === "business" ? earnings(deed, Date.now()) : 0;
        const facts = ["Paid " + dollars(deed.price)];
        if (spot) facts.push(away(spot.x, spot.z) + " away");
        if (deed.use === "business") facts.push(dollars(due) + " to collect");
        const actions = row(list, title, facts);
        if (due >= 1)
          add(actions, "button", "main", "Collect").onclick = async () => {
            if (await collectLot(id)) draw();
          };
        const back = Math.round(deed.price * resale);
        const sell = add(
          actions,
          "button",
          "main",
          "Sell for " + dollars(back),
        );
        sell.onclick = async () => {
          if (!sell.dataset.sure) {
            sell.dataset.sure = "1";
            sell.textContent = "Confirm sale";
            return;
          }
          sell.disabled = true;
          const error = await funds.sellLot(id);
          if (error) {
            notify(error);
            sell.disabled = false;
            return;
          }
          tone(440, 0.25);
          notify("Sold for " + dollars(back + due));
          draw();
        };
        if (spot)
          mapButton(actions, "Your " + title.toLowerCase(), spot.x, spot.z);
      }
    }
    add(body, "h2", "", "For sale near you");
    const near = lotsNear(p.x, p.z, 60)
      .filter(({ lot }) => !Object.hasOwn(deeds, lot.id))
      .slice(0, 12);
    if (!near.length) {
      add(body, "div", "nothing", "No listings near you");
      return;
    }
    const list = add(body, "div", "listings");
    for (const { lot } of near) {
      const title = lotTitle(lot.kind),
        [x, z] = lot.entry;
      const facts = [dollars(lot.price), away(x, z) + " away"];
      if (lot.use === "business")
        facts.push("Earns " + dollars(dailyEarnings(lot.price)) + " a day");
      const actions = row(list, title, facts);
      const buy = add(actions, "button", "main", "Buy");
      buy.onclick = async () => {
        buy.disabled = true;
        if (await buyLot(lot.id, lot.kind)) draw();
        else buy.disabled = false;
      };
      mapButton(actions, title + " for sale", x, z);
    }
  }
  draw();
  void funds.refresh().then(draw);
}
