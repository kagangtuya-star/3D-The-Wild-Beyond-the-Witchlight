"""Local review sheet of every M1 shot; keep full-size originals on disk."""
import sys
from pathlib import Path
from PIL import Image

root = Path("artifacts/screenshots/m1-bavlorna")
out = Path("artifacts/review") / f"m1-{int(sys.argv[1])}.jpg"
out.parent.mkdir(parents=True, exist_ok=True)
sheet = Image.new("RGB", (2400, 1800), "#112331")
for i, name in enumerate(("overview", "close", "rear", "shore", "flood", "mobile",
                          "first", "second", "attic", "workshop", "dining", "hoard")):
    with Image.open(root / f"{name}.jpg") as im:
        im.thumbnail((800, 450))
        sheet.paste(im, (800 * (i % 3), 450 * (i // 3)))
for quality in (78, 72, 66, 60, 54):
    sheet.save(out, quality=quality, optimize=True)
    if out.stat().st_size < 492000:
        break
print(out, sheet.size, out.stat().st_size)
