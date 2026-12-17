"""Give each house a driveway and a front walk."""

from math import hypot

import numpy as np
import shapely as geo

from network import number
from pave import DRIVE, PAVERS, SLAB

HOUSES = {"house", "detached", "semidetached_house", "residential", "terrace", "bungalow", "yes", "farm"}
OUTBUILDINGS = {"garage", "garages", "shed", "carport", "hut", "greenhouse"}


def is_house(tags, area):
    if tags.get("building") not in HOUSES or not 44 < area < 420:
        return False
    if any(k in tags for k in ("shop", "amenity", "office", "industrial", "craft", "tourism")):
        return False
    return not number(tags.get("building:levels"), 0) > 3


def mixed(n):
    n = (n ^ (n >> 16)) * 0x45D9F3B & 0xFFFFFFFF
    n = (n ^ (n >> 16)) * 0x45D9F3B & 0xFFFFFFFF
    return n ^ (n >> 16)


class Homes:
    def __init__(self, town):
        self.town = town
        self.drives, self.kinds, self.fronts, self.yards = [], [], [], []
        shapes, tags = town.buildings, town.building_tags
        areas = geo.area(shapes)
        index = town.building_index
        edges = [e for e in town.net.all if e.profile.kind in (2, 3, 4) and not e.profile.link
                 and e.path.length > 3 and not e.profile.round]
        axes = geo.STRtree([geo.LineString(e.path.points) for e in edges])
        lanes = town.service_lines
        lane_index = geo.STRtree(lanes)
        lots = geo.STRtree(town.lots)
        small = {i for i in range(len(shapes)) if tags[i].get("building") in OUTBUILDINGS or 12 < areas[i] < 44}
        self.house = np.zeros(len(shapes), bool)
        counts = dict(garage=0, front=0, skipped=0)
        for i, shape in enumerate(shapes):
            if i in small or not town.building_alive[i] or not is_house(tags[i], areas[i]):
                continue
            c = geo.centroid(shape)
            near = axes.query(c, predicate="dwithin", distance=52)
            if not len(near):
                continue
            self.house[i] = True
            if len(lane_index.query(shape, predicate="dwithin", distance=3.2)) or \
                    len(lots.query(shape, predicate="dwithin", distance=1.5)) or town.hand.at(c.x, c.y, 8):
                counts["skipped"] += 1
                continue
            found = self.plan(i, shape, np.array([c.x, c.y]), [edges[j] for j in near], shapes, small, index, areas)
            if not found:
                counts["skipped"] += 1
                continue
            kind, strip, spot = found
            counts[kind] += 1
            self.yards.append((i, spot))
            self.drives.append(strip)
            pick = mixed(i * 7 + int(abs(c.x) * 10)) % 100
            self.kinds.append(DRIVE if pick < 66 else SLAB if pick < 84 else PAVERS)
            self.fronts.append(i)
        self.index = geo.STRtree(self.drives)
        print("driveways", counts)

    def plan(self, i, shape, centre, edges, shapes, small, index, areas):
        options = []
        for edge in edges:
            s, off = edge.path.locate(centre)
            if not .5 < s < edge.path.length - .5:
                continue
            left, right = (float(v[0]) for v in edge.extents(np.array([s])))
            options.append((abs(off) - (right if off > 0 else left) + (6 if edge.profile.kind < 4 else 0), s, off, edge))
        options.sort(key=lambda o: o[0])
        corners = np.array(shape.exterior.coords)[:-1]
        for _, s, off, edge in options[:2]:
            sign = 1 if off > 0 else -1
            q = edge.path.point(s)
            f = edge.path.forward(s, 4)
            v = np.array([-f[1], f[0]]) * sign
            half = float(edge.extents(np.array([s]))[0 if sign < 0 else 1][0])
            local = corners - q
            u, w = local @ f, local @ v
            sight = geo.LineString([q + v * half, centre])
            if any(j != i and j not in small for j in index.query(sight, predicate="intersects")):
                continue
            lo, hi, front = u.min(), u.max(), w.min()
            if front - half < 2.5 or front - half > 46:
                continue

            slip = mixed(i * 31 + 7)
            yard = q + f * (lo + (hi - lo) * (slip % 100) / 100) + v * (w.max() + 3.5 + slip // 100 % 60 / 10)

            def clear(a, b, depth, own=False):
                strip = geo.Polygon([q + f * a + v * (half - .4), q + f * b + v * (half - .4),
                                     q + f * b + v * depth, q + f * a + v * depth])
                for j in index.query(strip.buffer(.15), predicate="intersects"):
                    if j == i and own:
                        continue
                    if j == i or j not in small:
                        return None
                return strip

            # A garage behind the house needs a lane beside the house.
            around = index.query(geo.Point(q + v * (front + 14) + f * (lo + hi) / 2), predicate="dwithin", distance=24)
            for j in around:
                if j not in small or areas[j] < 14:
                    continue
                g = np.array(shapes[j].exterior.coords)[:-1] - q
                gu, gw = g @ f, g @ v
                if gw.min() < front + 3 or gu.max() < lo - 7 or gu.min() > hi + 7:
                    continue
                side = 1 if gu.mean() > (lo + hi) / 2 else -1
                inner = hi if side > 0 else lo
                a, b = sorted((inner + side * .35, inner + side * 3.1))
                if not (gu.min() < b and gu.max() > a):
                    continue
                strip = clear(a, b, gw.min() + .1)
                if strip is not None and gw.min() - half < 48:
                    return "garage", strip, yard
            width = hi - lo
            wide = 5.4 if width > 10.5 else 3.3 if width > 6.2 else 2.8
            wide = min(wide, width - 1.2)
            ends = []
            for a, b in ((lo + .25, lo + .25 + wide), (hi - .25 - wide, hi - .25)):
                # The garage is the part that stands closest to the street.
                slab = geo.Polygon([q + f * (a + .3), q + f * (b - .3), q + f * (b - .3) + v * 80, q + f * (a + .3) + v * 80])
                part = geo.intersection(shape, slab)
                if part.is_empty:
                    continue
                depth = min(float((np.array(p) - q) @ v) for g in geo.get_parts(part) if g.geom_type == "Polygon"
                            for p in g.exterior.coords) if part.geom_type in ("Polygon", "MultiPolygon") else front
                ends.append((depth, a, b))
            if not ends:
                continue
            if len(ends) == 2 and abs(ends[0][0] - ends[1][0]) < .5:
                ends.sort(key=lambda e: e[1] * (1 if mixed(edge.way) % 2 else -1))
            else:
                ends.sort()
            for depth, a, b in ends:
                strip = clear(a, b, depth + .05, own=True)
                if strip is not None:
                    return "front", strip, yard
        return None
