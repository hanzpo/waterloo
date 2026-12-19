import type { Drawn, Visit } from "./computer-pages.ts";
import type { Application, Job } from "./coop.ts";
import { applyLimit, cycleGap, jobs, payStub, termMonths } from "./coop.ts";
import { joinCall } from "./interview-call.ts";
import { interviewers } from "./interview-lines.ts";
import { accepted, funds, me } from "./my-account.ts";
import { add, dollars } from "./page.ts";
import { tone } from "./tones.ts";
import { workTerm } from "./work-term.ts";
import "./waterlooworks.css";

const crest =
  '<svg viewBox="0 0 24 28"><path d="M2 1h20v13c0 6-4 10-10 13C6 24 2 20 2 14Z" fill="#fed34c" stroke="#fff"/><path d="M2.5 14 12 7l9.5 7v3.5L12 11l-9.5 6.5Z" fill="#111" stroke="none"/><path d="M5 4h4v4H5ZM15 4h4v4h-4ZM10 17h4v4h-4Z" fill="#c8102e" stroke="none"/></svg>';
const views: [view: string, label: string, sub?: boolean][] = [
  ["", "Dashboard"],
  ["jobs", "Co-op Jobs"],
  ["jobs", "Full-Cycle Service", true],
  ["interviews", "Interviews", true],
  ["rankings", "Rankings", true],
  ["record", "Work Term Record"],
];

let message = "";
const ranks: Record<string, number> = {};

type Go = (view?: string) => void;
interface Sheet {
  body: HTMLElement;
  go: Go;
  live: () => boolean;
  redraw: () => void;
}

const applied = () => Object.entries(funds.held?.applied ?? {});
const interviewed = () =>
  applied().filter(([, { score }]) => score !== undefined);
const waiting = () => applied().filter(([, { score }]) => score === undefined);
const employed = () => {
  const held = funds.held?.term;
  return held && !held.done ? jobs.get(held.job) : undefined;
};
const opens = () => (funds.held?.cycle ?? 0) + cycleGap;
const when = (at: number) =>
  new Date(at).toLocaleString("en-US", {
    weekday: "long",
    hour: "numeric",
    minute: "2-digit",
  });

// Waterloo has three terms a year, and a job starts in the next one.
function term(ahead: number) {
  const now = new Date(),
    at = now.getFullYear() * 3 + Math.floor(now.getMonth() / 4) + ahead;
  return Math.floor(at / 3) + " - " + ["Winter", "Spring", "Fall"][at % 3];
}
const deadline = () => {
  const day = new Date(Date.now() + 86400000).toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
  return day + " 11:00 AM";
};

function action(
  parent: HTMLElement,
  text: string,
  run: () => unknown,
  className = "blue",
) {
  const el = add(parent, "button", className, text);
  el.onclick = run;
  return el;
}
function box(parent: HTMLElement, title: string) {
  const el = add(parent, "section", "box");
  add(el, "h3", "", title);
  return add(el, "div");
}
function facts(parent: HTMLElement, rows: [string, string][]) {
  const table = add(parent, "table", "facts");
  for (const [name, value] of rows) {
    const row = add(table, "tr");
    add(row, "th", "", name);
    add(row, "td", "", value);
  }
}
function grid(parent: HTMLElement, heads: string[]) {
  const table = add(add(parent, "div", "wide"), "table", "grid"),
    row = add(add(table, "thead"), "tr");
  for (const head of heads) add(row, "th", "", head);
  return add(table, "tbody");
}
const jobLink = (parent: HTMLElement, text: string, job: Job, go: Go) =>
  action(parent, text, () => go("job " + job.id), "link");

function statusOf(entry: Application | undefined) {
  if (!entry) return "";
  return entry.score === undefined
    ? "Selected for Interview"
    : "Interview Complete";
}

function drawTabs({ body, go }: Sheet, now: string) {
  const bar = add(body, "nav", "tabs");
  for (const [view, label] of [
    ["", "Dashboard"],
    ["interviews", "Interviews"],
    ["rankings", "Rankings"],
    ["record", "Work Term Record"],
  ])
    action(bar, label, () => go(view), view === now ? "on" : "");
  return add(body, "div", "sheet");
}

