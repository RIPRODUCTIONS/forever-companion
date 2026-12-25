#!/usr/bin/env node
/* Renders every page of the companion in node (no browser, nothing opens on screen) and fails on errors,
   leaked placeholders ("undefined", "NaN", "[object Object]", "null"), illegal roster pairs, illegal talent
   builds, or a regression of the bugs fixed on 2026-11-02.  Usage: node tools/check_app.js */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const HERE = path.resolve(__dirname, "..");

const els = {};
const el = (id) => ({ id, innerHTML: "", textContent: "", value: "", dataset: {}, classList: { toggle() {}, add() {}, remove() {} }, focus() {}, click() {}, blur() {} });
const store = new Map();
const HANDLERS = {};
const ctx = {
  console, URL, Date, Math, JSON, Blob: function () {},
  document: { documentElement: { dataset: {} }, body: { classList: { toggle() {}, add() {}, remove() {} } }, activeElement: null,
    querySelector: (sel) => (els[sel] = els[sel] || el(sel)), addEventListener(type, fn) { (HANDLERS[type] = HANDLERS[type] || []).push(fn); }, createElement: () => el("x") },
  FileReader: function () { this.readAsText = (f) => { this.result = f.text; if (this.onload) this.onload(); }; },
  location: { search: "?test", hash: "" },
  localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) },
  setInterval: () => 0, setTimeout: () => 0, clearTimeout() {}, navigator: {}, confirm: () => true, __WF_TEST__: true,
};
ctx.window = ctx; ctx.addEventListener = () => {};
vm.createContext(ctx);
const STRICT = process.argv.includes("--strict");
// --public checks the guide as the public copy ships: without data/me.js (your own names and reminders).
const PUBLIC = process.argv.includes("--public");
// Words that must never show in the public copy, from tools/.private-words (kept out of the public repo itself).
const PRIVATE_WORDS = (() => { try { return new RegExp(`\\b(${fs.readFileSync(path.join(__dirname, ".private-words"), "utf8").trim()})\\b`, "i"); } catch (e) { return null; } })();
for (const f of ["data/gamedata.js", "data/research.js", "data/plan.js", "data/plan-pve.js", "data/learn.js", "data/items.js", "data/gold.js", "data/live.js", "data/assets.js", "data/me.js", "app.js"]) {
  const p = path.join(HERE, f);
  if (PUBLIC && f === "data/me.js") continue;
  if (!fs.existsSync(p)) { if (["data/plan-pve.js", "data/assets.js", "data/gold.js", "data/live.js", "data/me.js"].includes(f)) continue; console.error(`missing ${f}`); process.exit(2); }
  vm.runInContext(fs.readFileSync(p, "utf8"), ctx, { filename: f });
}
const T = ctx.__WF_TEST__;
if (!T || !T.VIEWS) { console.error("app.js did not expose its test hook"); process.exit(2); }
const G = ctx.WF_GAME, P = ctx.WF_PLAN;
const problems = [], ok = [];
const expect = (cond, msg) => (cond ? ok.push(msg) : problems.push(msg));

/* 1. Every page renders cleanly */
const LEAK = /\bundefined\b|\bNaN\b|\[object Object\]|\bnull\b/;
let renders = 0;
function renderCheck(label) {
  try { T.render(); } catch (e) { problems.push(`${label}: threw ${e.message}`); return ""; }
  renders++;
  const html = els["#view"].innerHTML, text = html.replace(/<[^>]+>/g, " ");
  if (/This page hit a snag/.test(html)) { problems.push(`${label}: page threw — ${text.replace(/\s+/g, " ").slice(0, 160)}`); return html; }
  const m = text.match(LEAK) || html.match(/="(undefined|null|NaN)"/);
  const pm = PUBLIC && PRIVATE_WORDS && text.match(PRIVATE_WORDS);
  if (pm) problems.push(`${label}: the public copy shows a personal word "${pm[0]}" …${text.slice(Math.max(0, pm.index - 60), pm.index + 30).replace(/\s+/g, " ")}…`);
  if (m) { const i = text.indexOf(m[1] || m[0]); problems.push(`${label}: shows "${m[1] || m[0]}" …${text.slice(Math.max(0, i - 70), i + 30).replace(/\s+/g, " ")}…`); }
  return html;
}
const S = T.S, chars = T.roster().map((c) => c.id);
const LEVELS = [1, 5, 10, 20, 25, 29, 30, 35, 37, 40, 50, 58, 60];
for (const rs of [null, "pvp", "pve"]) {
  T.setRuleset(rs); // switches the plan too, so the PvE pages render with the PvE plan
  for (const tab of Object.keys(T.VIEWS)) {
    for (const ch of chars) {
      for (const L of tab === "now" ? LEVELS : [1, 60]) {
        S.tab = tab; S.char = ch; S.levels[ch] = L; S.classView = T.charById(ch).cls;
        renderCheck(`${rs || "undecided"}/${tab}/${ch}/L${L}`);
      }
    }
  }
}
T.setRuleset(null);
for (const c of ["Warrior", "Paladin", "Hunter", "Rogue", "Priest", "Shaman", "Mage", "Warlock", "Druid"]) { S.tab = "classes"; S.classView = c; renderCheck(`classes/${c}`); }

