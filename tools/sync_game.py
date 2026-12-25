#!/usr/bin/env python3
"""Read your WoW: Forever saved files and update the companion with your real numbers (data/live.js).

Sources, all read-only:
  - ForeverCompanion.lua (our addon): each character's level, XP, rested XP, gold, zone, profession skills, and
    the auction prices it pulled from Auctionator's public API at logout.
  - Syndicator.lua (Baganator's data addon): what each character holds in bags, bank tabs and mail.
It never writes to the WoW folder. Each source gets a status (ok, stale, missing or failed with the reason), and
a source that failed to parse contributes nothing, so a broken file can never show up as "your scan".

Usage: python3 tools/sync_game.py [--wow <World of Warcraft folder>] [--wtf <WTF/Account dir>] [--out <data/live.js>] [--quiet]
Run it after you log out. It finds the usual Mac and Windows installs on its own; --wow points it at any other.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import tempfile
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
# Where WoW usually lives. The first one that exists wins; --wow or --wtf overrides.
WOW_FOLDERS = [Path("/Applications/World of Warcraft"), Path("C:/Program Files (x86)/World of Warcraft"),
               Path("C:/Program Files/World of Warcraft"), Path.home() / "Games" / "World of Warcraft"]


def account_dir(wow: Path | None = None) -> Path:
    """WTF/Account inside the Forever client folder (_forever_) of the given or the first installed WoW."""
    for base in [wow] if wow else WOW_FOLDERS:
        if (base / "_forever_").is_dir() or wow:
            return base / "_forever_" / "WTF" / "Account"
    return WOW_FOLDERS[0] / "_forever_" / "WTF" / "Account"


WTF = account_dir()
STALE_DAYS = 3
CLASS = {"WARRIOR": "Warrior", "PALADIN": "Paladin", "HUNTER": "Hunter", "ROGUE": "Rogue", "PRIEST": "Priest",
         "SHAMAN": "Shaman", "MAGE": "Mage", "WARLOCK": "Warlock", "DRUID": "Druid"}


class LuaError(ValueError):
    pass


class Lua:
    """Parses the subset of Lua that WoW writes in SavedVariables: NAME = <value> assignments, tables with
    ["key"] = / [n] = / bare-name = / positional entries, strings with escapes, numbers, true, false, nil.
    Nothing is evaluated. Tables whose keys are exactly 1..n become lists."""

    NUM = re.compile(r"-?(?:0[xX][0-9a-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)")
    NAME = re.compile(r"[A-Za-z_][A-Za-z0-9_]*")

    def __init__(self, text: str):
        self.s, self.i, self.depth = text, 0, 0

    def fail(self, what: str):
        line = self.s.count("\n", 0, self.i) + 1
        raise LuaError(f"{what} at line {line}")

    def ws(self):
        s = self.s
        while self.i < len(s):
            c = s[self.i]
            if c in " \t\r\n":
                self.i += 1
            elif s.startswith("--[[", self.i):
                j = s.find("]]", self.i)
                self.i = len(s) if j < 0 else j + 2
            elif s.startswith("--", self.i):
                j = s.find("\n", self.i)
                self.i = len(s) if j < 0 else j + 1
            else:
                break

    def assignments(self) -> dict:
        out = {}
        self.ws()
        while self.i < len(self.s):
            m = self.NAME.match(self.s, self.i)
            if not m:
                self.fail("expected a variable name")
            self.i = m.end()
            self.ws()
            if self.s[self.i:self.i + 1] != "=":
                self.fail("expected '='")
            self.i += 1
            self.ws()
            out[m.group(0)] = self.value()
            self.ws()
        return out

    def value(self):
        self.ws()
        if self.i >= len(self.s):
            self.fail("unexpected end of file")
        c = self.s[self.i]
        if c == "{":
            return self.table()
        if c in "\"'":
            return self.string()
        for word, val in (("true", True), ("false", False), ("nil", None)):
            if self.s.startswith(word, self.i) and not self.s[self.i + len(word):self.i + len(word) + 1].isalnum():
                self.i += len(word)
                return val
        m = self.NUM.match(self.s, self.i)
        if m:
            self.i = m.end()
            t = m.group(0)
            if t.lower().startswith(("0x", "-0x")):
                return int(t, 16)
            return float(t) if any(ch in t for ch in ".eE") else int(t)
        self.fail(f"unexpected {c!r}")

    def string(self) -> str:
        q, s, out = self.s[self.i], self.s, []
        self.i += 1
        esc = {"n": "\n", "t": "\t", "r": "\r", "a": "\a", "b": "\b", "f": "\f", "v": "\v", "\\": "\\", '"': '"', "'": "'", "\n": "\n"}
        while True:
            if self.i >= len(s):
                self.fail("unterminated string")
            c = s[self.i]
            if c == q:
                self.i += 1
                return "".join(out)
            if c == "\\":
                n = s[self.i + 1:self.i + 2]
                if n in esc:
                    out.append(esc[n])
                    self.i += 2
                elif n.isdigit():
                    m = re.match(r"\d{1,3}", s[self.i + 1:])
                    out.append(chr(int(m.group(0))))
                    self.i += 1 + len(m.group(0))
                elif n == "x":
                    out.append(chr(int(s[self.i + 2:self.i + 4], 16)))
                    self.i += 4
                elif n == "z":
                    self.i += 2
                    while self.i < len(s) and s[self.i] in " \t\r\n":
                        self.i += 1
                else:
                    self.fail("bad escape")
            else:
                out.append(c)
                self.i += 1

    def table(self):
        self.depth += 1
        if self.depth > 200:
            self.fail("tables nested too deep")
        self.i += 1  # {
        d, nxt = {}, 1
        while True:
            self.ws()
            if self.i >= len(self.s):
                self.fail("unterminated table")
            c = self.s[self.i]
            if c == "}":
                self.i += 1
                break
            if c == "[" and self.s[self.i + 1:self.i + 2] not in "[=":
                self.i += 1
                key = self.value()
                self.ws()
                if self.s[self.i:self.i + 1] != "]":
                    self.fail("expected ']'")
                self.i += 1
                self.ws()
                if self.s[self.i:self.i + 1] != "=":
                    self.fail("expected '='")
                self.i += 1
                d[key] = self.value()
            else:
                m = self.NAME.match(self.s, self.i)
                after = m and self.s[m.end():].lstrip(" \t")[:2]
                if m and after and after[0] == "=" and after[:2] != "==" and m.group(0) not in ("true", "false", "nil"):
                    self.i = m.end()
                    self.ws()
                    self.i += 1
                    d[m.group(0)] = self.value()
                else:
                    d[nxt] = self.value()
                    nxt += 1
            self.ws()
            if self.s[self.i:self.i + 1] in (",", ";"):
                self.i += 1
        self.depth -= 1
        if d and all(isinstance(k, int) for k in d) and sorted(d) == list(range(1, len(d) + 1)):
            return [d[k] for k in range(1, len(d) + 1)]
        return d if d else []


def read_saved(path: Path) -> tuple[dict | None, str]:
    """Parse one SavedVariables file; fall back to its .bak copy if the main file is broken."""
    errors = []
    for p in (path, path.with_name(path.name + ".bak")):
        if not p.exists():
            continue
        try:
            return Lua(p.read_text(encoding="utf-8", errors="replace")).assignments(), f"read {p.name}"
        except (LuaError, RecursionError, ValueError, IndexError) as exc:
            errors.append(f"{p.name}: {exc}")
    return None, "; ".join(errors) if errors else "no file yet (written at your first logout with the addon on)"


def items_in(char: dict, now: float) -> dict[int, int]:
    """Count what a Syndicator character holds: bags, bank tabs and unexpired mail."""
    counts: dict[int, int] = {}

    def add(it):
        if isinstance(it, dict) and it.get("itemID"):
            counts[int(it["itemID"])] = counts.get(int(it["itemID"]), 0) + int(it.get("itemCount") or 1)

    for bag in char.get("bags") or []:
        for it in (bag if isinstance(bag, list) else (bag or {}).values() if isinstance(bag, dict) else []):
            add(it)
    for tab in char.get("bankTabs") or []:
        slots = (tab or {}).get("slots") if isinstance(tab, dict) else None
        for it in (slots if isinstance(slots, list) else (slots or {}).values() if isinstance(slots, dict) else []):
            add(it)
    for it in char.get("mail") or []:
        if isinstance(it, dict) and (it.get("expirationTime") or now + 1) > now:
            add(it)
    return counts


def sync(wtf: Path, tracked: set[int] | None = None, now: float | None = None) -> dict:
    now = now or time.time()
    sources = {"companion": {"state": "missing", "detail": "", "files": []}, "syndicator": {"state": "missing", "detail": "", "files": []}}
    chars: dict[str, dict] = {}
    prices: dict[str, dict] = {}
    held: dict[str, dict] = {}
    accounts = sorted(p for p in wtf.glob("*/SavedVariables") if p.is_dir()) if wtf.exists() else []
    for sv in accounts:
        acct = sv.parent.name
        for key, fname in (("companion", "ForeverCompanion.lua"), ("syndicator", "Syndicator.lua")):
            path = sv / fname
            if not path.exists() and not path.with_name(fname + ".bak").exists():
                continue
            data, note = read_saved(path)
            src = sources[key]
            src["files"].append({"account": acct, "file": fname, "modified": int(path.stat().st_mtime) if path.exists() else None, "result": "ok" if data else "failed", "note": note})
            if data is None:
                continue
            if key == "companion":
                db = data.get("FOREVER_COMPANION_DB") or {}
                for ck, c in (db.get("chars") or {}).items():
                    if isinstance(c, dict) and (ck not in chars or (c.get("at") or 0) > (chars[ck].get("at") or 0)):
                        chars[ck] = dict(c, key=ck, account=acct)
                for rs, book in (db.get("prices") or {}).items():
                    dest = prices.setdefault(rs, {})
                    items = book.items() if isinstance(book, dict) else enumerate(book or [], 1)
                    for iid, e in items:
                        if isinstance(e, dict) and e.get("p") and (tracked is None or int(iid) in tracked):
                            if str(iid) not in dest or (e.get("t") or 0) > (dest[str(iid)].get("t") or 0):
                                dest[str(iid)] = {"p": e["p"], "age": e.get("a"), "t": e.get("t")}
            else:
                for ck, c in ((data.get("SYNDICATOR_DATA") or {}).get("Characters") or {}).items():
                    if not isinstance(c, dict):
                        continue
                    counts = items_in(c, now)
                    if tracked is not None:
                        counts = {k: v for k, v in counts.items() if k in tracked}
                    det = c.get("details") or {}
                    held[ck] = {"money": c.get("money"), "class": det.get("className"), "faction": det.get("faction"), "items": {str(k): v for k, v in sorted(counts.items())}}
    for key, src in sources.items():
        ok = [f for f in src["files"] if f["result"] == "ok"]
        bad = [f for f in src["files"] if f["result"] != "ok"]
        if not src["files"]:
            src["detail"] = "no file yet: it appears after your first logout with the addon on"
            continue
        newest = max((f["modified"] or 0) for f in ok) if ok else 0
        age_days = (now - newest) / 86400 if newest else None
        src["state"] = ("failed" if not ok else "partial" if bad else
                        "stale" if age_days is not None and age_days > STALE_DAYS else "ok")
        src["detail"] = "; ".join(f"{f['account']} {f['file']}: {f['note']}" for f in bad) or f"read {len(ok)} file(s)"
        src["ageDays"] = round(age_days, 2) if age_days is not None else None
    out_chars = []
    for ck, c in sorted(chars.items()):
        h = held.get(ck) or {}
        out_chars.append({"key": ck, "name": c.get("name"), "ruleset": c.get("ruleset"), "class": CLASS.get(str(c.get("class") or "").upper(), c.get("class")),
                          "race": c.get("race"), "faction": c.get("faction"), "level": c.get("level"), "xp": c.get("xp"), "xpMax": c.get("xpMax"),
                          "rested": c.get("rested"), "money": c.get("money"), "zone": c.get("zone"), "subzone": c.get("subzone"),
                          "profs": c.get("profs") or {}, "at": c.get("at"), "items": h.get("items") or {}})
    for ck, h in sorted(held.items()):  # characters Syndicator knows but our addon hasn't seen yet
        if ck not in chars:
            out_chars.append({"key": ck, "name": ck.rsplit("-", 1)[0], "ruleset": ck.rsplit("-", 1)[-1] if "-" in ck else None,
                              "class": CLASS.get(str(h.get("class") or "").upper(), h.get("class")), "money": h.get("money"), "items": h.get("items") or {}, "partial": True})
    return {"v": 1, "synced": int(now), "sources": sources, "chars": out_chars, "prices": prices}


def tracked_items() -> set[int] | None:
    path = HERE / "data" / "items.js"
    if not path.exists():
        return None
    s = path.read_text(encoding="utf-8")
    return {int(k) for k in json.loads(s[s.index("=") + 1:].strip().rstrip(";"))["items"]}


def write_live(live: dict, out: Path):
    js = "window.WF_LIVE = " + json.dumps(live, separators=(",", ":"), ensure_ascii=False) + ";\n"
    out.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=str(out.parent), prefix=".live.", suffix=".js")
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        f.write(js)
    os.replace(tmp, out)  # atomic: the guide never reads a half-written file


def main() -> int:
    ap = argparse.ArgumentParser(description="Read your WoW: Forever saved files into the companion (data/live.js).")
    ap.add_argument("--wow", type=Path, help="your World of Warcraft folder, if it isn't in the usual place")
    ap.add_argument("--wtf", type=Path, help="the WTF/Account folder itself (overrides --wow)")
    ap.add_argument("--out", type=Path, default=HERE / "data" / "live.js")
    ap.add_argument("--quiet", action="store_true")
    a = ap.parse_args()
    wtf = a.wtf or account_dir(a.wow)
    if not wtf.is_dir():  # nothing to read, so keep what the last good sync wrote; say so even with --quiet
        print(f"no WoW: Forever account folder at {wtf}; log in and out once, or pass --wow <your World of Warcraft folder>. "
              f"Nothing was changed.", file=sys.stderr)
        return 1
    live = sync(wtf, tracked_items())
    write_live(live, a.out)
    if not a.quiet:
        s = live["sources"]
        print(f"synced {time.strftime('%H:%M:%S')}: {len(live['chars'])} character(s), "
              f"{sum(len(b) for b in live['prices'].values())} prices in {', '.join(live['prices']) or 'no ruleset yet'}; "
              f"companion {s['companion']['state']}, syndicator {s['syndicator']['state']}")
        for k, v in s.items():
            if v["state"] in ("failed", "stale"):
                print(f"  {k}: {v['state']}: {v['detail']}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
