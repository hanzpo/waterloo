import {
  combinations,
  initial,
  pack,
  starter,
  unpack,
  swatches,
  profileIndex,
  validProfile,
} from "./traits.ts";
// The room protocol carries a bounded preset or a validated selection code.
// Add matching full and distant filenames together. Each model supplies
// one face and one fitted outfit in the same order.
export const actors = [
  ["student", "walker"],
  ["player-2", "walker-2"],
  ["player-3", "walker-3"],
  ["player-4", "walker-4"],
];
// Order is part of the saved profile and multiplayer snapshot format.
export const outerwear = [
  { name: "Field jacket", colour: "#445d61", collar: 0 },
  { name: "Ringer tee", colour: "#b84336", collar: 0.018, fitted: true },
  { name: "Button-down", colour: "#d4b98b", collar: 0.012 },
  { name: "Crew tee", colour: "#bcbea4", collar: 0.014, lift: 0.011 },
];
export const fabrics = swatches.fabric.slice(0, 6);
export const hairColours: [string, string | null][] = [
  ["Natural", null],
  ["Espresso", "#251918"],
  ["Copper", "#944528"],
  ["Honey", "#bc9059"],
  ["Silver", "#989896"],
  ["Plum", "#63334e"],
];
// Swatch and median linear brightness of the hair on each MakeHuman atlas.
// The dark curls and the lighter ponytail need different dye strengths.
export const naturalHair = [
  { colour: "#2a211e", median: 0.0167 },
  { colour: "#5e3627", median: 0.0497, ponytail: true },
  { colour: "#100e0e", median: 0.0023, curls: true },
  { colour: "#353536", median: 0.0357 },
];
export const dyes = fabrics.length;
// The first 24 IDs keep the original fitted outfits. Additional blocks
// select a different outfit relative to the same actor, without migrating saves.
const block = actors.length * dyes,
  outfits = block * outerwear.length;
// Preserve the original preset and v1 numeric ranges.
// A preset has a number. A look that the player made in the creator is text.
export type Look = number | string;
export const presetCount = outfits * hairColours.length;
export const lookCount = presetCount + combinations;
export const validLook = (n: unknown): n is Look =>
  (typeof n === "number" &&
    Number.isSafeInteger(n) &&
    n >= 0 &&
    n < lookCount) ||
  validProfile(n);
export const isCustom = (look: Look) =>
  typeof look === "string" || look >= presetCount;
export function customLook(traits: Record<string, number>) {
  const value = pack(traits);
  return typeof value === "string" ? value : presetCount + value;
}
export function actorId(look: Look) {
  if (typeof look === "string") return profileIndex(look, "sex");
  if (look < presetCount) return Math.floor((look % block) / dyes);
  // Each sex uses one base atlas. Sculpting a new face keeps skin
  // colour consistent and requires no additional download.
  return (look - presetCount) % 2;
}
export function outfitId(look: Look) {
  if (typeof look === "string") return profileIndex(look, "outfit");
  return look < presetCount
    ? (actorId(look) + Math.floor(look / block)) % outerwear.length
    : Math.floor((look - presetCount) / 6) % outerwear.length;
}
export const hairId = (look: number) => Math.floor(look / outfits);
export function traitsOf(look: Look) {
  if (typeof look === "string") return unpack(look);
  if (look >= presetCount) return unpack(look - presetCount);
  const id = actorId(look);
  return {
    ...initial,
    sex: Number(id === 1),
    face: [0, 1, 2, 1][id],
    hair: [0, 5, 4, 1][id],
    skin: [1, 2, 8, 2][id],
    brow: [1, 3, 7, 2][id],
    shade: [null, 1, 3, 4, 6, 10][hairId(look)] ?? [1, 2, 0, 0][id],
    outfit: outfitId(look),
    fabric: look % dyes,
  };
}
export function appearance(
  actor: number,
  outfit: number,
  dye: number,
  hair = 0,
) {
  return (
    hair * outfits +
    ((outfit - actor + outerwear.length) % outerwear.length) * block +
    actor * dyes +
    dye
  );
}
export function randomLook(previous = -1, random = Math.random) {
  const avoid = validLook(previous) && actors.length > 1;
  let id = Math.floor(random() * (actors.length - Number(avoid)));
  if (avoid && id >= actorId(previous)) id++;
  return appearance(
    id,
    Math.floor(random() * outerwear.length),
    Math.floor(random() * dyes),
    avoid ? Math.floor(random() * hairColours.length) : 0,
  );
}

interface SavedProfile {
  name: string;
  look: Look;
  fresh: boolean;
  shown?: boolean;
}

export function savedProfile(): SavedProfile {
  let name = "",
    look: Look | null = null;
  try {
    name = localStorage.getItem("playerName") ?? "";
    look = localStorage.getItem("playerLook");
  } catch {}
  if (look !== null && /^\d+$/.test(look)) look = Number(look);
  if (validLook(look)) return { name, look, fresh: false };
  return { name, look: customLook(starter()), fresh: true };
}
export function saveProfile(name: string, look: Look) {
  try {
    localStorage.setItem("playerName", name);
    localStorage.setItem("playerLook", String(look));
  } catch {}
}

// Never make two neighbours in a group wear the same look. Keep each
// group varied even if this is the only corner visible on a small screen.
export function crowdLooks(
  count: number,
  player: number | string | undefined,
  random = Math.random,
) {
  const result: number[] = [];
  let previous = player;
  while (result.length < count) {
    const cast = Array.from(actors.keys());
    while (cast.length && result.length < count) {
      const avoid = previous === undefined ? -1 : actorId(previous);
      let index = Math.floor(random() * cast.length);
      if (cast[index] === avoid && cast.length > 1)
        index = (index + 1) % cast.length;
      const id = cast.splice(index, 1)[0];
      let colour = Math.floor(random() * dyes);
      for (let j = 0; j < dyes - 1; j++) {
        const look = id * dyes + colour;
        if (look !== player && !result.slice(-2 * actors.length).includes(look))
          break;
        colour = (colour + 1) % dyes;
      }
      previous = id * dyes + colour;
      result.push(previous);
    }
  }
  return result;
}
