import type { Vector3 } from "three";
import type { Player } from "./motion.ts";
import {
  basement,
  beneathLibrary,
  lowerFlights,
} from "./davis-basement-floor.ts";

// Both lower flights have a circulation route directly under the upper
// treads. A ground sample from a camera two metres away can select the
// wrong floor. Project the arm along the flight the player is actually on.
export function libraryCamera(p: Player, cam: Vector3, requested: number) {
  if (p.y > 0.215 || !beneathLibrary(p.x, p.z)) return;
  for (const f of lowerFlights) {
    const [start, mid] = f.at(0, 0);
    const along = Math.cos(f.angle);
    const playerStation = (p.x - start) * along;
    if (
      Math.abs(p.z - mid) > 0.718 ||
      playerStation < -3 ||
      playerStation > f.run + 3
    )
      continue;
    const expected = f.surface(playerStation);
    if (Math.abs(expected - p.y) > 0.14) continue;
    const evalDeck = (x: number) => (x - start) * along;
    const station = evalDeck(cam.x);
    // If the line would go sideways through the edge of the upper slab,
    // draw the camera in before it reaches the side rail.
    const edge = cam.z > mid ? mid + 0.586 : mid - 0.586;
    if (Math.abs(cam.z - mid) > 0.586 && p.y < -0.02 && p.y > basement + 0.03) {
      const fraction = Math.max(0, Math.min(1, (edge - p.z) / (cam.z - p.z)));
      const atEdge = playerStation + (station - playerStation) * fraction;
      if (atEdge > 0 && atEdge < f.run) {
        cam.x = p.x + (cam.x - p.x) * fraction;
        cam.z = p.z + (cam.z - p.z) * fraction;
        requested = p.y + 1.23 + (requested - p.y - 1.23) * fraction;
      }
    }
    const deck = f.surface(evalDeck(cam.x));
    const rise = deck - p.y;
    const follow = requested + rise * (rise > 0 ? 0.85 : 0.42);
    // Keep the view above the near nosing on descent, then follow the
    // headroom at the lower landing before passing under the ceiling.
    cam.y = Math.min(deck + 2.193, Math.max(deck + 0.665, follow));
    if (Math.abs(cam.z - mid) > 0.612 && p.y <= basement + 0.03)
      cam.y = Math.min(cam.y, basement + 2.258);
    return;
  }
  if (p.y < -1.61) {
    cam.y = Math.min(requested, basement + 2.246);
    // Walk underneath the upper treads without intersecting the soffit.
    for (const f of lowerFlights) {
      const [a, z] = f.at(0, 0);
      const u = (cam.x - a) * Math.cos(f.angle);
      if (Math.abs(cam.z - z) < 0.826 && u > 3.8 && u < f.run)
        cam.y = Math.min(cam.y, f.surface(u) - 0.364);
    }
  }
}
