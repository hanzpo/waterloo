import { parkOnSlope } from "./parking-grade.ts";
import { market } from "./market-floor.ts";

// The two accessible spaces at the ends are wider and remain clear.
// The longer edge behind each car follows the angle of the shop windows.
export const marketStripe = (i: number) =>
  i === 0 ? 0.942 : i === 28 ? 78.887 : 4.513 + (i - 1) * 2.72;

export function marketBays() {
  const parking = [[], []];
  for (const [i, body, colour] of [
    [2, 0, 0xd7dad9],
    [4, 1, 0x242727],
    [5, 0, 0xbfc5c3],
    [8, 0, 0x81251c],
    [9, 1, 0x333a42],
    [11, 0, 0xedece7],
    [12, 0, 0xa2a7aa],
    [14, 1, 0x2b2c2d],
    [15, 0, 0x26272c],
    [18, 1, 0x202120],
    [19, 0, 0x566173],
    [21, 0, 0xb02d20],
    [22, 0, 0xdddcd8],
    [24, 1, 0x353637],
    [26, 0, 0x232626],
  ]) {
    const centre = marketStripe(i) + 1.36;
    parkOnSlope(
      parking,
      body,
      ...market.point(centre, 8.32),
      market.angle + (i % 3 ? Math.PI : 0),
      colour,
    );
  }
  parkOnSlope(parking, 0, 486.811, 42.471, -1.543, 0xd4dadc);
  return parking;
}
