import { weberBridgeportParking } from "./weber-bridgeport-parking.ts";
import { weberUnionParking } from "./weber-union-parking.ts";
import { victoriaParking } from "./victoria-parking.ts";
import type { ParkedGroup } from "./types.ts";
import { marslandCampusParking } from "./marsland-campus-city.ts";
import { tibbitsParking } from "./tibbits-city.ts";
import { tobyJenkinsParking } from "./toby-jenkins-city.ts";
import { openTextVisitorParking } from "./open-text-parking-grade.ts";
import { hagey300Parking } from "./hagey-300-city.ts";
import { coraParking } from "./cora-city.ts";
import { laurelShoppingParking } from "./laurel-shopping-city.ts";
import { harperParking } from "./harper-site.ts";
import data from "./city-population.json" with { type: "json" };
import sidewalks from "./sidewalk-walks.json" with { type: "json" };
import { tileSize } from "./city-plan.ts";
import { farmersMarketWalks } from "./farmers-market-seats.ts";
import { weberDeck } from "./weber-bridge.ts";
import { memorialBays } from "./bauer-drive-parking.ts";
import { midtownParking } from "./midtown-hospital-city.ts";
import { laurelHeightsParking } from "./laurel-heights-parking.ts";
import { westsideBays } from "./westside-market-parking.ts";
import { northfieldParking } from "./northfield-parking.ts";
import { kingNorthParking } from "./king-north-parking.ts";
import { bridgeportParking } from "./bridgeport-parking.ts";
import { conestogaParking } from "./conestoga-parking.ts";

const weberParking = [
  [2145, -675.375, 3.131],
  [2167.875, -669.875, -0.011],
  [2179.375, -675, -0.011],
  [2193.625, -669.625, 3.131],
  [2139.25, -653.25, 3.131],
  [2156.5, -658.25, 3.131],
  [2185, -658, -0.011],
  [2199.25, -652.625, 3.131],
  [2142.125, -640.5, -0.011],
  [2156.375, -635, -0.011],
  [2176.5, -640.125, 3.131],
  [2182.125, -634.75, 3.131],
  [2193.625, -639.875, -0.011],
  [2202.25, -639.75, -0.011],
  [2147.875, -617.125, 3.131],
  [2167.875, -622.125, -0.011],
  [2187.875, -616.75, 3.131],
  [2142.125, -599.25, -0.011],
  [2159.375, -604.25, -0.011],
  [1969.875, -553, 1.595],
  [2019.25, -548.5, -1.535],
  [2018.875, -556.875, 1.606],
  [1991.125, -532.5, 0.024],
  [1996.625, -532.625, 0.024],
  [2002, -532.75, 0.024],
  [2010.25, -533, 0.024],
  [2016.75, -507.375, -3.118],
  [2005.375, -507.125, 0.023],
  [1994, -506.875, 0.023],
  [2020, -517.625, -1.538],
  [2019.75, -526, 1.603],
  [2017.875, -493.125, -1.483],
  [2010.875, -467.875, -3.076],
  [1994.25, -466.75, -3.076],
  [2017.125, -620, 1.632],
  [2016.5, -631, 1.632],
  [2016.125, -636.5, -1.51],
  [2015.375, -648.75, 1.632],
  [1997.5, -690.375, 0.062],
  [2002.25, -612.25, -3.084],
  [1990.75, -611.5, 0.058],
  [1982, -600.75, -3.119],
  [1998.625, -601.125, 0.022],
  [2006.875, -601.375, 0.022],
  [1976.5, -584.375, -1.571],
  [2022.375, -576.125, 1.565],
  [2022.5, -587.375, 1.565],
  [2099.75, -97.5, -1.431],
  [2101.5, -84.25, 1.71],
  [2102.25, -79, -1.431],
  [2089.625, -78, -1.454],
  [2088.75, -86.125, -1.454],
  [2118.875, -75.25, 0.133],
  [2127, -76.25, 0.133],
  [1975.625, -254.5, 0.052],
  [1976, -235.75, 0.052],
  [2030.375, -337.375, 1.635],
  [2029.625, -348.875, 1.635],
  [1997.375, -338.625, -1.507],
  [2033.125, -359, -1.525],
  [2032.75, -368, -1.525],
  [1991.25, -360.5, 1.607],
  [2032.54, -380.9, 1.638],
  [2032.18, -386.32, 1.638],
  [1984.375, -100.375, 0.1],
  [2016.75, -103.625, 0.1],
  [2035.5, -105.5, 0.1],
  [1986.625, -55.25, -3.047],
  [2003, -56.75, 0.095],
  [2022.125, -58.625, 0.095],
  [2035.75, -59.875, -3.047],
  [2028.75, -50.375, -3.055],
  [2017.875, -49.375, -3.055],
  [2037.625, -115.125, -3.066],
  [2021.5, -113.875, -3.066],
  [2002.625, -112.375, -3.066],
  [1986.5, -111.25, -3.066],
  [1977.75, -126.375, -3.07],
  [2011.5, -284, -3.096],
  [2019, -266, 0.037],
  [2004.875, -265.375, -3.105],
  [2088.5, -430.125, -3.126],
  [2102, -430.375, 0.016],
  [2121, -430.5, 0.02],
  [2104.375, -416.5, -3.117],
  [2109.25, -382.5, 0.032],
  [2112.75, -363.125, 1.552],
  [2112.375, -341.5, -1.589],
  [2106.875, -349.625, 1.563],
  [2035, 37.375, -0.015],
  [2040.75, 37.5, 3.126],
  [2052.375, 37.625, 3.126],
  [2037.75, 70.75, -0.022],
  [2046.375, 70.875, -0.022],
  [2060.625, 71.25, 3.12],
  [2040.375, 83.125, 1.577],
];

