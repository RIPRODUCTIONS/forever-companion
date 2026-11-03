#!/usr/bin/env python3
"""Build the companion's game data from the client's own DB2 tables.

Source: wago.tools DB2 CSV exports for the exact WoW: Forever build installed on
your computer. Run with no arguments to rebuild; pass --build to target a new build
after a patch (find it with `awk -F'|' '/wowf/{print $NF}'` on .build.info or
https://wago.tools/api/builds -> "wowf").

Writes:
  data/gamedata.js   window.WF_GAME = {...}  (talent trees, class spells by level,
                     race/class combos, profession recipe counts)
  research/_talents_reference.json  plain JSON copy for the research agents

Known-positive controls run first; the build fails loudly if they don't match.
"""
from __future__ import annotations

import argparse
import functools
import csv
import json
import re
import sys
import time
import urllib.request
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent  # Custom Guide/
CACHE = HERE / ".cache" / "wago"
DEFAULT_BUILD = "1.60.1.70707"
TABLES = [
    "Talent", "TalentTab", "SpellName", "Spell", "SpellLevels", "SpellCooldowns",
    "SpellEffect", "ChrClasses", "ChrRaces", "CharBaseInfo", "SkillLine",
    "SkillLineAbility", "SpellMisc", "SpellDuration", "SpellAuraOptions",
]
csv.field_size_limit(10_000_000)

CLASS_BY_MASK = {1: "Warrior", 2: "Paladin", 4: "Hunter", 8: "Rogue", 16: "Priest",
                 64: "Shaman", 128: "Mage", 256: "Warlock", 1024: "Druid"}
CLASS_ID = {"Warrior": 1, "Paladin": 2, "Hunter": 3, "Rogue": 4, "Priest": 5,
            "Shaman": 7, "Mage": 8, "Warlock": 9, "Druid": 11}
# Class skill lines (spec/talent lines) by class, Classic IDs.
CLASS_SKILLLINES = {
    "Warrior": [26, 256, 257], "Paladin": [184, 267, 594], "Hunter": [50, 51, 163],
    "Rogue": [38, 39, 253], "Priest": [56, 78, 613], "Shaman": [373, 374, 375],
    "Mage": [6, 8, 237], "Warlock": [354, 355, 593], "Druid": [134, 573, 574],
}


def fetch(build: str, table: str) -> Path:
    path = CACHE / build / f"{table}.csv"
    if path.exists() and path.stat().st_size > 0:
        return path
    path.parent.mkdir(parents=True, exist_ok=True)
    url = f"https://wago.tools/db2/{table}/csv?build={build}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 forever-companion"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                path.write_bytes(r.read())
            return path
        except Exception as exc:  # noqa: BLE001
            if attempt == 2:
                raise SystemExit(f"download failed: {table}: {exc}")
            time.sleep(3)
    return path


def rows(build: str, table: str) -> list[dict]:
    with fetch(build, table).open(newline="", encoding="utf-8") as fh:
        return list(csv.DictReader(fh))


def num(v: str | None) -> float:
    try:
        return float(v or 0)
    except ValueError:
        return 0.0


