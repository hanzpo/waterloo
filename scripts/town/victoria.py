"""Extend the city east from River Road after a regular city and town build.

Run from the repository root with two arguments, the directory of OSM XML
extracts for Victoria Street and a copy of the unextended public/city.
The existing Victoria / River node is shared by the road tiles and the GPS.
Use Shapely 2.1 and OSM map extracts with these west,south,east,north bounds:
-80.466,43.462,-80.4598,43.468
-80.46,43.463,-80.449,43.475
-80.4492,43.467,-80.432,43.477
-80.4322,43.47,-80.413,43.489
-80.4132,43.477,-80.392,43.496
Regenerate city-overview, properties and parking-bays after this step.
"""

import hashlib
import itertools
import json
import math
import sys
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree

import shapely as g
from shapely.ops import substring

source, original = map(Path, sys.argv[1:])
out = Path("public/city")
index = json.loads((original / "index.json").read_text())
gps = json.loads((original / "gps.json").read_text())
oneway = json.loads((original / "oneway.json").read_text())
assert index["extent"][2] < 10000, "Supply the unextended city as input"
nodes, ways = {}, {}
signals = []
for file in sorted(source.glob("*.osm")):
    for item in ElementTree.parse(file).getroot():
        key = item.get("id")
        if item.tag == "node":
            x = (float(item.get("lon")) + 80.544) * 80930
            z = (43.471 - float(item.get("lat"))) * 111120
            nodes[key] = (
                round(0.894427 * x - 0.447214 * z, 1),
                round(0.447214 * x + 0.894427 * z, 1),
            )
            if item.find("./tag[@v='traffic_signals']") is not None:
                signals.append(nodes[key])
        if item.tag == "way":
            tags = {q.get("k"): q.get("v") for q in item.findall("tag")}
            ways[key] = tags, [q.get("ref") for q in item.findall("nd")]


def points(ids):
    return [nodes[k] for k in ids]


def parts(feature, kind):
    if feature.is_empty:
        return
    if feature.geom_type == kind:
        yield feature
    elif hasattr(feature, "geoms"):
        for component in feature.geoms:
            yield from parts(component, kind)


def tile(x, z):
    return f"{math.floor(x / 400)}_{math.floor(z / 400)}"


def origin(key):
    a, b = map(int, key.split("_"))
    return a * 400, b * 400


def read(key, folder, default):
    file = original / folder / (key + ".json")
    return json.loads(file.read_text()) if file.exists() else default


city, town = {}, {}


def load(key):
    if key not in city:
        city[key] = read(key, "t", {"b": [], "r": [], "a": []})
        town[key] = read(key, "town", {"ways": []})
    return city[key], town[key]


def pack(key, points, scale=10):
    a, b = origin(key)
    return [
        n for x, z in points for n in (round((x - a) * scale), round((z - b) * scale))
    ]


def delta(key, points):
    row = pack(key, points, 50)
    return row[:2] + [a - b for a, b in zip(row[2:], row)]


def way_id(row):
    h = 2166136261
    for v in row:
        h = ((h ^ round(v * 100)) * 16777619) & 0xFFFFFFFF
    return h


def pieces(geo, kind="Polygon"):
    if geo.is_empty:
        return
    l, t, r, b = geo.bounds
    for ox in range(math.floor(l / 400) * 400, math.ceil(r / 400) * 400 + 1, 400):
        for oz in range(math.floor(t / 400) * 400, math.ceil(b / 400) * 400 + 1, 400):
            chunk = geo.intersection(g.box(ox, oz, ox + 400, oz + 400))
            for obj in parts(chunk, kind):
                if obj.length > 0.09 and (kind != "Polygon" or obj.area > 0.05):
                    yield tile(ox, oz), obj


