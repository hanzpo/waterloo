"""Read the streets of OpenStreetMap as lanes, junctions and traffic control."""

from collections import defaultdict
from dataclasses import dataclass, field, replace
import json
from math import hypot
from pathlib import Path as File
import re

import numpy as np
import shapely as geo

import opendata
from shapes import Path, curved

SOURCE = File(".refs/town")
CITY = File("public/city")
CLASS = dict(motorway=0, trunk=0, motorway_link=1, trunk_link=1, primary=1, primary_link=2, secondary=2,
             secondary_link=3, tertiary=3, tertiary_link=3, unclassified=3, residential=4, living_street=4, road=4)
# Bridges and market lanes with their own height and paving.
SKIP = {"3_-6", "4_-7", "2_-11"}
MILES = 1.609


def number(text, fallback=None):
    found = re.match(r"\s*([\d.]+)", text or "")
    return float(found[1]) if found else fallback


def node(p):
    return round(p[0] * 100), round(p[1] * 100)


@dataclass
class Profile:
    """The parts of a street from its left to its right, looking along the way."""
    kind: int
    link: bool
    oneway: bool
    back: int
    both: int
    ahead: int
    lane: float
    left: float
    right: float
    cycle_left: float
    cycle_right: float
    park_left: float
    park_right: float
    speed: float
    kerb: bool
    marked: bool
    turns: list = field(default_factory=list)
    turns_back: list = field(default_factory=list)
    buffered: bool = False
    round: bool = False

    @property
    def lanes(self):
        return self.back + self.both + self.ahead

    @property
    def edge_back(self):
        """The left edge of the lanes, from the axis."""
        return -self.left + self.cycle_left + self.park_left

    @property
    def edge_ahead(self):
        return self.right - self.cycle_right - self.park_right

    def flipped(self):
        return Profile(self.kind, self.link, self.oneway, self.ahead, self.both, self.back, self.lane, self.right,
                       self.left, self.cycle_right, self.cycle_left, self.park_right, self.park_left, self.speed,
                       self.kerb, self.marked, self.turns_back, self.turns, self.buffered, self.round)


def middle(p):
    """The offset of the line between the two directions."""
    half = p.lanes * p.lane / 2
    return -half if p.oneway else -half + p.back * p.lane


def sided(tags, name, side):
    return tags.get(f"{name}:{side}") or tags.get(name + ":both") or tags.get(name) or ""


