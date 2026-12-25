#!/usr/bin/env python3
"""Fetch WoW: Forever art for the companion from the game build, for your own use on your computer.

Every file comes from the Forever build on wago.tools (its casc file endpoint) and is decoded with Pillow:
class, race, profession, spell and talent icons; loading-screen art; the Forever logo; talent-tree
backgrounds; the game fonts; coin icons. Names are mapped to game file IDs with one streamed pass over
the community listfile (wowdev), keeping only the art paths. Output: assets/game/** and data/assets.js.
Both are git-ignored, so Blizzard art stays on your computer and never enters git; the app works without them.

Usage: python3 tools/build_assets.py [--build 1.60.1.70707] [--rate 3]
"""
from __future__ import annotations

import argparse
import csv
import io
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_data as bd  # noqa: E402  (reuse the cached DB2 fetch and paths)

from PIL import Image  # noqa: E402

HERE = bd.HERE
OUT = HERE / "assets" / "game"
CASC = HERE / ".cache" / "casc"
LISTFILE = HERE / ".cache" / "listfile" / "art-paths.csv"
LISTFILE_URL = "https://github.com/wowdev/wow-listfile/releases/latest/download/community-listfile.csv"
KEEP = ("interface/icons/", "interface/talentframe/", "fonts/", "interface/moneyframe/", "interface/glues/common/")
UA = {"User-Agent": "forever-companion asset build (cached)"}
CASC_URL = "https://wago.tools/api/casc/{fdid}?download"
CLASS_BIT = {"Warrior": 1, "Paladin": 2, "Hunter": 4, "Rogue": 8, "Priest": 16, "Shaman": 64, "Mage": 128, "Warlock": 256, "Druid": 1024}
PROF_LINES = {171: "Alchemy", 164: "Blacksmithing", 333: "Enchanting", 202: "Engineering", 182: "Herbalism", 165: "Leatherworking",
              186: "Mining", 393: "Skinning", 197: "Tailoring", 185: "Cooking", 129: "First Aid", 356: "Fishing"}
RACE_ICON = {"Human": "human", "Dwarf": "dwarf", "Night Elf": "nightelf", "Gnome": "gnome"}
ART = {"logo": 8205333, "ek": 7963776, "kalimdor": 7963779, "zephras": 7950679}


class Fetcher:
    """Cached, rate-limited downloads from the build. Raw files stay in .cache/casc for the next run."""

    def __init__(self, rate: float):
        self.gap, self.last, self.got, self.cached, self.failed = 1.0 / max(rate, 0.2), 0.0, 0, 0, []
        CASC.mkdir(parents=True, exist_ok=True)

    def get(self, fdid: int) -> bytes | None:
        path = CASC / f"{fdid}.bin"
        if path.exists() and path.stat().st_size:
            self.cached += 1
            return path.read_bytes()
        for attempt in range(3):
            wait = self.gap - (time.time() - self.last)
            if wait > 0:
                time.sleep(wait)
            self.last = time.time()
            try:
                with urllib.request.urlopen(urllib.request.Request(CASC_URL.format(fdid=fdid), headers=UA), timeout=60) as r:
                    data = r.read()
                if data:
                    path.write_bytes(data)
                    self.got += 1
                    return data
            except Exception:  # noqa: BLE001
                time.sleep(1.5 * (attempt + 1))
        self.failed.append(fdid)
        return None


def listfile() -> dict[str, int]:
    """name -> file ID for the art paths only. Streams the 150 MB listfile once and keeps about 2% of it."""
    if not LISTFILE.exists():
        LISTFILE.parent.mkdir(parents=True, exist_ok=True)
        kept, part = 0, LISTFILE.with_suffix(".part")  # renamed when complete, so a broken download is never reused
        with urllib.request.urlopen(urllib.request.Request(LISTFILE_URL, headers=UA), timeout=600) as r, part.open("w", encoding="utf-8") as out:
            for raw in io.TextIOWrapper(r, encoding="utf-8", errors="replace"):
                fdid, _, name = raw.partition(";")
                if name.lower().startswith(KEEP):
                    out.write(f"{fdid};{name.strip().lower()}\n")
                    kept += 1
        part.replace(LISTFILE)
        print(f"listfile: kept {kept} art paths")
    out = {}
    for line in LISTFILE.read_text(encoding="utf-8").splitlines():
        fdid, _, name = line.partition(";")
        if fdid.isdigit():
            out[name] = int(fdid)
    return out


def table(build: str, name: str) -> list[dict]:
    return list(csv.DictReader(bd.fetch(build, name).open(encoding="utf-8")))


def js_global(path: Path) -> dict:
    s = path.read_text(encoding="utf-8")
    return json.loads(s[s.index("=") + 1:].strip().rstrip(";"))


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower().replace("'", "")).strip("-")


