"""Additional shuttles on finished sidewalks. Run with Shapely 2 from the repo root."""

from collections import defaultdict
import json
from math import atan, cos, floor, pi, sin
from pathlib import Path
import subprocess
import sys

import numpy as np
import shapely as geo

sys.path.insert(0, str(Path(__file__).parent / "town"))
from audit import line, shape
from network import SKIP
from place import CITY, Survey, campus, key_of, origin
from shapes import polygons

UNIT = 8
OUTPUT = Path("src/sidewalk-walks.json")
CAMPUS, WIDTHS, JUNCTION, FIXTURES = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    'import {campusRect,roadWidths} from "./src/city-plan.ts";'
    'import {paving,layers} from "./src/king-university-walls.ts";'
    'console.log(JSON.stringify([campusRect,roadWidths,paving,layers]))',
]))


def way_id(row):
    h = 2166136261
    for v in row:
        h = ((h ^ floor(v * 100 + .5)) * 16777619) & 0xffffffff
    return h


def surfaces():
    survey = Survey()
    sidewalks, roads, solids, signs, arterials, walks = [], [], [], [], [], []
    solids.extend([campus(CAMPUS).buffer(5), geo.box(9059, 3521, 9351, 3566)])
    # Poles, patios, planters and railings on the built King and University
    # streets are outside the town furniture index. Extents from offlineWorld.
    signs.extend([
        (2051.9, -526.3), (2063.6, -298.2), (2065.5, -258.5),
        (1196.74, 1216.14), (1235.97, 251.3), (1227.3, 251.3), (1237.02, 152.34),
        (1579.59, 380.36), (1506.78, 546.67), (1522.28, 547.52), (1515.07, 570),
        (1359.65, 1082.86), (1424.22, 857.51), (1360.23, 1102.64), (1353.24, 1104.42),
        (1412.35, 840.94), (1606.5, 217.54), (1610.12, 157.84), (1755.67, 159.23),
    ])
    solids.extend([
        geo.box(1566, 156.7, 1583, 158.9), geo.box(1616, 158.2, 1621, 158.4),
        geo.box(1337.2, 209.3, 1340.5, 209.5), geo.box(1352, 198.8, 1355.2, 208.5),
        geo.box(1532.4, 450.7, 1534.1, 456.4), geo.box(1332, 1485, 1336.2, 1498),
        geo.box(1693.6, 12.6, 1703.6, 25.2), geo.box(1685.4, 40.7, 1689.2, 52.3),
        geo.box(1637.1, 199.5, 1640.9, 205.3),
        geo.LineString([(1601.3, 236), (1608.2, 214)]),
        geo.LineString([(1331.59, 1200.97), (1335.25, 1188.24), (1343.99, 1190.73)]),
    ])
    for _, _, radius, _, chains in FIXTURES:
        for chain in chains:
            edge = geo.LineString(np.array(chain).reshape(-1, 2) + [1628, 185])
            solids.append(edge.buffer(radius))
    for height, *_, ring in JUNCTION:
        surface = geo.Polygon(np.array(ring) + [1628, 185]).buffer(0)
        if height == .112:
            sidewalks.extend(polygons(surface))
        elif height == .046:
            roads.extend(polygons(surface))
    for x, z, u, v, *_ in json.loads(Path("src/street-signs.json").read_text()):
        signs.extend([(x, z), (u, v)])
    for key, (rows, stops, _) in json.loads(Path("src/city-population.json").read_text()).items():
        at = origin(key)
        walks.extend(geo.linestrings(np.array(rows).reshape(-1, 2, 2) / UNIT + at))
        signs.extend(np.array(stops).reshape(-1, 3)[:, :2] / UNIT + at)
    for file in sorted((CITY / "town").glob("*.json")):
        key = file.stem
        at = origin(key)
        town = json.loads(file.read_text())
        data = json.loads((CITY / "t" / file.name).read_text())

        def points(flat):
            return np.array(flat).reshape(-1, 2) / 10 + at

        if key in survey.tiles:
            roads.extend(polygons(survey.bed(key)))
            if key not in SKIP:
                sidewalks.extend(polygons(survey.decode(key, 1)))
        for kind, rows in town.get("ground", {}).items():
            if kind in ("0", "2"):
                roads.extend(shape(r, at) for r in rows)
            elif kind in ("1", "6", "7", "8") and key not in SKIP:
                sidewalks.extend(shape(r, at) for r in rows)
        roads.extend(shape(r, at) for _, _, r in town.get("drives", ()))
        for _, row in town.get("track", ()):
            roads.append(geo.LineString(line(row, at)).buffer(1.65))
        paved = set(town.get("ways", ()))
        tails = {}
        for layer in survey.tiles.get(key, ()):
            paved.update(way for way, width in layer.get("ways", ()) if width)
            tails.update(layer.get("tails", {}))
        for row in data["r"]:
            kind = row[0]
            if kind in (1, 2, 3):
                arterials.append(geo.LineString(points(row[1:])))
            if kind in (6, 7, 8):
                continue
            way = way_id(row)
            if kind == 9 or way not in paved:
                for run in tails.get(str(way), [row[1:]]):
                    roads.append(geo.LineString(points(run)).buffer(WIDTHS[kind] / 2))
        for _, *row in data["b"] + town.get("houses", []):
            solids.append(geo.Polygon(points(row)))
        for kind, *row in data["a"]:
            if kind == 4:
                solids.append(geo.Polygon(points(row)))
        signs.extend(at + [x / 50, z / 50] for _, x, z, *_ in town.get("things", ()))
        signs.extend(at + np.array(town.get("trees", ())).reshape(-1, 4)[:, :2] / 10)
    cars = np.array(json.loads(Path("src/parking-bays.json").read_text()))[:, :2] / 100
    return sidewalks, geo.STRtree(arterials), [
        (geo.STRtree(roads), .95),
        (geo.STRtree(solids), .85),
        (geo.STRtree(geo.points(signs)), .85),
        (geo.STRtree(geo.points(cars)), 3.1),
        (geo.STRtree(walks), 1.25),
    ]


