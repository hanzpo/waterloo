"""Check the finished tiles for things that no real street has.

Run it after scripts/town/build.py. It reads only the written tiles and the
map data, so that a mistake in the rules shows here.
"""

from collections import Counter, defaultdict
import json
import sys

import numpy as np
import shapely as geo

from network import Network, middle
from place import CITY, TOWN, Hand, Survey, origin
from shapes import GRID, combine


def line(flat, at):
    return np.cumsum(np.array(flat).reshape(-1, 2), axis=0) * GRID + at


def shape(poly, at):
    outer, *holes = [line(r, at) for r in (poly if isinstance(poly[0], list) else [poly])]
    return geo.Polygon(outer, holes).buffer(0)


def main():
    source = json.loads((TOWN / "tiles.json").read_text())["tiles"]
    hand, survey = Hand(), Survey()
    net = Network(source, survey.claims, lambda points: True)
    axes = geo.STRtree([geo.LineString(e.path.points) for e in net.all])
    rails = [geo.LineString(i["p"]) for i in json.loads((TOWN / "rails.json").read_text())
             if i["t"].get("railway") == "rail" and i["t"].get("tunnel") != "yes" and i["t"].get("bridge") in (None, "no")]
    found, where = Counter(), defaultdict(list)

    def report(kind, p):
        found[kind] += 1
        where[kind].append((round(float(p[0])), round(float(p[1]))))

    def oneway_at(p):
        found = False
        for i in axes.query(geo.Point(p), predicate="dwithin", distance=12):
            edge = net.all[i]
            s, off = edge.path.locate(np.array(p))
            q = edge.profile
            half = q.lanes * q.lane / 2
            if not q.oneway and abs(off - middle(q)) < 1.6:
                return False
            found |= q.oneway and not q.round and q.lanes > 1 and -half + .7 < off < half - .7 and \
                20 < s < edge.path.length - 20
        return found

    masts = []
    for key in source:
        tile = json.loads((CITY / "town" / (key + ".json")).read_text())
        at = origin(key)
        for style, *flat in tile.get("paint", ()):
            if style < 2:
                mid = geo.LineString(line(flat, at)).interpolate(.5, normalized=True)
                if oneway_at((mid.x, mid.y)):
                    report("yellow line between lanes in one direction", (mid.x, mid.y))
        wrong = set(tile.get("wrong", ()))
        for i, poly in enumerate(survey.yellow(key)):
            ring = np.array(poly[0] if isinstance(poly[0], list) else poly).reshape(-1, 2) * GRID + at
            p = geo.Polygon(ring).buffer(0).representative_point()
            if i not in wrong and not p.is_empty and oneway_at((p.x, p.y)):
                report("surveyed yellow line between lanes in one direction", (p.x, p.y))
        ground = [shape(p, at) for rows in tile.get("ground", {}).values() for p in rows]
        ground += [shape(ring, at) for _, _, ring in tile.get("drives", ())]
        if ground:
            total = sum(g.area for g in ground)
            # Points on the 2 cm grid leave slivers at each joint.
            if total - geo.union_all(ground).area > 2 + total * .0005:
                report("ground that overlaps", at)
        street = combine([shape(p, at) for p in tile.get("ground", {}).get("0", ())])
        houses = [geo.Polygon(np.array(row[2:]).reshape(-1, 2) / 10 + at).buffer(0) for row in source[key]["b"]]
        houses = geo.STRtree(houses)
        inner = street.buffer(-.15)
        geo.prepare(street)
        geo.prepare(inner)
        for kind, x, z, *_ in tile.get("things", ()):
            p = at + np.array([x, z]) * GRID
            if kind in (5, 6):
                masts.append(p)
            if inner.contains(geo.Point(p)):
                report("post in the street", p)
            if len(houses.query(geo.Point(p), predicate="within")):
                report("post in a building", p)
        trees = np.array(tile.get("trees", ())).reshape(-1, 4)[:, :2] / 10 + at
        for p in trees:
            if street.contains(geo.Point(p)):
                report("tree in the street", p)
    masts = geo.STRtree(geo.points(masts))
    for rail in rails:
        for i in axes.query(rail, predicate="intersects"):
            edge = net.all[i]
            if edge.bridge or not edge.alive or edge.tags.get("tunnel") not in (None, "no"):
                continue
            for p in geo.get_parts(rail.intersection(axes.geometries[i])):
                if p.geom_type == "Point" and not hand.at(p.x, p.y, 14, 1) and \
                        not len(masts.query(p, predicate="dwithin", distance=34)):
                    report("track over a street with no crossing", (p.x, p.y))
    for kind, count in found.most_common():
        print(count, kind, where[kind][:6])
    print("clean" if not found else f"{sum(found.values())} faults")
    return min(1, len(found))


if __name__ == "__main__":
    sys.exit(main())
