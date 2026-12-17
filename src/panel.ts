import { game } from "./game.ts";
import { $, plain } from "./page.ts";
import { freeCursor, resumeLock } from "./pointer-look.ts";
import { releaseControls } from "./pads.ts";

export const panel = $("panel") as HTMLDialogElement;

export function close() {
  game.early("basketball")?.closing();
  panel.close();
  releaseControls();
  resumeLock();
}

export function open(title = "") {
  releaseControls();
  panel.className = "";
  panel.innerHTML =
    '<button id="close" aria-label="Close">×</button>' +
    (title ? "<h2>" + plain(title) + "</h2>" : "");
  $("close").onclick = close;
  panel.showModal();
  freeCursor();
}

export function button(label: string, fn: () => unknown, gold = false) {
  const el = document.createElement("button");
  el.innerHTML = label;
  el.onclick = fn;
  if (gold) el.className = "gold";
  panel.append(el);
  return el;
}

export const write = (html: string) =>
  panel.insertAdjacentHTML("beforeend", html);

export function line(text: string, className = "") {
  const p = document.createElement("p");
  if (className) p.className = className;
  p.textContent = text;
  panel.append(p);
}
