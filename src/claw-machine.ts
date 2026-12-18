// Original soft toys for both the cabinet windows and the timing game.
// All positions on the prize bed are in the same drawing coordinates.
const colours = ["#fff3d0", "#f8c262", "#caabf9", "#9ee3cc", "#ff9ab5"];
const animals = ["rabbit", "duck", "bear", "frog", "cat"];

export function drawPrize(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  type: number,
) {
  const fill = colours[type],
    ink = "#452f4c";
  g.save();
  g.translate(x, y);
  g.scale(r / 20, r / 20);
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    c: string,
    angle = 0,
  ) {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    g.fill();
  }
  oval(0, 12, 16, 9, fill);
  for (const s of [-1, 1]) {
    if (type === 0 || type === 2 || type === 4) {
      const h = type === 0 ? 13 : 7;
      oval(11 * s, -12, 6, h, fill, s * 0.29);
      oval(11 * s, -12, 3, h * 0.73, "#ed849c", s * 0.29);
    } else if (type === 3) oval(10 * s, -10, 7, 7, fill);
  }
  oval(0, 0, 19, 15, fill);
  for (const s of [-1, 1]) {
    oval(s * 6.9, -2, 2.1, 2.8, ink);
    oval(s * 7.45, -3, 0.8, 0.8, "white");
    oval(s * 11, 3, 3.4, 1.94, "#f08599");
    oval(s * 11, 16, 5.3, 4, "#fff2e7");
  }
  if (type === 1) oval(0, 3, 7, 3, "#f67739");
  else {
    oval(0, 4, 5, 3.65, "#fff9f3");
    oval(0, 2, 2.21, 1.32, ink);
  }
  g.restore();
}

const prizes = [
  [85, 112],
  [174, 123],
  [277, 102],
  [128, 181],
  [248, 178],
];
const sweep = (elapsed: number, period: number) =>
  0.5 - 0.5 * Math.cos((elapsed * Math.PI) / period);
let wins = 0;
export function playClaw(
  panel: HTMLDialogElement,
  open: (title?: string) => void,
  tone: (f: number, d: number, g?: number, wave?: string) => void,
) {
  open("UniClaw");
  const board = document.createElement("canvas");
  board.width = 720;
  board.height = 460;
  board.style.width = "100%";
  board.setAttribute(
    "aria-label",
    "Move the claw along each axis to grab a plush toy",
  );
  const prompt = document.createElement("p");
  prompt.setAttribute("aria-live", "polite");
  const button = document.createElement("button");
  button.className = "gold";
  panel.append(board, prompt, button);
  const g = board.getContext("2d")!;
  g.scale(2, 2);
  let start = performance.now(),
    phase = 0,
    x: number,
    y: number,
    caught: number,
    turn = 0,
    request: number;
  function instruction() {
    prompt.textContent =
      phase === 0
        ? "Line up with a plush toy, then choose the depth."
        : phase === 1
          ? "Stop the ring over the toy to drop the claw."
          : phase === 2
            ? "Grabbing…"
            : caught < 0
              ? "Missed! Line up with the centre of a toy."
              : "You won the " +
                animals[(caught + turn) % 5] +
                "! Plush toys won this session · " +
                wins;
    button.textContent = [
      "Lock position ↔",
      "Drop claw ↕",
      "Grabbing…",
      "Play again",
    ][phase];
    button.disabled = phase === 2;
    if (!button.disabled) button.focus();
  }
  button.onclick = () => {
    if (phase === 2) return;
    start = performance.now();
    if (phase === 3) {
      phase = 0;
      turn = (turn + 1) % 5;
    } else if (phase === 0) phase = 1;
    else {
      phase = 2;
      caught = prizes.findIndex(([u, v]) => Math.hypot(u - x, v - y) < 22);
    }
    tone(phase === 2 ? 293 : 466, 0.09);
    instruction();
    // A finished cabinet is idle until the player starts the next round.
    if (!request) draw(start);
  };
  function draw(now: number) {
    if (!panel.open || !board.isConnected) return;
    const elapsed = Math.max(now - start, 0);
    if (!phase) {
      x = 53 + 266 * sweep(elapsed, 1550);
      y = 90;
    }
    if (phase === 1) y = 90 + 110 * sweep(elapsed, 1160);
    const drop = phase < 2 ? 0 : Math.min(1, elapsed / 470);
    const lift =
      phase < 2 ? 0 : Math.min(1, Math.max(0, (elapsed - 555) / 450));
    const returnTrip =
      phase < 2 ? 0 : Math.min(1, Math.max(0, (elapsed - 1005) / 530));
    const won = caught >= 0 && phase >= 2;
    const cx = x + (34 - x) * returnTrip,
      cy = y + (183 - y) * returnTrip;
    const hook = cy - 53 + 47 * (drop - lift);
    const gap = 21 - 12 * lift + 12 * returnTrip;
    const rect = (x: number, y: number, w: number, h: number, c: string) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    };
    const line = (p: number[][], c: string, w: number) => {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.beginPath();
      for (const [x, y] of p) g.lineTo(x, y);
      g.stroke();
    };
    rect(0, 0, 360, 230, "#cc528d");
    rect(5, 5, 350, 218, "#52355d");
    rect(10, 74, 340, 145, "#bd5892");
    rect(14, 78, 332, 137, "#ee9aba");
    rect(15, 161, 39, 53, "#6e336c");
    rect(15, 161, 39, 4, "#ffd366");
    for (const [i, [u, v]] of prizes.entries()) {
      if (won && i === caught && drop === 1) continue;
      drawPrize(g, u, v, 23, (i + turn) % 5);
    }
    if (phase < 2) {
      g.setLineDash([4, 5]);
      line(
        [
          [x, 67],
          [x, 214],
        ],
        "#fff8cf",
        2,
      );
      g.setLineDash([]);
      if (phase === 1) {
        g.beginPath();
        g.arc(x, y, 22, 0, Math.PI * 2);
        g.lineWidth = 3;
        g.strokeStyle = "#ffffb4";
        g.stroke();
      }
    }
    rect(9, 14, 342, 4, "#c9bbd5");
    rect(cx - 13, 10, 26, 12, "#f7cdd9");
    rect(cx - 1.7, 21, 3.4, hook - 30, "#fff2dc");
    if (won && drop === 1)
      drawPrize(g, cx, hook + 10 + 41 * returnTrip, 23, (caught + turn) % 5);
    g.lineCap = "round";
    g.lineJoin = "round";
    for (const d of [-1, 1]) {
      const rail = [
        [cx, hook - 14],
        [cx + d * gap, hook],
        [cx + d * (gap - 6), hook + 12],
      ];
      line(rail, "#643f66", 6);
      line(rail, "#ffecfe", 3);
    }
    rect(cx - 8, hook - 18, 16, 10, "#ffd76f");
    if (elapsed >= 1535 && phase === 2) {
      phase = 3;
      if (won) wins++;
      tone(won ? 880 : 233, 0.21);
      instruction();
    }
    request = phase === 3 ? 0 : requestAnimationFrame(draw);
  }
  instruction();
  draw(start);
  panel.addEventListener("close", () => cancelAnimationFrame(request), {
    once: true,
  });
}
