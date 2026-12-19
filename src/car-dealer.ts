import type { Drawn } from "./computer-pages.ts";
import { carPhoto, carPhotos } from "./car-photos.ts";
import { paintOf, stock } from "./car-mods.ts";
import { carLot, carMods, carPaints } from "./directory.ts";
import { funds, me } from "./my-account.ts";
import { add, dollars } from "./page.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";

export const ownedCars = () =>
  me.admin ? carLot.map(({ kind }) => kind) : (funds.held?.cars ?? []);

const styleOf = (kind: string) => funds.held?.mods?.[kind] ?? stock();

function picture(parent: HTMLElement, url: string | undefined, alt: string) {
  if (!url) return add(parent, "div", "blank");
  const img = add(parent, "img");
  img.src = url;
  img.alt = alt;
  return img;
}

export function drawCars({ root, live }: Drawn) {
  const head = add(root, "header");
  add(head, "h1", "", "Honk Motors");
  const balance = add(head, "span", "balance");
  const body = add(root, "section");
  const showBalance = () =>
    (balance.textContent = "You have " + dollars(funds.money ?? 0));

  const lot = () => {
    if (!live()) return;
    showBalance();
    body.replaceChildren();
    const list = add(body, "div", "lot"),
      photos = carPhotos(carLot),
      owned = ownedCars();
    for (const { kind, title, cost } of carLot) {
      const card = add(list, "article", "car");
      picture(card, photos.get(kind), title);
      const row = add(card, "div", "row"),
        words = add(row, "div");
      add(words, "h2", "", title);
      add(words, "p", "", dollars(cost));
      if (owned.includes(kind)) {
        add(row, "button", "main", "Customize").onclick = () => shop(kind);
        continue;
      }
      const buy = add(row, "button", "main", "Buy");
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
            ". Call it from Vehicles on your phone.",
          4000,
        );
        lot();
      };
    }
  };

  // Each choice shows on the car before the player pays for it.
  const shop = (kind: string) => {
    const { title } = carLot.find((car) => car.kind === kind)!,
      preview = [...styleOf(kind)];
    const draw = () => {
      if (!live()) return;
      showBalance();
      body.replaceChildren();
      const owned = styleOf(kind),
        page = add(body, "div", "garage");
      add(page, "button", "back", "All cars").onclick = lot;
      add(page, "h2", "", title);
      const photo = picture(
        page,
        carPhoto({ kind, paint: paintOf(kind, preview), style: preview }),
        title,
      );
      photo.classList.add("shot");
      carMods.forEach(({ part, title: name, options }, i) => {
        const block = add(page, "section", "part");
        add(block, "h3", "", name);
        const row = add(
          block,
          "div",
          part === "paint" ? "swatches" : "options",
        );
        options.forEach((option, j) => {
          const button = add(
            row,
            "button",
            j === preview[i] ? "picked" : "",
            part === "paint" ? "" : option.name,
          );
          if (part === "paint") {
            const colour = j ? carPaints[j - 1].colour : paintOf(kind);
            button.style.background =
              "#" + colour.toString(16).padStart(6, "0");
            button.setAttribute("aria-label", option.name);
          }
          button.onclick = () => {
            preview[i] = j;
            draw();
          };
        });
        const option = options[preview[i]],
          line = add(block, "div", "choice");
        const installed = preview[i] === owned[i];
        add(
          line,
          "span",
          "",
          option.name +
            (installed ? ", installed" : ", " + dollars(option.cost)),
        );
        if (installed) return;
        const buy = add(line, "button", "main", "Buy");
        buy.onclick = async () => {
          buy.disabled = true;
          const error = await funds.modCar(kind, part, preview[i]);
          if (error) {
            notify(error);
            buy.disabled = false;
            return;
          }
          tone(880, 0.3, 0.04);
          notify("Done. Your driver brings it like this next time.", 3500);
          draw();
        };
      });
    };
    draw();
  };
  lot();
}