/* 2. Roster pairs are legal in this client, and every leveling build passes the tree rules */
for (const c of P.roster) expect((G.combos[c.race] || []).includes(c.cls), `${c.id}: ${c.race} ${c.cls} is a legal pair`);
for (const [cls, info] of Object.entries(ctx.WF_RESEARCH.classes)) {
  if (!info.leveling) continue;
  const a = T.allocate(cls, info.leveling.talent_order, null);
  expect(!a.issues.length && a.spent <= 51, `${cls}: leveling build legal (${a.spent} points${a.issues.length ? `; ${a.issues[0]}` : ""})`);
}

/* 3. Regressions fixed on 2026-11-02 */
expect(!T.isSkip("Mage", "Frostbolt") && !T.isSkip("Mage", "Frost Nova") && !T.isSkip("Mage", "Ice Lance"), "Mage core spells aren't 'ranks optional'");
expect(!T.isSkip("Priest", "Heal") && !T.isSkip("Priest", "Flash Heal") && T.isSkip("Priest", "Lesser Heal"), "Priest: Lesser Heal is optional, Heal and Flash Heal aren't");
expect(T.isSkip("Hunter", "Distracting Shot") && !T.isSkip("Hunter", "Aimed Shot"), "Hunter: Distracting Shot optional, Aimed Shot not");
expect(!T.isSkip("Warrior", "Heroic Strike"), "Warrior levels Protection, so Heroic Strike (its rage dump) isn't optional");
for (const L of [29, 36, 37, 57, 58, 60]) { const b = T.bracketFor(L); expect(b && (!b.track || /^main/i.test(b.track)), `L${L}: Now shows the main-track zone (${b ? b.zone : "none"})`); }
S.tab = "now"; S.char = "main"; S.levels.main = 35; S.ruleset = "pvp";
expect(/Drowned City/.test(renderCheck("now/main/L35")), "L35: The Drowned City shows as a dungeon in range");
S.tab = "route"; expect(/Crowding:/.test(renderCheck("route")), "Start-zone crowding renders");
const tele = (G.classSpells.Mage || []).find((s) => s.name === "Teleport: Stormwind");
expect(tele && T.raceTag("Mage", tele) === "", "Teleport: Stormwind carries no race tag");
expect((G.classSpells.Hunter || []).some((s) => s.name === "Aimed Shot" && s.level === 20), "Aimed Shot is on the Hunter trainer list at 20");
for (const id of chars) S.levels[id] = 1;
S.tab = "now"; S.char = "main"; let html = renderCheck("now/main/L1 feeds");
expect(!/<h4>Gets<\/h4>/.test(html) && !/All cloth/.test(html), "Level 1: no feeds from alts that don't exist yet, and no cloth-to-Mage before 40");
S.levels.main = 40; html = renderCheck("now/main/L40 feeds");
expect(/All cloth/.test(html), "Level 40: the main starts sending cloth to the Mage");

/* 3a. The ruleset switch only browses; the PvP-or-PvE page is where you pick. Character page has its inputs. */
{
  S.decided = false; T.setRuleset("pve");
  expect(!S.decided && S.ruleset === "pve", "the top switch shows the PvE plan without counting as a pick");
  S.tab = "now"; expect(/Pick PvP or PvE/.test(renderCheck("now (switch only)")), "the pick-by-Nov-3 banner stays until you pick");
  S.decided = true; expect(!/Pick PvP or PvE/.test(renderCheck("now (picked)")), "the banner goes away once you pick");
  S.decided = false; T.setRuleset(null);
  S.tab = "char"; S.char = "mage"; const h = renderCheck("char/mage");
  expect(/data-setlevel="mage"/.test(h) && /data-skill="mage\|Tailoring"/.test(h) && /data-created="mage"/.test(h), "character page: level box, skill inputs and created box");
  expect(/← /.test(h) && / →/.test(h), "character page pages to the previous and next character");
}

