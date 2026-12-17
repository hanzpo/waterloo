"""Download the open data of Waterloo and Kitchener into .refs/town.

Each layer keeps only the fields that the town rules use. Points and lines
come back in the axes of the game, in metres.
"""

from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

import numpy as np

CACHE = Path(".refs/town")
WATERLOO = "https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/"
KITCHENER = "https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/"
BOUNDS = "-80.625,43.415,-80.465,43.535"
PAGE = 1000

LAYERS = {
    "waterloo-roads": (WATERLOO, "Roads/FeatureServer/0", "STREET_NAME,CARTO_CLASS,FLOW_DIRECTION,NUMBER_LANES,SPEED_ZONE,CUL_DE_SAC,MEDIAN"),
    "waterloo-sidewalks": (WATERLOO, "Sidewalks/FeatureServer/0", "STATUS,PATH_TYPE,SURFACE,BLVD_TYPE"),
    "waterloo-cycling": (WATERLOO, "CyclingInfrastructure/FeatureServer/0", "ASSET_TYPE,STREET,LIFECYCLESTATUS"),
    "waterloo-trees": (WATERLOO, "Street_Tree_Inventory/FeatureServer/0", "STATUS,LATIN_NAME,DBH_CM"),
    "waterloo-hydrants": (WATERLOO, "Water_Distribution_Hydrants/FeatureServer/0", "LIFECYCLESTATUS"),
    "waterloo-walls": (WATERLOO, "Retaining_Wall/FeatureServer/2", "HEIGHT,MATERIAL,LIFECYCLESTATUS"),
    "kitchener-roads": (KITCHENER, "Roads/FeatureServer/0", "STREET,LANES,CARTO_CLASS,MEDIAN_TYPE,SUBCATEGORY,SHOULDER,FLOW_DIRECTION,SPEED_LIMIT_KM,STATUS"),
    "kitchener-sidewalks": (KITCHENER, "Sidewalks/FeatureServer/0", "STATUS,SUBCATEGORY,SURFACE_MATERIAL,WIDTH_M"),
    "kitchener-cycling": (KITCHENER, "Cycling_Infrastructure/FeatureServer/0", "STATUS,SUBCATEGORY,STREET,WIDTH_M"),
    "kitchener-markings": (KITCHENER, "Traffic_Markings/FeatureServer/0", "CATEGORY,SUBCATEGORY,STATUS"),
    "kitchener-calming": (KITCHENER, "Traffic_Calming/FeatureServer/0", "CATEGORY,SUBCATEGORY,STATUS"),
    "kitchener-poles": (KITCHENER, "Hydro_Poles/FeatureServer/0", "STATE,MATERIAL,CLASS,HEIGHT,POLE_USE"),
    "kitchener-signals": (KITCHENER, "Traffic_Lights/FeatureServer/0", "SUBCATEGORY,STATUS"),
    "kitchener-trees": (KITCHENER, "Tree_Inventory/FeatureServer/0", "STATUS,SPECIES_GENUS,MAP_DBH_CM,OVERHEAD_HYDRO"),
    "kitchener-hydrants": (KITCHENER, "Water_Hydrant/FeatureServer/0", "STATUS"),
    "kitchener-buildings": (KITCHENER, "Building_Outlines/FeatureServer/0", "CATEGORY,SUBCATEGORY,STORIES,YEAR_BUILT,STATUS"),
    "kitchener-parking": (KITCHENER, "Parking_On_Street/FeatureServer/0", "NUM_SPACES,STATUS"),
}


def project(points):
    lon, lat = np.asarray(points, dtype=float).T[:2]
    x, z = (lon + 80.544) * 80930, (43.471 - lat) * 111120
    return np.column_stack((.894427 * x - .447214 * z, .447214 * x + .894427 * z))


def page(url, query):
    for attempt in range(4):
        try:
            with urlopen(url + "/query?" + urlencode(query), timeout=90) as res:
                body = json.load(res)
            if "features" in body:
                return body["features"]
        except OSError:
            if attempt == 3:
                raise
    raise RuntimeError(url + " gives no features")


def download(name):
    base, path, fields = LAYERS[name]
    url = base + path
    with urlopen(url + "?f=json", timeout=60) as res:
        key = json.load(res)["objectIdField"]
    query = dict(f="geojson", where="1=1", geometryType="esriGeometryEnvelope", geometry=BOUNDS,
                 inSR=4326, outSR=4326, returnZ="false", returnM="false", outFields=fields,
                 geometryPrecision=7, orderByFields=key, resultRecordCount=PAGE)
    with urlopen(url + "/query?" + urlencode({**query, "returnCountOnly": "true", "f": "json"}), timeout=60) as res:
        count = json.load(res)["count"]
    with ThreadPoolExecutor(6) as pool:
        pages = pool.map(lambda at: page(url, {**query, "resultOffset": at}), range(0, count, PAGE))
        rows = [[f["properties"], f["geometry"]] for part in pages for f in part if f["geometry"]]
    (CACHE / (name + ".json")).write_text(json.dumps(rows, separators=(",", ":")))
    print(name, len(rows), "of", count)


def features(name):
    """The parts of one layer: its fields and the points of each line, ring or spot."""
    if not (CACHE / (name + ".json")).exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        download(name)
    for fields, shape in json.loads((CACHE / (name + ".json")).read_text()):
        kind, points = shape["type"], shape["coordinates"]
        if kind == "Point":
            yield fields, project([points])[0]
        elif kind == "LineString":
            yield fields, project(points)
        elif kind in ("MultiLineString", "Polygon"):
            for part in points if kind == "MultiLineString" else points[:1]:
                yield fields, project(part)
        elif kind == "MultiPolygon":
            for part in points:
                yield fields, project(part[0])


if __name__ == "__main__":
    for layer in LAYERS:
        for _ in features(layer):
            break
