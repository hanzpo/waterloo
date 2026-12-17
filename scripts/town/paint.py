"""Road markings from the rules in Ontario Traffic Manual Book 11.

Yellow only ever divides opposing traffic or marks the left edge of a
divided highway. White divides traffic in one direction.
"""

from collections import defaultdict
from dataclasses import dataclass
from math import hypot

import numpy as np
import shapely as geo

from network import Network, middle, node
from place import key_of
from shapes import Path, lines

YELLOW, YELLOW_BROKEN, WHITE, WHITE_BROKEN, WHITE_WIDE, WHITE_DOTTED = range(6)
LEFT, THROUGH, RIGHT, LEFT_THROUGH, THROUGH_RIGHT, LEFT_RIGHT, RAIL_CROSS = range(7)
ARROWS = {
    "left": LEFT, "sharp_left": LEFT, "slight_left": LEFT, "through": THROUGH, "right": RIGHT, "slight_right": RIGHT,
    "sharp_right": RIGHT, "left;through": LEFT_THROUGH, "through;left": LEFT_THROUGH, "through;right": THROUGH_RIGHT,
    "right;through": THROUGH_RIGHT, "left;right": LEFT_RIGHT, "through;slight_right": THROUGH_RIGHT,
    "left;slight_left": LEFT, "left;through;right": THROUGH,
}


@dataclass
class Crosswalk:
    edge: object
    at: float
    along: np.ndarray
    style: str
    width: float


@dataclass
class Approach:
    """Where traffic waits: the street, the direction it drives and its lanes."""
    edge: object
    end: int
    at: float
    control: str
    junction: tuple


