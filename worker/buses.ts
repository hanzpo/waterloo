import type { BusNews, BusReport } from "../src/protocol.ts";
import { busLease } from "../src/bus-share.ts";

// One player at a time says how late each bus is. They keep it while they
// report it, unless a passenger asks for it.
export class Buses {
  records = new Map<
    number,
    { owner: number; clock: number; delay: number; rate: number; at: number }
  >();
  report(
    id: number,
    clock: number,
    list: BusReport[],
    now: number,
    riding: (id: number, code: number) => boolean,
  ) {
    const out: BusReport[] = [];
    for (const report of list) {
      const code = report[0];
      const held = this.records.get(code);
      const mine = held?.owner === id;
      if (report.length === 1) {
        if (!mine) continue;
        this.records.delete(code);
        out.push([code]);
        continue;
      }
      const [, delay, rate] = report;
      const live = held && now - held.at < busLease * 1000;
      if (live && !mine && (riding(held.owner, code) || !riding(id, code)))
        continue;
      this.records.set(code, { owner: id, clock, delay, rate, at: now });
      out.push([code, delay, rate]);
    }
    return out;
  }
  leave(id: number) {
    const out: BusReport[] = [];
    for (const [code, { owner }] of this.records)
      if (owner === id) {
        this.records.delete(code);
        out.push([code]);
      }
    return out;
  }
  list(now: number) {
    const out: BusNews[] = [];
    for (const [code, { owner, clock, delay, rate, at }] of this.records)
      if (now - at < busLease * 1000)
        out.push([owner, clock, [[code, delay, rate]]]);
      else this.records.delete(code);
    return out;
  }
}