class Spells:
    def __init__(self, build: str):
        self.name = {int(r["ID"]): r["Name_lang"] for r in rows(build, "SpellName")}
        self.desc = {int(r["ID"]): r["Description_lang"] for r in rows(build, "Spell")}
        self.effects: dict[int, dict[int, dict]] = defaultdict(dict)
        for r in rows(build, "SpellEffect"):
            sid = int(r["SpellID"])
            self.effects[sid][int(r["EffectIndex"])] = r
        self.level = {}
        for r in rows(build, "SpellLevels"):
            # BaseLevel 0 marks Season of Discovery rune leftovers that Forever doesn't use.
            self.level[int(r["SpellID"])] = int(num(r["BaseLevel"]))
        self.cooldown = {}
        for r in rows(build, "SpellCooldowns"):
            self.cooldown[int(r["SpellID"])] = max(int(num(r["RecoveryTime"])), int(num(r["CategoryRecoveryTime"])))
        durations = {int(r["ID"]): int(num(r["Duration"])) for r in rows(build, "SpellDuration")}
        self.duration = {}
        self.misc_school = {}
        for r in rows(build, "SpellMisc"):
            sid = int(r["SpellID"]) if "SpellID" in r else int(r["ID"])
            self.duration[sid] = durations.get(int(num(r["DurationIndex"])), 0)
        self.proc = {}
        for r in rows(build, "SpellAuraOptions"):
            if "SpellID" in r:
                self.proc[int(r["SpellID"])] = int(num(r.get("ProcChance")))

    def points(self, sid: int, idx: int) -> float:
        e = self.effects.get(sid, {}).get(idx)
        if not e:
            return 0
        base = num(e.get("EffectBasePointsF") or e.get("EffectBasePoints"))
        return base

    def render(self, sid: int) -> str:
        text = self.desc.get(sid, "") or ""

        def fmt(v: float) -> str:
            v = abs(v)
            return str(int(v)) if abs(v - int(v)) < 1e-6 else f"{v:.1f}"

        def sub(m: re.Match) -> str:
            ref, key, idx = m.group(1), m.group(2).lower(), m.group(3)
            target = int(ref) if ref else sid
            i = int(idx) - 1 if idx else 0
            if key in ("s", "m"):
                return fmt(self.points(target, i))
            if key == "o":
                e = self.effects.get(target, {}).get(i)
                per = num(e.get("EffectAuraPeriod")) if e else 0
                dur = self.duration.get(target, 0)
                ticks = dur / per if per else 1
                return fmt(self.points(target, i) * ticks)
            if key == "t":
                e = self.effects.get(target, {}).get(i)
                return fmt(num(e.get("EffectAuraPeriod")) / 1000) if e else "?"
            if key == "d":
                d = self.duration.get(target, 0)
                if d <= 0:
                    return "?"
                return f"{fmt(d / 1000)} sec" if d < 60000 else f"{fmt(d / 60000)} min"
            if key == "h":
                return str(self.proc.get(target, "?"))
            if key == "a":
                e = self.effects.get(target, {}).get(i)
                return fmt(num(e.get("EffectRadiusIndex_0"))) if e else "?"
            return m.group(0)

        text = re.sub(r"\$(\d+)?([sSmMoOtTdDhHaA])(\d)?", sub, text)
        text = re.sub(r"\$l([^:;]+):([^;]+);", lambda m: m.group(2), text)  # plural forms
        text = re.sub(r"\$[\{<][^}>]*[\}>]", "?", text)
        return text.replace("\r", "").strip()


HOTFIX_FIELDS = ["ID", "Description_lang", "TierID", "Flags", "ColumnIndex", "TabID", "ClassID",
                 "SpecID", "SpellID", "OverridesSpellID", "RequiredSpellID", "CategoryMask",
                 "SpellRank", "PrereqTalent", "PrereqRank"]


