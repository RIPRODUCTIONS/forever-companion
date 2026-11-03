/* Gold engine data for the WoW: Forever companion. Hand-curated 2026-11-02 from research/gold.json (the numbers and
   their sources), research/economy.json and research/route_alliance.json (zones by level, PvP danger ratings),
   data/plan.js and data/plan-pve.js (rosters, professions, harvest jobs), data/items.js (item IDs, vendor prices) and the
   client's own tables (wago.tools DB2, build 1.60.1.70707: AuctionHouse, SpellReagents, SkillLineAbility, ItemEffect).
   Edit freely; the app re-reads on reload; tools/check_app.js validates it.

   Conventions (for whoever renders this):
   - Money is copper (1g = 10,000c). R = {low, mid, high}, always low <= mid <= high.
   - estimates: low = launch week (near the vendor price, as on past fresh servers), mid = the beta's auction price
     (or a stated multiple of the vendor price where the beta never got that far), high = where prices went later.
   - ah.cut and ah.deposit rates are fractions (0.05 = 5%). Deposits are charged on the vendor price x quantity.
     ah.deposit.neutralPct2h is an extra field: the neutral house's 2-hour rate. ah.durationsSrc sources the durations.
   - SC: src is one URL; more sources go in also[]. conf is game | blizzard | beta | community | estimate, where
     "estimate" means at least one number was inferred here; src then names what it was built from.
   - yields per / farm outputs perHour / rates perHour count items (or kills, skins) unless unit says "copper".
   - rates[].farm (extra field) links a sourced all-in gold-per-hour report to the farm it describes. Those reports
     were made at beta or mature-server prices; farm outputs are valued at the estimates below, so they differ.
   - Item data is keyed by item ID (data/items.js): estimates, yields, farm outputs, keep and ah.neverSell[].item.
     roles' gathers / crafts / sells / keeps are short display text (app.js joins them as written), and each
     role's byLevel bands don't overlap, because the app shows the first band that holds the character's level.
   - keep: counts are derived from the client's recipes (see the note in keep). until is display text
     "<Profession> <skill>"; prof, fromSkill and skill (extra fields) let the app compare against the skill you typed. */