const toyotaParking = [
  [2082, -183.875, 3.088],
  [2087.875, -183.625, 3.088],
  [2093.875, -183.25, -0.054],
  [2099.75, -182.875, -0.054],
  [2108.625, -182.5, -0.054],
  [2117.5, -182, 3.088],
  [2123.5, -181.625, -0.054],
  [2129.375, -181.375, -0.054],
  [2077.125, -164.375, 1.609],
  [2076.875, -170.5, -1.532],
  [2091.625, -168.375, 1.618],
  [2091.875, -162.625, -1.524],
  [2079.875, -119.5, 1.626],
  [2079.625, -125.25, 1.626],
  [2079.25, -131, 1.626],
  [2079, -136.875, 1.626],
  [2078.625, -142.625, 1.626],
  [2078.375, -148.375, -1.516],
  [2091.875, -146.25, -1.518],
  [2092.25, -140.875, -1.518],
  [2092.625, -132.625, 1.623],
  [2093.125, -124.5, -1.518],
  [2102.5, -130.25, 1.617],
  [2102.25, -135.875, 1.617],
  [2102, -141.375, 1.617],
  [2118.875, -141.5, 0.008],
  [2127.125, -141.625, 0.008],
  [2124.375, -136, 0.008],
  [2116.125, -135.875, 0.008],
  [2120, -121.625, 0.021],
  [2114.5, -121.5, -3.121],
  [2186.875, -124.25, -1.561],
  [2186.75, -135.25, 1.581],
  [2147.25, -107.625, 0.014],
  [2158.625, -107.875, 0.014],
  [2167.125, -107.875, 0.014],
  [2178.5, -108.125, -3.128],
];

const weberEastParking = [
  [2103.2, 19.8, 0],
  [2111.6, 19.8, 0],
  [2122.8, 19.8, 0],
  [2128.4, 19.8, 0],
  [2137.2, 55.6, 3.142],
  [2128.8, 55.6, 3.142],
  [2123.2, 55.6, 3.142],
  [2112, 55.6, 3.142],
  [2106.4, 55.6, 3.142],
  [2111.625, 40.5, 3.142],
  [2117.325, 34.9, 3.142],
  [2123.025, 40.5, 3.142],
  [2125.875, 34.9, 0],
  [2131.575, 40.5, 3.142],
  [2109.275, -56.8, 3.142],
  [2117.825, -51.4, 3.142],
  [2129.225, -56.8, 0],
  [2137.775, -51.4, 3.142],
  [2146.325, -56.8, 0],
  [2112.125, -34.4, 3.142],
  [2123.525, -39.8, 0],
  [2132.075, -34.4, 3.142],
  [2140.625, -39.8, 3.142],
  [2146.325, -34.4, 3.142],
  [2106.425, -22.8, 0],
  [2114.975, -17.4, 0],
  [2123.525, -22.8, 0],
  [2137.775, -22.8, 3.142],
  [2143.475, -17.4, 3.142],
  [2147.2, -90.1, 0],
  [2164, -90.1, 0],
  [2180.8, -90.1, 0],
  [2197.6, -90.1, 0],
  [2220, -90.1, 0],
  [2231.2, -90.1, 0],
  [2162.2, -74.3, 3.142],
  [2173.4, -74.3, 3.142],
  [2193, -74.3, 3.142],
  [2215.4, -74.3, 3.142],
  [2229.4, -74.3, 0],
  [2086, -297.725, -1.571],
  [2086, -289.175, -1.571],
  [2086, -280.625, -1.571],
  [2086, -269.225, -1.571],
  [2086, -257.825, -1.571],
  [2086, -249.275, -1.571],
];

