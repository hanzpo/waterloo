// Photos for the image job, with a box around each animal. A box is the
// part of the photo from x0, y0 to x1, y1, from 0 to 1.
export type CowKind = "cow" | "calf";
export interface Cow {
  kind: CowKind;
  box: { x0: number; y0: number; x1: number; y1: number };
}

const photo = (file: string, list: [CowKind, ...number[]][]) => ({
  file,
  cows: list.map(([kind, x0, y0, x1, y1]): Cow => ({
    kind,
    box: { x0, y0, x1, y1 },
  })),
});

export const cowPhotos = [
  photo("cow-01", [
    ["cow", 0.18, 0.26, 0.7, 0.77],
    ["calf", 0.57, 0.65, 0.86, 0.82],
  ]),
  photo("cow-02", [
    ["cow", 0.41, 0.38, 0.84, 0.9],
    ["calf", 0.17, 0.62, 0.53, 0.96],
  ]),
  photo("cow-03", [
    ["calf", 0.22, 0.29, 0.55, 0.99],
    ["cow", 0.46, 0.07, 1, 0.96],
  ]),
  photo("cow-04", [
    ["cow", 0.08, 0.16, 0.83, 0.82],
    ["calf", 0.71, 0.42, 0.85, 0.8],
  ]),
  photo("cow-05", [
    ["cow", 0.075, 0.08, 0.85, 0.97],
    ["calf", 0.6, 0.56, 0.73, 0.85],
  ]),
  photo("cow-06", [
    ["cow", 0.36, 0.29, 0.76, 0.73],
    ["calf", 0.2, 0.43, 0.37, 0.63],
  ]),
  photo("cow-07", [
    ["cow", 0.26, 0.35, 0.61, 0.69],
    ["calf", 0.61, 0.55, 0.82, 0.74],
  ]),
  photo("cow-08", [
    ["cow", 0.19, 0.32, 0.85, 0.8],
    ["calf", 0.3, 0.5, 0.7, 0.87],
  ]),
  photo("cow-09", [
    ["cow", 0.26, 0.31, 0.85, 0.85],
    ["calf", 0.4, 0.51, 0.8, 0.85],
    ["cow", 0.05, 0.39, 0.3, 0.73],
  ]),
  photo("cow-10", [
    ["cow", 0.14, 0.18, 0.6, 0.82],
    ["calf", 0.51, 0.42, 0.98, 0.83],
  ]),
  photo("cow-11", [
    ["calf", 0.14, 0.4, 0.65, 0.97],
    ["cow", 0.37, 0.05, 1, 0.87],
  ]),
  photo("cow-12", [
    ["cow", 0.16, 0.34, 0.58, 0.73],
    ["calf", 0.23, 0.52, 0.41, 0.73],
  ]),
  photo("cow-13", [
    ["cow", 0.07, 0.32, 0.66, 0.75],
    ["calf", 0.57, 0.43, 0.7, 0.7],
  ]),
  photo("cow-14", [
    ["calf", 0.12, 0.39, 0.5, 0.8],
    ["cow", 0.45, 0.1, 0.87, 0.79],
  ]),
];
