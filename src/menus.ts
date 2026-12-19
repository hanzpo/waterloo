import type { Look } from "./appearance.ts";
import { game, p } from "./game.ts";
import {
  choices,
  graphics,
  level,
  nextLevel,
  saveGraphics,
} from "./graphics.ts";
import { help } from "./key-help.ts";
import {
  choose,
  funds,
  me,
  reload,
  remember,
  signInLink,
} from "./my-account.ts";
import { keys } from "./pads.ts";
import { $, touchUI } from "./page.ts";
import { button, close, line, open, panel, write } from "./panel.ts";
import { patchNotes } from "./patch-notes.ts";
import { byId } from "./places.ts";
import { resumeLock } from "./pointer-look.ts";
import { startScreen } from "./start.ts";
import { redraw } from "./surface.ts";
import { notify } from "./toast.ts";
import { isMuted, toggleSound } from "./tones.ts";
import { travel } from "./travel.ts";

const inSafariTab =
  navigator.standalone === false && !document.fullscreenEnabled;
const link = (href: string, text: string) =>
  `<a href="${href}" target="_blank" rel="noopener" style="color:inherit">${text}</a>`;

export function showMap() {
  open();
  game.map.open(panel);
}

export function saveProgress() {
  open("Save your progress");
  line(
    me.email
      ? "You are signed out. Sign in again to save what you earn."
      : "You are playing as a guest. You lose your money when you close the game. Sign in to keep it.",
  );
  button("Sign in with Google", () => (location.href = signInLink()), true);
  button(me.email ? "Keep playing" : "Keep playing as a guest", close);
}

async function toggleFullscreen() {
  close();
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    notify("Fullscreen is not available");
  }
}
function fullscreenButton() {
  if (touchUI.matches && document.fullscreenEnabled)
    button(
      document.fullscreenElement ? "Exit fullscreen" : "Fullscreen",
      toggleFullscreen,
    );
  else if (inSafariTab)
    button("Fullscreen", () => {
      open("Fullscreen");
      write(
        "<p>Tap Share, then Add to Home Screen. Open the game from its new icon.</p>",
      );
    });
}
function accountButtons() {
  if (me.email) {
    line("Signed in as " + me.email, "account");
    button("Sign out", () => (location.href = "/.auth/logout"));
  } else if (!funds.trouble)
    button("Sign in to save your progress", saveProgress);
}

export function pause() {
  if (game.basketball.active) return game.basketball.pause();
  open("Paused");
  button("Resume", close, true);
  button("Controls", () => {
    close();
    help(p.car ? "car" : p.board ? "board" : "walk", true);
  });
  button(touchUI.matches ? "Campus map" : "Campus map <b>M</b>", showMap);
  fullscreenButton();
  if (touchUI.matches)
    button(isMuted() ? "Turn sound on" : "Turn sound off", () => {
      toggleSound();
      close();
    });
  game.network.menu(button);
  button("Edit character", editCharacter);
  button("Settings", settings);
  button("Patch notes", patchNotes);
  accountButtons();
  button("Back to Davis Centre", () => {
    travel(byId.DC);
    close();
  });
  write(
    "<p>Made by " +
      link("https://hanzpo.com", "Hanz Po") +
      "</p>" +
      (touchUI.matches
        ? "<p>Map data © " +
          link(
            "https://www.openstreetmap.org/copyright",
            "OpenStreetMap contributors",
          ) +
          "</p>"
        : ""),
  );
}

function editCharacter() {
  const { renderer, cast, avatar, pose } = game;
  panel.close();
  keys.clear();
  game.screen = startScreen(
    { name: me.name, look: p.appearance! },
    { renderer, cast, avatar, pose },
    (name: string, look: Look) => {
      game.screen = null;
      choose(name, look);
      void remember();
      resumeLock();
    },
    { editing: true },
  );
  game.network.flush();
}

const capital = (choice: string) => choice[0].toUpperCase() + choice.slice(1);
export function settings() {
  open("Settings");
  write(`<div class="setting"><span>Graphics</span><b></b></div>
<div class="levels" role="group" aria-label="Graphics"></div>
<label class="setting" for="resolution"><span>Resolution</span><output></output></label>
<input id="resolution" type="range" min="50" max="100" step="5">
<label class="setting"><span>Show FPS</span><input type="checkbox"></label>`);
  const row = panel.querySelector(".levels")!,
    actual = panel.querySelector("b")!,
    slider = $("resolution") as HTMLInputElement,
    shown = panel.querySelector("output")!,
    counter = panel.querySelector<HTMLInputElement>("[type=checkbox]")!;
  const apply = button("Reload to apply", reload, true);
  function update() {
    [...row.children].forEach((el, i) =>
      el.setAttribute("aria-pressed", String(choices[i] === graphics.choice)),
    );
    actual.textContent = graphics.choice === "auto" ? capital(nextLevel()) : "";
    slider.value = String(Math.round(graphics.scale * 100));
    shown.textContent = slider.value + "%";
    apply.hidden = nextLevel() === level;
  }
  function change(saved: Parameters<typeof saveGraphics>[0]) {
    saveGraphics(saved);
    redraw();
    update();
  }
  for (const choice of choices) {
    const el = document.createElement("button");
    el.textContent = capital(choice);
    el.onclick = () =>
      change(
        choice === "auto" ? { choice, scale: 1, ownScale: false } : { choice },
      );
    row.append(el);
  }
  slider.oninput = () => change({ scale: +slider.value / 100, ownScale: true });
  counter.checked = graphics.fps;
  counter.onchange = () => {
    saveGraphics({ fps: counter.checked });
    $("fps").hidden = !graphics.fps;
  };
  update();
}
