import { bendCentre } from "./south-bend-stations.ts";
import { environmentRing } from "./environment-grade.ts";

// Ring Road centre line, in driving order with Davis on the right. The
// Tutte junction, Davis, E3 and south Ring follow the painted centre stripe.
// prettier-ignore
const centre=[[276.83,-248.82],[277.379,-230.184],[277.59,-213.11],[277.58,-192.731],[279.442,-169.53],[279.83,-166.27],[280.342,-161.08],[281.121,-153.76],[281.393,-150.95],[282.244,-142.12],[282.429,-140.32],[283.534,-130.12],[284.513,-122.61],[285.024,-119.18],[286.599,-109.47],[287.214,-105.64],[288.323,-99.27],[290.625,-86.41],[291.314,-82.48],[291.742,-80.03],[292.954,-73.44],[294.001,-68.42],[296.021,-59.42],[296.394,-57.75],[298.357,-49.31],[300.035,-42.18],[300.269,-41.23],[301.541,-36.484],[301.887,-34.422],[306.935,-14.247],[307.576,-11.904],[308.039,-10.231],[309.563,-4.847],[311.239,1.09],[312.954,7.11],[314.718,13.01],[316.039,17.621],[316.91,20.33],[317.728,22.812],[323.186,37.981],[323.907,39.64],[326.023,45.38],[327.618,49.689],[328.626,52.36],[331.25,59.41],[332.42,62.46],[337.84,77.01],[343.596,90.989],[351.47,109.223],[358.228,125.129],[363.121,135.882],[372.912,157.612],[382.071,177.643],[385.205,184.479],[388.155,191.507],[390.186,198.43],[391.032,205.133],[390.918,212.378],[390.183,220.06],[387.942,230.094],[385.543,236.748],[382.691,242.588],[378.683,248.826],[374.741,253.569],[370.614,257.617],[366.18,261.16],[355.91,269.05],[336.64,284.38],[331.89,288.24],[321.18,296.48],[300.98,310.12],[280.98,320],[259.72,327.53],[247.185,332.049],[237.223,335.776],[227.864,339.184],[219.611,342.596],[216.63,344.285],[205.956,348.547],[196.328,352.603],[190.209,355.491],[183.849,359.413],[178.072,363.154],[174.591,365.754],[168.32,371.354],[160.596,378.653],[143.77,394.634],[126.824,410.833],[106.358,430.37],[79.438,456.077],[50.67,483.47],[41.116,492.589],[29.562,503.482],[21.772,510.983],[10.177,522.156],[1.271,530.398],[-3.477,534.615],...bendCentre,...environmentRing.slice().reverse().map(([z,x])=>[x,z]),[-102.59,235.15],[-96.43,217.39],[-89.29,197.84],[-82.63,177.33],[-78.44,164.28],[-74.61,151.22],[-71.18,138.84],[-69.01,126.65],[-66.27,105.67],[-63.71,85.38],[-61.32,66.8],[-59.87,55.39],[-58.4,45.81],[-57.22,36.03],[-55.46,20.88],[-54.56,11.52],[-54.13,4.15],[-54.11,-1.78],[-54.9,-8.13],[-55.98,-13.16],[-58.95,-21.17],[-62.36,-27.85],[-65.28,-32.75],[-67.87,-36.06],[-70.95,-40.06],[-74.34,-43.7],[-80.56,-50.16],[-94.28,-63.23],[-111.20,-79.94],[-129.72,-98.46],[-153.19,-122.13],[-178.02,-147.24],[-189.38,-158.74],[-200.77,-170.36],[-204.21,-175.25],[-206.6,-179.94],[-208.85,-183.09],[-211.29,-186.57],[-215.59,-193.48],[-218.99,-200.06],[-221.97,-207.32],[-224.5,-215],[-226.58,-222.71],[-228.14,-229.5],[-229.1,-238.01],[-229.47,-245.61],[-229.32,-255.12],[-228.28,-263.76],[-226.95,-271.83],[-226.09,-277.52],[-225.12,-283.18],[-224.22,-287.65],[-221.88,-293.87],[-214.97,-308.81],[-201.8,-329.89],[-192.88,-341.18],[-178.77,-353.71],[-165.12,-361.46],[-162.05,-363.22],[-144.75,-370.04],[-141.94,-371.15],[-121.61,-375.55],[-85.72,-376.47],[-13,-374.02],[-9.61,-373.98],[5.08,-373.55],[24.11,-373.84],[39.69,-374.24],[42.24,-374.3],[44.79,-374.37],[48.74,-374.29],[53.83,-374.18],[63.31,-374.24],[77.919,-374.642],[94.63,-374.668],[109.41,-374.581],[117.26,-374.55],[157.66,-374.313],[190.767,-374.15],[201.61,-374.082],[207.806,-373.91],[215.02,-372.791],[222.981,-370.873],[229.904,-368.384],[236.415,-365.147],[242.534,-361.912],[249.696,-358.09],[257.762,-350.542],[262.753,-344.446],[267.802,-336.717],[271.688,-328.434],[274.584,-319.831],[275.842,-313.502],[276.815,-305.717],[277.108,-298.767],[277.009,-284.241],[276.867,-260.078],[276.84,-252.72]];
// Marked and mapped crossings: centre and half width along the road.
// prettier-ignore
export const crossings=[[277.64,-187.51,2.4],[278.72,-172.45,2.4],[302.2,-31.4,3],[306.5,-16.2,2.5],[320.3,30,3.6],[382.071,177.643,1.83],[387.942,230.094,1.94],[216.73,345.21,2],[177.91,363.14,2],[106.42,430.44,2],[41.03,492.7,2],[10.22,522.16,2.5],[-120.8,477.5,2],[-141.5,366.6,2],[-118.8,281.6,2],[-114.5,269.7,2],[-89.9,199,2],[-61.3,66.8,2],[-58.4,45.8,2],[-54.7,10.5,2],[-65.4,-32.9,2],[-71,-40.1,2],[-189.38,-158.74,2.121],[-226.8,-279.9,2],[-178.8,-353.7,2],[-144.8,-370,2],[-9.6,-374,2],[39.7,-374.2,2],[63.3,-374.2,2],[109.4,-374.4,2],[117.3,-374.3,2],[249.696,-358.09,2.108]];
export const laneOffset = 1.85;

