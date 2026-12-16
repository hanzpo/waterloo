import { lionsX, lionsRows } from "./lions-survey.ts";
import { westmountX, westmountRows } from "./westmount-hill.ts";
import { resurrectionCut } from "./resurrection-survey.ts";

// Step the bank around the apartment garden and the houses below it.
// Returning one outline for these lawns avoids coincident edges on
// the grass triangulation and keeps their elevations continuous.
const bands = [
  [-466, 66, -425, 216],
  [-502, 216, -425, 240],
  [-482, 240, -425, 276],
  [-461, 276, -425, 300],
  [-461, 300, -389, 306],
  [-443, 306, -389, 384],
  [-443, 384, -369, 414],
  [-437, 414, -369, 444],
  [-389, 444, -369, 450],
];

export function joinWestmount(campus: {
  collegeX: number[];
  collegeRows: number[][];
  collegeBands: number[][];
  collegeCut: number[][];
}) {
  const west = new Map(westmountRows.map(([z, ...row]) => [z, row]));
  const collegeRows = campus.collegeRows.map(([z, ...campusRow]) => {
    const row = [z, ...westmountX.map(() => 0), ...campusRow];
    const heights = west.get(z);
    if (heights) row.splice(1, heights.length, ...heights);
    return row;
  });
  const cut = campus.collegeCut;
  const w = lionsX[0],
    e = lionsX.at(-1)!;
  const n = lionsRows[0][0],
    s = lionsRows.at(-1)![0];
  const bank: number[][] = [];
  for (const [x, n, , s] of bands.slice(1)) {
    if (bank.at(-1)?.[0] === x) bank.pop();
    else bank.push([x, n]);
    bank.push([x, s]);
  }
  return {
    collegeRows,
    collegeX: [...westmountX, ...campus.collegeX],
    collegeBands: [...campus.collegeBands, ...bands],
    collegeCut: [
      ...cut.slice(
        0,
        cut.findIndex(([, z]) => z > 66),
      ),
      [-425, 66],
      [-466, 66],
      resurrectionCut[1],
      resurrectionCut[0],
      [e, n],
      [w, n],
      [w, s],
      [e, s],
      resurrectionCut[3],
      ...bank,
      [-369, 450],
      ...cut.slice(cut.findIndex(([, z]) => z > 450)),
    ],
  };
}
