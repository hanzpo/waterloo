import type { Socket } from "./env.ts";
import type { Client } from "./room.ts";

type Others = [Socket, Client][];
type Kick = (ws: Socket, peer: Client) => void;

const known = "Commands: /players, /kick name or #number, /kickidle minutes";

function kickAll(list: Others, kick: Kick) {
  for (const [ws, peer] of list) kick(ws, peer);
  return list.length
    ? "Kicked " + list.map(([, p]) => p.name).join(", ")
    : "Nobody to kick";
}

// Runs a command that an admin typed in the chat and returns the answer.
export function runCommand(
  text: string,
  others: Others,
  now: number,
  kick: Kick,
) {
  const [verb, ...rest] = text.slice(1).split(" ");
  const arg = rest.join(" ").trim();
  const idle = (peer: Client) => Math.floor((now - peer.active) / 60000);
  if (verb === "players")
    return others.length
      ? others
          .map(([, p]) => `#${p.id} ${p.name} (idle ${idle(p)} min)`)
          .join(", ")
      : "Nobody else is here";
  if (verb === "kick" && arg) {
    const id = /^#?\d+$/.test(arg) ? Number(arg.replace("#", "")) : null;
    const found = others.filter(([, p]) =>
      id === null ? p.name.toLowerCase() === arg.toLowerCase() : p.id === id,
    );
    return found.length > 1
      ? "More than one match: " +
          found.map(([, p]) => `#${p.id} ${p.name}`).join(", ") +
          ". Kick by number."
      : kickAll(found, kick);
  }
  if (verb === "kickidle") {
    const minutes = Number(arg || 5);
    if (!(minutes >= 0)) return "Use /kickidle 5";
    return kickAll(
      others.filter(([, p]) => !p.admin && idle(p) >= minutes),
      kick,
    );
  }
  return known;
}
