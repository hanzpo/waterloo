import { pacFrame } from "./pac.ts";

// The PAC/SLC expansion uses a different grid from the glazed Ring Road
// frontage. All desk positions refer to the service edge, never its centre.
export const juice = { u: 46.976, v: -36.333, width: 5.72 };

// Open edge on sheet 02, starting at the curtain wall. The last return
// meets the vertical timber screen of 1208. The rail is an open chain,
// with no extra span through the void or across the gallery.
export const balconyCut = [
  [-20.701, -184.676],
  [-31.24, -184.599],
  [-38.934, -193.227],
  [-32.969, -201.071],
  [-33.198, -203.036],
];
export const balconyVoid = balconyCut.map((q) =>
  pacFrame.local(...(q as [number, number])),
);
