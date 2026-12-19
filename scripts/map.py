import xml.etree.ElementTree as ET

root = ET.parse(".refs/osm").getroot()


def tags(t):
    return {v.get("k"): v.get("v") for v in t.findall("tag")}


def xy(n):
    x, z = (
        round((float(n.get("lon")) + 80.544) * 80930, 2),
        round((43.471 - float(n.get("lat"))) * 111120, 2),
    )
    return (
        round(0.894427 * x - 0.447214 * z, 2),
        round(0.447214 * x + 0.894427 * z, 2),
    )


points = {n.get("id"): xy(n) for n in root.findall("node")}


def path(w):
    return [points[n.get("ref")] for n in w.findall("nd") if n.get("ref") in points]


def avg(p):
    return tuple(round(sum(k) / len(k)) for k in zip(*p))


ways = [(tags(w), path(w)) for w in root.findall("way")]
roads = {"secondary", "primary", "tertiary", "residential", "unclassified", "service"}
import json

out = {
    k: []
    for k in [
        "buildings",
        "paths",
        "trees",
        "lights",
        "doors",
        "water",
        "lots",
        "shops",
        "rail",
        "rooms",
        "benches",
        "bridges",
        "dc",
        "oneway",
    ]
}


def inside(p):
    x, z = p
    return abs(0.894 * x + 0.447 * z) < 715 and abs(-0.447 * x + 0.894 * z) < 680


for n in root.findall("node"):
    t = tags(n)
    if not inside(xy(n)):
        continue
    if t.get("natural") == "tree":
        out["trees"].append(xy(n))
    if t.get("highway") == "street_lamp":
        out["lights"].append(xy(n))
    if t.get("entrance"):
        out["doors"].append(xy(n))
    if t.get("amenity") == "bench":
        out["benches"].append(xy(n))
for t, p in ways:
    if len(p) < 2:
        continue
    if t.get("railway") == "light_rail" and len(p) > 8:
        out["rail"].append(p)
    if not inside(avg(p)):
        continue
    if (
        t.get("building")
        and t["building"] not in ["roof", "no", "bridge"]
        and t.get("name") != "M4" and t.get("ref") != "M4"
    ):
        ref = t.get("ref") or {"Mathematics 3": "M3"}.get(t.get("name"), "")
        out["buildings"].append(
            [
                ref,
                t.get("name", ""),
                t.get("building:levels", 0),
                t.get("building:material", ""),
                p,
            ]
        )
    if t.get("building:part") == "retail" and t.get("name"):
        out["shops"].append([t["name"], p])
    if (
        t.get("indoor") == "room"
        and t.get("level") == "0"
        and 170 < avg(p)[0] < 260
        and -160 < avg(p)[1] < -34
    ):
        out["rooms"].append([t.get("name") or t.get("ref", ""), p])
    if (
        t.get("bridge") == "yes"
        and t.get("indoor") == "yes"
        or t.get("name") == "E5 Bridge"
    ):
        out["bridges"].append(p)
    h = t.get("highway")
    if (
        h
        and h not in ["corridor", "elevator", "construction"]
        and t.get("indoor") != "yes"
        and not t.get("tunnel")
        and t.get("area") != "yes"
        and t.get("level", "0") in ["0", "1"]
    ):
        out["paths"].append([h, p])
        if t.get("oneway") == "yes" and h in roads and len(p) > 1:
            lanes = t.get("lanes", "")
            bike = "lane" in (t.get("cycleway:right"), t.get("cycleway"))
            lanes = int(lanes) if lanes.isdigit() else 0
            out["oneway"].append([*p[0], *p[1], lanes, int(bike)])
    if t.get("natural") == "water" or t.get("waterway") == "riverbank":
        out["water"].append(p)
    if (
        t.get("amenity") == "parking"
        or t.get("highway") == "pedestrian"
        and t.get("area") == "yes"
    ):
        out["lots"].append(p)
index = {w.get("id"): w for w in root.findall("way")}
for r in root.findall("relation"):
    if tags(r).get("ref") != "DC":
        continue
    for m in r.findall("member"):
        if m.get("type") != "way":
            continue
        w = index[m.get("ref")]
        t = tags(w)
        if m.get("role") == "outer":
            out["buildings"].append(["DC", "Davis Centre", 3, "glass", path(w)])
        if m.get("role") == "part" and t.get("building:part") != "roof":
            out["dc"].append(
                [t.get("building:material", ""), t.get("building:levels", 1), path(w)]
            )
print({k: len(v) for k, v in out.items()})
with open("public/campus.json", "w") as f:
    json.dump(out, f, separators=(",", ":"))
