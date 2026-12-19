import { carCount } from "./parking-count.ts";

// New cars that players call from the phone. Each kind has its own run of
// numbers after the parked cars, the same in every room and every browser.
// One waits out of the world until a player calls it.
export const spareKinds = ["sedan", "suv", "electric", "sport", "supercar"];
export const sparesEach = 16;
export const spareCount = spareKinds.length * sparesEach;
export const isSpare = (id: number) =>
  id >= carCount && id < carCount + spareCount;
export const sparesOf = (kind: string) => {
  const first = carCount + spareKinds.indexOf(kind) * sparesEach;
  return Array.from({ length: sparesEach }, (_, i) => first + i);
};
export const kindOf = (id: number) =>
  isSpare(id) ? spareKinds[Math.floor((id - carCount) / sparesEach)] : "";
