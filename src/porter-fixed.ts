import type { Build } from "./build.ts";
import { roomFront } from "./interior-jambs.ts";
import { maple } from "./door-panels.ts";
import { partition } from "./student-room.ts";

// A continuous privacy boundary with built-in jambs. The listed openings
// are non-public, keyed study spaces or washrooms. The face direction
// locates the trim in the corridor. Nothing stands proud of the door stop.
export function serviceFront(
  b: Build,
  h: number,
  angle: number,
  line: number,
  lo: number,
  hi: number,
  openings: number[][],
) {
  const sx = Math.sin(angle),
    sz = Math.cos(angle);
  const at = (p: number): [number, number] =>
    Math.abs(sx) > 0.5 ? [line, p] : [p, line];
  const top = 2.18;
  let end = lo;
  for (const [p, width, hand = -1] of openings) {
    const start = p - width * 0.5;
    if (start > end + 0.001) partition(b, at(end), at(start), h);
    end = p + width * 0.5;
    const [x, z] = at(p);
    b.box(x, (h + top) * 0.5, z, width, h - top, 0.146, 0xedece3, angle);
    roomFront(b, x + 0.073 * sx, z + 0.073 * sz, angle, {
      width,
      height: top,
      inset: 0.087,
      hand,
      paint: 0xaa7b56,
      frame: 0x4a4140,
      finish: maple(),
    });
    b.walls.add(at(start), at(end), 0.068);
  }
  if (hi > end + 0.001) partition(b, at(end), at(hi), h);
}
