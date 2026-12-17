// What happens on the interview call. The player keeps the call from going
// wrong: mute the noise, answer when asked, react on cue and close pop-ups.
export const hello = [
  "Hi! Can you share your screen? Great. Let's get started.",
  "Hello! Go ahead and share your screen whenever you're ready.",
];
export const goodbye = "Okay, that's all the time we have. We'll be in touch!";

export const filler = [
  "So at {org}, we're basically a family. A family that ships on Fridays.",
  "Our stack is mostly spreadsheets and hope.",
  "I've been here six years. Or six months. Time is weird here.",
  "We have a ping pong table. Nobody has time to use it.",
  "My manager's manager will want to meet you. Or not. We'll see.",
  "We're very flat. Everyone reports to everyone.",
  "The office has free snacks, but only granola bars.",
  "We move fast. Last week we moved three desks.",
  "Every intern gets a mentor and a laptop. Usually in that order.",
  "Our team is small, so you'll wear many hats. Mostly mine.",
  "We just had a reorg. I'm not sure what team I'm on.",
  "The commute is fine. The parking is a different story.",
  "We have standups every morning. Most of us sit.",
  "Our values are on the wall. I think one of them is synergy.",
  "The last person in this role got promoted. To a different company.",
  "We're hybrid. You come in on the days nobody else does.",
  "Lunch is a team thing. The team is usually just me.",
  "We use the latest tools. The latest from 2009.",
  "Our office has a nap pod. It's mostly used for storage.",
  "Everyone here is very passionate. Some of it is about the thermostat.",
];

export const nods = [
  "Does that make sense?",
  "Sound good?",
  "Still with me?",
  "Make sense so far?",
  "You follow?",
  "With me so far?",
];

export const jokes = [
  "We call our printer production, because it's always down.",
  "Our coffee machine has better uptime than our servers.",
  "Our last intern fixed one bug and we named a room after them.",
  "We do agile. That means the plan changes when I'm hungry.",
  "Our CEO says we're a startup. We've been one for thirty years.",
];
export const laugh = "[Laughs]";

export const asks: [ask: string, reply: string][] = [
  ["Can you hear me okay?", "Yes, I can hear you."],
  ["Could you say something so I know your mic works?", "Testing, one, two."],
  ["Sorry, what was that?", "I said that sounds great."],
  ["Can you say your name for the notes?", "{name}."],
  ["Any questions so far?", "No, that all sounds good."],
];

export const noises = [
  "[Dog barking]",
  "[Blender]",
  "Roommate: WHO ATE MY LEFTOVERS",
  "[Vacuum cleaner]",
  "Roommate: IS THE PIZZA HERE",
  "[Smoke alarm]",
  "[Sneeze]",
];

export const popups: [from: string, text: string, read: string][] = [
  ["Mom", "did you eat yet??", "'Did you eat yet?' Aw, your mom seems nice."],
  [
    "Roommate",
    "we're out of oat milk again",
    "Oh, you're out of oat milk? Okay.",
  ],
  [
    "Group chat",
    "did u get {org} yet lol",
    "'Did you get {org} yet.' Not yet!",
  ],
  [
    "Landlord",
    "rent was due yesterday",
    "Uh, I can see your messages. Rent was due?",
  ],
  ["Calendar", "CS 136 midterm in 10 minutes", "Oh no, do you have a midterm?"],
  ["Ex", "hey. you up?", "I'll pretend I didn't see that."],
];

export const misses = {
  mute: [
    "Sorry, what is that noise?",
    "Is someone else there?",
    "I think your mic is picking something up.",
    "Wow, that's loud. Anyway.",
  ],
  unmute: [
    "Hello? I'll take that as a yes.",
    "I think you're on mute. Never mind.",
    "Did your connection drop? Okay.",
    "I'll put that down as no comment.",
  ],
  like: [
    "I'll take silence as a yes.",
    "Okay. Moving on, I guess.",
    "Hello? Are you still there?",
    "No reaction. Noted.",
  ],
  laugh: [
    "That was a joke.",
    "Tough crowd.",
    "I thought that one was funny.",
    "Nobody ever laughs at that one.",
  ],
};

export const interviewers = [
  "Priya Natarajan",
  "Jordan Lee",
  "Sam Okafor",
  "Alex Chen",
  "Morgan Tremblay",
  "Riley Singh",
  "Taylor Nguyen",
  "Casey Martin",
  "Jamie Kowalski",
  "Avery Brown",
  "Drew Campbell",
  "Noor Haddad",
];
