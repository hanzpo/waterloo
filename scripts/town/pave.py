"""Turn streets, lanes, walks and lots into ground with no overlaps."""

from math import pi

import numpy as np
import shapely as geo

import lots
from network import number
from shapes import Path, clean, combine, curved, lines, meet, minus, opened, plus, ribbon, solid, strip
from place import box

STREET, WALK, YARD, DRIVE, SLAB, PAVERS, TRAIL, GRAVEL, DIRT, MEDIAN, SAND, CLAY, COURT, HARD, MULCH = range(15)
LOOSE = ("gravel", "unpaved", "compacted", "fine_gravel", "pebblestone")
EARTH = ("dirt", "ground", "earth", "mud", "grass", "wood", "woodchips", "sand")


def lane_width(tags, homes):
    """Service lanes by their use."""
    wide = number(tags.get("width"))
    if wide and 2 < wide < 14 and "'" not in tags["width"]:
        return wide
    use = tags.get("service")
    count = number(tags.get("lanes"), 0)
    if tags["highway"] == "track":
        return 3
    if tags["highway"] == "busway":
        return 3.6 * max(1, count) if count else 7
    if use == "parking_aisle":
        return 6.2
    if use == "drive-through":
        return 3.4
    if use == "alley":
        return 4.4
    if use == "driveway":
        if count == 1 or tags.get("oneway") == "yes":
            return 3.6
        return 6.2 if count >= 2 or not homes else 3.3
    if count == 1 or tags.get("oneway") == "yes":
        return 4
    return 6.6


def walkable(tags):
    return tags.get("indoor") != "yes" and not (tags.get("covered") == "yes" and tags.get("level"))


def walk_kind(tags):
    surface = tags.get("surface", "")
    if surface.startswith(LOOSE):
        return GRAVEL
    if surface.startswith(EARTH):
        return DIRT
    if surface == "asphalt" or not surface and tags["highway"] == "cycleway":
        return TRAIL
    if not surface and tags["highway"] == "path":
        return DIRT if not tags.get("bicycle") else TRAIL
    if not surface and tags["highway"] == "footway" and tags.get("footway") != "sidewalk" and tags.get("bicycle"):
        return TRAIL
    return WALK


def walk_width(tags):
    wide = number(tags.get("width"))
    if wide and .9 < wide < 12 and "'" not in tags.get("width", ""):
        return wide
    highway = tags["highway"]
    if highway == "pedestrian":
        return 4.5
    if highway == "cycleway":
        return 3 if tags.get("foot") in ("yes", "designated") or tags.get("segregated") else 2.2
    if tags.get("footway") == "sidewalk":
        return 3 if tags.get("bicycle") in ("yes", "designated") else 1.6
    return 1.6 if walk_kind(tags) in (WALK, DIRT) else 2.6


def street_bed(edge):
    stations = edge.path.stations(step=8)
    left, right = edge.extents(stations)
    a, b = edge.path.shifted(stations, -left), edge.path.shifted(stations, right)
    # Overlap the next piece a little, so that no hairline shows at a join.
    for end in (0, -1):
        f = edge.path.forward(0 if end == 0 else edge.path.length) * (-.15 if end == 0 else .15)
        a[end] += f
        b[end] += f
    return ribbon(a, b)