def talent_hotfixes(build: str, refresh: bool = False) -> dict[int, dict]:
    """Server-pushed Talent rows (the static DB2 predates them), newest push wins.

    wago.tools/hotfixes lists every push it has seen for product wowf. Fetched
    politely (one page a second) and cached in .cache/wago/talent_hotfixes.json.
    """
    import html as _html
    cache = CACHE / "talent_hotfixes.json"
    if cache.exists() and not refresh:
        raw = json.loads(cache.read_text())
    else:
        raw, page, last = [], 1, 1
        while page <= last:
            url = f"https://wago.tools/hotfixes?product=wowf&search=talent%20%5B&page={page}"
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 forever-companion"})
            with urllib.request.urlopen(req, timeout=60) as r:
                t = r.read().decode("utf-8", "replace")
            m = re.search(r'data-page="([^"]+)"', t)
            h = json.loads(_html.unescape(m.group(1)))["props"]["hotfixes"]
            last = h.get("last_page", 1)
            raw += [x for x in h["data"] if x["table_name"] == "Talent"]
            page += 1
            time.sleep(1)
        cache.write_text(json.dumps(raw))
    best: dict[int, dict] = {}
    target = int(build.rsplit(".", 1)[-1])
    # A push only applies to the build it was made for; older builds' rows are baked in or obsolete.
    raw = [x for x in raw if int(x.get("build", 0)) >= target
           and isinstance(x.get("data"), list) and len(x["data"]) == len(HOTFIX_FIELDS)]
    for x in raw:
        rid = int(x["record_id"])
        key = (x["push_id"], x["created_at"])
        if rid not in best or key > best[rid]["_key"]:
            best[rid] = {"_key": key, **x}
    out = {}
    for rid, x in best.items():
        if x["status"] != 1 or not isinstance(x.get("data"), list):
            out[rid] = None  # deleted / invalidated
            continue
        d = dict(zip(HOTFIX_FIELDS, x["data"]))
        row = {"ID": str(rid), "TierID": d["TierID"], "ColumnIndex": d["ColumnIndex"], "TabID": d["TabID"]}
        for i, v in enumerate(d["SpellRank"]):
            row[f"SpellRank_{i}"] = v
        for i in range(3):
            row[f"PrereqTalent_{i}"] = d["PrereqTalent"][i]
            row[f"PrereqRank_{i}"] = d["PrereqRank"][i]
        out[rid] = row
    return out


CLASSIC_ERA_BUILD = "1.15.9.70576"


@functools.lru_cache(maxsize=1)
def classic_names() -> tuple[dict[int, str], dict[int, str]]:
    """Fallback names/text from the Classic Era client for spells Forever ships server-side."""
    names = {int(r["ID"]): r["Name_lang"] for r in rows(CLASSIC_ERA_BUILD, "SpellName")}
    descs = {int(r["ID"]): r["Description_lang"] for r in rows(CLASSIC_ERA_BUILD, "Spell")}
    return names, descs


def build_talents(build: str, sp: Spells, hotfixes: dict[int, dict] | None = None) -> dict:
    tabs = {}
    for r in rows(build, "TalentTab"):
        mask = int(num(r["ClassMask"]))
        if mask in CLASS_BY_MASK:
            tabs[int(r["ID"])] = {"name": r["Name_lang"], "class": CLASS_BY_MASK[mask],
                                  "order": int(num(r["OrderIndex"])), "talents": []}
    talent_rows = rows(build, "Talent")
    if hotfixes:
        merged = {int(r["ID"]): r for r in talent_rows}
        for rid, hr in hotfixes.items():
            if hr is None:
                merged.pop(rid, None)
            else:
                merged[rid] = {k: str(v) for k, v in hr.items()}
        talent_rows = list(merged.values())
    by_id = {}
    for r in talent_rows:
        tab = int(num(r["TabID"]))
        if tab not in tabs:
            continue
        ranks = [int(num(r[f"SpellRank_{i}"])) for i in range(9) if int(num(r[f"SpellRank_{i}"]))]
        if not ranks:
            continue
        first = ranks[0]
        t = {
            "id": int(r["ID"]), "name": sp.name.get(first, f"spell {first}"),
            "row": int(num(r["TierID"])), "col": int(num(r["ColumnIndex"])),
            "max": len(ranks), "spells": ranks,
            # Only rank 1 ships readable in this client (higher-rank rows are
            # server-side), so the text is rank 1's; values usually scale per rank.
            "desc": sp.render(first),
            "higherRanksInData": sum(1 for s in ranks[1:] if s in sp.name),
            "prereq": int(num(r["PrereqTalent_0"])) or None,
            "prereqRank": int(num(r["PrereqRank_0"])) + 1 if int(num(r["PrereqTalent_0"])) else None,
        }
        if first not in sp.name:
            cn, cd = classic_names()
            if first in cn:
                t["name"], t["nameFrom"] = cn[first], "classic"
                t["desc"] = re.sub(r"\$\w+", "?", cd.get(first, "")) + " (Classic Era text; Forever's version isn't in the client.)"
        tabs[tab]["talents"].append(t)
        by_id[t["id"]] = t
    for tab in tabs.values():
        tab["talents"].sort(key=lambda t: (t["row"], t["col"]))
        for t in tab["talents"]:
            if t["prereq"] and t["prereq"] in by_id:
                t["prereqName"] = by_id[t["prereq"]]["name"]
    out = defaultdict(list)
    for tid, tab in sorted(tabs.items(), key=lambda kv: (kv[1]["class"], kv[1]["order"])):
        out[tab["class"]].append({"id": tid, **tab})
    return dict(out)


