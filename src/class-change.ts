// Waterloo lectures start on the half hour. A 50-minute class ends at :20
// and an 80-minute class at :50, so the outdoor paths fill in those ten
// minutes and empty again once the next lecture has started.
const format = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Toronto",
  hourCycle: "h23",
  weekday: "short",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
});
const days: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function torontoTime(seconds: number) {
  const fields: Record<string, string> = {};
  for (const { type, value } of format.formatToParts(
    new Date(Math.floor(seconds) * 1000),
  ))
    fields[type] = value;
  return {
    day: days[fields.weekday],
    minutes:
      +fields.hour * 60 +
      +fields.minute +
      (+fields.second + seconds - Math.floor(seconds)) / 60,
  };
}

const step = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function changeWeight(day: number, hour: number, minute: number) {
  const weekday = day >= 1 && day <= 5;
  if (!weekday) return minute === 20 && hour >= 10 && hour <= 17 ? 0.15 : 0;
  if (hour >= 18) return hour <= 21 ? 0.3 : 0;
  if (minute === 20) return hour === 8 ? 0.8 : hour >= 9 ? 1 : 0;
  if ([9, 12, 15].includes(hour)) return 0.85;
  return hour >= 10 ? 0.35 : 0;
}

// A short rise as the doors open, the walk between buildings and a tail
// of late students, measured in minutes from the end of the lecture.
function changeShape(minutes: number) {
  return Math.min(step(-2, 1, minutes), 1 - step(7, 12, minutes));
}

function surge({ day, minutes }: { day: number; minutes: number }) {
  let level = 0;
  const hour = Math.floor(minutes / 60);
  for (let h = hour - 1; h <= hour; h++)
    for (const m of [20, 50]) {
      const w = changeWeight(day, h, m);
      if (w) level = Math.max(level, w * changeShape(minutes - h * 60 - m));
    }
  return level;
}

function baseline({ day, minutes }: { day: number; minutes: number }) {
  const hour = minutes / 60;
  if (day === 0 || day === 6)
    return 0.03 + 0.07 * Math.min(step(8.5, 10, hour), 1 - step(19, 21, hour));
  return (
    0.03 +
    0.15 * Math.min(step(6.5, 7.75, hour), 1 - step(17.5, 19, hour)) +
    0.07 * Math.min(step(17, 18, hour), 1 - step(21.5, 23, hour))
  );
}

export function crowdLevel(seconds: number) {
  const time = torontoTime(seconds);
  const base = baseline(time),
    rush = surge(time);
  const hour = time.minutes / 60;
  const activity = step(6, 9, hour) * (1 - step(21, 24, hour));
  return { base, surge: rush, level: base + (1 - base) * rush, activity };
}
