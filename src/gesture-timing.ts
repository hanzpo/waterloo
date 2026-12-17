// Seconds from the start of the action, shared by pose and gameplay.
export const gestureTiming: Record<
  string,
  { duration: number; contact?: number }
> = {
  punch: { duration: 0.68, contact: 0.27 },
  react: { duration: 0.64 },
  toss: { duration: 0.8, contact: 0.36 },
  shove: { duration: 0.56, contact: 0.2 },
  barge: { duration: 0.5, contact: 0.15 },
  stagger: { duration: 0.82 },
};