HORDE_ONLY = ("Orgrimmar", "Undercity", "Thunder Bluff", "Silvermoon")


def race_bits(build: str) -> dict[int, str]:
    """PlayableRaceBit -> race name (bits 0-31 live in RaceMasks_0, 32-63 in RaceMasks_1)."""
    out = {}
    for r in rows(build, "ChrRaces"):
        b = int(num(r.get("PlayableRaceBit")))
        if b >= 0 and b not in out:
            out[b] = r["Name_lang"]
    return out


def races_for(r: dict, bits: dict[int, str]) -> list[str] | None:
    m0, m1 = int(num(r.get("RaceMasks_0"))), int(num(r.get("RaceMasks_1")))
    if m0 in (0, -1) and m1 in (0, -1):
        return None  # every race
    names = [n for b, n in bits.items() if (b < 32 and m0 not in (0, -1) and m0 & (1 << b))
             or (b >= 32 and m1 not in (0, -1) and m1 & (1 << (b - 32)))]
    return sorted(set(names)) or None


def build_class_spells(build: str, sp: Spells, talent_spells: set[int]) -> dict:
    """Class abilities with their learn level, from the class skill lines (race locks kept)."""
    sla = rows(build, "SkillLineAbility")
    bits = race_bits(build)
    out = {}
    for cls, lines in CLASS_SKILLLINES.items():
        seen = {}
        cmask = 1 << (CLASS_ID[cls] - 1)
        for r in sla:
            if int(num(r["SkillLine"])) not in lines:
                continue
            cm = int(num(r["ClassMask"]))
            if cm and not (cm & cmask):
                continue
            sid = int(num(r["Spell"]))
            name = sp.name.get(sid)
            lvl = sp.level.get(sid, 0)
            if not name or lvl <= 0 or sid in talent_spells or int(num(r["AcquireMethod"])) == 3:
                continue
            if any(h in name for h in HORDE_ONLY):
                continue
            key = (name, lvl)
            if key not in seen:
                entry = {"level": lvl, "name": name, "spell": sid, "line": int(num(r["SkillLine"]))}
                races = races_for(r, bits)
                if races:
                    entry["races"] = races
                seen[key] = entry
        out[cls] = sorted(seen.values(), key=lambda s: (s["level"], s["name"]))
    return out


def build_combos(build: str) -> dict:
    races = {int(r["ID"]): r for r in rows(build, "ChrRaces")}
    combos = defaultdict(list)
    for r in rows(build, "CharBaseInfo"):
        race = races.get(int(num(r["RaceID"])))
        cid = int(num(r["ClassID"]))
        cls = next((k for k, v in CLASS_ID.items() if v == cid), None)
        if race and cls:
            combos[race["Name_lang"]].append(cls)
    return {k: sorted(set(v)) for k, v in combos.items()}


TF_URL = "https://talentsforever.com/talents.js"
TF_CREDIT = "Talent trees: talentsforever.com (CC BY 4.0), read from the WoW Forever beta client build 1.60.1.70630 plus the server's Oct 28/30 hotfixes"


