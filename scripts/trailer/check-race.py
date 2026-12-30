"""Check rapid brightness reversals on the track in the 21.5–24 s camera move."""
import subprocess
import sys
from pathlib import Path

import numpy as np


def check(path):
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-xerror", "-ss", "21.5", "-i", str(path),
        "-frames:v", "150", "-vf", "scale=480:270,format=gray", "-f", "rawvideo", "-",
    ])
    # Average 30px tiles to suppress moving texture detail. A second difference
    # rejects gradual exposure changes and highlights one-frame reversals.
    tiles = np.frombuffer(raw, dtype=np.uint8).reshape(150, 9, 30, 16, 30).mean((2, 4))
    track = tiles[:, 6:9, 2:7]
    rms = np.sqrt(np.mean(np.diff(track, n=2, axis=0) ** 2))
    print(f"{path}: track luma second-difference RMS = {rms:.3f}")
    if rms >= 3:
        raise SystemExit("Inspect the track for flicker or check for a changed camera path")


if __name__ == "__main__":
    for file in sys.argv[1:] or [
        Path("artifacts/trailer") / f"WitchlightAstra-Trailer-{version}.mp4"
        for version in ("Full", "SpoilerFree")
    ]:
        check(file)