def parts(rows):
    pieces = geo.get_parts(rows)
    return pieces[geo.length(pieces) >= 11.5]


def runs(sidewalks):
    # Inset both sides of each strip. Clip the simplified chords back to
    # the safe interior, leaving room for the final eighth-metre rounding.
    shapes = np.array(sidewalks)
    shapes = shapes[geo.area(shapes) > 12]
    interior = geo.buffer(shapes, -.44, quad_segs=2)
    inner, owners = geo.get_parts(geo.buffer(shapes, -.65, quad_segs=2), return_index=True)
    rings, index = geo.get_rings(geo.simplify(inner, .29), return_index=True)
    coords, ids = geo.get_coordinates(rings, return_index=True)
    starts = np.flatnonzero((np.diff(ids) == 0) & (np.hypot(*np.diff(coords, axis=0).T) >= 11.5))
    lines = geo.linestrings(np.stack((coords[starts], coords[starts + 1]), axis=1))
    return parts(geo.intersection(lines, interior[owners[index[ids[starts]]]]))


def clear(lines, blockers):
    for index, gap in blockers:
        ids, other = index.query(lines, predicate="dwithin", distance=gap)
        if not len(ids):
            continue
        unique, lookup = np.unique(other, return_inverse=True)
        cuts = geo.buffer(index.geometries[unique], gap, quad_segs=5)
        for i, j in zip(ids, lookup):
            lines[i] = lines[i].difference(cuts[j])
        lines = parts(lines)
    return lines