def forever_trees(sp: Spells, client_talents: dict, refresh: bool = False) -> tuple[dict, dict]:
    """The real Forever talent trees.

    The client's readable Talent table (IDs 23-1703) is the legacy tree; Forever's own rows
    sit in an encrypted section wago can't read yet. talentsforever.com publishes the trees
    from the Forever client plus server hotfixes, every rank's text, under CC BY 4.0.
    Spell IDs (for Wowhead links) come from the client where the names match.
    """
    cache = CACHE.parent / "talentsforever.js"
    if refresh or not cache.exists():
        req = urllib.request.Request(TF_URL, headers={"User-Agent": "Mozilla/5.0 forever-companion"})
        with urllib.request.urlopen(req, timeout=60) as r:
            cache.write_bytes(r.read())
    raw = cache.read_text(encoding="utf-8")
    body = raw.split("=", 1)[1]
    body = body[: body.index("};\nwindow.") + 1] if "};\nwindow." in body else body.strip().rstrip(";")
    tf = json.loads(body)
    by_name_client = {}
    for cls_name, tabs in client_talents.items():
        for tab in tabs:
            for t in tab["talents"]:
                by_name_client[(cls_name, t["name"])] = t["spells"][0]
    name_to_ids = defaultdict(list)
    for sid, n in sp.name.items():
        name_to_ids[n].append(sid)
    out, stats = {}, {}
    for cls_name in CLASS_ID:
        if cls_name not in tf:
            continue
        trees, matched = [], 0
        for order, tr in enumerate(tf[cls_name]["trees"]):
            tals = []
            for x in tr["talents"]:
                sid = by_name_client.get((cls_name, x["name"]))
                if sid:
                    matched += 1
                elif len(name_to_ids.get(x["name"], [])) == 1:
                    sid = name_to_ids[x["name"]][0]
                ranks = [str(d) for d in x.get("desc", [])]
                tals.append({
                    "id": f"{tr['name']}:{x['name']}", "name": x["name"],
                    "row": int(x["row"]) - 1, "col": int(x["col"]) - 1, "max": int(x["max"]),
                    "desc": ranks[0] if ranks else "", "ranks": ranks,
                    "spells": [sid] if sid else [], "spell": sid,
                    "reqName": x.get("req"), "status": (x.get("classic") or {}).get("status"),
                    "hotfix": bool(x.get("hotfix")), "complete": x.get("complete"),
                })
            ids = {t["name"]: t["id"] for t in tals}
            for t in tals:
                t["prereq"] = ids.get(t.pop("reqName")) if t.get("reqName") else None
                if t["prereq"]:
                    t["prereqName"] = t["prereq"].split(":", 1)[1]
                t.pop("reqName", None)
            tals.sort(key=lambda t: (t["row"], t["col"]))
            trees.append({"id": tr["name"], "name": tr["name"], "class": cls_name, "order": order, "talents": tals})
        out[cls_name] = trees
        stats[cls_name] = {"talents": sum(len(t["talents"]) for t in trees), "sameAsClientTable": matched,
                           "note": tf[cls_name].get("source", "")}
    return out, stats


def controls(talents: dict, sp: Spells) -> list[str]:
    """Known-positive checks against facts confirmed by Blizzard / the Oct 30 datamine."""
    problems = []
    sm = next((t for tab in talents.get("Warlock", []) for t in tab["talents"] if t["name"] == "Shadow Mastery"), None)
    # Blizzard Oct 15: Shadow Mastery 2/4/6/8/10% (was 1-5%). Rank 1 must read 2%, 5 ranks.
    ranks = (sm or {}).get("ranks") or [(sm or {}).get("desc", "")]
    vals = [(re.findall(r"(\d+)%", r) or ["?"])[0] for r in ranks]
    if vals not in (["2", "4", "6", "8", "10"], ["2"]) or (sm or {}).get("max") != 5:
        problems.append(f"Shadow Mastery reads {vals} (max {(sm or {}).get('max')}), expected 2/4/6/8/10% x5")
    ice = [sid for sid, n in sp.name.items() if n == "Ice Lance" and sp.cooldown.get(sid)]
    if not any(sp.cooldown[s] == 8000 for s in ice):
        problems.append(f"Ice Lance cooldowns {[sp.cooldown.get(s) for s in ice]}, expected 8000 ms")
    return problems


