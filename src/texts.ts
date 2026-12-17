import type { Line } from "./handset.ts";

export interface Thread {
  id: number;
  name: string;
  lines: Line[];
  unread: number;
}

interface Saved {
  wallpaper: string;
  alerts: boolean;
  blocked: string[];
}
const limit = 60;

export const phoneSettings: Saved = {
  wallpaper: "library",
  alerts: true,
  blocked: [],
  ...JSON.parse(localStorage.getItem("phone") || "{}"),
};
export function savePhone(change: Partial<Saved>) {
  Object.assign(phoneSettings, change);
  localStorage.setItem("phone", JSON.stringify(phoneSettings));
}

export const isBlocked = (name: string) => phoneSettings.blocked.includes(name);
export function block(name: string, on: boolean) {
  const others = phoneSettings.blocked.filter((other) => other !== name);
  savePhone({ blocked: on ? [...others, name] : others });
}

// The newest conversation is first. They last until the page closes.
export const threads: Thread[] = [];

// The slot of a player changes when they connect again. Then the conversation
// follows the name, unless another player with that name still has the slot.
export function threadWith(
  id: number,
  name: string,
  here: (id: number, name: string) => boolean,
) {
  const named = threads.filter((t) => t.name === name);
  let thread =
    named.find((t) => t.id === id) ?? named.find((t) => !here(t.id, name));
  if (!thread) threads.push((thread = { id, name, lines: [], unread: 0 }));
  thread.id = id;
  return thread;
}
export function addLine(thread: Thread, line: Line) {
  thread.lines.push(line);
  if (thread.lines.length > limit) thread.lines.shift();
  threads.splice(threads.indexOf(thread), 1);
  threads.unshift(thread);
}
export const unread = () => threads.reduce((sum, t) => sum + t.unread, 0);
