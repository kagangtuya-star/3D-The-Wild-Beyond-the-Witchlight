"""Local review sheets; keep full-size originals on disk."""
import sys
from pathlib import Path
from PIL import Image

world = "m2" in sys.argv
if "m3a" in sys.argv:
    import json
    root = Path("artifacts/screenshots/m3a-carnival")
    names = list(json.loads((root / "report.json").read_text())["readings"])
    sheet = Image.new("RGB", (1920, 270 * ((len(names) + 3) // 4)), "#112331")
    for i, name in enumerate(names):
        with Image.open(root / f"{name}.jpg") as im:
            im.thumbnail((480, 270))
            sheet.paste(im, (480 * (i % 4), 270 * (i // 4)))
    out = Path("artifacts/review") / f"m3a-{int(sys.argv[1])}.webp"
    out.parent.mkdir(parents=True, exist_ok=True)
    for quality in range(60, 0, -5):
        sheet.save(out, quality=quality)
        if out.stat().st_size < 221000:
            break
    print(out, sheet.size, out.stat().st_size)
    sys.exit()
root = Path("artifacts/screenshots") / ("m2-world" if world else "m1-bavlorna")
out = Path("artifacts/review") / f"m{2 if world else 1}-{int(sys.argv[1])}.jpg"
out.parent.mkdir(parents=True, exist_ok=True)
sheet = Image.new("RGB", (2400, 1350 if world else 1800), "#112331")
names = ("overview","oblique","directory","yon","palace","thither","hither","carnival","mobile") if world else (
    "overview","close","rear","shore","flood","mobile","first","second","attic","workshop","dining","hoard")
for i, name in enumerate(names):
    with Image.open(root / f"{name}.jpg") as im:
        im.thumbnail((800, 450))
        sheet.paste(im, (800 * (i % 3), 450 * (i // 3)))
for quality in (78, 72, 66, 60, 54):
    sheet.save(out, quality=quality, optimize=True)
    if out.stat().st_size < 492000:
        break
print(out, sheet.size, out.stat().st_size)
