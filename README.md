# Forever Companion

A free, offline second-screen guide for **World of Warcraft: Forever**, for the Alliance. Keep it open in a browser beside the game, and it tells you what to do at every level, for a main and eight alts, on either the PvP or the Normal (PvE) ruleset.

**Status, 2026-12-24:** version 1.0, for game build 1.60.1.70707. It is a set of static files: no server, no account, nothing to deploy.

It's made for players who are new to WoW, so it teaches as well as plans.

![The companion's Now page](docs/screenshot.png)

## What's in it
- **Two complete Alliance account plans, PvP and Normal (PvE),** behind one switch. Each ruleset tracks its own characters, levels and checks. Every one of the 9 characters has:
  - a legal race and class
  - professions
  - a leveling spec and a raid talent build
  - Legacy spends
  - what it sends to the others and gets from them
- **Now:** where to level, what's new at your level, dungeons in range, and what each alt should be doing.
- **Classes & talents:** every talent tree and trainer spell, from the game client's own tables (build 1.60.1.70707), with a talent calculator.
- **Leveling route, dungeons, harvesting & professions, and Legacy.**
- **Gold & auction house:**
  - what to gather, keep and sell at each level
  - planned farm sessions, each with "Show the math"
  - money goals (riding at 40 first)
  - an auction house playbook
  - a price list you can override
- **Learn to play:** 11 short lessons, a first-hour checklist, a 126-word glossary, and a learner mode that underlines game words and explains them.
- **Launch night and raid night** checklists.

## Use it
1. **Download** the latest release zip from the Releases page, or use **Code → Download ZIP**. Then unzip it.
2. **Open `index.html`** in any browser: Chrome, Edge, Firefox or Safari. There's nothing to install and no account, and it works offline.
3. **Type your character names** on each Character page. Your progress saves in that browser, and **Notes → Export** makes a backup file.

| Key | Does |
|---|---|
| `1`–`9` | Switch character |
| `[` / `]` | Previous / next character |
| `+` / `−` | Level up or down when you ding (a banner shows what's new) |
| `/` | Search talents, spells, zones and perks |
| `N P C R J` | Now, Character, Classes & talents, Leveling route, Dungeons |
| `A V H M L` | Account plan, PvP or PvE?, Harvest & professions, Gold & auction house, Legacy |
| `G W E` | Start here, Glossary, News & noise |
| `K D U S T` | Launch night, Dec 9 raids, Addons & UI, Sources, Notes |

### Optional: the game art
Without it, the guide is text only. To add it, run this once:
```bash
pip install pillow
python3 tools/build_assets.py
```
It downloads icons, loading screens, talent backgrounds and the game fonts from the Forever build on [wago.tools](https://wago.tools) into `assets/game/`, about 8 MB.
- That art stays on your computer. **This repo contains no Blizzard art or fonts.**

### Optional: live data from your game
The guide can show your real levels, gold, profession skills and auction prices.
1. **Install the addon.** Copy `addon/ForeverCompanion` into `World of Warcraft/_forever_/Interface/AddOns/`.
   - It only reads your own character: level, XP, gold, zone and skills, plus auction prices if [Auctionator](https://www.curseforge.com/wow/addons/auctionator) is installed.
   - It saves them when you log out. Type `/fc` in the game to see what it saved.
   - It automates nothing.
2. **Optional:** Syndicator (it comes with [Baganator](https://www.curseforge.com/wow/addons/baganator)) adds what's in your bags, bank and mail.
3. **Sync after you log out.** Run `python3 tools/sync_game.py`.
   - It finds the usual Mac and Windows installs on its own. If it finds none, it says so and keeps your last sync.
   - If WoW is somewhere else, add `--wow "D:\Games\World of Warcraft"`.
   - The open guide picks up the new numbers within a minute.
   - It only reads the game's saved files and never writes to them. Your data goes to `data/live.js`, which stays on your computer.

**Automatic sync on a Mac.** Save this as `~/Library/LaunchAgents/forever-companion.sync.plist`, fix the two paths, then run `launchctl load ~/Library/LaunchAgents/forever-companion.sync.plist`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>forever-companion.sync</string>
  <key>ProgramArguments</key><array><string>/usr/bin/python3</string><string>/PATH/TO/forever-companion/tools/sync_game.py</string><string>--quiet</string></array>
  <key>WatchPaths</key><array><string>/Applications/World of Warcraft/_forever_/WTF/Account/YOUR_ACCOUNT#1/SavedVariables</string></array>
  <key>ThrottleInterval</key><integer>10</integer>
</dict></plist>
```
On Windows, run the sync after you play, or schedule it with Task Scheduler.

### Optional: keep your names in a file
Create `data/me.js` (it's git-ignored), so your names survive a browser reset:
```js
window.WF_ME = { names: { pvp: { main: "Yourname" }, pve: { main: "Yourname", mage: "Othername" } } };
```

## Is it allowed?
Yes. Guides and addons are allowed under Blizzard's rules. The guide never touches the game, and the addon only saves your own character's information. Nothing here plays the game for you.

## Your data, and removing it
- **Progress and notes** stay in your browser's storage for this page. **Notes → Export** makes a backup; Import only files you trust.
- **Local files:** `data/live.js` (your sync), `data/me.js` (your names), `data/assets.js` and `assets/game/` (the art), `.cache/` (downloads). Git ignores all of them.
- **To undo a sync,** delete `data/live.js`. **To remove everything,** delete this folder, the addon's folder in `Interface/AddOns/`, and on a Mac the sync `.plist` (run `launchctl unload` on it first).

## Check it
```bash
scripts/check.sh
```
It needs Node and Python 3.9 or newer, and downloads nothing. The addon's own test also needs `lua`, and is skipped with a note without it.

A release is a tag on `main` with its zip. To take one back, delete that release on GitHub and point people to the one before. Security problems: see [SECURITY.md](SECURITY.md).

## After a patch
```bash
python3 tools/build_data.py --build <new build> --refresh-hotfixes   # talents, spells, races from the client tables
python3 tools/build_data.py --build <new build> --items              # vendor prices and the addon's item list
node tools/check_app.js --strict                                     # renders every page and checks the plans
```

## Where the facts come from
- **Game data** (talents, trainer spells, legal race and class pairs, vendor prices) is read from the game client's tables through wago.tools.
- **Advice** carries its source and date on the **Sources** page: Blizzard posts first, then Wowhead and community guides. Anything the guide worked out itself is marked "(derived)".
- **Spell tooltips** come from Wowhead's tooltip script when you're online.

## Disclaimer and license
This is a fan project. It is not affiliated with or endorsed by Blizzard Entertainment. World of Warcraft and WoW: Forever are trademarks of Blizzard Entertainment, and the game data shown here belongs to Blizzard.

The code and the plan text are under the [MIT License](LICENSE).
