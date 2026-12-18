import type { Job } from "./coop.ts";
import { interviewLength } from "./coop.ts";
import {
  asks,
  filler,
  goodbye,
  hello,
  jokes,
  laugh,
  misses,
  nods,
  noises,
  popups,
} from "./interview-lines.ts";
import { accepted, funds, me } from "./my-account.ts";
import { add, shuffled } from "./page.ts";
import { panel } from "./panel.ts";
import { tone } from "./tones.ts";

type Need = "mute" | "unmute" | "like" | "laugh" | "close";
type Act = "mic" | "like" | "laugh" | "close";

const colours = ["#c5d9f5", "#e1c7f0", "#f6d1b1", "#c4e7cf", "#f5c9cc"];
// The time to react, from the first moment to the last.
const slowest = 3200,
  fastest = 1500;

const icon = (path: string) =>
  '<svg viewBox="0 0 20 20" aria-hidden="true">' + path + "</svg>";
const micPath =
  '<rect x="7" y="2.5" width="6" height="10" rx="3"/><path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5"/>';
const icons = {
  mic: icon(micPath),
  micOff: icon(micPath + '<path d="M3 3l14 14"/>'),
  like: icon(
    '<path d="M3 9h3v8H3ZM6 9l3-6a1.6 1.6 0 0 1 3 .8V8h4.2a1.8 1.8 0 0 1 1.8 2.2l-1.2 5.3A2 2 0 0 1 14.8 17H6"/>',
  ),
  laugh: icon(
    '<circle cx="10" cy="10" r="7.5"/><path d="M6.5 11h7a3.5 3.5 0 0 1-7 0ZM7.3 7.6h.1M12.6 7.6h.1"/>',
  ),
  leave: icon(
    '<path d="M2.5 11.5c4.5-4 10.5-4 15 0l-1.8 2.2-3-1.2v-2.2a9 9 0 0 0-5.4 0v2.2l-3 1.2Z" fill="currentColor" stroke="none"/>',
  ),
  close: icon('<path d="M5 5l10 10M15 5 5 15"/>'),
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
const clockText = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return (
    String(Math.floor(s / 60)).padStart(2, "0") +
    ":" +
    String(s % 60).padStart(2, "0")
  );
};
const between = (low: number, high: number) =>
  low + Math.random() * (high - low);

function tile(
  stage: HTMLElement,
  name: string,
  className: string,
  colour: string,
) {
  const el = add(stage, "div", "tile " + className),
    face = add(el, "span", "face", initials(name) || "?"),
    label = add(el, "span", "name");
  face.style.background = colour;
  add(label, "span", "", name);
  return { el, label };
}
function control(parent: HTMLElement, className: string, label: string) {
  const el = add(parent, "button", className);
  el.innerHTML = icons[className as keyof typeof icons] + "<span></span>";
  el.lastElementChild!.textContent = label;
  return el;
}

const keys: Record<string, Act> = {
  KeyM: "mic",
  KeyL: "like",
  KeyH: "laugh",
  KeyX: "close",
};
const tips: [icon: keyof typeof icons, text: string, key: string][] = [
  ["micOff", "Mute when there's noise in your room", "M"],
  ["mic", "Unmute when they ask you something", "M"],
  ["like", "Like when they ask if it makes sense", "L"],
  ["laugh", "Laugh when they laugh at their own joke", "H"],
  ["close", "Close messages that pop up on your shared screen", "X"],
];

// The screen before the call says what can go wrong and how to fix it.
export function joinCall(
  call: HTMLElement,
  job: Job,
  host: string,
  live: () => boolean,
  after: (saved: boolean) => void,
) {
  call.replaceChildren();
  const lobby = add(call, "div", "lobby");
  add(lobby, "h2", "", "Interview: " + job.title);
  add(lobby, "p", "with", job.org + " with " + host);
  const card = add(lobby, "div", "tips");
  add(card, "h3", "", "Interview tips");
  add(
    card,
    "p",
    "",
    "Things will go wrong on this call. Fix each one before the bar runs out.",
  );
  const list = add(card, "ul");
  for (const [name, text, key] of tips) {
    const row = add(list, "li");
    add(row, "span", "icon").innerHTML = icons[name];
    add(row, "span", "", text);
    add(row, "kbd", "", key);
  }
  add(lobby, "button", "join", "Join now").onclick = () =>
    startCall(call, job, host, live, after);
}