/* 3c. Controls, pressed for real: every input and button the guide offers changes what it should */
{
  const fake = (o) => Object.assign({ dataset: {}, id: "", disabled: false, tagName: "BUTTON", closest() { return this; } }, o);
  const fire = (type, target, extra) => { for (const fn of HANDLERS[type] || []) fn(Object.assign({ target, key: "", metaKey: false, ctrlKey: false, altKey: false, preventDefault() {} }, extra)); };
  const rs = () => T.roster().map((c) => c.id);
  T.setRuleset("pvp"); S.decided = false;
  fire("change", fake({ dataset: { setlevel: "mage" }, value: "17" })); expect(T.S.levels.mage === 17, "control: typing a level sets it");
  fire("change", fake({ dataset: { setlevel: "mage" }, value: "99" })); expect(T.S.levels.mage === 60, "control: a typed level is capped at 60");
  fire("change", fake({ dataset: { skill: "mage|Tailoring" }, value: "120" })); expect(T.S.skills.mage && T.S.skills.mage.Tailoring === 120, "control: a profession skill box saves the skill");
  fire("change", fake({ dataset: { created: "mage" }, checked: true })); expect(T.S.created.mage === true, "control: the Created box saves");
  fire("change", fake({ dataset: { ov: "druid:race" }, value: "High Order Skyborne" })); expect(T.charById("druid").race === "High Order Skyborne", "control: the race picker changes the character's race");
  fire("change", fake({ dataset: { ov: "druid:race" }, value: "Night Elf" }));
  fire("click", fake({ dataset: { ruleset: "pve" } })); expect(T.S.ruleset === "pve" && !T.S.decided && T.P.ruleset === "pve", "control: the switch shows the PvE plan without picking it");
  fire("click", fake({ dataset: { pick: "pve" } })); expect(T.S.decided && T.S.ruleset === "pve", "control: 'I pick PvE' records the pick");
  fire("click", fake({ dataset: { pick: "" } })); expect(!T.S.decided, "control: 'Undecided again' clears the pick");
  fire("click", fake({ dataset: { ruleset: "pvp" } })); expect(T.S.ruleset === "pvp" && T.P.ruleset === "pvp", "control: the switch goes back to PvP");
  fire("click", fake({ dataset: { treemode: "raid" } })); expect(T.S.treeMode === "raid", "control: the tree toggle switches to the raid build");
  T.S.tab = "char"; T.S.char = rs()[0];
  fire("keydown", fake({ tagName: "BODY" }), { key: "]" }); expect(T.S.char === rs()[1], "control: ] pages to the next character");
  fire("keydown", fake({ tagName: "BODY" }), { key: "[" }); expect(T.S.char === rs()[0], "control: [ pages back");
  fire("keydown", fake({ tagName: "BODY" }), { key: "3" }); expect(T.S.char === rs()[2] && T.S.tab === "char", "control: a number key switches character and stays on the Character page");
  T.S.tab = "now";
  fire("keydown", fake({ tagName: "BODY" }), { key: "4" }); expect(T.S.char === rs()[3] && T.S.tab === "now", "control: a number key on another page goes to Now");
  const wasLearner = T.S.newPlayer; fire("click", fake({ id: "learner" })); expect(T.S.newPlayer === !wasLearner, "control: the Learner button toggles learner mode");
  fire("click", fake({ id: "learner" }));
  T.S.tab = "glossary"; T.render(); const all = (els["#view"].innerHTML.match(/<dt>/g) || []).length;
  fire("input", fake({ id: "gq", value: "aggro" })); const some = (els["#glist"].innerHTML.match(/<dt>/g) || []).length;
  expect(all > 50 && some >= 1 && some < all && /aggro/i.test(els["#glist"].innerHTML), `control: the glossary filter narrows ${all} terms to ${some}`);
  T.S.char = "main"; T.S.levels.main = 9; T.S.tab = "now";
  fire("click", fake({ dataset: { lv: "1" } })); expect(T.S.levels.main === 10 && /Level 10/.test(els["#lvlup"].innerHTML), "control: + levels up and shows the level-up banner");
  T.S.char = "mage"; T.S.levels.mage = 17; T.S.done["task:mage:5:0:x"] = true;
  fire("click", fake({ id: "reset" })); expect(!T.S.levels.mage && !T.S.done["task:mage:5:0:x"] && T.S.levels.main === 10, "control: Reset clears only the current character");
  const before = JSON.stringify(T.S);
  fire("change", fake({ id: "importFile", files: [{ text: "not a save" }] })); expect(JSON.stringify(T.S) === before, "control: Import refuses a file that isn't a save");
  const save = JSON.stringify(Object.assign(JSON.parse(before), { decided: true, ruleset: "pve" }));
  fire("change", fake({ id: "importFile", files: [{ text: save }] })); expect(T.S.decided === true && T.S.ruleset === "pve" && T.S.rs.pvp.levels.main === 10, "control: Import loads a good save (PvP levels kept in the PvP slot)");
  T.setRuleset("pve"); T.S.decided = true; T.S.tab = "now"; T.S.char = "main";
  for (const k of Object.keys(T.S.shared)) if (k.startsWith("step0:")) delete T.S.shared[k];
  const beforeDeadline = Date.now() < Date.parse("2026-11-04T06:00:00Z");
  let h = renderCheck("now (picked PvE, names open)");
  const ME = ctx.WF_ME && ctx.WF_ME.reserved, card = ME ? `Your ${ME.count} reserved ${ME.name} names` : "reserved names: decide";
  expect(ME && beforeDeadline ? h.includes(`${card}: decide by Tue Nov 3`) : !h.includes(card), ME ? "the reserved-names card stays after the pick until Nov 3 ends" : "without data/me.js there's no personal reserved-names card");
  const steps = ((ctx.WF_LEARN.ruleset || {}).check || {}).steps || [];
  steps.forEach((_, i) => { T.S.shared[`step0:${i}`] = true; });
  h = renderCheck("now (names checked)"); expect(!h.includes(card), "…and goes away once every check is ticked");
  steps.forEach((_, i) => { delete T.S.shared[`step0:${i}`]; });
  T.setRuleset(null); T.S.decided = false; T.S.treeMode = undefined;
}

