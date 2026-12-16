import type { MapPlace } from "./large-map.ts";

const searchKey = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ’']/g, "");
const keyOf = (p: MapPlace) =>
  searchKey(
    [
      p.name,
      p.id,
      p.aliases,
      p.host?.name,
      p.parkStop ? "Waterloo Park" : "",
      p.store ? "shops" : "",
    ].join(" "),
  );
const isRouteNumber = (word: string) => /^\d{1,3}[ab]?$/.test(word);

function codeOf(p: MapPlace) {
  if (p.stop !== undefined) return String(p.stop);
  if (p.store) return "Shop";
  if (p.host) return p.host.id;
  if (p.parkStop) return "Park";
  return p.streetStop ? "City" : p.id;
}

// The list of destinations beside the map, and the field that searches it.
export function atlasList(
  list: HTMLElement,
  field: HTMLInputElement,
  choose: (p: MapPlace) => void,
) {
  const empty = document.createElement("p");
  empty.textContent = "No destinations found";
  let rows: { el: HTMLButtonElement; p: MapPlace; key: string }[] = [];

  function show(items: MapPlace[], placeholder: string) {
    field.value = "";
    field.placeholder = placeholder;
    field.setAttribute("aria-label", placeholder);
    rows = items.map((p) => {
      const el = document.createElement("button"),
        code = document.createElement("b");
      code.textContent = codeOf(p);
      el.append(p.name, code);
      el.onclick = () => choose(p);
      return { el, p, key: keyOf(p) };
    });
    empty.hidden = true;
    list.replaceChildren(...rows.map((row) => row.el), empty);
    list.scrollTop = 0;
  }
  function highlight(item: MapPlace | undefined, scroll: boolean) {
    for (const { el, p } of rows) {
      el.classList.toggle("selected", p === item);
      if (scroll && p === item) list.scrollTop = el.offsetTop - list.offsetTop;
    }
  }
  function clear() {
    field.value = "";
    for (const { el } of rows) el.hidden = false;
    empty.hidden = true;
  }
  // Hides the rows without the words in the field and returns the best row
  // left. A number finds the bus route with that number, and "19" also
  // finds 19A. A route comes first if its own name has the words, and not
  // only one of its stops.
  function search(routes: boolean) {
    const words = searchKey(field.value.trim()).split(/\s+/);
    const matches = ({ p, key }: (typeof rows)[number]) =>
      words.every((word) => {
        if (!routes || !isRouteNumber(word)) return key.includes(word);
        const id = p.id.toLowerCase();
        return id === word || (word === "19" && id.startsWith(word));
      });
    const found = rows.filter((row) => {
      const match = matches(row);
      row.el.hidden = !match;
      return match;
    });
    const named = ({ p }: (typeof rows)[number]) =>
      words.every((word) => searchKey(p.id + " " + p.name).includes(word));
    list.scrollTop = 0;
    empty.hidden = found.length > 0;
    return ((routes && found.find(named)) || found[0])?.p;
  }
  return { show, highlight, clear, search };
}
