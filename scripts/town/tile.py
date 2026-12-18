"""Cut the town into tiles of ground that does not overlap, and encode them."""

import numpy as np
import shapely as geo

import lots
from homes import mixed
from network import SKIP, middle
from pave import MEDIAN, STREET, WALK, YARD
from place import box, key_of, neighbours, origin
from shapes import GRID, clean, combine, lines, meet, minus, opened, plus, polygons, solid, valid


def encode_ring(points, at):
    q = np.round((np.asarray(points)[:-1] - at) / GRID).astype(int)
    q = q[np.r_[True, np.any(np.diff(q, axis=0) != 0, axis=1)]]
    return np.vstack((q[:1], np.diff(q, axis=0))).ravel().tolist()


def encode_line(points, at, grid=GRID):
    q = np.round((np.asarray(points) - at) / grid).astype(int)
    return np.vstack((q[:1], np.diff(q, axis=0))).ravel().tolist()


def encode(shape, at, least=.03):
    out = []
    for p in polygons(shape):
        if p.area < least:
            continue
        rings = [encode_ring(r.coords, at) for r in (p.exterior, *p.interiors)]
        rings = [r for r in rings if len(r) >= 6]
        if rings:
            out.append(rings[0] if len(rings) == 1 else rings)
    return out


def near(index, shapes, region):
    return [shapes[i] for i in np.sort(index.query(region, predicate="intersects"))]


def trim(shape, width=.12):
    """Drop slivers that are too thin to see."""
    return meet(opened(shape, width / 2), shape)


def between_lanes(town, spot):
    """The one-way street with lanes on both sides of a spot, unless a two-way street has its centre there."""
    found = None
    for i in town.paint.index.query(spot, predicate="dwithin", distance=12):
        edge = town.net.all[i]
        p = edge.profile
        s, off = edge.path.locate(np.array([spot.x, spot.y]))
        if p.round or not .5 < s < edge.path.length - .5:
            continue
        half = p.lanes * p.lane / 2
        if not p.oneway and abs(off - middle(p)) < 1.6:
            return None
        if p.oneway and p.lanes > 1 and -half + .6 < off < half - .6:
            found = edge
    return found


def yellow_errors(town, key):
    """Surveyed yellow paint between lanes that drive the same way."""
    at = origin(key)
    fixed, gone = [], []
    for i, poly in enumerate(town.survey.yellow(key)):
        ring = poly[0] if isinstance(poly[0], list) else poly
        shape = geo.Polygon(np.array(ring).reshape(-1, 2) * GRID + at).buffer(0)
        if shape.is_empty:
            continue
        edge = between_lanes(town, shape.representative_point())
        if edge:
            gone.append(i)
            fixed.append((edge, shape))
    merged = {}
    for edge, shape in fixed:
        merged.setdefault(id(edge), (edge, []))[1].append(shape)
    white = []
    for edge, shapes in merged.values():
        if edge.profile.ahead < 2:
            continue
        for part in polygons(combine(shapes).buffer(.2).buffer(-.2)):
            stations = [edge.path.locate(np.array(p)) for p in part.exterior.coords]
            a, b = min(s for s, _ in stations), max(s for s, _ in stations)
            offset = float(np.mean([o for _, o in stations]))
            if b - a < 2:
                continue
            white.append((3, edge.path.shifted(edge.path.stations(a, b), offset)))
    return gone, white