window.WF_GOLD = {
  updated: "2026-11-02 (research/gold.json checked Nov 1-2; client build 1.60.1.70707)",
  notes: [
    "Every price here is a guess until you scan the auction house on launch night. Your own scan always beats this page.",
    "On a new server, prices go up over the first weeks, not down. On past fresh servers common materials started near the vendor price and climbed for weeks; in the Forever beta, ore and leather ran about 3-4 times the vendor price. There's no rush to dump materials in launch week.",
    "BoE greens are the biggest early money. Every green you can't wear goes on the auction house (level-10 greens sold for 2-3g in the beta). Greens drop from any kill, so they come on top of everything else you farm. From level 40, when riding is bought, mail them to the Mage to disenchant instead.",
    "Sell leather and cloth only when your scan shows 3 times the vendor price or more, and never sell what your next Leatherworking step needs (your keep list).",
    "Riding at 40 costs 100g, including your first mount. That's the first big goal; before it, money goes only to training, bags and repairs.",
    "Materials that Waylaid Crates and Craftsman's Writs ask for (20 Wool, 20 Medium Leather and so on) sell well early. Fill crates for Merchant's Favor, or sell to the players who do.",
    "Keep lists come from the game's own recipes, not from a guide, so they're estimates (derived). Hold that many until your skill reaches the number shown, then sell the extra.",
    "On Normal (PvE) no other player can attack you unless you turn PvP on. On the PvP ruleset only a few zones before level 31 have low danger, and every zone after that has Horde traffic; each farm says how contested its zone is.",
    "Gold-per-hour numbers from the beta were made at beta prices, with a level cap of 20-30 that made higher materials scarce. This page values farms at launch estimates, so its numbers are lower."
  ],

  ah: {
    cut: {
      faction: 0.05, neutral: 0.15,
      src: "https://wago.tools/db2/AuctionHouse?build=1.60.1.70707", also: ["https://us.forums.blizzard.com/en/wow/t/2387656"], conf: "game",
      note: "The Alliance houses (Stormwind, Ironforge, Darnassus) take 5% of each sale. The neutral Blackwater houses in Booty Bay, Gadgetzan and Everlook take 15%. A beta sale paid exactly 15%, which matches a neutral house."
    },
    deposit: {
      pct2h: 0.05, mult8h: 4, mult24h: 12, minCopper: 100, neutralPct2h: 0.25,
      src: "https://us.forums.blizzard.com/en/wow/t/2381774/7",
      also: ["https://wago.tools/db2/AuctionHouse?build=1.60.1.70707", "https://us.forums.blizzard.com/en/wow/t/2381774", "https://us.forums.blizzard.com/en/wow/t/2361805", "https://us.forums.blizzard.com/en/wow/t/2356915"],
      conf: "estimate",
      note: "A 2-hour listing costs 5% of the vendor price times the quantity: that's the client's rate, and 8 Linen (104c at a vendor) cost 5c on the beta. Every listing costs at least 1s (beta), so 20 single listings cost 20s while one stack costs 1s. You get the deposit back only if the item sells. The 8- and 24-hour multipliers (4 and 12) assume vanilla's rule; check them on launch night. The neutral houses' rate is 25%."
    },
    durations: [2, 8, 24],
    durationsSrc: "https://wago.tools/db2/GlobalStrings?build=1.60.1.70707",
    scan: [
      { text: "At the auction house, let Auctionator run a full scan on your first visit each day.", why: "Prices move fast on a new server. A fresh scan gives you today's price for everything, so you don't list under the market or buy over it." },
      { text: "Before selling a material, compare its price with 3 times the vendor price (the tooltip shows the vendor price).", why: "Below 3 times vendor it's usually worth more kept for crafting or held a few days: prices climbed over the first weeks on past fresh servers." },
      { text: "Look at the lowest few listings and how many there are, not just the single cheapest one.", why: "One player dumping one item at a silly price isn't the market. Twenty listings near one price is the market." },
      { text: "For gear, compare against greens of the same level and the same suffix (the Forever auction house shows a level column and the stats of 'of the Monkey' style items).", why: "Greens with stats a class wants sell faster and for more. Matching the right competitor sets your price." },
      { text: "Watch the prices of what Waylaid Crates and Craftsman's Writs ask for (Wool, Medium Leather, bars, herbs).", why: "Crate materials spiked early when the same system launched in Season of Discovery." }
    ],
    post: [
      { text: "Post materials in full stacks of 20, not one at a time.", why: "Every listing costs at least 1s. Twenty single Light Leathers cost 20s to list; one stack of 20 costs 1s." },
      { text: "Price 1 copper under the lowest real listing.", why: "Buyers sort by price, so the cheapest listing sells first. Going far lower just gives money away." },
      { text: "Use 24 hours for gear and 2 or 8 hours for materials when you'll be back soon to relist.", why: "Longer listings cost more deposit (4 times for 8 hours and 12 times for 24, by vanilla's rule), but gear needs time to find its buyer." },
      { text: "List at Stormwind or Ironforge, not at Booty Bay, Gadgetzan or Everlook.", why: "The Alliance houses take a 5% cut; the neutral ones take 15% and charge 5 times the deposit (client data)." },
      { text: "If something fails to sell twice, vendor it or keep it for crafting.", why: "Every relist costs another deposit. Two misses means the price is wrong or nobody wants it yet." }
    ],
    sellRules: [
      { text: "Sell every BoE green you can't wear on the auction house. From level 40, mail them to the Mage to disenchant instead.", why: "BoE gear was the biggest early money in the beta: level-10 greens sold for 2-3g each, and some blues for about 100g." },
      { text: "Sell leather and cloth only when your scan shows 3 times the vendor price or more, and only what's left after your keep list.", why: "That's the account plan's rule. Below 3 times vendor a material is worth more to your crafting, and prices rose over the first weeks on past fresh servers." },
      { text: "Sell scarce materials (Pristine Leather, Frilled Lichen, Pyrite) when you get them, unless a recipe you're about to make needs them.", why: "They sold for about 60s to 2g in the beta after drops were cut, and the Riverglades rare-resource vendor sells them for 5g, which caps what anyone will pay." },
      { text: "Sell hides (Light, Medium, Heavy, Thick and Rugged Hide) on the auction house.", why: "The derived Leatherworking path below doesn't need them, and they sold well above vendor in the beta (Medium Hide 810c against a 125c vendor price)." },
      { text: "Sell crafted bags and armor kits on the auction house, not to a vendor.", why: "Since the Oct 15 beta build, crafted items fetch more on the auction house than from vendors (LFCarry)." },
      { text: "Vendor every gray item; never list grays.", why: "They have no other use, and vendor coin is guaranteed." },
      { text: "Don't buy gear on the auction house while leveling.", why: "Quests and your Leatherworking cover it, and gold for riding comes first." }
    ],
    neverSell: [
      { text: "Anything on a keep list, below its count", why: "Your next Leatherworking step, or the Mage's next Tailoring or Enchanting step, needs it." },
      { text: "From level 40 (riding bought): cloth and BoE greens", why: "They go to the Mage: cloth for bags and Tailoring, greens to disenchant for Enchanting." },
      { text: "Materials for a Waylaid Crate you're filling", why: "A filled crate earns Merchant's Favor (20 Wool sealed as Journeyman gave 10 Favor in the beta, and your first turn-in adds 50), and Favor buys recipes gold can't." },
      { item: 8170, why: "Leatherworking 225-300 needs about 645, and the Mage's Runecloth crafts need about 255 more (derived). That's more than one skinner gets, so keep every piece." },
      { item: 14047, why: "The Mage's Tailoring needs about 3,050 from 210 to 300 (derived). Keep every piece." }
    ]
  },

  estimates: {
    // Leather and hides. Beta prices: lowest buyouts on Sep 25 (level-20 phase).
    "2934": { low: 10, mid: 33, high: 50, src: "https://wow-forever.gg/auction-house/browse/trade-goods/leather/", conf: "estimate", note: "Ruined Leather Scraps. Mid is the beta price; 3 scraps make 1 Light Leather, so they follow a third of its price." },
    "2318": { low: 30, mid: 126, high: 200, src: "https://wow-forever.gg/auction-house/browse/trade-goods/leather/", also: ["https://us.forums.blizzard.com/en/wow/t/285119/69"], conf: "estimate", note: "Light Leather. Mid is the beta price; low is launch week near vendor (15c), as on past fresh servers; high is a guess at later weeks." },
    "783": { low: 60, mid: 87, high: 150, src: "https://wow-forever.gg/auction-house/browse/trade-goods/leather/", conf: "estimate", note: "Light Hide. Mid is the beta price (it sold below Light Leather)." },
    "2319": { low: 75, mid: 217, high: 300, src: "https://wow-forever.gg/auction-house/browse/trade-goods/leather/", conf: "estimate", note: "Medium Leather. Mid is the beta price. Medium Leather sells in volume, and crates ask for 20 at a time." },
    "4232": { low: 150, mid: 450, high: 810, src: "https://wow-forever.gg/auction-house/browse/trade-goods/leather/", also: ["https://us.forums.blizzard.com/en/wow/t/2364661/30"], conf: "estimate", note: "Medium Hide. High is the beta's 810c; mid is 3.6 times vendor, the beta's usual leather markup." },
    "4234": { low: 225, mid: 450, high: 750, src: "https://us.forums.blizzard.com/en/wow/t/2364661/30", conf: "estimate", note: "Heavy Leather. No beta price: 1.5, 3 and 5 times vendor (the beta's ore and leather ran 3-4 times vendor)." },
    "4235": { low: 300, mid: 600, high: 1000, src: "https://us.forums.blizzard.com/en/wow/t/2364661/30", conf: "estimate", note: "Heavy Hide. 1.5, 3 and 5 times vendor." },
    "4304": { low: 450, mid: 900, high: 1500, src: "https://us.forums.blizzard.com/en/wow/t/2364661/30", conf: "estimate", note: "Thick Leather. 1.5, 3 and 5 times vendor." },
    "8169": { low: 750, mid: 1500, high: 2500, src: "https://us.forums.blizzard.com/en/wow/t/2364661/30", conf: "estimate", note: "Thick Hide. 1.5, 3 and 5 times vendor." },
    "8170": { low: 750, mid: 1500, high: 2500, src: "https://us.forums.blizzard.com/en/wow/t/2364661/30", conf: "estimate", note: "Rugged Leather. 1.5, 3 and 5 times vendor." },
    "8171": { low: 750, mid: 1500, high: 2500, src: "https://us.forums.blizzard.com/en/wow/t/2364661/30", conf: "estimate", note: "Rugged Hide. 1.5, 3 and 5 times vendor." },
    "15417": { low: 20000, mid: 50000, high: 90000, src: "https://us.forums.blizzard.com/en/wow/t/322586", also: ["https://us.forums.blizzard.com/en/wow/t/2034861/166"], conf: "estimate", note: "Devilsaur Leather. Anniversary realms paid 200+ g an hour at about 22 skins an hour (about 9g a skin) once prices matured; Forever's will start lower." },
    "249427": { low: 500, mid: 7000, high: 20000, src: "https://us.forums.blizzard.com/en/wow/t/2375370/19", also: ["https://us.forums.blizzard.com/en/wow/t/2367889/7", "https://us.forums.blizzard.com/en/wow/t/2378076", "https://us.forums.blizzard.com/en/wow/t/2379537/3"], conf: "beta", note: "Pristine Leather (scarce, tier 1). Beta: 500c on Oct 1, 6,000-7,000c from Oct 7 after drops were cut to about 1 per 2,000 skins, about 20,000c on an Alliance PvP realm. The Riverglades vendor sells it for 5g." },
    "249428": { low: 5000, mid: 15000, high: 50000, src: "https://us.forums.blizzard.com/en/wow/t/2379537/3", conf: "estimate", note: "Pristine Hide (scarce, item level 45). No beta price; set from Pristine Leather, capped by the Riverglades vendor's 5g." },
    "249429": { low: 7000, mid: 20000, high: 50000, src: "https://us.forums.blizzard.com/en/wow/t/2379537/3", conf: "estimate", note: "Pristine Scale (scarce, item level 60). No beta price; capped by the Riverglades vendor's 5g." },

    // Cloth
    "2589": { low: 20, mid: 83, high: 120, src: "https://wow-forever.gg/auction-house/browse/trade-goods/cloth/", conf: "estimate", note: "Linen Cloth. Mid is the beta price (Sep 25)." },
    "2592": { low: 60, mid: 251, high: 350, src: "https://wow-forever.gg/auction-house/browse/trade-goods/cloth/", conf: "estimate", note: "Wool Cloth. Mid is the beta price (Sep 25)." },
    "4306": { low: 300, mid: 750, high: 2000, src: "https://us.forums.blizzard.com/en/wow/t/2364225", also: ["https://wow-forever.gg/auction-house/browse/trade-goods/cloth/"], conf: "estimate", note: "Silk Cloth. The beta's 1,700-2,000c came while the level cap kept Silk scarce; mid is 5 times vendor." },
    "4338": { low: 375, mid: 750, high: 1250, src: "https://us.forums.blizzard.com/en/wow/t/2364661/30", conf: "estimate", note: "Mageweave Cloth. No beta price: 1.5, 3 and 5 times vendor." },
    "14047": { low: 600, mid: 1200, high: 2000, src: "https://us.forums.blizzard.com/en/wow/t/2364661/30", conf: "estimate", note: "Runecloth. No beta price: 1.5, 3 and 5 times vendor." },
    "14227": { low: 3750, mid: 7500, high: 12500, src: "https://us.forums.blizzard.com/en/wow/t/2364661/30", conf: "estimate", note: "Ironweb Spider Silk (drops from high-level spiders). 1.5, 3 and 5 times vendor." },

    // Ore and stone. Beta prices: Sep 25.
    "2770": { low: 10, mid: 60, high: 119, src: "https://us.forums.blizzard.com/en/wow/t/2379386/66", also: ["https://wow-forever.gg/auction-house/browse/trade-goods/metal-and-stone/", "https://us.forums.blizzard.com/en/wow/t/2018295/127"], conf: "estimate", note: "Copper Ore. Beta: 119c on Sep 25, then down near vendor by Oct 11; at the Anniversary launch it sat at vendor price." },
    "2771": { low: 40, mid: 223, high: 300, src: "https://wow-forever.gg/auction-house/browse/trade-goods/metal-and-stone/", conf: "estimate", note: "Tin Ore. Mid is the beta price." },
    "2775": { low: 150, mid: 1098, high: 1500, src: "https://wow-forever.gg/auction-house/browse/trade-goods/metal-and-stone/", conf: "estimate", note: "Silver Ore. Mid is the beta price." },
    "2772": { low: 225, mid: 600, high: 800, src: "https://wow-forever.gg/auction-house/browse/trade-goods/metal-and-stone/", conf: "estimate", note: "Iron Ore. Mid is the beta price." },
    "2776": { low: 600, mid: 844, high: 1500, src: "https://wow-forever.gg/auction-house/browse/trade-goods/metal-and-stone/", conf: "estimate", note: "Gold Ore. Mid is the beta price." },
    "2836": { low: 25, mid: 227, high: 300, src: "https://wow-forever.gg/auction-house/browse/trade-goods/metal-and-stone/", conf: "estimate", note: "Coarse Stone. Mid is the beta price." },
    "3858": { low: 375, mid: 750, high: 1250, src: "https://us.forums.blizzard.com/en/wow/t/2364661/30", conf: "estimate", note: "Mithril Ore. No beta price: 1.5, 3 and 5 times vendor." },
    "10620": { low: 375, mid: 750, high: 1250, src: "https://us.forums.blizzard.com/en/wow/t/2364661/30", conf: "estimate", note: "Thorium Ore. 1.5, 3 and 5 times vendor." },
    "12365": { low: 375, mid: 750, high: 1250, src: "https://us.forums.blizzard.com/en/wow/t/2364661/30", conf: "estimate", note: "Dense Stone. 1.5, 3 and 5 times vendor." },
    "249391": { low: 3000, mid: 10000, high: 50000, src: "https://us.forums.blizzard.com/en/wow/t/2379537/3", also: ["https://lfcarry.com/guides/wow-forever-gold-economy"], conf: "estimate", note: "Pyrite (scarce, tier 1). No beta auction price found; the Riverglades vendor sells it for 5g, which caps it." },
    "249426": { low: 7000, mid: 20000, high: 50000, src: "https://us.forums.blizzard.com/en/wow/t/2379537/3", conf: "estimate", note: "Pitchblende (scarce, item level 60). No beta price; capped by the 5g vendor." },

    // Herbs. Beta prices: Sep 25. Herbs ran 1.5-29 times vendor in the beta (median about 8).
    "765": { low: 10, mid: 15, high: 40, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Silverleaf. Mid is the beta price." },
    "2447": { low: 12, mid: 39, high: 60, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Peacebloom. Mid is the beta price." },
    "785": { low: 25, mid: 78, high: 120, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Mageroyal. Mid is the beta price." },
    "2450": { low: 30, mid: 93, high: 150, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Briarthorn. Mid is the beta price." },
    "2449": { low: 30, mid: 170, high: 250, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Earthroot. Mid is the beta price." },
    "2452": { low: 30, mid: 390, high: 500, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Swiftthistle. Mid is the beta price; it's in every Rogue's Thistle Tea." },
    "3820": { low: 120, mid: 249, high: 400, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Stranglekelp. Mid is the beta price." },
    "2453": { low: 50, mid: 598, high: 800, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Bruiseweed. Mid is the beta price." },
    "3356": { low: 50, mid: 340, high: 500, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Kingsblood. Mid is the beta price." },
    "3357": { low: 100, mid: 598, high: 800, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Liferoot. Mid is the beta price." },
    "3355": { low: 100, mid: 1451, high: 2000, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Wild Steelbloom. Mid is the beta price, high while the cap kept it scarce." },
    "3818": { low: 190, mid: 625, high: 1250, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Fadeleaf. No beta price: 1.5, 5 and 10 times vendor." },
    "3821": { low: 225, mid: 750, high: 1500, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Goldthorn. 1.5, 5 and 10 times vendor." },
    "3358": { low: 265, mid: 875, high: 1750, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Khadgar's Whisker. 1.5, 5 and 10 times vendor." },
    "8846": { low: 375, mid: 1250, high: 2500, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Gromsblood. 1.5, 5 and 10 times vendor." },
    "13463": { low: 150, mid: 500, high: 1000, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Dreamfoil. 1.5, 5 and 10 times vendor." },
    "13465": { low: 225, mid: 750, high: 1500, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Mountain Silversage. 1.5, 5 and 10 times vendor." },
    "13466": { low: 375, mid: 1250, high: 2500, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Plaguebloom. 1.5, 5 and 10 times vendor." },
    "13467": { low: 375, mid: 1250, high: 2500, src: "https://wow-forever.gg/auction-house/browse/trade-goods/herb/", conf: "estimate", note: "Icecap. 1.5, 5 and 10 times vendor." },
    "13468": { low: 200000, mid: 500000, high: 900000, src: "https://us.forums.blizzard.com/en/wow/t/2047364", also: ["https://lfcarry.com/guides/wow-forever-gold-economy"], conf: "community", note: "Black Lotus. Anniversary realms ranged from under 20g to about 90g on the Alliance side (Jan 2025); a Riverglades black-market vendor sold it for 50g on the beta." },
    "249399": { low: 1000, mid: 6000, high: 20000, src: "https://us.forums.blizzard.com/en/wow/t/2375370/14", also: ["https://us.forums.blizzard.com/en/wow/t/2379537/3"], conf: "estimate", note: "Frilled Lichen (scarce, tier 1; about 4% of herbs with 5/5 Bountiful Harvest). No beta price found; set like Pristine Leather, capped by the 5g vendor." },
    "249274": { low: 7000, mid: 20000, high: 50000, src: "https://us.forums.blizzard.com/en/wow/t/2379537/3", conf: "estimate", note: "Stranglevine (scarce, item level 60). No beta price; capped by the 5g vendor." },

    // Enchanting materials (the client's 1c vendor price is a placeholder). Beta prices: Sep 25.
    "10940": { low: 100, mid: 244, high: 400, src: "https://wow-forever.gg/auction-house/browse/trade-goods/enchanting/", also: ["https://us.forums.blizzard.com/en/wow/t/2365648/1"], conf: "estimate", note: "Strange Dust. Mid is the beta price; a crate's 20 dust was worth about 4,700c." },
    "10938": { low: 300, mid: 708, high: 1000, src: "https://wow-forever.gg/auction-house/browse/trade-goods/enchanting/", conf: "estimate", note: "Lesser Magic Essence. Mid is the beta price." },
    "10998": { low: 300, mid: 722, high: 1200, src: "https://wow-forever.gg/auction-house/browse/trade-goods/enchanting/", conf: "estimate", note: "Lesser Astral Essence. Mid is the beta price." },
    "11083": { low: 400, mid: 984, high: 1500, src: "https://wow-forever.gg/auction-house/browse/trade-goods/enchanting/", conf: "estimate", note: "Soul Dust. Mid is the beta price." },
    "11137": { low: 600, mid: 1500, high: 3000, src: "https://wow-forever.gg/auction-house/browse/trade-goods/enchanting/", conf: "estimate", note: "Vision Dust. No beta price; set from Soul Dust's." },
    "11176": { low: 1000, mid: 2500, high: 5000, src: "https://wow-forever.gg/auction-house/browse/trade-goods/enchanting/", conf: "estimate", note: "Dream Dust. No beta price; set from Soul Dust's." }
  },

  yields: {
    // per = items per skin, by the skinned mob's level
    skinning: [
      { mobLevels: [5, 17], item: 2934, per: { low: 0.3, mid: 0.6, high: 1 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate", note: "Level band from the wiki; amount estimated." },
      { mobLevels: [5, 14], item: 2318, per: { low: 0.6, mid: 0.9, high: 1.2 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate" },
      { mobLevels: [15, 25], item: 2318, per: { low: 0.4, mid: 0.7, high: 1 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate" },
      { mobLevels: [15, 25], item: 2319, per: { low: 0.1, mid: 0.25, high: 0.5 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate" },
      { mobLevels: [10, 25], item: 783, per: { low: 0.02, mid: 0.05, high: 0.08 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate" },
      { mobLevels: [26, 27], item: 2318, per: { low: 0.5, mid: 0.71, high: 0.9 }, src: "https://us.forums.blizzard.com/en/wow/t/2375370/5", also: ["https://us.forums.blizzard.com/en/wow/t/2373079"], conf: "estimate", note: "Beta: 80 minutes on level-26 mobs gave 100 Light, 100 Medium and 10 hides, about 1.5 leather a skin." },
      { mobLevels: [26, 27], item: 2319, per: { low: 0.5, mid: 0.71, high: 0.9 }, src: "https://us.forums.blizzard.com/en/wow/t/2375370/5", conf: "estimate", note: "Same beta run." },
      { mobLevels: [26, 35], item: 4232, per: { low: 0.04, mid: 0.07, high: 0.1 }, src: "https://us.forums.blizzard.com/en/wow/t/2375370/5", conf: "estimate", note: "Same beta run: 10 hides from about 140 skins." },
      { mobLevels: [28, 38], item: 2319, per: { low: 0.5, mid: 0.8, high: 1.1 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate" },
      { mobLevels: [28, 35], item: 4234, per: { low: 0.1, mid: 0.3, high: 0.6 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate" },
      { mobLevels: [36, 46], item: 4234, per: { low: 0.5, mid: 0.8, high: 1.1 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate" },
      { mobLevels: [36, 45], item: 4235, per: { low: 0.03, mid: 0.06, high: 0.1 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate" },
      { mobLevels: [40, 46], item: 4304, per: { low: 0.2, mid: 0.5, high: 0.8 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate" },
      { mobLevels: [47, 58], item: 4304, per: { low: 0.7, mid: 1, high: 1.4 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate" },
      { mobLevels: [46, 55], item: 8169, per: { low: 0.03, mid: 0.06, high: 0.1 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate" },
      { mobLevels: [50, 54], item: 8170, per: { low: 0.2, mid: 0.5, high: 0.8 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate" },
      { mobLevels: [55, 60], item: 8170, per: { low: 0.8, mid: 1.2, high: 1.5 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate" },
      { mobLevels: [55, 60], item: 8171, per: { low: 0.03, mid: 0.06, high: 0.1 }, src: "https://warcraft.wiki.gg/wiki/Skinning", conf: "estimate" },
      { mobLevels: [52, 54], item: 15417, per: { low: 0.8, mid: 1, high: 1.5 }, src: "https://us.forums.blizzard.com/en/wow/t/2034861/166", conf: "estimate", note: "Devilsaurs only." },
      { mobLevels: [10, 25], item: 249427, per: { low: 0, mid: 0.0005, high: 0.01 }, src: "https://us.forums.blizzard.com/en/wow/t/2381919", also: ["https://us.forums.blizzard.com/en/wow/t/2379537"], conf: "beta", note: "Only while you're level 25 or lower. Early beta about 1 per 20-40 skins; after the Oct 8 patch about 1 per 2,000 (high here is 1 per 100). The Bountiful Harvest Legacy perk doubles it." },
      { mobLevels: [26, 45], item: 249428, per: { low: 0, mid: 0.0005, high: 0.01 }, src: "https://us.forums.blizzard.com/en/wow/t/2379537", conf: "estimate", note: "Assumes the tier-2 scarce leather works like tier 1, one tier up." }
    ],
    // per = items per humanoid kill, by the mob's level
    cloth: [
      { mobLevels: [5, 9], item: 2589, per: { low: 0.1, mid: 0.25, high: 0.5 }, src: "https://warcraft.wiki.gg/wiki/Linen_Cloth", conf: "estimate", note: "Linen drops from level 5-14 mobs; below the 10-14 peak the rate is estimated." },
      { mobLevels: [10, 14], item: 2589, per: { low: 0.33, mid: 0.5, high: 1 }, src: "https://warcraft.wiki.gg/wiki/Linen_Cloth", conf: "community", note: "1 per 1-3 kills at the 10-14 peak." },
      { mobLevels: [15, 16], item: 2592, per: { low: 0.1, mid: 0.2, high: 0.33 }, src: "https://warcraft.wiki.gg/wiki/Wool_Cloth", conf: "estimate" },
      { mobLevels: [17, 19], item: 2592, per: { low: 0.125, mid: 0.25, high: 0.5 }, src: "https://warcraft.wiki.gg/wiki/Wool_Cloth", also: ["https://us.forums.blizzard.com/en/wow/t/2368013"], conf: "community", note: "1 per 2-8 kills; a Forever tester got fewer than 40 Wool in a full level (17-18) on gnolls." },
      { mobLevels: [20, 23], item: 2592, per: { low: 0.25, mid: 0.5, high: 1 }, src: "https://warcraft.wiki.gg/wiki/Wool_Cloth", conf: "community", note: "The Wool peak: 1 per 1-4 kills." },
      { mobLevels: [24, 26], item: 2592, per: { low: 0.125, mid: 0.25, high: 0.5 }, src: "https://warcraft.wiki.gg/wiki/Wool_Cloth", conf: "community" },
      { mobLevels: [27, 36], item: 2592, per: { low: 0.05, mid: 0.12, high: 0.25 }, src: "https://warcraft.wiki.gg/wiki/Wool_Cloth", conf: "estimate" },
      { mobLevels: [24, 45], item: 4306, per: { low: 0.1, mid: 0.24, high: 0.41 }, src: "https://warcraft.wiki.gg/wiki/Silk_Cloth", conf: "estimate", note: "Stranglethorn Bloodscalps drop it 24% of the time and Stockade gnolls 41%; the level band is estimated." },
      { mobLevels: [35, 50], item: 4338, per: { low: 0.05, mid: 0.1, high: 0.2 }, src: "https://warcraft.wiki.gg/wiki/Mageweave_Cloth", conf: "estimate", note: "About 5% in Scarlet Monastery and 10% from Gordunni ogres; the level band is estimated." },
      { mobLevels: [51, 60], item: 14047, per: { low: 0.1, mid: 0.2, high: 0.34 }, src: "https://warcraft.wiki.gg/wiki/Runecloth", conf: "estimate", note: "Silithus Twilight Avengers drop it 34% of the time." }
    ]
  },

  rates: [
    { id: "boe-greens", label: "BoE greens you can't wear, sold on the auction house (on top of everything else)", perHour: { low: 2500, mid: 25000, high: 60000 }, unit: "copper", levels: [10, 40], src: "https://us.forums.blizzard.com/en/wow/t/2377364", also: ["https://us.forums.blizzard.com/en/wow/t/2380558/9"], conf: "estimate", note: "About 0.5-2 greens an hour of play at 5,000-30,000c each (beta level-10 greens sold for 20,000-30,000c; higher-level greens should sell for more, but the beta never measured them). Greens drop from any kill, so they add to every quest hour and every farm, and farming kills faster than questing. From 40 they go to the Mage." },
    { id: "leather-questing", label: "Leather from beasts you skin while questing", perHour: { low: 2000, mid: 6500, high: 13000 }, unit: "copper", levels: [10, 40], src: "https://us.forums.blizzard.com/en/wow/t/2375370/5", conf: "estimate", note: "About 20-40 skins an hour while questing, 1.5 leather a skin, at the estimates above." },
    { id: "cloth-questing", label: "Cloth from humanoids you kill while questing", perHour: { low: 500, mid: 2500, high: 6000 }, unit: "copper", levels: [10, 40], src: "https://warcraft.wiki.gg/wiki/Wool_Cloth", conf: "estimate", note: "About 30 humanoid kills an hour at the cloth rates above." },
    { id: "all-in-20-30", label: "Everything a level 20-30 beta character made per hour (quests, vendor, auction house)", perHour: { low: 30000, mid: 65000, high: 100000 }, unit: "copper", levels: [20, 30], src: "https://lfcarry.com/guides/wow-forever-gold-economy", conf: "estimate", note: "LFCarry sells gold, so treat this as a marketing number." },
    { id: "all-in-60", label: "Launch guesses for a level 60's gold per hour", perHour: { low: 200000, mid: 400000, high: 600000 }, unit: "copper", levels: [60, 60], src: "https://lfcarry.com/guides/wow-forever-gold-economy", conf: "estimate", note: "Nobody had measured a Forever 60 when this was written." },
    { id: "kills-farming", label: "Kills an hour farming beasts at your level (Hunter and pet)", perHour: { low: 80, mid: 105, high: 130 }, unit: "kills", levels: [10, 60], src: "https://us.forums.blizzard.com/en/wow/t/2375370/5", conf: "estimate", note: "The beta's 80-minute run on level-26 mobs: about 210 leather, so about 140 skins." },
    { id: "kills-overleveled", label: "Kills an hour on mobs well below your level", perHour: { low: 150, mid: 200, high: 240 }, unit: "kills", levels: [20, 60], src: "https://www.warcrafttavern.com/wow-classic/guides/gold/", conf: "community", note: "About 15 seconds a kill." },
    { id: "leather-farm-26", label: "Leather an hour farming level-26 beasts", perHour: { low: 120, mid: 150, high: 180 }, unit: "leather", levels: [24, 30], farm: "wetlands-raptors", src: "https://us.forums.blizzard.com/en/wow/t/2375370/5", conf: "beta", note: "Plus about 8 hides an hour." },
    { id: "devilsaur-skins", label: "Devilsaurs skinned an hour", perHour: { low: 15, mid: 22, high: 30 }, unit: "skins", levels: [58, 60], farm: "ungoro-devilsaurs", src: "https://us.forums.blizzard.com/en/wow/t/2034861/166", conf: "community" },
    { id: "rugged-farm", label: "Rugged Leather an hour at 60", perHour: { low: 30, mid: 40, high: 50 }, unit: "leather", levels: [56, 60], farm: "epl-plaguebats", src: "https://us.forums.blizzard.com/en/wow/t/532586/7", conf: "community" },
    { id: "witherbark-beta", label: "Herbalism at Witherbark Village (skill 160, 5/5 Bountiful Harvest), all in, at beta prices", perHour: { low: 450000, mid: 450000, high: 450000 }, unit: "copper", levels: [30, 40], farm: "witherbark-herbs", src: "https://conquestcapped.com/guides/wow-forever/wow-forever-solo-farming/", conf: "beta", note: "One beta report, made while the level-30 cap kept higher herbs scarce." },
    { id: "nightbane-beta", label: "Frost Mage AoE at the Nightbane camp, all in, at beta prices", perHour: { low: 100000, mid: 100000, high: 100000 }, unit: "copper", levels: [29, 31], farm: "duskwood-nightbane-aoe", src: "https://conquestcapped.com/guides/wow-forever/wow-forever-solo-farming/", conf: "beta" },
    { id: "rol-beta", label: "Protection Warrior Ruins of Lordaeron runs, all in, at beta prices", perHour: { low: 110000, mid: 155000, high: 200000 }, unit: "copper", levels: [30, 30], farm: "rol-warrior-runs", src: "https://conquestcapped.com/guides/wow-forever/wow-forever-solo-farming/", conf: "beta" },
    { id: "smgy-beta", label: "Warlock Scarlet Monastery Graveyard, all in, at beta prices", perHour: { low: 80000, mid: 80000, high: 80000 }, unit: "copper", levels: [30, 30], farm: "sm-graveyard-warlock", src: "https://conquestcapped.com/guides/wow-forever/wow-forever-solo-farming/", conf: "beta" },
    { id: "baeldun-beta", label: "Mining at Bael'dun Digsite, all in, at beta prices", perHour: { low: 75000, mid: 75000, high: 75000 }, unit: "copper", levels: [22, 24], farm: "baeldun-mining", src: "https://conquestcapped.com/guides/wow-forever/wow-forever-solo-farming/", conf: "beta" },
    { id: "devilsaur-anniversary", label: "Devilsaur skinning at 60, all in, on Anniversary realms (2024)", perHour: { low: 2000000, mid: 2000000, high: 2000000 }, unit: "copper", levels: [60, 60], farm: "ungoro-devilsaurs", src: "https://us.forums.blizzard.com/en/wow/t/322586", conf: "community", note: "200+ g an hour on a mature server; untested on Forever." },
    { id: "brd-pickpocket-classic", label: "Rogue pick-pocketing Blackrock Depths at 60, all in (Classic 2019)", perHour: { low: 300000, mid: 400000, high: 500000 }, unit: "copper", levels: [60, 60], farm: "brd-pickpocket", src: "https://us.forums.blizzard.com/en/wow/t/525505/149", conf: "community" },
    { id: "zf-mage-anniversary", label: "Mage AoE in Zul'Farrak at 60, all in (Anniversary 2025)", perHour: { low: 500000, mid: 500000, high: 500000 }, unit: "copper", levels: [60, 60], farm: "zf-mage-aoe", src: "https://us.forums.blizzard.com/en/wow/t/2039152/7", conf: "community" }
  ],

  goals: [
    { id: "train-journeyman", level: 10, label: "Journeyman training in each profession you use (two primaries, plus Cooking, First Aid and Fishing)", cost: { low: 1000, mid: 2000, high: 2500 }, chars: "all", src: "https://us.forums.blizzard.com/en/wow/t/260294/3", conf: "community", note: "5s a profession in Classic; Forever's prices aren't confirmed." },
    { id: "bags-main", level: 15, label: "Four bags for the main (8-slot Woolen Bags or better)", cost: { low: 6800, mid: 40800, high: 74800 }, chars: ["main"], src: "https://wow-forever.gg/auction-house/browse/container/", conf: "beta", note: "Beta prices: Woolen Bag (8 slots) 1,700c, Heavy Brown Bag (10 slots) 18,700c. Mid is two of each. The Mage makes bags for the account later." },
    { id: "train-expert", level: 20, label: "Expert training in each profession you use", cost: { low: 10000, mid: 20000, high: 25000 }, chars: "all", src: "https://us.forums.blizzard.com/en/wow/t/260294/3", conf: "community", note: "50s a profession in Classic." },
    { id: "bank-slots", level: 20, label: "The first two bank bag slots, so your keep list has a home", cost: { low: 1000, mid: 11000, high: 11000 }, chars: ["main"], src: "https://wago.tools/db2/BankBagSlotPrices?build=1.60.1.70707", conf: "game", note: "Slots cost 10s, 1g, 10g, 25g and up in the client. Bags to fill them are extra." },
    { id: "class-training-30", level: 30, label: "Class training from level 1 to 30", cost: { low: 100000, mid: 140000, high: 200000 }, chars: "all", src: "https://us.forums.blizzard.com/en/wow/t/2379386/14", also: ["https://us.forums.blizzard.com/en/wow/t/2379386/1", "https://us.forums.blizzard.com/en/wow/t/2370810/11"], conf: "estimate", note: "A beta Warrior had paid about 14g by 30; spells cost about 90s each between 20 and 30." },
    { id: "train-artisan", level: 35, label: "Artisan training in each profession you use", cost: { low: 100000, mid: 200000, high: 250000 }, chars: "all", src: "https://us.forums.blizzard.com/en/wow/t/260294/3", conf: "community", note: "5g a profession in Classic." },
    { id: "riding-40", level: 40, label: "Apprentice Riding and your first mount", cost: { low: 900000, mid: 1000000, high: 1000000 }, chars: "all", src: "https://www.method.gg/wow-forever/how-to-get-a-mount-in-wow-forever-cost-requirement-and-mount-options", also: ["https://us.forums.blizzard.com/en/wow/t/2393221/3", "https://us.forums.blizzard.com/en/wow/t/287540"], conf: "community", note: "100g including the mount; Honored with your home faction takes 10% off. Paladins and Warlocks get a free class mount from a quest, so check at the trainer whether the riding skill still costs gold. In Classic 2019 players reached 40 with about 100g only by vendoring everything." },
    { id: "dual-spec-40", level: 40, label: "Dual specialization (after riding)", cost: { low: 100000, mid: 100000, high: 100000 }, chars: "all", src: "https://warcraft.wiki.gg/wiki/Patch_1.60.1", conf: "community", note: "10g at a class trainer from level 40." },
    { id: "class-training-60", level: 60, label: "Class training from 30 to 60 (paid as you level)", cost: { low: 1300000, mid: 1700000, high: 2350000 }, chars: "all", src: "https://www.dual-boxing.com/threads/22132-Total-gold-for-60-levels-of-skills", conf: "estimate", note: "Estimates for all of 1-60 run 150-250g; this is that minus the first 30 levels." },
    { id: "raid-prep-60", level: 60, label: "Raid prep before Dec 9: repairs and consumables the alts can't make yet", cost: { low: 200000, mid: 500000, high: 1000000 }, chars: ["main"], src: "https://warcraft.wiki.gg/wiki/Durability", also: ["https://us.forums.blizzard.com/en/wow/t/2362573"], conf: "estimate", note: "Each death costs 10% durability on what you wear; repairing a broken set of leather cost 70s on the beta." },
    { id: "epic-riding-60", level: 60, label: "Journeyman Riding and an epic mount", cost: { low: 9000000, mid: 12000000, high: 12000000 }, chars: ["main"], src: "https://www.method.gg/wow-forever/how-to-get-a-mount-in-wow-forever-cost-requirement-and-mount-options", conf: "community", note: "Method says 1,000g for the skill plus 200g for the mount; original Classic charged 1,000g for both (low assumes that, less Honored's 10%). One source, written before anyone reached 40 in Forever." }
  ],

  farms: [
    {
      id: "loch-modan-beasts", label: "Loch Modan beasts", where: "Loch Modan: boars, bears and crocolisks around the loch south of Thelsamar", levels: [15, 20],
      who: ["main", "druid", "rogue", "shaman"], ruleset: "both",
      outputs: [{ item: 2318, perHour: { low: 32, mid: 74, high: 130 } }, { item: 2319, perHour: { low: 8, mid: 26, high: 65 } }, { item: 2934, perHour: { low: 0, mid: 15, high: 40 } }, { item: 783, perHour: { low: 2, mid: 5, high: 10 } }, { item: 249427, perHour: { low: 0, mid: 0.05, high: 1.3 } }],
      how: "Send your pet at one beast at a time and skin every corpse as you walk the shore. Skin other players' kills too: a non-skinner's kill is open to anyone, but a skinner's kill only to that skinner.",
      notes: "Skinning 75 to 125 here, on the route's second Loch Modan pass (16-18). Greens drop on top of these outputs. PvP: medium danger: only the Alliance has flight paths, but Horde groups heading for the Hall of Thanes cross Loch Modan. Normal: safe unless you turn PvP on.",
      src: "https://warcraft.wiki.gg/wiki/Skinning", also: ["https://us.forums.blizzard.com/en/wow/t/2367889/16"], conf: "estimate"
    },
    {
      id: "darkshore-beasts", label: "Darkshore beasts", where: "Darkshore: Moonstalkers and Rabid Thistle Bears south of Ameth'Aran", levels: [17, 20],
      who: ["main", "druid"], ruleset: "both",
      outputs: [{ item: 2318, perHour: { low: 32, mid: 74, high: 130 } }, { item: 2319, perHour: { low: 8, mid: 26, high: 65 } }, { item: 2934, perHour: { low: 0, mid: 10, high: 30 } }, { item: 783, perHour: { low: 2, mid: 5, high: 10 } }, { item: 249427, perHour: { low: 0, mid: 0.05, high: 1.3 } }],
      how: "The route's second Darkshore pass already sends you after Moonstalkers and Rabid Thistle Bears. Clear the extras in a loop and skin everything.",
      notes: "Greens drop on top of these outputs. PvP: low danger (only the Alliance has flight paths here), the lowest-danger skinning on the PvP route, but Horde players can still walk in. Normal: safe unless you turn PvP on.",
      src: "https://warcraft.wiki.gg/wiki/Skinning", also: ["https://wago.tools/db2/TaxiNodes?build=1.60.1.70707"], conf: "estimate"
    },
    {
      id: "redridge-gnolls", label: "Redridge humanoids (Wool and greens)", where: "Redridge Mountains: the Blackrock orcs at Render's Camp and Stonewatch, and the gnolls west of Lakeshire", levels: [20, 26],
      who: ["main", "rogue", "warrior"], ruleset: "both",
      outputs: [{ item: 2592, perHour: { low: 12, mid: 37, high: 90 } }, { item: 4306, perHour: { low: 0, mid: 5, high: 20 } }],
      how: "Humanoids drop cloth, not leather, so this is a cloth-and-greens stop. Kill on-level orcs and gnolls between quests; vendor the grays.",
      notes: "Wool peaks on level 20-23 humanoids (1 per 1-4 kills). 20 Wool fills a Journeyman Textiles crate (10 Merchant's Favor in the beta). Greens drop on top. PvP: low danger (only the Alliance has flight paths here), but Horde players can still walk in. Normal: safe unless you turn PvP on.",
      src: "https://warcraft.wiki.gg/wiki/Wool_Cloth", also: ["https://us.forums.blizzard.com/en/wow/t/2364225"], conf: "estimate"
    },
    {
      id: "ashenvale-beasts", label: "Ashenvale beasts", where: "Ashenvale: bears, wolves and spiders between Astranaar and the Zoram Strand", levels: [20, 28],
      who: ["main", "druid", "rogue", "shaman"], ruleset: "both",
      outputs: [{ item: 2318, perHour: { low: 35, mid: 65, high: 100 } }, { item: 2319, perHour: { low: 15, mid: 40, high: 80 } }, { item: 783, perHour: { low: 2, mid: 5, high: 8 } }, { item: 4232, perHour: { low: 0, mid: 3, high: 8 } }, { item: 249427, perHour: { low: 0, mid: 0.05, high: 1.3 } }],
      how: "Pull beasts one at a time along the road and the lakes; skin every corpse.",
      notes: "Ashenvale was a good beta skinning zone. Pristine Leather only drops while you're level 25 or lower. Greens drop on top. PvP: high danger: Astranaar against Zoram'gar and Splintertree. Normal: safe unless you turn PvP on.",
      src: "https://us.forums.blizzard.com/en/wow/t/2375370/18", also: ["https://us.forums.blizzard.com/en/wow/t/2379537"], conf: "estimate"
    },
    {
      id: "wetlands-raptors", label: "Wetlands raptors", where: "Wetlands: the raptors around Whelgar's Excavation", levels: [25, 31],
      who: ["main", "druid", "rogue", "shaman"], ruleset: "both",
      outputs: [{ item: 2318, perHour: { low: 60, mid: 75, high: 90 } }, { item: 2319, perHour: { low: 60, mid: 75, high: 90 } }, { item: 4232, perHour: { low: 5, mid: 8, high: 10 } }],
      how: "Clear the raptors in a loop and skin as you go. The beta's measured farm on level-26 beasts gave about 150 leather and 8 hides an hour.",
      notes: "The output rates are the beta's measured farm on level-26 beasts (the post doesn't name the zone); these raptors are that level. Greens drop on top. PvP: medium danger: only the Alliance has flight paths, but Horde groups headed for the Excavation Site come through the Wetlands. Normal: safe unless you turn PvP on.",
      src: "https://us.forums.blizzard.com/en/wow/t/2375370/5", also: ["https://us.forums.blizzard.com/en/wow/t/2373079"], conf: "estimate"
    },
    {
      id: "stv-beasts", label: "Stranglethorn panthers, tigers and raptors", where: "Stranglethorn Vale: the Nesingwary hunting grounds north of the Rebel Camp", levels: [30, 38],
      who: ["main", "druid", "rogue", "shaman"], ruleset: "pve",
      outputs: [{ item: 2319, perHour: { low: 40, mid: 80, high: 140 } }, { item: 4234, perHour: { low: 8, mid: 30, high: 75 } }, { item: 4232, perHour: { low: 3, mid: 7, high: 13 } }],
      how: "The Nesingwary quests send you after these panthers, tigers and raptors anyway. Skin all of them.",
      notes: "Normal only. On PvP, Stranglethorn is very high danger (Booty Bay is shared and the Horde also has Grom'gol), so the PvP plan farms elsewhere. On Normal it's a normal stop: safe unless you turn PvP on. Greens drop on top.",
      src: "https://warcraft.wiki.gg/wiki/Skinning", also: ["https://wago.tools/db2/TaxiNodes?build=1.60.1.70707"], conf: "estimate"
    },
    {
      id: "dustwallow-crocs", label: "Dustwallow Marsh beasts", where: "Dustwallow Marsh: crocolisks, raptors and spiders in the swamp west of Theramore", levels: [35, 42],
      who: ["main", "druid", "rogue", "shaman"], ruleset: "both",
      outputs: [{ item: 4234, perHour: { low: 40, mid: 84, high: 140 } }, { item: 2319, perHour: { low: 10, mid: 25, high: 50 } }, { item: 4304, perHour: { low: 0, mid: 15, high: 50 } }, { item: 4235, perHour: { low: 2, mid: 6, high: 13 } }],
      how: "Hearth to Theramore (the route sets it at 38) and work outward; skin everything.",
      notes: "On the 38-39 backup route. Heavy Leather sells in volume: the riding push. Greens drop on top. PvP: high danger: Theramore against Brackenwall. Every zone on the PvP route past level 31 has Horde traffic; this one is high, not very high. Normal: safe unless you turn PvP on.",
      src: "https://warcraft.wiki.gg/wiki/Skinning", also: ["https://wago.tools/db2/TaxiNodes?build=1.60.1.70707"], conf: "estimate"
    },
    {
      id: "swamp-jaguars", label: "Swamp of Sorrows jaguars", where: "Swamp of Sorrows: the jaguars and other beasts around the Misty Valley", levels: [37, 44],
      who: ["main", "druid", "rogue", "shaman"], ruleset: "pve",
      outputs: [{ item: 4234, perHour: { low: 40, mid: 84, high: 140 } }, { item: 4304, perHour: { low: 5, mid: 25, high: 70 } }, { item: 4235, perHour: { low: 2, mid: 6, high: 13 } }],
      how: "Jaguars from level 37 give Heavy Leather. Pull one at a time; they hit hard.",
      notes: "Normal only. On PvP the swamp is very high danger (the only flight path is the Horde's Stonard). Next to the 41-44 backup route. Greens drop on top.",
      src: "https://www.warcrafttavern.com/wow-classic/guides/gold/", also: ["https://warcraft.wiki.gg/wiki/Skinning"], conf: "estimate"
    },
    {
      id: "feralas-yetis", label: "Feralas yetis", where: "Feralas: the yetis and bears in the hills (the plan's skinning spot for 43-46)", levels: [42, 48],
      who: ["main", "druid", "rogue", "shaman"], ruleset: "both",
      outputs: [{ item: 4304, perHour: { low: 32, mid: 79, high: 140 } }, { item: 4234, perHour: { low: 20, mid: 50, high: 100 } }, { item: 8169, perHour: { low: 2, mid: 6, high: 13 } }, { item: 249428, perHour: { low: 0, mid: 0.05, high: 1.3 } }],
      how: "Hearth in Feralas (the route sets it at 44). Skin every yeti and bear.",
      notes: "On the route at 44-45. Thick Leather for Leatherworking 190-225. Greens drop on top. PvP: high danger: Feathermoon and Thalanaar against Camp Mojache. Normal: safe unless you turn PvP on.",
      src: "https://warcraft.wiki.gg/wiki/Skinning", also: ["https://wago.tools/db2/TaxiNodes?build=1.60.1.70707"], conf: "estimate"
    },
    {
      id: "ungoro-beasts", label: "Un'Goro Diemetradons and Pterrordax", where: "Un'Goro Crater: Diemetradons and Pterrordax across the crater", levels: [48, 56],
      who: ["main", "druid", "rogue", "shaman"], ruleset: "both",
      outputs: [{ item: 4304, perHour: { low: 56, mid: 105, high: 180 } }, { item: 8170, perHour: { low: 16, mid: 52, high: 104 } }, { item: 8169, perHour: { low: 2, mid: 6, high: 13 } }],
      how: "Skin every Diemetradon and Pterrordax on the way through the crater quests. Stay clear of the elite Devilsaurs until 60.",
      notes: "On the route at 49-51. Thick and the first Rugged Leather. PvP: high danger: Marshal's Refuge is shared. Normal: safe unless you turn PvP on.",
      src: "https://warcraft.wiki.gg/wiki/Skinning", also: ["https://wago.tools/db2/TaxiNodes?build=1.60.1.70707"], conf: "estimate"
    },
    {
      id: "ungoro-devilsaurs", label: "Devilsaurs (level 60)", where: "Un'Goro Crater: the Devilsaurs that roam the crater floor", levels: [58, 60],
      who: ["main"], ruleset: "both",
      outputs: [{ item: 15417, perHour: { low: 12, mid: 22, high: 45 } }],
      how: "Devilsaurs are elites. Your pet holds one while you shoot; trap and back off if the pet drops. Skin every one.",
      notes: "The best-known Hunter farm: 200+ g an hour on Anniversary realms at mature prices; untested on Forever. PvP: high danger, and devilsaurs were among the most fought-over farms on PvP realms. Normal: safe unless you turn PvP on, but other players compete for the spawns.",
      src: "https://us.forums.blizzard.com/en/wow/t/2034861/166", also: ["https://us.forums.blizzard.com/en/wow/t/322586"], conf: "estimate"
    },
    {
      id: "epl-plaguebats", label: "Eastern Plaguelands bats", where: "Eastern Plaguelands: the Plaguebats around the Plaguewood", levels: [55, 60],
      who: ["main", "druid", "rogue", "shaman"], ruleset: "both",
      outputs: [{ item: 8170, perHour: { low: 30, mid: 40, high: 50 } }, { item: 8171, perHour: { low: 1, mid: 3, high: 6 } }, { item: 249429, perHour: { low: 0, mid: 0.05, high: 0.5 } }],
      how: "Bats come in loose groups; pull two at a time once you're 60.",
      notes: "About 40 Rugged Leather an hour at 60 on past servers. PvP: high danger: Light's Hope and the towers are shared. Normal: safe unless you turn PvP on.",
      src: "https://us.forums.blizzard.com/en/wow/t/532586/7", also: ["https://www.warcrafttavern.com/forever/guides/dire-maul-east/"], conf: "estimate"
    },
    {
      id: "duskwood-nightbane-aoe", label: "Nightbane worgen camp (Frost Mage AoE)", where: "Duskwood: the Nightbane worgen camps", levels: [29, 31],
      who: ["mage"], ruleset: "both",
      outputs: [{ item: 2592, perHour: { low: 12, mid: 35, high: 100 } }, { item: 4306, perHour: { low: 15, mid: 60, high: 140 } }],
      how: "Wand-pull 4-8 worgen, gather them, then Frost Nova and Blizzard. Improved Blizzard's slow was cut to 40% in the beta, so don't overpull.",
      notes: "Beta mages reported about 10g an hour here: coin, vendor items, greens and cloth at beta prices. The outputs above are only the cloth, at launch estimates. PvP: low danger (only the Alliance has flight paths here), but Horde players can still walk in. Normal: safe unless you turn PvP on.",
      src: "https://conquestcapped.com/guides/wow-forever/wow-forever-solo-farming/", conf: "estimate"
    },
    {
      id: "zf-mage-aoe", label: "Zul'Farrak trash (Mage AoE at 60)", where: "Tanaris: Zul'Farrak, the troll trash", levels: [58, 60],
      who: ["mage"], ruleset: "both",
      outputs: [{ item: 4338, perHour: { low: 10, mid: 30, high: 80 } }, { item: 4306, perHour: { low: 0, mid: 15, high: 50 } }],
      how: "Gather troll packs and AoE them down; loot and vendor between runs.",
      notes: "Anniversary mages reported about 50g an hour (mostly coin, vendor items and greens); untested on Forever, where AoE was trimmed and instance limits aren't published. PvP: Tanaris is high danger (Gadgetzan is shared); inside the dungeon other players can't reach you.",
      src: "https://us.forums.blizzard.com/en/wow/t/2039152/7", conf: "estimate"
    },
    {
      id: "witherbark-herbs", label: "Witherbark Village herbs", where: "Arathi Highlands: the hills around Witherbark Village in the southeast", levels: [30, 40],
      who: ["druid", "lock", "warrior", "shaman"], ruleset: "both",
      outputs: [{ item: 3357, perHour: { low: 10, mid: 25, high: 50 } }, { item: 3356, perHour: { low: 10, mid: 20, high: 40 } }, { item: 3818, perHour: { low: 5, mid: 15, high: 30 } }, { item: 3821, perHour: { low: 5, mid: 15, high: 30 } }, { item: 3358, perHour: { low: 3, mid: 10, high: 20 } }],
      how: "Ride a loop around the village and the hills; nodes take several hits. Herbalism 160 or more.",
      notes: "Beta herbalists with skill 160 and 5/5 Bountiful Harvest reported about 45g an hour here, at beta prices, while the level-30 cap kept these herbs scarce. At launch estimates the herbs above come to much less. PvP: high danger: Refuge Pointe against Hammerfall, and Horde Excavation Site groups set out from Hammerfall. Normal: safe unless you turn PvP on.",
      src: "https://conquestcapped.com/guides/wow-forever/wow-forever-solo-farming/", also: ["https://us.forums.blizzard.com/en/wow/t/2356020"], conf: "estimate"
    },
    {
      id: "baeldun-mining", label: "Bael'dun Digsite ore", where: "The Barrens (south): Bael'dun Digsite", levels: [22, 26],
      who: ["pala", "priest", "rogue", "warrior"], ruleset: "pve",
      outputs: [{ item: 2771, perHour: { low: 20, mid: 45, high: 90 } }, { item: 2770, perHour: { low: 5, mid: 15, high: 30 } }, { item: 2775, perHour: { low: 0, mid: 3, high: 8 } }, { item: 2836, perHour: { low: 10, mid: 25, high: 50 } }, { item: 249391, perHour: { low: 0, mid: 1, high: 3 } }],
      how: "Mine every vein in and around the digsite; the dwarves there drop coin too.",
      notes: "Beta miners reported about 7.5g an hour at 22-24, at beta prices. Pyrite only drops while you're level 25 or lower. Normal only: on PvP the Barrens is high danger (Ratchet is shared; the Crossroads and Camp Taurajo are Horde), deep in Horde country.",
      src: "https://conquestcapped.com/guides/wow-forever/wow-forever-solo-farming/", also: ["https://us.forums.blizzard.com/en/wow/t/2375370/19"], conf: "estimate"
    },
    {
      id: "wetlands-mining", label: "Wetlands Tin cave", where: "Wetlands: the cave with Tin and Incendicite veins (the account plan's best Tin spot)", levels: [20, 30],
      who: ["pala", "priest", "rogue", "warrior"], ruleset: "both",
      outputs: [{ item: 2771, perHour: { low: 20, mid: 45, high: 90 } }, { item: 2775, perHour: { low: 0, mid: 3, high: 8 } }, { item: 2836, perHour: { low: 10, mid: 25, high: 50 } }, { item: 249391, perHour: { low: 0, mid: 1, high: 3 } }],
      how: "Clear the cave in a loop; veins respawn while you work.",
      notes: "Pyrite only drops while you're level 25 or lower (5/5 Bountiful Harvest gave a beta miner 17 Pyrite from skill 0 to 100). PvP: medium danger: only the Alliance has flight paths, but Horde Excavation Site groups come through the Wetlands. Normal: safe unless you turn PvP on.",
      src: "https://us.forums.blizzard.com/en/wow/t/2375370/19", conf: "estimate"
    },
    {
      id: "rol-warrior-runs", label: "Ruins of Lordaeron runs (Protection Warrior)", where: "Tirisfal Glades: Ruins of Lordaeron, in 10-minute runs", levels: [28, 32],
      who: ["warrior"], ruleset: "pve",
      outputs: [{ item: 2592, perHour: { low: 10, mid: 25, high: 50 } }, { item: 4306, perHour: { low: 10, mid: 25, high: 50 } }],
      how: "Gather trash with Protection's threat and AoE, clear, reset, repeat. About 6 runs an hour.",
      notes: "Beta Protection Warriors at 30 reported 11-20g an hour (coin, greens and cloth, at beta prices); the outputs above are only the cloth. Normal only: the trip crosses Horde Silverpine and Tirisfal, very high danger on PvP.",
      src: "https://conquestcapped.com/guides/wow-forever/wow-forever-solo-farming/", conf: "estimate"
    },
    {
      id: "sm-graveyard-warlock", label: "Scarlet Monastery Graveyard (Warlock)", where: "Tirisfal Glades: Scarlet Monastery, Graveyard wing", levels: [28, 34],
      who: ["lock"], ruleset: "pve",
      outputs: [{ item: 4306, perHour: { low: 10, mid: 20, high: 40 } }, { item: 2592, perHour: { low: 5, mid: 15, high: 30 } }],
      how: "DoT and drain-tank the Graveyard packs with your demon; reset and repeat.",
      notes: "Beta Warlocks at 30 reported about 8g an hour (coin, greens and cloth, at beta prices). Normal only: Tirisfal is the Horde's home zone, very high danger on PvP.",
      src: "https://conquestcapped.com/guides/wow-forever/wow-forever-solo-farming/", conf: "estimate"
    },
    {
      id: "brd-pickpocket", label: "Blackrock Depths pick-pocketing (Rogue at 60)", where: "Blackrock Mountain: Blackrock Depths", levels: [58, 60],
      who: ["rogue"], ruleset: "both",
      outputs: [{ item: 14047, perHour: { low: 15, mid: 30, high: 60 } }],
      how: "Stealth through, Pick Pocket every Dark Iron, open the lockboxes, and kill only what blocks the path.",
      notes: "Classic rogues reported 30-50g an hour, mostly pick-pocketed coin and lockboxes, which aren't in the outputs above. PvP: Blackrock Mountain sits between Burning Steppes (very high danger) and Searing Gorge (high); inside the dungeon other players can't reach you. Normal: safe unless you turn PvP on.",
      src: "https://us.forums.blizzard.com/en/wow/t/525505/149", also: ["https://www.warcrafttavern.com/wow-classic/guides/saving-and-making-gold-for-your-mount/"], conf: "estimate"
    },
    {
      id: "highland-herbs-60", label: "Level 55-60 herbs", where: "Felwood (Gromsblood), Winterspring (Mountain Silversage, Icecap), Eastern Plaguelands (Plaguebloom), Felwood and Azshara (Dreamfoil), Silithus (Black Lotus)", levels: [55, 60],
      who: ["druid", "lock", "warrior", "shaman"], ruleset: "both",
      outputs: [{ item: 13463, perHour: { low: 5, mid: 15, high: 30 } }, { item: 13465, perHour: { low: 5, mid: 12, high: 25 } }, { item: 13466, perHour: { low: 3, mid: 10, high: 20 } }, { item: 8846, perHour: { low: 3, mid: 10, high: 20 } }, { item: 13467, perHour: { low: 2, mid: 6, high: 15 } }, { item: 13468, perHour: { low: 0, mid: 0.3, high: 1 } }, { item: 249274, perHour: { low: 0, mid: 0.05, high: 0.5 } }],
      how: "Pick one zone a session and fly a loop. A Druid gathers from instant Travel Form and can Prowl to nodes.",
      notes: "PvP: high danger in all of them (each has shared or contested flight paths). Normal: safe unless you turn PvP on.",
      src: "https://www.warcrafttavern.com/wow-classic/guides/gold/", also: ["https://wago.tools/db2/TaxiNodes?build=1.60.1.70707"], conf: "estimate"
    },
    {
      id: "thorium-mining-60", label: "Thorium at 50-60", where: "Un'Goro Crater, Burning Steppes, Winterspring and the Eastern Plaguelands (the plan's Thorium zones)", levels: [50, 60],
      who: ["pala", "priest", "rogue", "warrior"], ruleset: "both",
      outputs: [{ item: 10620, perHour: { low: 30, mid: 60, high: 110 } }, { item: 12365, perHour: { low: 10, mid: 25, high: 50 } }, { item: 249426, perHour: { low: 0, mid: 0.05, high: 0.5 } }],
      how: "Fly a loop of the zone's veins; Un'Goro's crater walls are dense with them.",
      notes: "PvP: Burning Steppes is very high danger; Un'Goro, Winterspring and the Eastern Plaguelands are high. Normal: safe unless you turn PvP on.",
      src: "https://us.forums.blizzard.com/en/wow/t/2356020", also: ["https://wago.tools/db2/TaxiNodes?build=1.60.1.70707"], conf: "estimate"
    }
  ],

  sessions: {
    pvp: [
      { level: 19, minutes: 20, farm: "darkshore-beasts", why: "On the route's second Darkshore pass. Darkshore has low danger on PvP (only the Alliance has flight paths), the lowest the route offers, but Horde players can still walk in. Skinning toward 125 and Light Leather for your keep list." },
      { level: 22, minutes: 25, farm: "redridge-gnolls", why: "Wool peaks on level 20-23 humanoids: 20 Wool fills a Journeyman Textiles crate (10 Merchant's Favor, plus 50 for your first turn-in), and every kill can drop a green, the best early money. Redridge has low danger on PvP." },
      { level: 29, minutes: 30, farm: "wetlands-raptors", why: "The beta's best measured leather farm, about 150 leather and 8 hides an hour on level-26 beasts, and you're in the Wetlands at 29-30 anyway. Medium danger on PvP: watch for Horde groups headed to the Excavation Site." },
      { level: 38, minutes: 30, farm: "dustwallow-crocs", why: "The last push for riding at 40: Heavy Leather sells in volume. On the 38-39 backup route. High danger on PvP (Theramore against Brackenwall): past level 31 every zone has Horde traffic, and this one is high, not very high." },
      { level: 45, minutes: 25, farm: "feralas-yetis", why: "Thick Leather for Leatherworking 190-225 (keep about 175). On the route at 44-45. High danger on PvP: Feathermoon and Thalanaar against Camp Mojache." },
      { level: 52, minutes: 30, farm: "ungoro-beasts", why: "Thick and the first Rugged Leather; Leatherworking 225-300 needs about 645 Rugged (derived). On the route at 49-51. High danger on PvP: Marshal's Refuge is shared." }
    ],
    pve: [
      { level: 17, minutes: 20, farm: "loch-modan-beasts", why: "On the route's second Loch Modan pass (16-18): Skinning 75 to 125 and Light Leather for the keep list. On Normal no one can attack you unless you turn PvP on." },
      { level: 24, minutes: 25, farm: "ashenvale-beasts", why: "Ashenvale was a good beta skinning zone, and at 24 you still get Pristine Leather (it only drops while you're 25 or lower, and sold for about 60s to 2g in the beta). On the route at 23-24; safe on Normal." },
      { level: 29, minutes: 30, farm: "wetlands-raptors", why: "The beta's best measured leather farm, about 150 leather and 8 hides an hour on level-26 beasts. On the route at 29-30, and safe on Normal unless you turn PvP on." },
      { level: 33, minutes: 25, farm: "stv-beasts", why: "The Nesingwary hunt sends you to these panthers and tigers anyway: skin them all. On Normal, Stranglethorn is a normal stop and safe; on PvP it's the most contested zone on the route." },
      { level: 39, minutes: 30, farm: "swamp-jaguars", why: "Heavy Leather for the riding push at 40, next to the 41-44 backup route. The Horde-only flight path doesn't matter on Normal: no one can attack you unless you turn PvP on." },
      { level: 60, minutes: 30, farm: "ungoro-devilsaurs", why: "The Hunter's best-known level-60 farm: Devilsaur Leather made 200+ g an hour on Anniversary realms (mature prices; untested on Forever). Raid-prep money before Dec 9. Safe on Normal unless you turn PvP on, but other players still compete for the spawns." }
    ]
  },

  // Text lists, shown as written (app.js joins them). Item-level data is keyed by ID in estimates, farms and keep.
  // byLevel bands don't overlap: the app shows the first band that holds the character's level.
  roles: {
    pvp: {
      main: {
        job: "Skins everything on the route and levels Leatherworking for the account. Sells BoE greens and surplus leather to buy riding at 40, then mails cloth and greens to the Mage.",
        gathers: ["Leather from every beast: Light, Medium, Heavy, Thick, then Rugged", "Hides, and scarce Pristine Leather while 25 or lower", "Cloth from humanoids", "Devilsaur Leather at 60"],
        crafts: ["Armor kits and leather gear for Leatherworking skill", "Agility leather upgrades for yourself", "Camp Tent (Leatherworking 20)"],
        sells: ["BoE greens you can't wear (until 40)", "Hides and scarce materials", "Leather above the keep list, at 3 times vendor or more", "Cloth until 40, at 3 times vendor or more"],
        keeps: ["Leather for the next Leatherworking step (the keep list)", "From 40: cloth and greens for the Mage"],
        byLevel: [
          { levels: [1, 12], do: "Skin every beast you kill (Skinning to 75 in Northshire and Elwynn). Vendor every gray; list every BoE green." },
          { levels: [13, 17], do: "Journeyman training at 10, then bags. Skin on the Loch Modan pass (16-18).", farm: "loch-modan-beasts" },
          { levels: [18, 19], do: "Skin on the second Darkshore pass: the lowest-danger skinning on the PvP route.", farm: "darkshore-beasts" },
          { levels: [20, 25], do: "Expert training at 20. Fill a Journeyman Textiles crate with 20 Wool for Merchant's Favor, and list every green.", farm: "redridge-gnolls" },
          { levels: [26, 34], do: "Medium and the first Heavy Leather. Keep what Leatherworking needs (about 315 Medium up to skill 140, derived); sell the rest at 3 times vendor or more.", farm: "wetlands-raptors" },
          { levels: [35, 39], do: "Artisan training at 35, then save every coin for riding at 40 (100g). Sell surplus Heavy Leather and every green.", farm: "dustwallow-crocs" },
          { levels: [40, 49], do: "Riding bought: from now on all cloth and BoE greens go to the Mage. Thick Leather for Leatherworking 190-225.", farm: "feralas-yetis" },
          { levels: [50, 59], do: "Rugged Leather for Leatherworking 225-300 (about 645, derived). Keep it all.", farm: "ungoro-beasts" },
          { levels: [60, 60], do: "Rugged Leather from the Plaguelands bats, or Devilsaur Leather in Un'Goro, for raid prep by Dec 9. On PvP, devilsaurs are fought over.", farm: "epl-plaguebats" }
        ]
      },
      mage: {
        job: "The account's bag maker and enchanter (Tailoring and Enchanting): disenchants every green and AoE-farms gold at 30 and 60. Created Nov 5 and parked; levels after the main's 60.",
        gathers: ["Cloth from its own kills", "Dust and essences from disenchanting every green"],
        crafts: ["Linen Reagent Bags, then bags for every alt", "Enchants for the main (bracers, cloak, chest, boots)", "Conjured food and water for the alts"],
        sells: ["Bags beyond what the account needs", "Dust and essences above the keep list"],
        keeps: ["Cloth for Tailoring and dust for Enchanting (the keep list)", "Rugged Leather and Ironweb Spider Silk for the Runecloth crafts"],
        byLevel: [
          { levels: [1, 19], do: "Turn Linen into bolts and Linen Reagent Bags; disenchant every green you loot (in Forever each disenchant gives Enchanting skill up to about 60)." },
          { levels: [20, 28], do: "Expert in both at 20. Wool and Silk from the main's mail go into Tailoring; enchant the main's bracers and cloak." },
          { levels: [29, 31], do: "Frost AoE at the Nightbane camp in Duskwood: cloth plus coin.", farm: "duskwood-nightbane-aoe" },
          { levels: [32, 57], do: "Artisan in both at 35. Mageweave and Runecloth from the main; Enchanting with the dust from the main's greens." },
          { levels: [58, 60], do: "Zul'Farrak AoE runs for gold.", farm: "zf-mage-aoe" }
        ]
      },
      lock: {
        job: "Herbalism and Alchemy: elixirs, protection potions and, at Alchemy 300, flasks for the main by Dec 9. The second alt after the main's 60.",
        gathers: ["Herbs: Peacebloom and Silverleaf up to Dreamfoil and Plaguebloom", "Frilled Lichen (scarce) while 25 or lower"],
        crafts: ["Agility and Defense elixirs and protection potions for the main", "Flasks at Alchemy 300 for the Dec 9 raids"],
        sells: ["Herbs above what Alchemy needs next, at 3 times vendor or more", "Frilled Lichen", "Spare potions"],
        keeps: ["Herbs for the next Alchemy step"],
        byLevel: [
          { levels: [1, 20], do: "Herbalism from Elwynn to Darkshore; Alchemy from your own herbs. Frilled Lichen only drops while you're 25 or lower: sell it." },
          { levels: [30, 40], do: "Herbs around Witherbark Village in Arathi, plus what the Druid, Warrior and Shaman mail you.", farm: "witherbark-herbs" },
          { levels: [55, 60], do: "Gromsblood, Dreamfoil and Mountain Silversage for flasks.", farm: "highland-herbs-60" }
        ]
      },
      pala: {
        job: "Mining and Blacksmithing: sharpening stones, the Survival Hunter's melee weapon and plate; Repair All and Blessings. The third alt on PvP.",
        gathers: ["Ore and stone: Copper up to Thorium", "Pyrite (scarce) while 25 or lower"],
        crafts: ["Sharpening stones for the main", "The Survival Hunter's melee weapon (Blacksmithing 200 and up)", "Heavy Thorium items for the main"],
        sells: ["Pyrite", "Ore and bars above what Blacksmithing needs next"],
        keeps: ["Ore and bars for the next Blacksmithing step"],
        byLevel: [
          { levels: [1, 19], do: "Copper in Elwynn; smelt and craft with your own ore." },
          { levels: [20, 30], do: "Tin and Silver in the Wetlands cave; sell any Pyrite while you're 25 or lower.", farm: "wetlands-mining" },
          { levels: [50, 60], do: "Thorium for Artisan Blacksmithing and the main's weapon.", farm: "thorium-mining-60" }
        ]
      },
      druid: {
        job: "The second gatherer (Skinning and Herbalism): leather to the main, herbs to the Warlock, Black Lotus at 60.",
        gathers: ["Leather from every beast", "Herbs", "Pristine Leather and Frilled Lichen while 25 or lower", "Black Lotus at 60"],
        crafts: [],
        sells: ["Black Lotus", "Scarce materials", "Whatever the main and the Warlock don't need"],
        keeps: ["Nothing: leather goes to the main, herbs to the Warlock"],
        byLevel: [
          { levels: [13, 19], do: "Skin and pick herbs on the Loch Modan pass; mail leather to the main and herbs to the Warlock.", farm: "loch-modan-beasts" },
          { levels: [20, 28], do: "Ashenvale beasts for leather, and Pristine Leather while you're 25 or lower.", farm: "ashenvale-beasts" },
          { levels: [30, 40], do: "From 30, gather in Travel Form. Witherbark herbs.", farm: "witherbark-herbs" },
          { levels: [55, 60], do: "High-level herbs and Black Lotus.", farm: "highland-herbs-60" }
        ]
      },
      priest: {
        job: "Engineering for the main (scopes, explosives, PvP gadgets), from its own ore and stone.",
        gathers: ["Ore and stone: Copper up to Thorium", "Pyrite (scarce) while 25 or lower"],
        crafts: ["Scopes and explosives for the main", "PvP gadgets"],
        sells: ["Pyrite", "Ore above what Engineering needs next"],
        keeps: ["Ore and stone for the next Engineering step"],
        byLevel: [
          { levels: [20, 30], do: "Tin and Coarse Stone in the Wetlands cave (Engineering eats stone).", farm: "wetlands-mining" },
          { levels: [50, 60], do: "Thorium and Dense Stone for Artisan Engineering.", farm: "thorium-mining-60" }
        ]
      },
      rogue: {
        job: "Opens every lockbox on the account (Pick Lock at 16), pick-pockets coin, and gathers leather and ore for the crafters.",
        gathers: ["Leather and ore", "Pick-pocketed coin", "Lockboxes"],
        crafts: ["Opened lockboxes (Lockpicking)", "Thistle Tea"],
        sells: ["Lockbox loot nobody on the account can use", "Raw surplus after the crafters' mail"],
        keeps: ["Nothing: materials go to the crafters"],
        byLevel: [
          { levels: [16, 24], do: "Pick Pocket every humanoid and level Lockpicking on every box you find." },
          { levels: [25, 31], do: "Skin the Wetlands raptors; keep picking pockets.", farm: "wetlands-raptors" },
          { levels: [58, 60], do: "Blackrock Depths pick-pocketing runs.", farm: "brd-pickpocket" }
        ]
      },
      warrior: {
        job: "The account's tank for alt dungeons; mines ore for the Paladin and picks herbs for the Warlock.",
        gathers: ["Ore and stone", "Herbs"],
        crafts: [],
        sells: ["Surplus after mailing the Paladin and the Warlock"],
        keeps: ["Nothing: ore goes to the Paladin, herbs to the Warlock"],
        byLevel: [
          { levels: [20, 30], do: "Tin in the Wetlands cave, mailed to the Paladin.", farm: "wetlands-mining" },
          { levels: [31, 40], do: "Witherbark herbs, mailed to the Warlock.", farm: "witherbark-herbs" },
          { levels: [55, 60], do: "Thorium for the Paladin.", farm: "thorium-mining-60" }
        ]
      },
      shaman: {
        job: "Raid-wide totems; herbs to the Warlock and leather to the main.",
        gathers: ["Herbs", "Leather"],
        crafts: [],
        sells: ["Surplus after mailing the Warlock and the main"],
        keeps: ["Nothing: herbs go to the Warlock, leather to the main"],
        byLevel: [
          { levels: [13, 20], do: "Skin and pick herbs on the Loch Modan pass.", farm: "loch-modan-beasts" },
          { levels: [30, 40], do: "Witherbark herbs for the Warlock.", farm: "witherbark-herbs" },
          { levels: [55, 60], do: "High-level herbs for the Warlock's flasks.", farm: "highland-herbs-60" }
        ]
      }
    },
    pve: {
      main: {
        job: "The fastest leveler and solo gold farmer on Normal: skins everything on the route, levels Leatherworking, sells BoE greens and surplus leather to buy riding at 40, then mails cloth and greens to the Mage.",
        gathers: ["Leather from every beast: Light, Medium, Heavy, Thick, then Rugged", "Hides, and scarce Pristine Leather while 25 or lower", "Cloth from humanoids", "Devilsaur Leather at 60"],
        crafts: ["Armor kits and leather gear for Leatherworking skill", "Agility leather upgrades for yourself", "Camp Tent (Leatherworking 20)"],
        sells: ["BoE greens you can't wear (until 40)", "Hides and scarce materials", "Leather above the keep list, at 3 times vendor or more", "Cloth until 40, at 3 times vendor or more"],
        keeps: ["Leather for the next Leatherworking step (the keep list)", "From 40: cloth and greens for the Mage"],
        byLevel: [
          { levels: [1, 12], do: "Skin every beast you kill (Skinning to 75 in Northshire and Elwynn). Vendor every gray; list every BoE green." },
          { levels: [13, 19], do: "Journeyman training at 10, then bags. Skin on the Loch Modan pass (16-18).", farm: "loch-modan-beasts" },
          { levels: [20, 25], do: "Expert training at 20. Ashenvale beasts, and Pristine Leather while you're 25 or lower: sell it.", farm: "ashenvale-beasts" },
          { levels: [26, 29], do: "Medium Leather in bulk. Keep what Leatherworking needs (about 315 Medium up to skill 140, derived); sell the rest at 3 times vendor or more.", farm: "wetlands-raptors" },
          { levels: [30, 36], do: "Skin the whole Nesingwary hunt in Stranglethorn. Artisan training at 35.", farm: "stv-beasts" },
          { levels: [37, 39], do: "Save every coin for riding at 40 (100g). Heavy Leather from the swamp.", farm: "swamp-jaguars" },
          { levels: [40, 49], do: "Riding bought: all cloth and BoE greens go to the Mage now. Thick Leather for Leatherworking 190-225.", farm: "feralas-yetis" },
          { levels: [50, 57], do: "Rugged Leather for Leatherworking 225-300 (about 645, derived). Keep it all.", farm: "ungoro-beasts" },
          { levels: [58, 60], do: "Devilsaur Leather in Un'Goro for raid-prep money by Dec 9.", farm: "ungoro-devilsaurs" }
        ]
      },
      mage: {
        job: "The account's bag maker and enchanter (Tailoring and Enchanting): disenchants every green and AoE-farms gold at 30 and 60. Created Nov 5 on Normal and parked; the first alt after the main's 60.",
        gathers: ["Cloth from its own kills", "Dust and essences from disenchanting every green"],
        crafts: ["Linen Reagent Bags, then bags for every alt", "Enchants for the main (bracers, cloak, chest, boots)", "Conjured food and water for the alts"],
        sells: ["Bags beyond what the account needs", "Dust and essences above the keep list"],
        keeps: ["Cloth for Tailoring and dust for Enchanting (the keep list)", "Rugged Leather and Ironweb Spider Silk for the Runecloth crafts"],
        byLevel: [
          { levels: [1, 19], do: "Turn Linen into bolts and Linen Reagent Bags; disenchant every green you loot (in Forever each disenchant gives Enchanting skill up to about 60)." },
          { levels: [20, 28], do: "Expert in both at 20. Wool and Silk from the main's mail go into Tailoring; enchant the main's bracers and cloak. Tailoring 225 is a spare point on Normal that banks for a future cap increase." },
          { levels: [29, 31], do: "Frost AoE at the Nightbane camp in Duskwood: cloth plus coin.", farm: "duskwood-nightbane-aoe" },
          { levels: [32, 57], do: "Artisan in both at 35. Mageweave and Runecloth from the main; Enchanting with the dust from the main's greens." },
          { levels: [58, 60], do: "Zul'Farrak AoE runs for gold.", farm: "zf-mage-aoe" }
        ]
      },
      pala: {
        job: "The account's raid healer, plus Mining and Blacksmithing: sharpening stones, the Survival Hunter's melee weapon and plate. The second alt on Normal.",
        gathers: ["Ore and stone: Copper up to Thorium", "Pyrite (scarce) while 25 or lower"],
        crafts: ["Sharpening stones for the main", "The Survival Hunter's melee weapon (Blacksmithing 200 and up)", "Heavy Thorium items for the main"],
        sells: ["Pyrite", "Ore and bars above what Blacksmithing needs next"],
        keeps: ["Ore and bars for the next Blacksmithing step"],
        byLevel: [
          { levels: [1, 19], do: "Copper in Elwynn; smelt and craft with your own ore." },
          { levels: [22, 25], do: "Bael'dun Digsite in the southern Barrens (fine on Normal); sell any Pyrite while you're 25 or lower.", farm: "baeldun-mining" },
          { levels: [26, 30], do: "Tin and Silver in the Wetlands cave.", farm: "wetlands-mining" },
          { levels: [50, 60], do: "Thorium for Artisan Blacksmithing and the main's weapon.", farm: "thorium-mining-60" }
        ]
      },
      lock: {
        job: "Herbalism and Alchemy: elixirs, protection potions and, at Alchemy 300, flasks for the main by Dec 9. The third alt on Normal.",
        gathers: ["Herbs: Peacebloom and Silverleaf up to Dreamfoil and Plaguebloom", "Frilled Lichen (scarce) while 25 or lower"],
        crafts: ["Agility and Defense elixirs and protection potions for the main", "Flasks at Alchemy 300 for the Dec 9 raids"],
        sells: ["Herbs above what Alchemy needs next, at 3 times vendor or more", "Frilled Lichen", "Spare potions"],
        keeps: ["Herbs for the next Alchemy step"],
        byLevel: [
          { levels: [1, 20], do: "Herbalism from Elwynn through Loch Modan, Darkshore and Silverpine; Alchemy from your own herbs. Frilled Lichen only drops while you're 25 or lower: sell it." },
          { levels: [28, 33], do: "Scarlet Monastery Graveyard runs: coin and cloth.", farm: "sm-graveyard-warlock" },
          { levels: [34, 40], do: "Herbs around Witherbark Village in Arathi, plus what the Druid, Warrior and Shaman mail you.", farm: "witherbark-herbs" },
          { levels: [55, 60], do: "Gromsblood, Dreamfoil and Mountain Silversage for flasks.", farm: "highland-herbs-60" }
        ]
      },
      druid: {
        job: "A High Order Skyborne Druid: the second gatherer (Skinning and Herbalism). Leather to the main, herbs to the Warlock, Black Lotus at 60.",
        gathers: ["Leather from every beast", "Herbs", "Pristine Leather and Frilled Lichen while 25 or lower", "Black Lotus at 60"],
        crafts: [],
        sells: ["Black Lotus", "Scarce materials", "Whatever the main and the Warlock don't need"],
        keeps: ["Nothing: leather goes to the main, herbs to the Warlock"],
        byLevel: [
          { levels: [1, 12], do: "Zephras Isle: the quest 'Harvesting Windstones' teaches Skinning, and the island's mobs give skill-ups all the way to 75. Pick every herb too." },
          { levels: [15, 19], do: "Skin and pick herbs on the Loch Modan pass; mail leather to the main and herbs to the Warlock.", farm: "loch-modan-beasts" },
          { levels: [20, 28], do: "Ashenvale beasts for leather, and Pristine Leather while you're 25 or lower.", farm: "ashenvale-beasts" },
          { levels: [30, 40], do: "From 30, gather in Travel Form. Witherbark herbs.", farm: "witherbark-herbs" },
          { levels: [55, 60], do: "High-level herbs and Black Lotus.", farm: "highland-herbs-60" }
        ]
      },
      priest: {
        job: "Engineering for the main (scopes and explosives), from its own ore and stone.",
        gathers: ["Ore and stone: Copper up to Thorium", "Pyrite (scarce) while 25 or lower"],
        crafts: ["Scopes and explosives for the main"],
        sells: ["Pyrite", "Ore above what Engineering needs next"],
        keeps: ["Ore and stone for the next Engineering step"],
        byLevel: [
          { levels: [22, 25], do: "Bael'dun Digsite ore (fine on Normal).", farm: "baeldun-mining" },
          { levels: [26, 30], do: "Tin and Coarse Stone in the Wetlands cave (Engineering eats stone).", farm: "wetlands-mining" },
          { levels: [50, 60], do: "Thorium and Dense Stone for Artisan Engineering.", farm: "thorium-mining-60" }
        ]
      },
      rogue: {
        job: "Opens every lockbox on the account (Pick Lock at 16), pick-pockets coin, and gathers leather and ore for the crafters.",
        gathers: ["Leather and ore", "Pick-pocketed coin", "Lockboxes"],
        crafts: ["Opened lockboxes (Lockpicking)", "Thistle Tea"],
        sells: ["Lockbox loot nobody on the account can use", "Raw surplus after the crafters' mail"],
        keeps: ["Nothing: materials go to the crafters"],
        byLevel: [
          { levels: [16, 21], do: "Pick Pocket every humanoid and level Lockpicking on every box you find." },
          { levels: [22, 25], do: "Mine Bael'dun Digsite and pick the dwarves' pockets (fine on Normal).", farm: "baeldun-mining" },
          { levels: [26, 31], do: "Skin the Wetlands raptors.", farm: "wetlands-raptors" },
          { levels: [58, 60], do: "Blackrock Depths pick-pocketing runs.", farm: "brd-pickpocket" }
        ]
      },
      warrior: {
        job: "The account's tank for alt dungeons; mines ore for the Paladin and picks herbs for the Warlock.",
        gathers: ["Ore and stone", "Herbs"],
        crafts: [],
        sells: ["Surplus after mailing the Paladin and the Warlock"],
        keeps: ["Nothing: ore goes to the Paladin, herbs to the Warlock"],
        byLevel: [
          { levels: [20, 27], do: "Tin in the Wetlands cave, mailed to the Paladin.", farm: "wetlands-mining" },
          { levels: [28, 32], do: "Ruins of Lordaeron runs as Protection (fine on Normal).", farm: "rol-warrior-runs" },
          { levels: [33, 40], do: "Witherbark herbs, mailed to the Warlock.", farm: "witherbark-herbs" },
          { levels: [55, 60], do: "Thorium for the Paladin.", farm: "thorium-mining-60" }
        ]
      },
      shaman: {
        job: "Raid-wide totems; herbs to the Warlock and leather to the main.",
        gathers: ["Herbs", "Leather"],
        crafts: [],
        sells: ["Surplus after mailing the Warlock and the main"],
        keeps: ["Nothing: herbs go to the Warlock, leather to the main"],
        byLevel: [
          { levels: [13, 20], do: "Skin and pick herbs on the Loch Modan pass.", farm: "loch-modan-beasts" },
          { levels: [30, 40], do: "Witherbark herbs for the Warlock.", farm: "witherbark-herbs" },
          { levels: [55, 60], do: "High-level herbs for the Warlock's flasks.", farm: "highland-herbs-60" }
        ]
      }
    }
  },

  // Derived from the client's recipes (SpellReagents + SkillLineAbility, build 1.60.1.70707). Model: a recipe gives a
  // point every time below its yellow skill, then the chance falls straight to zero at its grey skill (the vanilla
  // rule). The client doesn't store when each recipe can be learned, so each is assumed learnable 25 points before it
  // turns yellow (20 or 30 changes these counts by under 15%). At each point the cheapest recipe at mid prices is
  // made, one material tier at a time, switching once a recipe drops under half chance. Trainer recipes, plus
  // patterns where the trainer list runs out. Leftover bolts and converted leather aren't credited back, so counts
  // lean high. Only looted or gathered materials are listed: thread, dye, salt and wood are bought as needed.
  keep: {
    main: [
      { item: 2934, qty: 75, until: "Leatherworking 25", prof: "Leatherworking", fromSkill: 1, skill: 25, why: "Derived from the recipes: from 1 to 25, turning 3 scraps into 1 Light Leather is the cheapest skill-up (about 25 crafts).", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 2318, qty: 225, until: "Leatherworking 100", prof: "Leatherworking", fromSkill: 25, skill: 100, why: "Derived: Light Armor Kits, Handstitched Leather Boots, Embossed Leather Gloves and Fine Leather Belts from 25 to about 100.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 2319, qty: 315, until: "Leatherworking 140", prof: "Leatherworking", fromSkill: 90, skill: 140, why: "Derived: Medium Armor Kits, then turning Medium into Heavy Leather (5 for 1) from 100 to 130, then Hillman's Leather Gloves to 140.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 4234, qty: 375, until: "Leatherworking 190", prof: "Leatherworking", fromSkill: 140, skill: 190, why: "Derived: Heavy Armor Kits to 150 (a Legacy point), then turning Heavy into Thick Leather (6 for 1) to about 178, then Barbaric Harness to 190.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 4304, qty: 175, until: "Leatherworking 225", prof: "Leatherworking", fromSkill: 190, skill: 225, why: "Derived: Thick Armor Kits and Nightscape Headbands to 200, then turning Thick into Rugged Leather (6 for 1) to 225, the second Legacy point.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 8170, qty: 645, until: "Leatherworking 300", prof: "Leatherworking", fromSkill: 225, skill: 300, why: "Derived: Rugged Armor Kits to about 235, then Rugged Leather patterns (Forever's new Blue Suede set, or the Wicked Leather pieces; 8-10 Rugged each) to 300, the third Legacy point. Those patterns aren't on the trainer: look for them at the Merchant's Favor vendor in Three Corners, or as drops.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707", "https://www.wow-professions.com/forever/merchants-favor-durotar-supply-azeroth-commerce"], conf: "estimate" }
    ],
    mage: [
      { item: 2589, qty: 220, until: "Tailoring 80", prof: "Tailoring", fromSkill: 1, skill: 80, why: "Derived: Bolts of Linen to about 27, then Linen Cloaks, Pants, Vests and Belts to about 80. Add 12 Linen for each Linen Reagent Bag (6 Bolts of Linen) you make for the account.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 2592, qty: 410, until: "Tailoring 130", prof: "Tailoring", fromSkill: 80, skill: 130, why: "Derived: Woolen Capes and Double-stitched Woolen Shoulders from 80 to about 130.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 4306, qty: 365, until: "Tailoring 160", prof: "Tailoring", fromSkill: 130, skill: 160, why: "Derived: Azure Silk Hoods, Formal White Shirts, Red Swashbuckler's Shirts and Crimson Silk Vests to 160 (150 is a Legacy point). Don't fill crates with Silk: 40 Silk sealed as Apprentice gave only 5 Favor in the beta.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707", "https://us.forums.blizzard.com/en/wow/t/2364225"], conf: "estimate" },
      { item: 4338, qty: 610, until: "Tailoring 220", prof: "Tailoring", fromSkill: 145, skill: 220, why: "Derived: Orange Mageweave Shirts and Black Mageweave pieces from about 160 to 210, then a Mageweave pattern to about 220. Tailoring 225 is a Legacy point.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 14047, qty: 3050, until: "Tailoring 300", prof: "Tailoring", fromSkill: 210, skill: 300, why: "Derived: Runecloth Belts, Gloves, Cuffs and Shoulders from 210 to 300. About 2,000 gets you to 290; the last 10 points cost about 1,050 more, because only Runecloth Shoulders still gives skill there. That's more than you'll loot, so keep every piece.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 8170, qty: 255, until: "Tailoring 300", prof: "Tailoring", fromSkill: 235, skill: 300, why: "Derived: Runecloth Gloves and Shoulders take 4 Rugged Leather each. It comes from the main's skinning, on top of the main's own 645.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 14227, qty: 130, until: "Tailoring 300", prof: "Tailoring", fromSkill: 250, skill: 300, why: "Derived: Runecloth Cuffs take 1 and Runecloth Shoulders 2. It drops from high-level spiders, so the main and the Druid pick it up at 50-60.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 10940, qty: 140, until: "Enchanting 130", prof: "Enchanting", fromSkill: 45, skill: 130, why: "Derived: Enchant Chest - Inferior Stamina (1 dust) from 45 to 90, Enchant Bracer - Minor Stamina (2 dust) to 120, and Enchant Shield - Minor Stamina to 130. Before 45, the Mote of Magic recipes (motes are sold by enchanting vendors) and disenchanting give the skill.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 10998, qty: 15, until: "Enchanting 130", prof: "Enchanting", fromSkill: 120, skill: 130, why: "Derived: Enchant Shield - Minor Stamina from 120 to 130.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 11083, qty: 70, until: "Enchanting 195", prof: "Enchanting", fromSkill: 130, skill: 195, why: "Derived: Enchant Bracer - Lesser Stamina to about 156 (150 is a Legacy point), then Enchant Boots - Lesser Agility to 194: those boots go straight on the main.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 11137, qty: 95, until: "Enchanting 255", prof: "Enchanting", fromSkill: 195, skill: 255, why: "Derived: Bracer - Strength, Cloak - Greater Defense, Gloves - Agility (another one for the main) and Boots - Stamina from 195 to about 255 (225 is a Legacy point).", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" },
      { item: 11176, qty: 220, until: "Enchanting 300", prof: "Enchanting", fromSkill: 255, skill: 300, why: "Derived: Enchant Bracer - Greater Stamina (3 Dream Dust) to 285 and Enchant Shield - Greater Stamina (6) to 300, the third Legacy point. Both are formulas, not trainer recipes.", src: "https://wago.tools/db2/SpellReagents?build=1.60.1.70707", also: ["https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "estimate" }
    ]
  },

  // A 15-minute city stop, every time you're in Stormwind or Ironforge.
  routine: [
    { at: "0:00", minutes: 3, text: "At the auction house, let Auctionator scan (a full scan on your first visit of the day)." },
    { at: "0:03", minutes: 3, text: "Open the mailbox: collect sales and anything that didn't sell. From level 40, mail cloth and BoE greens to the Mage." },
    { at: "0:06", minutes: 4, text: "Post every BoE green you can't wear (24 hours), then any material above your keep list that scans at 3 times vendor or more, in full stacks." },
    { at: "0:10", minutes: 2, text: "Vendor every gray and anything that failed to sell twice, then repair." },
    { at: "0:12", minutes: 3, text: "Bank what's on your keep list and check the goal: how far are you from riding's 100g?" }
  ]
};
