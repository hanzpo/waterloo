import { wayID } from "./city-plan.js";
import { axes } from "./plan.js";

export const shoppingSite = axes(-1873, -626, 0.1064);

// The former paths through the shop windows are replaced with one apron
// around the full L. The two perimeter service roads end at the new drives.
const walks = new Set([
  2660092899, 3746798819, 895166151, 1049168851, 3529376675,
  3964932535, 622240495, 695214195, 1896468227, 1932204419,
  2057220639, 3187797967, 1835308291, 3994578879, 3512407619,
  1442237203, 2873560215, 2794028399, 357392827, 3128874899,
  3948300087, 1062130063,
]);

export function laurelShoppingTile(key, data) {
  if (key !== "-5_-2") return data;
  const r = [];
  for (const row of data.r) {
    const id = wayID(row);
    if (walks.has(id)) continue;
    if (id === 3963857759) r.push([row[0], ...row.slice(3, -2)]);
    else if (id === 343214395) r.push(row.slice(0, -2));
    else r.push(row);
  }
  return { ...data, r };
}

export function laurelShoppingLot(x, z) {
  if (x < -1995 || x > -1793 || z < -733 || z > -480) return false;
  const [u, v] = shoppingSite.local(x, z);
  if (u < -107 || u > 63.8 || v < -99) return false;
  if (v < 0) return u > 49 && (v < -84 || v > -10);
  if (u > 54.4) return v < 13 || (v > 78 && v < 97);
  return v < 122 || (u < -55 && u > -78 && v < 134) || (u > -15 && v < 141);
}