const weberUniversityParking = [
  [2061.125, 222.25, -1.571],
  [2061.125, 227.875, -1.571],
  [2094, 255.75, -1.508],
  [2081.75, 257.25, 1.644],
  [2132.125, 259.25, -1.504],
  [2094.375, 261.375, -1.508],
  [2051.25, 263.625, -1.499],
  [2132.5, 264.875, -1.504],
  [2082.625, 268.375, 1.644],
  [2094.875, 269.75, -1.508],
  [2051.875, 272.375, -1.499],
  [2133.125, 273.25, -1.504],
  [2083, 273.875, 1.644],
  [2163.5, 281.625, 0.067],
  [2154.5, 282.25, 0.067],
  [2145.5, 282.875, 0.067],
  [2066, 310.375, 0.625],
  [2069.625, 310.375, 0.625],
  [2077, 310.375, 0.625],
  [2208.75, 339.875, -3.142],
  [2194.375, 339.875, -3.142],
  [2055.5, 366.75, 1.634],
  [2102.75, 368.5, -1.488],
  [2056.125, 375.625, 1.634],
  [2103.5, 376.875, -1.488],
  [2066.75, 402.375, -1.505],
  [2067.5, 413.375, -1.505],
  [2068.125, 424.5, -1.505],
  [2157.875, 441.25, -1.502],
  [2158.625, 452.5, -1.502],
  [2159.375, 463.75, -1.502],
  [2175.625, 467.375, 1.637],
  [2093.375, 470.625, 0.002],
  [2078.75, 470.625, 0.002],
  [2067, 470.625, 0.002],
  [2160, 472.125, -1.502],
  [2157.25, 493.625, -1.63],
  [2106.5, 494.125, 1.571],
  [2157, 499.25, -1.63],
  [2156.25, 510.625, -1.63],
  [2075.875, 512.75, 3.136],
  [2095.5, 512.875, 3.136],
];

const weberLincolnParking = [
  [2158, 654.75, -1.496],
  [2166, 735.5, -1.496],
  [2072.75, 763, -0.19],
  [2167, 764.875, -1.496],
  [2001.875, 769, 0.31],
  [1985.875, 770, 0.19],
  [1966, 772, 0.1],
  [1950.25, 775, 0.31],
  [1917.5, 778, 0.17],
  [1898.5, 780, 0.26],
  [2074, 787, -3.043],
  [1996.625, 796, -3.05],
  [1943.75, 800, -2.88],
  [1909.75, 805, -2.78],
  [1893.125, 808, -2.79],
  [2135, 857.125, 1.646],
  [2175, 873.375, -1.496],
  [2138, 875.875, 1.646],
  [2141, 894.875, 1.646],
  [2215.375, 936, -1.323],
  [2216, 938.625, -1.323],
  [2216.75, 941.25, -1.323],
  [2081.625, 941.625, -1.384],
  [2220.75, 957.125, -1.323],
  [2125.625, 957.5, 0.178],
  [2108.875, 960.5, 0.178],
  [2150.625, 963.25, -2.963],
  [2147.875, 963.75, -2.963],
  [2089.5, 964, 0.178],
  [2142.375, 964.75, -2.963],
  [2136.875, 965.625, -2.963],
  [2131.375, 966.625, -2.963],
  [2120.25, 968.625, -2.963],
  [2114.75, 969.625, -2.963],
  [2103.75, 971.625, -2.963],
  [2095.5, 973.125, -2.963],
  [2084.5, 975.125, -2.963],
  [2229.75, 1003.375, -1.35],
  [2230.875, 1008.875, -1.35],
  [2231.5, 1011.5, -1.35],
  [2217.375, 1015.125, 1.792],
  [2212.5, 1016.375, -1.35],
  [2218, 1017.875, 1.792],
  [2201.375, 1019.875, 1.791],
  [2234, 1022.375, -1.35],
  [2234.5, 1025, -1.35],
  [2215, 1027.25, -1.35],
  [2235.75, 1030.5, -1.35],
  [2222.375, 1037.125, 1.792],
  [2205.625, 1038.75, 1.791],
  [2218.125, 1041, -1.35],
  [2238.25, 1041.25, -1.35],
  [2206.25, 1041.5, 1.791],
  [2224.125, 1045.375, 1.792],
  [2220, 1049.25, -1.35],
  [2208, 1049.5, 1.791],
  [2225.375, 1050.875, 1.792],
  [2244.625, 1094.125, 0.207],
  [2227.875, 1110.375, 1.785],
  [2230.375, 1121.625, 1.785],
  [2248.875, 1122.875, -1.352],
  [2251.375, 1134.25, -1.352],
];

