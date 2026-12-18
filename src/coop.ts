// The co-op job search: the postings, the rankings and the pay of a work term.
// The server and the browser share it.
export type Field = "code" | "finance" | "hardware";
export interface Job {
  id: string;
  title: string;
  org: string;
  division: string;
  city: string;
  field: Field;
  level: string;
  openings: number;
  applications: number;
  // Dollars an hour.
  pay: number;
  summary: string;
  skills: string;
}
export interface Application {
  at: number;
  // Moments in the interview that went right.
  score?: number;
  // The employer's ranking: 1 is an offer, 2 is ranked and 0 is not ranked.
  rank?: number;
}
export interface WorkTerm {
  job: string;
  at: number;
  done?: boolean;
}

const post = (
  id: string,
  title: string,
  org: string,
  division: string,
  city: string,
  field: Field,
  level: string,
  [openings, applications, pay]: number[],
  summary: string,
  skills: string,
): [string, Job] => [
  id,
  {
    id,
    title,
    org,
    division,
    city,
    field,
    level,
    openings,
    applications,
    pay,
    summary,
    skills,
  },
];
const junior = "Junior, Intermediate",
  all = "Junior, Intermediate, Senior",
  senior = "Intermediate, Senior";

// prettier-ignore
export const jobs = new Map([
  post("418207", "Software Engineer", "Boogle", "Search", "Mountain View", "code", senior, [2, 1483, 62], "Join the team that decides what people see first. You will move one button, then measure it for three months.", "Algorithms, distributed systems, patience"),
  post("418311", "Backend Developer", "Shoplift Commerce", "Checkout", "Ottawa", "code", all, [6, 912, 48], "Help small shops sell online. You will own the service that says the cart is empty.", "Ruby, SQL, empathy"),
  post("418356", "Full Stack Developer", "Wealthcomplex", "Trading", "Toronto", "code", all, [4, 877, 46], "Build the app that shows a red number in a friendly font.", "TypeScript, React, GraphQL"),
  post("418402", "Firmware Developer", "Blueberry", "Keyboards", "Waterloo", "code", junior, [3, 96, 31], "We still make the keyboard. You will keep it clicking.", "C, embedded systems, loyalty"),
  post("418455", "Machine Learning Engineer", "Coherent", "Models", "Toronto", "code", senior, [2, 1104, 55], "Train a model that writes job postings like this one.", "Python, linear algebra"),
  post("418519", "QA Analyst", "OpenTextbook", "Archive", "Waterloo", "code", junior, [8, 143, 25], "Click every button in a very large product. Write down what happens.", "Attention to detail, spreadsheets"),
  post("418560", "Network Operations Student", "Robbers Telecom", "Outages", "Toronto", "hardware", junior, [5, 118, 27], "Answer one question all day: is it down for everyone?", "Networking, calm voice"),
  post("418604", "Hardware Engineer", "Teslow", "Door handles", "Palo Alto", "hardware", senior, [2, 968, 58], "Design a door handle that needs a software update.", "Circuit design, CAD"),
  post("418638", "Manufacturing Engineer", "Toyoda Cambridge", "Assembly", "Cambridge", "hardware", all, [10, 204, 29], "Walk the line, find the slow step and make it quick.", "AutoCAD, lean methods"),
  post("418677", "Electrical Designer", "Hydro Won", "Substations", "Kitchener", "hardware", all, [4, 131, 30], "Draw the plans that keep the lights on. Squirrels are part of the job.", "Circuits, protection studies"),
  post("418723", "Robotics Technician", "Clearpaw Robotics", "Field test", "Kitchener", "hardware", junior, [3, 287, 33], "Drive a robot through mud, then clean the robot.", "Soldering, ROS, boots"),
  post("418791", "Audit Associate", "Delight LLP", "Assurance", "Toronto", "finance", all, [12, 356, 28], "Check that two numbers match. Then check the next two.", "Excel, stamina"),
  post("418832", "Actuarial Analyst", "Manulater Financial", "Group benefits", "Waterloo", "finance", all, [6, 241, 34], "Work out how long everyone will live, with a table.", "Probability, Excel, VBA"),
  post("418870", "Investment Banking Analyst", "Royal Bank of Geese", "Mergers", "Toronto", "finance", senior, [2, 645, 52], "Move logos on slides until sunrise.", "Valuation, PowerPoint"),
  post("418915", "Data Analyst", "Loblawless", "Pricing", "Brampton", "finance", junior, [5, 198, 27], "Find out why bread costs that much.", "SQL, statistics"),
  post("418963", "Business Analyst", "Region of Waterloo Transit", "Schedules", "Kitchener", "finance", junior, [2, 74, 26], "Compare when the bus should come with when it came.", "Excel, honesty"),
]);

export const applyLimit = 3;
export const interviewLength = 8;
export const interviewTime = 15000;
// A work term is 16 weeks of 40 hours. A new cycle opens a day after the last
// one ended.
export const termHours = 640;
export const termMonths = 4;
export const cycleGap = 86400000;

// The chance to get a job that many students want, from the applications for
// each opening.
export const odds = ({ openings, applications }: Job) =>
  Math.min(0.9, Math.max(0.05, (3 - Math.log10(applications / openings)) / 2));

// The employer ranks the student after the interview. A good interview makes
// an offer likely, and a job that many students want makes it less likely.
export function employerRank(score: number, job: Job, roll: number) {
  const good = score / interviewLength,
    chance = odds(job),
    offer = good * good * (0.15 + 0.7 * chance),
    none = 0.1 + 0.6 * (1 - good) + 0.25 * (1 - chance);
  return roll < offer ? 1 : roll < 1 - none ? 2 : 0;
}

// Goes through the jobs in the student's order. An offer is a match. A job
// that only ranked the student goes to another student or to this one, by
// chance. 0 is "Not Interested".
export function matchJob(
  applied: Record<string, Application>,
  ranks: Record<string, unknown>,
  roll: () => number,
) {
  const order = Object.entries(applied)
    .map(([id, { rank = 0 }]) => ({ id, rank, mine: ranks[id] }))
    .filter(
      ({ rank, mine }) =>
        rank &&
        Number.isInteger(mine) &&
        Number(mine) >= 1 &&
        Number(mine) <= 10,
    )
    .sort((a, b) => Number(a.mine) - Number(b.mine));
  for (const { id, rank } of order)
    if (rank === 1 || roll() < odds(jobs.get(id)!)) return id;
  return undefined;
}

// Monthly rent near each job.
const rents: Record<string, number> = {
  "Mountain View": 3300,
  "Palo Alto": 3500,
  Toronto: 1900,
  Ottawa: 1500,
  Brampton: 1300,
  Waterloo: 1100,
  Kitchener: 1000,
  Cambridge: 950,
};
const above = (amount: number, floor: number, rate: number) =>
  Math.round(Math.max(0, amount - floor) * rate * 100) / 100;

// What the term pays, less Ontario tax, CPP, EI and the rent for each month.
export function payStub({ pay, city }: Job) {
  const gross = pay * termHours,
    tax = above(gross, 16129, 0.15) + above(gross, 12747, 0.0505),
    cpp = above(gross, 3500, 0.0595),
    ei = above(gross, 0, 0.0164),
    rent = rents[city] ?? 1500,
    net = Math.round((gross - tax - cpp - ei - rent * termMonths) * 100) / 100;
  return {
    lines: [
      ["Gross pay", gross],
      ["Income tax", -tax],
      ["CPP", -cpp],
      ["EI", -ei],
      ["Rent", -rent * termMonths],
    ] as [string, number][],
    rent,
    net,
  };
}
