import type { NetworkFile } from "./gps-route.ts";
import { kinds, unpackNetwork } from "./gps-route.ts";

// The GPS cuts a street at every crossing. Join through unambiguous
// crossings so a label can span several blocks when zoomed out.
function streets(file: NetworkFile) {
  const { edges } = unpackNetwork({
    ...file,
    edges: file.edges.filter(([f, n]) => n && (f & 7) <= kinds.lane),
  });
  const remaining = new Set(edges),
    links = new Map<number, typeof edges>(),
    lengths = new Map<string, number>(),
    lines = [];
  for (const e of edges) {
    lengths.set(e.name, (lengths.get(e.name) ?? 0) + e.length);
    for (const node of [e.a, e.b]) {
      if (!links.has(node)) links.set(node, []);
      links.get(node)!.push(e);
    }
  }
  for (const first of edges) {
    if (!remaining.delete(first)) continue;
    const { name } = first,
      points = first.pts;
    let { kind, length } = first;
    function extend(node: number, before: boolean) {
      for (;;) {
        const next = links.get(node)!.filter((e) => e.name === name);
        if (next.length !== 2) return;
        const e = next.find((e) => remaining.has(e));
        if (!e) return;
        remaining.delete(e);
        const step = e.a === node ? 2 : -2;
        for (
          let i = step > 0 ? 2 : e.pts.length - 4;
          i >= 0 && i < e.pts.length;
          i += step
        ) {
          if (before) points.unshift(e.pts[i], e.pts[i + 1]);
          else points.push(e.pts[i], e.pts[i + 1]);
        }
        length += e.length;
        kind = Math.min(kind, e.kind);
        node = e.a === node ? e.b : e.a;
      }
    }
    extend(first.a, true);
    extend(first.b, false);
    if (name === "Ring Road") kind = kinds.main;
    const x = points.filter((_, i) => !(i % 2)),
      z = points.filter((_, i) => i % 2);
    lines.push({
      name,
      kind,
      length,
      points,
      left: Math.min(...x),
      right: Math.max(...x),
      top: Math.min(...z),
      bottom: Math.max(...z),
    });
  }
  return lines.sort(
    (a, b) =>
      a.kind - b.kind ||
      lengths.get(b.name)! - lengths.get(a.name)! ||
      b.length - a.length,
  );
}
export type Street = ReturnType<typeof streets>[number];

self.onmessage = async ({ data }: MessageEvent<string>) => {
  try {
    const response = await fetch(data);
    self.postMessage(streets(await response.json()));
  } catch {
    self.postMessage(null);
  }
};
