from pathlib import Path
import json
from capture import takes
import numpy as np
from scipy.ndimage import gaussian_filter1d, median_filter


def smooth(a, sigma):
    return gaussian_filter1d(a, sigma, axis=0, mode="nearest")


def vector(file):
    data = np.load(file)
    xy = data["xy"].copy()
    world = data["xyz"].copy()
    # Compare both detector runs in the camera frame before smoothing.
    confidence = np.nan_to_num(xy[:, :, :, 2:]) ** 2 + 0.01
    mix = lambda values: np.nansum(values * confidence, axis=0) / confidence.sum(axis=0)
    pose = mix(world)
    pixel = mix(xy[:, :, :, :2])
    ok = np.isfinite(xy[:, :, :, 0]).any(axis=0).all(axis=1)
    for i in np.where(~ok)[0]:
        j = np.where(ok)[0][np.argmin(abs(np.where(ok)[0] - i))]
        pose[i], pixel[i] = pose[j], pixel[j]
    pixel[:, :, 1] *= -1
    center = lambda p: p - (p[:, 23:24] + p[:, 24:25]) / 2
    camera = center(pixel)
    pose = center(pose)
    # Weak perspective, refit the scale as a runner comes toward the lens.
    markers = [11, 12, 13, 14, 23, 24, 25, 26, 27, 28]
    projected = pose[:, markers, :2]
    scale = (camera[:, markers] * projected).sum((1, 2)) / (projected**2).sum(
        (1, 2)
    ).clip(0.01)
    scale = smooth(median_filter(scale, size=7), 4)
    pose[:, :, :2] = pose[:, :, :2] * 0.33 + 0.67 * camera / scale[:, None, None].clip(
        10
    )
    pose = pose * 0.55 + 0.45 * median_filter(pose, size=(3, 1, 1))
    pose[:, :, :2] = smooth(pose[:, :, :2], 1.03)
    pose[:, :, 2] = smooth(pose[:, :, 2], 1.65)
    pose[:, [0, 7, 8, 11, 12, 23, 24]] = smooth(
        pose[:, [0, 7, 8, 11, 12, 23, 24]], 0.86
    )
    return dict(
        start=int(data["start"]),
        fps=float(data["fps"]),
        pose=pose.round(5).tolist(),
        valid=ok.tolist(),
    )


if __name__ == "__main__":
    root = Path(".refs/film")
    (root / "joints.json").write_text(
        json.dumps(
            {k: vector(root / (k + ".npz")) for k in takes},
            separators=(",", ":"),
            allow_nan=False,
        )
    )