def write_sources() -> None:
    """SOURCES.md: every URL the research cites, by site, with how often and at what confidence."""
    from urllib.parse import urlparse
    seen: dict[str, dict] = {}
    confs: dict[str, dict] = defaultdict(lambda: defaultdict(int))

    def walk(x, conf=None):
        if isinstance(x, dict):
            c = x.get("conf", conf)
            for k, v in x.items():
                if k in ("src", "also") and v:
                    for u in (v if isinstance(v, list) else [v]):
                        if isinstance(u, str) and u.startswith("http"):
                            seen.setdefault(u, {"n": 0})["n"] += 1
                            confs[urlparse(u).netloc.replace("www.", "")][c or "?"] += 1
                else:
                    walk(v, c)
        elif isinstance(x, list):
            for v in x:
                walk(v, conf)

    for f in sorted((HERE / "research").glob("*.json")):
        if not f.name.startswith("_"):
            try:
                walk(json.loads(f.read_text(encoding="utf-8")))
            except json.JSONDecodeError:
                pass
    by_site = defaultdict(list)
    for u, v in seen.items():
        by_site[urlparse(u).netloc.replace("www.", "")].append((v["n"], u))
    lines = ["# Sources", "",
             "Generated by `tools/build_data.py` from every `src` in `research/*.json`, plus the two data sources the builder reads directly.",
             "",
             "| Source | What it supplied |", "|---|---|",
             "| wago.tools DB2, build 1.60.1.70707 | The installed client's own tables: trainer levels, race/class combos, items, flight paths, Legacy challenges and perks |",
             f"| talentsforever.com (CC BY 4.0) | Forever talent trees with every rank's text, plus the server's Oct 28/30 hotfixes. {TF_CREDIT}. |",
             "| Wowhead | Linked from every spell, item and quest, but never scraped, because it blocks automated reads |",
             "", "## Cited in research (site · citations · confidence mix)", ""]
    for site, items in sorted(by_site.items(), key=lambda kv: -sum(n for n, _ in kv[1])):
        mix = ", ".join(f"{k} {v}" for k, v in sorted(confs[site].items(), key=lambda kv: -kv[1]))
        lines.append(f"### {site} · {sum(n for n, _ in items)} · {mix}")
        for n, u in sorted(items, reverse=True)[:12]:
            lines.append(f"- {u} ({n})")
        if len(items) > 12:
            lines.append(f"- … {len(items) - 12} more pages")
        lines.append("")
    (HERE / "SOURCES.md").write_text("\n".join(lines), encoding="utf-8")


# A JSON file name, or any snake_case name (pre_raid_targets, loot_of_note) sitting in text a reader sees.
RAW_NAME = re.compile(r"\b\w+\.json\b|(?<![\w/.-])[a-z]+(?:_[a-z0-9]+)+(?![\w/.-])")
ENUM_KEYS = {"speed"}  # fields whose values are codes the app turns into labels, not text


def raw_names(o, path=""):
    """Yield (path, hit) for text that shows the reader a JSON key or file name instead of a page in the app."""
    if isinstance(o, dict):
        for k, v in o.items():
            yield from raw_names(v, f"{path}/{k}")
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from raw_names(v, f"{path}/{i}")
    elif (isinstance(o, str) and path != "/file" and path.rsplit("/", 1)[-1] not in ENUM_KEYS
          and "http" not in o and (m := RAW_NAME.search(o))):
        yield path, m.group(0)