def raised_walks():
    """Kerb-height routes on hand-built plans that replace the OSM streets."""
    def place(origin, angle, rows):
        c, s = cos(angle), sin(angle)
        return np.array(rows).reshape(-1, 2, 2) @ [[c, -s], [s, c]] + origin

    # King between Erb and William, then the level part of Public Square.
    king = place([1230, 1530], -pi / 12, [
        [-9, -145, -9, -113], [11.5, -146, 11.5, -113], [11.5, -108, 11.5, -84],
        [-8.5, -68, -8.5, -12], [11, -75, 11, -5],
        [-8, 15, -8, 51], [-8, 56, -8, 158], [-9.5, 163, -9.5, 216],
        [10, 8, 10, 20], [10, 29, 10, 78], [10, 92, 10, 126], [10, 141, 10, 204],
    ])
    square = place([1195.4, 1458.5], -pi / 2 - .268, [
        [-3, -36, 44, -36], [-3, -30, 28, -29],
        [3, -22, 40, -25], [-2, -18, 36, -18], [4, -8, 19, -8],
    ])
    # Keep to the paved strips around the Boardwalk lawns and splash pad.
    boardwalk = place([-2989.35, 2815.75], atan(.194), [
        [-61, -20, -61, 19], [-30, -36, -30, -8], [-30, 7, -30, 44],
        [-53, -33, -32, -33], [-49, 13, -32, 13],
    ])
    # University Shops Plaza, the lower Engineering approach and Phillip trail.
    plaza = [
        [419, 32.2, 443, 31.3], [446, 31.1, 470, 30.3], [482, 29.9, 508, 29.3],
        [510, 29.1, 535.5, 28.4], [537.25, 28.5, 551, 28.4],
        [480.125, 79.5, 480.125, 97], [565.75, 79, 577.625, 79],
        [561, 109.125, 575.75, 109.125], [536.75, 117.875, 556.5, 117.875],
        [599.125, 69, 600.25, 104], [614, 96, 615, 144],
    ]
    # The long shopfront at Breslau Commons faces its own paved apron.
    commons = [[10084.75, 3176, 10115.5, 3143.6]]
    centre = np.array([
        [1572, 160, 1598, 160.6], [1602, 160.55, 1617, 161.1],
        [1549, 188.7, 1586.5, 189], [1648, 188.15, 1677.2, 188.35],
        [1669, 161.125, 1687, 161.55],
    ] + plaza + commons).reshape(-1, 2, 2)
    return geo.linestrings(np.concatenate((king, square, boardwalk, centre)))


def divide(lines):
    lengths = geo.length(lines)
    count = np.maximum(1, np.rint(lengths / 24).astype(int))
    indices = np.repeat(np.arange(len(lines)), count)
    step = np.arange(len(indices)) - np.repeat(np.cumsum(count) - count, count)
    t = np.stack((step + .025, step + .975), axis=1) / count[indices, None]
    endpoints = geo.get_point(lines[:, None], [0, -1])
    coords = geo.get_coordinates(endpoints).reshape(-1, 2, 2)
    a, b = coords[indices, 0], coords[indices, 1]
    points = a[:, None] + (b - a)[:, None] * t[:, :, None]
    segments = geo.linestrings(np.rint(points * UNIT) / UNIT)
    return segments[(geo.length(segments) >= 11) & (geo.length(segments) <= 48)]


def select(lines):
    # Keep one route per strip, taking the longest uninterrupted runs first.
    lines = lines[np.argsort(-geo.length(lines), kind="stable")]
    index = geo.STRtree(lines)
    occupied = np.zeros(len(lines), dtype=bool)
    for i, path in enumerate(lines):
        if not occupied[i]:
            occupied[index.query(path, predicate="dwithin", distance=1.05)] = True
            yield np.array(path.coords)


def main():
    sidewalks, arterials, blockers = surfaces()
    candidates = runs(sidewalks)
    # Cover side streets too in the university, Uptown and downtown districts.
    core = geo.union_all([
        geo.box(640, -600, 2400, 1830), geo.box(2030, 3130, 3610, 4480),
        geo.box(-3240, 2190, -2750, 3210), geo.box(2240, -2390, 2880, -1820),
        geo.box(-3590, 1090, -3160, 1420), geo.box(-2140, -860, -1520, -390),
    ])
    near, _ = arterials.query(candidates, predicate="dwithin", distance=38)
    wanted = geo.intersects(core, candidates)
    wanted[near] = True
    candidates = clear(candidates[wanted], blockers)
    # The hand-built sites replace the base streets and building outlines.
    curated = clear(raised_walks(), blockers[2:])
    routes = divide(np.concatenate((curated, candidates)))
    result = defaultdict(list)
    for points in select(routes):
        key = key_of(*points[0])
        result[key].extend(np.rint((points - origin(key)) * UNIT).astype(int).ravel().tolist())
    OUTPUT.write_text(json.dumps(result, separators=(",", ":"), sort_keys=True) + "\n")
    print(f"{sum(len(v) for v in result.values()) // 4} routes in {len(result)} tiles, {OUTPUT.stat().st_size} bytes")


if __name__ == "__main__":
    main()
