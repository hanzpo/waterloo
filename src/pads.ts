import { $ } from "./page.ts";
import { stopDrag } from "./pointer-look.ts";
import { bindStick } from "./touch.ts";

// What the player holds down, on the keyboard and on the touch screen.
export const keys = new Set<string>();
const stick = { x: 0, y: 0, run: false };
const touch = { crouch: false, brake: false, lift: false };
let releaseStick = () => {},
  releaseBrake = () => {};

export function standUp() {
  touch.crouch = false;
  $("crouch").ariaPressed = "false";
}

export function releasePads() {
  releaseStick();
  releaseBrake();
  standUp();
  touch.lift = false;
  stopDrag();
}

export function releaseControls() {
  keys.clear();
  releasePads();
}

export function bindPads(jump: () => void) {
  releaseStick = bindStick($("stick"), stick);
  const crouch = $("crouch"),
    brake = $("brake"),
    up = $("jump");
  up.onpointerdown = (e) => {
    e.preventDefault();
    touch.lift = true;
    jump();
  };
  up.onpointerup =
    up.onpointercancel =
    up.onpointerleave =
      () => (touch.lift = false);
  crouch.onpointerdown = (e) => {
    e.preventDefault();
    touch.crouch = !touch.crouch;
    crouch.ariaPressed = String(touch.crouch);
  };
  let finger: number | null = null;
  releaseBrake = () => {
    finger = null;
    touch.brake = false;
    brake.classList.remove("pressed");
  };
  brake.onpointerdown = (e) => {
    e.preventDefault();
    if (finger !== null) return;
    finger = e.pointerId;
    brake.setPointerCapture(finger);
    touch.brake = true;
    brake.classList.add("pressed");
  };
  brake.onpointerup =
    brake.onpointercancel =
    brake.onlostpointercapture =
      (e) => {
        if (e.pointerId === finger) releaseBrake();
      };
}

const held = (...codes: string[]) => codes.some((code) => keys.has(code));
const push = (...codes: string[]) => Number(held(...codes));

export function readPads() {
  if (stick.run && touch.crouch) standUp();
  return {
    x: stick.x + push("KeyD", "ArrowRight") - push("KeyA", "ArrowLeft"),
    y: stick.y + push("KeyW", "ArrowUp") - push("KeyS", "ArrowDown"),
    run: stick.run || held("ShiftLeft", "ShiftRight"),
    crouch: touch.crouch || held("KeyC"),
    brake: touch.brake || held("Space"),
    up: touch.lift || held("Space"),
  };
}
