import type { Drawn, Visit } from "./computer-pages.ts";
import { codePairs } from "./code-pairs.ts";
import { cowPhotos, type Cow, type CowKind } from "./cow-photos.ts";
import { asset } from "./asset.ts";
import { labelLimit, labelPay } from "./gigs.ts";
import { shuffled } from "./interview-questions.ts";
import { accepted, funds } from "./my-account.ts";
import { add, dollars } from "./page.ts";
import { tone } from "./tones.ts";
import "./labelling.css";

type Box = Cow["box"];
interface Drawing {
  kind: CowKind;
  box: Box;
}
const photoBatch = 5,
  codeBatch = 6,
  // A right pick of code is worth this many boxes.
  codeWorth = 2,
  goodFit = 0.5,
  smallest = 0.02;
const kinds: [CowKind, string][] = [
  ["cow", "Big cow"],
  ["calf", "Baby cow"],
];

const area = ({ x0, y0, x1, y1 }: Box) =>
  Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
function overlap(a: Box, b: Box) {
  const both = area({
    x0: Math.max(a.x0, b.x0),
    y0: Math.max(a.y0, b.y0),
    x1: Math.min(a.x1, b.x1),
    y1: Math.min(a.y1, b.y1),
  });
  return both / (area(a) + area(b) - both || 1);
}
// Each box finds at most one animal of its own kind.
function grade(drawn: Drawing[], cows: Cow[]) {
  const right = new Set<Drawing>(),
    found = new Set<Cow>();
  for (const cow of cows)
    for (const box of drawn)
      if (
        !right.has(box) &&
        box.kind === cow.kind &&
        overlap(box.box, cow.box) >= goodFit
      ) {
        right.add(box);
        found.add(cow);
        break;
      }
  return { right, found, score: Math.max(0, 2 * right.size - drawn.length) };
}