highways = {
    "primary": 1,
    "primary_link": 2,
    "secondary": 2,
    "secondary_link": 3,
    "tertiary": 3,
    "tertiary_link": 3,
    "unclassified": 3,
    "residential": 4,
    "road": 4,
    "living_street": 4,
    "service": 5,
    "footway": 7,
    "path": 7,
    "pedestrian": 6,
    "cycleway": 7,
    "track": 8,
}
main = [
    g.LineString(points(ids))
    for t, ids in ways.values()
    if t.get("highway") == "primary"
    and t.get("name") == "Victoria Street North"
    and min(nodes[i][0] for i in ids) >= 5414
    and max(nodes[i][0] for i in ids) <= 10147
]
route = g.line_merge(g.MultiLineString(main))
assert route.geom_type == "LineString" and route.length > 4750
if route.coords[0][0] > 6000:
    route = route.reverse()
zone = (
    route.buffer(245)
    .union(g.box(5414, 3550, 5550, 3980))
    .union(g.box(9290, 3100, 10260, 3690))
    .intersection(g.box(5414, 2700, 10280, 3980))
)
# The existing extract includes the western half of the rail and industrial park.
zone = zone.difference(g.box(5300, 2700, 6630, 3357))
water = g.box(8800, 3050, 9760, 4060)
banks = g.LineString(points(ways["817599492"][1])).intersection(water)
river = next(
    p
    for p in g.get_parts(g.polygonize([g.union(water.boundary, banks)]))
    if p.contains(g.Point(9237, 3545))
).simplify(0.8)

existing, old_surface = [], []
for base in sorted((original / "t").glob("*.json")):
    key = base.stem
    ox, oz = origin(key)
    if not (12 <= ox / 400 <= 25 and 6 <= oz / 400 <= 10):
        continue
    streets = read(key, "town", {})
    for _, *row in json.loads(base.read_text())["b"] + streets.get("houses", []):
        existing.append(
            g.Polygon(
                [(ox + x / 10, oz + z / 10) for x, z in zip(row[::2], row[1::2])]
            ).buffer(0)
        )
    for kind, polys in streets.get("ground", {}).items():
        for poly in polys:
            ring = poly[0] if isinstance(poly[0], list) else poly
            x, z = ox, oz
            pts = []
            for u, v in zip(ring[::2], ring[1::2]):
                x += u / 50
                z += v / 50
                pts.append((x, z))
            if len(pts) >= 3:
                old_surface.append(g.Polygon(pts).buffer(0))