/* 3d. Gold engine: price priority (yours > fresh scan > estimate > vendor), failed or stale scans never used,
   money formatting, and synced levels/skills/names landing on the right roster slot */
{
  const ITEMSX = (ctx.WF_ITEMS || {}).items || {};
  T.setRuleset("pve"); T.setLive(null);
  const base = T.price(2318);
  expect(base.c > 0 && ["estimate", "vendor"].includes(base.src), `price: before any scan, Light Leather uses the ${base.src} (${base.c}c)`);
  expect(ITEMSX["2318"] && ITEMSX["2318"].s === 15, "price: the client's vendor price for Light Leather is 15c");
  const live = { synced: 1, sources: { companion: { state: "ok" }, syndicator: { state: "ok" } }, prices: { PvE: { "2318": { p: 120, age: 0 } }, PvP: { "2318": { p: 999, age: 0 } } },
    chars: [{ key: "Testchar-PvE", name: "Test Char", ruleset: "PvE", class: "Hunter", level: 14, money: 15342, profs: { Skinning: { rank: 88, max: 150 } }, at: 5, items: { "2318": 30 } }] };
  T.setLive(live);
  let pr = T.price(2318); expect(pr.c === 120 && pr.src === "scan", "price: a fresh scan for this ruleset wins over the estimate (PvE 120c, not PvP 999c)");
  T.S.prices = { pvp: {}, pve: { "2318": 200 } };
  pr = T.price(2318); expect(pr.c === 200 && pr.src === "yours", "price: your own typed price wins over everything");
  T.S.prices = { pvp: {}, pve: {} };
  live.sources.companion.state = "failed"; pr = T.price(2318); expect(pr.src !== "scan", "price: a failed sync is never used as 'your scan'");
  live.sources.companion.state = "ok"; live.prices.PvE["2318"].age = 5; pr = T.price(2318); expect(pr.src !== "scan", "price: a scan older than 3 days falls back to the estimate");
  live.prices.PvE["2318"] = { p: 120, age: 0, t: Date.now() / 1000 - 30 * 86400 }; pr = T.price(2318);
  expect(pr.src !== "scan", "price: a scan saved 30 days ago isn't 'today' just because it was fresh when saved");
  live.prices.PvE["2318"] = { p: 120, age: 0 };
  const m = T.money(123456); expect(/12/.test(m) && /34/.test(m) && !/56/.test(m), "money: 123456c shows as 12g 34s");
  const pvpBefore = T.S.rs.pvp.levels.main;
  T.S.useSync = true; T.applySync();
  expect(T.S.rs.pve.levels.main === 14 && T.S.rs.pve.skills.main.Skinning === 88 && T.S.rs.pve.created.main === true, "sync: level, skill and created land on the PvE Hunter slot");
  expect((T.S.rs.pve.overrides.main || {}).name === "Test Char" && T.S.rs.pvp.levels.main === pvpBefore, "sync: the in-game name comes over, and the PvP slot is untouched");
  T.setLive(null); T.S.rs.pve.levels.main = 1; T.S.rs.pve.skills.main = {}; T.S.rs.pve.created.main = false; delete T.S.rs.pve.overrides.main; T.setRuleset(null);
}