function drawDashboard(sheet: Sheet) {
  const { body, go } = sheet;
  add(body, "h2", "", "Welcome " + me.name);
  const bar = add(body, "div", "actions");
  action(bar, "Search Jobs", () => go("jobs"));
  const page = add(drawTabs(sheet, ""), "div", "halves"),
    left = add(page, "div"),
    right = add(page, "div");
  const news = box(left, "New Messages");
  if (message) add(news, "p", "", message);
  else facts(news, [["New Messages", "0"]]);

  const schedule = box(left, "Your Upcoming Interview Schedule"),
    next = waiting();
  if (!next.length) add(schedule, "p", "", "No interviews scheduled");
  else {
    const list = grid(schedule, ["Type", "Name", "Status"]);
    for (const [id] of next) {
      const row = add(list, "tr");
      add(row, "td", "", "Interview");
      action(
        add(row, "td"),
        "Interview for " + jobs.get(id)!.title + " (" + id + ")",
        () => go("interview " + id),
        "link",
      );
      add(row, "td", "", "Confirmed");
    }
  }
  const sequence = box(right, "Co-op Sequence Summary"),
    job = employed();
  add(box(sequence, "Term: " + term(0)), "p", "note").textContent = job
    ? "Student is on a 'Work' Term at " + job.org
    : "Student is on a 'Study' Term";
  if (!job)
    facts(box(sequence, "Term: " + term(1)), [
      ["Terms and Conditions Accepted", "Yes"],
      ["Applications", applied().length + " of " + applyLimit],
      ["Interviews complete", String(interviewed().length)],
    ]);
}

function drawJobs({ body, go }: Sheet) {
  add(body, "h2", "", "Full-Cycle Service");
  const page = add(body, "div", "sheet");
  if (employed()) {
    add(
      page,
      "p",
      "note",
      "You are employed for this work term. The job board opens again when it ends.",
    );
    action(page, "View Work Term Record", () => go("record"));
    return;
  }
  if (Date.now() < opens()) {
    add(
      page,
      "p",
      "note",
      "You are on a school term. The next job cycle opens " +
        when(opens()) +
        ".",
    );
    action(page, "View Work Term Record", () => go("record"));
    return;
  }
  const search = add(page, "input");
  search.type = "search";
  search.placeholder = search.ariaLabel = "Keyword";
  search.autocomplete = "off";
  search.spellcheck = false;
  const total = add(page, "p", "total"),
    list = grid(page, [
      "",
      "App Status",
      "ID",
      "Job Title",
      "Organization",
      "Division",
      "Openings",
      "City",
      "Level",
      "Applications",
      "App Deadline",
    ]),
    mine = funds.held?.applied ?? {};
  const update = () => {
    const word = search.value.trim().toLowerCase(),
      found = [...jobs.values()].filter((job) =>
        [job.title, job.org, job.division, job.city, job.skills].some((text) =>
          text.toLowerCase().includes(word),
        ),
      );
    total.textContent = "Total results ";
    add(total, "b", "", String(found.length));
    list.replaceChildren();
    for (const job of found) {
      const row = add(list, "tr");
      action(add(row, "td"), "View", () => go("job " + job.id));
      add(row, "td", "", statusOf(mine[job.id]));
      add(row, "td", "", job.id);
      jobLink(add(row, "td"), job.title, job, go);
      for (const value of [
        job.org,
        job.division,
        job.openings,
        job.city,
        job.level,
        job.applications,
        deadline(),
      ])
        add(row, "td", "", String(value));
    }
  };
  search.oninput = update;
  update();
}

function drawJob({ body, go, redraw }: Sheet, job: Job) {
  const head = add(body, "div", "heading"),
    names = add(head, "div");
  add(names, "h2", "", "Job ID : " + job.id + " " + job.title);
  add(names, "h4", "", job.org + " - " + job.division);
  action(head, "Back to Search Results", () => go("jobs"), "plain");
  const entry = funds.held?.applied?.[job.id],
    state = add(body, "div", "sheet");
  facts(state, [
    ["Job Posting Status:", "Active"],
    ["Application Status:", statusOf(entry) || "Not applied"],
  ]);
  if (!entry && !employed() && Date.now() >= opens()) {
    const button = action(state, "Apply", async () => {
      button.disabled = true;
      await accepted(funds.apply(job.id));
      redraw();
    });
  } else if (entry && entry.score === undefined)
    action(state, "Go to Interview", () => go("interview " + job.id));
  const bar = add(body, "nav", "tabs");
  add(bar, "span", "on", "Posting Detail");
  facts(box(add(body, "div", "sheet"), "Job Posting Information"), [
    ["Work Term:", term(1)],
    ["Job Type:", "Co-op Main"],
    ["Job Title:", job.title],
    ["Number of Job Openings:", String(job.openings)],
    ["Level:", job.level],
    ["Job - City:", job.city],
    ["Work Term Duration:", "4 month work term"],
    ["Job Summary:", job.summary],
    ["Required Skills:", job.skills],
    ["Compensation and Benefits:", dollars(job.pay) + " hourly"],
  ]);
}

