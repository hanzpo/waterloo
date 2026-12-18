"""Street furniture, rail crossings and the real trees."""

from collections import defaultdict
from math import atan2, cos, hypot, sin

import numpy as np
import shapely as geo

import opendata
from homes import mixed
from network import middle
from paint import RAIL_CROSS
from place import key_of
from shapes import GRID, lines

LAMP, HYDRANT, STOP, YIELD, SIGNAL, RAIL_SIGNAL, RAIL_SIGN, RAIL_AHEAD, POLE, ONE_WAY = range(10)
SPRUCES = {"picea", "pinus", "abies", "thuja", "tsuga", "pseudotsuga", "juniperus", "larix", "metasequoia"}
BIRCHES = {"betula", "gleditsia", "robinia", "populus", "amelanchier", "gymnocladus", "ginkgo", "sorbus", "zelkova"}
WILLOWS = {"salix"}


def tree_kind(name):
    genus = (name or "").split(" ")[0].lower()
    return 2 if genus in SPRUCES else 1 if genus in BIRCHES else 3 if genus in WILLOWS else 0


def tree_size(dbh):
    return float(np.clip(.42 + (dbh or 18) / 48, .45, 1.65))


class Things:
    def __init__(self, town):
        self.town = town
        self.items = defaultdict(list)
        self.trees = defaultdict(list)
        self.inventories()
        self.lamps()
        self.yards()
        # A phone draws only the first trees of a tile, so mix the streets.
        for rows in self.trees.values():
            rows.sort(key=lambda r: (r[0] * 7.13 + r[1] * 3.77) % 1)
        self.junctions()
        self.rail_crossings()
        ground = town.ground
        spans = [b for b, e in zip(ground.beds, [e for e in town.net.all if e.open]) if e.bridge]
        self.bridges = geo.STRtree(spans)
        print({k: len(v) for k, v in self.by_kind().items()}, sum(map(len, self.trees.values())), "trees")

    def by_kind(self):
        kinds = defaultdict(list)
        for rows in self.items.values():
            for row in rows:
                kinds[row[0]].append(row)
        return kinds

    def add(self, kind, spot, forward, *extra):
        """A thing at a spot that looks along `forward`."""
        near = 12 if kind == SIGNAL else 8 if kind in (STOP, YIELD, RAIL_SIGNAL, RAIL_SIGN) else 6 if kind == LAMP else 2.5
        if self.town.hand.at(spot[0], spot[1], near, 1) or self.town.hand.at(spot[0], spot[1], 1):
            return False
        if kind in (LAMP, HYDRANT) and self.town.campus.contains(geo.Point(spot)):
            return False
        self.items[key_of(*spot)].append((kind, spot[0], spot[1], atan2(forward[0], forward[1]), *extra))
        return True

    def inventories(self):
        hand = self.town.hand
        for name, status, genus, size in (("waterloo-trees", "Existing", "LATIN_NAME", "DBH_CM"),
                                          ("kitchener-trees", "ACTIVE", "SPECIES_GENUS", "MAP_DBH_CM")):
            for info, (x, z) in opendata.features(name):
                if (info["STATUS"] or "").lower() == status.lower() and not hand.at(x, z, 1) and \
                        not self.town.campus.contains(geo.Point(x, z)):
                    self.trees[key_of(x, z)].append((x, z, tree_size(info[size]), tree_kind(info[genus])))
        for name in ("waterloo-hydrants", "kitchener-hydrants"):
            for info, (x, z) in opendata.features(name):
                state = (info.get("LIFECYCLESTATUS") or info.get("STATUS") or "").upper()
                if state in ("ACTIVE", "EXISTING", "IN SERVICE", ""):
                    q, f = self.kerbside(np.array([x, z]), 14, .9)
                    if q is not None:
                        self.add(HYDRANT, q, f)

    def yards(self):
        """Behind most houses stands one tree that no city counts."""
        town = self.town
        for i, (x, z) in town.homes.yards:
            pick = mixed(i * 13 + 5)
            if pick % 100 >= 60:
                continue
            spot = geo.Point(x, z)
            if len(town.building_index.query(spot, predicate="dwithin", distance=2.6)) or town.hand.at(x, z, 4) or \
                    town.lanes_near(spot, 4) or len(town.paint.index.query(spot, predicate="dwithin", distance=9)):
                continue
            kind = (0, 0, 0, 1, 2)[pick // 100 % 5]
            self.trees[key_of(x, z)].append((x, z, .7 + pick // 1000 % 60 / 100, kind))

    def kerbside(self, spot, reach, gap):
        """Move a spot off the street, and look at the street from there."""
        town = self.town
        found = town.paint.index.query(geo.Point(spot), predicate="dwithin", distance=reach)
        best = None
        for i in found:
            edge = town.net.all[i]
            s, off = edge.path.locate(spot)
            left, right = (float(v[0]) for v in edge.extents(np.array([s])))
            over = abs(off) - (right if off > 0 else left)
            if best is None or over < best[0]:
                best = over, edge, s, off, right if off > 0 else left
        if best is None:
            return None, None
        over, edge, s, off, half = best
        sign = 1 if off >= 0 else -1
        f = edge.path.forward(s)
        n = np.array([-f[1], f[0]]) * sign
        return (spot + n * (gap - over) if over < gap else spot), -n

    def lamps(self):
        spots = [p for p in self.town.net.lamps]
        poles = [p for info, p in opendata.features("kitchener-poles") if (info["STATE"] or "").upper() not in
                 ("REMOVED", "RETIRED", "PROPOSED")]
        grid = {}

        def claim(p, r):
            i, j = int(p[0] // r), int(p[1] // r)
            for a in range(i - 1, i + 2):
                for b in range(j - 1, j + 2):
                    if any(hypot(p[0] - q[0], p[1] - q[1]) < r for q in grid.get((a, b), ())):
                        return False
            grid.setdefault((i, j), []).append(p)
            return True

        for p in [*spots, *poles]:
            if not claim(p, 9):
                continue
            q, f = self.kerbside(np.array(p), 16, .8)
            if q is not None:
                self.add(LAMP, q, f)
        # Where no pole is mapped, lamps stand on one side, or on both sides of a wide street.
        known = geo.STRtree([geo.Point(p) for rows in grid.values() for p in rows] or [geo.Point(0, 0)])
        for edge in self.town.net.all:
            p = edge.profile
            if not p.kerb or id(edge) in self.town.net.inner or edge.path.length < 20 or edge.tags.get("lit") == "no":
                continue
            step = 34 if p.kind <= 2 else 44
            both = p.kind <= 2 and p.lanes >= 4
            count = max(1, round(edge.path.length / step))
            for k in range(count):
                s = (k + .5) * edge.path.length / count
                side = (1 if k % 2 else -1) if both else (1 if edge.way % 2 else -1)
                if p.oneway:
                    side = 1
                if edge.ends[0] == edge.ends[1]:
                    ring = geo.Polygon(edge.path.points)
                    side = -1 if ring.exterior.is_ccw else 1
                    side = side if not ring.contains(geo.Point(edge.path.shifted(np.array([s]), side * 2.)[0])) else -side
                left, right = (float(v[0]) for v in edge.extents(np.array([s])))
                f = edge.path.forward(s)
                n = np.array([-f[1], f[0]]) * side
                q = edge.path.point(s) + n * ((right if side > 0 else left) + .8)
                if len(known.query(geo.Point(q), predicate="dwithin", distance=30)):
                    continue
                self.add(LAMP, q, -n)

    def junctions(self):
        net, paint = self.town.net, self.town.paint
        seen = set()
        for wait, edge, end, at, f, a, b in paint.stop_rows:
            if (id(edge), end, wait.control) in seen:
                continue
            seen.add((id(edge), end, wait.control))
            left, right = (float(v[0]) for v in edge.extents(np.array([at])))
            half = right if end else left
            n = np.array([-f[1], f[0]])
            if wait.control in ("stop", "yield"):
                q = edge.path.point(at) + n * (half + 1.2) + f * .4
                self.add(STOP if wait.control == "stop" else YIELD, q, -f)
                continue
            # The main signal hangs over the far side of the crossing street.
            across = self.across(wait, edge, f)
            lanes = edge.profile
            reach = min(7.5, max(3, half * .75))
            axis = round(atan2(f[0], f[1]) / (np.pi / 2)) % 2
            q = across + n * (half + 1.1)
            self.add(SIGNAL, q, -f, round(reach * 10), int(axis))
            if lanes.ahead + lanes.back >= 4:
                other = left if end else right
                self.add(SIGNAL, across - n * ((other if not lanes.oneway else half) + 1.1), -f, 0, int(axis))

    def across(self, wait, edge, f):
        net = self.town.net
        root = net.cluster.get(wait.junction)
        start = edge.path.point(edge.path.length - wait.at if wait.end else min(wait.at, edge.path.length))
        far = 0
        for key in net.cluster_nodes.get(root, [wait.junction]):
            p = np.array(key) / 100
            far = max(far, float((p - start) @ f))
            for other, k in net.arms[key]:
                if id(other) in net.inner:
                    continue
                d = other.away(k)
                if abs(d @ f) < .6:
                    far = max(far, float((p - start) @ f) + max(other.profile.left, other.profile.right) + 2)
        return start + f * max(8, far + .5)

    def rail_crossings(self):
        """Crossbucks, lights, gates and paint where a street crosses a track."""
        town = self.town
        groups = defaultdict(list)
        for edge, s, along, light in town.paint.over_rail:
            groups[id(edge)].append((s, edge, along, light))
        self.stops = []
        count = 0
        for rows in groups.values():
            rows.sort(key=lambda r: r[0])
            clusters = [[rows[0]]]
            for row in rows[1:]:
                if row[0] - clusters[-1][-1][0] < 14:
                    clusters[-1].append(row)
                else:
                    clusters.append([row])
            for cluster in clusters:
                _, edge, along, _ = cluster[0]
                tags = {}
                for key, t in edge.marks:
                    if key in town.net.rails and cluster[0][0] - 3 < t < cluster[-1][0] + 3:
                        tags.update(town.net.rails[key])
                tram = all(light for *_, light in cluster)
                barrier = tags.get("crossing:barrier") in ("yes", "half", "full", "double_half")
                lights = barrier or tags.get("crossing:light") == "yes"
                if tram and not lights:
                    continue
                if not tags and edge.profile.kind <= 3:
                    lights = True
                    barrier = edge.profile.lanes > 2 or edge.profile.kind <= 2
                count += 1
                self.crossing(edge, cluster[0][0], cluster[-1][0], along, lights, barrier)
        print(count, "level crossings")

    def crossing(self, edge, first, last, along, lights, barrier):
        p = edge.profile
        town, paint = self.town, self.town.paint
        sin = max(.35, abs(edge.path.forward(first)[0] * along[1] - edge.path.forward(first)[1] * along[0]))
        for end in (0, 1):
            if p.oneway and end == 0:
                continue
            # end 1 is the traffic that drives along the way.
            near, sign = (first, 1) if end else (last, -1)
            half = p.right if end else p.left
            back = 4.6 / sin + half * ((1 / sin ** 2 - 1) ** .5) * .5
            s = near - sign * back
            if not 0 <= s <= edge.path.length:
                s = min(max(s, .1), edge.path.length - .1)
            f = edge.path.forward(s) * sign
            n = np.array([-f[1], f[0]])
            q = edge.path.point(s)
            c = middle(p)
            inner = (c if end else -c) if not p.oneway else -p.left
            kind = RAIL_SIGNAL if lights else RAIL_SIGN
            arm = round((half - inner + .7) * 10) if barrier else 0
            self.add(kind, q + n * (half + 1.1), -f, arm)
            if lights and p.oneway and p.ahead > 1:
                self.add(kind, q - n * (p.left + 1.1), -f, 0)
            line = s - sign * 2.4
            if 0 < line < edge.path.length and p.marked and edge.open:
                at = edge.path.point(line)
                a, b = at + n * (inner + .2), at + n * (half - .35)
                wide = hypot(*(b - a))
                if wide > 1.5:
                    paint.comb(0, a, (b - a) / wide, 1, b - a, .45)
            for distance in (24, 55):
                found = town.net.follow(edge, s, -sign, distance)
                if not found or p.kind > 4:
                    continue
                other, spot, way = found
                w = other.profile
                g = -other.path.forward(spot) * way
                m = np.array([-g[1], g[0]])
                along_way = way < 0
                if w.oneway and not along_way:
                    continue
                left, right = (float(v[0]) for v in other.extents(np.array([spot])))
                reach = right if along_way else left
                if distance == 55:
                    self.add(RAIL_AHEAD, other.path.point(spot) + m * (reach + 1.4), -g)
                elif w.marked and other.open:
                    c = middle(w)
                    start = -left if w.oneway else c if along_way else -c
                    lanes = w.ahead if along_way else w.back
                    for k in range(lanes):
                        x = start + (k + .5) * (reach - start) / lanes
                        paint.stamps.append((RAIL_CROSS, other.path.point(spot) + m * x, g))

    def tracks(self, key, region, bed, at):
        rows = []
        for line, tags, runs in self.town.rails:
            if not line.intersects(region):
                continue
            points = np.array(line.coords)
            for a, b in runs:
                part = geo.LineString(points[a:b + 1]).intersection(region) if b > a else None
                if part is not None and tags.get("bridge") in (None, "no"):
                    # A street on a bridge hides the track below it.
                    for j in self.bridges.query(part, predicate="intersects"):
                        part = part.difference(self.bridges.geometries[j])
                for piece in lines(part):
                    inside = piece.intersection(bed)
                    spans = []
                    for q in lines(inside):
                        ends = sorted(piece.project(geo.Point(c)) for c in (q.coords[0], q.coords[-1]))
                        spans += [round(ends[0] * 50), round(ends[1] * 50)]
                    q = np.round((np.array(piece.simplify(.02).coords) - at) / GRID).astype(int)
                    rows.append([spans, np.vstack((q[:1], np.diff(q, axis=0))).ravel().tolist()])
        return rows

    def clear(self, kind, x, z, angle, extra, busy):
        """Step away from the street where a round corner is in the way."""
        look = np.array([sin(angle), cos(angle)])
        side = np.array([look[1], -look[0]])
        ways = [-look] if kind in (LAMP, HYDRANT) else [side, -side] if kind == SIGNAL and not extra[0] else [side]
        for step in np.arange(0, 4.4, .6):
            for way in ways:
                p = np.array([x, z]) + way * step
                if not busy(geo.Point(p)) and not self.town.hand.at(p[0], p[1], 2, 1):
                    return p
        return None

    def build(self, key, bed, survey, houses, taken, paved):
        at = np.array([int(v) * 400 for v in key.split("_")], dtype=float)
        shut = houses.buffer(.9) if not houses.is_empty else houses
        geo.prepare(shut)
        geo.prepare(bed)
        geo.prepare(survey)
        trees = []
        rows = self.trees.get(key, ())
        if rows:
            spots = geo.points([[r[0], r[1]] for r in rows])
            ok = ~geo.intersects(shut, spots) & (geo.distance(bed, spots) > .5 if not bed.is_empty else True)
            if not survey.is_empty:
                ok &= geo.distance(survey, spots) > .4
            if not paved.is_empty:
                ok &= geo.distance(paved, spots) > .4
            for row, keep in zip(rows, ok):
                if keep:
                    trees += [round((row[0] - at[0]) * 10), round((row[1] - at[1]) * 10), round(row[2] * 100), row[3]]
        things = []
        for kind, x, z, angle, *extra in self.items.get(key, ()):
            spot = self.clear(kind, x, z, angle, extra, lambda p: shut.contains(p) or bed.contains(p))
            if spot is None:
                continue
            x, z = spot
            things.append([kind, round((x - at[0]) * 50), round((z - at[1]) * 50), round(angle * 100), *extra])
        return trees, things
