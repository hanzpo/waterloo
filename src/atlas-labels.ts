import type { Atlas, MapPlace } from "./large-map.ts";
import type { Player } from "./motion.ts";
import type { Friend } from "./multiplayer.ts";
import { roadLabels } from "./atlas-roads.ts";
import { playerArrow } from "./map-chart.ts";
import { censor } from "./moderation.ts";
import { scooters } from "./places.ts";
import { campus } from "./session.ts";

type Spot = { x: number; z: number };
// The box of a name on the map, in CSS pixels.
export type Box = [left: number, top: number, right: number, bottom: number];

const ink = "#101b1de6",
  gold = "#ffda55",
  mint = "#aaf172";
// How far the map is zoomed in, in pixels for each metre, when the marks,
// the shops, their names and the scooters start to show.
export const showMarks = 0.073,
  showShops = 0.52;
const showNames = 0.18,
  showShopNames = 0.93,
  showScooters = 0.26;
const regions: [x: number, z: number, name: string][] = [
  [42, 74, "UNIVERSITY OF WATERLOO"],
  [596, 870, "WATERLOO PARK"],
  [1250, 1490, "UPTOWN WATERLOO"],
  [1370, 276, "LAURIER"],
  [2020, 1100, "BRIDGEPORT"],
  [2550, -2040, "CONESTOGA MALL"],
];

const overlaps = (a: Box, b: Box) =>
  a[0] < b[2] && a[1] < b[3] && a[2] > b[0] && a[3] > b[1];
const fullName = (p: MapPlace) =>
  p.stop || p.parkStop || p.streetStop || p.store || p.id === "LZ";

// Draws the marks and names over the large map. Names never cover each
// other, so the chosen places come first.
export function atlasLabels(
  g: CanvasRenderingContext2D,
  { view, ratio, labels, controls }: Atlas,
  {
    places,
    icons,
    selected,
    target,
    player,
    peers,
  }: {
    places: MapPlace[];
    icons: Spot[];
    selected: MapPlace | undefined;
    target: MapPlace | null;
    player: Player;
    peers: { values(): Iterable<Friend> };
  },
) {
  const { width, height, scale } = view;
  const taken: Box[] = [...controls],
    symbols: Box[] = [];
  const screen = (p: Spot) => [
    (p.x - view.x) * scale + width / 2,
    (p.z - view.z) * scale + height / 2,
  ];
  const onScreen = (u: number, v: number) =>
    u >= -12 && u <= width + 12 && v >= -12 && v <= height + 12;

  function dot(p: Spot, radius: number, fill: string) {
    const [u, v] = screen(p);
    if (!onScreen(u, v)) return;
    symbols.push([u - radius, v - radius, u + radius, v + radius]);
    g.beginPath();
    g.arc(u, v, radius, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.strokeStyle = ink;
    g.lineWidth = 1.7;
    g.fill();
    g.stroke();
  }
  function write(
    text: string,
    [left, top, right, bottom]: Box,
    back: string,
    front: string,
  ) {
    const v = (top + bottom) / 2;
    g.fillStyle = back;
    g.beginPath();
    g.roundRect(left, v - 9.5, right - left, 19, 4);
    g.fill();
    g.fillStyle = front;
    g.fillText(text, (left + right) / 2, v + 0.4);
  }
  function boxAt(text: string, u: number, v: number): Box {
    const half = g.measureText(text).width / 2 + 6;
    return [u - half, v - 10, u + half, v + 10];
  }
  // A name that does not fit is left out.
  function name(p: Spot, text: string, colour: string, place?: MapPlace) {
    const [u, v] = screen(p);
    if (!onScreen(u, v)) return;
    g.font = "650 12px Jost";
    const box = boxAt(text, u, v);
    if (box[0] < 0 || box[2] > width || v < 10 || v > height - 10) return;
    if (taken.some((other) => overlaps(box, other))) return;
    taken.push(box);
    if (place) labels.push({ box, place });
    write(text, box, ink, colour);
  }
  // The name of a chosen place always shows, above or below its dot.
  function mark(place: MapPlace) {
    const [u, v] = screen(place);
    if (!onScreen(u, v)) return;
    const text =
      place.store ||
      place.host ||
      place.parkStop ||
      place.streetStop ||
      place.pin
        ? place.name
        : place.id;
    dot(place, 6, gold);
    g.font = "700 14px Jost";
    const half = g.measureText(text).width / 2 + 9;
    const box = boxAt(
      text,
      Math.max(half, Math.min(width - half, u)),
      v + (place === target || v < 32 ? 20 : -20),
    );
    taken.push(box);
    labels.push({ box, place });
    write(text, box, gold, "#111b1e");
  }

  function drawDots() {
    if (scale > showScooters)
      for (const s of scooters)
        if (s !== player.board && !s.held)
          dot(s, scale > 0.97 ? 4.6 : 3.4, mint);
    if (scale <= showMarks) return;
    for (const p of places)
      if (!p.stop && !p.host && !(p.store && scale < showShops))
        dot(p, p.store ? 2.7 : 3.3, p.parkStop ? "#a6dcc9" : "#dbe8e5");
  }
  function drawNames() {
    if (scale < showNames) {
      for (const [x, z, text] of regions) name({ x, z }, text, "#f0f5f0");
      return;
    }
    for (const p of places) {
      if (p === selected || p === target || p.host) continue;
      if (p.store && scale < showShopNames) continue;
      name(
        p,
        fullName(p) ? p.name : p.id,
        p.parkStop ? "#afe8d3" : "#f9f9f6",
        p,
      );
    }
  }

  g.save();
  g.resetTransform();
  g.scale(ratio, ratio);
  g.textBaseline = "middle";
  g.textAlign = "center";
  drawDots();
  if (target) mark(target);
  if (selected && selected !== target) mark(selected);
  for (const friend of peers.values())
    if (friend.zone === campus) name(friend, censor(friend.name), "#76ffe5");
  if (scale < showNames) drawNames();
  for (const p of [player, ...icons, ...places.filter((p) => p.stop)]) {
    const [x, z] = screen(p);
    if (onScreen(x, z)) symbols.push([x - 13, z - 13, x + 13, z + 13]);
  }
  if (target) {
    const [x, z] = screen(target);
    symbols.push([x - 13, z - 31, x + 13, z]);
  }
  roadLabels(g, view, taken, symbols, true);
  if (scale >= showNames) drawNames();
  roadLabels(g, view, taken, symbols, false);
  const [u, v] = screen(player);
  if (onScreen(u, v)) {
    g.translate(u, v);
    g.rotate(-player.angle);
    playerArrow(g, [12, 8, 5], { ink, width: 3, fill: gold });
  }
  g.restore();
}
