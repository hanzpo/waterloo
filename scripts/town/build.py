"""Compile the town from OpenStreetMap, city open data and rules.

Run from the repository root, after scripts/city.ts, scripts/town-source.ts
and scripts/town-hand.ts. AGENTS.md lists the steps.
"""

from collections import defaultdict
import hashlib
import json
import multiprocessing
from pathlib import Path as File
import sys
from time import time

import numpy as np
import shapely as geo

import opendata
from homes import Homes, is_house
from network import Network
from paint import Paint
from pave import TRAIL, WALK, Ground, walkable
from place import Hand, Survey, area, campus, key_of, origin, removed
from shapes import combine, lines, minus, polygons
import tile as tiles
from things import Things

# The widths of the plain ribbons in src/city-plan.ts.
RIBBON = (14, 11, 9, 8, 7, 4.5)
USES = {"SINGLE/SEMI/DUPLEX": "house", "TOWNHOUSE": "row", "MULTIPLE": "flats", "SHED": "shed", "GARAGE": "garage",
        "ADU": "house", "COMMERCIAL": None}
TOWN, OUT = File(".refs/town"), File("public/city/town")


class Town:
    def __init__(self):
        self.source = json.loads((TOWN / "tiles.json").read_text())
        self.tiles = self.source["tiles"]
        self.hand, self.survey = Hand(), Survey()
        self.campus = campus(self.source["campus"])
        geo.prepare(self.campus)
        self.load_buildings()
        self.load_areas()
        self.load_sidewalks()
        self.net = Network(self.tiles, self.survey.claims, self.urban)
        self.fit_survey()
        self.service_lines = [geo.LineString(points) for _, _, points, _, _ in self.net.service]
        self.service_index = geo.STRtree(self.service_lines)
        self.load_rails()
        self.painted = self.centre_lines()
        self.paint = Paint(self.net, [(line, tags.get("railway") == "light_rail") for line, tags, _ in self.rails], self.centred)
        self.ground = Ground(self)
        self.homes = Homes(self)
        self.things = Things(self)
        self.paint.index_tiles()
        self.paved()

    def paved(self):
        """The rows of each tile that the town paves in place of a plain ribbon."""
        self.paved_rows = {}
        for group in (self.net.streets, self.net.service, self.net.walks):
            for _, tags, points, pieces, runs in group:
                if group is self.net.walks and not walkable(tags):
                    continue
                for key, row, a, b in pieces:
                    if (a, b) in runs and row in self.net.alive[key] and row not in self.survey.claims.get(key, ()):
                        self.paved_rows.setdefault(key, set()).add(row)
        # The game lays a plain asphalt ribbon for every other road, and it
        # may reach into the next tile.
        self.ribbons = []
        for key, tile in self.tiles.items():
            at = origin(key)
            skip = self.paved_rows.get(key, set()) | set(self.survey.claims.get(key, ()))
            tails = {}
            for data in self.survey.tiles.get(key, ()):
                for way, runs in data.get("tails", {}).items():
                    tails.setdefault(int(way), []).extend(runs)
            for row in tile["r"]:
                if row[1] > 5 or row[0] in self.paved_rows.get(key, ()):
                    continue
                runs = tails.get(row[0], [] if row[0] in skip else [row[2:]])
                for run in runs:
                    line = geo.LineString(np.array(run).reshape(-1, 2) / 10 + at)
                    self.ribbons.append(line.buffer(RIBBON[row[1]] / 2 + .3, quad_segs=2))
        self.ribbon_index = geo.STRtree(self.ribbons)
        self.lots_in = {}
        for i, lot in enumerate(self.lots):
            c = lot.centroid
            self.lots_in.setdefault(key_of(c.x, c.y), []).append(i)

    def load_buildings(self):
        items = json.loads((TOWN / "buildings.json").read_text())
        alive = {key: {row[0] for row in tile["b"]} for key, tile in self.tiles.items()}
        shapes = []
        for item in items:
            shape = geo.Polygon(item["p"])
            shapes.append(shape if shape.is_valid else geo.convex_hull(shape))
        tags = [item["t"] for item in items]
        rows = [item["ids"][0] for item in items]
        living = [row in alive[key] for key, row, *_ in rows]
        self.homes_known, self.houses = defaultdict(dict), defaultdict(list)
        self.city_buildings(shapes, tags, rows, living)
        self.buildings = np.array(shapes)
        self.building_tags, self.building_alive = tags, living
        self.building_index = geo.STRtree(self.buildings)

    def city_buildings(self, shapes, tags, rows, living):
        """Storeys and uses from Kitchener, and the buildings that the map lacks."""
        index = geo.STRtree(shapes)
        known = len(shapes)
        added = 0
        for info, ring in opendata.features("kitchener-buildings"):
            if len(ring) < 4 or info["STATUS"] != "ACTIVE":
                continue
            shape = geo.Polygon(ring)
            if not shape.is_valid or shape.area < 12:
                continue
            group, part = info["CATEGORY"] or "", info["SUBCATEGORY"] or ""
            floors = int(info["STORIES"] or 1)
            use = USES.get(part) or ("plant" if group == "INDUSTRIAL" and shape.area > 300 else None)
            best, share = None, 0
            covered = 0
            for i in index.query(shape, predicate="intersects"):
                both = shapes[i].intersection(shape).area
                covered += both
                if both / shapes[i].area > share:
                    best, share = i, both / shapes[i].area
            if best is not None and share > .6:
                key, row = rows[best][:2]
                osm = tags[best]
                hint = {}
                if use and osm.get("building") in ("yes", "residential", "house", "detached"):
                    hint["use"] = use
                if "building:levels" not in osm and 1 <= floors <= 3 and shape.area < 460:
                    hint["floors"] = floors
                if hint and living[best]:
                    self.homes_known[key][row] = hint
                continue
            c = shape.centroid
            key = key_of(c.x, c.y)
            if covered > .04 * shape.area or key not in self.tiles or self.hand.at(c.x, c.y, 6) or \
                    self.survey.around(key).intersects(shape):
                continue
            small = part in ("SHED", "GARAGE")
            height = 2.9 if small else max(1, floors) * 3 + (2 if shape.area < 300 else 1)
            x, z = (int(v) * 400 for v in key.split("_"))
            outline = shape.simplify(.12).exterior.coords[:-1]
            row = [round(height, 1)]
            for px, pz in outline:
                row += [round((px - x) * 10), round((pz - z) * 10)]
            self.houses[key].append(row)
            shapes.append(shape)
            tags.append({"building": "garage" if small else "house" if use == "house" else part.lower() or "yes"})
            living.append(True)
            added += 1
        print(added, "buildings from Kitchener,", sum(map(len, self.homes_known.values())), "known uses or storeys")

    def load_areas(self):
        self.areas = []
        for item in json.loads((TOWN / "areas.json").read_text()):
            if "highway" in item["t"] and item["t"]["highway"] not in ("pedestrian", "footway"):
                continue
            shape = area(item)
            if not shape.is_empty and shape.area > 4:
                self.areas.append((item["t"], shape))
        self.area_index = geo.STRtree([s for _, s in self.areas])
        lots = [s for t, s in self.areas if t.get("amenity") == "parking" and
                t.get("parking") not in ("underground", "multi-storey")]
        # Modelled sites lay their own car parks.
        gone = [shape for key, tile in self.tiles.items() if tile["changed"]["a"] > 0
                for kind, shape in removed(key, tile) if kind == 3]
        gone = combine([self.campus, *gone])
        self.lots = [p for lot in lots for p in polygons(minus(lot, gone) if lot.intersects(gone) else lot) if p.area > 30]
        self.lot_index = geo.STRtree(self.lots)

    def load_sidewalks(self):
        self.sidewalks = []
        for info, line in opendata.features("waterloo-sidewalks"):
            if info["STATUS"] == "Active" and len(line) > 1:
                self.sidewalks += [(q, 1.6, WALK) for q in lines(geo.LineString(line).difference(self.campus))]
        for info, line in opendata.features("kitchener-sidewalks"):
            if info["STATUS"] == "ACTIVE" and len(line) > 1:
                wide = info["WIDTH_M"] or 1.5
                kind = TRAIL if "ASPHALT" in (info["SURFACE_MATERIAL"] or "") else WALK
                self.sidewalks += [(q, min(4, max(1.5, wide)), kind)
                                   for q in lines(geo.LineString(line).difference(self.campus))]
        self.sidewalk_index = geo.STRtree([line for line, _, _ in self.sidewalks])

    def load_rails(self):
        alive = {key: {row[0] for row in tile["r"]} for key, tile in self.tiles.items()}
        fixed = set(self.source["tracks"])
        self.rails = []
        for item in json.loads((TOWN / "rails.json").read_text()):
            points = np.array(item["p"])
            runs = [(a, b) for key, row, a, b in item["ids"] if row in alive[key] and row not in fixed]
            if item["t"].get("tunnel") == "yes":
                continue
            self.rails.append((geo.LineString(points), item["t"], runs))

    def urban(self, points):
        """Streets have kerbs where there are houses or sidewalks beside them."""
        line = geo.LineString(points)
        if len(self.sidewalk_index.query(line, predicate="dwithin", distance=14)):
            return True
        near = self.building_index.query(line, predicate="dwithin", distance=38)
        return len(near) > max(2, line.length / 45)

    def room(self, spot):
        """The free radius around a point before a building is in the way."""
        near = self.building_index.query(spot, predicate="dwithin", distance=20)
        return min((self.buildings[i].distance(spot) for i in near), default=20) - 3.5

    def lanes_near(self, spot, distance):
        return len(self.service_index.query(spot, predicate="dwithin", distance=distance)) > 0

    def serves_home(self, points):
        for p in (points[0], points[-1]):
            for i in self.building_index.query(geo.Point(p), predicate="dwithin", distance=7):
                if is_house(self.building_tags[i], self.buildings[i].area):
                    return True
        return False

    def centre_lines(self):
        """The length of centre line that Kitchener has surveyed beside each street."""
        painted = {}
        marks = [geo.LineString(line) for info, line in opendata.features("kitchener-markings")
                 if info["CATEGORY"] == "CENTRE LINE" and len(line) > 1]
        index = geo.STRtree(marks)
        self.kitchener = geo.union_all([m.envelope for m in marks]).convex_hull
        for edge in self.net.all:
            line = geo.LineString(edge.path.points)
            near = index.query(line, predicate="dwithin", distance=4)
            zone = line.buffer(4, cap_style="flat")
            total = sum(marks[i].intersection(zone).length for i in near)
            painted[id(edge)] = total / max(line.length, 1)
        return painted

    def centred(self, edge):
        p = edge.profile
        if p.oneway or p.lanes < 2 or not p.marked:
            return False
        share = self.painted.get(id(edge), 0)
        if p.lanes > 2 or p.kind <= 2 or share > .45 and edge.path.length > 12:
            return True
        if p.kind == 4:
            return bool(p.cycle_left or p.cycle_right)
        return edge.tags["highway"].startswith("tertiary") or p.speed >= 50

    def fit_survey(self):
        """Match the width of the surveyed streets where they begin."""
        fitted = 0
        for edge in self.net.all:
            for end in (0, 1):
                if edge.join[end] != "survey":
                    continue
                spot = edge.path.point(0 if end == 0 else edge.path.length)
                out = -edge.away(end) * .8
                wide = self.survey.width(spot + out, edge.path.forward(0 if end == 0 else edge.path.length))
                edge.join[end] = wide
                fitted += wide is not None
        print(fitted, "joins to the survey")


