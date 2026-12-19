import type { Drawn, Page, Visit } from "./computer-pages.ts";
import { pages } from "./computer-pages.ts";
import { close, open, panel } from "./panel.ts";
import { tone } from "./tones.ts";
import "./computer.css";

const markup = `
  <div class="caption"></div>
  <div class="browser">
    <button aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg></button>
    <button aria-label="Forward"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button>
    <button aria-label="Home"><svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v9h-5v-5H9v5H4Z"/></svg></button>
    <output aria-label="Address"></output>
    <button aria-label="Close"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
  </div>
  <main></main>`;

const addressOf = ({ address }: Page, query?: string) =>
  "www." +
  address +
  (query ? "/" + query.toLowerCase().replaceAll(/[^\p{L}\p{N}]+/gu, "-") : "");

// The computer fills the screen, over the game. Its browser keeps a history
// until the player closes it.
export function openComputer(start: keyof typeof pages) {
  open();
  panel.className = "computer";
  panel.innerHTML = markup;
  const [back, forward, home, leave] =
    panel.querySelectorAll<HTMLButtonElement>(".browser button");
  const caption = panel.querySelector(".caption")!,
    address = panel.querySelector("output")!,
    sheet = panel.querySelector("main")!;
  let history: [name: keyof typeof pages, query?: string][] = [],
    at = -1;

  function show() {
    const [name, query] = history[at],
      page = pages[name];
    back.disabled = at === 0;
    forward.disabled = at === history.length - 1;
    caption.textContent = page.title;
    address.textContent = addressOf(page, query);
    const view = document.createElement("div");
    view.className = "site " + name;
    sheet.replaceChildren(view);
    sheet.scrollTop = 0;
    const drawn: Drawn = { root: view, live: () => view.isConnected };
    page.draw(drawn, visit, query);
  }
  const visit: Visit = (name, query) => {
    history = [
      ...history.slice(0, at + 1),
      query === undefined ? [name] : [name, query],
    ];
    at = history.length - 1;
    tone(600, 0.04, 0.015);
    show();
  };
  const turn = (by: number) => () => {
    at += by;
    show();
  };
  back.onclick = turn(-1);
  forward.onclick = turn(1);
  home.onclick = () => visit("home");
  leave.onclick = close;
  visit(start);
}
