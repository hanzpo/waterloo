import { axes } from "./plan.ts";

// The CPH bridge doors give the origin. Positive local X runs down the
// long elevation. The cross axis follows University Avenue to Seagram.
export const nrbFrame = axes(
  398.742879354,
  282.971004344,
  Math.atan2(-13.44, 13.01),
);
