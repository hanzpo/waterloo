import { $ } from "./page.ts";
import { stations } from "./radio-stations.ts";
import { isMuted, toggleSound } from "./tones.ts";
import "./radio-controls.css";

const radio = $("car-radio");
let preset = Number(localStorage.getItem("radioStation"));
if (!Number.isInteger(preset) || !stations[preset]) preset = 0;
let on = localStorage.getItem("radioPower") !== "off";

export const selectedStation = () => (on ? preset : -1);

function tune(step: number) {
  if (step) {
    preset = (preset + step + stations.length) % stations.length;
    localStorage.setItem("radioStation", String(preset));
    on = true;
  } else on = !on;
  localStorage.setItem("radioPower", on ? "on" : "off");
}

export function radioKey(code: string) {
  if (radio.hidden) return false;
  if (code === "BracketLeft") tune(-1);
  else if (code === "BracketRight") tune(1);
  else if (code === "Digit0") tune(0);
  else return false;
  return true;
}

export function bindRadio() {
  $("radio-prev").onclick = () => tune(-1);
  $("radio-next").onclick = () => tune(1);
  $("radio-power").onclick = () => tune(0);
  $("radio-sound").onclick = () => {
    if (isMuted()) toggleSound();
  };
}

let lastStation: number | undefined,
  lastSong = "",
  lastMuted = true;

export function updateRadio(inCar: boolean, title: string) {
  if (radio.hidden === inCar) radio.hidden = !inCar;
  if (!inCar) return;
  const current = selectedStation(),
    muted = isMuted();
  if (current === lastStation && title === lastSong && muted === lastMuted)
    return;
  lastStation = current;
  lastSong = title;
  lastMuted = muted;
  const station = stations[preset];
  $("radio-power").ariaPressed = String(on);
  $("radio-station").textContent = station.name;
  $("radio-genre").textContent = station.genre;
  $("radio-sound").hidden = !muted || !on;
  const song = $("radio-song");
  song.hidden = muted && on;
  song.textContent = on ? title : "Radio off";
}