def bundle_research() -> None:
    """research/*.json -> data/research.js (window.WF_RESEARCH). Bad JSON is reported, not fatal."""
    out = {"classes": {}, "route": {}, "economy": {}, "meta": {"files": []}}
    for f in sorted((HERE / "research").glob("*.json")):
        if f.name.startswith("_"):
            continue
        try:
            d = json.loads(f.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            print(f"research: {f.name} is not valid JSON ({exc}); skipped", file=sys.stderr)
            continue
        for p, hit in raw_names(d):
            print(f"research: {f.name}{p} shows a raw data name ({hit!r}); reword it", file=sys.stderr)
        out["meta"]["files"].append({"name": f.name, "checked": d.get("checked") if isinstance(d, dict) else None})
        if f.name.startswith("class_") and isinstance(d, dict):
            out["classes"][d.get("class") or f.stem[6:].title()] = d
        elif f.name.startswith("route"):
            out["route"] = d
        elif f.name.startswith("economy"):
            out["economy"] = d
        else:
            out.setdefault("extra", {})[f.stem] = d
    write_sources()
    js = "window.WF_RESEARCH = " + json.dumps(out, separators=(",", ":"), ensure_ascii=False) + ";\n"
    (HERE / "data" / "research.js").write_text(js, encoding="utf-8")
    print(f"wrote data/research.js ({len(js)//1024} KB, {len(out['meta']['files'])} files)")


ITEM_CONTROLS = {2589: ("Linen Cloth", 13), 2318: ("Light Leather", 15), 2770: ("Copper Ore", 5)}


def build_items(build: str) -> int:
    """Every trade good (Item class 7) with its vendor prices, from the client's ItemSparse + Item tables.

    Writes data/items.js. Prices are copper; `b` is the price of a vendor bundle of `vs`. A sell price of 0 means
    vendors won't buy it; enchanting materials sell for 1c, which is a placeholder, not a floor. Keyed by item ID
    (some names repeat). Stops without writing if the known prices don't match."""
    sparse = {int(r["ID"]): r for r in csv.DictReader(fetch(build, "ItemSparse").open(encoding="utf-8"))}
    out = {}
    for r in csv.DictReader(fetch(build, "Item").open(encoding="utf-8")):
        if int(num(r.get("ClassID"))) != 7:
            continue
        iid = int(r["ID"])
        s = sparse.get(iid)
        if not s or not s.get("Display_lang"):
            continue  # about 50 trade goods have no readable ItemSparse row in this export
        out[str(iid)] = {"n": s["Display_lang"], "s": int(num(s.get("SellPrice"))), "b": int(num(s.get("BuyPrice"))),
                         "vs": max(1, int(num(s.get("VendorStackCount")))), "st": max(1, int(num(s.get("Stackable")))),
                         "q": int(num(s.get("OverallQualityID"))), "il": int(num(s.get("ItemLevel"))), "sc": int(num(r.get("SubclassID")))}
    bad = [f"{n} ({iid}) sells for {out.get(str(iid), {}).get('s')}c, expected {c}c"
           for iid, (n, c) in ITEM_CONTROLS.items() if out.get(str(iid), {}).get("s") != c]
    if bad:
        print("ITEM CONTROL FAILED:\n  " + "\n  ".join(bad), file=sys.stderr)
        return 2
    js = "window.WF_ITEMS = " + json.dumps({"build": build, "items": out}, separators=(",", ":"), ensure_ascii=False) + ";\n"
    (HERE / "data" / "items.js").write_text(js, encoding="utf-8")
    # The ForeverCompanion addon asks Auctionator for the price of each of these at logout.
    ids = sorted(int(i) for i in out)
    lua = ("-- Generated by tools/build_data.py --items from the client's trade goods (build " + build + "). Don't edit by hand.\n"
           "ForeverCompanionItems = {\n" + "".join(f"  {', '.join(str(i) for i in ids[k:k + 12])},\n" for k in range(0, len(ids), 12)) + "}\n")
    (HERE / "addon" / "ForeverCompanion").mkdir(parents=True, exist_ok=True)
    (HERE / "addon" / "ForeverCompanion" / "Items.lua").write_text(lua, encoding="utf-8")
    print(f"items: {len(out)} trade goods; controls ok (Linen 13c, Light Leather 15c, Copper Ore 5c); wrote data/items.js ({len(js) // 1024} KB)")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--build", default=DEFAULT_BUILD)
    ap.add_argument("--refresh-hotfixes", action="store_true", help="re-download server-pushed Talent rows")
    ap.add_argument("--no-hotfixes", action="store_true")
    ap.add_argument("--bundle", action="store_true", help="only re-bundle research/*.json into data/research.js")
    ap.add_argument("--items", action="store_true", help="only rebuild data/items.js (trade goods and vendor prices)")
    args = ap.parse_args()
    if args.bundle:
        bundle_research()
        return 0
    if args.items:
        return build_items(args.build)
    for t in TABLES:
        fetch(args.build, t)
    sp = Spells(args.build)
    hf = None if args.no_hotfixes else talent_hotfixes(args.build, args.refresh_hotfixes)
    if hf is not None:
        print(f"talent hotfixes: {sum(1 for v in hf.values() if v)} rows updated, {sum(1 for v in hf.values() if v is None)} removed")
    client_talents = build_talents(args.build, sp, hf)
    talents, tree_stats = forever_trees(sp, client_talents, args.refresh_hotfixes)
    for c, st in tree_stats.items():
        print(f"  {c:8} {st['talents']} talents, {st['sameAsClientTable']} also in the client's legacy table")
    bad = controls(talents, sp)
    if bad:
        print("CONTROL FAILED:\n  " + "\n  ".join(bad), file=sys.stderr)
        return 2
    print("controls ok: Shadow Mastery 2/4/6/8/10% (x5), Ice Lance 8 s cooldown")
    # Spells that are talents in Forever stay off the trainer list. A legacy-tree talent stays off too if Forever kept it
    # as a talent, or if it has no real learn level (passives like Arcane Focus sit at level 1 in the client tables).
    # What gets through: classic talents Forever now trains, e.g. Aimed Shot at 20 (SkillLineAbility, AcquireMethod 0).
    forever_names = {t["name"].lower() for tabs in talents.values() for tab in tabs for t in tab["talents"]}
    talent_spells = {s for tabs in talents.values() for tab in tabs for t in tab["talents"] for s in t["spells"]}
    talent_spells |= {s for tabs in client_talents.values() for tab in tabs for t in tab["talents"] for s in t["spells"]
                      if t["name"].lower() in forever_names or sp.level.get(s, 0) <= 1}
    game = {
        "build": args.build,
        "generated": time.strftime("%Y-%m-%d %H:%M %Z"),
        "source": f"wago.tools DB2 build {args.build}" + ("" if args.no_hotfixes else " + server-pushed Talent hotfixes"),
        "talents": talents,
        "talentSource": TF_CREDIT,
        "talentStats": tree_stats,
        "classSpells": build_class_spells(args.build, sp, talent_spells),
        "combos": build_combos(args.build),
    }
    (HERE / "data").mkdir(exist_ok=True)
    (HERE / "research").mkdir(exist_ok=True)
    js = "window.WF_GAME = " + json.dumps(game, separators=(",", ":"), ensure_ascii=False) + ";\n"
    (HERE / "data" / "gamedata.js").write_text(js, encoding="utf-8")
    ref = {c: [{"tree": tab["name"], "talents": [
        {"name": t["name"], "row": t["row"] + 1, "col": t["col"] + 1, "max": t["max"],
         "requires": t.get("prereqName"), "maxRankText": (t.get("ranks") or [t["desc"]])[-1][:240],
         "vsClassic": t.get("status")} for t in tab["talents"]]}
        for tab in tabs] for c, tabs in talents.items()}
    (HERE / "research" / "_talents_reference.json").write_text(json.dumps(ref, indent=1, ensure_ascii=False), encoding="utf-8")
    n_t = sum(len(tab["talents"]) for tabs in talents.values() for tab in tabs)
    n_s = sum(len(v) for v in game["classSpells"].values())
    print(f"talents: {n_t} in {sum(len(v) for v in talents.values())} trees; class spells: {n_s}; combos: {len(game['combos'])} races")
    print(f"wrote data/gamedata.js ({len(js)//1024} KB)")
    bundle_research()
    return 0


if __name__ == "__main__":
    sys.exit(main())
