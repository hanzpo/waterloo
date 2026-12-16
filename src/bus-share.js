// How late each bus or car is, as told by the one player who has it, and how
// far it is to the right of its lane. The session clock, the delay and its
// rate of change give the delay at any moment.
export const busLease = 2.6;

export function busShare() {
  const records = new Map();
  const sent = new Map();
  const freed = new Set();
  let me = -1,
    next = 0;
  const other = (code, clock) => {
    const rec = records.get(code);
    return rec && rec.owner !== me && Math.abs(clock - rec.clock) < busLease
      ? rec
      : null;
  };
  return {
    records,
    reset(slot) {
      me = slot;
      records.clear();
      sent.clear();
      freed.clear();
    },
    hear(groups) {
      for (const [owner, clock, list] of groups)
        for (const [code, delay, rate, side] of list)
          if (delay === undefined) records.delete(code);
          else records.set(code, { owner, clock, delay, rate, side });
    },
    // The delay to follow, or undefined for a bus this player has.
    follow(code, clock) {
      const rec = other(code, clock);
      return rec
        ? Math.max(0, rec.delay + rec.rate * (clock - rec.clock))
        : undefined;
    },
    rate: (code) => records.get(code)?.rate ?? 0,
    side: (code) => records.get(code)?.side ?? 0,
    free(code) {
      if (sent.delete(code)) freed.add(code);
    },
    // What to tell the others now. A bus is repeated once a second, and at
    // once when its delay is no longer what they would work out.
    report(active, clock, rider) {
      if (Math.abs(clock - next) > 1) next = clock;
      if (clock < next) return null;
      const list = [];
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
          // A car that keeps its timetable is in the same place for everyone.
          (bus.kind === "car" && !last && bus.delay < 0.4 && Math.abs(bus.side) < 0.05) ||
          (age >= 0 &&
            age < 0.95 &&
            Math.abs(last.delay + last.rate * age - bus.delay) < 0.12 &&
            Math.abs(last.side - bus.side) < 0.2)
        )
          continue;
        const delay = Math.round(Math.max(0, bus.delay) * 100) / 100,
          rate = bus.step ? Math.round((1 - bus.rate) * 100) / 100 : 0,
          side = Math.round(bus.side * 100) / 100;
        sent.set(code, { clock, delay, rate, side });
        list.push([code, delay, rate, side]);
      }
      if (!list.length) return null;
      next = clock + 0.2;
      return list;
    },
  };
}
