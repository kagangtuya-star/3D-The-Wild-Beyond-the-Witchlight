"""Local review sheet of every M1 shot; keep full-size originals on disk."""
import sys
from pathlib import Path
from PIL import Image

root = Path("artifacts/screenshots/m1-bavlorna")
out = Path("artifacts/review") / f"m1-{int(sys.argv[1])}.jpg"
out.parent.mkdir(parents=True, exist_ok=True)
sheet = Image.new("RGB", (2240, 2520), "#112331")
for i, name in enumerate(("overview", "close", "shore", "flood", "first", "second", "attic", "mobile")):
    with Image.open(root / f"{name}.jpg") as im:
        im.thumbnail((1120, 630))
        sheet.paste(im, (1120 * (i % 2), 630 * (i // 2)))
for quality in (84, 79, 74, 69, 60):
    sheet.save(out, quality=quality, optimize=True)
    if out.stat().st_size < 830000:
        break
print(out, sheet.size, out.stat().st_size)
