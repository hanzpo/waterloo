export const $ = (id: string) => document.getElementById(id)!;
export const touchUI = matchMedia("(any-pointer: coarse), (max-width: 730px)");
export const mouseFirst = matchMedia("(pointer: fine)");
// Names in the data use a separator that the screen never shows.
export const plain = (text: string) => text.replaceAll(" · ", " ");
export function shuffled<V>(list: V[]) {
  const deck = [...list];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
export const pick = <V>(list: V[]) =>
  list[Math.floor(Math.random() * list.length)];
export const dollars = (amount: number) =>
  "$" +
  amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export function add<K extends keyof HTMLElementTagNameMap>(
  parent: HTMLElement,
  tag: K,
  className = "",
  text = "",
) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  parent.append(el);
  return el;
}
