import { busLease } from "../src/bus-share.js";

// One player at a time says how late each bus or car is. They keep it while they
// report it, unless a passenger asks for it.
export class Buses {
  records = new Map();
  report(id, clock, list, now, riding) {
    const out = [];
    for (const [code, delay, rate, side] of list) {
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
      this.records.set(code, { owner: id, clock, delay, rate, side, at: now });
      out.push([code, delay, rate, side]);
    }
    return out;
  }
  leave(id) {
    const out = [];
    for (const [code, { owner }] of this.records)
      if (owner === id) {
        this.records.delete(code);
        out.push([code]);
      }
    return out;
  }
  list(now) {
    const out = [];
    for (const [code, { owner, clock, delay, rate, side, at }] of this.records)
      if (now - at < busLease * 1000)
        out.push([owner, clock, [[code, delay, rate, side]]]);
      else this.records.delete(code);
    return out;
  }
}