/* 3d2. Which synced character fills a slot. The saved files keep every character that ever logged in (reserved-name
   placeholders too), so: newest of the class by default, your pick on the character page wins and replaces the
   slot's level and skills, the pick survives a re-sync, and "None of these" stops syncing that slot. */
{
  const fake = (o) => Object.assign({ dataset: {}, id: "", disabled: false, tagName: "SELECT", closest() { return this; } }, o);
  const fire = (type, target) => { for (const fn of HANDLERS[type] || []) fn({ target, key: "", preventDefault() {} }); };
  T.setRuleset("pve");
  const mage = T.planFor("pve").roster.find((c) => c.cls === "Mage").id, b = T.S.rs.pve;
  const before = JSON.stringify({ l: b.levels[mage], s: b.skills[mage], c: b.created[mage], o: b.overrides[mage], ch: T.S.char, tab: T.S.tab, u: T.S.useSync }), pvpBefore = JSON.stringify(T.S.rs.pvp);
  const two = (oldAt, newAt) => ({ synced: oldAt + newAt, sources: { companion: { state: "ok" }, syndicator: { state: "ok" } }, prices: {},
    chars: [{ key: "Old Mage-PvE", name: "Old Mage", ruleset: "PvE", class: "Mage", level: 20, money: 500, profs: { Tailoring: { rank: 150 } }, at: oldAt },
      { key: "New Mage-PvE", name: "New Mage", ruleset: "PvE", class: "Mage", level: 3, money: 10, profs: { Enchanting: { rank: 5 } }, at: newAt }] });
  delete b.overrides[mage]; b.skills[mage] = {}; T.S.useSync = true; T.setLive(two(1, 2));
  expect((T.liveChar(mage, "pve") || {}).name === "New Mage", "sync pick: with two synced Mages and no pick, the newest fills the slot");
  T.applySync();
  expect(b.levels[mage] === 3 && b.skills[mage].Enchanting === 5, "sync pick: the newest one's level and skill land first");
  T.S.tab = "char"; T.S.char = mage;
  const h = renderCheck("char/mage two synced");
  expect(h.includes(`data-synclink="${mage}"`) && /Old Mage/.test(h) && /New Mage/.test(h) && /value="none"/.test(h) && /You have 2 synced Mages in PvE/.test(h), "sync pick: the character page offers both Mages and None of these");
  fire("change", fake({ dataset: { synclink: mage }, value: "Old Mage-PvE" }));
  expect(b.levels[mage] === 20 && b.skills[mage].Tailoring === 150 && !("Enchanting" in b.skills[mage]) && (b.overrides[mage] || {}).name === "Old Mage", "sync pick: picking the older Mage takes its level, skills and name, and the other's skills are gone");
  T.setLive(two(9, 3)); T.applySync();
  expect((T.liveChar(mage, "pve") || {}).name === "Old Mage" && b.levels[mage] === 20, "sync pick: the pick holds after a re-sync");
  T.setLive(two(1, 2)); T.applySync();
  expect((T.liveChar(mage, "pve") || {}).name === "Old Mage" && b.levels[mage] === 20, "sync pick: the pick holds even when the other Mage is newer");
  fire("change", fake({ dataset: { synclink: mage }, value: "none" }));
  b.levels[mage] = 7; T.applySync();
  expect(T.liveChar(mage, "pve") === null && b.levels[mage] === 7 && !/You have 2 synced/.test(renderCheck("char/mage none")), "sync pick: None of these stops syncing that slot");
  expect(JSON.stringify(T.S.rs.pvp) === pvpBefore, "sync pick: the PvP slots are untouched");
  const o = JSON.parse(before);
  const put = (obj, k, v) => { if (v === undefined) delete obj[k]; else obj[k] = v; };
  T.setLive(null); put(b.levels, mage, o.l); put(b.skills, mage, o.s); put(b.created, mage, o.c); put(b.overrides, mage, o.o);
  T.S.char = o.ch; T.S.tab = o.tab; put(T.S, "useSync", o.u); T.setRuleset(null);
}

/* 3e. Keep lists follow the character's skill: scraps for Leatherworking 1-25 vanish by level 29 */
if (ctx.WF_GOLD) {
  T.setRuleset("pve"); delete T.S.skills.main;
  const early = T.keepNeeded("main", 1).list.map((k) => k.item), later = T.keepNeeded("main", 29).list.map((k) => k.item);
  expect(early.includes(2934) && !later.includes(2934), "keep list: Ruined Leather Scraps show at level 1 and are gone by 29 (skill guessed from level)");
  T.S.skills.main = { Leatherworking: 10 };
  expect(T.keepNeeded("main", 29).list.some((k) => k.item === 2934) && !T.keepNeeded("main", 29).guessed, "keep list: a real skill beats the guess (Leatherworking 10 still needs scraps)");
  delete T.S.skills.main;
  for (const rs of ["pvp", "pve"]) {
    T.setRuleset(rs);
    for (const f of ctx.WF_GOLD.farms) { const v = T.farmValue(f); if (!(isFinite(v.low) && isFinite(v.high) && v.low <= v.high)) problems.push(`gold math: farm ${f.id} gives ${v.low}–${v.high}`); }
  }
  ok.push("gold math: every farm computes to a finite, ordered range in both rulesets");
  T.setRuleset(null);
}