class Paint:
    def __init__(self, net: Network, rails, centred):
        self.net = net
        self.lines, self.combs, self.stamps, self.cycles = [], [], [], []
        self.gaps = defaultdict(list)
        self.solid = defaultdict(lambda: [0., 0.])
        self.waits = []
        self.centred = centred
        self.axes = [geo.LineString(e.path.points) for e in net.all]
        self.index = geo.STRtree(self.axes)
        self.crosswalks = []
        self.crossings()
        self.rail_crossings(rails)
        self.cuts()
        for edge in net.all:
            if edge.open:
                self.edge(edge)
        for walk in self.crosswalks:
            if walk.edge.open:
                self.crosswalk(walk)
        self.stop_rows = list(self.stop_lines())

    def index_tiles(self):
        """Sort the paint by tile after the last rule has run."""
        self.line_index = geo.STRtree([geo.LineString(p) for _, p in self.lines])
        self.combs_in, self.stamps_in, self.cycles_in = defaultdict(list), defaultdict(list), defaultdict(list)
        for row in self.combs:
            self.combs_in[key_of(*(row[1] + row[2] * (row[3] - 1) / 2 + row[4] / 2))].append(row)
        for row in self.stamps:
            self.stamps_in[key_of(*row[1])].append(row)
        for row in self.cycles:
            self.cycles_in[key_of(*row[0])].append(row)

    def crossings(self):
        near = defaultdict(list)
        for _, tags, points, _, _ in self.net.walks:
            if "crossing" not in (tags.get("footway"), tags.get("cycleway"), tags.get("path")) and "crossing" not in tags:
                continue
            style = tags.get("crossing:markings")
            line = geo.LineString(points)
            for i in self.index.query(line, predicate="intersects"):
                edge = self.net.all[i]
                if id(edge) in self.net.inner:
                    continue
                spot = geo.intersection(line, self.axes[i])
                if spot.geom_type != "Point":
                    continue
                spot = np.array(spot.coords[0])
                s, _ = edge.path.locate(spot)
                way = Path(points)
                t, _ = way.locate(spot)
                along = way.forward(t, 2.5)
                mark = style
                if mark in (None, "yes"):
                    on = self.net.crossings.get(node(spot), {})
                    mark = on.get("crossing:markings") or mark
                kind = tags.get("crossing")
                if mark in (None, "yes"):
                    mark = "lines" if kind in ("marked", "uncontrolled", "traffic_signals", "controlled") or mark else "no"
                forward = edge.path.forward(s)
                if abs(forward @ along) > .82 or any(abs(s - o.at) < 3 for o in near[i]):
                    continue
                walk = Crosswalk(edge, s, along, mark, 4 if tags["highway"] == "cycleway" else 3)
                near[i].append(walk)
                self.crosswalks.append(walk)
        # Some crossings are only a node on the street.
        for i, edge in enumerate(self.net.all):
            for key, s in edge.marks:
                tags = self.net.crossings.get(key)
                mark = (tags or {}).get("crossing:markings")
                if not tags or mark in (None, "no") or any(abs(s - o.at) < 4 for o in near[i]):
                    continue
                f = edge.path.forward(s)
                walk = Crosswalk(edge, s, np.array([-f[1], f[0]]), mark, 3)
                near[i].append(walk)
                self.crosswalks.append(walk)
        self.walks_on = {id(self.net.all[i]): rows for i, rows in near.items()}
        for walk in self.crosswalks:
            if walk.style != "no":
                slack = walk.width / 2 + .35 + abs(walk.edge.path.forward(walk.at) @ walk.along) * 3
                self.gaps[id(walk.edge)].append((walk.at - slack, walk.at + slack))

    def rail_crossings(self, rails):
        self.over_rail = []
        for line, light in rails:
            for i in self.index.query(line, predicate="intersects"):
                edge = self.net.all[i]
                if edge.bridge:
                    continue
                for p in geo.get_parts(geo.intersection(line, self.axes[i])):
                    if p.geom_type != "Point":
                        continue
                    s, _ = edge.path.locate(np.array(p.coords[0]))
                    t = line.project(p)
                    a, b = line.interpolate(max(0, t - 2)), line.interpolate(min(line.length, t + 2))
                    along = np.array([b.x - a.x, b.y - a.y]) / max(a.distance(b), 1e-6)
                    if abs(edge.path.forward(s)[0] * along[1] - edge.path.forward(s)[1] * along[0]) < .25:
                        continue
                    self.over_rail.append((edge, s, along, light))
                    sin = max(.35, abs(edge.path.forward(s)[0] * along[1] - edge.path.forward(s)[1] * along[0]))
                    self.gaps[id(edge)].append((s - 2 / sin, s + 2 / sin))

    def cuts(self):
        """Stop the lines of each street before its junctions."""
        net = self.net
        for key in net.junctions:
            arms = net.arms[key]
            for edge, end in arms:
                if id(edge) in net.inner:
                    edge.cut = [edge.path.length, edge.path.length]
                    continue
                if len({id(e) for e, _ in arms}) < 2:
                    continue
                here = edge.away(end)
                base = 0
                straight = net.onward(edge, end)
                for other, k in arms:
                    if other is edge or (straight and other is straight[0]):
                        continue
                    there = other.away(k)
                    sin = abs(here[0] * there[1] - here[1] * there[0])
                    merge = float(here @ there) > .8
                    half = (other.profile.left + other.profile.right) / 2
                    base = max(base, 14 if merge else half / max(sin, .5))
                control = edge.control[end]
                marked = None
                reach = 34 if control == "signal" else 24
                for rows, s0, e, k in self.walk(edge, end, reach):
                    for walk in rows:
                        d = s0 + (walk.at if k == 0 else e.path.length - walk.at)
                        if base - 3 < d < reach and walk.style != "no" and (marked is None or d < marked[0]):
                            marked = d, walk
                stop = base + 1.6
                if marked:
                    stop = marked[0] + marked[1].width / 2 + 1.3
                elif edge.stop[end] and base < edge.stop[end] < base + 12:
                    stop = edge.stop[end]
                gap = stop if control in ("signal", "stop", "yield") or marked else base + 2.6
                for _, s0, e, k in self.walk(edge, end, gap + 34):
                    e.cut[k] = max(e.cut[k], min(e.path.length, gap - s0))
                    if control in ("signal", "stop"):
                        self.solid[id(e)][k] = max(self.solid[id(e)][k], gap + (28 if control == "signal" else 14) - s0)
                if control:
                    self.waits.append(Approach(edge, end, stop, control, key))

    def walk(self, edge, end, reach):
        s = 0
        seen = set()
        while s < reach and id(edge) not in seen:
            seen.add(id(edge))
            yield self.walks_on.get(id(edge), []), s, edge, end
            s += edge.path.length
            key = edge.ends[1 - end]
            if self.net.degree(key) != 2:
                return
            edge, end = next((e, k) for e, k in self.net.arms[key] if not (e is edge and k == 1 - end))

    def runs(self, edge, a=None, b=None):
        a = edge.cut[0] if a is None else a
        b = edge.path.length - edge.cut[1] if b is None else b
        spans = [(a, b)]
        for lo, hi in self.gaps.get(id(edge), ()):
            spans = [q for u, v in spans for q in ((u, min(v, lo)), (max(u, hi), v)) if q[1] - q[0] > .4]
        return [s for s in spans if s[1] - s[0] > .4]

    def place(self, edge, stations, x):
        """Follow the edges where the street gets wider."""
        p = edge.profile
        left, right = edge.extents(stations)
        c = middle(p)
        offset = np.full(len(stations), float(x))
        for end, join in enumerate(edge.join):
            if not isinstance(join, tuple) or len(join) < 3:
                continue
            run = min(24, edge.path.length * .7)
            near = stations if end == 0 else edge.path.length - stations
            f = np.clip(1 - near / run, 0, 1)
            offset = offset + (join[2] - c) * f * f * (3 - 2 * f) * (1 if abs(x - c) < .4 else .5)
        low, high = -left + .25, right - .25
        return np.clip(offset, low, high)

    def line(self, edge, x, style, a=None, b=None):
        for u, v in self.runs(edge, a, b):
            stations = edge.path.stations(u, v)
            points = edge.path.shifted(stations, self.place(edge, stations, x))
            self.lines.append((style, points))

    def edge(self, edge):
        p = edge.profile
        if id(edge) in self.net.inner or edge.path.length < 1:
            return
        length = edge.path.length
        half = p.lanes * p.lane / 2
        c = middle(p)
        if p.round:
            for k in range(1, p.ahead):
                self.line(edge, -half + k * p.lane, WHITE_BROKEN)
            return
        stub = p.kind == 4 and not p.oneway and not self.centred(edge)
        if not p.marked:
            stub = False
        elif stub:
            # A side street has paint only beside its stop line.
            for end in (0, 1):
                if edge.control[end] in ("signal", "stop") and any(
                        e.profile.kind <= 3 for e, _ in self.net.arms[edge.ends[end]]):
                    far = edge.cut[end] + 15
                    if far > length - edge.cut[1 - end]:
                        continue
                    if end == 0:
                        self.line(edge, 0, YELLOW, None, far)
                    else:
                        self.line(edge, 0, YELLOW, length - far, None)
        elif not p.oneway and p.lanes >= 2 and self.centred(edge):
            if p.both:
                for side, x in ((1, c), (-1, c + p.both * p.lane)):
                    self.line(edge, x, YELLOW)
                    self.line(edge, x + side * .24, YELLOW_BROKEN)
            elif p.lanes >= 4 or p.back != p.ahead:
                for side in (-1, 1):
                    self.line(edge, c + side * .12, YELLOW)
            elif p.speed >= 70:
                self.line(edge, c, YELLOW_BROKEN)
            else:
                self.line(edge, c, YELLOW)
        if p.marked and not stub:
            self.lanes(edge, p, half, c)
        if edge.divided and p.marked and not (p.speed >= 70 or p.kind == 0):
            self.line(edge, -max(half + .05, p.left - .3), YELLOW, edge.cut[0], length - edge.cut[1])
        fast = p.speed >= 70 and p.kind <= 3 and p.marked
        if fast or p.kind == 0:
            first = len(self.lines)
            self.line(edge, half + .05, WHITE, edge.cut[0] * .5, length - edge.cut[1] * .5)
            self.line(edge, -half - .05, YELLOW if p.oneway else WHITE, edge.cut[0] * .5, length - edge.cut[1] * .5)
            self.lines[first:] = self.outside(edge, self.lines[first:])
        for side, wide, park in ((-1, p.cycle_left, p.park_left), (1, p.cycle_right, p.park_right)):
            if wide and p.marked:
                self.line(edge, side * half, WHITE)
                if p.buffered:
                    self.line(edge, side * (half + .5), WHITE)
                self.cycle_lane(edge, side, half + wide / 2 + (.25 if p.buffered else 0))

    def outside(self, edge, rows):
        """Stop the edge line of a ramp where it meets the lanes of another road."""
        axis = geo.LineString(edge.path.points)
        beds = []
        for i in self.index.query(axis, predicate="dwithin", distance=16):
            other = self.net.all[i]
            if other is not edge and not other.bridge and not edge.bridge:
                beds.append(self.axes[i].buffer(other.profile.lanes * other.profile.lane / 2 - .1, cap_style="flat"))
        if not beds:
            return rows
        beds = geo.union_all(beds)
        kept = []
        for style, points in rows:
            for part in lines(geo.LineString(points).difference(beds)):
                if part.length > 3:
                    kept.append((style, np.array(part.coords)))
        return kept

    def lanes(self, edge, p, half, c):
        length = edge.path.length
        first = [(k, c + (p.both + k) * p.lane, 1) for k in range(1, p.ahead)]
        first += [(k, c - k * p.lane, 0) for k in range(1, p.back)]
        solid = self.solid.get(id(edge), (0., 0.))
        for k, x, end in first:
            turns = p.turns if end else p.turns_back
            held = min(length, solid[end])
            turning = bool(turns) and (("left" in turns[k - 1] and k == 1 and "through" not in turns[k - 1]) or
                                       (k == len(turns) - 1 and turns[k].endswith("right") and "through" not in turns[k]))
            if turning:
                self.line(edge, x, WHITE)
            elif held > edge.cut[end] + 4 and edge.control[end] == "signal" or held > 4 and held > edge.cut[end] + 4:
                if end:
                    self.line(edge, x, WHITE, length - held, None)
                    self.line(edge, x, WHITE_BROKEN, None, length - held)
                else:
                    self.line(edge, x, WHITE, None, held)
                    self.line(edge, x, WHITE_BROKEN, held, None)
            else:
                self.line(edge, x, WHITE_BROKEN)
        for end, turns, count in ((1, p.turns, p.ahead), (0, p.turns_back, p.back)):
            marked = [ARROWS.get(t) for t in turns]
            if not any(m not in (None, THROUGH) for m in marked):
                continue
            near = edge.cut[end] + 7
            spots = [near, near + 26] if edge.cut[end] > 0 else [length * .5]
            for d in spots:
                if d + 4 > length - edge.cut[1 - end]:
                    continue
                s = length - d if end else d
                if any(lo - 4 < s < hi + 4 for lo, hi in self.gaps.get(id(edge), ())):
                    continue
                f = edge.path.forward(s) * (1 if end else -1)
                for k, arrow in enumerate(marked):
                    if arrow is None:
                        continue
                    x = c + (p.both + k + .5) * p.lane if end else c - (k + .5) * p.lane
                    at = edge.path.shifted(np.array([s]), x)[0]
                    self.stamps.append((arrow, at, f))

    def cycle_lane(self, edge, side, x):
        for u, v in self.runs(edge):
            if v - u < 14:
                continue
            for s in np.linspace(u, v, max(1, round((v - u) / 75)) + 1)[:-1] + min(8, (v - u) / 2):
                at = edge.path.shifted(np.array([s]), side * x)[0]
                f = edge.path.forward(s) * (1 if edge.profile.oneway else side)
                self.cycles.append((at, f))

    def comb(self, colour, start, step, count, stroke, width):
        self.combs.append((colour, np.asarray(start), np.asarray(step), count, np.asarray(stroke), width))

    def crosswalk(self, walk):
        if walk.style == "no":
            return
        edge, p = walk.edge, walk.edge.profile
        f = edge.path.forward(walk.at)
        side = np.array([-f[1], f[0]])
        along = walk.along if walk.along @ side > 0 else -walk.along
        cos = max(.45, along @ side)
        left, right = edge.extents(np.array([walk.at]))
        a, b = -left[0] / cos + .3, right[0] / cos - .3
        at = edge.path.point(walk.at)
        depth = walk.width / 2
        # The outer lines stay parallel to the walk, and the rungs to traffic.
        reach = f / max(.45, abs(f[0] * along[1] - f[1] * along[0]))
        start = at + along * a
        if walk.style in ("dots", "dashes", "dots;ladder", "dashes;ladder") or "dots" in walk.style:
            for t in (-depth, depth):
                n = max(1, int((b - a) / .9))
                self.comb(0, start + reach * t + along * .2, along * .9, n, along * .4, .4)
        elif walk.style != "zebra":
            for t in (-depth, depth):
                self.comb(0, start + reach * t, along, 1, along * (b - a), .18)
        if "ladder" in walk.style or "zebra" in walk.style:
            n = max(2, round((b - a) / 1.2))
            step = (b - a) / n
            self.comb(0, start + along * step / 2 - reach * (depth - .1), along * step, n, reach * (2 * depth - .2), .5)

    def stop_lines(self):
        """The bar, or the row of teeth, in front of each waiting lane."""
        for wait in self.waits:
            s, edge, end = wait.at, wait.edge, wait.end
            while s > edge.path.length:
                key = edge.ends[1 - end]
                if self.net.degree(key) != 2:
                    break
                s -= edge.path.length
                edge, end = next((e, k) for e, k in self.net.arms[key] if not (e is edge and k == 1 - end))
            if not edge.alive or s > edge.path.length or edge.profile.oneway and end == 0:
                continue
            p = edge.profile
            if not p.marked and wait.control != "signal":
                continue
            at = s if end == 0 else edge.path.length - s
            f = edge.path.forward(at) * (1 if end else -1)
            left, right = (v[0] for v in edge.extents(np.array([at])))
            c = middle(p)
            lo, hi = (c + p.both * p.lane, right) if end else (c, -left)
            if p.oneway:
                lo = -left
            lo, hi = lo + np.sign(hi - lo) * .2, hi - np.sign(hi - lo) * .3
            a, b = (edge.path.shifted(np.array([at]), x)[0] for x in (lo, hi))
            wide = hypot(*(b - a))
            if wide < 1.5:
                continue
            across = (b - a) / wide
            if not edge.open:
                pass
            elif wait.control == "yield":
                n = max(2, int(wide / .9))
                self.comb(0, a + across * .25, across * wide / n, n, across * .5, .6)
            else:
                self.comb(0, a, across, 1, across * wide, .45)
            yield wait, edge, end, at, f, a, b

