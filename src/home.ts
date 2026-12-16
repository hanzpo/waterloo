import type { PerspectiveCamera } from "three";
import type { Vector3 } from "three";
import "./home.css";
import { viewDistance } from "./graphics.ts";

const height = 100,
  reach = viewDistance - 60;

export function homeScreen(center: Vector3, enter: () => void) {
  const root = document.createElement("section");
  root.id = "home";
  // Safari on iPhone folds its address bar only when the page scrolls.
  const swipes = navigator.standalone === false && !document.fullscreenEnabled;
  root.innerHTML = `<h1>Virtual Waterloo</h1><button type="button">${swipes ? "Swipe up to enter" : "Enter"}</button>`;
  document.documentElement.classList.toggle("tall", swipes);
  document.body.classList.add("home");
  document.body.insertBefore(root, document.getElementById("loading"));
  const button = root.querySelector("button")!;
  let angle = Math.random() * Math.PI * 2,
    gone = false;
  const key = (e: KeyboardEvent) => {
    if (e.code !== "Enter" && e.code !== "NumpadEnter") return;
    e.preventDefault();
    go();
  };
  const swipe = () => scrollY > 40 && go();
  function go() {
    if (gone) return;
    gone = true;
    removeEventListener("keydown", key);
    removeEventListener("touchend", swipe);
    document.body.classList.remove("home");
    root.remove();
    enter();
  }
  button.onclick = go;
  addEventListener("keydown", key);
  if (swipes) addEventListener("touchend", swipe);
  return (dt: number, camera: PerspectiveCamera, turn = 0) => {
    angle += dt * 0.055;
    const at = angle + turn;
    const t = Math.tan((camera.fov * Math.PI) / 360),
      side = 1 + (camera.aspect * t) ** 2 + t * t;
    let pitch = 0.84;
    for (; pitch < 1.25; pitch += 0.02) {
      const drop = Math.sin(pitch) - t * Math.cos(pitch);
      if (drop > 0 && (height / drop) ** 2 * side < reach * reach) break;
    }
    const r = height / Math.tan(pitch);
    camera.position.set(
      center.x + Math.sin(at) * r,
      center.y + height,
      center.z + Math.cos(at) * r,
    );
    camera.lookAt(center);
    camera.updateMatrixWorld();
  };
}
