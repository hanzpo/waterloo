"""Small geometry helpers. Distances are in metres, +x is right and +z is down."""

from math import hypot

import numpy as np
import shapely as geo

GRID = .02
TILE = 400


def parts(shape, kind):
    if shape is None or shape.is_empty:
        return
    if shape.geom_type == kind:
        yield shape
    elif hasattr(shape, "geoms"):
        for part in shape.geoms:
            yield from parts(part, kind)


def polygons(shape):
    return list(parts(shape, "Polygon"))


def lines(shape):
    if shape is None or shape.is_empty:
        return []
    if shape.geom_type == "MultiLineString":
        shape = geo.line_merge(shape)
    return [q for q in parts(shape, "LineString") if q.length > 0]


def combine(shapes):
    shapes = [valid(s) for s in shapes if s is not None and not s.is_empty]
    return geo.union_all(shapes, grid_size=GRID) if shapes else geo.Polygon()


def clean(shape):
    shape = valid(shape)
    try:
        return geo.set_precision(shape, GRID)
    except geo.errors.GEOSException:
        return geo.set_precision(shape.buffer(.001), GRID)


def solid(shape):
    """Only the areas of a mixed result."""
    found = polygons(shape)
    if not found:
        return geo.Polygon()
    found = geo.multipolygons(found)
    return found if found.is_valid else found.buffer(0)


def minus(a, b):
    return solid(geo.difference(valid(a), valid(b), grid_size=GRID))


def plus(a, b):
    return solid(geo.union(valid(a), valid(b), grid_size=GRID))


def meet(a, b):
    return solid(geo.intersection(valid(a), valid(b), grid_size=GRID))


def valid(shape):
    """Only areas, and only areas that do not cross themselves."""
    if not shape.geom_type.endswith("Polygon"):
        shape = solid(shape)
    return shape if shape.is_valid else shape.buffer(0)


def opened(shape, r):
    return shape.buffer(-r, join_style="mitre").buffer(r, join_style="mitre")


def curved(points):
    """Round the bends that the map draws as corners, by less than a metre."""
    points = np.asarray(points, dtype=float)
    out = [points[0]]
    for a, b, c in zip(points, points[1:], points[2:]):
        u, v = b - a, c - b
        p, q = hypot(*u), hypot(*v)
        if min(p, q) < 1:
            out.append(b)
            continue
        u, v = u / p, v / q
        bend = float(np.arccos(np.clip(u @ v, -1, 1)))
        if not .05 < bend < .75:
            out.append(b)
            continue
        t = min(.46 * p, .46 * q, 1.8 / np.sin(bend / 2) * .9)
        start, end = b - u * t, b + v * t
        for k in np.linspace(0, 1, max(3, int(bend / .07) + 2)):
            out.append(start * (1 - k) ** 2 + b * 2 * k * (1 - k) + end * k ** 2)
    out.append(points[-1])
    return np.array(out)


class Path:
    """A polyline with distances along it."""

    def __init__(self, points):
        points = np.asarray(points, dtype=float)
        keep = np.r_[True, np.hypot(*np.diff(points, axis=0).T) > .01]
        self.points = points[keep]
        steps = np.hypot(*np.diff(self.points, axis=0).T)
        self.at = np.r_[0, np.cumsum(steps)]
        self.length = float(self.at[-1])

    def point(self, s):
        return np.array([np.interp(s, self.at, self.points[:, 0]), np.interp(s, self.at, self.points[:, 1])])

    def forward(self, s, reach=.6):
        a, b = self.point(max(0, s - reach)), self.point(min(self.length, s + reach))
        d = b - a
        return d / max(hypot(*d), 1e-9)

    def locate(self, spot):
        """The distance along the path and the offset to its right of a spot."""
        a, b = self.points[:-1], self.points[1:]
        d = b - a
        t = np.clip(((spot - a) * d).sum(1) / np.maximum((d * d).sum(1), 1e-12), 0, 1)
        near = a + d * t[:, None]
        gap = np.hypot(*(near - spot).T)
        i = int(gap.argmin())
        side = d[i, 0] * (spot[1] - a[i, 1]) - d[i, 1] * (spot[0] - a[i, 0])
        return self.at[i] + t[i] * hypot(*d[i]), gap[i] * (1 if side > 0 else -1)

    def stations(self, a=0, b=None, step=9):
        b = self.length if b is None else b
        if b - a < .01:
            return np.array([])
        inner = self.at[(self.at > a + .05) & (self.at < b - .05)]
        marks = np.r_[a, inner, b]
        extra = [np.linspace(p, q, int((q - p) // step) + 2)[1:-1] for p, q in zip(marks, marks[1:]) if q - p > step]
        return np.sort(np.concatenate([marks, *extra]))

    def normals(self, stations):
        """Unit vectors to the right, longer at a bend so that offsets stay parallel."""
        seg = np.diff(self.points, axis=0)
        seg /= np.hypot(*seg.T)[:, None]
        i = np.searchsorted(self.at, stations - 1e-6, side="right") - 1
        j = np.searchsorted(self.at, stations + 1e-6, side="right") - 1
        u, v = seg[np.clip(i, 0, len(seg) - 1)], seg[np.clip(j, 0, len(seg) - 1)]
        d = u + v
        size = np.hypot(*d.T)
        d = np.where(size[:, None] > .3, d / np.maximum(size, 1e-9)[:, None], v)
        stretch = 1 / np.clip((d * v).sum(1), .62, 1)
        return np.column_stack((-d[:, 1], d[:, 0])) * stretch[:, None]

    def shifted(self, stations, offset):
        base = np.column_stack((np.interp(stations, self.at, self.points[:, 0]),
                                np.interp(stations, self.at, self.points[:, 1])))
        return base + self.normals(stations) * np.broadcast_to(offset, stations.shape)[:, None]


def ribbon(left, right):
    """The strip between two lines with the same number of points."""
    ring = geo.Polygon(np.vstack((left, right[::-1])))
    if ring.is_valid:
        return ring
    quads = []
    for i in range(len(left) - 1):
        quad = geo.Polygon([left[i], left[i + 1], right[i + 1], right[i]])
        quads.append(quad if quad.is_valid else quad.convex_hull)
    return geo.union_all(quads)


def strip(line, width, cap="flat"):
    return line.buffer(width / 2, cap_style=cap, join_style="mitre", mitre_limit=1.6, quad_segs=3)


def bar(centre, along, length, width):
    """A painted block with its long side on `along`."""
    side = np.array([-along[1], along[0]]) * width / 2
    end = along * length / 2
    return geo.Polygon([centre - end - side, centre + end - side, centre + end + side, centre - end + side])
