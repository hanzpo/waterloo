import type { Ragdoll } from "./ragdoll.ts";
import type { SceneMesh } from "./types.ts";
import { Vector3 } from "three";
import { limbSolver } from "./pose-limbs.ts";
import { handover } from "./ragdoll.ts";

type Rising = Parameters<typeof handover>[0] & { time: number };
const limbs: [top: string, middle: string, tip: string, low: number][] = [
  "_L",
  "_R",
].flatMap((side): [string, string, string, number][] => [
  ["upperarm" + side, "forearm" + side, "hand" + side, 0.05],
  ["thigh" + side, "calf" + side, "foot" + side, 0.07],
]);

// Takes a person from where the ragdoll lay into the clip that gets them up.
export function gettingUp(bones: Record<string, SceneMesh>) {
  let rising: Rising | null = null;
  const { reach } = limbSolver();
  const spot = new Vector3(),
    joint = new Vector3(),
    above = new Vector3(0, 1, 0.2);
  // Rolling over swings the limbs under the body. Rest them on the ground.
  function prop() {
    for (const [top, middle, tip, low] of limbs) {
      bones[tip].getWorldPosition(spot);
      const knee = bones[middle].getWorldPosition(joint).y;
      if (spot.y >= low && knee >= low) continue;
      spot.y = Math.max(spot.y, low);
      reach(bones[top], bones[middle], bones[tip], spot, above, 1);
    }
  }
  return {
    start(limp: Ragdoll) {
      rising = { ...(limp.rise() as Omit<Rising, "time">), time: 0 };
    },
    stop() {
      rising = null;
    },
    step(dt: number) {
      if (!rising) return;
      if (!handover(rising, rising.time)) rising = null;
      else {
        rising.time += dt;
        prop();
      }
    },
  };
}
