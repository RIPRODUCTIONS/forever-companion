-- Forever Companion: saves this character's progress for the Forever Companion guide (read by tools/sync_game.py).
-- It only reads game state and writes its own saved variable, FOREVER_COMPANION_DB. It never casts, moves,
-- clicks, buys, posts or sends anything. WoW writes the saved variable to disk at logout or /reload.
local ADDON = "ForeverCompanion"

local function safe(fn, ...)
  if type(fn) ~= "function" then return nil end
  local ok, a, b, c, d, e, f, g, h = pcall(fn, ...)
  if ok then return a, b, c, d, e, f, g, h end
  return nil
end

-- The same key Auctionator uses for its price database: the ruleset when names are unique per region,
-- otherwise the first connected realm.
local function rulesetKey()
  if safe(RegionalUniqueNamesEnabled) then
    local active = C_GameRules and C_GameRules.IsGameRuleActive
    local rules = Enum and Enum.GameRule
    if active and rules then
      if rules.PvPRuleset and safe(active, rules.PvPRuleset) then return "PvP" end
      if rules.RPRuleset and safe(active, rules.RPRuleset) then return "RP" end
      if rules.HardcoreRuleset and safe(active, rules.HardcoreRuleset) then return "HC" end
    end
    return "PvE"
  end
  local connected = safe(GetAutoCompleteRealms)
  if type(connected) == "table" and connected[1] then table.sort(connected); return connected[1] end
  return safe(GetNormalizedRealmName) or safe(GetRealmName) or "?"
end

local function professions()
  local out = {}
  -- Modern client: GetProfessions() returns indices for GetProfessionInfo().
  local list = { safe(GetProfessions) }
  for i = 1, 5 do
    local idx = list[i]
    if idx then
      local name, _, rank, maxRank = safe(GetProfessionInfo, idx)
      if name then out[name] = { rank = rank or 0, max = maxRank or 0 } end
    end
  end
  if next(out) then return out end
  -- Classic client: walk the skill list (professions and secondary skills sit under headers).
  local n = safe(GetNumSkillLines) or 0
  for i = 1, n do
    local name, isHeader, _, rank, _, _, maxRank = safe(GetSkillLineInfo, i)
    if name and not isHeader and maxRank and maxRank > 1 then out[name] = { rank = rank or 0, max = maxRank } end
  end
  return out
end

local function charKey()
  local name, realm = safe(UnitFullName, "player")
  name = name or safe(UnitName, "player") or "?"
  realm = realm or safe(GetNormalizedRealmName) or ""
  return name .. "-" .. realm, name, realm
end

local function snapshot()
  local db = FOREVER_COMPANION_DB
  local key, name, realm = charKey()
  local _, classToken, classId = safe(UnitClass, "player")
  local _, raceToken = safe(UnitRace, "player")
  db.chars[key] = {
    name = name, realm = realm, ruleset = rulesetKey(),
    class = classToken, classId = classId, race = raceToken, faction = safe(UnitFactionGroup, "player"),
    level = safe(UnitLevel, "player"), xp = safe(UnitXP, "player"), xpMax = safe(UnitXPMax, "player"),
    rested = safe(GetXPExhaustion) or 0, money = safe(GetMoney) or 0,
    zone = safe(GetRealZoneText), subzone = safe(GetSubZoneText),
    profs = professions(), at = time(),
  }
end

-- Prices for the tracked trade goods, straight from Auctionator's public API (its own latest scan data).
local function savePrices()
  local api = Auctionator and Auctionator.API and Auctionator.API.v1
  if not (api and api.GetAuctionPriceByItemID and type(ForeverCompanionItems) == "table") then return 0 end
  local key, saved, stamp = rulesetKey(), 0, time()
  local book = FOREVER_COMPANION_DB.prices[key] or {}
  for _, id in ipairs(ForeverCompanionItems) do
    local price = safe(api.GetAuctionPriceByItemID, ADDON, id)
    if price and price > 0 then
      book[id] = { p = price, a = safe(api.GetAuctionAgeByItemID, ADDON, id), t = stamp }
      saved = saved + 1
    end
  end
  FOREVER_COMPANION_DB.prices[key] = book
  FOREVER_COMPANION_DB.pricesAt = FOREVER_COMPANION_DB.pricesAt or {}
  FOREVER_COMPANION_DB.pricesAt[key] = stamp
  return saved
end

local frame = CreateFrame("Frame")
local pending = false
local function soon()  -- XP and money change constantly; save at most every 5 seconds
  if pending then return end
  pending = true
  C_Timer.After(5, function() pending = false; safe(snapshot) end)
end

frame:SetScript("OnEvent", function(_, event, arg)
  if event == "ADDON_LOADED" and arg == ADDON then
    FOREVER_COMPANION_DB = type(FOREVER_COMPANION_DB) == "table" and FOREVER_COMPANION_DB or {}
    FOREVER_COMPANION_DB.v = 1
    FOREVER_COMPANION_DB.chars = FOREVER_COMPANION_DB.chars or {}
    FOREVER_COMPANION_DB.prices = FOREVER_COMPANION_DB.prices or {}
  elseif event == "PLAYER_LOGIN" or event == "PLAYER_LEVEL_UP" or event == "SKILL_LINES_CHANGED" or event == "ZONE_CHANGED_NEW_AREA" then
    safe(snapshot)
  elseif event == "PLAYER_XP_UPDATE" or event == "PLAYER_MONEY" then
    soon()
  elseif event == "AUCTION_HOUSE_CLOSED" or event == "PLAYER_LOGOUT" then
    safe(snapshot)
    safe(savePrices)
  end
end)
for _, e in ipairs({ "ADDON_LOADED", "PLAYER_LOGIN", "PLAYER_LEVEL_UP", "SKILL_LINES_CHANGED", "ZONE_CHANGED_NEW_AREA",
                     "PLAYER_XP_UPDATE", "PLAYER_MONEY", "AUCTION_HOUSE_CLOSED", "PLAYER_LOGOUT" }) do
  pcall(frame.RegisterEvent, frame, e)
end

-- /fc shows what the guide will see.
SLASH_FOREVERCOMPANION1 = "/fc"
SlashCmdList.FOREVERCOMPANION = function()
  safe(snapshot)
  local n = safe(savePrices) or 0
  local key = charKey()
  local c = FOREVER_COMPANION_DB.chars[key] or {}
  local profs = {}
  for name, p in pairs(c.profs or {}) do profs[#profs + 1] = string.format("%s %d/%d", name, p.rank or 0, p.max or 0) end
  print(string.format("|cffffd100Forever Companion|r: %s, level %s, %s ruleset, %s; %d auction prices saved. Saved to disk at logout or /reload.",
    key, tostring(c.level), tostring(c.ruleset), (GetCoinTextureString and GetCoinTextureString(c.money or 0)) or tostring(c.money), n))
  if #profs > 0 then print("  " .. table.concat(profs, " · ")) end
end