def profile(tags, urban):
    highway = tags["highway"]
    kind = CLASS[highway]
    link = highway.endswith("_link")
    speed = number(tags.get("maxspeed"), {0: 90, 1: 80, 2: 60, 3: 50, 4: 40}[kind])
    if "mph" in (tags.get("maxspeed") or ""):
        speed *= MILES
    circle = tags.get("junction") in ("roundabout", "circular")
    oneway = tags.get("oneway") in ("yes", "-1", "1", "true") or circle or highway == "motorway"
    count = int(number(tags.get("lanes"), 1 if oneway and kind > 0 else 2))
    both = int(number(tags.get("lanes:both_ways"), 0))
    if oneway:
        back, both, ahead = 0, 0, max(1, count)
    else:
        ahead = number(tags.get("lanes:forward"))
        back = number(tags.get("lanes:backward"))
        if ahead is None and back is None:
            if count % 2 and count > 1:
                both = 1
            ahead = back = max(1, (count - both) // 2) if count > 1 else 1
        elif ahead is None:
            ahead = max(1, count - both - back)
        elif back is None:
            back = max(1, count - both - ahead)
        ahead, back = int(ahead), int(back)
    turns = [t for t in (tags.get("turn:lanes:forward") or (tags.get("turn:lanes") if oneway else "") or "").split("|")]
    turns_back = [t for t in (tags.get("turn:lanes:backward") or "").split("|")]
    turns = turns if len(turns) == ahead else []
    turns_back = turns_back if len(turns_back) == back else []

    motorway = kind == 0 or (link and kind == 1)
    lane = 3.7 if motorway else 3.5 if speed >= 70 else 3.3 if kind <= 2 else 3.4
    total = back + both + ahead
    if kind <= 3 and total >= 4:
        lane = min(lane, 3.3 if speed < 70 else 3.5)
    cycle, parking = [], []
    buffered = False
    for side in ("left", "right"):
        value = sided(tags, "cycleway", side)
        wide = 0
        if value in ("lane", "shoulder"):
            wide = 1.6
            gap = sided(tags, "cycleway", side + ":separation") or tags.get("cycleway:separation") or \
                tags.get("cycleway:both:separation") or ""
            if "post" in gap or "kerb" in gap or "barred" in gap:
                wide += .6
                buffered = True
        if oneway and side == "left" and not tags.get("cycleway:left"):
            wide = 0
        cycle.append(wide)
        parking.append(2.3 if sided(tags, "parking", side) in ("lane", "street_side") and
                       sided(tags, "parking", side) == "lane" else 0)
    roadway = total * lane
    if not oneway and total == 2:
        # Two lanes without paint leave room for cars at the kerb.
        roadway = {1: 7.4, 2: 7.4, 3: 8.4 if highway == "unclassified" else 7.6, 4: 7.8}.get(kind, 7.4)
        if kind == 4 and highway == "living_street":
            roadway = 6
    elif not oneway and total == 1:
        roadway = 5
    elif oneway and total == 1:
        roadway = 5 if kind == 4 else 4.8 if link else 4.6
    if circle:
        roadway = 6.2 if total == 1 else 4.6 * total
    wide = number(tags.get("width"))
    if wide and 3 < wide < 30 and "'" not in tags["width"]:
        roadway = max(3, wide - sum(cycle) - sum(parking))
        lane = min(lane, roadway / total)
    elif total > 2 or oneway:
        lane = roadway / total
    else:
        lane = roadway / 2 if total == 2 else roadway
    margin = .3 if kind <= 3 else .05
    left = roadway / 2 + cycle[0] + parking[0] + margin
    right = roadway / 2 + cycle[1] + parking[1] + margin
    kerb = urban and speed <= 70 and not motorway and tags.get("surface") not in (
        "gravel", "unpaved", "dirt", "compacted", "fine_gravel", "ground", "grass")
    if motorway:
        left += 1.2
        right += 2.6
    elif not kerb:
        left += .5 if kind < 4 and not oneway else 0
        right += .5 if kind < 4 else 0
    # With cycle lanes on one side only, keep the lanes on the axis.
    marked = tags.get("lane_markings") != "no" and tags.get("surface") not in (
        "gravel", "unpaved", "dirt", "compacted", "fine_gravel", "ground", "grass")
    return Profile(kind, link, oneway, back, both, ahead, lane, left, right, *cycle, *parking, speed, kerb, marked,
                   turns, turns_back, buffered, circle)


@dataclass(eq=False)
class Edge:
    """The street between two junctions or two changes of its lanes."""
    way: int
    name: str
    path: Path
    ends: tuple
    tags: dict
    profile: Profile
    open: bool
    alive: bool
    bridge: bool
    # Where a neighbour is wider, the extents at each end and the taper.
    marks: list = field(default_factory=list)
    join: list = field(default_factory=lambda: [None, None])
    control: list = field(default_factory=lambda: ["", ""])
    cut: list = field(default_factory=lambda: [0., 0.])
    stop: list = field(default_factory=lambda: [None, None])
    divided: bool = False

    def extents(self, stations):
        p = self.profile
        left, right = np.full(len(stations), p.left), np.full(len(stations), p.right)
        for end, join in enumerate(self.join):
            if not join:
                continue
            run = min(24 if max(abs(join[0] - p.left), abs(join[1] - p.right)) > 1.2 else 12, self.path.length * .7)
            near = stations if end == 0 else self.path.length - stations
            f = np.clip(1 - near / run, 0, 1)
            f = f * f * (3 - 2 * f)
            left = left + (join[0] - p.left) * f
            right = right + (join[1] - p.right) * f
        return left, right

    def away(self, end, reach=6):
        """The direction of the street as it leaves one of its ends."""
        s = min(reach, self.path.length / 2)
        a = self.path.point(0 if end == 0 else self.path.length)
        b = self.path.point(s if end == 0 else self.path.length - s)
        return (b - a) / max(hypot(*(b - a)), 1e-9)

    def seen(self, end):
        """The profile of someone who leaves this end."""
        return self.profile if end == 0 else self.profile.flipped()


class Network:
    def __init__(self, tiles, claims, urban):
        ways = json.loads((SOURCE / "ways.json").read_text())
        self.alive = {key: {row[0] for row in tile["r"]} for key, tile in tiles.items()}
        self.claims = claims
        self.streets, self.service, self.walks, self.steps = [], [], [], []
        for i, way in enumerate(ways):
            tags, points = way["t"], np.array(way["p"])
            pieces = [(key, row, a, b) for key, row, a, b in way["ids"]]
            open_runs = [(a, b) for key, row, a, b in pieces
                         if key not in SKIP and row in self.alive[key] and row not in claims.get(key, ())]
            item = (i, tags, points, pieces, open_runs)
            highway = tags["highway"]
            if highway in CLASS:
                self.streets.append(item)
            elif highway in ("service", "busway", "track"):
                self.service.append(item)
            elif highway == "steps":
                self.steps.append(item)
            elif highway in ("pedestrian", "footway", "path", "cycleway", "bridleway"):
                self.walks.append(item)
        self.edges(urban)
        self.halves(urban)
        self.controls()
        self.joins()
        self.approaches()

    def edges(self, urban):
        uses = defaultdict(int)
        for _, _, points, _, _ in self.streets:
            for p in points:
                uses[node(p)] += 1
            uses[node(points[0])] += 1
            uses[node(points[-1])] += 1
        self.all = []
        self.arms = defaultdict(list)
        for way, tags, points, pieces, runs in self.streets:
            shape = profile(tags, urban(points))
            if tags.get("oneway") == "-1":
                points, runs = points[::-1], [(len(points) - 1 - b, len(points) - 1 - a) for a, b in runs]
            standing = [(u, v) for key, row, u, v in pieces if row in self.alive[key]]
            if tags.get("oneway") == "-1":
                standing = [(len(points) - 1 - v, len(points) - 1 - u) for u, v in standing]
            cuts = [0] + [k for k in range(1, len(points) - 1) if uses[node(points[k])] > 1]
            cuts += [c for run in runs for c in run]
            cuts = sorted(set(cuts) | {len(points) - 1})
            for a, b in zip(cuts, cuts[1:]):
                path = Path(curved(points[a:b + 1]))
                if path.length < .05:
                    continue
                free = any(u <= a and b <= v for u, v in runs)
                living = any(u <= a and b <= v for u, v in standing)
                edge = Edge(way, tags.get("name", ""), path, (node(points[a]), node(points[b])), tags, shape, free, living,
                            tags.get("bridge") not in (None, "no"))
                edge.marks = [(node(p), path.locate(p)[0]) for p in points[a:b + 1]]
                self.all.append(edge)
                for end in (0, 1):
                    self.arms[edge.ends[end]].append((edge, end))
        print(len(self.all), "street edges,", sum(e.open for e in self.all), "open,",
              round(sum(e.path.length for e in self.all if e.open) / 1000), "km")

    def halves(self, urban):
        """The two halves of a divided road meet at a narrow median, unless the map leaves a wide one."""
        found = [e for e in self.all if e.profile.oneway and not e.profile.round and not e.profile.link
                 and e.profile.kind <= 4 and e.path.length > 8]
        axes = geo.STRtree([geo.LineString(e.path.points) for e in found])
        rails = geo.STRtree([geo.LineString(i["p"]) for i in json.loads((SOURCE / "rails.json").read_text())])
        widened = 0
        self.widened = []
        measured = []
        for edge in found:
            gaps = []
            for s in np.linspace(.2, .8, 4) * edge.path.length:
                spot, f = edge.path.point(s), edge.path.forward(s)
                for j in axes.query(geo.Point(spot), predicate="dwithin", distance=40):
                    other = found[j]
                    if other is edge or edge.name and other.name and other.name != edge.name:
                        continue
                    t, off = other.path.locate(spot)
                    if .5 < t < other.path.length - .5 and f @ other.path.forward(t) < -.9 and off < 0:
                        gaps.append(-off)
                        break
            if len(gaps) < 3:
                continue
            measured.append((edge, float(np.median(gaps))))
        # Some maps give each half of a divided road the lanes of the whole road.
        whole = {edge.way for edge, gap in measured
                 if edge.profile.lanes >= 2 and gap < edge.profile.lanes * edge.profile.lane * .8}
        for edge in self.all:
            if edge.way in whole and edge.profile.oneway:
                tags = dict(edge.tags, lanes=str(max(1, edge.profile.lanes // 2)))
                tags.pop("turn:lanes", None)
                edge.profile = profile(tags, urban(edge.path.points))
        print(len(whole), "divided roads count lanes for both halves")
        for edge, gap in measured:
            edge.divided = True
            p = edge.profile
            target = gap / 2 - 1.2
            # A gap far wider than the road is a planted median.
            between = geo.LineString(edge.path.shifted(edge.path.stations(step=12), -gap / 2))
            if len(rails.query(between, predicate="dwithin", distance=gap / 2 - 1)):
                continue
            if p.left < target < p.left + 7:
                self.widened.append((edge.name, round(gap, 1), [round(v) for v in edge.path.point(edge.path.length / 2)]))
                edge.profile = replace(p, left=target)
                widened += 1
        print(widened, "halves of divided roads meet their median")

    def onward(self, edge, end):
        """The street that carries on past this end, if one does."""
        others = [(e, k) for e, k in self.arms[edge.ends[end]] if not (e is edge and k == end)]
        best, score = None, -.82
        here = edge.away(end)
        for e, k in others:
            dot = float(here @ e.away(k))
            same = (e.name == edge.name and edge.name != "") or len(others) == 1
            if dot < score and (same or len(others) == 1):
                best, score = (e, k), dot
        return best

    def joins(self):
        """Widen the narrower street before it meets the wider one."""
        for edge in self.all:
            for end in (0, 1):
                found = self.onward(edge, end)
                if not found:
                    continue
                other, k = found
                mine, theirs = edge.seen(end), other.seen(k).flipped()
                if mine.round or theirs.round or mine.oneway != theirs.oneway:
                    continue
                if not edge.open:
                    continue
                left, right = mine.left, mine.right
                if not other.open:
                    edge.join[end] = "survey"
                    continue
                wide = max(left + right, theirs.left + theirs.right)
                if wide > left + right + .05 and len(self.arms[edge.ends[end]]) < 4:
                    centre = middle(theirs) if not theirs.oneway else 0
                    ends = (theirs.left, theirs.right, centre)
                    edge.join[end] = ends if end == 0 else (theirs.right, theirs.left, -centre - theirs.both * theirs.lane)

    def controls(self):
        """Signals, stop signs and yields at each end of each street."""
        self.signals, self.stops, self.yields = {}, {}, {}
        self.rails, self.circles, self.crossings, self.lamps = {}, {}, {}, []
        for item in json.loads((SOURCE / "points.json").read_text()):
            tags, p = item["t"], item["p"][0]
            key, highway = node(p), tags.get("highway")
            if highway == "traffic_signals" or tags.get("crossing") == "traffic_signals":
                self.signals[key] = tags
            if highway == "stop":
                self.stops[key] = tags
            elif highway == "give_way":
                self.yields[key] = tags
            elif highway in ("turning_circle", "turning_loop", "mini_roundabout"):
                self.circles[key] = highway
            if highway == "crossing":
                self.crossings[key] = tags
            if "level_crossing" in tags.get("railway", ""):
                self.rails[key] = tags
            if highway == "street_lamp":
                self.lamps.append(p)

    def degree(self, key):
        return len(self.arms[key])

    def approach(self, edge, end, reach=45):
        """Walk away from a junction: each vertex with its distance and its direction."""
        total = 0
        seen = set()
        while edge is not None and id(edge) not in seen:
            seen.add(id(edge))
            for key, at in edge.marks if end == 0 else edge.marks[::-1]:
                s = total + (at if end == 0 else edge.path.length - at)
                if s > reach:
                    return
                yield key, s, edge, end
            total += edge.path.length
            last = 1 - end
            key = edge.ends[last]
            if self.degree(key) != 2:
                return
            edge, end = next((e, k) for e, k in self.arms[key] if not (e is edge and k == last))

    def junction(self, key):
        arms = self.arms[key]
        return len(arms) >= 3

    def approaches(self):
        self.junctions = [key for key in self.arms if self.junction(key)]
        # Both halves of a divided road meet a cross street at nearby nodes.
        group = {key: key for key in self.junctions}

        def find(k):
            while group[k] != k:
                group[k] = group[group[k]]
                k = group[k]
            return k

        self.inner = set()
        for edge in self.all:
            a, b = edge.ends
            if a in group and b in group and edge.path.length < 34 and a != b and not edge.profile.round:
                near = 22 if edge.profile.oneway else 34
                one = [any(e.profile.oneway and e is not edge for e, _ in self.arms[k]) for k in (a, b)]
                if all(one) and edge.path.length < near or edge.path.length < 13:
                    group[find(a)] = find(b)
                    self.inner.add(id(edge))
        self.cluster = {k: find(k) for k in self.junctions}
        clusters = defaultdict(list)
        for k in self.junctions:
            clusters[self.cluster[k]].append(k)
        self.cluster_nodes = clusters
        for nodes in clusters.values():
            self.control(nodes)

    def control(self, nodes):
        arms = [(e, k) for n in nodes for e, k in self.arms[n] if id(e) not in self.inner]
        if any(e.profile.round for e, _ in arms):
            for e, k in arms:
                if not e.profile.round and not (e.profile.oneway and k == 0):
                    e.control[k] = "yield"
            return
        found = {}
        signal = any(n in self.signals for n in nodes)
        for i, (e, k) in enumerate(arms):
            for key, s, edge, end in self.approach(e, k):
                if s > 42:
                    break
                toward = "backward" if end == 0 else "forward"
                if key in self.signals and key not in nodes:
                    way = self.signals[key].get("traffic_signals:direction") or self.signals[key].get("direction")
                    if way in (None, "both", toward):
                        signal = True
                if key in self.stops and (s > .5 or key in nodes):
                    way = self.stops[key].get("direction")
                    if way in (None, "both", toward):
                        found[i] = "stop", s
                elif key in self.yields:
                    way = self.yields[key].get("direction")
                    if way in (None, "both", toward):
                        found.setdefault(i, ("yield", s))
        if signal:
            for e, k in arms:
                e.control[k] = "signal"
            return
        everyone = any(n in self.stops for n in nodes) and self.stops.get(nodes[0], {}).get("stop") == "all"
        if not found and not everyone:
            found = self.minor(arms)
        for i, (e, k) in enumerate(arms):
            if e.profile.oneway and k == 0:
                continue
            if everyone or i in found:
                e.control[k] = "stop" if everyone else found[i][0]
                if i in found and 3 < (found[i][1] or 0) < e.path.length and not everyone:
                    e.stop[k] = found[i][1]

    def divides(self, arms):
        """True where a road splits into its two halves."""
        halves = [(e, k) for e, k in arms if e.profile.oneway]
        if len(arms) != 3 or len(halves) != 2 or {k for _, k in halves} != {0, 1}:
            return False
        (a, p), (b, q) = halves
        return float(a.away(p, 14) @ b.away(q, 14)) > .5

    def follow(self, edge, s, sign, distance):
        """Move along the street, past the points where it changes."""
        s += sign * distance
        for _ in range(12):
            end = 0 if s < 0 else 1
            if 0 <= s <= edge.path.length:
                return edge, s, sign
            over = -s if end == 0 else s - edge.path.length
            found = self.onward(edge, end)
            if not found:
                return None
            edge, k = found
            sign = 1 if k == 0 else -1
            s = over if k == 0 else edge.path.length - over
        return None

    def minor(self, arms):
        """Without a mapped sign, the lesser street stops for the greater one."""
        if len(arms) < 3 or any(e.profile.link or e.profile.kind == 0 for e, _ in arms):
            return {}
        if self.divides(arms) or any(e.ends[0] == e.ends[1] for e, _ in arms):
            return {}
        rank = [(e.profile.kind, 0) for e, _ in arms]
        best = min(range(len(arms)), key=lambda i: rank[i])
        main = {best}
        e, k = arms[best]
        pairs = []
        for i, (a, p) in enumerate(arms):
            for j, (b, q) in enumerate(arms[:i]):
                dot = float(a.away(p) @ b.away(q))
                if dot < -.8:
                    pairs.append((a.profile.kind + b.profile.kind, a.name != b.name, dot, i, j))
        if pairs:
            main = set(min(pairs)[3:])
        return {i: ("stop", None) for i in range(len(arms)) if i not in main}
