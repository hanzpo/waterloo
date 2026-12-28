"""Move the parked cars of the outer town into the painted stalls.

Run it after scripts/town/build.py, then run node scripts/parking-bays.ts.
The number and the order of the cars stay the same, because they are the IDs
that the game server knows.
"""

import argparse
import json
from math import atan2, hypot
from pathlib import Path as File

import numpy as np
import shapely as geo

from place import Hand, key_of, neighbours, origin
from walks import align_walks

DATA, TOWN = File("src/city-population.json"), File("public/city/town")
UNIT = 8
APART = 5.2


def stalls(key):
    file = TOWN / (key + ".json")
    if not file.exists():
        return
    at = origin(key)
    for sx, sz, ax, az, bx, bz, count in json.loads(file.read_text()).get("stalls", ()):
        start, step, out = at + [sx / 100, sz / 100], np.array([ax, az]) / 100, np.array([bx, bz]) / 100
        depth = hypot(*out)
        if depth < 4.5:
            continue
        for i in range(count):
            yield start + step * (i + .5) + out * .5, -out / depth


def park(data):
    hand = Hand()
    walks = []
    for key, (rows, *_) in data.items():
        at = origin(key)
        for i in range(0, len(rows), 4):
            q = np.array(rows[i:i + 4]).reshape(2, 2) / UNIT + at
            walks.append(geo.LineString(q))
    walks = geo.STRtree(walks)
    taken, moved, total = [], 0, 0
    cache = {}
    for key, groups in data.items():
        at, cars = origin(key), groups[2]
        near = []
        for k in neighbours(key):
            if k not in cache:
                cache[k] = list(stalls(k))
            near += cache[k]
        for i in range(0, len(cars), 3):
            total += 1
            spot = at + [cars[i] / UNIT, cars[i + 1] / UNIT]
            best = None
            for centre, way in near:
                gap = hypot(*(centre - spot))
                if gap > 45 or best and gap >= best[0] or key_of(*centre) != key:
                    continue
                if any(hypot(*(centre - t)) < APART for t in taken) or hand.at(*centre, 3):
                    continue
                body = geo.LineString([centre - way * 2.5, centre + way * 6])
                if len(walks.query(body, predicate="dwithin", distance=2.6)):
                    continue
                best = gap, centre, way
            if best:
                _, centre, way = best
                cars[i], cars[i + 1] = (round(v * UNIT) for v in centre - at)
                cars[i + 2] = round(atan2(way[0], way[1]) * 1000)
                spot = centre
                moved += 1
            taken.append(spot)
    print(moved, "of", total, "cars stand in stalls")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--walks-only", action="store_true")
    args = parser.parse_args()
    data = json.loads(DATA.read_text())
    align_walks(data, UNIT)
    if not args.walks_only:
        park(data)
    rows = [json.dumps(k) + ":" + json.dumps(v, separators=(",", ":")) for k, v in data.items()]
    DATA.write_text("{\n" + ",\n".join(rows) + "\n}\n")


if __name__ == "__main__":
    main()
