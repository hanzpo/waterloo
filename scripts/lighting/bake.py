# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=2.0", "embreex>=2.17"]
# ///
"""Indirect light grid for a group of buildings. Run via capture.ts."""
import gzip
import importlib
import json
import sys
from pathlib import Path

import numpy as np
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh

mesh, name, bounds = sys.argv[1:]
box = json.loads(bounds)
lo, hi, size = (np.array(box[k], np.float32) for k in ("lo", "hi", "size"))
nx, ny, nz = size.astype(int)
cell = (hi - lo) / size
scene = EmbreeScene()
geometry = TriangleMesh(scene, np.fromfile(mesh, np.float32).reshape(-1, 3, 3))
lamps = list(importlib.import_module(name).lights()) + box.get("emitters", [])

def distance(origin, direction):
    direction = np.ascontiguousarray(direction, np.float32).reshape(-1, 3)
    return scene.run(origin, direction, query="DISTANCE")

def shade(points):
    # Uniform solid angle over a sphere. Obstruction within a metre is
    # weighted most strongly. The upward hemisphere also looks for daylight.
    occlusion = np.zeros(len(points), np.float32)
    sky = np.zeros_like(occlusion)
    rays = 42
    for j in range(rays):
        dy = 2 * (j + .5) / rays - 1
        d = np.sqrt(1 - dy * dy)
        a = 2.39996323 * j
        hit = distance(points, [d * np.cos(a), dy, d * np.sin(a)])
        occlusion += np.exp(-np.minimum(hit, 50) * 1.26)
        if dy > 0:
            sky += np.float32(dy * 4 / rays) * (hit > 36)
    open_space = np.clip(1 - occlusion * 1.72 / rays, .18, 1)
    # Always retain a little fill on the unlit side of the building.
    energy = np.full_like(open_space, .65)
    warmth = np.full_like(open_space, .107)
    # Skip lamps whose reach misses this entire slab.
    first_z, last_z = points[0,2], points[-1,2]
    for x, y, z, intensity, tint, radius in lamps:
        reach = 19 if radius > 2 else 9
        if z < first_z - reach or z > last_z + reach:
            continue
        delta = np.array([x,y,z], np.float32) - points
        dsq = np.einsum("ij,ij->i", delta, delta)
        where = np.flatnonzero((dsq < reach ** 2) & (delta[:,1] > -.7))
        if not len(where):
            continue
        # Normalizing by distance would make the reach test dependent on
        # emitter distance. With an unnormalised ray the source is at t=1.
        passed = distance(points[where], delta[where]) >= .994
        where = where[passed]
        r2 = dsq[where]
        direction = np.clip(delta[where,1] / np.sqrt(r2 + .08), 0, 1)
        power = intensity * (.48 + .52 * direction) / (r2 + radius**2)
        power *= (1 - r2 / (reach**2))**2
        energy[where] += power
        warmth[where] += tint * power
    energy += .84 * sky
    tint = warmth / energy
    # Direct sunlight stays dynamic. The grid holds two independent channels
    # of indirect light, in sqrt space for extra precision near dark corners.
    value = open_space * (.24 + 3.76 * (1 - np.exp(-.288 * energy)))
    return np.column_stack((np.sqrt(np.clip(value, 0, 4))*.5,
                            np.clip(tint * .75 + .25, 0, 1)))

data = np.zeros((nz, ny, nx, 2), np.uint8)
for first in range(0,nz,10):
    patch = data[first:first+10]
    ids = np.indices(patch.shape[:3], dtype=np.float32).reshape(3,-1)[::-1].T
    origins = np.ascontiguousarray(lo + cell * (ids + [.5,.5,first+.5]), np.float32)
    patch[:] = np.rint(255 * shade(origins)).astype(np.uint8).reshape(patch.shape)
    if first%50==0:
        print("row", first, "/", nz, flush=True)
# A short separable reconstruction filter softens light sample boundaries.
for axis in range(3):
    field = data.astype(np.float32)
    # Do not bleed a bright opposite wall into the bottom of an underground floor.
    adjacent = np.arange(field.shape[axis])
    prev = np.take(field, adjacent-1, axis=axis, mode="clip")
    following = np.take(field, adjacent+1, axis=axis, mode="clip")
    data = np.rint(field*.64 + .18*prev + .18*following).astype(np.uint8)
target = Path("public/art") / (name + ".volume")
target.write_bytes(gzip.compress(data.tobytes(),compresslevel=7,mtime=0))
print(len(lamps), "lights,", nx*ny*nz, "probes,", target.stat().st_size, "bytes")