// An online interview where things keep going wrong. The score is the number
// of moments the player handled in time.
function startCall(
  call: HTMLElement,
  job: Job,
  host: string,
  live: () => boolean,
  after: (saved: boolean) => void,
) {
  // Each line comes up once in a call.
  const decks = new Map<unknown[], unknown[]>();
  const pick = <V>(list: V[]): V => {
    let deck = decks.get(list) as V[] | undefined;
    if (!deck?.length) decks.set(list, (deck = shuffled(list)));
    return deck.pop()!;
  };
  const started = performance.now(),
    self = me.name || "You",
    fill = (text: string) =>
      text.replaceAll("{org}", job.org).replaceAll("{name}", self);
  let score = 0,
    handled = 0,
    ended = false,
    muted = true,
    // The moment that waits for the player, with what settles it.
    open: { need: Need; settle: (right: boolean) => void } | null = null;
  const timers = new Set<number>();
  const later = (ms: number, run: () => void) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      if (!ended) run();
    }, ms);
    timers.add(id);
  };
  const wait = (ms: number) => new Promise<void>((done) => later(ms, done));

  call.replaceChildren();
  const bar = add(call, "div", "bar"),
    time = add(bar, "span", "time", "00:00");
  add(bar, "span", "title", "Interview: " + job.title);
  add(bar, "span", "presenting", "You're presenting");
  const pips = add(bar, "div", "pips");
  for (let i = 0; i < interviewLength; i++) add(pips, "i");
  const controls = add(bar, "div", "controls"),
    likeButton = control(controls, "like", "Like"),
    laughButton = control(controls, "laugh", "Laugh"),
    micButton = control(controls, "mic", ""),
    leave = control(controls, "leave", "Leave");

  const stage = add(call, "div", "stage"),
    them = tile(stage, host, "host", colours[host.length % colours.length]),
    mine = tile(stage, self, "me", "#d6d6d6"),
    mineMic = add(mine.label, "i"),
    toast = add(stage, "div", "toast");
  toast.hidden = true;
  const timer = add(add(call, "div", "timer"), "i");
  const captions = add(call, "div", "captions");

  function setMuted(on: boolean) {
    muted = on;
    micButton.innerHTML =
      (on ? icons.micOff : icons.mic) +
      "<span>" +
      (on ? "Unmute" : "Mute") +
      "</span>";
    micButton.ariaPressed = String(on);
    mineMic.innerHTML = on ? icons.micOff : "";
  }
  setMuted(true);

  function say(who: string, text: string, hold = 1400) {
    const line = add(captions, "p");
    add(line, "b", "", who);
    line.append(text);
    while (captions.children.length > 2) captions.firstElementChild!.remove();
    const speaker = who === host ? them : mine;
    speaker.el.classList.add("speaking");
    later(hold, () => speaker.el.classList.remove("speaking"));
  }
  function react(kind: "like" | "laugh") {
    const el = add(mine.el, "span", "react");
    el.innerHTML = icons[kind];
    later(1400, () => el.remove());
  }

  function act(what: Act) {
    if (ended) return;
    if (what === "mic") setMuted(!muted);
    else if (what === "like" || what === "laugh") react(what);
    if (!open) return;
    const did: Need = what === "mic" ? (muted ? "mute" : "unmute") : what;
    open.settle(did === open.need);
  }
  likeButton.onclick = () => act("like");
  laughButton.onclick = () => act("laugh");
  micButton.onclick = () => act("mic");
  leave.onclick = () => end();
  const onKey = (e: KeyboardEvent) => {
    if (!keys[e.code] || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) act(keys[e.code]);
  };
  addEventListener("keydown", onKey, true);

  const watch = setInterval(() => {
    if (!live() || !panel.open) {
      void end();
      return;
    }
    time.textContent = clockText(performance.now() - started);
  }, 250);

  // Waits for the player's next action, or for the time to run out.
  function moment(need: Need, time: number) {
    return new Promise<boolean>((done) => {
      const settle = (right: boolean) => {
        if (open?.settle !== settle) return;
        open = null;
        timer.parentElement!.classList.remove("on");
        pips.children[handled++]?.classList.add(right ? "hit" : "miss");
        tone(right ? 780 : 220, right ? 0.12 : 0.2, 0.03);
        done(right);
      };
      open = { need, settle };
      timer.style.transition = "none";
      timer.style.transform = "scaleX(1)";
      timer.parentElement!.classList.add("on");
      void timer.offsetWidth;
      timer.style.transition = "transform " + time + "ms linear";
      timer.style.transform = "scaleX(0)";
      later(time, () => settle(false));
    });
  }

  async function play(need: Need, time: number) {
    if (need === "mute") {
      say(self, pick(noises), time);
      const right = await moment(need, time);
      mine.el.classList.remove("speaking");
      if (right) score++;
      else say(host, pick(misses.mute));
      return;
    }
    if (need === "unmute") {
      const [ask, reply] = pick(asks);
      say(host, ask);
      if (await moment(need, time)) {
        score++;
        say(self, fill(reply));
      } else say(host, pick(misses.unmute));
      return;
    }
    if (need === "close") {
      const [from, text, read] = pick(popups);
      toast.replaceChildren();
      add(toast, "b", "", from);
      add(toast, "span", "", fill(text));
      const close = add(toast, "button");
      close.innerHTML = icons.close;
      close.ariaLabel = "Close";
      close.onclick = () => act("close");
      toast.hidden = false;
      const right = await moment(need, time);
      toast.hidden = true;
      if (right) score++;
      else say(host, fill(read));
      return;
    }
    if (need === "laugh") {
      say(host, pick(jokes));
      await wait(1400);
      say(host, laugh);
    } else say(host, pick(nods));
    if (await moment(need, time)) score++;
    else say(host, pick(misses[need]));
  }

  async function run() {
    await wait(1200);
    say(host, pick(hello));
    let last: Need | null = null;
    for (let i = 0; i < interviewLength; i++) {
      for (let n = Math.random() < 0.4 ? 2 : 1; n > 0; n--) {
        await wait(between(1800, 3000));
        say(host, fill(pick(filler)));
      }
      await wait(between(1200, 2600));
      const choices: Need[] = [
        muted ? "unmute" : "mute",
        "like",
        "laugh",
        "close",
      ].filter((need) => need !== last) as Need[];
      last = choices[Math.floor(Math.random() * choices.length)];
      await play(
        last,
        slowest - ((slowest - fastest) * i) / (interviewLength - 1),
      );
    }
    await wait(1800);
    say(host, goodbye);
    await wait(2400);
    void end();
  }

  // Someone who leaves early keeps what went right so far.
  async function end() {
    if (ended) return;
    ended = true;
    clearInterval(watch);
    removeEventListener("keydown", onKey, true);
    for (const id of timers) clearTimeout(id);
    open = null;
    const length = clockText(performance.now() - started);
    call.replaceChildren();
    const done = add(call, "div", "ended");
    add(done, "h3", "", "You left the meeting");
    add(done, "p", "", length);
    done.append(pips);
    add(done, "p", "", score + " of " + interviewLength + " handled");
    const saved = await accepted(funds.interview(job.id, score));
    if (!live()) return;
    add(
      done,
      "button",
      "join",
      saved ? "Go to Rankings" : "Back to Interviews",
    ).onclick = () => after(saved);
  }

  void run();
}
