import { wayID } from "./city-plan.js";
import { axes } from "./plan.js";

export const innoTech = axes(84.69, -820.2, -0.0064);

export function hagey300Tile(key, data) {
  if (key !== "0_-3") return data;
  const r = data.r.slice();
  const i = r.findIndex((row) => wayID(row) === 3324878495);
  if (i < 0) return data;
  r[i] = [7, 1695, 3569, 1270, 3561.45];
  r.push([7, 851.3, 3435.9, 853, 2829]);
  return { ...data, r };
}

export function hagey300Lot(x, z) {
  return x > 32.8 && x < 127.6 && z > -852.4 && z < -789.8;
}