/* 3b. Saved state: a v1 save moves into the PvP slot, rulesets keep separate characters, the v1 key is never touched */
function boot(seed, over) {
  const st = new Map(Object.entries(seed || {}));
  const own = {};
  const c2 = Object.assign({}, ctx, {
    document: Object.assign({}, ctx.document, { querySelector: (sel) => (own[sel] = own[sel] || el(sel)), addEventListener() {} }),
    localStorage: { getItem: (k) => (st.has(k) ? st.get(k) : null), setItem: (k, v) => st.set(k, String(v)), removeItem: (k) => st.delete(k) },
    __WF_TEST__: true,
  }, over);
  c2.window = c2;
  vm.createContext(c2);
  for (const f of ["data/gamedata.js", "data/research.js", "data/plan.js", "data/plan-pve.js", "data/learn.js", "data/items.js", "data/gold.js", "data/live.js", "data/assets.js", "data/me.js", "app.js"]) {
    const p = path.join(HERE, f); if (PUBLIC && f === "data/me.js") continue; if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, "utf8"), c2, { filename: f });
  }
  return { T2: c2.__WF_TEST__, st, own };
}
/* 3f. A save made by someone else can't put markup into the page, and a save that fails is said out loud */
{
  const X = '"><img src=x onerror=alert(1)>', block = { levels: {}, done: {}, overrides: {}, skills: {}, created: {} };
  for (const c of P.roster) { block.levels[c.id] = X; block.overrides[c.id] = { name: X, race: X, syncKey: X }; block.skills[c.id] = { Skinning: X, Tailoring: X, [X]: X }; }
  const { T2, own } = boot({ "wf-companion-test-v2": JSON.stringify({ v: 2, notes: X, theme: X, talentPick: X, classView: "Mage", rs: { pvp: block, pve: block }, prices: { pvp: { 2318: X }, pve: { 2318: X } } }) });
  const raw = [];
  for (const rs of ["pvp", "pve"]) for (const tab of Object.keys(T2.VIEWS)) for (const id of chars) {
    T2.setRuleset(rs); T2.S.tab = tab; T2.S.char = id; T2.render();
    if (Object.values(own).some((e) => e.innerHTML.includes("<img src=x"))) raw.push(`${rs}/${tab}/${id}`);
  }
  expect(!raw.length, `import: markup in a save never reaches the page${raw.length ? ` (${raw.length} pages, first ${raw[0]})` : ""}`);
  const odd = boot({ "wf-companion-test-v2": JSON.stringify({ v: 2, rs: { pvp: { levels: null, skills: { main: null }, overrides: { main: { race: 7 } } } } }) });
  odd.T2.render(); expect(!/hit a snag/.test(odd.own["#view"].innerHTML), "import: missing or odd parts of a save fall back to defaults");
  const soon = [], full = boot({}, { setTimeout: (fn, ms) => { if (!ms) soon.push(fn); return 0; }, localStorage: { getItem: () => null, setItem() { throw new Error("QuotaExceededError"); }, removeItem() {} } });
  soon.forEach((fn) => fn());
  expect(/Not saved/.test((full.own["#toast"] || {}).textContent || ""), "save: when the browser refuses to save, the guide says so");
}
{
  const v1 = { tab: "legacy", char: "mage", levels: { main: 7, mage: 3 }, done: { "task:main:1:0:x": true, "legacy:123": true, "step0:1": true }, notes: "hi", theme: "dark", ruleset: null };
  const raw = JSON.stringify(v1), { T2, st } = boot({ "wf-companion-test-v1": raw });
  const s = T2.S;
  expect(s.levels.main === 7 && s.char === "mage" && s.tab === "legacy" && s.notes === "hi", "v1 save migrates: levels, character, page and notes kept");
  expect(s.shared["legacy:123"] === true && s.shared["step0:1"] === true && s.done["task:main:1:0:x"] === true && !s.done["legacy:123"], "v1 checks split: Legacy and reserved-name checks shared, tasks per ruleset");
  T2.setRuleset("pve");
  expect(!T2.S.levels.main, "PvE characters start fresh");
  T2.S.levels.main = 12; T2.setRuleset("pvp");
  expect(T2.S.levels.main === 7, "switching back to PvP keeps its own levels");
  expect(st.get("wf-companion-test-v1") === raw, "the v1 save is never modified");
  expect(JSON.parse(st.get("wf-companion-test-v2") || "{}").v === 2, "progress saves under the v2 key");
  // Export, then Import into a fresh guide: the file round-trips (what the Export button writes is JSON.stringify(S)).
  T2.S.levels.mage = 22; T2.S.skills.mage = { Tailoring: 140 }; T2.S.decided = true; T2.setRuleset("pvp");
  const exported = JSON.stringify(T2.S);
  const { T2: T3 } = boot({ "wf-companion-test-v2": exported });
  expect(T3.S.levels.main === 7 && T3.S.levels.mage === 22 && T3.S.skills.mage.Tailoring === 140 && T3.S.decided === true, "Export → Import round-trips levels, skills and the ruleset pick");
  T3.setRuleset("pve"); expect(T3.S.levels.main === 12, "…and keeps the PvE characters separately");
}

/* 4. Plan completeness and legality, for every plan present (PvP always; PvE once data/plan-pve.js exists).
   Legality problems always fail. Completeness gaps are listed, and fail only with --strict. */