function drawInterviews(sheet: Sheet) {
  const { body, go } = sheet;
  add(body, "h2", "", "Co-op Interviews");
  const page = drawTabs(sheet, "interviews"),
    all = applied();
  if (!all.length) {
    add(page, "p", "", "Apply to a job to get an interview.");
    action(page, "Search Jobs", () => go("jobs"));
    return;
  }
  const list = grid(page, ["", "Job", "Organization", "Method", "Status"]);
  for (const [id, { score }] of all) {
    const job = jobs.get(id)!,
      row = add(list, "tr"),
      first = add(row, "td");
    if (score === undefined) action(first, "Join", () => go("interview " + id));
    jobLink(add(row, "td"), "(" + id + ") " + job.title, job, go);
    add(row, "td", "", job.org);
    add(row, "td", "", "Online");
    add(row, "td", "", score === undefined ? "Scheduled" : "Complete");
  }
  if (interviewed().length)
    action(page, "Go to Rankings", () => go("rankings"));
}

const interviewer = (job: Job, { at }: Application) =>
  interviewers[(at + Number(job.id)) % interviewers.length];

function drawInterview({ body, go }: Sheet, job: Job) {
  add(body, "h2", "", "Interview for " + job.title + " (" + job.id + ")");
  const page = add(body, "div", "sheet"),
    entry = funds.held?.applied?.[job.id];
  if (!entry || entry.score !== undefined) return go("interviews");
  facts(page, [
    ["Organization:", job.org],
    ["Interview Method:", "Online"],
    ["Interviewer:", interviewer(job, entry)],
    ["Length:", "1 minute"],
  ]);
  action(page, "Join Interview", () => go("call " + job.id));
}

function drawCall(root: HTMLElement, job: Job, go: Go, live: () => boolean) {
  const entry = funds.held?.applied?.[job.id];
  if (!entry || entry.score !== undefined) return go("interviews");
  root.classList.add("call");
  joinCall(root, job, interviewer(job, entry), live, (saved) =>
    go(saved ? "rankings" : "interviews"),
  );
}

const notes: Record<number, string> = {
  0: "Thanks so much for taking the time to interview with us! We encourage you to apply to our postings again next term.",
  1: "Great interview. We would love to have you on the team!",
  2: "You were one of our top candidates.",
};

function rankChoice(cell: HTMLElement, id: string) {
  const el = add(cell, "select");
  el.ariaLabel = "My ranking for " + jobs.get(id)!.title;
  const option = (value: number, text: string) =>
    (add(el, "option", "", text).value = String(value));
  option(-1, "Pending");
  for (let n = 1; n <= 10; n++) option(n, String(n));
  option(0, "Not Interested");
  el.value = String(ranks[id] ?? -1);
  el.onchange = () => (ranks[id] = Number(el.value));
  return el;
}

function drawRankings(sheet: Sheet) {
  const { body, go, live } = sheet;
  add(body, "h2", "", "My Rankings in " + term(1));
  const page = drawTabs(sheet, "rankings"),
    list = interviewed();
  if (!list.length) {
    add(page, "p", "", "Employers rank you after an interview.");
    action(page, "Go to Interviews", () => go("interviews"));
    return;
  }
  const rules = add(add(page, "div", "rules"), "ul");
  for (const rule of [
    'All positions must be ranked (leave none as "Pending")',
    "An Offer that you rank 1 is a match",
    "A Ranked job may or may not match",
    "Saving ends the cycle and withdraws your other applications",
  ])
    add(rules, "li", "", rule);
  const rows = grid(page, [
    "(Job ID) Job Title Organization",
    "Job Location",
    "Salary",
    "Per",
    "Currency",
    "Employer Ranking",
    "Employer Notes",
    "Ranking Deadline",
    "My Ranking",
  ]);
  const ranked: string[] = [];
  for (const [id, { rank: given = 0 }] of list) {
    const job = jobs.get(id)!,
      row = add(rows, "tr"),
      name = add(row, "td");
    jobLink(name, "(" + id + ") " + job.title, job, go);
    add(name, "div", "", job.org);
    for (const value of [
      job.city,
      job.pay.toFixed(2),
      "Hourly",
      "CAD",
      given === 1 ? "1 (Offer)" : given ? "Ranked" : "Not Ranked",
      notes[given],
      deadline(),
    ])
      add(row, "td", "", value);
    const mine = add(row, "td");
    if (given) {
      ranked.push(id);
      rankChoice(mine, id);
    } else {
      const none = add(mine, "select");
      add(none, "option", "", "Not Ranked");
      none.disabled = true;
    }
  }
  const save = action(page, "Save Rankings", async () => {
    if (ranked.some((id) => (ranks[id] ?? -1) < 0)) {
      problem.textContent = "Rank every position before you save.";
      return;
    }
    save.disabled = true;
    const ok = await accepted(
      funds.rank(Object.fromEntries(ranked.map((id) => [id, ranks[id]]))),
    );
    if (!ok) return void (save.disabled = false);
    for (const id of Object.keys(ranks)) delete ranks[id];
    const job = employed();
    message = job
      ? "You have been matched with " + job.org + " as " + job.title + "."
      : "You were not matched this cycle. The next cycle opens " +
        when(opens()) +
        ".";
    tone(job ? 880 : 233, 0.3, 0.04);
    if (live()) go(job ? "record" : "");
  });
  const problem = add(page, "p", "problem");
  problem.role = "alert";
}

