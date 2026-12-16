import { asset } from "./asset.js";

const root = document.getElementById("loading");
// The game reuses this request instead of fetching campus.json again.
export const campusData = fetch(asset("/campus.json")).then((r) => {
  if (!r.ok) throw new Error("campus.json " + r.status);
  return r.json();
});

const $ = (selector) => root.querySelector(selector);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let reported = 0.03,
  target = reported,
  shown = 0,
  label = "",
  frame = 0,
  ended = false;

// The game awaits the original promise once its account request settles.
campusData.catch(() => {});
frame = requestAnimationFrame(tick);

// Move the bar to `value` (0–1) and name what the game is doing. With
// `paint`, resolve after the browser has shown it, so a long block of
// synchronous work that follows doesn't hide the new label.
export function loadingStage(value, text, paint) {
  reported = Math.max(reported, Math.min(value, 1));
  target = Math.max(target, reported);
  if (text && text !== label) {
    label = text;
    $(".stage").textContent = text + (value < 1 ? "…" : "");
  }
  if (!paint) return;
  // Heavy work follows, and the animation loop won't run during it.
  shown = Math.max(shown, target - 0.06);
  draw();
  return new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
}

function stop() {
  ended = true;
  root.dispatchEvent(new Event("loadingstop"));
  cancelAnimationFrame(frame);
}

export function loadingDone() {
  if (ended) return;
  stop();
  loadingStage(1, "Ready");
  shown = 1;
  draw();
  root.classList.add("leaving");
  setTimeout(() => root.remove(), still ? 0 : 450);
}

export function loadingFailed(message) {
  stop();
  root.classList.add("failed");
  $(".stage").textContent = message;
}

function tick() {
  const cap = Math.min(reported + 0.1, 0.96);
  if (target < cap) target += (cap - target) * 0.0025;
  shown += (target - shown) * (still ? 1 : 0.08);
  if (Math.abs(target - shown) < 0.0005) shown = target;
  draw();
  frame = requestAnimationFrame(tick);
}

function draw() {
  const percent = Math.floor(shown * 100);
  $(".bar i").style.transform = `scaleX(${shown})`;
  $(".percent b").textContent = percent;
  $(".bar").setAttribute("aria-valuenow", percent);
}
