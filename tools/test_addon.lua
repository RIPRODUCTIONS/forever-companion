-- Runs the ForeverCompanion addon outside the game with stand-ins for WoW's API, checks what it saves, and
-- writes tools/fixtures/ForeverCompanion.lua in the layout WoW uses for SavedVariables (for tools/sync_game.py's
-- tests).  Usage: lua tools/test_addon.lua
local here = (arg and arg[0] or ""):match("(.*/)") or "./"
local addonDir = here .. "../addon/ForeverCompanion/"

local frame
function CreateFrame()
  frame = { RegisterEvent = function() end }
  frame.SetScript = function(self, _, fn) self.fn = fn end
  return frame
end
C_Timer = { After = function(_, fn) fn() end }
local regional, ruleset, modern = true, 0, true
function RegionalUniqueNamesEnabled() return regional end
Enum = { GameRule = { PvPRuleset = 1, RPRuleset = 2, HardcoreRuleset = 3 } }
C_GameRules = { IsGameRuleActive = function(r) return r == ruleset end }
function GetNormalizedRealmName() return "Testrealm" end
function GetAutoCompleteRealms() return {} end
function UnitFullName() return "Testchar", "PvE" end
function UnitName() return "Testchar" end
function UnitClass() return "Hunter", "HUNTER", 3 end
function UnitRace() return "Human", "Human" end
function UnitFactionGroup() return "Alliance" end
function UnitLevel() return 12 end
function UnitXP() return 1234 end
function UnitXPMax() return 5600 end
function GetXPExhaustion() return 2400 end
function GetMoney() return 15342 end
function GetRealZoneText() return "Westfall" end
function GetSubZoneText() return "Sentinel Hill" end
local profs = { [1] = { "Skinning", 112, 150 }, [2] = { "Leatherworking", 95, 150 }, [4] = { "Fishing", 1, 75 }, [5] = { "Cooking", 60, 75 } }
function GetProfessions() if modern then return 1, 2, nil, 4, 5 end return nil end
function GetProfessionInfo(i) local p = profs[i]; return p[1], "icon", p[2], p[3] end
local skills = { { "Professions", true }, { "Skinning", false, false, 40, 0, 0, 75 }, { "Secondary Skills", true }, { "First Aid", false, false, 12, 0, 0, 75 } }
function GetNumSkillLines() return #skills end
function GetSkillLineInfo(i) return table.unpack(skills[i]) end
local now = 1793700000
time = function() return now end
Auctionator = { API = { v1 = {
  GetAuctionPriceByItemID = function(caller, id)
    assert(caller == "ForeverCompanion", "callerID must be the addon name")
    if id == 2318 then return 120 elseif id == 2319 then return 230.5 elseif id == 2589 then return 0 end
    return nil
  end,
  GetAuctionAgeByItemID = function(_, id) if id == 2318 then return 0 end return 2 end,
} } }
SlashCmdList = {}
local printed = {}
print = function(s) printed[#printed + 1] = s end
function GetCoinTextureString(c) return c .. "c" end

dofile(addonDir .. "Items.lua")
dofile(addonDir .. "ForeverCompanion.lua")
local function fire(e, a) frame.fn(frame, e, a) end
local fails = 0
local function check(cond, what) if cond then io.write("ok   ", what, "\n") else io.write("FAIL ", what, "\n"); fails = fails + 1 end end

fire("ADDON_LOADED", "ForeverCompanion")
fire("PLAYER_LOGIN")
fire("PLAYER_LOGOUT")
local db = FOREVER_COMPANION_DB
local c = db.chars["Testchar-PvE"]
check(c and c.level == 12 and c.xp == 1234 and c.xpMax == 5600 and c.rested == 2400, "saves level, XP and rested XP")
check(c and c.money == 15342 and c.zone == "Westfall" and c.class == "HUNTER" and c.race == "Human" and c.faction == "Alliance", "saves gold, zone, class, race and faction")
check(c and c.ruleset == "PvE", "names the ruleset the way Auctionator does (PvE)")
check(c and c.profs.Skinning and c.profs.Skinning.rank == 112 and c.profs.Leatherworking.max == 150 and c.profs.Cooking.rank == 60, "saves profession skills (modern API)")
check(db.prices.PvE and db.prices.PvE[2318].p == 120 and db.prices.PvE[2318].a == 0 and db.prices.PvE[2319].p == 230.5, "saves Auctionator prices for tracked items")
check(db.prices.PvE[2589] == nil, "skips items with no price")
check(db.pricesAt and db.pricesAt.PvE == now, "stamps when prices were saved")
check(#ForeverCompanionItems > 500, "tracks every trade good (" .. #ForeverCompanionItems .. ")")

ruleset = 1; fire("PLAYER_LOGIN")
check(db.chars["Testchar-PvE"].ruleset == "PvP", "names the PvP ruleset")
ruleset = 0; regional = false; fire("PLAYER_LOGIN")
check(db.chars["Testchar-PvE"].ruleset == "Testrealm", "falls back to the realm when names aren't regional")
regional = true; modern = false; fire("PLAYER_LOGIN")
local cp = db.chars["Testchar-PvE"].profs
check(cp.Skinning and cp.Skinning.rank == 40 and cp["First Aid"] and cp["First Aid"].max == 75 and not cp.Professions, "falls back to the classic skill list")
modern = true; fire("PLAYER_LOGIN")

Auctionator = nil; now = now + 60; fire("PLAYER_LOGOUT")
check(db.pricesAt.PvE == now - 60, "without Auctionator it keeps the old prices and doesn't error")
SlashCmdList.FOREVERCOMPANION()
check(#printed >= 1 and printed[1]:find("level 12", 1, true), "/fc prints a summary")

-- Write the fixture the way WoW writes SavedVariables: ["key"] = value, tab-indented, trailing commas.
local function ser(v, ind)
  if type(v) ~= "table" then return type(v) == "string" and string.format("%q", v) or tostring(v) end
  local keys = {}
  for k in pairs(v) do keys[#keys + 1] = k end
  table.sort(keys, function(a, b) if type(a) == type(b) then return a < b end return type(a) == "number" end)
  local out = { "{\n" }
  for _, k in ipairs(keys) do
    out[#out + 1] = ind .. "\t" .. (type(k) == "number" and ("[" .. k .. "]") or string.format("[%q]", k)) .. " = " .. ser(v[k], ind .. "\t") .. ",\n"
  end
  out[#out + 1] = ind .. "}"
  return table.concat(out)
end
local f = assert(io.open(here .. "fixtures/ForeverCompanion.lua", "w"))
f:write("\nFOREVER_COMPANION_DB = " .. ser(db, "") .. "\n")
f:close()
io.write(fails == 0 and "all addon checks passed; wrote tools/fixtures/ForeverCompanion.lua\n" or (fails .. " addon check(s) failed\n"))
os.exit(fails == 0 and 0 or 1)