// scripts/city-population.py packs positions in eighths of a metre relative
// to the owner tile and headings in milliradians. Only decode nearby walks.
function* placements(group: number) {
  for (const [key, rows] of Object.entries(data)) {
    const [x, z] = key.split("_").map((v) => +v * tileSize);
    const list = rows[group];
    for (let i = 0; i < list.length; i += 3)
      yield [x + list[i] / 8, z + list[i + 1] / 8, list[i + 2] / 1000];
  }
}

export function cityScooters() {
  return Array.from(placements(1), ([x, z, angle]) => ({ x, z, angle }));
}

// Append these groups after the original fleet. Separate by neighbourhood
// so the existing instancing and distance culling can skip distant regions.
export function cityParking(colors: number[]): ParkedGroup[] {
  const groups = new Map<string, ParkedGroup>();
  let n = 0;
  for (const [x, z, angle] of placements(2)) {
    const type = n % 2;
    const key = Math.floor(x / 3200) + "_" + Math.floor(z / 3200) + "_" + type;
    if (!groups.has(key)) groups.set(key, { type, poses: [] });
    const color = colors[(n * 5 + Math.round(Math.abs(x))) % colors.length];
    groups.get(key)!.poses.push([x, z, angle, 1, color]);
    n++;
  }
  function lot(bays: number[][]) {
    const batches: ParkedGroup[] = [0, 1].map((type) => ({ type, poses: [] }));
    for (const [x, z, angle] of bays) {
      const color = colors[(n * 5 + Math.round(Math.abs(x))) % colors.length];
      batches[n++ % 2].poses.push([x, z, angle, 1, color]);
    }
    return batches;
  }
  return [
    ...groups.values(),
    ...bridgeportParking(colors),
    ...lot(kingNorthParking),
    ...conestogaParking(colors),
    ...northfieldParking(colors),
    ...memorialBays().map((poses, type) => ({ type, poses })),
    ...midtownParking(colors),
    ...westsideBays().map((poses, type) => ({ type, poses })),
    ...laurelHeightsParking(colors),
    ...harperParking(colors),
    ...laurelShoppingParking(colors),
    ...coraParking(colors),
    ...hagey300Parking(colors),
    ...openTextVisitorParking(colors),
    ...tobyJenkinsParking(colors),
    ...tibbitsParking(colors),
    ...marslandCampusParking(colors),
    ...lot(weberParking),
    ...lot(toyotaParking),
    ...lot(weberEastParking),
    ...lot(weberUniversityParking),
    ...lot(weberLincolnParking),
    ...lot(weberBridgeportParking),
    ...lot(weberUnionParking),
    ...lot(victoriaParking),
  ];
}

const decoded = new Map<
  string,
  {
    ox: number;
    oz: number;
    routes: number[][];
    sidewalk: number[][];
    stops: number[];
    bays: number[];
  }
