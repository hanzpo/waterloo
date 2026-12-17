import { basketballSound } from "../../src/basketball-sound.ts";
export function courtAudio(button: HTMLElement) {
  let audio: AudioContext | undefined,
    effect: ReturnType<typeof basketballSound>,
    enabled = false;
  async function toggle() {
    if (!audio) {
      audio = new AudioContext();
      effect = basketballSound(audio);
    }
    if (audio.state === "suspended") await audio.resume();
    enabled = !enabled;
    button.textContent = enabled ? "Sound on" : "Sound off";
    button.setAttribute("aria-pressed", String(enabled));
  }
  button.addEventListener("click", () => void toggle());
  return (type: string, speed?: number) => {
    if (enabled && audio!.state === "running") effect(type, speed);
  };
}
