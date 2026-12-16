import cv2
import mediapipe as mp
import numpy as np
from pathlib import Path
import sys

base = Path(".refs/film")
takes = {
    "s1": ("s1", 0, 116),
    "s2": ("s2", 0, 120),
    "s4": ("s4", 0, 80),
    "s6": ("s6", 0, 100),
    "s7": ("s7", 0, 101),
    "s8": ("s8", 0, 106),
    "s3": ("s3", 0, 116),
    "s5": ("s5", 0, 76),
    "s9": ("s9", 0, 133),
    "chest": ("now1shR3YWg", 10, 186),
    "bounce": ("XyedloCdzoE", 63, 117),
    "overhead": ("I63mA-CDbVY", 12, 69),
    "pound": ("15ppuGJR4pM", 6460, 6586),
    "switch": ("15ppuGJR4pM", 10045, 10142),
    "idle": ("IPZ92KCs-6E", 6568, 6698),
    "quick": ("IPZ92KCs-6E", 2829, 3057),
    "wrap": ("IPZ92KCs-6E", 3522, 3672),
    "split": ("IPZ92KCs-6E", 4470, 4640),
}


def track(name):
    path, start, finish = takes[name]
    src = base / (path + ".mp4")
    if not src.exists():
        raise FileNotFoundError(src)
    video = cv2.VideoCapture(str(src))
    fps = video.get(cv2.CAP_PROP_FPS)
    pixels, world, full = [], [], []
    video.set(cv2.CAP_PROP_POS_FRAMES, start)
    indices = np.arange(33)
    indices[1:4] += 3
    indices[4:7] -= 3
    indices[7::2] += 1
    indices[8::2] -= 1
    while start + len(full) < finish:
        ret, f = video.read()
        if not ret:
            break
        if name in ("chest", "bounce", "overhead"):
            f = f[:, f.shape[1] // 2 :]
        sh, sw = f.shape[:2]
        scale = min(1, 960 / max(sh, sw))
        full.append(
            cv2.cvtColor(
                cv2.resize(
                    f, (int(sw * scale), int(sh * scale)), interpolation=cv2.INTER_AREA
                ),
                cv2.COLOR_BGR2RGB,
            )
        )
    video.release()
    h, w = full[0].shape[:2]
    for mirror in range(2):
        px, xyz = [], []
        with mp.solutions.pose.Pose(
            model_complexity=2,
            smooth_landmarks=False,
            min_detection_confidence=0.44,
            min_tracking_confidence=0.52,
        ) as model:
            for frame in full:
                result = model.process(frame if mirror == 0 else cv2.flip(frame, 1))
                if result.pose_landmarks is None:
                    px.append(np.full((33, 3), np.nan))
                    xyz.append(np.full((33, 3), np.nan))
                    continue
                xy = np.array(
                    [(p.x, p.y, p.visibility) for p in result.pose_landmarks.landmark]
                )
                pos = np.array(
                    [(p.x, -p.y, -p.z) for p in result.pose_world_landmarks.landmark]
                )
                if mirror:
                    xy = xy[indices]
                    xy[:, 0] = 1 - xy[:, 0]
                    pos = pos[indices]
                    pos[:, 0] *= -1
                xy[:, :2] *= [w, h]
                px.append(xy)
                xyz.append(pos)
        pixels.append(px)
        world.append(xyz)
    np.savez_compressed(
        base / (name + ".npz"), xy=pixels, xyz=world, fps=fps, w=w, h=h, start=start
    )
    print(
        name,
        len(full),
        np.sum(np.isnan(np.array(pixels)[:, :, 0, 0]), axis=1),
        flush=True,
    )


if __name__ == "__main__":
    for name in sys.argv[1:] or takes:
        track(name)
