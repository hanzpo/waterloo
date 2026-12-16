import { censor } from "./moderation.ts";

type Timer = ReturnType<typeof setTimeout>;

function listed(names: string[]) {
  const shown = names.map(censor);
  return shown.length > 2 ? shown.length + " people" : shown.join(" and ");
}

// Joins are grouped for a moment. A leave waits so a quick reconnect shows
// nothing at all.
export function arrivals(noticed: (text: string) => void) {
  const joining: string[] = [],
    leaving = new Map<string, number>();
  let soon: Timer | undefined, later: Timer | undefined;
  function settle() {
    if (later || !leaving.size) return;
    const due = Math.min(...leaving.values()) - performance.now();
    later = setTimeout(
      () => {
        later = undefined;
        const cut = performance.now() + 1500,
          gone: string[] = [];
        for (const [name, at] of leaving)
          if (at <= cut) {
            gone.push(name);
            leaving.delete(name);
          }
        if (gone.length) noticed(listed(gone) + " left");
        settle();
      },
      Math.max(0, due),
    );
  }
  return {
    joined(name: string) {
      if (leaving.delete(name)) return;
      joining.push(name);
      soon ??= setTimeout(() => {
        soon = undefined;
        if (joining.length) noticed(listed(joining.splice(0)) + " joined");
      }, 2000);
    },
    left(name: string) {
      const i = joining.indexOf(name);
      if (i >= 0) return void joining.splice(i, 1);
      leaving.set(name, performance.now() + 10000);
      settle();
    },
    clear() {
      clearTimeout(soon);
      clearTimeout(later);
      soon = later = undefined;
      joining.length = 0;
      leaving.clear();
    },
  };
}
