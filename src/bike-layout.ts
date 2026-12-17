// Metres in the rider's frame: ground at y = 0, +Z ahead, +X the rider's left.
export const bikeLayout: {
  ready: boolean;
  axis: number[];
  pivot: number[];
  grips: number[][];
  saddle: number[];
  crank: number[];
  pedals: number[][];
  front: number;
  rear: number;
} = {
  ready: false,
  axis: [0, 1, 0],
  pivot: [0, 0, 0],
  grips: [],
  saddle: [0, 0.9, -0.2],
  crank: [0, 0.26, 0],
  pedals: [],
  front: 0.33,
  rear: 0.33,
};
