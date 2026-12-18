import type { Drawn } from "./computer-pages.ts";
import { carPhotos } from "./car-photos.ts";
import { carLot } from "./directory.ts";
import { funds, me } from "./my-account.ts";
import { add, dollars } from "./page.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";

export const ownedCars = () =>
  me.admin ? carLot.map(({ kind }) => kind) : (funds.held?.cars ?? []);

export function drawCars({ root, live }: Drawn) {
  const head = add(root, "header");
  add(head, "h1", "", "Honk Motors");
  const balance = add(head, "span", "balance");
  const list = add(add(root, "section"), "div", "lot");
  const draw = () => {
    if (!live()) return;
    balance.textContent = "You have " + dollars(funds.money ?? 0);
    list.replaceChildren();
    const photos = carPhotos(carLot),
      owned = ownedCars();
    for (const { kind, title, cost } of carLot) {
      const card = add(list, "article", "car"),
        photo = photos.get(kind);
      if (photo) {
        const img = add(card, "img");
        img.src = photo;
        img.alt = title;
      } else add(card, "div", "blank");
      const row = add(card, "div", "row"),
        words = add(row, "div");
      add(words, "h2", "", title);
      add(words, "p", "", dollars(cost));
      const mine = owned.includes(kind),
        buy = add(row, "button", "main", mine ? "Owned" : "Buy");
      buy.disabled = mine;
      buy.onclick = async () => {
        buy.disabled = true;
        const error = await funds.buyCar(kind);
        if (error) {
          notify(error);
          buy.disabled = false;
          return;
        }
        tone(880, 0.3, 0.04);
        notify(
          "You bought the " +
            title.toLowerCase() +
            ". Bring it from Vehicles on your phone.",
          4000,
        );
        draw();
      };
    }
  };
  draw();
}
