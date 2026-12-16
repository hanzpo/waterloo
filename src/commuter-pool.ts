import type { Lane, WalkerKind, WalkerSlot } from "./types.ts";
import type { Player } from "./motion.ts";

export const pick = <T>(list: T[]) =>
  list[Math.floor(Math.random() * list.length)];
export const far = (a: number[], b: { x: number; z: number }) =>
  Math.hypot(a[0] - b.x, a[1] - b.z);

// Everyone who walks about outdoors comes from one pool of fixed size.
export function commuterPool(people: Player[]) {
  const slots = people.map((n) => ({ n, on: false, kind: null }) as WalkerSlot);
  const active: Player[] = [];
  const free = () => slots.find((s) => !s.on);
  const count = (kind: string) =>
    slots.filter((s) => s.on && s.kind === kind).length;
  function start(slot: WalkerSlot, kind: WalkerKind, lane: Lane) {
    slot.opened = false;
    slot.on = true;
    slot.kind = kind;
    slot.lane = lane;
    slot.n.reset!(lane);
    active.push(slot.n);
    return slot;
  }
  function release(slot: WalkerSlot) {
    if (slot.spot) slot.spot.taken = null;
    slot.on = false;
    slot.route = null;
    slot.kind = slot.spot = slot.side = slot.state = null;
    if (slot.n.object) slot.n.object.visible = false;
    const i = active.indexOf(slot.n);
    if (i >= 0) active.splice(i, 1);
  }
  return { slots, active, free, count, start, release };
}

export type CommuterPool = ReturnType<typeof commuterPool>;
