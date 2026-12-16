import { basketballSound } from "../../src/basketball-sound.js";
export function courtAudio(button) {
  let audio,
    effect,
    enabled = false;
  button.addEventListener("click", async () => {
    if (!audio) {
      audio = new AudioContext();
      effect = basketballSound(audio);
    }
    if (audio.state === "suspended") await audio.resume();
    enabled = !enabled;
    button.textContent = enabled ? "Sound on" : "Sound off";
    button.setAttribute("aria-pressed", String(enabled));
  });
  return (type, speed) => {
    if (enabled && audio.state === "running") effect(type, speed);
  };
}
