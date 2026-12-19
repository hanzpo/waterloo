import type { Listing } from "../src/property.ts";
import index from "./property-index.json" with { type: "json" };

const tiles = index as Record<string, Record<string, number> | undefined>;

// Made by scripts/properties.ts: the price in thousands, times two, plus
// one for a business.
export function findLot(id: unknown): Listing | undefined {
  if (typeof id !== "string") return undefined;
  const [tile = "", way = ""] = id.split("/");
  const lots = Object.hasOwn(tiles, tile) ? tiles[tile] : undefined;
  const code = lots && Object.hasOwn(lots, way) ? lots[way] : undefined;
  if (typeof code !== "number") return undefined;
  return {
    use: code % 2 ? "business" : "home",
    price: Math.floor(code / 2) * 1000,
  };
}