occupied = g.union_all(old_surface)
g.prepare(zone)
houses, lots, paths, roads, woods, lawns, ponds = [], [], [], [], [], [], []
network, names = [], {}
yards = []
for oid, (tags, ids) in sorted(ways.items()):
    trail = points(ids)
    if len(trail) < 2 or not zone.intersects(g.LineString(trail)):
        continue
    road = tags.get("highway")
    if (
        road in highways
        and tags.get("area") != "yes"
        and tags.get("access") != "private"
    ):
        cls = highways[road]
        street = tags.get("name", "")
        central = road == "primary" and street == "Victoria Street North"
        if central and min(x for x, z in trail) < 5414:
            continue
        one = tags.get("oneway") in ["yes", "1", "-1"]
        if tags.get("oneway") == "-1":
            trail.reverse()
        if (
            not central
            and g.LineString(trail).distance(route) > 210
            and min(x for x, z in trail) < 9300
        ):
            continue
        for edge in parts(g.LineString(trail).intersection(zone), "LineString"):
            if edge.length < 0.5:
                continue
            track = g.set_precision(edge, 0.1)
            if track.length < 0.5:
                continue
            if cls < 6:
                narrow = (
                    3.4 * int(tags.get("lanes", "2").split(";")[0])
                    if tags.get("lanes", "").isdigit()
                    else 0
                )
                width = max([0, 13.9, 9, 7.6, 6.9, 4.9][cls], narrow)
                if cls == 5 and tags.get("service") == "driveway":
                    width = 4
                roads.append(
                    track.buffer(
                        width / 2, quad_segs=4, cap_style="flat" if central else "round"
                    )
                )
            else:
                if tags.get("footway") == "crossing":
                    continue
                paths.append(
                    track.buffer(
                        1.45 if road in ("path", "cycleway") else 0.93, quad_segs=3
                    )
                )
            network.append((track, cls, street, one))
        continue
    if ids[0] != ids[-1] or len(trail) < 4:
        continue
    poly = g.Polygon(trail).buffer(0)
    kind = tags.get("building")
    if (
        kind
        and kind not in ["no", "roof", "demolished", "construction", "bridge"]
        and not tags.get("building:part")
    ):
        if (
            not zone.contains(poly.centroid)
            or poly.area < 10
            or poly.geom_type != "Polygon"
        ):
            continue
        if any(poly.intersection(q).area > 3 for q in existing if q.intersects(poly)):
            continue
        footprint = g.set_precision(poly.simplify(0.32), 0.1)
        if footprint.geom_type != "Polygon" or footprint.area < 10:
            continue
        for neighbor in g.STRtree(houses + existing).query(
            footprint, predicate="dwithin", distance=0.18
        ):
            neighbor = (houses + existing)[neighbor]
            if footprint.dwithin(neighbor, 0.16):
                clipped = footprint.difference(
                    neighbor.buffer(0.22, join_style="mitre")
                )
                footprint = max(
                    parts(g.set_precision(clipped, 0.1), "Polygon"),
                    key=lambda q: q.area,
                    default=g.Polygon(),
                )
        if footprint.area < 10:
            continue
        houses.append(footprint)
        name = tags.get("name", "")
        shop = (
            tags.get("shop") or tags.get("amenity") or kind in ("retail", "commercial")
        )
        levels = tags.get("building:levels", "")
        use = (
            "shop"
            if shop
            else "office"
            if kind == "office"
            else "plant"
            if kind in ("industrial", "warehouse")
            else None
        )
        h = tags.get("height", "").split(" ")[0]
        height = (
            float(h)
            if h.replace(".", "", 1).isnumeric()
            else float(levels) * 3.1 + 1
            if levels.isnumeric()
            else 5.6
            if shop
            else 8.3
            if footprint.area > 500
            else 7.2
            if footprint.area > 85
            else 3.5
        )
        key = tile(*footprint.centroid.coords[0])
        blocks, streets = load(key)
        row = [round(height, 1)] + pack(
            key, g.orient_polygons(footprint).exterior.coords[:-1]
        )
        blocks["b"].append(row)
        if use:
            profile = {"use": use}
            if name and use == "shop" and footprint.distance(route) < 95:
                ring = list(g.orient_polygons(footprint).exterior.coords)

                def rank(i, ring=ring):
                    a, b = ring[i : i + 2]
                    w = math.dist(a, b)
                    mid = g.Point((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
                    goal = route.interpolate(route.project(mid))
                    facing = (
                        (goal.x - mid.x) * (b[1] - a[1])
                        - (goal.y - mid.y) * (b[0] - a[0])
                    ) / max(0.001, w * mid.distance(goal))
                    return (
                        mid.distance(goal)
                        - facing * 30
                        - min(w, 28) * 0.6
                        + max(0, 9 - w) * 6
                    )

                front = min(range(len(ring) - 1), key=rank)
                profile["entry"] = [front, 0.5]
            if name == "Breslau Commons":
                profile["entry"] = [4, 0.5]
            streets.setdefault("homes", {})[str(way_id(row))] = profile
        if (
            use in ("shop", "plant", "office") or footprint.area > 300
        ) and footprint.distance(route) < 93:
            yards.append(footprint)
    elif tags.get("amenity") == "parking" and tags.get("parking") not in (
        "underground",
        "multi-storey",
    ):
        lots.append(poly.intersection(zone))
    elif tags.get("natural") in ("wood", "scrub") or tags.get("landuse") == "forest":
        woods.append(poly.intersection(zone))
    elif tags.get("natural") == "water":
        ponds.append(poly.intersection(zone))
    elif (
        tags.get("landuse") in ("meadow", "grass", "farmland")
        or tags.get("leisure") == "park"
    ):
        lawns.append(poly.intersection(zone))

# Preserve the exact decimetre grid at the join, including GPS node identities.
positions = {}
last = [0, 0]
for i, (dx, dz) in enumerate(zip(gps["nodes"][::2], gps["nodes"][1::2])):
    last[0] += dx
    last[1] += dz
    positions[tuple(last)] = i
assert (54140, 35503) in positions


def junction(pt):
    p = tuple(round(n * 10) for n in pt)
    if p not in positions:
        positions[p] = len(gps["nodes"]) // 2
        gps["nodes"].extend([p[0] - last[0], p[1] - last[1]])
        last[:] = p
    return positions[p]


visits = Counter(p for l, *_ in network for p in l.coords)

for track, cls, street, one in network:
    coords = list(track.coords)
    if one and cls < 6:
        oneway.append([n for p in coords for n in p])
    for key, part in pieces(track, "LineString"):
        row = [cls] + pack(key, part.simplify(0.25).coords)
        if row[1:3] == row[-2:] and len(row) < 9:
            continue
        blocks, streets = load(key)
        blocks["r"].append(row)
        streets["ways"].append(way_id(row))
    # As in the base GPS, only public routes belong to the search graph.
    if cls == 5 and not street:
        continue

    if street not in gps["names"]:
        gps["names"].append(street)
    name = gps["names"].index(street)
    flags = (1 if cls <= 2 else 2 if cls < 5 else 3 if cls == 5 else 4) | 32
    if cls < 6:
        flags |= 64 | (8 if one else 0)
    start = 0
    for i in range(1, len(coords)):
        if i + 1 != len(coords) and visits[coords[i]] == 1:
            continue
        path = list(g.LineString(coords[start : i + 1]).simplify(0.22).coords)
        a, b = junction(path[0]), junction(path[-1])
        row = [flags, name, a, b]
        for (x, z), (u, v) in itertools.pairwise(path):
            row.extend([round(10 * (u - x)), round(10 * (v - z))])
        if a != b:
            gps["edges"].append(row)
        start = i

span = g.box(9060, 3522, 9350, 3565)
roads.append(route.buffer(6.95, cap_style="flat"))
surfaces = g.union_all(roads, grid_size=0.02)
walks = g.union_all(paths, grid_size=0.02).difference(surfaces.difference(span))
# Fill the missing paved forecourts between the mapped vehicle aisles.
rail = g.line_merge(
    g.MultiLineString(
        [
            g.LineString(points(ways[k][1]))
            for k in ("765839634", "30368544", "30368545", "30368546", "30368547")
        ]
    )
)
for key, part in pieces(rail.intersection(g.box(6706, 3400, 9490, 3800)), "LineString"):
    row = [9] + pack(key, part.coords)
    blocks, streets = load(key)
    blocks["r"].append(row)
    if max(part.xy[0]) > 8400.01:
        streets["ways"].append(way_id(row))
paved = g.union_all(houses).buffer(0.08)
commercial = g.box(5440, 3420, 8980, 3760).union(g.box(9900, 3010, 10147, 3210))
verge = route.buffer(16.8).union(rail.buffer(6)).union(g.union_all(woods))
for yard in yards:
    if not commercial.covers(yard.centroid):
        continue
    depth = 12 if yard.area < 700 else 17
    apron = yard.buffer(depth, quad_segs=2, join_style="bevel")
    lots.append(apron.difference(verge).difference(paved))
parking = g.union_all(lots, grid_size=0.02).difference(surfaces).difference(walks)
# Parking rows follow the frontage, with gaps across all driveways and paths.
clearance = surfaces.buffer(0.9).union(walks).union(paved.buffer(1.6))
g.prepare(clearance)
available = parking.buffer(-0.45)
g.prepare(available)
for x, z, side, n in [
    (5460, 3530, -1, 8),
    (5537, 3530, -1, 11),
    (5655, 3583, 1, 5),
    (5674, 3538, -1, 6),
    (5817, 3601, 1, 5),
    (5912, 3608, 1, 7),
    (5995, 3563, -1, 14),
    (6068, 3541, -1, 10),
    (6141, 3573, -1, 8),
    (6147, 3635, 1, 10),
    (6225, 3629, 1, 8),
    (6283, 3630, 1, 9),
    (6357, 3644, 1, 7),
    (6426, 3647, 1, 7),
    (6487, 3570, -1, 10),
    (6523, 3600, -1, 5),
    (6640, 3570, -1, 7),
    (6735, 3598, -1, 7),
    (6822, 3587, -1, 10),
    (7073, 3666, 1, 11),
    (7326, 3618, -1, 11),
    (7412, 3615, -1, 17),
    (7526, 3684, 1, 7),
    (7624, 3611, -1, 7),
    (7654, 3676, 1, 9),
    (7736, 3612, -1, 10),
    (7896, 3695, 1, 8),
    (8050, 3626, -1, 14),
    (8310, 3635, -1, 12),
    (8786, 3558, -1, 11),
    (8900, 3534, -1, 13),
    (10108, 3159, 1, 6),
]:
    d = route.project(g.Point(x, z))
    a, b = route.interpolate(d - 1), route.interpolate(d + 1)
    h = math.atan2(b.y - a.y, b.x - a.x)
    ux, uz = round(284 * math.cos(h)), round(284 * math.sin(h))
    vx, vz = round(-540 * math.sin(h) * side), round(540 * math.cos(h) * side)
    run = 0
    for i in range(n + 1):
        xx = x + ((i - n / 2) * ux - vx / 2) / 100
        zz = z + ((i - n / 2) * uz - vz / 2) / 100
        bay = g.Polygon(
            [
                (xx + u / 100, zz + v / 100)
                for u, v in [(0, 0), (ux, uz), (ux + vx, uz + vz), (vx, vz)]
            ]
        )
        if i < n and available.contains(bay) and not clearance.intersects(bay):
            run += 1
            continue
        if run >= 2:
            key = tile(x, z)
            ox, oz = origin(key)
            load(key)[1].setdefault("stalls", []).append(
                [
                    round((xx - ox) * 100) - ux * run,
                    round((zz - oz) * 100) - uz * run,
                    ux,
                    uz,
                    vx,
                    vz,
                    run,
                ]
            )
        run = 0
for kind, shape in [(0, surfaces), (1, walks), (2, parking)]:
    cut = shape.difference(occupied).difference(span if kind == 0 else g.Polygon())
    for key, part in pieces(g.set_precision(cut, 0.02)):
        _, streets = load(key)
        rings = [delta(key, r.coords[:-1]) for r in [part.exterior, *part.interiors]]
        streets.setdefault("ground", {}).setdefault(str(kind), []).append(
            rings[0] if len(rings) == 1 else rings
        )

# Water stays at river level underneath the separate raised deck.
wet = g.union_all(ponds + [river])
woods = g.union_all(woods).difference(wet)
lawns = g.union_all(lawns).difference(woods).difference(wet)
for kind, shape in [(0, lawns), (1, woods), (4, wet)]:
    for key, part in pieces(g.set_precision(shape.simplify(0.55), 0.1)):
        if part.area < 2:
            continue
        pieces_to_draw = (
            g.get_parts(g.constrained_delaunay_triangles(part))
            if part.interiors
            else [part]
        )
        for poly in pieces_to_draw:
            load(key)[0]["a"].append([kind] + pack(key, poly.exterior.coords[:-1]))

# Build lane bands in distance order, with breaks for side streets.
crossings = sorted(
    {
        round(route.project(g.Point(p)), 1)
        for p in set(signals)
        if p[0] > 5445 and route.distance(g.Point(p)) < 4
    }
)
stops = [0.0]
for d in crossings:
    if d - stops[-1] > 44:
        connectors = [
            route.project(g.Point(p))
            for p, count in visits.items()
            if count >= 3 and route.distance(g.Point(p)) < 0.1
        ]
        stops.append(min(connectors, key=lambda near: abs(near - d)))


def axes(d):
    pt = route.interpolate(d)
    a, b = route.interpolate(max(0, d - 1)), route.interpolate(min(route.length, d + 1))
    h = math.atan2(b.y - a.y, b.x - a.x)

    def offset(along, right):
        return pt.x + along * math.cos(h) - right * math.sin(
            h
        ), pt.y + along * math.sin(h) + right * math.cos(h)

    return offset, h


def furniture(point, kind, angle, reach=0, axis=0):
    key = tile(*point)
    ox, oz = origin(key)
    load(key)[1].setdefault("things", []).append(
        [
            kind,
            round((point[0] - ox) * 50),
            round((point[1] - oz) * 50),
            round(100 * angle),
            reach,
            axis,
        ]
    )


def stripe(geometry, style):
    for line in parts(geometry, "LineString"):
        if line.length < 0.4:
            continue
        key = tile(*line.centroid.coords[0])
        load(key)[1].setdefault("paint", []).append([style] + delta(key, line.coords))


gap = g.union_all([span] + [route.interpolate(d).buffer(15.7) for d in stops])
for l, r, w in [
    (0, route.project(g.Point(8606.7, 3637.3)), 1.55),
    (route.project(g.Point(8606.7, 3637.3)), route.length, 0.11),
]:
    base = substring(route, l, r).simplify(0.12)
    for sign in (-1, 1):
        for off, style in [(w, 0), (w + 3.35, 3)]:
            for i in range(0, math.ceil(base.length), 180):
                section = substring(base, i, min(base.length, i + 180))
                if section.length > 0.02:
                    stripe(
                        section.offset_curve(off * sign, join_style="mitre").difference(
                            gap
                        ),
                        style,
                    )
footings = g.union_all([surfaces, *houses, occupied]).buffer(0.42)
g.prepare(footings)
for d in stops:
    point, h = axes(d)

    def pedestal(along, side, locate=point):
        for more in range(7):
            for shift in (0, 1, -1, 2, -2, 3, -3):
                final = locate(along + shift, side + math.copysign(more * 0.74, side))
                if not footings.contains(g.Point(final)):
                    return final
        return locate(along, side)

    for side in (-1, 1):
        loc = pedestal(14 * side, 11.55 * side)
        furniture(loc, 4, math.atan2(-side * math.cos(h), -side * math.sin(h)), 78, 0)
        furniture(
            pedestal(15 * side, -11.55 * side),
            4,
            math.atan2(-side * math.sin(h), side * math.cos(h)),
            62,
            1,
        )
        if d == 0 and side == 1:
            continue
        stripe(
            g.LineString(
                [point(-14 * side, side * 0.35), point(-14 * side, side * 8.0)]
            ),
            2,
        )
        for i in range(8):
            stripe(
                g.LineString(
                    [
                        point(-11 * side, side * (-7 + i * 2)),
                        point(-9 * side, side * (-7 + i * 2)),
                    ]
                ),
                2,
            )

keepout = g.union_all([surfaces, walks, parking, *houses]).buffer(0.45)
g.prepare(keepout)
for i, d in enumerate(range(35, round(route.length) - 20, 42)):
    if any(abs(d - stop) < 24 for stop in stops):
        continue
    point, h = axes(d)
    if 9010 < point(0, 0)[0] < 9370:
        continue
    side = 1 if i % 2 else -1
    loc = point(0, side * (10.65 if point(0, 0)[0] < 8600 else 9.45))
    if not keepout.contains(g.Point(loc)):
        furniture(loc, 0, math.atan2(side * math.sin(h), -side * math.cos(h)))


def write(file, data):
    raw = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode()
    file.write_bytes(raw)
    return raw


version = hashlib.sha256()
for key in sorted(city):
    version.update(write(out / "t" / (key + ".json"), city[key]))
    version.update(write(out / "town" / (key + ".json"), town[key]))
index["tiles"] = sorted(set(index["tiles"]) | set(city))
index["extent"][2] = 10300
index["v"] = version.hexdigest()[:12]
index["town"] = version.hexdigest()[12:20]
write(out / "gps.json", gps)
write(out / "oneway.json", oneway)
write(out / "index.json", index)
Path("src/city-extent.ts").write_text(
    "// Written by scripts/city.ts and scripts/town/victoria.py from the OpenStreetMap extracts.\n"
    f"export const cityExtent = {index['extent']};\n"
)
print(
    len(city),
    "tiles,",
    len(houses),
    "buildings,",
    len(network),
    "roads and paths,",
    round(route.length),
    "metres",
)
print(
    "Signal positions",
    [(round(route.interpolate(d).x), round(route.interpolate(d).y)) for d in stops],
)
