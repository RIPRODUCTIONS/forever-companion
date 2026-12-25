#!/usr/bin/env python3
"""Tests for tools/sync_game.py against fixtures in the formats WoW writes. Run: python3 tools/test_sync.py
The ForeverCompanion fixture comes from running the real addon out of game (lua tools/test_addon.lua)."""
from __future__ import annotations

import io
import os
import shutil
import subprocess
import sys
import tempfile
import time
import types
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sync_game as sg  # noqa: E402

FIX = Path(__file__).resolve().parent / "fixtures"
fails = 0


def check(cond, what):
    global fails
    print(("ok   " if cond else "FAIL ") + what)
    fails += 0 if cond else 1


def wtf(tmp: Path, layout: dict[str, dict[str, str]]) -> Path:
    for acct, files in layout.items():
        sv = tmp / acct / "SavedVariables"
        sv.mkdir(parents=True, exist_ok=True)
        for name, fixture in files.items():
            shutil.copy(FIX / fixture, sv / name)
    return tmp


# 1. The parser handles what WoW writes
L = sg.Lua('X = { ["a"] = "q\\"b\\\\c\\n\\065", [9] = 3.5, name = true, {}, -- [1]\n { 7, 8 }, -- [2]\n }').assignments()["X"]
check(L["a"] == 'q"b\\c\nA' and L[9] == 3.5 and L["name"] is True, "parser: escapes, numbers, bare names")
check(L[1] == [] and L[2] == [7, 8], "parser: positional entries and -- [n] comments")
try:
    sg.Lua("X = { [1] = 2,").assignments()
    check(False, "parser: a truncated file raises")
except sg.LuaError as exc:
    check("unterminated" in str(exc) or "end of file" in str(exc), f"parser: a truncated file raises ({exc})")

now = time.time()
tracked = sg.tracked_items()
with tempfile.TemporaryDirectory() as d:
    w = wtf(Path(d), {"TEST#1": {"ForeverCompanion.lua": "ForeverCompanion.lua", "Syndicator.lua": "Syndicator.lua"},
                      "TEST#2": {"ForeverCompanion.lua": "Broken.lua"}})
    live = sg.sync(w, tracked, now=now)
    chars = {c["key"]: c for c in live["chars"]}
    r = chars.get("Testchar-PvE") or {}
    # 2. Characters, skills and gold from our addon
    check(r.get("level") == 12 and r.get("money") == 15342 and r.get("class") == "Hunter" and r.get("ruleset") == "PvE", "character: level, gold, class and ruleset")
    check((r.get("profs") or {}).get("Skinning", {}).get("rank") == 112, "character: profession skills")
    # 3. What they hold, from Syndicator: bags 18 + bank 20 Light Leather; the expired mail with 99 is ignored
    check(r.get("items", {}).get("2318") == 38 and r.get("items", {}).get("2589") == 7 and r.get("items", {}).get("2319") == 5, "items: bags + bank + unexpired mail, expired mail ignored")
    # 4. Prices from Auctionator through our addon
    check(live["prices"].get("PvE", {}).get("2318", {}).get("p") == 120 and live["prices"]["PvE"].get("2319", {}).get("p") == 230.5, "prices: saved through Auctionator's API")
    # 5. The broken file fails loudly and contributes nothing
    comp = live["sources"]["companion"]
    check(comp["state"] == "partial" and "TEST#2" in comp["detail"], f"broken file reported: {comp['state']}: {comp['detail'][:90]}")
    check("Broken-PvE" not in chars, "broken file's character is never used")
    check(live["prices"]["PvE"]["2318"]["p"] != 1, "broken file's prices are never shown as your scan")
    # 6. A character only Syndicator knows still shows, marked partial
    m = chars.get("Mage Skyborne-PvE") or {}
    check(m.get("partial") and m.get("class") == "Mage" and m.get("money") == 250, "Syndicator-only character appears as partial")

with tempfile.TemporaryDirectory() as d:
    live = sg.sync(wtf(Path(d), {"TEST#1": {"ForeverCompanion.lua": "Broken.lua"}}), tracked, now=now)
    check(live["sources"]["companion"]["state"] == "failed" and not live["prices"] and not live["chars"], "only a broken file: failed, no prices, no characters")
with tempfile.TemporaryDirectory() as d:
    live = sg.sync(Path(d), tracked, now=now)
    check(live["sources"]["companion"]["state"] == "missing" and live["sources"]["syndicator"]["state"] == "missing", "no files yet: missing, with a plain explanation")
with tempfile.TemporaryDirectory() as d:
    w = wtf(Path(d), {"TEST#1": {"ForeverCompanion.lua": "ForeverCompanion.lua"}})
    old = now - 5 * 86400
    os.utime(w / "TEST#1" / "SavedVariables" / "ForeverCompanion.lua", (old, old))
    check(sg.sync(w, tracked, now=now)["sources"]["companion"]["state"] == "stale", "files older than 3 days: stale")
with tempfile.TemporaryDirectory() as d:
    out = Path(d) / "data" / "live.js"
    sg.write_live({"v": 1, "chars": []}, out)
    check(out.read_text().startswith("window.WF_LIVE = ") and not list(out.parent.glob(".live.*")), "live.js is written atomically, no temp files left")

# 7. A wrong or unplugged WoW folder must not wipe the last good sync
with tempfile.TemporaryDirectory() as d:
    out = Path(d) / "live.js"
    out.write_text("last good sync")
    r = subprocess.run([sys.executable, str(Path(sg.__file__)), "--quiet", "--wow", str(Path(d) / "nope"), "--out", str(out)], capture_output=True, text=True)
    check(r.returncode == 1 and out.read_text() == "last good sync" and "no WoW" in r.stderr, "no WoW folder: says so, exits 1 and keeps the last good live.js")

# 8. The art list: a download that breaks off is not taken for a complete one on the next run
with tempfile.TemporaryDirectory() as d:
    if "PIL" not in sys.modules:
        pil = types.ModuleType("PIL")
        pil.Image = None  # Pillow isn't needed for this check
        sys.modules["PIL"] = pil
    import build_assets as ba

    class BreaksOff(io.RawIOBase):
        sent = False

        def readable(self):
            return True

        def readinto(self, b):
            if self.sent:
                raise ConnectionResetError("broke off")
            self.sent, line = True, b"1;interface/icons/a.blp\n"
            b[:len(line)] = line
            return len(line)

    ba.LISTFILE = Path(d) / "listfile" / "art-paths.csv"
    ba.urllib.request.urlopen = lambda *a, **k: BreaksOff()
    try:
        ba.listfile()
        check(False, "art list: a broken download raises")
    except ConnectionResetError:
        check(not ba.LISTFILE.exists(), "art list: a broken download leaves nothing the next run would reuse")

print("all sync checks passed" if not fails else f"{fails} sync check(s) failed")
sys.exit(1 if fails else 0)