export const mod = (a: number, n: number) => ((a % n) + n) % n;
export const signed = (a: number, n: number) => mod(a + n / 2, n) - n / 2;
export const smooth = (t: number) => t * t * (3 - 2 * t);

export function ringRoad(points = centre, spacing = 1) {
  const m = points.length;
  let total = 0;
  const acc = [0];
  for (let i = 0; i < m; i++) {
    const [x, z] = points[i],
      [u, v] = points[(i + 1) % m];
    total += Math.hypot(u - x, v - z);
    acc.push(total);
  }
  const n = Math.round(total / spacing),
    ds = total / n;
  let x = new Float64Array(n),
    z = new Float64Array(n);
  for (let i = 0, k = 0; i < n; i++) {
    const s = i * ds;
    while (acc[k + 1] < s) k++;
    const f = (s - acc[k]) / (acc[k + 1] - acc[k] || 1);
    const a = points[k],
      b = points[(k + 1) % m];
    x[i] = a[0] + (b[0] - a[0]) * f;
    z[i] = a[1] + (b[1] - a[1]) * f;
  }
  const reach = Math.max(1, Math.round(3 / ds));
  for (let pass = 0; pass < 6; pass++) {
    const X = new Float64Array(n),
      Z = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const a = mod(i - reach, n),
        b = mod(i + reach, n);
      X[i] = (x[a] + 2 * x[i] + x[b]) / 4;
      Z[i] = (z[a] + 2 * z[i] + z[b]) / 4;
    }
    x = X;
    z = Z;
  }
  const tx = new Float64Array(n),
    tz = new Float64Array(n),
    k = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = mod(i - 1, n),
      b = mod(i + 1, n);
    const dx = x[b] - x[a],
      dz = z[b] - z[a],
      l = Math.hypot(dx, dz) || 1;
    tx[i] = dx / l;
    tz[i] = dz / l;
  }
  for (let i = 0; i < n; i++) {
    const a = mod(i - 1, n),
      b = mod(i + 1, n);
    k[i] = Math.abs(tx[a] * tz[b] - tz[a] * tx[b]) / (2 * ds);
  }
  const cell = 8,
    grid = new Map<number, number[]>();
  const key = (i: number, j: number) => i * 100003 + j;
  for (let i = 0; i < n; i++)
    for (let a = Math.floor((x[i] - 10) / cell); a <= (x[i] + 10) / cell; a++)
      for (
        let b = Math.floor((z[i] - 10) / cell);
        b <= (z[i] + 10) / cell;
        b++
      ) {
        const id = key(a, b);
        if (!grid.has(id)) grid.set(id, []);
        grid.get(id)!.push(i);
      }
  function point(s: number) {
    const f = mod(s, total) / ds,
      i = Math.floor(f) % n,
      j = (i + 1) % n,
      w = f - Math.floor(f);
    const px = tx[i] + (tx[j] - tx[i]) * w,
      pz = tz[i] + (tz[j] - tz[i]) * w,
      l = Math.hypot(px, pz) || 1;
    return {
      x: x[i] + (x[j] - x[i]) * w,
      z: z[i] + (z[j] - z[i]) * w,
      tx: px / l,
      tz: pz / l,
    };
  }
  // Station along the centre line and offset to the right of the
  // driving order. Null away from the road.
  function locate(px: number, pz: number) {
    const list = grid.get(key(Math.floor(px / cell), Math.floor(pz / cell)));
    if (!list) return null;
    let best = -1,
      d = Infinity;
    for (const i of list) {
      const e = (x[i] - px) ** 2 + (z[i] - pz) ** 2;
      if (e < d) {
        d = e;
        best = i;
      }
    }
    if (d > 144) return null;
    const along = (px - x[best]) * tx[best] + (pz - z[best]) * tz[best];
    const lat = (px - x[best]) * -tz[best] + (pz - z[best]) * tx[best];
    return {
      s: mod(best * ds + along, total),
      lat,
      tx: tx[best],
      tz: tz[best],
    };
  }
  const window = Math.round(9 / ds);
  const bend = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let most = 0;
    for (let j = -window; j <= window; j++)
      most = Math.max(most, k[mod(i + j, n)]);
    bend[i] = most;
  }
  return { n, ds, length: total, x, z, tx, tz, k, bend, point, locate };
}

// A lane is the road seen in one direction. Its parameter u grows in the
// direction of travel and maps to the centre-line station.
interface Lane {
  dir: number;
  road: ReturnType<typeof ringRoad>;
  station: (u: number) => number;
  param: (s: number) => number;
  bend: (u: number) => number;
  at: (
    u: number,
    offset?: number,
  ) => { x: number; z: number; fx: number; fz: number };
  bay?: ((u: number) => number) | undefined;
  crossings: { u: number; half: number }[];
}

export function lane(road: ReturnType<typeof ringRoad>, dir: number): Lane {
  const { length: L } = road;
  const station = (u: number) => (dir > 0 ? mod(u, L) : mod(-u, L));
  return {
    dir,
    road,
    station,
    param: (s: number) => (dir > 0 ? mod(s, L) : mod(-s, L)),
    bend: (u: number) => road.bend[Math.round(station(u) / road.ds) % road.n],
    at(u: number, offset = 0) {
      const p = road.point(station(u));
      const fx = dir * p.tx,
        fz = dir * p.tz,
        side = laneOffset + offset;
      return { x: p.x - fz * side, z: p.z + fx * side, fx, fz };
    },
    crossings: [],
  };
}
