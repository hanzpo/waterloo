import { busLease } from "../src/bus-share.ts";

// One player at a time says how late each bus is. They keep it while they
// report it, unless a passenger asks for it.
export class Buses {
  records = new Map<
    number,
    { owner: any; clock: any; delay: number; rate: number; at: number }
  >();
  report(
    id: any,
    clock: number,
    list: number[][],
    now: number,
    riding: (id: any, code: any) => boolean,
  ) {
    const out: number[][] = [];
    for (const [code, delay, rate] of list) {
      const held = this.records.get(code);
      const mine = held?.owner === id;
      if (delay === undefined) {
        if (!mine) continue;
        this.records.delete(code);
        out.push([code]);
        continue;
      }
      const live = held && now - held.at < busLease * 1000;
      if (live && !mine && (riding(held.owner, code) || !riding(id, code)))
        continue;
      this.records.set(code, { owner: id, clock, delay, rate, at: now });
      out.push([code, delay, rate]);
    }
    return out;
  }
  leave(id: any) {
    const out: number[][] = [];
    for (const [code, { owner }] of this.records)
      if (owner === id) {
        this.records.delete(code);
        out.push([code]);
      }
    return out;
  }
  list(now: number) {
    const out: any[] = [];
    for (const [code, { owner, clock, delay, rate, at }] of this.records)
      if (now - at < busLease * 1000)
        out.push([owner, clock, [[code, delay, rate]]]);
      else this.records.delete(code);
    return out;
  }
}