def build(town, key):
    at, region, wide = origin(key), box(key), box(key, 14)
    ground, paint, hand = town.ground, town.paint, town.hand
    tile = {}
    tile["ways"] = sorted(town.paved_rows.get(key, ()))

    survey = meet(town.survey.around(key), wide)
    houses = combine(near(town.building_index, town.buildings, wide))
    modelled = hand.shape(wide, 2)
    fixed = combine([survey, houses, modelled])

    bed, soft, medians = ground.bed(wide)
    street = solid(clean(minus(bed, survey)))
    side = ground.walk_side
    slots = np.sort(ground.walk_index.query(wide, predicate="intersects"))
    surfaces = {k: geo.Polygon() for k in range(15)}

    def lay(kind, shape):
        surfaces[kind] = plus(surfaces[kind], shape) if not surfaces[kind].is_empty else shape

    taken = combine([bed, fixed])
    for kind in sorted({int(k) for k in ground.walk_kinds[slots]}):
        shape = combine(ground.walks[i] for i in slots if side[i] and ground.walk_kinds[i] == kind)
        if not shape.is_empty:
            shape = trim(minus(shape, taken), .3)
            lay(kind, shape)
            taken = plus(taken, shape)

    service = combine(near(ground.service_index, ground.service, wide))
    mouths = []
    for i in ground.service_index.query(wide, predicate="intersects"):
        line = ground.service_tags[i][2]
        for end in (line.coords[0], line.coords[-1]):
            spot = geo.Point(end)
            if wide.contains(spot) and bed.distance(spot) < .5:
                mouths.append(spot.buffer(16))
    if mouths and not service.is_empty:
        zone = combine(mouths)
        local = meet(plus(bed, service), zone.buffer(4))
        full = local.buffer(2.6, quad_segs=4).buffer(-2.6, quad_segs=4)
        service = plus(service, meet(minus(full, local), zone))
    open_lots = combine(near(town.lot_index, town.lots, wide))
    yard = trim(minus(combine([service, open_lots]), taken), .3)
    lay(YARD, yard)
    taken = plus(taken, yard)
    for kind in sorted({int(k) for k in ground.walk_kinds[slots]}):
        shape = combine(ground.walks[i] for i in slots if not side[i] and ground.walk_kinds[i] == kind)
        if not shape.is_empty:
            shape = trim(minus(shape, taken), .3)
            lay(kind, shape)
            taken = plus(taken, shape)
    medians = trim(minus(medians, taken), .3)
    if not medians.is_empty:
        concrete = combine(m for m in polygons(medians) if opened(m, 1.3).is_empty)
        lay(MEDIAN, concrete)
        taken = plus(taken, medians)

    if key not in SKIP:
        lay(STREET, street)
    tile["ground"] = {}
    for kind, shape in surfaces.items():
        rows = encode(solid(clean(meet(shape, region))), at) if key not in SKIP and not shape.is_empty else []
        if rows:
            tile["ground"][str(kind)] = rows
    if key in SKIP:
        gone, fixes = yellow_errors(town, key)
        return {"ways": [], "wrong": gone, "paint": [[style, *encode_line(points, at)] for style, points in fixes]}
    drives = []
    parked = geo.Polygon()
    homes = town.homes
    for i in np.sort(homes.index.query(region, predicate="intersects")):
        lane = trim(minus(homes.drives[i], taken), .8)
        if not parked.is_empty:
            lane = minus(lane, parked)
        parked = plus(parked, lane)
        for part in polygons(meet(lane, region)):
            if part.area > 1.5:
                drives.append([homes.kinds[i], mixed(int(i)) % 100, encode(part, at)[0]])
    if drives:
        tile["drives"] = drives

    # The gutter runs along each street, but not at a lane, a seam or a track.
    whole = combine([bed, town.survey.around(key, "bed")]) if not survey.is_empty else bed
    cut = combine([survey.buffer(.35), service.buffer(.1), soft.buffer(.45), modelled])
    edges = whole.boundary.difference(valid(cut)).intersection(region) if not whole.is_empty else whole
    tile["curbs"] = []
    for line in lines(edges.simplify(.03)):
        if line.length < .8:
            continue
        points = np.array(line.coords)
        mid = line.interpolate(.5, normalized=True)
        ahead = line.interpolate(min(line.length, line.length / 2 + .1))
        d = np.array([ahead.x - mid.x, ahead.y - mid.y])
        probe = geo.Point(mid.x + d[1] * 2, mid.y - d[0] * 2)
        if not whole.contains(probe):
            points = points[::-1]
        tile["curbs"].append(encode_line(points, at))

    free = minus(region, combine([survey, modelled]))
    geo.prepare(free)
    rows = []
    for style, points in near_lines(town, region):
        line = geo.LineString(points)
        shown = line if free.contains(line) else line.intersection(free)
        for part in lines(shown):
            if part.length > .4:
                rows.append([style, *encode_line(part.simplify(.015).coords, at)])
    gone, fixes = yellow_errors(town, key) if key in town.survey.tiles else ([], [])
    for style, points in fixes:
        rows.append([style, *encode_line(points, at)])
    tile["paint"] = rows
    if gone:
        tile["wrong"] = gone

    def mine(p):
        return key_of(*p) == key and free.contains(geo.Point(p))

    tile["combs"] = []
    for colour, start, step, count, stroke, width in paint.combs_in.get(key, ()):
        if mine(start + step * (count - 1) / 2 + stroke / 2):
            q = [*(start - at), *step, *stroke]
            tile["combs"].append([colour, *np.round(np.array(q) * 100).astype(int).tolist(), count, round(width * 100)])
    tile["arrows"] = [[a, *np.round((p - at) * 50).astype(int).tolist(), *np.round(f * 100).astype(int).tolist()]
                      for a, p, f in paint.stamps_in.get(key, ()) if mine(p)]
    tile["cycles"] = [[*np.round((p - at) * 100).astype(int).tolist(), *np.round(f * 100).astype(int).tolist()]
                      for p, f in paint.cycles_in.get(key, ()) if mine(p)]

    tile["stalls"] = []
    for i in town.lots_in.get(key, ()):
        lot = town.lots[i]
        around = lot.buffer(8)
        shut = combine([*near(town.building_index, town.buildings, around), hand.shape(around, 1),
                        *[town.survey.paved(k) for k in neighbours(key) if k in town.survey.tiles],
                        *near(ground.bed_index, ground.beds, around)])
        room = solid(minus(lot, shut))
        aisles, cross = [], []
        for j in ground.service_index.query(around, predicate="intersects"):
            tags, _, line, width = ground.service_tags[j]
            inner = line.intersection(lot.buffer(1))
            for part in lines(inner):
                (aisles if tags.get("service") == "parking_aisle" else cross).append((part, width))
        for piece in polygons(room):
            if piece.area < 30:
                continue
            for row in lots.stalls(piece, piece, aisles, cross):
                q = np.r_[row.start - at, row.step, row.out]
                tile["stalls"].append([*np.round(q * 100).astype(int).tolist(), row.count])

    tile["track"] = town.things.tracks(key, region, bed, at)
    ribbons = near(town.ribbon_index, town.ribbons, wide)
    paved = combine([surfaces[YARD], parked, *ribbons])
    tile["trees"], tile["things"] = town.things.build(key, whole, survey, houses, taken, paved)
    tile["verge"] = verge(combine([taken, combine(near(homes.index, homes.drives, wide)), *ribbons]), at)
    tile["houses"], tile["homes"] = town.houses.get(key), town.homes_known.get(key)
    return {k: v for k, v in tile.items() if v or k == "ways"}


def near_lines(town, region):
    for i in np.sort(town.paint.line_index.query(region, predicate="intersects")):
        yield town.paint.lines[i]


def verge(shape, at, cell=3, span=136):
    """The 3 m cells where no tree may stand, as runs along each row."""
    c = (np.arange(span) - .5) * cell
    xs, zs = np.meshgrid(at[0] + c, at[1] + c)
    body = shape.buffer(1.9, quad_segs=2)
    geo.prepare(body)
    busy = geo.contains_xy(body, xs.ravel(), zs.ravel())
    return np.flatnonzero(np.diff(np.r_[False, busy, False].astype(int))).tolist()
