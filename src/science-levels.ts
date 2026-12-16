// Shift the whole science precinct together, including the two stepped
// thresholds between the older Biology block and the teaching complex.
export const scienceDatum = 0;
const level = (h: number) => scienceDatum + h;
export const scienceFloors = [-5.842, 0.055, 5.286, 9.615, 14.035, 18.455].map(
  level,
);
export const mezzanine = level(-2.969);
export const biologyFloors = [scienceFloors[1], level(4.01), level(7.965)];
