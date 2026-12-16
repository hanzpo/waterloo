import { activity, p } from "./game.ts";
import { stopFence } from "./fence-work.ts";
import { itemWheel } from "./item-wheel.ts";
import { help } from "./key-help.ts";
import { own, owned } from "./my-account.ts";
import { $ } from "./page.ts";
import { tone } from "./tones.ts";

export function equip(id: string | null) {
  if (id && !owned.has(id)) return;
  stopFence();
  p.item = id;
  tone(id ? 82 : 300, 0.14, 0.04, "triangle");
}
export function takeSaw() {
  own("chainsaw");
  equip("chainsaw");
}

export function wearJetpack(on = !p.jet) {
  if (on === p.jet) return;
  if (on ? activity() !== "foot" : p.air) return;
  p.jet = on;
  p.thrust = false;
  $("jump").ariaLabel = on ? "Fly" : "Jump";
  if (on) help("jet");
}

export const wheel = itemWheel(
  $("hud"),
  [
    { id: null, name: "Hands", icon: "hand", owned: () => true },
    {
      id: "chainsaw",
      name: "Chainsaw",
      icon: "chainsaw",
      owned: () => owned.has("chainsaw"),
    },
    { id: "jetpack", name: "Jetpack", icon: "jetpack", owned: () => true },
  ],
  (id) => (id === "jetpack" ? wearJetpack() : equip(id)),
  () => p.item ?? null,
);
