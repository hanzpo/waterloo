import { asset } from "./asset.ts";
import { open, panel } from "./panel.ts";
import { add } from "./page.ts";
import "./patch-notes.css";

// A new edition opens once for each player who comes back.
const edition = "2026-12-19";
const saved = "patchNotes";

const notes = [
  {
    picture: "homes",
    title: "Homes",
    text: "Walk into a house and buy it. You can own three.",
  },
  {
    picture: "businesses",
    title: "Businesses",
    text: "Buy shops and offices. They earn money while you are away. Collect it at the counter.",
  },
  {
    picture: "cars",
    title: "Your own car",
    text: "Buy a car at Honk Motors, customize it and call it from your phone.",
  },
  {
    picture: "phone",
    title: "Phone",
    text: "Text players, send money and open apps.",
  },
  {
    picture: "coop",
    title: "Co-op",
    text: "Apply for a job on WaterlooWorks, pass the interview and get paid for the term.",
  },
  {
    picture: "gigs",
    title: "Side gigs",
    text: "Drive for Uber, deliver food or label cows.",
  },
  {
    picture: "streets",
    title: "City streets",
    text: "Waterloo and Kitchener have new lanes, crossings, parked cars and traffic.",
  },
];

const arrow = (label: string, path: string) =>
  `<button aria-label="${label}"><svg viewBox="0 0 24 24"><path d="${path}"/></svg></button>`;

export function patchNotes() {
  remember();
  open("Patch notes");
  panel.className = "notes";
  const box = add(panel, "div", "carousel");
  box.tabIndex = -1;
  const track = add(box, "div", "track");
  const slides = notes.map(({ picture, title, text }) => {
    const slide = add(track, "section"),
      image = add(slide, "img");
    image.width = 1280;
    image.height = 720;
    image.alt = "";
    image.src = asset("/news/" + picture + ".webp");
    add(slide, "h3", "", title);
    add(slide, "p", "", text);
    return slide;
  });
  const bar = add(box, "nav");
  bar.innerHTML =
    arrow("Previous", "M15 5 8 12l7 7") +
    "<div></div>" +
    arrow("Next", "m9 5 7 7-7 7");
  const [previous, next] = bar.querySelectorAll("button"),
    dots = notes.map(({ title }, i) => {
      const dot = add(bar.querySelector("div")!, "button");
      dot.ariaLabel = title;
      dot.onclick = () => show(i);
      return dot;
    });
  let at = 0;

  function mark(i: number) {
    at = i;
    previous.disabled = i === 0;
    next.disabled = i === notes.length - 1;
    dots.forEach((dot, n) => (dot.ariaCurrent = String(n === i)));
    slides.forEach((slide, n) => (slide.inert = n !== i));
  }
  function show(i: number) {
    if (i < 0 || i >= notes.length) return;
    mark(i);
    track.scrollTo({ left: i * track.clientWidth });
    box.focus({ preventScroll: true });
  }
  previous.onclick = () => show(at - 1);
  next.onclick = () => show(at + 1);
  track.onscrollend = () =>
    mark(Math.round(track.scrollLeft / track.clientWidth));
  box.onkeydown = (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    show(at + by);
  };
  show(0);
}

function remember() {
  try {
    localStorage.setItem(saved, edition);
  } catch {}
}

export function newPatchNotes(returning: boolean) {
  let seen: string | null = edition;
  try {
    seen = localStorage.getItem(saved);
  } catch {}
  if (seen === edition || panel.open) return;
  if (returning) patchNotes();
  else remember();
}
