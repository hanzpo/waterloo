import { chatBox } from "./chat.ts";
import { jump, punch, wave } from "./encounters.ts";
import { game, p } from "./game.ts";
import { pause, showMap } from "./menus.ts";
import { horn } from "./my-vehicle.ts";
import { wearJetpack, wheel } from "./my-items.ts";
import {
  bindPads,
  keys,
  releaseControls,
  releasePads,
  standUp,
} from "./pads.ts";
import { $, touchUI } from "./page.ts";
import { close, panel } from "./panel.ts";
import { phone } from "./phone.ts";
import { changeRideView, turnView, zoomView } from "./player-camera.ts";
import {
  bindLook,
  freeCursor,
  justFreed,
  locked,
  resumeLock,
} from "./pointer-look.ts";
import { interact } from "./prompts.ts";
import { bindRadio, radioKey } from "./radio-controls.ts";
import { notify } from "./toast.ts";
import { toggleSound } from "./tones.ts";

export const chat = () =>
  chatBox({
    say: game.network.say,
    notify,
    stop() {
      releaseControls();
      freeCursor();
    },
    resume: resumeLock,
  });

const isTyping = (e: KeyboardEvent) =>
  (e.target as HTMLElement).tagName === "INPUT";
const pressed: Record<string, () => void> = {
  KeyF: interact,
  KeyE: horn,
  KeyM: showMap,
  KeyV: toggleSound,
  KeyR: punch,
  KeyG: wave,
  KeyJ: () => wearJetpack(),
  Space: jump,
  Escape() {
    if (!locked() && !justFreed()) pause();
  },
};

function bindKeys(talk: ReturnType<typeof chat>) {
  addEventListener("keydown", (e) => {
    if (!game.screen && game.basketball.keydown(e)) return;
    if (e.code === "Tab" && !isTyping(e)) {
      e.preventDefault();
      if (!e.repeat && !game.screen && !panel.open) wheel.open();
      return;
    }
    if (!e.metaKey && !game.screen && !panel.open && phone.key(e)) {
      e.preventDefault();
      return;
    }
    // A key that goes down with Cmd belongs to the browser, and a Mac
    // never tells when it comes up.
    if (e.repeat || e.metaKey || game.screen) return;
    if (panel.open) {
      if (e.code === "KeyM" && !isTyping(e)) close();
      return;
    }
    // Use the typed character for / so it also works on the number pad
    // and keyboard layouts where the physical Slash key is something else.
    const slash = e.key === "/" && !e.ctrlKey && !e.altKey;
    if (slash || e.code === "KeyT" || e.code === "Enter") {
      e.preventDefault();
      talk.open();
      return;
    }
    if (e.code === "KeyC" && (p.bus || p.ion)) {
      if (e.ctrlKey || e.altKey) return;
      e.preventDefault();
      changeRideView();
      return;
    }
    if (
      !e.ctrlKey &&
      !e.altKey &&
      !isTyping(e) &&
      !phone.shown &&
      !wheel.shown &&
      radioKey(e.code)
    ) {
      e.preventDefault();
      return;
    }
    keys.add(e.code);
    if (e.code === "Escape" || e.code === "Space") e.preventDefault();
    pressed[e.code]?.();
  });
  addEventListener("keyup", (e) => {
    game.basketball.keyup(e.code);
    keys.delete(e.code);
    if (e.key === "Meta") keys.clear();
    if (e.code === "Tab") wheel.close();
  });
  addEventListener("blur", () => {
    game.basketball.release();
    wheel.close(false);
    releaseControls();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    releaseControls();
    if (p.car) p.car.velocity = 0;
    game.network.flush();
  });
}

function bindMouse() {
  const canvas = $("game");
  bindLook({
    turn: turnView,
    click: punch,
    grab(dx, dy) {
      if (wheel.shown) wheel.nudge(dx, dy);
      return wheel.shown;
    },
  });
  canvas.addEventListener("mousedown", (e) => {
    if (!locked()) return;
    if (wheel.shown) wheel.close();
    else if (phone.shown) {
      e.preventDefault();
      phone.click(e.button);
    } else if (e.button === 0) punch();
  });
  canvas.onwheel = (e) => {
    if (phone.shown && locked()) phone.scroll(e.deltaY);
    else zoomView(e.deltaY);
  };
  addEventListener("contextmenu", (e) => {
    if (touchUI.matches || locked()) e.preventDefault();
  });
}

const onPress = (id: string, fn: () => void) =>
  ($(id).onpointerdown = (e: PointerEvent) => {
    e.preventDefault();
    fn();
  });
function bindButtons(talk: ReturnType<typeof chat>) {
  $("rideCamera").onclick = changeRideView;
  $("sound").onclick = toggleSound;
  $("pause").onclick = $("party").onclick = pause;
  $("mini").onclick = showMap;
  $("talk").onclick = talk.open;
  onPress("strike", punch);
  onPress("items", () => {
    if (wheel.shown) wheel.close(false);
    else if (!panel.open) wheel.open();
  });
  onPress("cell", phone.open);
  onPress("use", () => {
    if (interact()) standUp();
    else wave();
  });
  bindRadio();
  bindPads(jump);
  addEventListener("orientationchange", releasePads);
  panel.oncancel = (e) => {
    e.preventDefault();
    close();
  };
}

export function bindControls(talk: ReturnType<typeof chat>) {
  bindKeys(talk);
  bindMouse();
  bindButtons(talk);
}
