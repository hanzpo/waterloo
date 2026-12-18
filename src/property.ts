// Generated houses, shops and offices that a player can buy. The game, the
// build script and the server all price a lot with these rules, so a price
// never comes from the browser.

export type Use = "home" | "business";

export interface Listing {
  use: Use;
  price: number;
}

// What the owner paid. A business also keeps when its earnings were last
// taken.
export interface Deed extends Listing {
  at: number;
  collected?: number;
}

// The lots that the game has built near this player. The server looks lots
// up in its own list instead.
export const listings = new Map<string, Listing>();

export const homeLimit = 3;
export const businessLimit = 5;
// A sale returns part of the price.
export const resale = 0.6;
// A business earns a share of its price each hour, for up to two days
// before the owner collects.
export const hourlyReturn = 0.001;
export const earningsCap = 48 * 3600e3;

export function useOf(kind: string): Use | null {
  if (kind === "house" || kind === "row") return "home";
  if (kind === "shop" || kind === "office") return "business";
  return null;
}

export const lotId = (tile: string, id: number) => tile + "/" + id;

// The floor area of every storey, from the outline the map gives in
// decimetres and its height in metres.
export function floorArea(row: number[]) {
  const floors = Math.max(1, Math.floor((row[0] + 1) / 3.8));
  let area = 0;
  const n = (row.length - 1) / 2;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += row[1 + 2 * i] * row[2 + 2 * j] - row[1 + 2 * j] * row[2 + 2 * i];
  }
  return (Math.abs(area) / 200) * floors;
}

// Homes by the square metre. A shop or office costs less for each extra
// metre, so a mall does not cost a hundred houses.
const rates: Record<string, number> = { house: 1250, row: 1050 };
const scales: Record<string, number> = { shop: 17000, office: 19000 };

// Rounded to the thousand. Near campus and Uptown a lot costs more. The
// origin is the corner of the map tile.
export function lotPrice(kind: string, row: number[], origin: number[]) {
  const area = floorArea(row);
  const x = origin[0] + row[1] / 10,
    z = origin[1] + row[2] / 10;
  const campus = Math.hypot(x - 220, z + 114),
    uptown = Math.hypot(x - 1238, z - 1451);
  const near = 1 + 0.35 * Math.exp(-Math.min(campus, uptown) / 900);
  const scale = scales[kind];
  const price =
    (scale ? scale * Math.sqrt(area) : (rates[kind] ?? 1200) * area) * near;
  return Math.max(60, Math.min(950, Math.round(price / 1000))) * 1000;
}

export function earnings({ price, at, collected }: Deed, now: number) {
  const since = Math.min(earningsCap, Math.max(0, now - (collected ?? at)));
  return Math.floor((price * hourlyReturn * since) / 3600e3);
}
