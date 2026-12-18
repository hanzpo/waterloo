import type { Job } from "./coop.ts";
import { payStub, termMonths } from "./coop.ts";
import { funds } from "./my-account.ts";
import { add, dollars } from "./page.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";
import "./work-term.css";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

// Waterloo has three terms a year, and a job starts in the next one.
export function termStart(date = new Date()) {
  const at = date.getFullYear() * 3 + Math.floor(date.getMonth() / 4) + 1;
  return { month: (at % 3) * 4, year: Math.floor(at / 3) };
}

// The four months pass in a few seconds. Each one pays the wage after tax and
// takes the rent. The account is paid before the first month shows.
export async function workTerm(job: Job) {
  const scene = document.createElement("dialog");
  scene.id = "montage";
  scene.oncancel = (e) => e.preventDefault();
  const block = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
  };
  addEventListener("keydown", block, true);
  addEventListener("keyup", block, true);
  document.body.append(scene);
  scene.showModal();
  requestAnimationFrame(() => scene.classList.add("on"));
  const finish = async () => {
    scene.classList.remove("on");
    await wait(600);
    removeEventListener("keydown", block, true);
    removeEventListener("keyup", block, true);
    scene.remove();
  };

  let balance = funds.money ?? 0;
  const [error] = await Promise.all([funds.payday(), wait(800)]);
  if (error) {
    await finish();
    notify(error);
    return false;
  }

  const card = add(scene, "div", "card"),
    month = add(card, "p", "month"),
    year = add(card, "p", "year"),
    alerts = add(scene, "div", "alerts"),
    total = add(scene, "p", "balance");
  const show = (amount: number) =>
    (total.textContent = "Balance " + dollars(amount));
  show(balance);
  function count(to: number) {
    const from = balance,
      start = performance.now();
    balance = to;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 500);
      show(from + (to - from) * t * (2 - t));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function alert(title: string, from: string, amount: number) {
    const el = add(alerts, "div", "alert"),
      words = add(el, "div");
    add(words, "b", "", title);
    add(words, "small", "", from);
    add(
      el,
      "span",
      amount > 0 ? "plus" : "",
      (amount > 0 ? "+" : "-") + dollars(Math.abs(amount)),
    );
    count(balance + amount);
    tone(amount > 0 ? 988 : 330, 0.18, 0.03);
  }

  const { rent, net } = payStub(job),
    deposit = net / termMonths + rent,
    start = termStart();
  for (let i = 0; i < termMonths; i++) {
    const at = start.month + i;
    card.classList.remove("show");
    await wait(350);
    alerts.replaceChildren();
    month.textContent = months[at % 12];
    year.textContent = String(start.year + Math.floor(at / 12));
    card.classList.add("show");
    await wait(600);
    alert("Payroll deposit", job.org, deposit);
    await wait(650);
    alert("Rent", job.city, -rent);
    await wait(1000);
  }
  card.classList.remove("show");
  await wait(350);
  alerts.replaceChildren();
  month.textContent = termMonths + " months later";
  year.textContent = "";
  count(funds.money ?? balance);
  card.classList.add("show");
  await wait(1800);
  await finish();
  return true;
}
