import type { Drawn, Visit } from "./computer-pages.ts";
import type { Box, Scan } from "./scan.ts";
import { game } from "./game.ts";
import { labelLimit, labelPay } from "./gigs.ts";
import { accepted, funds } from "./my-account.ts";
import { add, dollars } from "./page.ts";
import { grade, makeScans, scanHeight, scanWidth } from "./scan.ts";
import { tone } from "./tones.ts";
import "./labelling.css";

const batch = 5,
  density = 24,
  smallest = 0.8;

export function drawLabel({ root, live }: Drawn, visit: Visit) {
  const head = add(root, "header");
  add(head, "h1", "", "Honk Data");
  const count = add(head, "strong"),
    body = add(root, "section");
  intro();

  function button(text: string, run: () => unknown) {
    const el = add(body, "button", "main", text);
    el.onclick = run;
    return el;
  }

  function intro() {
    add(
      body,
      "p",
      "rule",
      "Drag a box around each car. " +
        dollars(labelPay) +
        " for each right box, less for each wrong one.",
    );
    button("Start batch", () => {
      const { fleet, walls } = game.world,
        scans = makeScans(fleet.cars, walls, batch);
      if (scans.length) work(scans);
      else {
        body.replaceChildren();
        add(body, "p", "rule", "No scans are ready. Try again later.");
      }
    });
  }

  function work(scans: Scan[]) {
    let at = 0,
      total = 0;
    next();

    function next() {
      const { points, cars } = scans[at],
        boxes: Box[] = [];
      let draft: Box | undefined, checked: ReturnType<typeof grade> | undefined;
      count.textContent = "Scan " + (at + 1) + " of " + scans.length;
      body.replaceChildren();
      const canvas = add(body, "canvas", "scan"),
        g = canvas.getContext("2d")!,
        bar = add(body, "div", "bar");
      canvas.width = scanWidth * density;
      canvas.height = scanHeight * density;

      const outline = (box: Box, colour: string, dash: number[] = []) => {
        g.strokeStyle = colour;
        g.lineWidth = 3;
        g.setLineDash(dash);
        g.strokeRect(
          box.x0 * density,
          box.y0 * density,
          (box.x1 - box.x0) * density,
          (box.y1 - box.y0) * density,
        );
      };
      function draw() {
        g.fillStyle = "#0d1114";
        g.fillRect(0, 0, canvas.width, canvas.height);
        g.fillStyle = "#b9d7e6";
        for (let i = 0; i < points.length; i += 2)
          g.fillRect(
            points[i] * density - 1,
            points[i + 1] * density - 1,
            2.4,
            2.4,
          );
        for (const box of boxes)
          outline(
            box,
            !checked
              ? "#ffd137"
              : checked.right.has(box)
                ? "#5fd07a"
                : "#f0604d",
          );
        if (draft) outline(draft, "#ffd137");
        if (checked)
          for (const car of cars)
            if (!checked.found.has(car)) outline(car, "#ffffff", [10, 8]);
        undo.disabled = !boxes.length || !!checked;
      }
      const spot = (e: PointerEvent) => {
        const view = canvas.getBoundingClientRect();
        return [
          ((e.clientX - view.left) / view.width) * scanWidth,
          ((e.clientY - view.top) / view.height) * scanHeight,
        ].map((v, i) => Math.min(i ? scanHeight : scanWidth, Math.max(0, v)));
      };
      let from: number[] | undefined;
      canvas.onpointerdown = (e) => {
        if (checked || e.button) return;
        canvas.setPointerCapture(e.pointerId);
        from = spot(e);
      };
      canvas.onpointermove = (e) => {
        if (!from) return;
        const [x, y] = spot(e);
        draft = {
          x0: Math.min(x, from[0]),
          y0: Math.min(y, from[1]),
          x1: Math.max(x, from[0]),
          y1: Math.max(y, from[1]),
        };
        draw();
      };
      canvas.onpointerup = () => {
        if (
          draft &&
          draft.x1 - draft.x0 > smallest &&
          draft.y1 - draft.y0 > smallest
        ) {
          boxes.push(draft);
          tone(700, 0.05, 0.02);
        }
        from = draft = undefined;
        draw();
      };
      canvas.onpointercancel = () => {
        from = draft = undefined;
        draw();
      };

      const undo = add(bar, "button", "main", "Undo");
      undo.onclick = () => {
        boxes.pop();
        draw();
      };
      const submit = add(bar, "button", "main", "Submit");
      submit.onclick = () => {
        if (!checked) {
          checked = grade(boxes, cars);
          total += checked.score;
          tone(checked.found.size === cars.length ? 780 : 260, 0.15, 0.03);
          result.textContent =
            checked.found.size + " of " + cars.length + " cars";
          submit.textContent = at + 1 < scans.length ? "Next" : "Finish";
          draw();
        } else if (++at < scans.length) next();
        else finish();
      };
      const result = add(bar, "strong");
      draw();
    }

    function finish() {
      const right = Math.min(total, labelLimit);
      count.textContent = "";
      body.replaceChildren();
      add(body, "p", "sum", dollars(right * labelPay));
      if (!right) {
        button("New batch", () => visit("label"));
        return;
      }
      const collect = button("Collect pay", async () => {
        collect.disabled = true;
        const paid = await accepted(funds.label(right));
        if (!live()) return;
        if (!paid) return void (collect.disabled = false);
        tone(880, 0.2, 0.03);
        visit("label");
      });
    }
  }
}
