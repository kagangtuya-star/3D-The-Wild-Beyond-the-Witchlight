"""Build the offline location catalogue. Never imported by the web client."""
import json
import re
from pathlib import Path

import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
REF = ROOT / "Reference"
OUT = ROOT / "data/locations.json"
PDF = REF / "WBW_巫光之外的荒野2.0.pdf"

# Match canonical headings, not incidental mentions earlier in the adventure.
# Last column selects local basenames (including encounter map IDs).
places = [
    (1, "carnival", "巫光嘉年华", "Witchlight Carnival", "015-|carnival_inside"),
    (1, "ticket", "售票厅", "Ticket Booth", "Ticket_Booth|1-01 "),
    (1, "big-top", "大尖顶舞厅", "Big Top", "Big_Top|1-02 "),
    (1, "teapot", "咕咚泡茶壶", "Bubble-Pop Teapot", "Teapot|1-03 "),
    (1, "calliope", "汽笛风琴", "Calliope", "1-04 "),
    (1, "carousel", "旋转木独角兽", "Carousel", "Carousel"),
    (1, "dragonfly", "巨蜻蜓骑骑乐", "Dragonfly Rides", "Dragonfly"),
    (1, "orchard", "宴乐果园", "Feasting Orchard", "Feasting"),
    (1, "swans", "天鹅凤尾船", "Gondola Swans", "Gondola"),
    (1, "illusions", "幻象大厅", "Hall of Illusions", "Illusions"),
    (1, "lost-property", "失物招领处", "Lost Property", "1-10 "),
    (1, "mystery-mine", "神秘矿井", "Mystery Mine", "Mystery"),
    (1, "pixies", "皮克精王国", "Pixie Kingdom", "Pixie.Kingdom"),
    (1, "silversong", "银歌湖", "Silversong Lake", "1-14 "),
    (1, "stalls", "杂货小摊", "Small Stalls", "1-15 "),
    (1, "snails", "蜗牛竞速", "Snail Racing", "Snail"),
    (1, "staff", "员工区", "Staff Area", "Staff"),
    (2, "prismeer", "棱境", "Prismeer", "036-"),
    (2, "hither", "此境", "Hither", "037-|038-"),
    (2, "queens-way", "女王之路", "The Queen's Way", "Queens_way|2-03 "),
    (2, "well", "鬼火井", "O'-well", "o-well|2-0[125] "),
    (2, "inn", "道路尽头旅店", "Inn at the End of the Road", "Inn_End|2-06 "),
    (2, "battlefield", "被淹没的战场", "Waterlogged Battlefield", "Battlefield"),
    (2, "tower", "歪塔", "Slanty Tower", "slanted|2-10 "),
    (2, "telemy", "特乐米山", "Telemy Hill", "Telemy"),
    (2, "tollway", "强盗收费路", "Brigands' Tollway", "Tollway"),
    (2, "downfall", "破落镇", "Downfall", "044-|045-|Downfall"),
    (2, "bavlorna", "巴弗洛娜的小屋", "Bavlorna's Cottage", "049-|050-|Bavlornas_Cottage"),
    (3, "thither", "彼境", "Thither", "054-|055-"),
    (3, "ring", "妖精之环", "Fairy Ring", "fairy.ring"),
    (3, "grandfather", "祖父之树", "Grandfather Tree", "grandfather"),
    (3, "nib", "尼布的洞穴", "Nib's Cave", "nibs"),
    (3, "oak", "小橡树", "Little Oak", "Little.Oak"),
    (3, "pool", "随心湖", "Wayward Pool", "Wayward"),
    (3, "loomlurch", "纺车树", "Loomlurch", "loomlurch"),
    (4, "yon", "他境", "Yon", "072-|073-"),
    (4, "henge", "洛克伯里巨石阵", "Lockbury Henge", "4-12 "),
    (4, "beacons", "妖精烽火台", "Fey Beacons", "Fey.Beacon"),
    (4, "mine", "布嘎矿井", "Brigganock Mine", "Brigganock|4-1[56] "),
    (4, "motherhorn", "主母峰", "Motherhorn", "motherhorn"),
    (5, "palace", "心愿宫", "Palace of Heart's Desire", "091-|092-|100-|101-|Palace of"),
]
aliases = dict(prismeer="普里斯米尔", hither="彼岸沼泽", downfall="倾圮镇", bavlorna="巴甫洛娜女巫小屋",
               thither="幽林", loomlurch="织暗树屋", yon="极巅", motherhorn="母角剧场", palace="心愿宫殿")
