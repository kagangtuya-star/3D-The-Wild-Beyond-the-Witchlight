"""Local review sheets; keep full-size originals on disk."""
import sys
from pathlib import Path
from PIL import Image

if len(sys.argv)>2 and sys.argv[2] in ('mobile','community','community-touch'):
    import json
    stage=sys.argv[2]
    root=Path('artifacts/screenshots')/stage
    names=sys.argv[3:] or list(json.loads((root/'report.json').read_text())['readings'])
    w,h,cols,rows={'mobile':(440,550,3,3),'community':(520,293,3,4),
                   'community-touch':(300,650,5,2)}[stage]
    for j in range(0,len(names),cols*rows):
        batch=names[j:j+cols*rows]
        sheet=Image.new('RGB',(w*cols,h*((len(batch)+cols-1)//cols)),'#112331')
        for i,name in enumerate(batch):
            with Image.open(root/f'{name}.jpg') as im:
                im.thumbnail((w,h))
                sheet.paste(im,(w*(i%cols),h*(i//cols)))
        out=Path('artifacts/review')/f'{stage}-{sys.argv[1]}-{j//(cols*rows)}.jpg'
        out.parent.mkdir(parents=True,exist_ok=True)
        sheet.save(out,quality=94)
        print(out,batch)
    sys.exit()
if 'm3d' in sys.argv or 'm3e' in sys.argv or 'm4' in sys.argv:
    import json
    stage = sys.argv[2]
    root = next(Path("artifacts/screenshots").glob(stage+"-*"))
    names = sys.argv[3:] or list(json.loads((root / "report.json").read_text())["readings"])
    for j in range(0, len(names), 6):
        sheet = Image.new("RGB", (1680, 1419), "#112331")
        for i, name in enumerate(names[j:j+6]):
            with Image.open(root / f"{name}.jpg") as im:
                im.thumbnail((840, 473))
                sheet.paste(im, (840 * (i % 2), 473 * (i // 2)))
        out = Path("artifacts/review") / f"{stage}-{int(sys.argv[1])}-{j//6}.jpg"
        out.parent.mkdir(parents=True, exist_ok=True)
        sheet.save(out, quality=92)
        print(out, names[j:j+6])
    sys.exit()

world = "m2" in sys.argv
if any(key in sys.argv for key in ("m3a","m3b","m3c")):
    import json
    stage, folder, w, budget = next(row for row in (
        ("m3a", "carnival", 480, 221000), ("m3b", "hither", 416, 132000),
        ("m3c", "thither", 352, 80000)) if row[0] in sys.argv)
    root = Path("artifacts/screenshots") / f"{stage}-{folder}"
    names = list(json.loads((root / "report.json").read_text())["readings"])
    h = w * 9 // 16
    sheet = Image.new("RGB", (w * 4, h * ((len(names) + 3) // 4)), "#112331")
    for i, name in enumerate(names):
        with Image.open(root / f"{name}.jpg") as im:
            im.thumbnail((w, h))
            sheet.paste(im, (w * (i % 4), h * (i // 4)))
    out = Path("artifacts/review") / f"{stage}-{int(sys.argv[1])}.webp"
    out.parent.mkdir(parents=True, exist_ok=True)
    for quality in range(60, -1, -5):
        sheet.save(out, quality=quality)
        if out.stat().st_size < budget:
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