def compile_tile(key):
    return key, tiles.build(TOWN_DATA, key)


def main():
    global TOWN_DATA
    start = time()
    TOWN_DATA = Town()
    print("rules", round(time() - start), "s")
    keys = sys.argv[1:] or sorted(TOWN_DATA.tiles)
    OUT.mkdir(parents=True, exist_ok=True)
    total = 0
    with multiprocessing.get_context("fork").Pool(6) as pool:
        done = []
        for key, data in pool.imap_unordered(compile_tile, keys, chunksize=4):
            text = json.dumps(data, separators=(",", ":"))
            total += len(text)
            (OUT / (key + ".json")).write_text(text + "\n")
            done.append(key)
    digest = hashlib.sha1()
    for file in sorted(OUT.glob("*.json")):
        digest.update(file.read_bytes())
    index = json.loads((OUT.parent / "index.json").read_text())
    index["town"] = digest.hexdigest()[:8]
    (OUT.parent / "index.json").write_text(json.dumps(index, separators=(",", ":")) + "\n")
    if not sys.argv[1:]:
        for old in OUT.glob("*.json"):
            if old.stem not in done:
                old.unlink()
    print(len(done), "tiles,", round(total / 1e6, 1), "MB in", round(time() - start), "s")


if __name__ == "__main__":
    main()
