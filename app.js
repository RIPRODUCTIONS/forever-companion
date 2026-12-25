/* WoW: Forever companion — second-screen guide. Vanilla JS, works from file://.
   Data: window.WF_GAME (client DB2), window.WF_RESEARCH (sourced research), window.WF_PLAN (account plan). */
(function () {
  "use strict";
  const G = window.WF_GAME || { talents: {}, classSpells: {}, combos: {} };
  const R = window.WF_RESEARCH || { classes: {}, route: {}, economy: {} };
  // Two plans, one per ruleset: data/plan.js (PvP) and data/plan-pve.js. Addons, news and the datamine watch are
  // shared: the PvE plan inherits them from PvP, minus the PvP-only addons (Olympus, Spy).
  const PLANS = Object.assign({}, window.WF_PLANS || {});
  if (!PLANS.pvp && window.WF_PLAN) PLANS.pvp = window.WF_PLAN;
  // Optional personal layer (data/me.js, git-ignored in the public copy): your own character names and the
  // reserved-names reminder. Without it, every slot uses its class name and you type your own names.
  const ME = window.WF_ME || null;
  if (ME && ME.names) for (const [rs, names] of Object.entries(ME.names)) for (const c of ((PLANS[rs] || {}).roster || [])) if (names[c.id]) c.name = names[c.id];
  let P = PLANS.pvp || { roster: [] };
  function planFor(rs) {
    const base = PLANS.pvp || { roster: [] }, p = (rs && PLANS[rs]) || base;
    if (p === base) return base;
    const out = Object.assign({}, p);
    for (const k of ["datamineWatch", "changes", "gold"]) if (out[k] == null && base[k] != null) out[k] = base[k];
    if (base.addons) {
      const own = p.addons || {};
      out.addons = Object.assign({}, base.addons, own, {
        installed: own.installed || (base.addons.installed || []).filter((x) => !x.pvpOnly),
        firstLogin: own.firstLogin || (base.addons.firstLogin || []).filter((x) => !/olympus|\/oly\b/i.test(String(x))),
      });
    }
    return out;
  }
  const CLASSES = ["Warrior", "Paladin", "Hunter", "Rogue", "Priest", "Shaman", "Mage", "Warlock", "Druid"];
  const CLASS_COLOR = { Warrior: "#c69b6d", Paladin: "#f48cba", Hunter: "#aad372", Rogue: "#fff468", Priest: "#ffffff",
    Shaman: "#0070dd", Mage: "#3fc7eb", Warlock: "#8788ee", Druid: "#ff7c0a" };
  const LN = window.WF_LEARN || {};
  const ALLIANCE = ["Human", "Dwarf", "Night Elf", "Gnome", "High Order Skyborne"];
  const LAUNCH = Date.parse("2026-11-04T23:00:00Z"); // 3:00 PM PST
  const RAIDS = Date.parse("2026-12-09T16:00:00Z");
  const NAMES_DEADLINE = Date.parse("2026-11-04T06:00:00Z"); // end of Tue Nov 3, Central: name reservation closes
  // A link with ?test keeps its own saved state, so check windows never touch your real progress.
  const TEST = /[?&]test\b/.test((window.location && window.location.search) || "");
  const KEY1 = TEST ? "wf-companion-test-v1" : "wf-companion-v1"; // read once to migrate; never written or deleted
  const KEY = TEST ? "wf-companion-test-v2" : "wf-companion-v2";
  const WH = "https://www.wowhead.com/forever/";

  /* ---------- state (v2) ----------
     Each ruleset keeps its own characters: S.rs.pvp and S.rs.pve hold char, levels, done, overrides, skills, created.
     S.char / S.levels / S.done / … read and write the active ruleset's block. Account-wide checks (Legacy challenges,
     the reserved-name check, addon setup) live in S.shared. v1 saves (which tracked the PvP plan) move into rs.pvp. */
  const SHARED_DONE = /^(legacy|step0|addon|first|lesson):/;
  const PER_RS = ["char", "levels", "done", "overrides", "skills", "created"];
  const blank = () => ({ char: (P.roster[0] || {}).id || null, levels: {}, done: {}, overrides: {}, skills: {}, created: {} });
  // ruleset = the plan on screen (the top switch only browses); decided = you actually picked one on the PvP-or-PvE page.
  const defaults = { v: 2, ruleset: null, decided: false, tab: "now", theme: "dark", big: false, newPlayer: true, sound: false, notes: "",
    classView: (P.roster[0] || {}).cls || "Hunter", talentPick: null, migrated: false, shared: {}, rs: {}, prices: { pvp: {}, pve: {} }, useSync: true };
  // A save can come from a file someone else made. Levels and skills go into the page as numbers, so only numbers get in.
  const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const only = (o, keep) => Object.fromEntries(Object.entries(obj(o)).map(([k, v]) => [k, keep(v)]).filter(([, v]) => v != null));
  const numOr = (lo, hi) => (v) => { const n = Math.round(Number(v)); return v != null && Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : null; };
  function cleanBlock(b) {
    b = Object.assign(blank(), obj(b));
    b.levels = only(b.levels, numOr(1, 60));
    b.skills = only(b.skills, (v) => only(v, numOr(0, 999)));
    b.overrides = only(b.overrides, (v) => only(v, (x) => (typeof x === "string" ? x : null)));
    b.done = obj(b.done); b.created = obj(b.created);
    return b;
  }
  function hydrate(o) {
    o = o && typeof o === "object" ? o : {};
    if (o.v !== 2) {
      const shared = {}, mine = {};
      for (const [k, v] of Object.entries(o.done || {})) (SHARED_DONE.test(k) ? shared : mine)[k] = v;
      o = { v: 2, ruleset: o.ruleset || null, decided: !!o.ruleset, tab: o.tab, theme: o.theme, big: o.big, notes: o.notes, classView: o.classView,
        talentPick: o.talentPick, migrated: o.migrated, shared,
        rs: { pvp: { char: o.char, levels: o.levels || {}, done: mine, overrides: o.overrides || {} } } };
    }
    const s = {};
    for (const [k, v] of Object.entries(defaults)) s[k] = o[k] !== undefined && o[k] !== null ? o[k] : v;
    s.ruleset = o.ruleset === "pve" || o.ruleset === "pvp" ? o.ruleset : null;
    s.shared = Object.assign({}, o.shared);
    const rs = o.rs || {};
    s.rs = { pvp: cleanBlock(rs.pvp), pve: cleanBlock(rs.pve) };
    for (const b of Object.values(s.rs)) if (!b.char) b.char = blank().char;
    for (const k of PER_RS) Object.defineProperty(s, k, { configurable: true, enumerable: false,
      get() { return s.rs[s.ruleset === "pve" ? "pve" : "pvp"][k]; }, set(v) { s.rs[s.ruleset === "pve" ? "pve" : "pvp"][k] = v; } });
    return s;
  }
  let S;
  try { S = hydrate(JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(KEY1) || "{}")); } catch (e) { S = hydrate({}); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { setTimeout(() => toast("Not saved: this browser blocks storage or it is full. Use Notes → Export.", 6000), 0); } }
  const isDone = (k) => !!(SHARED_DONE.test(k) ? S.shared[k] : S.done[k]);
  function setDone(k, v) { if (SHARED_DONE.test(k)) S.shared[k] = v; else S.done[k] = v; }
  // Two open windows stay in step: a change saved in one is picked up by the other instead of being overwritten.
  window.addEventListener("storage", (ev) => {
    if (ev.key !== KEY || !ev.newValue) return;
    try { S = hydrate(JSON.parse(ev.newValue)); P = planFor(S.ruleset); if (document.activeElement && document.activeElement.id === "notes") return; render(); } catch (e) { /* ignore */ }
  });
  function migrateOld() {
    if (S.migrated) return;
    const bits = [];
    try {
      const a = JSON.parse(localStorage.getItem("wfp") || "null"); if (a && a.nt) bits.push("From the Hunter + Warlock playbook:\n" + a.nt);
      const b = JSON.parse(localStorage.getItem("azf1") || "null"); if (b && b.notes) bits.push("From the Azeroth Forever page:\n" + b.notes);
      const c = JSON.parse(localStorage.getItem("azeroth-forever-v1") || "null"); if (c && c.notes) bits.push("From the old companion:\n" + c.notes);
    } catch (e) { /* ignore */ }
    if (bits.length) S.notes = (S.notes ? S.notes + "\n\n" : "") + bits.join("\n\n");
    S.migrated = true; save();
  }
  migrateOld();
  // Test links can open a ruleset directly: index.html?test&rs=pve (real links never do this).
  if (TEST) {
    const q = (window.location && window.location.search) || "", m = q.match(/[?&]rs=(pvp|pve)\b/);
    if (m) S.ruleset = m[1];
    if (/[?&]theme=light\b/.test(q)) S.theme = "light";
    if (/[?&]big\b/.test(q)) S.big = true;
    const lv = q.match(/[?&]lv=(\d+)/), hc = (((window.location && window.location.hash) || "").match(/\/([a-z]+)/) || [])[1];
    if (lv) { const b = S.rs[S.ruleset === "pve" ? "pve" : "pvp"]; b.levels[hc || b.char || "main"] = Math.min(60, Number(lv[1])); }
  }
  P = planFor(S.ruleset);
  const hasPlan = (rs) => !!PLANS[rs];

  /* ---------- helpers ---------- */
  const $ = (sel, el) => (el || document).querySelector(sel);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const arr = (x) => (Array.isArray(x) ? x : x == null ? [] : [x]);
  /* Game art from data/assets.js (made by tools/build_assets.py, kept off git). Without it the page shows text only. */
  const A = window.WF_ASSETS || null;
  function img(src, size, alt, kind) { return src ? `<img class="ico ${kind || ""}" src="${esc(src)}" width="${size}" height="${size}" alt="${esc(alt || "")}" loading="lazy" onerror="this.remove()">` : ""; }
  const UI = {
    classIcon: (c, s) => img(A && A.classIcon && A.classIcon[c], s || 24, c, "cls"),
    raceIcon: (r, s) => img(A && A.raceIcon && (A.raceIcon[r] || (String(r).includes("Skyborne") ? A.raceIcon["High Order Skyborne"] : "")), s || 24, r, "race"),
    profIcon: (p, s) => img(A && A.profIcon && A.profIcon[p], s || 20, p, "prof"),
    spellIcon: (id, s) => img(A && A.spellIcon && id ? A.spellIcon[String(id)] : "", s || 20, "", "spell"),
    talentIcon: (c, t, s) => img(A ? ((t.spell && (A.spellIcon || {})[String(t.spell)]) || (A.talentIcon || {})[`${c}|${t.name}`]) : "", s || 36, t.name, "talent"),
  };
  const roster = () => P.roster.map((c) => Object.assign({}, c, S.overrides[c.id] || {}));
  const charById = (id) => roster().find((c) => c.id === id) || roster()[0];
  const lvlOf = (id) => S.levels[id] || 1;
  const cls = (name) => (R.classes || {})[name] || null;
  function confTag(c) { return c ? `<span class="tag ${esc(String(c).toLowerCase())}">${esc(c)}</span>` : ""; }
  function srcLinks(src) {
    const s = arr(src).filter(Boolean);
    if (!s.length) return "";
    return `<div class="src">Sources: ${s.map((u, i) => /^https?:/.test(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(host(u))}</a>` : esc(u)).join(" · ")}</div>`;
  }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return u; } }
  function spellLink(name, id) { return `<a href="${id ? `${WH}spell=${id}` : `${WH}search?q=${encodeURIComponent(name)}`}" target="_blank" rel="noopener">${esc(name)}</a>`; }
  function itemLink(name, id) { return id ? `<a href="${WH}item=${id}" target="_blank" rel="noopener">${esc(name)}</a>` : esc(name); }
  function list(items, fmt) { const a = arr(items); return a.length ? `<ul>${a.map((x) => `<li>${fmt ? fmt(x) : esc(typeof x === "string" ? x : JSON.stringify(x))}</li>`).join("")}</ul>` : `<p class="empty-note">Pending research.</p>`; }
  function toast(msg, ms) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), ms || 1400); }
  function checkItem(key, label, extra) {
    const on = isDone(key);
    return `<label class="check ${on ? "done" : ""}"><input type="checkbox" data-done="${esc(key)}" ${on ? "checked" : ""}><span>${label}${extra ? ` <span class="faint small">${extra}</span>` : ""}</span></label>`;
  }
  function inRange(l, from, to) { return l >= (from || 1) && l <= (to || 60); }
  function fmtDur(ms) {
    if (ms <= 0) return "live";
    const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4);
    return (d ? d + "d " : "") + h + "h " + m + "m";
  }

  /* ---------- talents ---------- */
  function trees(className) { return (G.talents || {})[className] || []; }
  function findTalent(className, name) {
    for (const t of trees(className)) for (const x of t.talents) if (x.name.toLowerCase() === String(name || "").toLowerCase()) return { tree: t, tal: x };
    return null;
  }
  // Returns {alloc: {talentId: ranks}, perTree: {treeName: points}, issues: []} for an order up to level L.
  function allocate(className, order, L) {
    const alloc = {}, perTree = {}, issues = [], byLevel = {};
    let spent = 0;
    for (const step of arr(order)) {
      if (L != null && step.level > L) continue;
      const f = findTalent(className, step.talent);
      if (!f) { issues.push(`L${step.level}: "${step.talent}" isn't in the ${className} trees of this build`); continue; }
      const { tree, tal } = f;
      const have = alloc[tal.id] || 0;
      const inTree = perTree[tree.name] || 0;
      if (tal.row * 5 > inTree) issues.push(`L${step.level}: ${tal.name} needs ${tal.row * 5} points in ${tree.name}, has ${inTree}`);
      if (tal.prereq && (alloc[tal.prereq] || 0) < (findById(className, tal.prereq) || {}).max) issues.push(`L${step.level}: ${tal.name} needs ${tal.prereqName} maxed first`);
      if (have >= tal.max) { issues.push(`L${step.level}: ${tal.name} is already ${tal.max}/${tal.max}`); continue; }
      alloc[tal.id] = have + 1; perTree[tree.name] = inTree + 1; spent++;
      (byLevel[step.level] = byLevel[step.level] || []).push(tal.name);
    }
    return { alloc, perTree, issues, spent, byLevel };
  }
  function findById(className, id) { for (const t of trees(className)) for (const x of t.talents) if (x.id === id) return x; return null; }
  function watchFor(className, talentName) { return arr(P.datamineWatch).find((w) => w.cls === className && w.talent === talentName); }

  // A planned raid build ([{tree, talent, rank}]) as an allocation the tree grid can draw.
  function allocFromList(className, list) {
    const alloc = {}, perTree = {};
    for (const e of arr(list)) { const f = findTalent(className, e.talent); if (!f) continue; alloc[f.tal.id] = Math.min(f.tal.max, Number(e.rank) || 0); perTree[f.tree.name] = (perTree[f.tree.name] || 0) + alloc[f.tal.id]; }
    return { alloc, perTree, issues: [], spent: Object.values(alloc).reduce((a, b) => a + b, 0), byLevel: {} };
  }
  function renderTrees(className, order, L, highlightLevel, pre) {
    const res = pre || allocate(className, order, L);
    const nowNames = new Set(arr(order).filter((s) => s.level === highlightLevel).map((s) => s.talent));
    const html = trees(className).map((t) => {
      const cells = [];
      for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) {
        const tal = t.talents.find((x) => x.row === r && x.col === c);
        if (!tal) { cells.push(`<div class="tal empty" aria-hidden="true"></div>`); continue; }
        const have = res.alloc[tal.id] || 0;
        const w = watchFor(className, tal.name);
        const tip = arr(tal.ranks).length ? tal.ranks[Math.max(0, Math.min(tal.max, have || 1) - 1)] : tal.desc;
        const locked = !have && tal.row * 5 > (res.perTree[t.name] || 0);
        cells.push(`<button class="tal ${have >= tal.max ? "full" : have ? "some" : locked ? "locked" : ""} ${nowNames.has(tal.name) ? "now" : ""} ${tal.status === "new" ? "new" : ""}" data-tal="${esc(className)}|${esc(tal.id)}" title="${esc(`${tal.name}: ${tip || ""}`)}">${UI.talentIcon(className, tal, 34)}<span class="tn">${esc(tal.name)}</span><span class="rk">${have}/${tal.max}</span>${w ? `<span class="flag" title="${esc(w.note)}">!</span>` : tal.status === "new" ? `<span class="flag" style="color:var(--accent2)" title="New in Forever">✦</span>` : ""}</button>`);
      }
      const bg = A && A.treeBg && A.treeBg[`${className}|${t.name}`];
      return `<div class="tree${bg ? " has-bg" : ""}"${bg ? ` style="--tree-bg:url('${esc(bg)}')"` : ""}><h4><span>${esc(t.name)}</span><span class="pts">${res.perTree[t.name] || 0}</span></h4><div class="tgrid">${cells.join("")}</div></div>`;
    }).join("");
    return { html: `<div class="trees">${html}</div>`, res };
  }
  function talentDetail(key) {
    if (!key) return "";
    const [className, id] = key.split("|");
    const tal = findById(className, id);
    if (!tal) return "";
    const w = watchFor(className, tal.name);
    const ranks = arr(tal.ranks).length ? tal.ranks : [tal.desc];
    return `<div class="card tdetail"><h3>${spellLink(tal.name, tal.spell)} <span class="n">${tal.max} rank${tal.max > 1 ? "s" : ""} · row ${tal.row + 1} (${tal.row * 5} points in tree)</span></h3>
      ${ranks.length > 1 ? `<ol class="small">${ranks.map((r) => `<li>${esc(r)}</li>`).join("")}</ol>` : `<p>${esc(ranks[0] || "")}</p>`}
      <p class="small faint">${tal.status ? `vs Classic: ${esc(tal.status)}. ` : ""}${tal.hotfix ? "Includes the server's late-October hotfix. " : ""}${tal.prereqName ? `Requires ${esc(tal.prereqName)} at full rank.` : ""}</p>
      ${w ? `<p class="small"><span class="tag datamine">datamine</span> ${esc(w.note)} ${srcLinks(w.src)}</p>` : ""}</div>`;
  }

  /* ---------- route & spells ---------- */
  function lvPair(x) {
    if (!x) return null;
    if (Array.isArray(x)) return x.map(Number);
    if (typeof x === "object") return [Number(x.group_finder_min || x.min || x.from), Number(x.group_finder_max_suggested || x.max || x.to)];
    const m = String(x).match(/(\d+)\D+(\d+)/); return m ? [Number(m[1]), Number(m[2])] : null;
  }
  // Forever's new dungeons only have levels from the guides ({wiki: "35-40", ...}); use the span they agree on.
  function guideLevels(g) {
    const ps = Object.values(g || {}).map(lvPair).filter((p) => p && p.every((n) => n > 0));
    return ps.length ? [Math.min(...ps.map((p) => p[0])), Math.max(...ps.map((p) => p[1]))] : null;
  }
  const RT = (function normRoute(r) {
    r = r || {};
    const fp = r.flight_paths || {}, pv = r.pvp_danger_zones || {};
    return {
      summary: r.summary, routeSummary: arr(r.route_summary), brackets: arr(r.brackets),
      dungeons: arr(r.dungeons).map((d) => Object.assign({}, d, { lv: lvPair(d.levels) || guideLevels(d.levels_guides), quests: arr(d.quests_first), loot: arr(d.loot_of_note || d.loot) })),
      starts: arr(r.start_zones || r.starting_zones).map((z) => Object.assign({}, z, { crowding: z.crowding || (z.crowding_at_launch ? { rating: z.crowding_at_launch, why: z.crowding_why || "" } : null) })), newZones: arr(r.new_zones).map((z) => Object.assign({}, z, { lv: lvPair(z.levels) })),
      flights: arr(fp.pickup_order || (Array.isArray(fp) ? fp : [])), flightFacts: arr(fp.key_facts), boats: arr(r.boats_and_portals),
      danger: arr(pv.zones || r.pvp_danger), safe: arr(pv.safe_spots), layering: pv.layering, xp: r.xp_facts || {}, launch: r.launch_night_plan || {},
      milestones: arr(r.milestones), conflicts: arr(r.conflicts), guides: arr(r.guides_compared), open: arr(r.open_questions), dnotes: arr(r.dungeons_notes),
    };
  })(R.route);
  const NE = (function normEconomy(e) {
    e = e || {}; const L = e.legacy || {}, Pr = e.professions || {}, Ga = Pr.gathering || {};
    return {
      summary: e.summary, legacySummary: L.summary, legacyFacts: arr(L.facts), challenges: arr(L.challenges), trees: arr(L.trees),
      treeRules: arr(L.tree_rules), respec: arr(L.respec), fastest: L.fastest_path_16 || {}, examples: arr(L.example_builds_16), beta: L.beta_award,
      profs: arr(Pr.list), profSummary: Pr.summary, general: arr(Pr.general), pairings: Pr.pairings, classTrade: Pr.class_tradeskills,
      gather: { Mining: arr(Ga.mining), Herbalism: arr(Ga.herbalism), Skinning: arr(Ga.skinning) }, scarce: arr(Ga.scarce_materials), scarceNote: Ga.scarce_note,
      skinRule: Ga.skinning_rule, zoneGap: Ga.new_zone_gap, gatherBonus: Ga.skill_bonuses,
      camping: e.camping || {}, favor: e.merchants_favor || {}, gold: e.gold_by_bracket || {}, riding: e.riding || {}, bags: e.bags || {},
      bank: e.bank || {}, mail: e.mail_and_rulesets || {}, ah: e.auction_house || {}, bestAlt: e.best_alt || {}, open: arr(e.open_questions),
    };
  })(R.economy);
  function facts(xs) { const a = arr(xs); return a.length ? `<ul>${a.map((x) => `<li>${esc(factText(x))} ${x && x.conf ? confTag(x.conf) : ""}</li>`).join("")}</ul>` : ""; }
  // The main track wins; optional and backup brackets for the same levels are offered as side notes.
  const isMainTrack = (b) => !b.track || /^main/i.test(b.track);
  function bracketsAt(L) { return RT.brackets.filter((b) => inRange(L, b.from, b.to)); }
  function bracketFor(L) { const all = bracketsAt(L); return all.find(isMainTrack) || all[0] || null; }
  function dungeonsNear(L) { return RT.dungeons.filter((d) => d.lv && L >= d.lv[0] - 1 && L <= d.lv[1]); }
  function factText(x) { return typeof x === "string" ? x : x.fact || x.step || x.text || x.what || x.plan || ""; }
  function raceOk(s, race) { return !s.races || !race || race === "?" || s.races.some((r) => r === race || (race.includes("Skyborne") && r.includes("High Order"))); }
  function spellsAt(className, L, race) { return arr((G.classSpells || {})[className]).filter((s) => s.level === L && raceOk(s, race)); }
  function keyInfo(className, name) {
    const c = cls(className); if (!c) return null;
    return arr(c.key_abilities).find((k) => k.name === name) || null;
  }
  // "Ranks optional" only for the spells a skip note is about: the names before "ranks" or before the first ":".
  // Notes that say "Don't skip…" never tag, and "as Fury/Arms"-style notes only tag when that's how the class levels.
  const SPEC_ABBR = { bm: "beast mastery", mm: "marksmanship", ret: "retribution", prot: "protection", resto: "restoration", enh: "enhancement", ele: "elemental", disc: "discipline" };
  const skipCache = {};
  function skipNames(className) {
    if (skipCache[className]) return skipCache[className];
    const c = cls(className), names = [...new Set(arr((G.classSpells || {})[className]).map((s) => s.name))].sort((a, b) => b.length - a.length);
    const lvSpec = String(((c || {}).leveling || {}).spec || "").toLowerCase();
    const out = new Set();
    for (const raw of arr((c || {}).skip_training)) {
      const s = String(raw);
      if (/^\s*(don'?t|do not|never)\b/i.test(s)) continue;
      const colon = s.search(/:\s/), headFull = (colon > 0 ? s.slice(0, colon) : s.split(/\.\s/)[0]);
      const asSpec = headFull.match(/\bas ([A-Z][\w/ ]+)/);
      if (asSpec && !asSpec[1].split(/[\/ ]+/).some((w) => w && lvSpec.includes(SPEC_ABBR[w.toLowerCase()] || w.toLowerCase()))) continue;
      const cut = headFull.search(/ ranks\b/i);
      const tryIn = (text) => { const hits = []; for (const n of names) { const i = text.indexOf(n); if (i >= 0 && !hits.some((h) => i >= h.i && i < h.i + h.n.length)) hits.push({ i, n }); } return hits.map((h) => h.n); };
      let hits = tryIn(cut > 0 ? headFull.slice(0, cut) : headFull);
      if (!hits.length) hits = tryIn(headFull);
      if (!hits.length && colon > 0) hits = tryIn(s.slice(colon + 1).split(/\.\s/)[0]);
      hits.forEach((n) => out.add(n));
    }
    return (skipCache[className] = out);
  }
  function isSkip(className, name) { return skipNames(className).has(name); }
  // Race tags only matter when a spell is limited to some of the Forever Alliance races that can play the class.
  function raceTag(className, s) {
    if (!s.races) return "";
    const legal = ALLIANCE.filter((r) => arr((G.combos || {})[r]).includes(className));
    const shown = legal.filter((r) => s.races.some((x) => x === r || (r.includes("Skyborne") && x.includes("High Order"))));
    if (!shown.length || shown.length === legal.length) return "";
    return ` <span class="tag">${esc(shown.map((r) => r.replace("High Order ", "")).join("/"))} only</span>`;
  }
  function trainList(className, L, race) {
    const now = spellsAt(className, L, race), next = [];
    for (let l = L + 1; l <= Math.min(60, L + 2); l++) next.push(...spellsAt(className, l, race));
    const fmt = (s) => {
      const k = keyInfo(className, s.name), sk = isSkip(className, s.name);
      return `<li>${k ? '<span class="tag key">key</span> ' : ""}${sk ? '<span class="tag skip" title="Later ranks are optional; see the class page">ranks optional</span> ' : ""}${UI.spellIcon(s.spell, 20)} ${spellLink(s.name, s.spell)}${k && k.why ? ` <span class="faint small">${esc(k.why)}</span>` : ""}</li>`;
    };
    const missed = []; for (let l = Math.max(1, L - 2); l < L; l++) missed.push(...spellsAt(className, l, race));
    return `${now.length ? `<ul>${now.map(fmt).join("")}</ul>` : `<p class="muted">Nothing new to train at ${L}${L % 2 ? " (odd levels are usually quiet)" : ""}.</p>`}
      ${missed.length ? `<div class="small faint">Missed a trainer visit? Levels ${Math.max(1, L - 2)}–${L - 1}: ${missed.map((s) => esc(s.name)).join(" · ")}</div>` : ""}
      ${next.length ? `<div class="small faint">Next: ${next.map((s) => `${s.level}: ${esc(s.name)}`).join(" · ")}</div>` : ""}`;
  }

  /* ---------- views ---------- */
  const VIEWS = {
    now: { label: "Now", key: "N", group: "Play", render: viewNow },
    char: { label: "Character", key: "P", group: "Play", render: viewChar },
    classes: { label: "Classes & talents", key: "C", group: "Play", render: viewClasses },
    route: { label: "Leveling route", key: "R", group: "Play", render: viewRoute },
    dungeons: { label: "Dungeons", key: "J", group: "Play", render: viewDungeons },
    account: { label: "Account plan", key: "A", group: "Account", render: viewAccount },
    ruleset: { label: "PvP or PvE?", key: "V", group: "Account", render: viewRuleset },
    harvest: { label: "Harvest & professions", key: "H", group: "Account", render: viewHarvest },
    gold: { label: "Gold & auction house", key: "M", group: "Account", render: viewGold },
    legacy: { label: "Legacy & gold", key: "L", group: "Account", render: viewLegacy },
    learn: { label: "Start here", key: "G", group: "Learn", render: viewLearn },
    glossary: { label: "Glossary", key: "W", group: "Learn", render: viewGlossary },
    news: { label: "News & noise", key: "E", group: "Learn", render: viewNews },
    launch: { label: "Launch night", key: "K", group: "Nights", render: viewLaunch },
    raid: { label: "Dec 9 raids", key: "D", group: "Nights", render: viewRaid },
    addons: { label: "Addons & UI", key: "U", group: "Setup", render: viewAddons },
    sources: { label: "Sources", key: "S", group: "Setup", render: viewSources },
    notes: { label: "Notes", key: "T", group: "Setup", render: viewNotes },
  };

  function rosterChips() {
    return `<div class="roster">${roster().map((c, i) => `<button class="rchip ${c.id === S.char ? "on" : ""}" data-char="${esc(c.id)}" title="Key ${i + 1}" style="--cc:${CLASS_COLOR[c.cls] || "#999"}">
      ${UI.classIcon(c.cls, 26) || `<span class="dot" style="background:${CLASS_COLOR[c.cls] || "#999"}"></span>`}<span class="lvl">${lvlOf(c.id)}</span><span><b>${esc(c.name)}</b> <small>${esc(c.race.replace("High Order ", ""))} ${esc(c.cls)}</small></span></button>`).join("")}</div>`;
  }

  // A Legacy spend as perk chips with the running total (the cap is 16 per character).
  function perkChips(b) { const n = arr(b).reduce((s, x) => s + Number(x.ranks || 0), 0); return `${arr(b).map((x) => `<span class="tag">${esc(x.perk)} ${esc(x.ranks)}</span>`).join(" ")} <span class="small ${n > 16 ? "bad" : "faint"}">${n}/16</span>`; }

  // The reserved-name decision stays on screen until name reservation closes or every check on the ruleset page is ticked.
  function namesOpen() { const n = arr(((LN.ruleset || {}).check || {}).steps).length; return Date.now() < NAMES_DEADLINE && !(n && Array.from({ length: n }, (_, i) => isDone(`step0:${i}`)).every(Boolean)); }

  /* ---------- character page ---------- */
  const CRAFT_TITLE = { Alchemy: "Alchemist", Blacksmithing: "Blacksmith", Enchanting: "Enchanter", Engineering: "Engineer", Leatherworking: "Leatherworker", Tailoring: "Tailor" };
  // The account-wide challenges this character can be the first to finish: its class milestones and its craft milestones.
  function legacyFor(c) {
    return NE.challenges.filter((ch) => [`Novice ${c.cls}`, `Experienced ${c.cls}`, `Master ${c.cls}`].includes(ch.name)
      || arr(c.profs).some((p) => CRAFT_TITLE[p] && ch.name.endsWith(` ${CRAFT_TITLE[p]}`)));
  }
  function viewChar() {
    const rs = roster(), i = Math.max(0, rs.findIndex((x) => x.id === S.char)), c = rs[i];
    if (!c) return `<div class="card"><p>No roster yet.</p></div>`;
    const L = lvlOf(c.id), info = cls(c.cls) || {}, sk = S.skills[c.id] || {}, prev = rs[(i - 1 + rs.length) % rs.length], next = rs[(i + 1) % rs.length];
    const sched = arr((P.profSchedule || {})[c.id]);
    const profRow = (p, primary) => {
      const v = Math.max(0, Math.min(300, Number(sk[p] || 0))), nowRow = sched.find((s) => s.prof === p && inRange(L, s.from, s.to));
      return `<div class="prof"><div class="row">${UI.profIcon(p, 22)}<b>${esc(p)}</b>${primary ? "" : ' <span class="tag">secondary</span>'}<span class="grow"></span>
        <label class="small">skill <input type="number" min="0" max="300" value="${v}" data-skill="${esc(c.id)}|${esc(p)}" style="width:5.5em"></label></div>
        <div class="bar skill"><i style="width:${(v / 300) * 100}%"></i></div>${nowRow ? `<div class="small muted">Now: ${esc(nowRow.goal)}${nowRow.where ? ` · ${esc(nowRow.where)}` : ""}</div>` : ""}</div>`;
    };
    const sp = arr((P.legacy || {}).spend).find((s) => s.char === c.id) || {};
    const tasks = arr(P.levelTasks).filter((t) => t.char === c.id || t.cls === c.cls || t.all).sort((a, b) => (a.level || a.from || 0) - (b.level || b.from || 0));
    const warns = arr(P.warnings).filter((w) => w.char === c.id || w.cls === c.cls);
    const fo = arr(P.feeds).filter((f) => f.from === c.id), fi = arr(P.feeds).filter((f) => f.to === c.id);
    const lg = legacyFor(c), rb = c.raidBuild || {};
    const raceOpts = ALLIANCE.filter((r) => arr((G.combos || {})[r]).includes(c.cls));
    const lm = LIVE ? liveMatches(c, rsKey()) : [], lc = liveChar(c.id);
    return `<div class="charnav row"><button data-char="${esc(prev.id)}">← ${esc(prev.name)}</button><span class="grow"></span><span class="faint small">${i + 1} of ${rs.length} · keys [ and ]</span><span class="grow"></span><button data-char="${esc(next.id)}">${esc(next.name)} →</button></div>
    <div class="grid two">
      <div class="card hero span2 charhead" style="--cc:${CLASS_COLOR[c.cls] || "#999"}">
        <div class="row">${UI.raceIcon(c.race, 56)}${UI.classIcon(c.cls, 56)}<div><h2 style="color:var(--cc)">${esc(c.name)}</h2><div class="muted">${esc(c.race)} ${esc(c.cls)} · ${esc(c.slot || "")}</div></div><span class="grow"></span>
          <label class="levelset">Level <input type="number" min="1" max="60" value="${L}" data-setlevel="${esc(c.id)}"></label></div>
        <div class="bar" style="margin-top:10px"><i style="width:${(L / 60) * 100}%"></i></div>
        <p style="margin-top:8px">${esc(c.job || "")}</p>
        <p class="small"><b>Spec:</b> ${esc(c.spec || "")}</p>
        ${c.why ? `<p class="small muted">${esc(c.why)}</p>` : ""}
        <div class="row small" style="margin-top:6px">
          <label>In-game name <input data-ov="${esc(c.id)}:name" value="${esc(c.name)}" size="16" placeholder="First Last"></label>
          <label>Race <select data-ov="${esc(c.id)}:race">${raceOpts.map((r) => `<option ${r === c.race ? "selected" : ""}>${esc(r)}</option>`).join("")}</select></label>
          <label class="check" style="padding:0"><input type="checkbox" data-created="${esc(c.id)}" ${S.created[c.id] ? "checked" : ""}><span>Created in game</span></label>
          ${lm.length ? `<label>Synced character <select data-synclink="${esc(c.id)}">${lm.map((x) => `<option value="${esc(x.key)}" ${lc && lc.key === x.key ? "selected" : ""}>${esc(x.name || x.key)}${x.level ? ` · level ${esc(x.level)}` : ""}${x.partial ? " · bags and gold only" : ""}</option>`).join("")}<option value="none" ${c.syncKey === "none" ? "selected" : ""}>None of these</option></select></label>` : ""}
        </div>
        ${lm.length > 1 && !c.syncKey ? `<p class="small faint" style="margin-top:4px">You have ${lm.length} synced ${esc(c.cls)}s in ${rsKey() === "pve" ? "PvE" : "PvP"}. This page uses ${esc((lc || {}).name || "the newest")}; pick another above if that's the wrong one.</p>` : ""}
        ${c.start ? `<p class="small faint" style="margin-top:6px">When: ${esc(c.start)}</p>` : ""}</div>
      <div class="card"><h3>Professions</h3>${arr(c.profs).map((p) => profRow(p, true)).join("")}${arr(c.secondary).map((p) => profRow(p, false)).join("")}</div>
      <div class="card"><h3>Legacy</h3>${lg.length ? `<p class="small">Points this character can earn for the whole account (the first time only):</p><ul>${lg.map((x) => `<li>${isDone(`legacy:${x.achievementId || x.name}`) ? "✓ " : ""}${esc(x.name)} <span class="faint small">${esc(x.how || "")}</span></li>`).join("")}</ul>` : ""}
        ${sp.build ? `<h4>Spend</h4><p>${perkChips(sp.build)}</p>` : sp.plan ? `<h4>Spend</h4><p class="small">${esc(sp.plan)}</p>` : ""}${sp.at60 ? `<h4>At 60</h4><p>${perkChips(sp.at60)}</p>` : ""}</div>
      <div class="card"><h3>Feeds</h3>${fo.length ? `<h4>Sends</h4><ul>${fo.map((f) => `<li>${esc(f.what)} → <b>${esc(charById(f.to).name)}</b> <span class="faint small">from level ${esc(f.fromLevel || 1)}</span></li>`).join("")}</ul>` : ""}${fi.length ? `<h4>Gets</h4><ul>${fi.map((f) => `<li>${esc(f.what)} ← <b>${esc(charById(f.from).name)}</b></li>`).join("")}</ul>` : ""}${!fo.length && !fi.length ? `<p class="empty-note">No feeds.</p>` : ""}</div>
      <div class="card"><h3>Key abilities</h3>${arr(info.key_abilities).slice(0, 8).map((k) => `<div class="row" style="gap:8px;margin:4px 0;flex-wrap:nowrap">${UI.spellIcon(k.spellId, 28)}<span><b>${spellLink(k.name, k.spellId)}</b> <span class="faint small">level ${esc(k.level || "")}</span><div class="small muted">${esc(k.why || "")}</div></span></div>`).join("") || `<p class="empty-note">Pending.</p>`}
        <button data-goto="classes" data-cls="${esc(c.cls)}">Talents and full class guide</button></div>
      <div class="card span2"><h3>Milestones <span class="n">${tasks.length} steps</span></h3>${tasks.length ? `<div class="tablewrap"><table>${tasks.map((t) => `<tr class="${inRange(L, t.level || t.from, t.level || t.to) ? "here" : ""}"><td style="white-space:nowrap">${esc(t.level || `${t.from}–${t.to}`)}</td><td>${esc(t.text)}</td></tr>`).join("")}</table></div>` : `<p class="empty-note">Being written.</p>`}</div>
      ${warns.length ? `<div class="card warn span2"><h3>Don't</h3><ul>${warns.map((w) => `<li>${esc(w.text)} <span class="faint small">levels ${esc(w.from || 1)}–${esc(w.to || 60)}</span></li>`).join("")}</ul></div>` : ""}
      ${GD ? goldJobCard(c) : ""}
      ${masteryCard(c.cls, true)}
      <div class="card span2"><h3>Notes for ${esc(c.name)}</h3><textarea data-ov="${esc(c.id)}:notes" style="min-height:90px" placeholder="Anything about this character">${esc(c.notes || "")}</textarea></div>
    </div>`;
  }

  function viewNow() {
    const c = charById(S.char);
    if (!c) return `<div class="card"><p>No roster yet.</p></div>`;
    const L = lvlOf(c.id), info = cls(c.cls), b = bracketFor(L);
    const order = info && info.leveling ? info.leveling.talent_order : [];
    const talentNow = arr(order).filter((s) => s.level === L), talentPrev = arr(order).filter((s) => s.level === L - 1);
    const tasks = arr(P.levelTasks).filter((t) => (t.char === c.id || t.cls === c.cls || t.all) && (t.level === L || (t.from && inRange(L, t.from, t.to))));
    const warns = arr(P.warnings).filter((w) => (w.char === c.id || w.cls === c.cls || w.all) && inRange(L, w.from, w.to));
    const prof = arr((P.profSchedule || {})[c.id]).filter((p) => inRange(L, p.from, p.to));
    // A feed starts once the sender is at its level (fromLevel); "Gets" waits until the sender has actually been played.
    const feedsOut = arr(P.feeds).filter((f) => f.from === c.id && L >= (f.fromLevel || 1));
    const feedsIn = arr(P.feeds).filter((f) => f.to === c.id && lvlOf(f.from) >= Math.max(2, f.fromLevel || 1));
    const dz = dungeonsNear(L), alts = bracketsAt(L).filter((x) => x !== b);
    return `${rosterChips()}
    <div class="grid two">
      ${!isDone("lesson:welcome") ? `<div class="card hero span2"><h3>New to World of Warcraft?</h3><p>This guide tells you what to do at every level. Start with <b>Start here</b>: ten short lessons and a checklist for your first hour on launch night. Words with a dotted underline show what they mean when you hover over them.</p><div class="row"><button class="primary" data-goto="learn">Open Start here</button>${checkItem("lesson:welcome", "Got it, hide this")}</div></div>` : ""}
      ${ME && ME.reserved && S.decided && namesOpen() ? `<div class="card warn span2"><h3>Your ${esc(ME.reserved.count)} reserved ${esc(ME.reserved.name)} names: decide by Tue Nov 3</h3><p>${S.ruleset === "pve"
        ? "Names are unique across every ruleset, and characters can't transfer. You picked PvE, so either keep the reserved names where they are and choose new names for PvE, or delete and recreate them on PvE before Nov 3. Recreating is risky: anyone can take a deleted name in between, and recreated characters have landed on Roleplay PvP."
        : "Check that all 3 are on PvP and Alliance: players report a bug that moves new characters to Roleplay PvP, and there are no transfers."}</p>${ME.reserved.ask ? `<p><b>${esc(ME.reserved.ask)}</b></p>` : ""}<button data-goto="ruleset">Open the check</button></div>` : ""}
      ${!S.decided ? `<div class="card warn span2"><h3>Pick PvP or PvE${Date.now() < NAMES_DEADLINE ? " by Tue Nov 3" : ""}</h3><p>${ME && ME.reserved ? `Your ${esc(ME.reserved.count)} reserved ${esc(ME.reserved.name)} names live on one ruleset, and players report a bug that moves new characters to RP-PvP. Check them, then pick.` : "Each ruleset has its own complete plan. If you reserved names, they live on one ruleset, and characters can't transfer. Compare the two, then pick."}</p><button data-goto="ruleset">Open: PvP or PvE?</button></div>` : ""}
      <div class="card hero"><div class="row">${UI.classIcon(c.cls, 44)}<div><h2 style="color:${CLASS_COLOR[c.cls] || "inherit"}">${esc(c.name)}</h2><div class="muted">${esc(c.race)} ${esc(c.cls)} · ${esc(c.spec || "")} · ${esc(c.job || "")}</div></div><span class="grow"></span>
        <div class="levelbox"><button data-lv="-1" aria-label="Level down">−</button><span class="lv" id="lv">${L}</span><button data-lv="1" aria-label="Level up">+</button></div></div>
        <div class="bar" style="margin-top:10px"><i style="width:${(L / 60) * 100}%"></i></div>
        <p class="small faint" style="margin-top:6px">Press <kbd>+</kbd>/<kbd>−</kbd> when you ding · <kbd>1</kbd>–<kbd>${roster().length}</kbd> switch character · <kbd>/</kbd> search</p></div>
      <div class="card"><h3>Be here <span class="n">${b ? `levels ${esc(b.from)}–${esc(b.to)}` : ""}</span></h3>
        ${b ? `<p><b>${esc(b.zone)}</b>${b.hub ? ` · ${esc(b.hub)}` : ""} ${confTag(b.conf)}</p><p>${esc(b.why || "")}</p>${arr(b.flight_paths).length ? `<p class="small">Grab flight path: ${arr(b.flight_paths).map(esc).join(", ")}</p>` : ""}${b.tugs_file ? `<p class="small faint">In-game: Guidelime → TUGs “${esc(b.tugs_file.replace(/\.lua$/, ""))}”</p>` : ""}${alts.length ? `<p class="small faint">Also possible here: ${alts.map((x) => `${esc(x.zone)} (${esc(x.track || "alternative")})`).join(" · ")}</p>` : ""}${srcLinks(b.src)}` : `<p class="empty-note">Route data pending.</p>`}
        ${L <= 12 ? (() => { const z = RT.starts.find((x) => x.race === c.race || (c.race.includes("Skyborne") && x.race.includes("Skyborne"))); return z ? `<p class="small"><b>Your start:</b> ${esc(z.start)}${arr(z.hubs).length ? ` · ${esc(arr(z.hubs).join(" · "))}` : ""}${arr(z.exit).length ? `<br><span class="faint">Exit: ${esc(arr(z.exit).join(" · "))}</span>` : ""}</p>` : ""; })() : ""}
        ${dz.length ? `<h4 style="margin-top:8px">Dungeons in range</h4><ul>${dz.map((d) => `<li><b>${esc(d.name)}</b> <span class="faint">${esc(d.lv.join("–"))}</span>${d.quests.length ? ` · collect ${d.quests.length} quest${d.quests.length > 1 ? "s" : ""} first` : ""}</li>`).join("")}</ul>` : ""}</div>
      <div class="card"><h3>Train <span class="n">level ${L}</span></h3>${trainList(c.cls, L, c.race)}<div class="src">Learn levels from the game client (build ${esc(G.build)}).</div></div>
      <div class="card"><h3>Talent point <span class="n">${info && info.leveling ? esc(info.leveling.spec) : ""}</span></h3>
        ${L < 10 && !talentNow.length ? `<p class="muted">Talents start at level 10, with one point every level after that (51 in all). Each point makes one ability stronger; the plan tells you which one. If this character spends Legacy points on "Talented", the first point comes a few levels earlier.</p>` : talentNow.length ? `<ul>${talentNow.map((s) => { const f = findTalent(c.cls, s.talent); return `<li>${f ? UI.talentIcon(c.cls, f.tal, 24) + " " : ""}<b>${f ? spellLink(s.talent, f.tal.spell) : esc(s.talent)}</b> <span class="faint">${esc(s.tree)} · rank ${esc(s.rank)}</span>${f ? `<div class="small muted">${esc(arr(f.tal.ranks)[Math.max(0, (s.rank || 1) - 1)] || f.tal.desc)}</div>` : ""}</li>`; }).join("")}</ul>` : `<p class="empty-note">No point listed for ${L}.</p>`}
        ${talentPrev.length ? `<p class="small faint">Last level's point: ${talentPrev.map((s) => esc(s.talent)).join(", ")}. Spent it? Press N in game to check.</p>` : ""}
        <button data-goto="classes" data-cls="${esc(c.cls)}">Open ${esc(c.cls)} trees</button></div>
      ${prof.length || (c.profs || []).length ? `<div class="card"><h3>Professions <span class="n">${esc(arr(c.profs).join(" + "))}</span></h3>${prof.length ? `<ul>${prof.map((p) => `<li>${UI.profIcon(p.prof, 18)} <b>${esc(p.prof)}</b>: ${esc(p.goal)}${p.where ? ` <span class="faint">· ${esc(p.where)}</span>` : ""}</li>`).join("")}</ul>` : `<p class="muted">${esc(c.profNote || (arr(c.profs).some((x) => ["Mining", "Herbalism", "Skinning"].includes(x)) ? "Gather on your route; don't detour." : "Craft with the materials your gatherers mail you; buy only what's missing."))}</p>`}</div>` : ""}
      ${goldCard(c, L)}
      <div class="card"><h3>Feed the account</h3>
        ${feedsOut.length ? `<h4>Send</h4><ul>${feedsOut.map((f) => `<li>${esc(f.what)} → <b>${esc(charById(f.to).name)}</b>${f.when ? ` <span class="faint">${esc(f.when)}</span>` : ""}</li>`).join("")}</ul>` : ""}
        ${feedsIn.length ? `<h4>Gets</h4><ul>${feedsIn.map((f) => `<li>${esc(f.what)} ← <b>${esc(charById(f.from).name)}</b></li>`).join("")}</ul>` : ""}
        ${!feedsOut.length && !feedsIn.length ? `<p class="empty-note">Nothing to send or receive yet. Supply lines start as your alts level; the Account plan shows them all.</p>` : ""}</div>
      <div class="card"><h3>Do at this level</h3>${tasks.length ? tasks.map((t, i) => checkItem(`task:${c.id}:${t.level || t.from}:${i}:${t.text.slice(0, 24)}`, esc(t.text))).join("") : `<p class="muted">Keep questing. Hit your next bracket.</p>`}</div>
      <div class="card warn"><h3>Don't</h3>${warns.length || (info && arr(info.mistakes_to_avoid).length) ? `<ul>${warns.map((w) => `<li>${esc(w.text)}</li>`).join("")}${L <= 20 && info ? arr(info.mistakes_to_avoid).slice(0, 4).map((m) => `<li>${esc(m)}</li>`).join("") : ""}</ul>` : `<p class="empty-note">Nothing flagged.</p>`}</div>
    </div>`;
  }

  // Both rosters side by side, straight from the two plans, with every difference marked.
  function rosterCompare() {
    const a = PLANS.pvp, b = PLANS.pve;
    if (!a || !b) return `<p class="empty-note">The PvE roster lands with the PvE plan.</p>`;
    const ids = [...new Set([...arr(a.roster).map((c) => c.id), ...arr(b.roster).map((c) => c.id)])];
    const by = (pl, id) => arr(pl.roster).find((c) => c.id === id);
    const cell = (c, o) => !c ? "—" : `<b style="color:${CLASS_COLOR[c.cls] || "inherit"}" class="${o && o.race !== c.race ? "diff" : ""}">${esc(c.race.replace("High Order ", ""))} ${esc(c.cls)}</b>
      <div class="small ${o && o.spec !== c.spec ? "diff" : ""}">${esc(c.spec || "")}</div><div class="small muted ${o && arr(o.profs).join() !== arr(c.profs).join() ? "diff" : ""}">${esc(arr(c.profs).join(" + "))}</div>`;
    const n = ids.filter((id) => { const x = by(a, id), y = by(b, id); return x && y && (x.race !== y.race || x.spec !== y.spec || arr(x.profs).join() !== arr(y.profs).join()); }).length;
    return `<p class="small">${n} of ${ids.length} characters differ; the differences are underlined.</p><div class="tablewrap"><table><tr><th>Slot</th><th>PvP (Olympus)</th><th>PvE (Normal)</th></tr>${ids.map((id) => { const x = by(a, id), y = by(b, id); return `<tr><td class="small">${esc((x || y).slot || id)}</td><td>${cell(x, y)}</td><td>${cell(y, x)}</td></tr>`; }).join("")}</table></div>`;
  }

  function viewRuleset() {
    const r = LN.ruleset || {}, ck = r.check || {};
    const pick = !S.decided ? null : S.ruleset === "pve" ? "PvE (Normal)" : "PvP";
    return `<div class="grid two">
      <div class="card hero span2"><h2>${esc(r.title || "PvP or PvE?")}</h2><p>${esc(r.intro || "")}</p>
        <div class="row" style="margin-top:8px"><button class="${S.decided && S.ruleset === "pvp" ? "primary" : ""}" data-pick="pvp">I pick PvP</button><button class="${S.decided && S.ruleset === "pve" ? "primary" : ""}" data-pick="pve">I pick PvE</button>${S.decided ? `<button data-pick="">Undecided again</button>` : ""}</div>
        <p class="small" style="margin-top:6px">${pick ? `Your pick: <b>${esc(pick)}</b>. ${esc(S.ruleset === "pve" && !hasPlan("pve") ? r.pveStatus || "" : `The whole guide follows the ${pick} plan.`)}` : "No pick yet. Use the PvP | PvE switch at the top to look at either plan; it only becomes your pick when you press a button here."}</p></div>
      <div class="card span2"><h3>Side by side</h3><div class="tablewrap"><table><tr><th></th><th>PvP, with Olympus</th><th>PvE ("Normal")</th></tr>${arr(r.rows).map((x) => `<tr><td><b>${esc(x.q)}</b></td><td class="small">${esc(x.pvp)}</td><td class="small">${esc(x.pve)}</td></tr>`).join("")}</table></div>
        ${arr(r.same).length ? `<h4 style="margin-top:8px">The same on both</h4>${list(r.same)}` : ""}</div>
      <div class="card span2"><h3>The two rosters, side by side</h3>${rosterCompare()}</div>
      <div class="card"><h3>Our take</h3><p>${esc(r.take || "")}</p></div>
      <div class="card"><h3>Roleplay rulesets</h3><p>${esc(r.rp || "")}</p></div>
      <div class="card warn span2"><h3>${esc(ck.title || "Check your reserved names")}</h3><p>${esc(ck.why || "")}</p>${arr(ck.steps).map((s, i) => checkItem(`step0:${i}`, esc(s))).join("")}${ck.warn ? `<p class="small" style="margin-top:6px"><b>${esc(ck.warn)}</b></p>` : ""}</div>
      ${srcLinks(r.src) ? `<div class="card span2">${srcLinks(r.src)}</div>` : ""}
    </div>`;
  }

  function viewAccount() {
    const rs = roster();
    const profs = ["Mining", "Herbalism", "Skinning", "Alchemy", "Blacksmithing", "Enchanting", "Engineering", "Leatherworking", "Tailoring", "Cooking", "First Aid", "Fishing"];
    const feeds = arr(P.feeds);
    return `<div class="grid two">
      <div class="card hero span2"><h3>The plan in one line <span class="n">${esc(P.ruleset === "pve" ? "PvE plan" : "PvP plan")}</span></h3><p>${esc(P.summary || "")}</p>${arr(P.principles).length ? `<ul>${P.principles.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}</div>
      ${rs.map((c, i) => `<div class="card rcard" style="--cc:${CLASS_COLOR[c.cls] || "#999"}"><h3>${UI.classIcon(c.cls, 30)}${UI.raceIcon(c.race, 30)} <span style="color:var(--cc)">${i + 1}. ${esc(c.name)}</span> <span class="n">${esc(c.slot || "")}</span></h3>
        <p><b>${esc(c.race)} ${esc(c.cls)}</b> · level ${lvlOf(c.id)}${S.created[c.id] ? ' · <span class="tag game">created</span>' : ""}</p>
        <p class="small">${esc(c.spec || "")}</p>
        <p class="muted small">${esc(c.job || "")}</p>
        <p>${arr(c.profs).map((x) => `${UI.profIcon(x, 18)} ${esc(x)}`).join(" &nbsp;+&nbsp; ") || "—"}${c.secondary ? ` <span class="muted small">· ${esc(arr(c.secondary).join(", "))}</span>` : ""}</p>
        ${c.start ? `<p class="small faint">When: ${esc(c.start)}</p>` : ""}
        <button data-char="${esc(c.id)}" data-goto="char">Open ${esc(c.name)}'s page</button></div>`).join("")}
      <div class="card span2"><h3>Supply lines <span class="n">who sends what, from which level</span></h3>
        <div class="tablewrap"><table><tr><th>Gets</th><th>What</th><th>From</th><th>Starts</th></tr>${rs.map((c) => feeds.filter((f) => f.to === c.id).map((f, j) => `<tr>${j === 0 ? `<td rowspan="${feeds.filter((x) => x.to === c.id).length}"><b style="color:${CLASS_COLOR[c.cls]}">${esc(c.name)}</b><div class="small faint">${esc(c.cls)}</div></td>` : ""}<td>${esc(f.what)}${f.when ? `<div class="small faint">${esc(f.when)}</div>` : ""}</td><td><b style="color:${CLASS_COLOR[charById(f.from).cls]}">${esc(charById(f.from).name)}</b></td><td class="small">${esc(charById(f.from).name)} level ${esc(f.fromLevel || 1)}</td></tr>`).join("")).join("")}</table></div></div>
      <div class="card span2"><h3>Profession coverage</h3><div class="tablewrap"><table><tr><th>Profession</th>${rs.map((c) => `<th style="color:${CLASS_COLOR[c.cls]}">${esc(c.name)}</th>`).join("")}</tr>
        ${profs.map((p) => `<tr><td>${UI.profIcon(p, 18)} ${esc(p)}</td>${rs.map((c) => `<td>${arr(c.profs).includes(p) ? "●" : arr(c.secondary).includes(p) ? "○" : ""}</td>`).join("")}</tr>`).join("")}</table></div>
        <p class="small faint">● main profession (two per character) · ○ Cooking, First Aid or Fishing, which don't use a slot.</p></div>
    </div>`;
  }

  function viewClasses() {
    const name = S.classView;
    const info = cls(name);
    const order = info && info.leveling ? info.leveling.talent_order : [];
    const charHere = roster().find((c) => c.cls === name);
    const L = charHere ? lvlOf(charHere.id) : 60;
    const rb = charHere && charHere.raidBuild && arr(charHere.raidBuild.allocation).length ? charHere.raidBuild : null;
    const mode = S.treeMode === "raid" && rb ? "raid" : S.treeMode === "60" || (S.treeMode !== "now" && L < 10) ? "60" : "now";
    const { html } = mode === "raid" ? renderTrees(name, order, null, -1, allocFromList(name, rb.allocation)) : renderTrees(name, order, mode === "60" ? null : L, L);
    const full = allocate(name, order, null);
    const modeBar = `<div class="pill-tabs small"><button class="${mode === "now" ? "on" : ""}" data-treemode="now">${charHere ? `${esc(charHere.name)} at ${L}` : "At level"}</button><button class="${mode === "60" ? "on" : ""}" data-treemode="60">Leveling build at 60</button>${rb ? `<button class="${mode === "raid" ? "on" : ""}" data-treemode="raid">Raid build: ${esc(rb.spec || "")} ${esc(rb.points || "")}</button>` : ""}</div>`;
    const tabs = `<div class="pill-tabs">${CLASSES.map((c) => `<button class="${c === name ? "on" : ""}" data-cls="${c}" style="${c === name ? `border-color:${CLASS_COLOR[c]}` : ""}">${UI.classIcon(c, 18)} ${c}</button>`).join("")}</div>`;
    if (!info) return tabs + `<div class="card"><p class="empty-note">Research for ${esc(name)} is still being compiled.</p></div>${html}${talentDetail(S.talentPick)}`;
    const rt = info.ratings || {};
    const races = arr(info.alliance_races);
    const spells = arr((G.classSpells || {})[name]);
    const byLvl = {}; spells.forEach((s) => { (byLvl[s.level] = byLvl[s.level] || []).push(s); });
    return `${tabs}
    <div class="grid two">
      <div class="card hero span2"><h2 style="color:${CLASS_COLOR[name]}">${esc(name)}</h2><p>${esc(info.summary || "")}</p>
        <div class="row">${[["leveling", "Leveling speed"], ["solo_safety_pvp_realm", "Safety on PvP"], ["raid_dps_or_role", "Raid value"], ["gold_farming", "Gold making"], ["group_demand", "Groups want it"]].map(([k, label]) => rt[k] ? `<span class="row" style="gap:5px"><span class="grade ${esc(rt[k])}">${esc(rt[k])}</span><span class="small muted">${esc(label)}</span></span>` : "").join("")}</div>
        <p class="small faint" style="margin-top:4px">Grades: S best · A great · B good · C fine. Pre-launch guide consensus, not tested at 60.</p>
        ${rt.notes ? `<p class="small muted" style="margin-top:6px">${esc(rt.notes)}</p>` : ""}${srcLinks(rt.src)}</div>
      <div class="card"><h3>Alliance races</h3>${races.length ? `<table>${races.map((r) => `<tr><td><b>${esc(r.race)}</b><br><span class="tag">${esc(r.verdict)}</span></td><td>${esc(r.why)}${arr(r.racials).length ? `<div class="small faint">${arr(r.racials).map(esc).join(" · ")}</div>` : ""}${r.start_zone ? `<div class="small faint">Start: ${esc(r.start_zone)}</div>` : ""}</td></tr>`).join("")}</table>` : `<p class="empty-note">Pending.</p>`}
        <p class="small faint">Legal in this build: ${esc(Object.entries(G.combos || {}).filter(([, v]) => v.includes(name)).map(([k]) => k).filter((k) => ["Human", "Dwarf", "Gnome", "Night Elf", "High Order Skyborne"].includes(k)).join(", "))}</p></div>
      <div class="card"><h3>Leveling: ${esc((info.leveling || {}).spec || "")} ${confTag((info.leveling || {}).conf)}</h3><p>${esc((info.leveling || {}).why || "")}</p>
        <p class="small">${full.spent} points listed${full.issues.length ? ` · <span style="color:var(--warn)">${full.issues.length} rule issue(s)</span>` : " · passes tree rules"}</p>
        ${arr((info.leveling || {}).respec_points).length ? `<h4>Respec</h4><ul>${info.leveling.respec_points.map((r) => `<li>${esc(r.level)}: ${esc(r.to)} <span class="faint">${esc(r.why)}</span></li>`).join("")}</ul>` : ""}${srcLinks((info.leveling || {}).src)}</div>
      <div class="card span2" id="trees"><h3>Talent trees <span class="n">click a talent for every rank</span></h3>${modeBar}${html}${talentDetail(S.talentPick)}
        ${full.issues.length ? `<details><summary class="small" style="color:var(--warn)">Build check</summary><ul class="small">${full.issues.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></details>` : ""}
        <details><summary class="small">Point-by-point order</summary><div class="tablewrap"><table><tr><th>Lvl</th><th>Talent</th><th>Tree</th><th>Rank</th></tr>${arr(order).map((s) => `<tr class="${s.level === L ? "here" : ""}"><td>${esc(s.level)}</td><td>${esc(s.talent)}</td><td class="muted">${esc(s.tree)}</td><td>${esc(s.rank)}</td></tr>`).join("")}</table></div></details></div>
      <div class="card"><h3>Raid build at 60 <span class="n">${rb ? "your plan" : "research pick"}</span></h3>${rb ? `<p><b>${esc(rb.spec)}</b> ${esc(rb.points || "")}</p>${rb.why ? `<p>${esc(rb.why)}</p>` : ""}<button data-treemode="raid">Show it on the trees</button>
          ${info.raid_build_60 && String(info.raid_build_60.points || "") !== String(rb.points || "") ? `<details style="margin-top:8px"><summary class="small">The research's older pick: ${esc(info.raid_build_60.spec)} ${esc(info.raid_build_60.points || "")}</summary><p class="small">${esc(info.raid_build_60.why || "")}</p>${srcLinks(info.raid_build_60.src)}</details>` : ""}`
        : info.raid_build_60 ? `<p><b>${esc(info.raid_build_60.spec)}</b> ${esc(info.raid_build_60.points || "")} · ${esc(info.raid_build_60.role || "")} ${confTag(info.raid_build_60.conf)}</p><p>${esc(info.raid_build_60.why || "")}</p><p class="small">Key: ${arr(info.raid_build_60.key_talents).map(esc).join(", ")}</p>${srcLinks(info.raid_build_60.src)}` : `<p class="empty-note">Pending.</p>`}
        ${arr(info.other_builds_60).length ? `<h4>Other builds</h4><ul>${info.other_builds_60.map((b) => `<li><b>${esc(b.name)}</b> ${esc(b.points || "")}: ${esc(b.why || "")}</li>`).join("")}</ul>` : ""}</div>
      <div class="card"><h3>Rotation</h3>${[["leveling", "While leveling"], ["aoe", "Against a group of enemies"], ["raid", "In raids"]].map(([k, label]) => arr((info.rotation || {})[k]).length ? `<h4>${label}</h4><ol>${info.rotation[k].map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : "").join("") || `<p class="empty-note">Pending.</p>`}
        ${arr(info.pet_or_form_notes).length ? `<h4>Pet / forms</h4>${list(info.pet_or_form_notes)}` : ""}
        ${info.stat_priority ? `<h4>Stats</h4><p class="small">Leveling: ${esc(info.stat_priority.leveling)}<br>Raid: ${esc(info.stat_priority.raid)}</p>` : ""}</div>
      <div class="card"><h3>Professions & consumables</h3>${info.professions ? `<p><b>Leveling:</b> ${esc(info.professions.leveling)}</p><p><b>At 60:</b> ${esc(info.professions.at_60)}</p><p class="small muted">${esc(info.professions.why || "")}</p>` : ""}${arr(info.consumables_60).length ? `<h4>Consumables at 60</h4>${list(info.consumables_60)}` : ""}</div>
      <div class="card"><h3>Macros</h3>${arr(info.macros).length ? info.macros.map((m, i) => `<div class="macro"><b>${esc(m.name)}</b> <span class="faint small">${esc(m.why || "")}</span><button data-copy="${esc(m.body)}">Copy</button><pre>${esc(m.body)}</pre></div>`).join("") : `<p class="empty-note">Pending.</p>`}<p class="small faint">Paste into /macro. Classic syntax, one action per key press; nothing here automates play.</p></div>
      <div class="card"><h3>PvP ruleset survival</h3>${list(info.pvp_realm_survival)}</div>
      <div class="card warn"><h3>Mistakes to avoid</h3>${list(info.mistakes_to_avoid)}</div>
      <div class="card"><h3>Pre-raid targets</h3>${arr(info.pre_raid_targets).length ? `<table>${info.pre_raid_targets.map((g) => `<tr><td class="muted">${esc(g.slot)}</td><td>${itemLink(g.item, g.itemId)}</td><td class="small faint">${esc(g.from)}</td></tr>`).join("")}</table>` : `<p class="empty-note">Pending.</p>`}</div>
      <div class="card"><h3>What it gives the account</h3><p>${esc(info.role_in_account || "")}</p></div>
      <div class="card"><h3>Forever changes</h3>${arr(info.forever_changes).length ? `<ul>${info.forever_changes.map((x) => `<li>${esc(x.change)} ${confTag(x.conf)} <span class="faint small">${esc(x.date || "")}</span></li>`).join("")}</ul>` : `<p class="empty-note">Pending.</p>`}</div>
      <div class="card span2"><h3>Trainer schedule <span class="n">from the client · build ${esc(G.build)}</span></h3><div class="tablewrap"><table><tr><th>Lvl</th><th>Learn</th></tr>${Object.keys(byLvl).map(Number).sort((a, b) => a - b).map((l) => `<tr class="${l === L ? "here" : ""}"><td>${l}</td><td>${byLvl[l].map((s) => { const k = keyInfo(name, s.name); return `${k ? "<b>" : ""}${spellLink(s.name, s.spell)}${k ? "</b>" : ""}${raceTag(name, s)}${isSkip(name, s.name) ? ' <span class="tag skip">ranks optional</span>' : ""}`; }).join(", ")}</td></tr>`).join("")}</table></div></div>
      ${arr(info.open_questions).length ? `<div class="card span2"><h3>Still unknown</h3>${list(info.open_questions)}</div>` : ""}
    </div>`;
  }

  // Each dungeon's own loading screen, matched by name ("Scarlet Monastery: Library" → scarlet-monastery).
  function dungeonArt(name) {
    const d = (A && A.art && A.art.dungeon) || {}, sl = (s) => String(s).toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const base = sl(String(name).split(/[:(]/)[0].trim());
    for (const k of [sl(name), base, base.replace(/^the-/, ""), base.replace(/^(lower|upper)-/, "")]) if (d[k]) return d[k];
    return "";
  }
  function viewDungeons() {
    const c = charById(S.char), L = c ? lvlOf(c.id) : 1;
    const kalimdor = /kalimdor|barrens|ashenvale|darkshore|feralas|desolace|tanaris|silithus|un'goro|dustwallow|thousand needles|stonetalon|azshara|winterspring|felwood|hyjal|durotar|mulgore/i;
    const list = RT.dungeons.slice().sort((a, b) => ((a.lv || [99])[0]) - ((b.lv || [99])[0]));
    return `<p class="muted">Every dungeon, lowest level first. Collect the listed quests before you go in: one run then pays twice. ${c ? `Gold border = in range for ${esc(c.name)} (level ${L}).` : ""}</p>
    <div class="grid">${list.map((d) => {
      const art = dungeonArt(d.name) || (A && A.art ? (kalimdor.test(d.location || "") ? A.art.kalimdor : A.art.ek) : "") || "";
      const near = d.lv && L >= d.lv[0] - 1 && L <= d.lv[1];
      return `<div class="card dcard${near ? " near" : ""}">${art ? `<div class="dart" style="background-image:url('${esc(art)}')"></div>` : ""}<h3>${esc(d.name)}<span class="n">${d.lv ? `levels ${d.lv[0]}–${d.lv[1]}` : ""}</span></h3>
        ${d.new_in_forever ? '<p><span class="tag blizzard">new in Forever</span></p>' : ""}${d.location ? `<p class="small">${esc(d.location)}</p>` : ""}${d.alliance_note ? `<p class="small faint">${esc(d.alliance_note)}</p>` : ""}
        ${d.quests.length ? `<p class="small"><b>Collect first:</b> ${d.quests.map((q) => q.name ? `<a href="${WH}quest=${esc(q.questId || "")}" target="_blank" rel="noopener">${esc(q.name)}</a>` : q.questId ? `quest ${esc(q.questId)}` : esc(q)).join(", ")}</p>` : ""}
        ${d.loot.length ? `<p class="small"><b>Loot of note:</b> ${d.loot.map((x) => typeof x === "string" ? esc(x) : itemLink(x.name || x.item, x.itemId)).join(", ")}</p>` : ""}
        ${near ? `<p class="small"><span class="tag key">in range for ${esc(c.name)}</span></p>` : ""}</div>`;
    }).join("")}</div>`;
  }

  function viewRoute() {
    const c = charById(S.char), L = c ? lvlOf(c.id) : 1;
    const lvTxt = (d) => d.lv ? `${d.lv[0]}–${d.lv[1]}` : "";
    const xp = RT.xp;
    return `<div class="grid two">
      <div class="card hero span2"><h3>The route in brief <span class="n">${c ? `${esc(c.name)} is ${L}` : ""}</span></h3><p>${esc(RT.summary || "")}</p>
        ${RT.routeSummary.length ? `<table>${RT.routeSummary.map((x) => `<tr><td class="muted" style="white-space:nowrap">${esc(x.levels)}</td><td>${esc(x.plan)} ${confTag(x.conf)}</td></tr>`).join("")}</table>` : ""}</div>
      <div class="card span2"><h3>Alliance 1–60, bracket by bracket</h3>${RT.brackets.length ? `<div class="tablewrap"><table><tr><th>Lvl</th><th>Zone · hub</th><th>What to do</th><th>Dungeon</th></tr>${RT.brackets.map((b) => `<tr class="${inRange(L, b.from, b.to) ? "here" : ""}"><td style="white-space:nowrap">${esc(b.level || `${b.from}-${b.to}`)}</td><td><b>${esc(b.zone)}</b>${b.hub ? `<div class="small muted">${esc(b.hub)}</div>` : ""}${b.track && b.track !== "main" ? `<div><span class="tag">${esc(b.track)}</span></div>` : ""}</td><td class="small">${esc(b.why || "")}${arr(b.flight_paths).length ? `<div class="faint">Flight paths: ${arr(b.flight_paths).map(esc).join(", ")}</div>` : ""} ${confTag(b.conf)}</td><td class="small">${esc(b.dungeon || "")}</td></tr>`).join("")}</table></div>` : `<p class="empty-note">Route research pending.</p>`}</div>
      ${RT.milestones.length ? `<div class="card span2"><h3>Milestones</h3>${list(RT.milestones, (m) => `<b>${esc(m.level)}</b>: ${esc(m.what)} ${confTag(m.conf)}`)}</div>` : ""}
      <div class="card span2"><h3>Dungeons</h3>${RT.dungeons.length ? `<div class="tablewrap"><table><tr><th>Dungeon</th><th>Levels</th><th>Where</th><th>Collect first</th><th>Loot of note</th></tr>${RT.dungeons.map((d) => `<tr class="${d.lv && L >= d.lv[0] - 1 && L <= d.lv[1] ? "here" : ""}"><td><b>${esc(d.name)}</b> ${d.new_in_forever ? '<span class="tag blizzard">new</span>' : ""} ${confTag(d.conf)}</td><td style="white-space:nowrap">${esc(lvTxt(d))}${d.levels_guides ? `<div class="faint small">${esc(Object.entries(d.levels_guides).map(([k, v]) => `${k}: ${v}`).join(" · "))}</div>` : ""}</td><td class="small">${esc(d.location || "")}${d.alliance_note ? `<div class="faint">${esc(d.alliance_note)}</div>` : ""}</td><td class="small">${d.quests.map((q) => q.name ? `<a href="${WH}quest=${q.questId}" target="_blank" rel="noopener">${esc(q.name)}</a>` : q.questId ? `<a href="${WH}quest=${q.questId}" target="_blank" rel="noopener">quest ${q.questId}</a>` : esc(q)).join(", ")}</td><td class="small">${d.loot.map((x) => typeof x === "string" ? esc(x) : itemLink(x.name || x.item, x.itemId)).join(", ")}</td></tr>`).join("")}</table></div>` : `<p class="empty-note">Pending.</p>`}${RT.dnotes.length ? list(RT.dnotes, (x) => esc(factText(x))) : ""}</div>
      <div class="card span2"><h3>Starting zones & crowding</h3>${RT.starts.length ? `<table>${RT.starts.map((z) => `<tr><td><b>${esc(z.race)}</b><div class="small faint">${esc(arr(z.classes).join(", "))}</div></td><td>${esc(z.start || z.zone || "")}<div class="small muted">${esc(arr(z.hubs).join(" · "))}</div>${z.crowding ? `<div class="small">Crowding: ${esc(typeof z.crowding === "string" ? z.crowding : z.crowding.rating + " — " + (z.crowding.why || ""))}</div>` : ""}${arr(z.exit).length ? `<div class="small faint">Exit: ${esc(arr(z.exit).join(" · "))}</div>` : ""}</td></tr>`).join("")}</table>` : `<p class="empty-note">Pending.</p>`}</div>
      <div class="card"><h3>New zones</h3>${list(RT.newZones, (z) => `<b>${esc(z.name)}</b> <span class="faint">${esc(z.lv ? z.lv.join("–") : "")}</span><div class="small muted">${esc(z.location || z.notes || "")}</div>`)}</div>
      <div class="card"><h3>Boats & portals</h3>${list(RT.boats, (b) => `<b>${esc(b.route)}</b>${b.new_in_forever ? ' <span class="tag blizzard">new</span>' : ""}<div class="small muted">${esc(b.note || "")}</div>`)}</div>
      <div class="card span2"><h3>Flight paths, in pickup order</h3>${RT.flightFacts.length ? list(RT.flightFacts, (f) => `${esc(factText(f))} ${confTag(f.conf)}`) : ""}${RT.flights.length ? `<div class="tablewrap"><table><tr><th>#</th><th>Lvl</th><th>Flight path</th><th>Where</th><th>Who</th></tr>${RT.flights.map((f) => `<tr><td>${esc(f.n || "")}</td><td>${esc(f.level || "")}</td><td><b>${esc(f.name || f)}</b></td><td class="small">${esc(f.where || "")}</td><td class="small muted">${esc(f.who || "")}</td></tr>`).join("")}</table></div>` : ""}</div>
      <div class="card span2 warn"><h3>PvP danger zones</h3>${RT.danger.length ? `<div class="tablewrap"><table><tr><th>Zone</th><th>Risk</th><th>Why</th><th>On route</th></tr>${RT.danger.map((z) => `<tr><td><b>${esc(z.zone)}</b></td><td>${esc(z.rating || "")}</td><td class="small">${esc(z.why || "")}</td><td class="small">${esc(z.on_route || "")}</td></tr>`).join("")}</table></div>` : `<p class="empty-note">Pending.</p>`}${RT.safe.length ? `<h4>Safe spots</h4>${list(RT.safe, (x) => esc(factText(x)))}` : ""}</div>
      <div class="card span2"><h3>XP facts</h3>${xp.total_xp_1_to_60 ? `<p>Total XP 1–60: <b>${esc(Number(xp.total_xp_1_to_60.value || 0).toLocaleString())}</b></p>` : ""}${["rested", "food", "dungeon", "quest_vs_grind"].map((k) => arr(xp[k]).length ? `<h4>${esc(k.replace(/_/g, " "))}</h4>${list(xp[k], (x) => `${esc(factText(x))} ${confTag(x.conf)}`)}` : "").join("")}</div>
      <div class="card span2"><h3>Every leveling guide compared</h3>${RT.guides.length ? `<div class="tablewrap"><table><tr><th>Guide</th><th>Strengths</th><th>Weaknesses</th></tr>${RT.guides.map((g) => `<tr><td><a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.name)}</a><div class="faint small">${esc(g.date || "")}${g.read ? ` · read: ${esc(String(g.read).slice(0, 80))}` : ""}</div></td><td class="small">${esc(arr(g.strengths).join("; "))}</td><td class="small">${esc(arr(g.weaknesses).join("; "))}</td></tr>`).join("")}</table></div>` : `<p class="empty-note">Pending.</p>`}</div>
      ${RT.conflicts.length ? `<div class="card span2"><h3>Where sources disagree</h3>${list(RT.conflicts, (x) => `<b>${esc(x.topic)}</b>: ${esc(x.detail)} <span class="faint">Kept: ${esc(x.kept || "")}</span>`)}</div>` : ""}
      ${RT.open.length ? `<div class="card span2"><h3>Still unknown</h3>${list(RT.open, (x) => esc(factText(x)))}</div>` : ""}
    </div>`;
  }

  function viewHarvest() {
    const h = P.harvest || {}, cp = NE.camping, mf = NE.favor;
    const gatherTable = (name, rows) => rows.length ? `<h4>${esc(name)}</h4><div class="tablewrap"><table><tr><th>Skill</th><th>${name === "Skinning" ? "Where" : "Nodes"}</th><th>Alliance zones</th></tr>${rows.map((r) => `<tr><td style="white-space:nowrap">${esc(r.skill)}</td><td class="small">${esc(r.ore || r.herbs || r.where || "")}</td><td class="small">${esc(arr(r.alliance_zones).join(", "))} ${confTag(r.conf)}</td></tr>`).join("")}</table></div>` : "";
    return `<div class="grid two">
      <div class="card hero span2"><h3>The harvesting system</h3><p>${esc(h.summary || "")}</p>${list(h.rules)}</div>
      ${arr(h.assignments).length ? `<div class="card span2"><h3>Who gathers what, and where it goes</h3><div class="tablewrap"><table><tr><th>Character</th><th>Gathers</th><th>Keeps</th><th>Mails / sells</th></tr>${h.assignments.map((x) => `<tr><td><b>${esc(charById(x.char).name)}</b><div class="small faint">${esc(charById(x.char).cls)}</div></td><td>${esc(x.gathers)}</td><td class="small">${esc(x.keeps || "")}</td><td class="small">${esc(x.sends || "")}</td></tr>`).join("")}</table></div></div>` : ""}
      ${arr(h.phases).length ? `<div class="card span2"><h3>By phase</h3><table>${h.phases.map((x) => `<tr><td style="white-space:nowrap"><b>${esc(x.when)}</b></td><td>${esc(x.plan)}</td></tr>`).join("")}</table></div>` : ""}
      <div class="card span2"><h3>Node routes by skill</h3>${gatherTable("Mining", NE.gather.Mining)}${gatherTable("Herbalism", NE.gather.Herbalism)}${gatherTable("Skinning", NE.gather.Skinning)}
        ${NE.skinRule ? `<p class="small">${esc(factText(NE.skinRule))}</p>` : ""}${NE.zoneGap ? `<p class="small faint">${esc(factText(NE.zoneGap))}</p>` : ""}${NE.gatherBonus ? `<p class="small">${esc(factText(NE.gatherBonus))}</p>` : ""}</div>
      ${NE.scarce.length ? `<div class="card span2"><h3>Scarce materials (new in Forever)</h3><p class="small muted">${esc(factText(NE.scarceNote || ""))}</p><table><tr><th>Item</th><th>From</th><th>Item level</th></tr>${NE.scarce.map((x) => `<tr><td>${itemLink(x.item, x.itemId)}</td><td>${esc(x.from)}</td><td>${esc(x.itemLevel)}</td></tr>`).join("")}</table></div>` : ""}
      <div class="card span2"><h3>All 12 professions</h3>${NE.profs.length ? `<div class="tablewrap"><table><tr><th>Profession</th><th>Legacy</th><th>Camp feature</th><th>Forever notes</th></tr>${NE.profs.map((x) => `<tr><td><b>${esc(x.profession)}</b><div class="faint small">${esc(x.type || "")}</div></td><td class="small">${esc(x.legacy_points || "—")}</td><td class="small">${x.camp ? esc([x.camp.tier1, ...arr(x.camp.blueprints).map((b) => `${b.feature} (${b.skill})`)].filter(Boolean).join(" → ")) : ""}</td><td class="small">${arr(x.forever_notes).map((n) => esc(factText(n))).join("<br>")}</td></tr>`).join("")}</table></div>` : `<p class="empty-note">Pending.</p>`}${NE.pairings ? `<p class="small">${esc(factText(NE.pairings))}</p>` : ""}</div>
      <div class="card span2"><h3>Camping</h3><p class="muted">${esc(factText(cp.summary || ""))}</p>${facts(cp.facts)}
        ${arr(cp.tier1_features).length ? `<h4>Camp features (skill 20)</h4><div class="tablewrap"><table><tr><th>Profession</th><th>Feature</th><th>Effect</th></tr>${cp.tier1_features.map((x) => `<tr><td>${esc(x.profession)}</td><td><b>${esc(x.feature)}</b></td><td class="small">${esc(x.effect || "")}</td></tr>`).join("")}</table></div>` : ""}
        ${arr(cp.blueprints).length ? `<details><summary>Blueprints (${cp.blueprints.length})</summary><table><tr><th>Blueprint</th><th>Profession</th><th>Skill</th><th>Upgrades</th></tr>${cp.blueprints.map((x) => `<tr><td>${itemLink(x.blueprint, x.itemId)}</td><td>${esc(x.profession)}</td><td>${esc(x.skill)}</td><td class="small">${esc(x.upgrades || "")}</td></tr>`).join("")}</table>${cp.blueprint_sources ? `<p class="small faint">${esc(factText(cp.blueprint_sources))}</p>` : ""}</details>` : ""}</div>
      <div class="card span2"><h3>Merchant's Favor (Azeroth Commerce Authority)</h3><p class="muted">${esc(factText(mf.summary || ""))}</p>${facts(mf.where)}${facts(mf.how_it_works)}
        ${arr(mf.rewards).length ? `<h4>Rewards</h4><table><tr><th>Reward</th><th>Favor</th><th>Needs</th></tr>${mf.rewards.map((x) => `<tr><td>${itemLink(x.reward, x.itemId)}</td><td>${esc(x.favor || "")}</td><td class="small">${esc(x.needs || "")}</td></tr>`).join("")}</table>` : ""}${facts(mf.recipes)}</div>
    </div>`;
  }

  function viewLegacy() {
    const lp = P.legacy || {}, chal = NE.challenges;
    const done = chal.filter((c) => isDone(`legacy:${c.achievementId || c.name}`)).length;
    const groups = {}; chal.forEach((c) => { (groups[c.speed || "other"] = groups[c.speed || "other"] || []).push(c); });
    const speedLabel = { while_leveling: "While leveling", at_60: "At 60", time_gated_weekly: "Weekly-gated (PvP ranks)", long_grind: "Long grinds", raids_open_dec_9: "Raids (Dec 9)" };
    const g = NE.gold, rd = NE.riding, bg = NE.bags;
    return `<div class="grid two">
      <div class="card hero span2"><h3>Legacy plan <span class="n">${done}/${chal.length} challenges done · each character can spend up to 16</span></h3><p>${esc(lp.summary || NE.legacySummary || "")}</p>${list(lp.steps)}
        ${NE.beta ? `<p class="small"><span class="tag unverified">check at launch</span> ${esc(NE.beta.verdict || "")}</p>` : ""}</div>
      ${arr(lp.spend).length ? `<div class="card span2"><h3>16-point spend per character</h3><table><tr><th>Character</th><th>Spend</th></tr>${lp.spend.map((x) => `<tr><td><b style="color:${CLASS_COLOR[charById(x.char).cls] || "inherit"}">${esc(charById(x.char).name)}</b></td><td>${x.build ? `${perkChips(x.build)}${x.at60 ? `<div class="small" style="margin-top:4px"><b>At 60:</b> ${perkChips(x.at60)}</div>` : ""}${x.plan ? `<div class="small faint" style="margin-top:4px">${esc(x.plan)}</div>` : ""}` : esc(x.plan)}</td></tr>`).join("")}</table></div>` : ""}
      <div class="card span2"><h3>Challenges</h3>${Object.entries(groups).map(([k, cs]) => `<details ${k === "while_leveling" ? "open" : ""}><summary><b>${esc(speedLabel[k] || k)}</b> <span class="faint">(${cs.filter((c) => isDone(`legacy:${c.achievementId || c.name}`)).length}/${cs.length})</span></summary>${cs.map((c) => checkItem(`legacy:${c.achievementId || c.name}`, `<b>${esc(c.name)}</b> <span class="faint small">${esc(c.group)}</span> — ${esc(c.how || "")}`)).join("")}</details>`).join("") || `<p class="empty-note">Pending.</p>`}</div>
      <div class="card span2"><h3>Perk trees</h3>${NE.trees.map((t) => `<h4>${esc(t.tree)}</h4><div class="tablewrap"><table><tr><th>Perk</th><th>Ranks</th><th>Unlock</th><th>At full rank</th></tr>${arr(t.perks).map((x) => `<tr><td>${spellLink(x.name, x.spellId)}</td><td>${esc(x.ranks)}</td><td class="small">${x.needs_points_in_tree ? `${esc(x.needs_points_in_tree)} in tree` : "open"}${x.needs_maxed ? ` · ${esc(x.needs_maxed)} maxed` : ""}</td><td class="small">${esc(arr(x.per_rank).slice(-1)[0] || x.client_text || "")}</td></tr>`).join("")}</table></div>`).join("") || `<p class="empty-note">Pending.</p>`}${facts(NE.treeRules)}${facts(NE.respec)}</div>
      <div class="card span2"><h3>Gold by bracket</h3>${arr(g.brackets).length ? `<table>${g.brackets.map((x) => `<tr><td style="white-space:nowrap"><b>${esc(x.levels)}</b></td><td class="small">${arr(x.do).map((d) => `${esc(factText(d))} ${d && d.conf ? confTag(d.conf) : ""}`).join("<br>")}${x.spend ? `<div class="faint">Spend: ${esc(factText(x.spend))}</div>` : ""}</td></tr>`).join("")}</table>` : list(P.gold)}${g.dont ? `<p class="small" style="color:var(--warn)">Don't: ${esc(factText(g.dont))}</p>` : ""}</div>
      <div class="card"><h3>Riding</h3>${facts(rd.facts)}</div>
      <div class="card"><h3>Bags</h3>${arr(bg.vendor_bags).length ? `<table>${bg.vendor_bags.map((x) => `<tr><td>${itemLink(x.bag, x.itemId)}</td><td>${esc(x.slots)} slots</td><td class="faint">${esc(x.client_price || "")}</td></tr>`).join("")}</table>` : ""}${arr(bg.reagent_bags).length ? `<h4>Reagent bags</h4><table>${bg.reagent_bags.map((x) => `<tr><td>${itemLink(x.bag, x.itemId)}</td><td>${esc(x.slots)} slots</td></tr>`).join("")}</table>` : ""}</div>
      <div class="card"><h3>Mail & bank</h3><p>${esc(factText(NE.mail.summary || ""))}</p>${facts(NE.mail.facts)}${NE.bank.bank_bag_slots ? `<p class="small">${esc(factText(NE.bank.bank_bag_slots))}</p>` : ""}${NE.bank.guild_bank ? `<p class="small">${esc(factText(NE.bank.guild_bank))}</p>` : ""}</div>
      <div class="card"><h3>Auction house</h3>${facts(NE.ah.facts)}</div>
      <div class="card span2"><h3>Best alt (research)</h3><p>${esc(factText(NE.bestAlt.answer || ""))}</p>${facts(NE.bestAlt.facts)}</div>
    </div>`;
  }

  function viewLaunch() {
    const l = P.launch || {};
    return `<div class="grid two">
      <div class="card hero span2"><h3>Countdown</h3><p class="countdown" style="font-size:1.6rem">${fmtDur(LAUNCH - Date.now())}</p><p class="muted">Wed Nov 4 · 3:00 PM PST / 5:00 PM CT. Raids: Dec 9 (${fmtDur(RAIDS - Date.now())}).</p></div>
      ${arr(l.phases).map((ph, pi) => `<div class="card"><h3>${esc(ph.when)}</h3>${arr(ph.steps).map((s, i) => checkItem(`launch:${pi}:${i}`, esc(s))).join("")}</div>`).join("") || `<div class="card"><p class="empty-note">Pending.</p></div>`}
      ${arr(RT.launch.before_launch).length ? `<div class="card"><h3>Before launch (route research)</h3>${RT.launch.before_launch.map((x, i) => checkItem(`rl:b:${i}`, esc(factText(x)), x.conf || "")).join("")}</div>` : ""}
      ${arr(RT.launch.first_2_hours).length ? `<div class="card"><h3>The first two hours</h3>${RT.launch.first_2_hours.map((x, i) => checkItem(`rl:f:${i}`, `${x.time ? `<b>${esc(x.time)}</b> ` : ""}${esc(factText(x))}`, x.conf || "")).join("")}</div>` : ""}
    </div>`;
  }

  function viewRaid() {
    const r = P.raid || {};
    return `<div class="grid two">
      <div class="card hero span2"><h3>Dec 9: raids open</h3><p>${esc(r.summary || "")}</p><p class="countdown">${fmtDur(RAIDS - Date.now())}</p></div>
      ${arr(r.raids).length ? `<div class="card span2"><table><tr><th>Raid</th><th>Size</th><th>Notes</th></tr>${r.raids.map((x) => `<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.size)}</td><td class="small">${esc(x.notes || "")}</td></tr>`).join("")}</table></div>` : ""}
      ${arr(r.checklist).length ? `<div class="card span2"><h3>Ready check</h3>${r.checklist.map((s, i) => checkItem(`raid:${i}`, esc(s))).join("")}</div>` : ""}
    </div>`;
  }

  function viewAddons() {
    const a = P.addons || {};
    return `<div class="grid two">
      <div class="card hero span2"><h3>Installed for the Forever client</h3><p class="muted">${esc(a.summary || "")}</p>
        ${arr(a.installed).length ? `<div class="tablewrap"><table><tr><th>Addon</th><th>Why</th><th>First login</th></tr>${a.installed.map((x) => `<tr><td><b>${esc(x.name)}</b></td><td class="small">${esc(x.why)}</td><td class="small">${esc(x.setup || "")}</td></tr>`).join("")}</table></div>` : ""}</div>
      <div class="card span2"><h3>First login (about 5 minutes)</h3>${arr(a.firstLogin).map((s, i) => checkItem(`addon:${i}`, esc(s))).join("") || `<p class="empty-note">Pending.</p>`}</div>
      <div class="card warn"><h3>Avoid</h3>${list(a.avoid)}</div>
      <div class="card"><h3>If an addon breaks</h3>${list(a.troubleshoot)}</div>
    </div>`;
  }

  function viewSources() {
    const files = arr((R.meta || {}).files);
    return `<div class="grid two">
      <div class="card span2"><h3>Data health</h3><table>
        <tr><td>Game data</td><td>${esc(G.source || "")} · generated ${esc(G.generated || "")}</td></tr>
        <tr><td>Talent trees</td><td>${esc(G.talentSource || "")}. Cross-checked against Naowh Forever's Wowhead-based trees (same talents).</td></tr>
        <tr><td>Research files</td><td>${files.map((f) => `${esc(f.name)} <span class="faint">(${esc(f.checked || "")})</span>`).join(", ") || "none yet"}</td></tr>
        <tr><td>Plan</td><td>updated ${esc(P.updated || "")}</td></tr></table>
        <p class="small faint">Tags: ${confTag("game")} straight from the client · ${confTag("blizzard")} official · ${confTag("community")} guides/testers · ${confTag("derived")} built from sources · ${confTag("unverified")} thin or beta-only · ${confTag("datamine")} pre-launch datamine, check in game.</p></div>
      <div class="card span2"><h3>Build check (all classes)</h3>${CLASSES.map((c) => { const i = cls(c); if (!i || !i.leveling) return `<div class="small">${c}: <span class="faint">no build yet</span></div>`; const a = allocate(c, i.leveling.talent_order, null); return `<div class="small">${c}: ${a.spent} points · ${a.issues.length ? `<span style="color:var(--warn)">${a.issues.length} issue(s)</span>` : '<span style="color:var(--good)">legal</span>'}</div>`; }).join("")}</div>
    </div>`;
  }

  const STAGES = [["learn", "Learn · 1–20"], ["solid", "Solid · 20–40"], ["expert", "Expert · 40–60"], ["raid", "Raid-ready · 60"]];
  function masteryCard(className, span) {
    const m = (LN.mastery || {})[className];
    if (!m) return "";
    return `<div class="card${span ? " span2" : ""}"><h3>Mastery ladder: ${esc(className)}</h3><div class="ladder">${STAGES.map(([k, label]) => arr(m[k]).length ? `<div class="rung"><h4>${esc(label)}</h4><ul>${arr(m[k]).map((x) => `<li>${esc(typeof x === "string" ? x : x.text || "")}</li>`).join("")}</ul></div>` : "").join("")}</div></div>`;
  }
  function viewLearn() {
    const fh = arr(LN.firstHour), les = arr(LN.startHere), c = charById(S.char);
    return `<div class="grid two">
      <div class="card hero span2"><h2>Start here</h2><p>${esc(LN.startIntro || "Never played before? Read these lessons in order before launch night. Keep the first-hour list open while you play, and tick things off as you go. Words with a dotted underline anywhere in the guide show what they mean when you hover over them.")}</p></div>
      <div class="card span2"><h3>Your first hour <span class="n">${fh.filter((x, i) => isDone(`first:${x.id || i}`)).length}/${fh.length}</span></h3>${fh.map((x, i) => checkItem(`first:${x.id || i}`, esc(x.text), x.why ? esc(x.why) : "")).join("") || `<p class="empty-note">Being written.</p>`}</div>
      ${les.map((l, i) => `<div class="card lesson"><h3>${i + 1}. ${esc(l.title)}</h3>${l.why ? `<p class="muted">${esc(l.why)}</p>` : ""}<ol>${arr(l.steps).map((s) => `<li>${esc(typeof s === "string" ? s : s.text || "")}</li>`).join("")}</ol>${checkItem(`lesson:${l.id || i}`, "Got it")}${srcLinks(l.src)}</div>`).join("")}
      ${c ? masteryCard(c.cls, true) : ""}
    </div>`;
  }
  function glossList(q) {
    q = String(q || "").toLowerCase();
    const g = arr(LN.glossary).filter((x) => x && x.term).sort((a, b) => a.term.localeCompare(b.term)).filter((x) => !q || x.term.toLowerCase().includes(q) || String(x.def || "").toLowerCase().includes(q));
    return g.length ? `<dl class="gloss">${g.map((x) => `<dt>${esc(x.term)}</dt><dd>${esc(x.def)}</dd>`).join("")}</dl>` : `<p class="empty-note">${arr(LN.glossary).length ? "No match." : "Being written."}</p>`;
  }
  function viewGlossary() {
    return `<div class="card"><h3>Glossary <span class="n">${arr(LN.glossary).length} words players use</span></h3><input id="gq" class="search" placeholder="Filter the glossary…" autocomplete="off" style="margin-bottom:10px"><div id="glist">${glossList("")}</div></div>`;
  }
  const VERDICT = { confirmed: ["In the game data", "game"], blizzard: ["Blizzard said so", "blizzard"], unconfirmed: ["Not confirmed", "unverified"], wrong: ["Wrong", "bad"] };
  function viewNews() {
    const ch = arr(P.changes).slice().sort((a, b) => String(b.date).localeCompare(String(a.date))), nz = arr(LN.noise);
    return `<div class="grid two">
      <div class="card span2"><h3>Cut through the noise <span class="n">${nz.length} claims checked</span></h3>${nz.length ? `<div class="tablewrap"><table><tr><th>Claim</th><th>Verdict</th><th>Why</th></tr>${nz.map((x) => `<tr><td>${esc(x.claim)}${x.seenIn ? `<div class="small faint">${esc(x.seenIn)}</div>` : ""}</td><td><span class="tag ${esc((VERDICT[x.verdict] || [])[1] || "")}">${esc((VERDICT[x.verdict] || [x.verdict])[0])}</span></td><td class="small">${esc(x.why || "")}${srcLinks(x.src)}</td></tr>`).join("")}</table></div>` : `<p class="empty-note">Being checked.</p>`}
        <p class="small faint">Nobody here watched the videos. These are claims from video titles, descriptions and written recaps, each checked against the game's own data or Blizzard's posts.</p></div>
      <div class="card span2"><h3>What changed <span class="n">newest first</span></h3>${list(ch, (x) => `<b>${esc(x.date)}</b> ${esc(x.text)} ${x.src ? srcLinks(x.src) : ""}`)}</div>
      <div class="card span2 warn"><h3>Check these in game at launch</h3>${arr(P.datamineWatch).length ? `<table>${P.datamineWatch.map((w) => `<tr><td><b>${esc(w.cls)}</b></td><td>${esc(w.talent)}</td><td class="small">${esc(w.note)}</td></tr>`).join("")}</table>` : `<p class="empty-note">Nothing open.</p>`}</div>
    </div>`;
  }

  /* Learner mode: game words in the page get a dotted underline that shows their meaning (first use per card). */
  function glossify(root) {
    if (!S.newPlayer || !root || !root.querySelectorAll || !document.createTreeWalker) return;
    const terms = arr(LN.glossary).filter((g) => g && g.term && g.def && g.term.length >= 2);
    if (!terms.length) return;
    const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const cs = terms.filter((g) => /[A-Z]/.test(g.term)), ci = terms.filter((g) => !/[A-Z]/.test(g.term) && g.term.length >= 4);
    const reCs = cs.length ? new RegExp(`\\b(${cs.map((g) => escRe(g.term)).sort((a, b) => b.length - a.length).join("|")})\\b`) : null;
    const reCi = ci.length ? new RegExp(`\\b(${ci.map((g) => escRe(g.term)).sort((a, b) => b.length - a.length).join("|")})\\b`, "i") : null;
    const def = new Map(terms.map((g) => [g.term.toLowerCase(), g.def]));
    root.querySelectorAll(".card").forEach((card) => {
      if (card.closest && card.closest("#view .gloss")) return;
      const seen = new Set(), nodes = [];
      const w = document.createTreeWalker(card, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest("a,button,abbr,input,textarea,select,label,h2,h3,h4,th,dt,code,kbd,.tag,.src") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
      while (w.nextNode()) nodes.push(w.currentNode);
      for (const node of nodes) {
        for (const re of [reCs, reCi]) {
          if (!re) continue;
          const m = node.nodeValue.match(re); if (!m) continue;
          const key = m[1].toLowerCase(); if (seen.has(key) || !def.has(key)) continue; seen.add(key);
          const ab = document.createElement("abbr"); ab.className = "gl"; ab.title = def.get(key); ab.textContent = m[1];
          const rest = node.splitText(m.index); rest.nodeValue = rest.nodeValue.slice(m[1].length); node.parentNode.insertBefore(ab, rest);
          break;
        }
      }
    });
  }

  function viewNotes() {
    return `<div class="card"><h3>Notes <span class="n">saved in this browser · use Export to keep a copy</span></h3><textarea id="notes" placeholder="Anything: names, guild contacts, farm spots…">${esc(S.notes)}</textarea>
      <div class="row" style="margin-top:8px"><button id="export">Export progress</button><label class="row"><button id="importBtn">Import</button><input type="file" id="importFile" accept="application/json" hidden></label><button id="reset">Reset this character</button></div></div>`;
  }

  /* ---------- the WoW look: page art and the level-up banner ---------- */
  const ART_FOR = { route: "kalimdor", ruleset: "kalimdor", harvest: "kalimdor", raid: "dungeon:onyxias-lair", launch: "ek", dungeons: "dungeon:deadmines" };
  function artFor(tab) {
    if (!A || !A.art) return "";
    if (tab === "now" || tab === "char") { const c = charById(S.char); if (c && /Skyborne/.test(c.race) && lvlOf(c.id) <= 12 && A.art.zephras) return A.art.zephras; }
    const k = ART_FOR[tab] || "ek";
    return (k.startsWith("dungeon:") ? (A.art.dungeon || {})[k.slice(8)] : A.art[k]) || A.art.ek || "";
  }
  function levelUp(c, L) {
    const el = $("#lvlup"); if (!el || !c) return;
    const info = cls(c.cls), sp = spellsAt(c.cls, L, c.race), tal = arr(info && info.leveling && info.leveling.talent_order).filter((s) => s.level === L);
    const bits = [sp.length ? `${sp.length} new at your trainer` : "", tal.length ? `talent point: ${tal.map((s) => s.talent).join(", ")}` : "", L === 10 ? "talents open" : "", L === 40 ? "buy riding" : "", L === 60 ? "max level!" : ""].filter(Boolean);
    el.innerHTML = `<div class="lu-l">Level ${L}</div><div class="lu-s">${esc(c.name)} · ${esc(bits.join(" · ") || "keep questing")}</div>`;
    el.classList.add("show"); clearTimeout(levelUp.t); levelUp.t = setTimeout(() => el.classList.remove("show"), 2800);
  }

  /* ---------- the gold engine ----------
     Prices: your own typed price, then your synced Auctionator scan (3 days old or less), then the sourced
     estimate in data/gold.js, then the client's vendor price. Every number says which one it used. */
  const ITEMS = (window.WF_ITEMS || {}).items || {};
  const GD = window.WF_GOLD || null;
  let LIVE = window.WF_LIVE || null;
  const rsKey = () => (S.ruleset === "pve" ? "pve" : "pvp");
  const itemName = (id) => (ITEMS[String(id)] || {}).n || `item ${id}`;
  const liveKeys = (rs) => ((rs || rsKey()) === "pve" ? ["PvE", "RP"] : ["PvP"]);
  const liveSource = (n) => (LIVE && LIVE.sources && LIVE.sources[n]) || { state: "missing", detail: "" };
  function scanFor(id) {
    if (!LIVE || !LIVE.prices) return null;
    if (["failed", "missing"].includes(liveSource("companion").state)) return null;
    for (const k of liveKeys()) {
      const e = (LIVE.prices[k] || {})[String(id)];
      // e.age is how old the scan was when the addon saved it (at e.t); it keeps ageing after that.
      if (e && e.p > 0) return { c: e.p, age: e.t ? (e.age || 0) + Math.max(0, Date.now() / 1000 - e.t) / 86400 : e.age != null ? e.age : null };
    }
    return null;
  }
  function price(id) {
    id = String(id);
    const own = ((S.prices || {})[rsKey()] || {})[id];
    if (own > 0) return { c: own, src: "yours", label: "your price" };
    const sc = scanFor(id);
    if (sc && (sc.age == null || sc.age <= 3)) return { c: sc.c, src: "scan", label: `your scan${sc.age != null ? (sc.age < 1 ? ", today" : `, ${Math.round(sc.age)} d old`) : ""}` };
    const est = GD && GD.estimates && GD.estimates[id];
    if (est && est.mid > 0) return { c: est.mid, src: "estimate", label: `estimate (${est.conf || "sourced"})`, low: est.low, high: est.high };
    const v = Number((ITEMS[id] || {}).s) || 0;
    return { c: v > 1 ? v : 0, src: "vendor", label: v > 1 ? "vendor floor" : "no vendor price" };
  }
  function money(c) {
    c = Math.round(Number(c) || 0);
    const neg = c < 0; c = Math.abs(c);
    const g = Math.floor(c / 10000), s = Math.floor((c % 10000) / 100), cc = c % 100;
    const coin = (n, k) => `${n}${A && A.coin && A.coin[k] ? `<img class="coin" src="${esc(A.coin[k])}" alt="${k[0]}">` : `<span class="coin-${k}">${k[0]}</span>`}`;
    // Two units at most and no zero parts: 7g 48s, 68s, 12s 5c, 9c.
    const parts = g ? [coin(g.toLocaleString(), "gold"), ...(s ? [coin(s, "silver")] : [])] : s ? [coin(s, "silver"), ...(cc ? [coin(cc, "copper")] : [])] : [coin(cc, "copper")];
    return `<span class="money">${neg ? "−" : ""}${parts.join(" ")}</span>`;
  }
  const cutRate = () => { const c = GD && GD.ah && GD.ah.cut; return c && typeof c.faction === "number" ? c.faction : 0.05; };
  // Gold per hour from a farm: items per hour × price, minus the auction house cut (vendor sales aren't cut).
  function farmValue(f) {
    const r = { low: 0, mid: 0, high: 0, floor: 0, lines: [] };
    for (const o of arr(f && f.outputs)) {
      const p = price(o.item), ph = o.perHour || {}, v = Number((ITEMS[String(o.item)] || {}).s) || 0, keep = p.src === "vendor" ? 1 : 1 - cutRate();
      for (const k of ["low", "mid", "high"]) r[k] += (Number(ph[k]) || 0) * p.c * keep;
      r.floor += (Number(ph.mid) || 0) * (v > 1 ? v : 0);
      r.lines.push({ item: o.item, ph, p, keep });
    }
    return r;
  }
  const farmById = (id) => arr(GD && GD.farms).find((f) => f.id === id) || null;
  const range = (r) => `${money(r.low)} – ${money(r.high)}`;
  function mathOf(f, minutes) {
    const v = farmValue(f), share = minutes ? minutes / 60 : 1;
    return `<details class="math"><summary>Show the math</summary><table>${v.lines.map((l) => `<tr><td>${esc(itemName(l.item))}</td><td class="small">${esc(l.ph.low)}–${esc(l.ph.high)} per hour (typical ${esc(l.ph.mid)})</td><td class="small">× ${money(l.p.c)} <span class="faint">${esc(l.p.label)}</span>${l.keep < 1 ? ` × ${Math.round(l.keep * 100)}% after the auction house cut` : ""}</td></tr>`).join("")}</table>
      <p class="small">${minutes ? `${minutes} minutes = ${share.toFixed(2)} hours, so ` : ""}total: <b>${money(v.low * share)} – ${money(v.high * share)}</b> (typical ${money(v.mid * share)}). At the vendor floor alone: ${money(v.floor * share)}.</p>
      ${f.src ? srcLinks(f.src) : ""}${f.conf ? `<p class="small faint">Confidence: ${esc(f.conf)}</p>` : ""}</details>`;
  }
  // Synced characters in a ruleset with this roster slot's class, newest first.
  const liveMatches = (slot, R) => arr(LIVE && LIVE.chars).filter((c) => liveKeys(R).includes(c.ruleset) && c.class === slot.cls).sort((a, b) => (b.at || 0) - (a.at || 0));
  const normName = (s) => String(s || "").toLowerCase().replace(/\s+/g, "");
  // Which synced character fills a roster slot: the one you picked on the character page ("none" = no synced data),
  // then the one with the slot's in-game name, then the newest of the class. The saved files keep every character
  // that ever logged in (reserved-name placeholders, deleted ones), so "newest" comes last.
  function liveChar(charId, rs) {
    if (!LIVE) return null;
    const R = rs || rsKey(), slot = (PLANS[R] || P).roster.find((c) => c.id === charId); if (!slot) return null;
    const ov = ((S.rs[R] || {}).overrides || {})[charId] || {}, all = liveMatches(slot, R), want = normName(ov.name || slot.name);
    if (ov.syncKey === "none") return null;
    return (ov.syncKey && all.find((c) => c.key === ov.syncKey)) || (want && all.find((c) => normName(c.name) === want)) || all[0] || null;
  }
  function accountGold() {
    if (!LIVE) return null;
    let t = 0, any = false;
    for (const c of arr(LIVE.chars)) if (liveKeys().includes(c.ruleset) && c.money != null) { t += c.money; any = true; }
    return any ? t : null;
  }
  // Synced levels, skills and names replace the typed ones (this can be switched off on the Gold page).
  function applySync() {
    if (!LIVE || S.useSync === false) return;
    for (const rs of ["pvp", "pve"]) {
      if (!PLANS[rs]) continue;
      for (const slot of PLANS[rs].roster) {
        const c = liveChar(slot.id, rs); if (!c || c.partial) continue;
        const b = S.rs[rs];
        if (c.level) b.levels[slot.id] = c.level;
        b.skills[slot.id] = Object.assign({}, b.skills[slot.id]);
        for (const [pn, pv] of Object.entries(c.profs || {})) if (pv && pv.rank != null) b.skills[slot.id][pn] = pv.rank;
        b.created[slot.id] = true;
        if (c.name && !(b.overrides[slot.id] || {}).name) b.overrides[slot.id] = Object.assign({}, b.overrides[slot.id], { name: c.name });
      }
    }
  }
  // You pick which synced character fills a slot, or "none". The pick's level and skills replace the slot's, so a
  // previous character's professions don't linger. A bags-only character (Syndicator, no addon data) keeps the typed ones.
  function linkSync(charId, key) {
    const R = rsKey(), b = S.rs[R];
    b.overrides[charId] = Object.assign({}, b.overrides[charId], { syncKey: key });
    if (key === "none") { toast("This character won't take synced data"); return; }
    const c = liveChar(charId, R); if (!c) return;
    if (c.name) b.overrides[charId].name = c.name;
    if (c.partial) { toast(`${c.name || "That character"} only has bags and gold synced. Type its level and skills.`); return; }
    if (S.useSync !== false) { b.skills[charId] = {}; applySync(); }
    toast(`Synced with ${c.name || "that character"}`);
  }
  function syncLine() {
    if (!LIVE) return `<span class="faint">Not synced yet: it starts after your first logout with the Forever Companion addon on.</span>`;
    const c = liveSource("companion"), s = liveSource("syndicator"), when = new Date((LIVE.synced || 0) * 1000);
    const st = (x) => `<span class="tag ${x.state === "ok" ? "game" : x.state === "failed" ? "bad" : "unverified"}">${esc(x.state)}</span>`;
    return `Synced ${esc(when.toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" }))} · your addon ${st(c)} · bags ${st(s)}`;
  }
  const roleFor = (charId) => (((GD && GD.roles) || {})[rsKey()] || {})[charId] || null;
  // Keep entries the character still needs: compares each entry's skill target with the synced or typed skill,
  // or with a guess from the level (about 5 skill per level) when no skill is known yet.
  function keepNeeded(charId, L) {
    const sk = S.skills[charId] || {};
    let guessed = false;
    const out = arr((GD && GD.keep || {})[charId]).filter((k) => {
      if (!k.prof || !k.skill) return true;
      let cur = Number(sk[k.prof]);
      if (!(cur >= 0) || sk[k.prof] == null) { cur = Math.min(300, L * 5); guessed = true; }
      return cur < k.skill;
    }).sort((a, b) => (a.fromSkill || 0) - (b.fromSkill || 0));
    return { list: out, guessed };
  }
  const farmBlurb = (f) => !f ? "" : `${f.where ? `<div class="small faint">${esc(f.where)}</div>` : ""}${f.how ? `<div class="small">${esc(f.how)}</div>` : ""}${f.notes ? `<div class="small faint">${esc(f.notes)}</div>` : ""}`;
  function nextGoal(charId, L) {
    return arr(GD && GD.goals).filter((g) => (g.chars === "all" || arr(g.chars).includes(charId)) && g.level >= L).sort((a, b) => a.level - b.level)[0] || null;
  }
  function goldCard(c, L) {
    if (!GD) return "";
    const role = roleFor(c.id), band = role && arr(role.byLevel).find((b) => inRange(L, b.levels[0], b.levels[1]));
    const f = band && band.farm ? farmById(band.farm) : null, fv = f ? farmValue(f) : null;
    const sess = c.id === (P.roster[0] || {}).id ? arr((GD.sessions || {})[rsKey()]) : [];
    const now = sess.find((s) => s.level === L), soon = !now && sess.filter((s) => s.level > L).sort((a, b) => a.level - b.level)[0];
    const lc = liveChar(c.id), kn = keepNeeded(c.id, L), keep = kn.list.slice(0, 3), goal = nextGoal(c.id, L);
    const have = lc && lc.money != null ? lc.money : null;
    return `<div class="card goldcard" id="goldcard"><h3>Gold <span class="n"><button class="linkish" data-goto="gold">Gold page</button></span></h3>
      ${band ? `<p>${esc(band.do)}</p>` : role ? `<p class="muted">${esc(role.job || "")}</p>` : ""}
      ${f && fv ? `<p class="small">${esc(f.label)}: about ${range(fv)} an hour while you do it.</p>` : ""}
      ${now ? `<div class="session"><b>Planned farm session now:</b> ${esc(now.minutes)} minutes, ${esc((farmById(now.farm) || {}).label || now.farm)}. ${esc(now.why || "")}${farmBlurb(farmById(now.farm))}Expect ${range({ low: farmValue(farmById(now.farm)).low * now.minutes / 60, high: farmValue(farmById(now.farm)).high * now.minutes / 60 })}.${mathOf(farmById(now.farm) || {}, now.minutes)}</div>`
        : soon ? `<p class="small faint">Next planned farm session: level ${esc(soon.level)} (${esc(soon.minutes)} minutes, ${esc((farmById(soon.farm) || {}).label || soon.farm)}).</p>` : ""}
      ${keep.length ? `<h4>Keep for your crafts${kn.guessed ? ` <span class="faint small">(skill guessed from your level until it syncs or you type it on the character page)</span>` : ""}</h4><ul>${keep.map((k) => { const n = lc && lc.items ? Number(lc.items[String(k.item)] || 0) : null; return `<li>${esc(k.qty)} × ${esc(itemName(k.item))}${k.until ? ` <span class="faint">(${esc(k.until)})</span>` : ""}${n != null ? ` · you have ${n}${n > k.qty ? `, so sell ${n - k.qty}` : ""}` : ""}</li>`; }).join("")}</ul>` : ""}
      ${goal ? `<h4>Next money goal: ${esc(goal.label)} at ${esc(goal.level)}</h4><p class="small">${money(goal.cost.low)} – ${money(goal.cost.high)}${have != null ? ` · you have ${money(have)}` : ""}</p>${have != null ? `<div class="bar"><i style="width:${Math.min(100, (have / Math.max(1, goal.cost.mid)) * 100)}%"></i></div>` : ""}` : ""}
    </div>`;
  }
  function goldJobCard(c) {
    const role = roleFor(c.id); if (!role) return "";
    const keep = keepNeeded(c.id, lvlOf(c.id)).list;
    return `<div class="card span2"><h3>Gold job <span class="n">${esc(rsKey() === "pve" ? "PvE" : "PvP")}</span></h3><p>${esc(role.job || "")}</p>
      <p class="small">${role.gathers && role.gathers.length ? `<b>Gathers:</b> ${arr(role.gathers).map(esc).join(", ")} · ` : ""}${role.crafts && role.crafts.length ? `<b>Crafts:</b> ${arr(role.crafts).map(esc).join(", ")} · ` : ""}${role.sells && role.sells.length ? `<b>Sells:</b> ${arr(role.sells).map(esc).join(", ")}` : ""}</p>
      ${arr(role.byLevel).length ? `<div class="tablewrap"><table><tr><th>Levels</th><th>Do</th><th>Gold an hour</th></tr>${role.byLevel.map((b) => { const f = b.farm && farmById(b.farm); return `<tr class="${inRange(lvlOf(c.id), b.levels[0], b.levels[1]) ? "here" : ""}"><td style="white-space:nowrap">${esc(b.levels[0])}–${esc(b.levels[1])}</td><td class="small">${esc(b.do)}</td><td class="small">${f ? range(farmValue(f)) : "—"}</td></tr>`; }).join("")}</table></div>` : ""}
      ${keep.length ? `<h4>Keep for your crafts</h4><ul class="small">${keep.map((k) => `<li>${esc(k.qty)} × ${esc(itemName(k.item))}${k.until ? ` (${esc(k.until)})` : ""}: ${esc(k.why || "")}</li>`).join("")}</ul>` : ""}</div>`;
  }
  function viewGold() {
    if (!GD) return `<div class="card"><p class="empty-note">The gold plan is being written.</p></div>`;
    const rs = rsKey(), sess = arr((GD.sessions || {})[rs]), roles = (GD.roles || {})[rs] || {}, ah = GD.ah || {};
    const acct = accountGold(), goals = arr(GD.goals).slice().sort((a, b) => a.level - b.level);
    const ids = new Set([...Object.keys(GD.estimates || {}), ...arr(GD.farms).flatMap((f) => arr(f.outputs).map((o) => String(o.item))), ...Object.values(GD.keep || {}).flat().map((k) => String(k.item))]);
    const sheet = [...ids].filter((id) => ITEMS[id]).sort((a, b) => itemName(a).localeCompare(itemName(b)));
    return `<div class="grid two">
      <div class="card hero span2"><h2>Gold & the auction house</h2>${arr(GD.notes).map((n) => `<p>${esc(n)}</p>`).join("")}
        <p class="small">${syncLine()}</p>${LIVE ? `<label class="check" style="padding:0"><input type="checkbox" data-usesync ${S.useSync !== false ? "checked" : ""}><span>Use synced levels and skills from my game</span></label>` : ""}</div>
      <div class="card span2"><h3>Money goals <span class="n">${acct != null ? `you have ${money(acct)} across this ruleset` : "your gold shows here once synced"}</span></h3><div class="tablewrap"><table><tr><th>Level</th><th>Goal</th><th>Cost</th><th>Who</th></tr>${goals.map((g) => `<tr><td>${esc(g.level)}</td><td>${esc(g.label)}${g.conf ? ` ${confTag(g.conf)}` : ""}${g.note ? `<div class="small faint">${esc(g.note)}</div>` : ""}</td><td>${money(g.cost.low)} – ${money(g.cost.high)}</td><td class="small">${esc(g.chars === "all" ? "every character" : arr(g.chars).map((id) => charById(id).name).join(", "))}</td></tr>`).join("")}</table></div></div>
      ${arr(GD.rates).length ? `<div class="card span2"><h3>Top earners <span class="n">gold an hour, by what you're doing</span></h3><div class="tablewrap"><table><tr><th>What</th><th>Levels</th><th>Per hour</th><th>Why we think so</th></tr>${GD.rates.slice().sort((a, b) => ((b.perHour || {}).mid || 0) - ((a.perHour || {}).mid || 0)).map((r) => `<tr><td>${esc(r.label)}</td><td style="white-space:nowrap">${esc(arr(r.levels).join("–"))}</td><td style="white-space:nowrap">${r.unit === "copper" ? `${money(r.perHour.low)} – ${money(r.perHour.high)}` : `${esc(r.perHour.low)}–${esc(r.perHour.high)} ${esc(r.unit || "")}`}</td><td class="small">${esc(r.note || "")} ${confTag(r.conf)}</td></tr>`).join("")}</table></div></div>` : ""}
      <div class="card span2"><h3>Planned farm sessions for ${esc(charById((P.roster[0] || {}).id).name)} <span class="n">Balanced: short sessions on the way</span></h3>${sess.length ? sess.slice().sort((a, b) => a.level - b.level).map((s) => { const f = farmById(s.farm) || {}, v = farmValue(f); return `<div class="sessrow"><b>Level ${esc(s.level)} · ${esc(s.minutes)} min · ${esc(f.label || s.farm)}</b><div class="small">${esc(s.why || "")}</div>${farmBlurb(f)}<div>Expect ${money(v.low * s.minutes / 60)} – ${money(v.high * s.minutes / 60)}</div>${mathOf(f, s.minutes)}</div>`; }).join("") : `<p class="empty-note">No sessions planned.</p>`}</div>
      <div class="card span2"><h3>Who farms what <span class="n">${esc(rs === "pve" ? "PvE" : "PvP")} roster</span></h3><div class="tablewrap"><table><tr><th>Character</th><th>Job</th><th>Gathers</th><th>Sells</th></tr>${roster().map((c) => { const r = roles[c.id] || {}; return `<tr><td><b style="color:${CLASS_COLOR[c.cls]}">${esc(c.name)}</b><div class="small faint">${esc(c.cls)}</div></td><td class="small">${esc(r.job || "")}</td><td class="small">${esc(arr(r.gathers).join(", "))}</td><td class="small">${esc(arr(r.sells).join(", "))}</td></tr>`; }).join("")}</table></div></div>
      <div class="card"><h3>Scanning</h3>${list(ah.scan, (x) => `${esc(x.text)}${x.why ? ` <span class="faint small">${esc(x.why)}</span>` : ""}`)}</div>
      <div class="card"><h3>Posting</h3>${list(ah.post, (x) => `${esc(x.text)}${x.why ? ` <span class="faint small">${esc(x.why)}</span>` : ""}`)}
        ${ah.deposit ? `<p class="small">Listings last ${esc(arr(ah.durations).join(", "))} hours. Deposit: ${Math.round((ah.deposit.pct2h || 0) * 100)}% of the vendor value for 2 hours, at least ${money(ah.deposit.minCopper || 0)} per listing, so post full stacks. Cut on a sale: ${Math.round(cutRate() * 100)}%.</p>` : ""}</div>
      <div class="card"><h3>What to sell, and when</h3>${list(ah.sellRules, (x) => `${esc(x.text)}${x.why ? ` <span class="faint small">${esc(x.why)}</span>` : ""}`)}</div>
      <div class="card warn"><h3>Never sell</h3>${list(ah.neverSell, (x) => `${esc(x.item ? itemName(x.item) : x.text)}${x.why ? ` <span class="faint small">${esc(x.why)}</span>` : ""}`)}</div>
      <div class="card span2"><h3>Your session routine</h3>${arr(GD.routine).length ? `<table>${GD.routine.map((r) => `<tr><td style="white-space:nowrap"><b>${esc(r.at)}</b></td><td class="small faint" style="white-space:nowrap">${esc(r.minutes || "")} min</td><td>${esc(r.text)}</td></tr>`).join("")}</table>` : ""}</div>
      <div class="card span2"><h3>Price sheet <span class="n">${esc(rs === "pve" ? "PvE" : "PvP")} auction house · type a price to override</span></h3><div class="tablewrap"><table><tr><th>Item</th><th>Vendor</th><th>Estimate</th><th>Your scan</th><th>Used</th><th>Your price (copper)</th></tr>${sheet.map((id) => { const p = price(id), sc = scanFor(id), e = (GD.estimates || {})[id]; return `<tr><td>${esc(itemName(id))}</td><td>${money(ITEMS[id].s > 1 ? ITEMS[id].s : 0)}</td><td${e && e.note ? ` title="${esc(e.note)}"` : ""}>${e ? `${money(e.low)} – ${money(e.high)}` : "—"}</td><td>${sc ? `${money(sc.c)}${sc.age != null ? ` <span class="faint small">${Math.round(sc.age)} d</span>` : ""}` : "—"}</td><td>${money(p.c)} <span class="small faint">${esc(p.label)}</span></td><td><input type="number" min="0" data-price="${esc(id)}" value="${esc(((S.prices || {})[rs] || {})[id] || "")}" style="width:7em"></td></tr>`; }).join("")}</table></div></div>
    </div>`;
  }

  /* ---------- search ---------- */
  function searchAll(q) {
    q = q.toLowerCase().trim(); if (q.length < 2) return [];
    const hits = [];
    for (const c of CLASSES) {
      for (const t of trees(c)) for (const x of t.talents) if (x.name.toLowerCase().includes(q) || (x.desc || "").toLowerCase().includes(q)) hits.push({ label: `${c} talent: ${x.name} (${t.name})`, go: () => { S.tab = "classes"; S.classView = c; S.talentPick = `${c}|${x.id}`; } });
      for (const s of arr((G.classSpells || {})[c])) if (s.name.toLowerCase().includes(q)) hits.push({ label: `${c} spell: ${s.name} at ${s.level}`, go: () => { S.tab = "classes"; S.classView = c; } });
    }
    for (const c of roster()) if ((c.name + " " + c.race + " " + c.cls).toLowerCase().includes(q)) hits.push({ label: `Character: ${c.name} (${c.race} ${c.cls})`, go: () => { S.tab = "char"; S.char = c.id; } });
    for (const g of arr(LN.glossary)) if (g && g.term && (g.term.toLowerCase().includes(q) || String(g.def || "").toLowerCase().includes(q))) hits.push({ label: `Glossary: ${g.term} — ${String(g.def || "").slice(0, 70)}`, go: () => { S.tab = "glossary"; } });
    for (const b of RT.brackets) if (JSON.stringify(b).toLowerCase().includes(q)) hits.push({ label: `Route ${b.from}–${b.to}: ${b.zone}`, go: () => { S.tab = "route"; } });
    for (const d of RT.dungeons) if (JSON.stringify(d).toLowerCase().includes(q)) hits.push({ label: `Dungeon: ${d.name}`, go: () => { S.tab = "route"; } });
    for (const p of NE.profs) if (JSON.stringify(p).toLowerCase().includes(q)) hits.push({ label: `Profession: ${p.profession}`, go: () => { S.tab = "harvest"; } });
    for (const t of NE.trees) for (const p of arr(t.perks)) if (JSON.stringify(p).toLowerCase().includes(q)) hits.push({ label: `Legacy perk: ${p.name} (${t.tree})`, go: () => { S.tab = "legacy"; } });
    for (const c of NE.challenges) if ((c.name + " " + (c.how || "")).toLowerCase().includes(q)) hits.push({ label: `Legacy challenge: ${c.name}`, go: () => { S.tab = "legacy"; } });
    return hits.slice(0, 40);
  }

  /* ---------- render ---------- */
  function render() {
    document.documentElement.dataset.theme = S.theme;
    document.body.classList.toggle("big", !!S.big);
    const v = VIEWS[S.tab] || VIEWS.now;
    let lastGroup = "";
    $("#nav").innerHTML = Object.entries(VIEWS).map(([k, x]) => `${x.group !== lastGroup ? `<div class="navgroup">${esc((lastGroup = x.group))}</div>` : ""}<button class="${k === S.tab ? "on" : ""}" data-tab="${k}">${esc(x.label)}${k === "ruleset" && !S.decided ? ' <span class="tag unverified">pick</span>' : ""}${x.key ? `<span class="k">${x.key}</span>` : ""}</button>`).join("");
    // Picked PvE before its plan exists: say so on every page instead of quietly showing the PvP plan under a PvE label.
    const notice = S.ruleset === "pve" && !hasPlan("pve") ? `<div class="card warn" style="margin-bottom:12px"><h3>Your pick: PvE. Its plan is being finished now.</h3><p class="small">Until it lands, these pages show the PvP plan: the same 9 classes and nearly the same races and professions. Changed your mind? The PvP-or-PvE page has "Undecided again".</p></div>` : "";
    try { $("#view").innerHTML = notice + v.render(); } catch (e) { $("#view").innerHTML = `<div class="card warn"><h3>This page hit a snag</h3><p>${esc(e.message)}</p><p class="small">Other pages still work. Reload, and if it happens again, note what you clicked.</p></div>`; }
    try { glossify($("#view")); } catch (e) { /* underlines are a nice-to-have */ }
    if (pendingAnchor && document.getElementById) { const el = document.getElementById(pendingAnchor); if (el && el.scrollIntoView) el.scrollIntoView(); pendingAnchor = ""; }
    $("#cd").textContent = Date.now() < LAUNCH ? `Launch in ${fmtDur(LAUNCH - Date.now())}` : Date.now() < RAIDS ? `Raids in ${fmtDur(RAIDS - Date.now())}` : "Raids open";
    const lb = $("#learner"); if (lb) lb.textContent = S.newPlayer ? "Learner ✓" : "Learner";
    $("#buildinfo").textContent = `Client data ${G.build || "?"}${TEST ? " · TEST copy (saves separately)" : ""}`;
    const sub = $("#brandsub"); if (sub) sub.textContent = (S.ruleset === "pve" ? "Alliance · PvE (Normal)" : "Alliance · PvP · Olympus") + (S.decided ? "" : " · not picked yet");
    const top = $("#top"), art = artFor(S.tab), logo = $("#logo");
    if (top && top.classList) { top.classList.toggle("art", !!art); if (top.style && top.style.setProperty) top.style.setProperty("--art", art ? `url('${art}')` : "none"); }
    if (logo && A && A.art && A.art.logo) { logo.src = A.art.logo; logo.hidden = false; }
    const sw = $("#rsw"); if (sw) sw.innerHTML = `<span class="rs-switch" role="group" aria-label="Ruleset">${["pvp", "pve"].map((r) => `<button class="${(S.ruleset === "pve" && hasPlan("pve") ? "pve" : "pvp") === r ? "on" : ""} ${r}" data-ruleset="${r}"${hasPlan(r) ? "" : " disabled"} title="${!hasPlan(r) ? "The PvE plan is still being written" : r === "pvp" ? "Show the PvP plan (Olympus)" : "Show the PvE plan (Normal)"}">${r === "pvp" ? "PvP" : "PvE"}</button>`).join("")}</span>`;
    if (window.$WowheadPower && window.$WowheadPower.refreshLinks) try { window.$WowheadPower.refreshLinks(); } catch (e) { /* offline */ }
  }

  document.addEventListener("click", (ev) => {
    const t = ev.target.closest("[data-tab],[data-char],[data-lv],[data-cls],[data-goto],[data-tal],[data-copy],[data-hit],[data-ruleset],[data-pick],[data-treemode],#export,#importBtn,#reset,#theme,#big,#learner");
    if (!t) return;
    if (t.dataset.ruleset != null) { if (t.disabled) return; S.ruleset = t.dataset.ruleset === "pve" ? "pve" : "pvp"; P = planFor(S.ruleset); }
    else if (t.dataset.treemode) { S.treeMode = t.dataset.treemode; }
    else if (t.dataset.pick != null) { if (t.dataset.pick) { S.ruleset = t.dataset.pick; S.decided = true; } else S.decided = false; P = planFor(S.ruleset); }
    else if (t.dataset.tab) { S.tab = t.dataset.tab; const q = $("#q"); if (q) q.value = ""; const rr = $("#results"); if (rr) rr.innerHTML = ""; }
    else if (t.dataset.char) { S.char = t.dataset.char; if (t.dataset.goto) S.tab = t.dataset.goto; }
    else if (t.dataset.lv) { const c = charById(S.char), was = lvlOf(c.id); S.levels[c.id] = Math.max(1, Math.min(60, was + Number(t.dataset.lv))); if (S.levels[c.id] > was) levelUp(c, S.levels[c.id]); }
    else if (t.dataset.goto) { S.tab = t.dataset.goto; if (t.dataset.cls) S.classView = t.dataset.cls; }
    else if (t.dataset.cls) { S.classView = t.dataset.cls; S.talentPick = null; }
    else if (t.dataset.tal) { S.talentPick = t.dataset.tal; }
    else if (t.dataset.copy != null) { navigator.clipboard && navigator.clipboard.writeText(t.dataset.copy).then(() => toast("Copied"), () => toast("Select and copy")); return; }
    else if (t.dataset.hit != null) { const h = searchCache[Number(t.dataset.hit)]; if (h) { h.go(); $("#q").value = ""; $("#results").innerHTML = ""; } }
    else if (t.id === "export") { const blob = new Blob([JSON.stringify(S, null, 1)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `forever-companion-${new Date().toISOString().slice(0, 10)}.json`; a.click(); return; }
    else if (t.id === "importBtn") { $("#importFile").click(); return; }
    else if (t.id === "reset") {
      const c = charById(S.char);
      if (c && confirm(`Reset ${c.name} only: level back to 1 and its task checks cleared? Other characters and notes stay.`)) {
        delete S.levels[c.id]; delete S.skills[c.id];
        for (const k of Object.keys(S.done)) if (k.startsWith(`task:${c.id}:`)) delete S.done[k];
      }
    }
    else if (t.id === "theme") { S.theme = S.theme === "dark" ? "light" : "dark"; }
    else if (t.id === "big") { S.big = !S.big; }
    else if (t.id === "learner") { S.newPlayer = !S.newPlayer; toast(S.newPlayer ? "Learner mode on: game words are underlined" : "Learner mode off"); }
    save(); render();
  });
  document.addEventListener("change", (ev) => {
    const t = ev.target;
    if (t.dataset.done) { setDone(t.dataset.done, t.checked); save(); render(); }
    else if (t.dataset.ov) { const [id, field] = t.dataset.ov.split(":"); S.overrides[id] = Object.assign({}, S.overrides[id], { [field]: t.value }); save(); render(); }
    else if (t.dataset.setlevel) { S.levels[t.dataset.setlevel] = Math.max(1, Math.min(60, Math.round(Number(t.value) || 1))); save(); render(); }
    else if (t.dataset.skill) { const [id, prof] = t.dataset.skill.split("|"); S.skills[id] = Object.assign({}, S.skills[id], { [prof]: Math.max(0, Math.min(300, Math.round(Number(t.value) || 0))) }); save(); render(); }
    else if (t.dataset.created) { S.created[t.dataset.created] = t.checked; save(); render(); }
    else if (t.dataset.price) { S.prices = S.prices || { pvp: {}, pve: {} }; const b = (S.prices[rsKey()] = S.prices[rsKey()] || {}), v = Math.round(Number(t.value) || 0); if (v > 0) b[t.dataset.price] = v; else delete b[t.dataset.price]; save(); render(); }
    else if (t.dataset.usesync != null) { S.useSync = t.checked; if (S.useSync) applySync(); save(); render(); }
    else if (t.dataset.synclink) { linkSync(t.dataset.synclink, t.value); save(); render(); }
    else if (t.id === "importFile" && t.files[0]) {
      const r = new FileReader();
      r.onload = () => {
        let o; try { o = JSON.parse(r.result); } catch (e) { toast("Not a companion export"); return; }
        const looksRight = o && typeof o === "object" && (o.v === 2 ? o.rs && typeof o.rs === "object" : "levels" in o || "done" in o || "notes" in o);
        if (!looksRight) { toast("Not a companion export"); return; }
        if (!confirm("Replace everything in this guide with the imported file? Export first if you want a copy of what's here now.")) return;
        S = hydrate(o); P = planFor(S.ruleset); save(); render(); toast("Imported");
      };
      r.readAsText(t.files[0]);
    }
  });
  document.addEventListener("input", (ev) => {
    if (ev.target.id === "notes") { S.notes = ev.target.value; save(); }
    if (ev.target.id === "gq") { const gl = $("#glist"); if (gl) gl.innerHTML = glossList(ev.target.value); }
    if (ev.target.id === "q") {
      searchCache = searchAll(ev.target.value);
      $("#results").innerHTML = searchCache.length ? `<div class="card results">${searchCache.map((h, i) => `<div class="hit" data-hit="${i}">${esc(h.label)}</div>`).join("")}</div>` : "";
    }
  });
  let searchCache = [];
  document.addEventListener("keydown", (ev) => {
    if (/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) { if (ev.key === "Escape") ev.target.blur(); return; }
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const rs = roster();
    if (ev.key === "/") { ev.preventDefault(); $("#q").focus(); return; }
    if (ev.key === "[" || ev.key === "]") { const i = Math.max(0, rs.findIndex((x) => x.id === S.char)); S.char = rs[(i + (ev.key === "]" ? 1 : -1) + rs.length) % rs.length].id; save(); render(); return; }
    if (/^[1-9]$/.test(ev.key) && rs[Number(ev.key) - 1]) { S.char = rs[Number(ev.key) - 1].id; S.tab = ["classes", "char"].includes(S.tab) ? S.tab : "now"; if (S.tab === "classes") S.classView = rs[Number(ev.key) - 1].cls; }
    else if (ev.key === "+" || ev.key === "=") { const c = charById(S.char); if (c) { const was = lvlOf(c.id); S.levels[c.id] = Math.min(60, was + 1); if (S.levels[c.id] > was) levelUp(c, S.levels[c.id]); } }
    else if (ev.key === "-" || ev.key === "_") { const c = charById(S.char); if (c) S.levels[c.id] = Math.max(1, lvlOf(c.id) - 1); }
    else { const hit = Object.entries(VIEWS).find(([, v]) => v.key && v.key.toLowerCase() === ev.key.toLowerCase()); if (!hit) return; S.tab = hit[0]; }
    save(); render();
  });
  setInterval(() => { const el = $("#cd"); if (el) el.textContent = Date.now() < LAUNCH ? `Launch in ${fmtDur(LAUNCH - Date.now())}` : Date.now() < RAIDS ? `Raids in ${fmtDur(RAIDS - Date.now())}` : "Raids open"; }, 30000);
  // A link can open a page directly: index.html#ruleset, #legacy, … (also used for on-screen checks).
  // Links: #tab, #tab/charId (e.g. #char/mage), #tab@anchor (scrolls to a section, e.g. #classes@trees).
  let pendingAnchor = "";
  function applyHash() {
    const h = decodeURIComponent(((window.location && window.location.hash) || "").slice(1)), m = h.match(/^([a-z]+)(?:\/([a-z]+))?(?:@([\w-]+))?$/);
    if (!m || !VIEWS[m[1]]) return;
    S.tab = m[1];
    if (m[2] && roster().some((c) => c.id === m[2])) { S.char = m[2]; if (m[1] === "classes") S.classView = charById(m[2]).cls; }
    pendingAnchor = m[3] || "";
  }
  applyHash();
  window.addEventListener("hashchange", () => { applyHash(); render(); });
  if (TEST && document.title) document.title = "Forever Companion (TEST)";
  // Live data: data/live.js is rewritten by tools/sync_game.py after every logout; re-read it every minute.
  if (LIVE) applySync();
  function pollLive() {
    if (!document.head || !document.createElement) return;
    const s = document.createElement("script");
    s.src = `data/live.js?t=${Date.now()}`;
    s.onload = () => { const n = window.WF_LIVE; if (n && (!LIVE || n.synced !== LIVE.synced)) { LIVE = n; applySync(); save(); render(); toast("Synced from your game"); } s.remove(); };
    s.onerror = () => s.remove();
    document.head.appendChild(s);
  }
  setInterval(pollLive, 60000);
  // tools/check_app.js sets window.__WF_TEST__ = true before loading this file, to render every view in node.
  if (window.__WF_TEST__ === true) window.__WF_TEST__ = { keepNeeded, price, farmValue, money, applySync, liveChar, setLive(l) { LIVE = l; }, get S() { return S; }, get P() { return P; }, setRuleset(rs) { S.ruleset = rs; P = planFor(rs); }, PLANS, planFor, VIEWS, render, roster, charById, isSkip, bracketFor, raceTag, allocate, findTalent };
  render();
})();
