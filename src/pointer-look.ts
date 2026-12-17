import { game } from "./game.ts";
import { $, mouseFirst } from "./page.ts";
import { notify } from "./toast.ts";

const canvas = $("game") as HTMLCanvasElement,
  panel = $("panel") as HTMLDialogElement;
let freedAt = -Infinity,
  hinted = false,
  finger: number | null = null;

export const locked = () => document.pointerLockElement === canvas;
// The browser uses the first Esc to free the cursor.
export const justFreed = () => performance.now() - freedAt <= 300;

export function lock() {
  if (panel.open || locked()) return;
  canvas.requestPointerLock?.()?.catch?.(() => {});
}
export function resumeLock() {
  if (mouseFirst.matches) lock();
}
export function freeCursor() {
  if (locked()) document.exitPointerLock();
}
export function hintLock() {
  if (hinted || game.screen || !locked()) return;
  hinted = true;
  notify("Press Esc to unlock cursor", 5000);
}

// One pointer at a time can drag the view.
export const dragging = () => finger !== null;
export const stopDrag = () => (finger = null);

interface Look {
  turn(dx: number, dy: number, now: number): void;
  // A short press that did not move, where the cursor cannot lock.
  click(): void;
  // Takes the mouse movement in place of the view.
  grab(dx: number, dy: number): boolean;
}

export function bindLook({ turn, click, grab }: Look) {
  const last = { x: 0, y: 0 },
    press = { x: 0, y: 0, at: 0 };
  canvas.onpointerdown = (e) => {
    if (e.pointerType === "mouse") {
      if (locked()) return;
      if (!game.screen) lock();
    }
    if (finger !== null) return;
    finger = e.pointerId;
    press.x = last.x = e.clientX;
    press.y = last.y = e.clientY;
    press.at = performance.now();
    // The capture fails while the browser locks the cursor.
    try {
      canvas.setPointerCapture(finger);
    } catch {
      stopDrag();
    }
  };
  canvas.onlostpointercapture = stopDrag;
  canvas.addEventListener("pointerup", (e) => {
    if (
      !canvas.requestPointerLock &&
      e.pointerType === "mouse" &&
      e.button === 0 &&
      performance.now() - press.at < 280 &&
      Math.hypot(e.clientX - press.x, e.clientY - press.y) < 6
    )
      click();
  });
  canvas.onpointermove = (e) => {
    const mouse = e.pointerType === "mouse";
    if (finger !== e.pointerId || (mouse && locked())) return;
    const rate = mouse ? 1 : 1.4;
    turn(
      (last.x - e.clientX) * 0.005 * rate,
      (e.clientY - last.y) * 0.004 * rate,
      performance.now(),
    );
    last.x = e.clientX;
    last.y = e.clientY;
  };
  document.addEventListener("mousemove", (e) => {
    if (!locked() || (!e.movementX && !e.movementY)) return;
    if (!grab(e.movementX, e.movementY))
      turn(-e.movementX * 0.0025, e.movementY * 0.002, performance.now());
  });
  document.addEventListener("pointerlockchange", () => {
    if (!locked()) {
      freedAt = performance.now();
      return;
    }
    if (panel.open) return freeCursor();
    if (finger !== null && canvas.hasPointerCapture(finger))
      canvas.releasePointerCapture(finger);
    stopDrag();
    hintLock();
  });
}
