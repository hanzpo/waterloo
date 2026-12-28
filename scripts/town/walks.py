"""Align the straight pedestrian routes with the finished town and surveyed streets."""

import json

import numpy as np
import shapely as geo

from audit import shape
from build import RIBBON
from network import SKIP
from place import CITY, TOWN, Survey, key_of, origin
from shapes import lines

# A walker can step aside by 80 cm to let the player pass.
CLEAR = .85


def surfaces(data, unit):
    survey = Survey()
    # The east-side poles in the middle of the Weber sidewalk belong to
    # weber-utilities.ts, so they are absent from the town furniture list.
    obstacles = [geo.Point(x, z) for x, z in ((2051.9, -526.3), (2063.6, -298.2), (2065.5, -258.5))]
    streets, walks = [], []
    for key, tile in json.loads((TOWN / "tiles.json").read_text())["tiles"].items():
        at = origin(key)
        town = json.loads((CITY / "town" / (key + ".json")).read_text())
        for kind, rows in town.get("ground", {}).items():
            if kind in ("0", "2"):
                streets.extend(shape(row, at) for row in rows)
            elif kind in ("1", "6", "7", "8"):
                walks.extend(shape(row, at) for row in rows)

        # Include plain roads and their tails beyond a surveyed intersection.
        if key not in SKIP:
            paved = set(town["ways"]).union(survey.claims.get(key, ()))
            tails = {}
            for layer in survey.tiles.get(key, ()):
                tails.update(layer.get("tails", {}))
            for way, kind, *flat in tile["r"]:
                if kind >= len(RIBBON):
                    continue
                for run in tails.get(str(way), [] if way in paved else [flat]):
                    axis = geo.LineString(np.array(run).reshape(-1, 2) / 10 + at)
                    streets.append(axis.buffer(RIBBON[kind] / 2, cap_style="flat"))
        for _, _, *flat in tile["b"]:
            obstacles.append(geo.Polygon(np.array(flat).reshape(-1, 2) / 10 + at))
        for kind, *flat in tile["a"]:
            if kind == 4:
                obstacles.append(geo.Polygon(np.array(flat).reshape(-1, 2) / 10 + at))
        for _, x, z, *_ in town.get("things", ()):
            obstacles.append(geo.Point(at + [x / 50, z / 50]))
        for x, z, *_ in np.array(town.get("trees", ())).reshape(-1, 4):
            obstacles.append(geo.Point(at + [x / 10, z / 10]))
    for key, (_, scooters, cars) in data.items():
        for values, radius in ((scooters, .6), (cars, 2.3)):
            for x, z, _ in np.array(values).reshape(-1, 3):
                obstacles.append(geo.Point(origin(key) + [x / unit, z / unit]).buffer(radius))
    for key in survey.tiles:
        streets.append(survey.bed(key))
        walks.append(survey.decode(key, 1))
    return geo.STRtree(streets), geo.STRtree(walks), geo.STRtree(obstacles)


def near(index, path, gap):
    return index.query(path, predicate="dwithin", distance=gap)


def relocation(path, streets, walks, obstacles, unit):
    """Try parallel lanes, clipping both ends to continuous pavement."""
    nearby = near(walks, path, 10)
    if len(nearby):
        pavement = geo.union_all(walks.geometries[nearby]).intersection(path.buffer(11))
        offsets = np.arange(-25, 26) * .4
    else:
        # On streets without a sidewalk, follow the grass verge outside the curb.
        pavement = path.buffer(2.5)
        offsets = np.arange(-4, 5) * .5
    traffic = geo.union_all(streets.geometries[near(streets, path, 12)]).intersection(path.buffer(13))
    free = pavement.buffer(-.34).difference(traffic.buffer(CLEAR + .1))
    for i in near(obstacles, free, .72):
        free = free.difference(obstacles.geometries[i].buffer(.72))
    if free.is_empty:
        return
    points = np.array(path.coords)
    dx, dz = (points[1] - points[0]) / path.length
    candidates = geo.linestrings(points + offsets[:, None, None] * [-dz, dx])
    best, score = None, -np.inf
    for shift, clipped in zip(offsets, geo.intersection(candidates, free)):
        for piece in lines(clipped):
            value = piece.length - .6 * abs(shift)
            if piece.length < 10.5 or value <= score:
                continue
            lane = geo.LineString(np.round(np.array(piece.coords)[[0, -1]] * unit) / unit)
            if not pavement.covers(lane) or len(near(streets, lane, CLEAR)) or len(near(obstacles, lane, .62)):
                continue
            best, score = lane, value
    return best


def align_walks(data, unit):
    streets, walks, obstacles = surfaces(data, unit)
    fixed, skipped = 0, 0
    updated = {key: [] for key in data}
    for key, (rows, *_) in data.items():
        at = origin(key)
        for row in np.array(rows).reshape(-1, 2, 2):
            path = geo.LineString(row / unit + at)
            if not len(near(streets, path, CLEAR)) and not len(near(obstacles, path, .45)):
                updated[key].extend(row.ravel().tolist())
                continue
            lane = relocation(path, streets, walks, obstacles, unit)
            if lane is None or key_of(*lane.coords[0]) not in data:
                skipped += 1
                continue
            owner = key_of(*lane.coords[0])
            updated[owner].extend(np.rint((np.array(lane.coords) - origin(owner)) * unit).astype(int).ravel().tolist())
            fixed += 1
    for key, paths in updated.items():
        data[key][0] = paths
    print(f"Realigned {fixed} walks, omitted {skipped} without a clear route")