const gaps = [];
const PERKS = {};
for (const t of ctx.WF_RESEARCH.economy.legacy.trees || []) for (const p of t.perks || []) PERKS[p.name] = Object.assign({ tree: t.tree }, p);
function legacyIssues(build) {
  const have = {}, inTree = {}, out = []; let total = 0;
  for (const s of build || []) {
    const p = PERKS[s.perk], r = Number(s.ranks || 0);
    if (!p) { out.push(`unknown perk "${s.perk}"`); continue; }
    if ((inTree[p.tree] || 0) < (p.needs_points_in_tree || 0)) out.push(`${s.perk} needs ${p.needs_points_in_tree} points in ${p.tree} first`);
    if (p.needs_maxed && (have[p.needs_maxed] || 0) < (PERKS[p.needs_maxed] || {}).ranks) out.push(`${s.perk} needs ${p.needs_maxed} maxed first`);
    if ((have[s.perk] || 0) + r > p.ranks) out.push(`${s.perk} goes past its ${p.ranks} ranks`);
    have[s.perk] = (have[s.perk] || 0) + r; inTree[p.tree] = (inTree[p.tree] || 0) + r; total += r;
  }
  if (total > 16) out.push(`${total} points; the cap is 16`);
  return out;
}
function allocIssues(cls, list) {
  const out = [], rows = [];
  for (const e of list || []) { const f = T.findTalent(cls, e.talent); if (!f) out.push(`unknown talent "${e.talent}"`); else rows.push({ e, f, r: Number(e.rank) }); }
  let total = 0;
  for (const x of rows) {
    const { tal, tree } = x.f;
    if (x.r > tal.max) out.push(`${tal.name} rank ${x.r} is past its max ${tal.max}`);
    const below = rows.filter((y) => y.f.tree.name === tree.name && y.f.tal.row < tal.row).reduce((s, y) => s + y.r, 0);
    if (below < tal.row * 5) out.push(`${tal.name} needs ${tal.row * 5} points in ${tree.name} below it, has ${below}`);
    if (tal.prereq) { const pre = rows.find((y) => y.f.tal.id === tal.prereq); if (!pre || pre.r < pre.f.tal.max) out.push(`${tal.name} needs ${tal.prereqName} maxed`); }
    total += x.r;
  }
  if (total > 51) out.push(`${total} points; the max is 51`);
  return out;
}
for (const [rs, plan] of Object.entries(T.PLANS)) {
  const tag = rs.toUpperCase(), ids = (plan.roster || []).map((c) => c.id);
  const gap = (m) => gaps.push(`${tag}: ${m}`);
  if (ids.length !== 9) gap(`roster has ${ids.length} characters, not 9`);
  for (const c of plan.roster || []) {
    for (const k of ["id", "name", "slot", "race", "cls", "spec", "role", "job", "why", "start"]) if (!c[k]) gap(`${c.id}: missing ${k}`);
    if ((c.profs || []).length !== 2) gap(`${c.id}: needs exactly 2 primary professions`);
    expect((G.combos[c.race] || []).includes(c.cls), `${tag} ${c.id}: ${c.race} ${c.cls} is legal`);
    const own = (xs) => (xs || []).filter((t) => t.char === c.id || t.cls === c.cls);
    if (own(plan.levelTasks).length < 6) gap(`${c.id}: ${own(plan.levelTasks).length} level tasks (want 6+)`);
    if (!own(plan.warnings).length) gap(`${c.id}: no warnings of its own`);
    const sched = ((plan.profSchedule || {})[c.id] || []);
    for (const pr of c.profs || []) if (!sched.some((s) => s.prof === pr)) gap(`${c.id}: no ${pr} schedule`);
    if (!((plan.harvest || {}).assignments || []).some((a) => a.char === c.id)) gap(`${c.id}: no harvest job`);
    const sp = ((plan.legacy || {}).spend || []).find((s) => s.char === c.id);
    if (!sp) gap(`${c.id}: no Legacy spend`);
    else if (!sp.build) gap(`${c.id}: Legacy spend isn't structured (build: [{perk, ranks}])`);
    else for (const k of ["build", "at60"]) if (sp[k]) { const li = legacyIssues(sp[k]); expect(!li.length, `${tag} ${c.id} Legacy ${k} legal${li.length ? `: ${li.join("; ")}` : ""}`); }
    if (!c.raidBuild) gap(`${c.id}: no raidBuild`);
    else { const ai = allocIssues(c.cls, c.raidBuild.allocation); expect(!ai.length, `${tag} ${c.id} raid build legal${ai.length ? `: ${ai.slice(0, 3).join("; ")}` : ""}`); }
  }
  for (const f of plan.feeds || []) {
    if (!ids.includes(f.from) || !ids.includes(f.to)) problems.push(`${tag}: feed ${f.from} → ${f.to} names a character not in the roster`);
    if (!(f.fromLevel >= 1 && f.fromLevel <= 60)) gap(`feed ${f.from} → ${f.to}: no fromLevel`);
  }
  if (((plan.launch || {}).phases || []).length < 3) gap("launch night has fewer than 3 phases");
  if (((plan.raid || {}).checklist || []).length < 3) gap("raid checklist has fewer than 3 items");
}
/* 5. Gold data (data/gold.js): every number has a source or is labelled an estimate, ranges are ordered, every
   item exists in the client's price list, and sessions, roles and goals are complete for both rulesets. */