def save_img(raw: bytes, dest: Path, size: int | None = None, width: int | None = None, crop_square: bool = False) -> bool:
    try:
        im = Image.open(io.BytesIO(raw))
        im.load()
    except Exception:  # noqa: BLE001
        return False
    im = im.convert("RGBA")
    if crop_square:
        s = min(im.size)
        left, top = (im.width - s) // 2, (im.height - s) // 2
        im = im.crop((left, top, left + s, top + s))
    if size:
        im = im.resize((size, size), Image.LANCZOS)
    elif width and im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    if width and im.getextrema()[3][0] == 255:  # opaque art: smaller as RGB
        im = im.convert("RGB")
    im.save(dest, "WEBP", quality=82, method=5)
    return True


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--build", default=bd.DEFAULT_BUILD)
    ap.add_argument("--rate", type=float, default=3.0, help="max downloads per second")
    a = ap.parse_args()
    F, LF, B = Fetcher(a.rate), listfile(), a.build
    game, research = js_global(HERE / "data" / "gamedata.js"), js_global(HERE / "data" / "research.js")
    rel = lambda p: p.relative_to(HERE).as_posix()  # noqa: E731
    man: dict = {"build": B, "generated": time.strftime("%Y-%m-%d %H:%M"), "classIcon": {}, "raceIcon": {}, "profIcon": {},
                 "spellIcon": {}, "talentIcon": {}, "treeBg": {}, "art": {"dungeon": {}}, "coin": {}, "font": {}}

    def icon(fdid: int, size: int = 64) -> str | None:
        dest = OUT / "icons" / f"{fdid}.webp"
        if dest.exists():
            return rel(dest)
        raw = F.get(fdid)
        return rel(dest) if raw and save_img(raw, dest, size=size) else None

    # Classes and professions
    for r in table(B, "ChrClasses"):
        if r["Name_lang"] in CLASS_BIT and int(r["IconFileDataID"] or 0):
            man["classIcon"][r["Name_lang"]] = icon(int(r["IconFileDataID"]))
    for r in table(B, "SkillLine"):
        if int(r["ID"]) in PROF_LINES and int(r["SpellIconFileID"] or 0):
            man["profIcon"][PROF_LINES[int(r["ID"])]] = icon(int(r["SpellIconFileID"]))
    # Races (Skyborne has no portrait icon in this build: a square from its Zephras Isle art stands in)
    for race, key in RACE_ICON.items():
        for sex in ("male", "female"):
            f = LF.get(f"interface/icons/achievement_character_{key}_{sex}.blp")
            if f:
                man["raceIcon"][race if sex == "male" else f"{race}|female"] = icon(f)
    # Spells: trainer spells, talents with IDs, key abilities, Legacy perks
    spell_ids = {s["spell"] for v in game["classSpells"].values() for s in v}
    spell_ids |= {t["spell"] for trees in game["talents"].values() for tr in trees for t in tr["talents"] if t.get("spell")}
    for c in research.get("classes", {}).values():
        spell_ids |= {k["spellId"] for k in c.get("key_abilities", []) if isinstance(k, dict) and k.get("spellId")}
    leg = research.get("economy", {}).get("legacy", {})
    spell_ids |= {p["spellId"] for t in leg.get("trees", []) for p in t.get("perks", []) if p.get("spellId")}
    misc = {}
    for r in table(B, "SpellMisc"):
        if r.get("SpellID", "").isdigit() and int(r["SpellIconFileDataID"] or 0):
            misc.setdefault(int(r["SpellID"]), int(r["SpellIconFileDataID"]))
    for sid in sorted(int(s) for s in spell_ids if str(s).isdigit()):
        if sid in misc:
            p = icon(misc[sid])
            if p:
                man["spellIcon"][str(sid)] = p
    # Talents by icon name (talentsforever names every talent's icon, including the 73 without a spell ID)
    tfc = HERE / ".cache" / "talentsforever.js"
    if not tfc.exists():  # a fresh download has no cache yet: fetch the trees the same way build_data.py does
        tfc.parent.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(bd.TF_URL, headers={"User-Agent": "Mozilla/5.0 forever-companion"})
        with urllib.request.urlopen(req, timeout=60) as r:
            tfc.write_bytes(r.read())
    tfs = tfc.read_text(encoding="utf-8")
    tf = json.loads(tfs[tfs.index("{"): tfs.find("};\nwindow.") + 1])
    for cls, d in tf.items():
        for tree in d.get("trees", []):
            for t in tree.get("talents", []):
                f = LF.get(f"interface/icons/{str(t.get('icon', '')).lower()}.blp")
                if f:
                    p = icon(f)
                    if p:
                        man["talentIcon"][f"{cls}|{t['name']}"] = p
    # Coins
    for k in ("gold", "silver", "copper"):
        f = LF.get(f"interface/moneyframe/ui-{k}icon.blp")
        if f:
            man["coin"][k] = icon(f, size=32)
    # Big art: logo, continents, Zephras; dungeon loading screens through Map -> LoadingScreens
    for k, f in ART.items():
        dest = OUT / "art" / f"{k}.webp"
        raw = None if dest.exists() else F.get(f)
        if dest.exists() or (raw and save_img(raw, dest, width=1200 if k == "logo" else 1600)):
            man["art"][k] = rel(dest)
    if (OUT / "art" / "zephras.webp").exists():
        dest = OUT / "icons" / "race-skyborne.webp"
        if not dest.exists():
            raw = F.get(ART["zephras"])
            if raw:
                save_img(raw, dest, size=64, crop_square=True)
        if dest.exists():
            man["raceIcon"]["High Order Skyborne"] = rel(dest)
    screens = {r["ID"]: r for r in table(B, "LoadingScreens")}
    for m in table(B, "Map"):
        ls = screens.get(m.get("LoadingScreenID", "0"))
        f = int((ls or {}).get("NarrowScreenFileDataID") or 0) or int((ls or {}).get("MainImageFileDataID") or 0)
        if not f or f in ART.values():
            continue
        dest = OUT / "art" / f"dungeon-{slug(m['MapName_lang'])}.webp"
        raw = None if dest.exists() else F.get(f)
        if dest.exists() or (raw and save_img(raw, dest, width=1200)):
            man["art"]["dungeon"][slug(m["MapName_lang"])] = rel(dest)
    # Talent tree backgrounds: four pieces from interface/talentframe, stitched into one image per tree
    for r in table(B, "TalentTab"):
        bg, mask = (r.get("BackgroundFile") or "").lower(), int(r.get("ClassMask") or 0)
        cls = next((c for c, bit in CLASS_BIT.items() if bit == mask), None)
        if not bg or not cls:
            continue
        dest = OUT / "art" / f"tree-{slug(cls)}-{slug(r['Name_lang'])}.webp"
        if not dest.exists():
            parts = {}
            for piece in ("topleft", "topright", "bottomleft", "bottomright"):
                f = LF.get(f"interface/talentframe/{bg}-{piece}.blp")
                raw = F.get(f) if f else None
                if raw:
                    try:
                        parts[piece] = Image.open(io.BytesIO(raw)).convert("RGBA")
                    except Exception:  # noqa: BLE001
                        pass
            if len(parts) == 4:
                tl = parts["topleft"]
                im = Image.new("RGBA", (tl.width + parts["topright"].width, tl.height + parts["bottomleft"].height))
                im.paste(tl, (0, 0))
                im.paste(parts["topright"], (tl.width, 0))
                im.paste(parts["bottomleft"], (0, tl.height))
                im.paste(parts["bottomright"], (tl.width, tl.height))
                dest.parent.mkdir(parents=True, exist_ok=True)
                im.convert("RGB").save(dest, "WEBP", quality=80, method=5)
        if dest.exists():
            man["treeBg"][f"{cls}|{r['Name_lang']}"] = rel(dest)
    # Fonts: the game's own (Friz Quadrata for the UI, Morpheus for titles)
    for k, name in (("friz", "fonts/frizqt__.ttf"), ("morpheus", "fonts/morpheus.ttf")):
        f, dest = LF.get(name), OUT / "fonts" / f"{k}.ttf"
        if not dest.exists() and f:
            raw = F.get(f)
            if raw and raw[:4] in (b"\x00\x01\x00\x00", b"true", b"OTTO"):
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(raw)
        if dest.exists():
            man["font"][k] = rel(dest)
    (HERE / "data" / "assets.js").write_text("window.WF_ASSETS = " + json.dumps(man, separators=(",", ":")) + ";\n", encoding="utf-8")
    talents_total = sum(len(tr["talents"]) for trees in game["talents"].values() for tr in trees)
    print(f"downloaded {F.got}, from cache {F.cached}, failed {len(F.failed)}{(' ' + str(F.failed[:8])) if F.failed else ''}")
    print(f"icons: classes {len(man['classIcon'])}/9, races {len([k for k in man['raceIcon'] if '|' not in k])}/5, professions {len(man['profIcon'])}/12, "
          f"spells {len(man['spellIcon'])}, talents by name {len(man['talentIcon'])}/{talents_total}")
    print(f"art: {', '.join(k for k in man['art'] if k != 'dungeon')}; dungeon screens {len(man['art']['dungeon'])}; tree backgrounds {len(man['treeBg'])}; "
          f"coins {len(man['coin'])}/3; fonts {len(man['font'])}/2")
    return 0


if __name__ == "__main__":
    sys.exit(main())
