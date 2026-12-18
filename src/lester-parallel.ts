import { parkOnSlope } from "./parking-grade.ts";
import { lowerRow } from "./corner-floor.ts";
import { lesterBays, lesterPark } from "./lester-road.ts";

// Leave a full bay between groups so the two cars of each pair can
// pull out in opposite directions. Each car follows the local gutter.
export function lesterCars() {
  const cars = [[], []];
  // [painted section, slot, body, paint]
  // prettier-ignore
  for(const [row,i,type,colour] of [
  [0,0,0,0x1e2426],[0,1,1,0xe7e5df],
  [1,0,0,0x989994],[1,2,0,0x262937],[2,0,0,0x273440],
  [3,0,1,0xd7dbdc],
  [4,0,0,0x21292d],[4,1,1,0xf0efea],[4,3,0,0x242926],
  [4,5,0,0x929393],[4,6,1,0x414d57],
  [5,1,0,0x26282a],[5,2,0,0x8a241b],[5,5,1,0xd8dbdc],
  [6,0,0,0x1b1e23],[6,2,1,0x383d42],[6,3,0,0xedece7],
  [6,5,0,0x8a969b],[6,7,0,0x222528],
  [7,1,0,0xcfd1d0],[8,0,1,0x2d373e],
  [9,0,0,0x343d4c],[9,1,0,0x888b8d],[9,3,0,0xdddcd9],
  [10,0,0,0x53595b],[11,0,1,0x27292c],[11,1,0,0xd0d4d7],
  [12,0,0,0x394650],[13,1,0,0xe0dfd8],[13,2,1,0x424348],
  [14,0,0,0x363838],[14,2,1,0x17191f],[14,3,0,0xe0e2db],
  [14,5,0,0xa7a9a6],[14,6,0,0x8a332c],[14,8,1,0xecebe6],
  [15,1,0,0x28427c],
 ]) {
  const [a,c,n]=lesterBays[row];
  const z=a+(c-a)*(i+.5)/n;
  const x=lesterPark(z,1.316)[0];
  const turn=Math.atan2(lesterPark(z+1)[0]-lesterPark(z-1)[0],2);
  parkOnSlope(cars,type,x,z,turn,colour);
 }
  return cars;
}

// Keep the existing server IDs when appending Hickory's new spaces.
export function hickoryCars() {
  const cars = [[], []];
  // The parked row across the Hickory shops and three private bays.
  for (const [x, z, a, type, colour] of [
    [829.32, -184.45, 1.562, 0, 0xc7c9cc],
    [835.69, -184.38, 1.562, 0, 0x1f2e41],
    [848.41, -184.27, 1.562, 0, 0x939697],
    [854.88, -184.21, 1.562, 1, 0xd6dadd],
    [867.81, -202.82, 3.101, 1, 0xede9e6],
    [842.22, -207.79, 0.032, 0, 0x414856],
    [821.04, -261.48, 3.169, 0, 0x2d3336],
  ])
    parkOnSlope(cars, type, x, z, a, colour);
  return cars;
}

// The two corner lots have different entrances and sit on opposite
// sides of the planted bank. Keep both blue spaces clear.
export function cornerCars() {
  const cars = [[], []];
  for (const [i, type, colour] of [
    [0, 1, 0xdddeda],
    [1, 0, 0x242628],
    [3, 0, 0x586776],
    [4, 1, 0x363b3e],
    [6, 0, 0xddded8],
    [8, 1, 0x15191f],
    [9, 0, 0xc7cbc8],
  ])
    parkOnSlope(
      cars,
      type,
      ...lowerRow.point(1.452 + (i + 0.5) * 2.696, 7.19),
      lowerRow.angle + (i === 3 ? 0 : Math.PI),
      colour,
    );
  for (const [i, type, colour] of [
    [1, 0, 0xc6cac9],
    [3, 1, 0x2a333b],
    [5, 0, 0x8d2921],
    [6, 0, 0x50565a],
  ])
    parkOnSlope(
      cars,
      type,
      570.241 + 2.713 * (i + 0.5),
      124.938,
      i === 3 ? 0 : Math.PI,
      colour,
    );
  for (const [i, type, colour] of [
    [0, 0, 0x303b41],
    [2, 1, 0xe1e2db],
    [3, 0, 0x2c3131],
    [5, 0, 0x35495e],
  ])
    parkOnSlope(
      cars,
      type,
      573.038 + 2.752 * (i + 0.5),
      137.613,
      i === 2 ? Math.PI : 0,
      colour,
    );
  return cars;
}