const GD = ctx.WF_GOLD, ITEMS = (ctx.WF_ITEMS || {}).items || {};
if (!GD) gaps.push("GOLD: data/gold.js isn't written yet");
else {
  const gp = (m) => problems.push(`GOLD: ${m}`);
  const sourced = (o) => o && (o.src || o.conf);
  const range = (r, where) => { if (!r || typeof r !== "object") { gp(`${where}: missing low/mid/high`); return; } const { low, mid, high } = r; if (![low, mid, high].every((x) => typeof x === "number" && isFinite(x) && x >= 0)) gp(`${where}: low/mid/high must be numbers`); else if (!(low <= mid && mid <= high)) gp(`${where}: needs low ≤ mid ≤ high (${low}/${mid}/${high})`); };
  const item = (id, where) => { if (!ITEMS[String(id)]) gp(`${where}: item ${id} isn't in data/items.js`); };
  const ids = (rs) => ((T.PLANS[rs] || {}).roster || []).map((c) => c.id);
  for (const [id, e] of Object.entries(GD.estimates || {})) { item(id, `estimate ${id}`); if (!sourced(e)) gp(`estimate ${id}: no src or conf`); range(e, `estimate ${id}`); }
  for (const kind of ["skinning", "cloth"]) for (const [i, y] of (((GD.yields || {})[kind]) || []).entries()) { item(y.item, `${kind} yield ${i}`); if (!sourced(y)) gp(`${kind} yield ${i}: no src or conf`); range(y.per, `${kind} yield ${i}`); }
  for (const r of GD.rates || []) { if (!sourced(r)) gp(`rate ${r.id}: no src or conf`); range(r.perHour, `rate ${r.id}`); }
  const farmIds = new Set();
  for (const f of GD.farms || []) {
    farmIds.add(f.id);
    if (!sourced(f)) gp(`farm ${f.id}: no src or conf`);
    if (!Array.isArray(f.levels) || f.levels.length !== 2) gp(`farm ${f.id}: levels must be [from, to]`);
    if (!(f.outputs || []).length) gp(`farm ${f.id}: no outputs`);
    for (const o of f.outputs || []) { item(o.item, `farm ${f.id}`); range(o.perHour, `farm ${f.id} output ${o.item}`); }
  }
  for (const rs of ["pvp", "pve"]) {
    const ss = ((GD.sessions || {})[rs]) || [];
    if (ss.length < 4) gp(`${rs}: ${ss.length} planned sessions for the main (want 4-6)`);
    for (const s of ss) { if (!farmIds.has(s.farm)) gp(`${rs} session at ${s.level}: unknown farm ${s.farm}`); if (!(s.minutes >= 10 && s.minutes <= 45)) gp(`${rs} session at ${s.level}: minutes should be 10-45`); if (!s.why) gp(`${rs} session at ${s.level}: no why`); }
    const roles = ((GD.roles || {})[rs]) || {};
    for (const id of ids(rs)) if (!roles[id]) gp(`${rs}: no gold role for ${id}`);
    for (const [id, r] of Object.entries(roles)) for (const b of r.byLevel || []) if (b.farm && !farmIds.has(b.farm)) gp(`${rs} role ${id}: unknown farm ${b.farm}`);
  }
  for (const g of GD.goals || []) { if (!sourced(g)) gp(`goal ${g.id}: no src or conf`); range(g.cost, `goal ${g.id}`); }
  if (!(GD.goals || []).some((g) => g.level === 40)) gp("no money goal at level 40 (riding)");
  for (const [cid, list] of Object.entries(GD.keep || {})) for (const k of list) { item(k.item, `keep ${cid}`); if (!k.why) gp(`keep ${cid} ${k.item}: no why`); if (!(k.qty > 0)) gp(`keep ${cid} ${k.item}: qty must be > 0`); }
  const ah = GD.ah || {};
  for (const k of ["cut", "deposit"]) if (!sourced(ah[k])) gp(`ah.${k}: missing, or no src or conf`);
  if (!(ah.durations || []).length) gp("ah.durations missing");
  for (const k of ["scan", "post", "sellRules"]) if (!(ah[k] || []).length) gp(`ah.${k} is empty`);
  if (!(GD.routine || []).length) gp("routine is empty");
}

if (STRICT) problems.push(...gaps);

console.log(`${renders} page renders, ${ok.length} checks passed, ${problems.length} problem(s), ${gaps.length} plan gap(s)${STRICT ? "" : " (gaps fail only with --strict)"}`);
if (gaps.length && !STRICT) console.log(gaps.slice(0, 60).map((g) => `  · ${g}`).join("\n"));
if (problems.length) { console.log(problems.slice(0, 40).map((p) => `  ✗ ${p}`).join("\n")); process.exit(1); }
