import { segments } from "./moderation.ts";
import { chatLimit } from "./session.ts";

function words(text: string) {
  const span = document.createElement("span");
  for (const part of segments(text)) {
    if (!part.hidden) span.append(part.text);
    else {
      const hidden = document.createElement("span");
      hidden.className = "blurred";
      hidden.textContent = part.text;
      span.append(hidden);
    }
  }
  return span;
}

export function chatBox({
  say,
  stop,
  resume,
  notify,
}: {
  say: (text: string) => string;
  stop: () => void;
  resume: () => void;
  notify: (msg: string, time?: number) => void;
}) {
  const box = document.getElementById("chat")!;
  const log = box.querySelector("ol")!;
  const form = box.querySelector("form")!;
  const input = form.querySelector("input")!;
  input.maxLength = chatLimit;
  let fade: ReturnType<typeof setTimeout>;
  function show(lines: boolean) {
    box.classList.toggle("quiet", (!lines && form.hidden) as boolean);
    clearTimeout(fade);
    if (lines && form.hidden)
      fade = setTimeout(() => box.classList.add("quiet"), 12000);
  }
  function open() {
    stop();
    input.placeholder = "Message everyone";
    form.hidden = false;
    show(false);
    input.focus();
  }
  function close() {
    if (form.hidden) return;
    input.value = "";
    form.hidden = true;
    input.blur();
    show(true);
    resume();
  }
  form.onsubmit = (e: SubmitEvent) => {
    e.preventDefault();
    const error = input.value.trim() && say(input.value);
    if (error) notify(error);
    close();
  };
  input.onkeydown = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.code === "Escape") {
      e.preventDefault();
      close();
    }
  };
  input.onkeyup = (e: KeyboardEvent) => e.stopPropagation();
  input.onblur = () => {
    if (!form.hidden && !input.value.trim()) close();
  };
  function append(line: HTMLLIElement) {
    log.append(line);
    while (log.children.length > 8) log.firstChild!.remove();
    show(true);
    return line;
  }
  function add(name: string, text: string, mine?: boolean) {
    const line = document.createElement("li");
    const who = words(name);
    who.className = mine ? "name mine" : "name";
    line.append(who, words(text));
    return append(line);
  }
  function event(text: string) {
    const line = document.createElement("li");
    line.className = "event";
    line.textContent = text;
    append(line);
  }
  function hint() {
    // Local to this player's log. Only form submissions go through say().
    add("System", "Press / to chat").classList.add("hint");
  }
  return { open, close, add, event, hint, typing: () => !form.hidden };
}