rooms = dict(downfall="D", bavlorna="B", loomlurch="L", motherhorn="M", palace="P")
encounters = [
    (2, "river", "沼泽河道", "Hither River", ("2-17 ",)),
    (2, "camp", "长休营地", "Long Rest", ("2-15 ", "2-16 ")),
    (3, "mushrooms", "蘑菇小径", "Mushroom Path", ("3-17 ",)),
    (4, "chasm", "峡谷吊桥", "Chasm Bridge", ("4-19 ",)),
]


def scan_maps():
    maps, notes = {}, {}
    for file in sorted((REF / "maps").rglob("*")):
        if not file.is_file():
            continue
        path = file.relative_to(REF).as_posix()
        if file.suffix.lower() == ".txt":
            text = file.read_text(encoding="utf-8-sig")
            notes[path] = re.findall(r"\b\d+x\d+\b|\b\d+(?=pp|px)", text)
            continue
        with Image.open(file) as image:
            w, h = image.size
        match = re.search(r"(\d+)x(\d+)", file.stem, re.I)
        grid = list(map(int, match.groups())) if match else None
        if "Carnival_inside" in file.name:
            grid = [178, 198]  # 8900 x 9900 at 50 px, not the Roll20 room size
        # Official sheets share a 100 px grid, but the cottage uses a different scale.
        ten_foot_sheet = file.name.startswith((
            "044-map-2.3-", "045-map-2.3-", "062-map-3.2-", "063-map-3.2-",
            "081-map-4.2-", "082-map-4.2-",
            "091-map-5.1-", "092-map-5.1-", "100-map-5.2-", "101-map-5.2-",
        ))
        if ten_foot_sheet or file.name.startswith(("049-map-2.4-", "050-map-2.4-")):
            grid = [42, 57]
        maps[path] = dict(pixels=[w, h], grid=grid)
        if ten_foot_sheet or file.name == "free_Yon_Motherhorn(42x57).jpg":
            maps[path]["feetPerCell"] = 10
        elif re.search(r"Motherhorn\(84x114\)|Fey_Beacons_\(90x90\)|Brigganock_Mine_\(30x40\)", file.name):
            maps[path]["feetPerCell"] = 5
        elif file.name.startswith("Palace of Hearts Desire") or file.name == "free_Hither_Downfall(84x76).jpg" or re.search("bavlornas|loomlurch", file.name, re.I):
            maps[path]["feetPerCell"] = 5
        if grid:
            maps[path]["pixelsPerCell"] = [round(w / grid[0], 3), round(h / grid[1], 3)]
    assert len(maps) == 179 and len(notes) == 4, (len(maps), len(notes))
    return maps, notes


def main():
    maps, notes = scan_maps()
    old = json.loads(OUT.read_text(encoding="utf-8"))["locations"] if OUT.exists() else []
    status = {p["id"]: p["status"] for p in old}
    with pymupdf.open(PDF) as doc:
        toc = doc.get_toc()
        pages = {re.sub(r"^第.章 ", "", name): page for _, name, page in toc}
        pages["棱境"] = pages["棱境概况"]
        pages["女王之路"] = pages["抵达此境"]
        locations = []
        for chapter, key, zh, en, pattern in places:
            page = pages[zh]
            assert zh in re.sub(r"\s", "", doc[page - 1].get_text()), (zh, page)
            refs = [p for p in maps if re.search(pattern, Path(p).name, re.I)]
            assert refs, key
            entry = dict(id=key, chapter=chapter, zh=zh, en=en, pdfPage=page,
                         maps=refs, status=status.get(key, "indexed"))
            if key in aliases:
                entry["alias"] = aliases[key]
            if key in rooms:
                entry["rooms"] = {name.split(".")[0]: dict(zh=name.split(".", 1)[1].strip(), pdfPage=n)
                                  for _, name, n in toc if re.match(rooms[key] + r"\d+\.", name)}
                if key == "loomlurch":
                    # The bookmark drops the last character of the garden heading.
                    garden = entry["rooms"]["L5"]
                    heading = doc[garden["pdfPage"] - 1].get_text()
                    garden["zh"] = re.search(r"L5\.\s*(\S+?)Granny", heading).group(1)
            locations.append(entry)
        for chapter, key, zh, en, prefixes in encounters:
            refs = [p for p in maps if Path(p).name.startswith(prefixes)]
            assert len(refs) == len(prefixes) and all(maps[p]["grid"] == [20, 16] for p in refs)
            locations.append(dict(id=key, chapter=chapter, zh=zh, en=en, pdfPage=None,
                                  maps=refs, templateFeetPerCell=5, status=status.get(key, "indexed")))
        result = dict(pdf=PDF.name, pageCount=len(doc), locations=locations, maps=maps, sizing=notes)
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(len(locations), "locations,", len(maps), "maps,", len(notes), "sizing notes")


if __name__ == "__main__":
    main()