>();
function* around(x: number, z: number, radius: number) {
  for (
    let i = Math.floor((x - radius) / tileSize);
    i <= Math.floor((x + radius) / tileSize);
    i++
  ) {
    for (
      let j = Math.floor((z - radius) / tileSize);
      j <= Math.floor((z + radius) / tileSize);
      j++
    ) {
      const key = i + "_" + j;
      if (!decoded.has(key)) {
        const outdoor = data[key as keyof typeof data];
        const paths = sidewalks[key as keyof typeof sidewalks];
        if (!outdoor && !paths) continue;
        const [walks, stops, bays] = outdoor ?? [[], [], []];
        const ox = i * tileSize,
          oz = j * tileSize;
        const routes = farmersMarketWalks.filter(
          ([a, b]) =>
            a >= ox && a < ox + tileSize && b >= oz && b < oz + tileSize,
        );
        function decode(list: number[], target: number[][]) {
          for (let k = 0; k < list.length; k += 4) {
            const route = [
              ox + list[k] / 8,
              oz + list[k + 1] / 8,
              ox + list[k + 2] / 8,
              oz + list[k + 3] / 8,
            ];
            if (key === "3_-6") {
              const deck = weberDeck(route[0], route[1]);
              if (deck !== undefined) route.push(deck);
            }
            target.push(route);
          }
        }
        const sidewalk: number[][] = [];
        decode(walks, routes);
        if (paths) decode(paths, sidewalk);
        decoded.set(key, { ox, oz, routes, sidewalk, stops, bays });
      }
      yield decoded.get(key)!;
    }
  }
}

export function cityWalks({ x, z }: { x: number; z: number }) {
  const choices: { route: number[]; distance: number }[] = [];
  // The owner is the first endpoint, at most 24 m from the midpoint.
  // The entire shuttle stays inside the crowd's 92 m release radius.
  function add(routes: number[][]) {
    for (const route of routes) {
      const [a, b, c, d] = route;
      const distance = (x - (a + c) / 2) ** 2 + (z - (b + d) / 2) ** 2;
      if (distance < 67 ** 2) choices.push({ route, distance });
    }
  }
  for (const { routes, sidewalk } of around(x, z, 93)) {
    add(routes);
    add(sidewalk);
  }
  return choices.sort((a, b) => a.distance - b.distance);
}

// Keep planted trees and their colliders out of walks, dismounts and
// pull-outs. Include the neighbouring owners at tile seams.
export function reserveCitySpace(
  [x, z]: number[],
  mark: (x: number, z: number, r: number) => void,
) {
  const half = tileSize / 2;
  const near = (a: number, b: number, r: number) =>
    Math.abs(a - x - half) <= half + r && Math.abs(b - z - half) <= half + r;
  function reserveBay(a: number, b: number, angle: number) {
    if (!near(a, b, 12)) return;
    for (let t = -2; t <= 6; t += 2)
      mark(a + Math.sin(angle) * t, b + Math.cos(angle) * t, 3);
  }
  for (const [a, b, angle] of weberParking) reserveBay(a, b, angle);
  for (const [a, b, angle] of toyotaParking) reserveBay(a, b, angle);
  for (const [a, b, angle] of weberEastParking) reserveBay(a, b, angle);
  for (const [a, b, angle] of weberUniversityParking) reserveBay(a, b, angle);
  for (const [a, b, angle] of weberLincolnParking) reserveBay(a, b, angle);
  for (const [a, b, angle] of weberBridgeportParking) reserveBay(a, b, angle);
  for (const [a, b, angle] of weberUnionParking) reserveBay(a, b, angle);
  for (const [a, b, angle] of victoriaParking) reserveBay(a, b, angle);
  for (const { ox, oz, routes, stops, bays } of around(
    x + half,
    z + half,
    half + 55,
  )) {
    for (const [a, b, c, d] of routes) {
      if (!near(a, b, 55)) continue;
      const steps = Math.ceil(Math.hypot(c - a, d - b) / 2);
      for (let i = 0; i <= steps; i++)
        mark(a + ((c - a) * i) / steps, b + ((d - b) * i) / steps, 1.5);
    }
    for (let i = 0; i < stops.length; i += 3)
      mark(ox + stops[i] / 8, oz + stops[i + 1] / 8, 1.5);
    for (let i = 0; i < bays.length; i += 3)
      reserveBay(ox + bays[i] / 8, oz + bays[i + 1] / 8, bays[i + 2] / 1000);
  }
}
