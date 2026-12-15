import { roomKey } from "./session.js";

export const suites = [
  { id: "bond", name: "Bond", occupants: 2, baths: 1, price: 50 },
  { id: "rubix", name: "Rubix", occupants: 3, baths: 2, price: 75 },
  { id: "quad", name: "Quad", occupants: 4, baths: 3, price: 100 },
];

export function suiteOf(home) {
  if (home?.tower === "north" || home?.tower === "south")
    return suites.find((s) => s.id === home.suite);
}

export function homeInvite(hash) {
  const params = new URLSearchParams(hash.slice(1));
  const room = params.get("room");
  const parts = (params.get("home") ?? "").split("-");
  if (parts.length !== 2) return;
  const [tower, suite] = parts;
  const home = { room, tower, suite };
  if (roomKey.test(room) && suiteOf(home)) return home;
}

export function buyHome(profile, input) {
  const { home, money } = profile;
  const suite = suiteOf(input);
  if (!suite) return { error: "That suite is unavailable" };
  if (home?.suite === input.suite && home.tower === input.tower)
    return { profile };
  if (input.previous !== (home?.room ?? null))
    return { error: "Your home changed. Review the new price." };
  const cost = suite.price - (suiteOf(home)?.price ?? 0);
  if (money < cost) return { error: "Not enough money for this suite" };
  return {
    profile: {
      ...profile,
      money: Math.round((money - cost) * 100) / 100,
      home: {
        tower: input.tower,
        suite: suite.id,
        room: crypto.randomUUID().replaceAll("-", ""),
      },
    },
  };
}