function drawRecord(sheet: Sheet) {
  const { body, go, redraw } = sheet;
  add(body, "h2", "", "Work Term Record");
  const page = drawTabs(sheet, "record"),
    held = funds.held?.term,
    job = held && jobs.get(held.job);
  if (!held || !job) {
    add(page, "p", "", "You have no job for this work term.");
    action(page, "Search Jobs", () => go("jobs"));
    return;
  }
  if (!held.done) {
    add(page, "p", "matched", "You have been matched with " + job.org);
    const details = box(page, "Employment Details");
    facts(details, [
      ["Organization:", job.org + " - " + job.division],
      ["Job Title:", job.title],
      ["Location:", job.city],
      ["Work Term Duration:", termMonths + " month work term"],
      ["Hourly pay:", dollars(job.pay)],
    ]);
    const start = action(details, "Start Work Term", async () => {
      start.disabled = true;
      await workTerm(job);
      redraw();
    });
    return;
  }
  add(page, "p", "", "Work term complete at " + job.org + ".");
  const { lines, net } = payStub(job),
    stub = add(box(page, "Pay Stub"), "table", "facts stub");
  for (const [name, amount] of [...lines, ["Net pay", net] as const]) {
    const row = add(stub, "tr");
    add(row, "th", "", name);
    add(row, "td", "", (amount < 0 ? "-" : "") + dollars(Math.abs(amount)));
  }
  if (Date.now() < opens())
    add(page, "p", "note", "The next job cycle opens " + when(opens()) + ".");
  else action(page, "Search Jobs", () => go("jobs"));
}

export function drawWorks({ root, live }: Drawn, visit: Visit, query = "") {
  const [view, id] = query.split(" "),
    job = jobs.get(id);
  const go: Go = (to = "") => visit("works", to);
  if (view === "call" && job && funds.held)
    return drawCall(root, job, go, live);
  const bar = add(root, "header");
  add(bar, "strong", "", "WaterlooWorks");
  const mark = add(bar, "div", "mark");
  mark.innerHTML = crest + "<span><small>UNIVERSITY OF</small>WATERLOO</span>";
  const columns = add(root, "div", "columns"),
    side = add(columns, "nav", "side"),
    body = add(columns, "div", "body");
  const open =
    view === "job" ? "jobs" : view === "interview" ? "interviews" : view;
  for (const [to, label, sub] of views) {
    const on = to === open && (to !== "jobs" || sub);
    action(side, label, () => go(to), (sub ? "sub " : "") + (on ? "on" : ""));
  }
  action(side, "Logout", () => visit("home"), "");
  const draw = () => {
    body.replaceChildren();
    const sheet: Sheet = {
      body,
      go,
      live,
      redraw: () => live() && draw(),
    };
    if (!funds.held)
      add(body, "p", "", funds.trouble ?? "Your account is not answering.");
    else if (view === "jobs") drawJobs(sheet);
    else if (view === "job" && job) drawJob(sheet, job);
    else if (view === "interviews") drawInterviews(sheet);
    else if (view === "interview" && job) drawInterview(sheet, job);
    else if (view === "rankings") drawRankings(sheet);
    else if (view === "record") drawRecord(sheet);
    else drawDashboard(sheet);
  };
  draw();
}
