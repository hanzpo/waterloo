"""What already exists: modelled places, surveyed streets and buildings."""

import json
from functools import lru_cache
from pathlib import Path as File

import numpy as np
import shapely as geo

from shapes import GRID, TILE, combine, meet, solid

TOWN, CITY = File(".refs/town"), File("public/city")


def origin(key):
    return np.array([int(v) * TILE for v in key.split("_")], dtype=float)


def key_of(x, z):
    return f"{int(np.floor(x / TILE))}_{int(np.floor(z / TILE))}"


def neighbours(key, reach=1):
    i, j = (int(v) for v in key.split("_"))
    return [f"{i + a}_{j + b}" for a in range(-reach, reach + 1) for b in range(-reach, reach + 1)]


def box(key, margin=0):
    x, z = origin(key)
    return geo.box(x - margin, z - margin, x + TILE + margin, z + TILE + margin)


def campus(half):
    """The rectangle that the base tiles leave to the modelled campus."""
    a, b = half
    corners = [((.894 * u - .447 * v), (.447 * u + .894 * v)) for u, v in ((-a, -b), (a, -b), (a, b), (-a, b))]
    return geo.Polygon(corners)


class Hand:
    """The 2 m cells that modelled places use."""

    def __init__(self):
        head = json.loads((TOWN / "hand.json").read_text())
        self.x, self.z, self.size = head["x"], head["z"], head["size"]
        self.grid = np.fromfile(TOWN / "hand.bin", np.uint8).reshape(head["deep"], head["wide"])

    def at(self, x, z, r=0, bits=3):
        i, j = int((x - self.x) // self.size), int((z - self.z) // self.size)
        n = int(np.ceil(r / self.size))
        return bool((self.grid[max(0, j - n):max(0, j + n + 1), max(0, i - n):max(0, i + n + 1)] & bits).any())

    def shape(self, region, bits=3):
        """The cells in a region: 1 is any object, 2 is ground."""
        x0, z0, x1, z1 = region.bounds
        i0, i1 = max(0, int((x0 - self.x) // self.size)), int((x1 - self.x) // self.size) + 1
        j0, j1 = max(0, int((z0 - self.z) // self.size)), int((z1 - self.z) // self.size) + 1
        boxes = []
        for j in range(j0, min(j1, self.grid.shape[0])):
            row = self.grid[j, i0:i1] & bits > 0
            if not row.any():
                continue
            edge = np.flatnonzero(np.diff(np.r_[False, row, False]))
            z = self.z + j * self.size
            for a, b in zip(edge[::2], edge[1::2]):
                boxes.append(geo.box(self.x + (i0 + a) * self.size, z, self.x + (i0 + b) * self.size, z + self.size))
        return geo.union_all(boxes) if boxes else geo.Polygon()


class Survey:
    """The surveyed streets. Their surfaces win wherever they exist."""

    def __init__(self):
        self.tiles, self.claims, self.layers = {}, {}, {}
        for folder in ("streets", "conestoga"):
            for file in sorted((CITY / folder).glob("*.json")):
                data = json.loads(file.read_text())
                self.tiles.setdefault(file.stem, []).append(data)
                claims = self.claims.setdefault(file.stem, set())
                claims.update(way for way, width in data.get("ways", ()) if width)
                claims.update(int(way) for way in data.get("tails", {}))

    def decode(self, key, layer):
        x, z = origin(key)
        shapes = []
        for data in self.tiles.get(key, ()):
            if layer >= len(data["surfaces"]):
                continue
            for poly in data["surfaces"][layer]:
                rings = poly if isinstance(poly[0], list) else [poly]
                rings = [np.array(r).reshape(-1, 2) * GRID + [x, z] for r in rings]
                shape = geo.Polygon(rings[0], rings[1:])
                shapes.append(shape if shape.is_valid else solid(shape.buffer(0)))
        return combine(shapes)

    def yellow(self, key):
        """The yellow paint of a tile, in the order that the game joins its files."""
        return [poly for data in self.tiles.get(key, ()) if len(data["surfaces"]) > 5 for poly in data["surfaces"][5]]

    @lru_cache(None)
    def bed(self, key):
        return combine([self.decode(key, i) for i in (0, 2, 3)])

    @lru_cache(None)
    def paved(self, key):
        count = max((len(d["surfaces"]) for d in self.tiles.get(key, ())), default=0)
        return combine([self.decode(key, i) for i in range(count)])

    def around(self, key, name="paved"):
        shapes = [getattr(self, name)(k) for k in neighbours(key) if k in self.tiles]
        return meet(combine(shapes), box(key, 60)) if shapes else geo.Polygon()

    def width(self, spot, forward):
        """How far the surveyed asphalt reaches to each side of a spot."""
        shape = self.bed(key_of(*spot)) if key_of(*spot) in self.tiles else None
        if shape is None or shape.is_empty:
            return None
        side = np.array([-forward[1], forward[0]])
        cut = geo.intersection(shape, geo.LineString([spot - side * 16, spot + side * 16]))
        for part in geo.get_parts(cut):
            if part.geom_type == "LineString" and part.distance(geo.Point(spot)) < .3:
                a, b = sorted(float((np.array(p) - spot) @ side) for p in (part.coords[0], part.coords[-1]))
                if 2.5 < b - a < 26:
                    return max(1.2, -a), max(1.2, b)
        return None


def rings(points):
    """Split the corner list of an area at its separators."""
    out, ring = [], []
    for p in points:
        if p[0] is None:
            out.append(ring)
            ring = []
        else:
            ring.append(p)
    out.append(ring)
    return out


def area(item):
    outer, *holes = rings(item["p"])
    if len(outer) < 4:
        return geo.Polygon()
    shape = geo.Polygon(outer, [h for h in holes if len(h) > 3])
    return shape if shape.is_valid else solid(shape.buffer(0))


def removed(key, tile):
    """The ground that modelled sites took out of the base layer."""
    raw = json.loads((CITY / "t" / (key + ".json")).read_text())
    kept = {tuple(row) for row in tile["a"]}
    x, z = origin(key)
    gone = []
    for row in raw["a"]:
        if tuple(row) not in kept:
            shape = geo.Polygon(np.array(row[1:]).reshape(-1, 2) / 10 + [x, z]).buffer(0)
            gone.append((row[0], shape))
    return gone