export function drawLabel({ root, live }: Drawn, visit: Visit) {
  const head = add(root, "header");
  add(head, "h1", "", "Honk Data");
  const count = add(head, "strong"),
    body = add(root, "section");
  let total = 0;
  intro();

  function button(parent: HTMLElement, text: string, run: () => unknown) {
    const el = add(parent, "button", "main", text);
    el.onclick = run;
    return el;
  }

  function intro() {
    const jobs = add(body, "div", "jobs");
    const job = (title: string, about: string, run: () => void) => {
      const el = add(jobs, "button", "job");
      add(el, "strong", "", title);
      add(el, "span", "", about);
      el.onclick = run;
    };
    job(
      "Cow boxes",
      "Box each big cow and baby cow. " +
        dollars(labelPay) +
        " for each right box, less for each wrong one",
      () => photos(shuffled(cowPhotos).slice(0, photoBatch)),
    );
    job(
      "Code review",
      "Pick the answer with no bug. " +
        dollars(labelPay * codeWorth) +
        " for each right pick",
      () => reviews(shuffled(codePairs).slice(0, codeBatch)),
    );
  }

  function photos(list: typeof cowPhotos) {
    let at = 0;
    next();

    function next() {
      const { file, cows } = list[at],
        boxes: Drawing[] = [];
      let kind: CowKind = "cow",
        draft: Drawing | undefined,
        checked: ReturnType<typeof grade> | undefined;
      count.textContent = "Photo " + (at + 1) + " of " + list.length;
      body.replaceChildren();
      const tools = add(body, "div", "bar"),
        picks = kinds.map(([id, label]) => {
          const el = add(tools, "button", "pick " + id, label);
          el.onclick = () => {
            kind = id;
            picks.forEach(
              (pick, i) => (pick.ariaPressed = String(kinds[i][0] === id)),
            );
          };
          el.ariaPressed = String(id === kind);
          return el;
        });
      const frame = add(body, "div", "photo"),
        image = add(frame, "img"),
        layer = add(frame, "div"),
        bar = add(body, "div", "bar");
      image.src = asset("/cows/" + file + ".webp");
      image.alt = "";
      image.draggable = false;

      const outline = (box: Box, className: string) => {
        const el = add(layer, "i", className);
        el.style.left = box.x0 * 100 + "%";
        el.style.top = box.y0 * 100 + "%";
        el.style.width = (box.x1 - box.x0) * 100 + "%";
        el.style.height = (box.y1 - box.y0) * 100 + "%";
      };
      function draw() {
        layer.replaceChildren();
        for (const box of boxes)
          outline(
            box.box,
            box.kind +
              (!checked ? "" : checked.right.has(box) ? " right" : " wrong"),
          );
        if (draft) outline(draft.box, draft.kind);
        if (checked)
          for (const cow of cows)
            if (!checked.found.has(cow)) outline(cow.box, cow.kind + " missed");
        undo.disabled = !boxes.length || !!checked;
      }
      const spot = (e: PointerEvent) => {
        const view = frame.getBoundingClientRect();
        return [
          (e.clientX - view.left) / view.width,
          (e.clientY - view.top) / view.height,
        ].map((v) => Math.min(1, Math.max(0, v)));
      };
      let from: number[] | undefined;
      frame.onpointerdown = (e) => {
        if (checked || e.button) return;
        frame.setPointerCapture(e.pointerId);
        from = spot(e);
      };
      frame.onpointermove = (e) => {
        if (!from) return;
        const [x, y] = spot(e);
        draft = {
          kind,
          box: {
            x0: Math.min(x, from[0]),
            y0: Math.min(y, from[1]),
            x1: Math.max(x, from[0]),
            y1: Math.max(y, from[1]),
          },
        };
        draw();
      };
      frame.onpointerup = () => {
        const box = draft?.box;
        if (box && box.x1 - box.x0 > smallest && box.y1 - box.y0 > smallest) {
          boxes.push(draft!);
          tone(700, 0.05, 0.02);
        }
        from = draft = undefined;
        draw();
      };
      frame.onpointercancel = () => {
        from = draft = undefined;
        draw();
      };

      const undo = button(bar, "Undo", () => {
        boxes.pop();
        draw();
      });
      const submit = button(bar, "Submit", () => {
        if (!checked) {
          checked = grade(boxes, cows);
          total += checked.score;
          tone(checked.found.size === cows.length ? 780 : 260, 0.15, 0.03);
          result.textContent =
            checked.found.size + " of " + cows.length + " found";
          submit.textContent = at + 1 < list.length ? "Next" : "Finish";
          tools.hidden = true;
          draw();
        } else if (++at < list.length) next();
        else finish();
      });
      const result = add(bar, "strong");
      draw();
    }
  }

  function reviews(list: typeof codePairs) {
    let at = 0;
    next();

    function next() {
      const pair = list[at],
        goodFirst = Math.random() < 0.5,
        answers = goodFirst ? [pair.good, pair.bad] : [pair.bad, pair.good];
      count.textContent = "Task " + (at + 1) + " of " + list.length;
      body.replaceChildren();
      add(body, "p", "prompt", pair.prompt);
      const sides = add(body, "div", "sides"),
        bar = add(body, "div", "bar"),
        result = add(body, "p", "why");
      const panes = answers.map((code, i) => {
        const pane = add(sides, "div", "answer");
        add(pane, "strong", "", "Response " + "AB"[i]);
        const pre = add(pane, "pre");
        code.split("\n").forEach((text) => add(pre, "span", "", text + "\n"));
        return pane;
      });
      const choices = answers.map((_, i) =>
        button(bar, "Response " + "AB"[i] + " is better", () => choose(i)),
      );
      function choose(i: number) {
        const right = (i === 0) === goodFirst,
          bad = goodFirst ? 1 : 0;
        if (right) total += codeWorth;
        tone(right ? 780 : 260, 0.15, 0.03);
        choices.forEach((el) => el.remove());
        panes[1 - bad].classList.add("right");
        panes[bad].classList.add("wrong");
        panes[bad]
          .querySelectorAll("span")
          [pair.line - 1]?.classList.add("bug");
        result.textContent = (right ? "Right. " : "Wrong. ") + pair.why;
        button(bar, at + 1 < list.length ? "Next" : "Finish", () =>
          ++at < list.length ? next() : finish(),
        );
      }
    }
  }

  function finish() {
    const right = Math.min(total, labelLimit);
    total = 0;
    count.textContent = "";
    body.replaceChildren();
    add(body, "p", "sum", dollars(right * labelPay));
    if (!right) {
      button(body, "New batch", () => visit("label"));
      return;
    }
    const collect = button(body, "Collect pay", async () => {
      collect.disabled = true;
      const paid = await accepted(funds.label(right));
      if (!live()) return;
      if (!paid) return void (collect.disabled = false);
      tone(880, 0.2, 0.03);
      visit("label");
    });
  }
}
