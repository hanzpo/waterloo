import type { BusNews, BusReport } from "./protocol.ts";
import type { Bus } from "./road-types.ts";
// How late each bus is, as told by the one player who has it. The session
// clock, the delay and its rate of change give the delay at any moment.
export const busLease = 2.6;

export function busShare() {
  const records = new Map<
    number,
    { owner: number; clock: number; delay: number; rate: number }
  >();
  const sent = new Map<
    number,
    { clock: number; delay: number; rate: number }
  >();
  const freed = new Set<number>();
  let me = -1,
    next = 0;
  const other = (code: number, clock: number) => {
    const rec = records.get(code);
    return rec && rec.owner !== me && Math.abs(clock - rec.clock) < busLease
      ? rec
      : null;
  };
  return {
    records,
    reset(slot: number) {
      me = slot;
      records.clear();
      sent.clear();
      freed.clear();
    },
    hear(groups: BusNews[]) {
      for (const [owner, clock, list] of groups)
        for (const [code, delay, rate] of list)
          if (delay === undefined) records.delete(code);
          else records.set(code, { owner, clock, delay, rate: rate! });
    },
    // The delay to follow, or undefined for a bus this player has.
    follow(code: number, clock: number) {
      const rec = other(code, clock);
      return rec
        ? Math.max(0, rec.delay + rec.rate * (clock - rec.clock))
        : undefined;
    },
    rate: (code: number) => records.get(code)?.rate ?? 0,
    free(code: number) {
      if (sent.delete(code)) freed.add(code);
    },
    // What to tell the others now. A bus is repeated once a second, and at
    // once when its delay is no longer what they would work out.
    report(active: Bus[], clock: number, rider: Bus | undefined) {
      if (Math.abs(clock - next) > 1) next = clock;
      if (clock < next) return null;
      const list: BusReport[] = [];
      for (const code of freed) list.push([code]);
      freed.clear();
      for (const bus of active) {
        if (!bus.line || list.length >= 48) continue;
        const { code } = bus;
        const last = sent.get(code);
        const age = last ? clock - last.clock : Infinity;
        if (other(code, clock)) {
          // A passenger takes over the bus they are on.
          if (bus !== rider || (age >= 0 && age < 1)) {
            if (bus !== rider) sent.delete(code);
            continue;
          }
        } else if (
          age >= 0 &&
          age < 0.95 &&
          Math.abs(last!.delay + last!.rate * age - bus.delay) < 0.12
        )
          continue;
        const delay = Math.round(Math.max(0, bus.delay) * 100) / 100,
          rate = bus.step ? Math.round((1 - bus.rate) * 100) / 100 : 0;
        sent.set(code, { clock, delay, rate: rate! });
        list.push([code, delay, rate]);
      }
      if (!list.length) return null;
      next = clock + 0.2;
      return list;
    },
  };
}
