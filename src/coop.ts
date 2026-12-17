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
  // Dollars an hour. A paycheque is one hour of pay.
  pay: number;
  // The lowest sum of rankings that another student gets for this job.
  rival: number;
  summary: string;
  skills: string;
}
export interface Application {
  at: number;
  // Right answers in the interview.
  score?: number;
}
export interface WorkTerm {
  job: string;
  at: number;
  paid: number;
}

const post = (
  id: string,
  title: string,
  org: string,
  division: string,
  city: string,
  field: Field,
  level: string,
  [openings, applications, pay, rival]: number[],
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
    rival,
    summary,
    skills,
  },
];
const junior = "Junior, Intermediate",
  all = "Junior, Intermediate, Senior",
  senior = "Intermediate, Senior";

// prettier-ignore
export const jobs = new Map([
  post("418207", "Software Engineer", "Boogle", "Search", "Mountain View", "code", senior, [2, 1483, 62, 2], "Join the team that decides what people see first. You will move one button, then measure it for three months.", "Algorithms, distributed systems, patience"),
  post("418311", "Backend Developer", "Shoplift Commerce", "Checkout", "Ottawa", "code", all, [6, 912, 48, 3], "Help small shops sell online. You will own the service that says the cart is empty.", "Ruby, SQL, empathy"),
  post("418356", "Full Stack Developer", "Wealthcomplex", "Trading", "Toronto", "code", all, [4, 877, 46, 3], "Build the app that shows a red number in a friendly font.", "TypeScript, React, GraphQL"),
  post("418402", "Firmware Developer", "Blueberry", "Keyboards", "Waterloo", "code", junior, [3, 96, 31, 5], "We still make the keyboard. You will keep it clicking.", "C, embedded systems, loyalty"),
  post("418455", "Machine Learning Engineer", "Coherent", "Models", "Toronto", "code", senior, [2, 1104, 55, 2], "Train a model that writes job postings like this one.", "Python, linear algebra"),
  post("418519", "QA Analyst", "OpenTextbook", "Archive", "Waterloo", "code", junior, [8, 143, 25, 6], "Click every button in a very large product. Write down what happens.", "Attention to detail, spreadsheets"),
  post("418560", "Network Operations Student", "Robbers Telecom", "Outages", "Toronto", "hardware", junior, [5, 118, 27, 6], "Answer one question all day: is it down for everyone?", "Networking, calm voice"),
  post("418604", "Hardware Engineer", "Teslow", "Door handles", "Palo Alto", "hardware", senior, [2, 968, 58, 2], "Design a door handle that needs a software update.", "Circuit design, CAD"),
  post("418638", "Manufacturing Engineer", "Toyoda Cambridge", "Assembly", "Cambridge", "hardware", all, [10, 204, 29, 5], "Walk the line, find the slow step and make it quick.", "AutoCAD, lean methods"),
  post("418677", "Electrical Designer", "Hydro Won", "Substations", "Kitchener", "hardware", all, [4, 131, 30, 5], "Draw the plans that keep the lights on. Squirrels are part of the job.", "Circuits, protection studies"),
  post("418723", "Robotics Technician", "Clearpaw Robotics", "Field test", "Kitchener", "hardware", junior, [3, 287, 33, 4], "Drive a robot through mud, then clean the robot.", "Soldering, ROS, boots"),
  post("418791", "Audit Associate", "Delight LLP", "Assurance", "Toronto", "finance", all, [12, 356, 28, 5], "Check that two numbers match. Then check the next two.", "Excel, stamina"),
  post("418832", "Actuarial Analyst", "Manulater Financial", "Group benefits", "Waterloo", "finance", all, [6, 241, 34, 4], "Work out how long everyone will live, with a table.", "Probability, Excel, VBA"),
  post("418870", "Investment Banking Analyst", "Royal Bank of Geese", "Mergers", "Toronto", "finance", senior, [2, 645, 52, 2], "Move logos on slides until sunrise.", "Valuation, PowerPoint"),
  post("418915", "Data Analyst", "Loblawless", "Pricing", "Brampton", "finance", junior, [5, 198, 27, 5], "Find out why bread costs that much.", "SQL, statistics"),
  post("418963", "Business Analyst", "Region of Waterloo Transit", "Schedules", "Kitchener", "finance", junior, [2, 74, 26, 6], "Compare when the bus should come with when it came.", "Excel, honesty"),
]);

export const applyLimit = 3;
export const interviewLength = 5;
export const interviewTime = 5000;
export const payPeriod = 300000;
export const payPeriods = 4;

// What the employer ranks a student after the interview. 1 is an offer and 0
// is not ranked.
export const employerRank = (score = 0) =>
  ({ 5: 1, 4: 2, 3: 4 })[score as 3 | 4 | 5] ?? 0;

// Pairs the student with a job by the lowest sum of both rankings, as the real
// system does. Equal sums are broken at random. A job with no ranking counts
// as 10, and 0 is "Not Interested".
export function matchJob(
  applied: Record<string, Application>,
  ranks: Record<string, unknown>,
  chance: number,
) {
  let least = Infinity,
    found: string[] = [];
  for (const [id, { score }] of Object.entries(applied)) {
    const employer = employerRank(score),
      given = ranks[id] ?? 10,
      mine = Number.isInteger(given) ? Number(given) : 10;
    if (!employer || mine < 1 || mine > 10) continue;
    const sum = employer + mine;
    if (sum > jobs.get(id)!.rival || sum > least) continue;
    if (sum < least) found = [];
    least = sum;
    found.push(id);
  }
  return found.length ? found[chance % found.length] : undefined;
}

// The paycheques that are ready and not collected yet.
export const payReady = ({ at, paid }: WorkTerm, now: number) =>
  Math.min(payPeriods, Math.floor((now - at) / payPeriod)) - paid;