class Ground:
    """All the street shapes of the town, ready to cut into tiles."""

    def __init__(self, town):
        net = town.net
        self.town = town
        beds, flags = [], []
        for edge in net.all:
            if edge.open:
                beds.append(street_bed(edge))
                flags.append(edge.profile.kerb)
        for key, arms in net.arms.items():
            if not any(e.open for e, _ in arms):
                continue
            spot = geo.Point(key[0] / 100, key[1] / 100)
            kerb = all(e.profile.kerb for e, _ in arms)
            if len(arms) > 1:
                widths = []
                for e, k in arms:
                    left, right = (float(v[0]) for v in e.extents(np.array([0. if k == 0 else e.path.length])))
                    widths.append(min(left, right))
                beds.append(spot.buffer(sorted(widths)[-2] - .02, quad_segs=6))
                flags.append(kerb)
                continue
            bulb = self.bulb(spot, key, arms[0])
            if bulb is not None:
                beds.append(bulb)
                flags.append(kerb)
        self.beds, self.kerbed = np.array(beds), np.array(flags)
        self.bed_index = geo.STRtree(self.beds)
        self.corners()
        self.medians()
        self.lanes()
        self.paths()

    def bulb(self, spot, key, arm):
        """The turning circle at the end of a street."""
        edge, end = arm
        mapped = self.town.net.circles.get(key)
        if edge.profile.kind not in (3, 4) or edge.profile.round:
            return None
        room = self.town.room(spot)
        if mapped == "turning_loop":
            return spot.buffer(min(13.5, room), quad_segs=10).difference(spot.buffer(4, quad_segs=8))
        if mapped:
            return spot.buffer(min(11.5, max(8, room)), quad_segs=10)
        near = self.town.lanes_near(spot, 6)
        if near or not edge.profile.kerb or room < 7.5 or self.town.hand.at(spot.x, spot.y, 12):
            return None
        return spot.buffer(min(10.5, room), quad_segs=10)

    def corners(self):
        """The discs where a kerb turns a corner, with the radius of the turn."""
        net = self.town.net
        self.turns = {}
        for key in net.junctions:
            arms = net.arms[key]
            if not any(e.open for e, _ in arms):
                continue
            kinds = sorted(e.profile.kind for e, _ in arms)
            r = 9 if kinds[1] <= 2 else 7.5 if kinds[0] <= 3 else 6
            wide = max(max(e.profile.left, e.profile.right) for e, _ in arms)
            # A flat angle needs a longer fillet.
            self.turns.setdefault(r, []).append(geo.Point(key[0] / 100, key[1] / 100).buffer(wide * 1.5 + r * 1.35))
        self.turns = {r: geo.STRtree(v) for r, v in self.turns.items()}

    def medians(self):
        """The strip between the two halves of a divided road."""
        net = self.town.net
        halves = [e for e in net.all if e.profile.oneway and not e.profile.round and e.profile.kind <= 4
                  and id(e) not in net.inner and e.path.length > 4]
        axes = geo.STRtree([geo.LineString(e.path.points) for e in halves])
        self.islands = []
        for i, edge in enumerate(halves):
            if not edge.open:
                continue
            stations = edge.path.stations(step=6)
            mine = edge.path.shifted(stations, -edge.extents(stations)[0])
            for j in axes.query(geo.LineString(edge.path.points), predicate="dwithin", distance=26):
                other = halves[j]
                if other is edge or other.name != edge.name and edge.name:
                    continue
                theirs, kept = [], []
                for p, s in zip(mine, stations):
                    t, off = other.path.locate(p)
                    f, g = edge.path.forward(s), other.path.forward(t)
                    if not .05 < t < other.path.length - .05 or f @ g > -.9 or off > 0:
                        continue
                    q = other.path.shifted(np.array([t]), -other.extents(np.array([t]))[0])[0]
                    n = np.array([f[1], -f[0]])
                    gap = (q - p) @ n
                    if .05 < gap < 14:
                        kept.append(p)
                        theirs.append(q)
                if len(kept) > 1:
                    self.islands.append(ribbon(np.array(kept), np.array(theirs)).buffer(0))
        self.island_index = geo.STRtree(self.islands)

    def lanes(self):
        self.service, self.service_tags = [], []
        for _, tags, points, _, runs in self.town.net.service:
            homes = self.town.serves_home(points)
            wide = lane_width(tags, homes)
            for a, b in runs:
                line = geo.LineString(curved(points[a:b + 1]))
                if line.length < .3:
                    continue
                self.service.append(strip(line, wide, "round" if wide < 5 else "square"))
                self.service_tags.append((tags, homes, line, wide))
        self.service_index = geo.STRtree(self.service)

    def paths(self):
        self.walks, self.walk_kinds, self.walk_side = [], [], []
        for _, tags, points, _, runs in self.town.net.walks:
            if not walkable(tags):
                continue
            kind, wide = walk_kind(tags), walk_width(tags)
            side = tags.get("footway") == "sidewalk"
            for a, b in runs:
                line = geo.LineString(curved(points[a:b + 1]))
                if line.length < .2:
                    continue
                self.walks.append(strip(line, wide, "square"))
                self.walk_kinds.append(kind)
                self.walk_side.append(side)
        lined = geo.STRtree(self.walks)
        # The sidewalk inventories fill in what nobody has mapped yet.
        for line, wide, kind in self.town.sidewalks:
            line = line.simplify(.15)
            near = combine(self.walks[i] for i in lined.query(line, predicate="dwithin", distance=2.6))
            rest = line.difference(near.buffer(2.4)) if not near.is_empty else line
            for part in lines(rest):
                if part.length < 6:
                    continue
                self.walks.append(strip(part, wide, "square"))
                self.walk_kinds.append(kind)
                self.walk_side.append(True)
        self.walk_kinds, self.walk_side = np.array(self.walk_kinds), np.array(self.walk_side)
        self.walk_index = geo.STRtree(self.walks)

    def pick(self, index, shapes, region, keep=None):
        found = np.sort(index.query(region, predicate="intersects"))
        if keep is not None:
            found = found[keep[found]]
        return combine(shapes[i] for i in found)

    def bed(self, region):
        """The asphalt of the streets with round corners and open medians."""
        raw = self.pick(self.bed_index, self.beds, region)
        if raw.is_empty:
            return raw, geo.Polygon(), geo.Polygon()
        islands = self.pick(self.island_index, self.islands, region)
        # Too narrow for a kerb on both sides: that is paint, so pave it.
        open_ground = opened(islands, .45) if not islands.is_empty else islands
        bed = plus(raw, minus(islands, open_ground.buffer(.02)))
        for r, index in sorted(self.turns.items()):
            near = combine(index.geometries[i] for i in index.query(region, predicate="intersects"))
            if near.is_empty:
                continue
            local = meet(bed, near.buffer(r + 2))
            full = local.buffer(r, quad_segs=6).buffer(-r, quad_segs=6)
            bed = plus(bed, minus(solid(meet(minus(full, local), near)), open_ground.buffer(-.05)))
        soft = self.pick(self.bed_index, self.beds, region, ~self.kerbed)
        medians = solid(minus(open_ground, bed))
        return solid(clean(bed)), soft, medians
