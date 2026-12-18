"""Paint stalls in the mapped car parks."""

from math import atan2, hypot

import numpy as np
import shapely as geo

from shapes import Path, parts, polygons, solid, strip

PITCH, DEPTH = 2.7, 5.4


def quads(start, step, count, out):
    """The outlines of a row of stalls as one array of shapes."""
    i = np.arange(count)[:, None]
    a = start + step * i
    b = a + step
    return geo.polygons(np.stack([a, b, b + out, a + out], axis=1))


class Row:
    def __init__(self, start, step, count, out):
        self.start, self.step, self.count, self.out = start, step, count, out


def fill(rows, free, lanes, taken):
    """Keep the stalls that fit, in runs of at least two."""
    kept = []
    inner = free.buffer(.12)
    geo.prepare(inner)
    for row in rows:
        shapes = quads(row.start, row.step, row.count, row.out)
        ok = geo.covers(inner, shapes)
        if lanes is not None:
            ok &= ~geo.intersects(lanes, geo.buffer(shapes, -.2))
        if taken:
            tree = geo.STRtree(taken)
            hit = tree.query(geo.buffer(shapes, -.15), predicate="intersects")[0]
            ok[np.unique(hit)] = False
        edge = np.flatnonzero(np.diff(np.r_[False, ok, False]))
        for a, b in zip(edge[::2], edge[1::2]):
            if b - a < 2:
                continue
            kept.append(Row(row.start + row.step * a, row.step, int(b - a), row.out))
            taken.extend(shapes[a:b])
    return kept


def along(a, b, offset, side, depth=DEPTH, pitch=PITCH):
    """Stalls beside a straight lane, nose away from it."""
    d = b - a
    length = hypot(*d)
    f = d / length
    n = np.array([-f[1], f[0]]) * side
    count = int(length // pitch)
    if count < 1:
        return None
    slack = (length - count * pitch) / 2
    return Row(a + f * slack + n * offset, f * pitch, count, n * depth)


def stalls(lot, free, aisles, cross):
    """Rows along each aisle of a lot, or along its long sides when it has none."""
    rows, taken = [], []
    bands = [strip(line, wide - .3) for line, wide in aisles + cross]
    lanes = geo.union_all(bands) if bands else None
    if lanes is not None:
        geo.prepare(lanes)
    segments = []
    for line, wide in aisles:
        points = np.array(line.simplify(.7).coords)
        for a, b in zip(points, points[1:]):
            if hypot(*(b - a)) >= 5:
                segments.append((hypot(*(b - a)), a, b, wide))
    segments.sort(key=lambda s: -s[0])
    for _, a, b, wide in segments:
        for side in (1, -1):
            row = along(a, b, wide / 2, side)
            if row:
                rows += fill([row], free, lanes, taken)
    if rows:
        return rows
    box = geo.minimum_rotated_rectangle(lot)
    if box.geom_type != "Polygon":
        return []
    c = np.array(box.exterior.coords)[:4]
    if hypot(*(c[1] - c[0])) < hypot(*(c[2] - c[1])):
        c = np.roll(c, -1, axis=0)
    # c0 to c1 is a long side, and `across` leads to the other one.
    across = c[3] - c[0]
    wide, long = hypot(*across), hypot(*(c[1] - c[0]))
    if wide < 2 or long < 5:
        return []
    n = across / wide
    f = (c[1] - c[0]) / long
    side = 1 if np.array([-f[1], f[0]]) @ n > 0 else -1
    if wide < 4.4:
        row = along(c[0], c[1], max(0, (wide - 2.4) / 2), side, min(wide, 2.4), 6.4)
        return fill([row], free.buffer(.4), lanes, taken) if row else []
    if wide < 11:
        # One row, with its back to the side that the lane does not use.
        near = [(line, w) for line, w in cross]
        flip = False
        if near:
            middle = geo.union_all([line for line, _ in near])
            first = geo.LineString([c[0], c[1]]).distance(middle)
            last = geo.LineString([c[3], c[2]]).distance(middle)
            flip = first > last
        gap = max(0, wide - DEPTH)
        row = along(c[0], c[1], 0 if flip else gap, side, min(DEPTH, wide))
        return fill([row], free.buffer(.35), lanes, taken) if row else []
    plans = []
    module = DEPTH * 2 + 6.4
    offsets = []
    if wide < module:
        offsets = [(0, DEPTH)]
    else:
        n_modules = max(1, int(wide // module))
        gap = wide / n_modules
        for m in range(n_modules):
            offsets += [(m * gap, DEPTH), ((m + 1) * gap - DEPTH, DEPTH)]
    for at, depth in offsets:
        row = along(c[0], c[1], at, side, depth)
        if row:
            plans.append(row)
    return fill(plans, free.buffer(.35), lanes, taken)
