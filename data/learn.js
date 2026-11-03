/* Learning layer: plain English for a first-time player. Facts come from Blizzard's own posts where possible;
   anything from players or guides says so. Edit freely; the app re-reads on reload.
   Sections: ruleset (the PvP-or-PvE page), startHere (lessons, read in order), firstHour (launch-night checklist for a
   Human Hunter in Northshire), glossary, mastery (per class: learn 1-20, solid 20-40, expert 40-60, raid 60) and noise.
   src lists the sources behind an item, Blizzard's own posts first. "Account plan" means data/plan.js in this guide.
   conf "derived" means the wording is ours, assembled from those sources. Game data is client build 1.60.1.70707
   (wago.tools); checked 2026-11-01. No wowhead.com sources. */
window.WF_LEARN = {
  ruleset: {
    title: "PvP or PvE? Pick before Tuesday, Nov 3",
    intro: "Forever has four rulesets at launch: Normal (that's PvE), PvP, Roleplay and Roleplay PvP. A character can never move to another ruleset, and you can only group, trade, mail and raid with players on your own ruleset. Everything else about the game is identical. This guide has a full plan for both, and this page helps you choose.",
    pvpStatus: "The whole guide follows the PvP plan.",
    pveStatus: "The full PvE plan is being built and lands Monday. Until then the guide still shows the PvP plan; the races, classes and professions are nearly the same.",
    rows: [
      { q: "Can other players attack you?", pvp: "Yes. Horde players can attack you in most zones outside the starting areas, at any time, and you can attack them.", pve: "No, unless you choose to fight: turn PvP on yourself, or attack a player who has it on." },
      { q: "Community", pvp: "Asmongold's Olympus guild network is here: a huge community, groups for everything, raids from Dec 9.", pve: "No Olympus. You'd join another guild." },
      { q: "As a first-time player", pvp: "Harder. You'll be killed now and then, and running back as a ghost costs time. The guide adds survival tips, and the Spy addon warns you when enemies are near.", pve: "Easier. You learn at your own pace and nobody interrupts you." },
      { q: "Leveling route", pvp: "Avoids Horde areas and the known hot spots; a few dungeons are risky trips.", pve: "Everything is open, including the dungeons you reach through Horde land." },
      { q: "Your main", pvp: "Human Hunter.", pve: "Human Hunter. The pet takes hits for you, which forgives a beginner's mistakes." },
      { q: "Economy", pvp: "Its own auction house and prices.", pve: "Its own auction house and prices." }
    ],
    same: [
      "Classes, races, professions, quests, dungeons and raids.",
      "Battlegrounds mix players from every ruleset, so the PvP Legacy challenges count on both.",
      "Legacy points and collections are shared across your whole account (Hardcore aside)."
    ],
    take: "If Olympus is why you're here, pick PvP: the community and the raid groups are the prize, and the guide handles the danger. If you mostly want to learn calmly at your own pace, PvE is the kinder classroom. Either way your main is a Human Hunter.",
    rp: "Roleplay follows the PvE rules and Roleplay PvP follows the PvP rules, plus in-character naming rules. If you aren't roleplaying, skip both. Watch out: players report a bug that puts new characters on Roleplay PvP without asking.",
    check: {
      title: "If you reserved names, check them before Tuesday, Nov 3",
      why: "Name reservation ends Nov 3. Players report a server bug that puts characters made on Normal or PvP onto Roleplay PvP, and the character list doesn't say which ruleset it's showing until you pick one.",
      steps: [
        "Open Battle.net, start WoW: Forever, and wait at character select.",
        "In the ruleset dropdown pick PvP, then wait 30–40 seconds for the list to refresh. Look for your reserved characters.",
        "Pick Roleplay PvP and wait again. Your reserved characters should NOT be there.",
        "Check they are all Alliance (PvP allows one faction per account).",
        "Take a screenshot of each list before you change anything."
      ],
      warn: "Don't delete a character to move it. There are no transfers, anyone can take a deleted name before you recreate it, and recreated characters have also landed on Roleplay PvP. Decide only after you have checked every ruleset's list."
    },
    src: [
      "https://worldofwarcraft.blizzard.com/en-us/news/24302070",
      "https://worldofwarcraft.blizzard.com/en-us/news/24315280",
      "https://worldofwarcraft.blizzard.com/en-us/news/24303866",
      "https://us.forums.blizzard.com/en/wow/t/2396609",
      "https://us.forums.blizzard.com/en/wow/t/2397593"
    ]
  },

  /* ---------- Start here: read in order before launch night ---------- */
  startHere: [
    {
      id: "controls",
      title: "Controls: move, look, target, shoot",
      why: "Every other lesson assumes your hands know the keys. Ten minutes here saves deaths later.",
      steps: [
        "First login asks you to choose an Experience Preset. If you're unsure, pick Enhanced, as Blizzard suggests: A and D strafe sideways, quest areas show on the map, and your bags open as one. Classic makes A and D turn you instead. You can change it later in Options > System > Preset.",
        "Move with W, A, S and D, and jump with Space. Hold the right mouse button and move the mouse to steer; hold both mouse buttons to run forward (loading-screen tip).",
        "Tab targets the nearest enemy in front of you (loading-screen tip). Left-click selects anything; right-click an enemy to attack it, or an NPC to talk, shop or train.",
        "Your abilities sit on the action bar and fire with the number keys. Press P for the Spellbook and drag spells onto the bar. Change any key in the Game Menu (Escape) > Options > Keybindings (Blizzard).",
        "Keys Blizzard names: L quest log, M world map, P spellbook, C character, K professions, Y Legacy, Escape game menu. Shift+B opens all your bags at once (loading-screen tip).",
        "For anything else (talents, friends, guild), hover the small buttons on the menu bar at the bottom of the screen: each tooltip shows its key.",
        "Hold Alt while pressing an ability's key to cast it on yourself without losing your target. V shows health bars over nearby enemies (loading-screen tips).",
        "Lock your action bars in Options so you can't drag a spell off by accident (loading-screen tip).",
        "Hunter habit: Auto Shot only fires after you've stood still for half a second, and shots don't work inside 8 yards. Plant your feet, shoot, and step back if a mob reaches you."
      ],
      src: [
        "https://worldofwarcraft.blizzard.com/en-us/news/24315280",
        "https://worldofwarcraft.blizzard.com/en-us/news/24315643",
        "https://worldofwarcraft.blizzard.com/en-us/news/24307383",
        "https://worldofwarcraft.blizzard.com/en-us/news/24301516",
        "https://wago.tools/db2/GameTips?build=1.60.1.70707",
        "https://us.forums.blizzard.com/en/wow/t/2360696",
        "https://www.warcrafttavern.com/forever/guides/hunter-leveling/"
      ],
      conf: "derived"
    },
    {
      id: "screen",
      title: "The screen: what you're looking at",
      why: "Each part of the screen tells you something: danger, quests, loot. Learn to glance at it like a car's dashboard.",
      steps: [
        "Top left: your portrait with your health and mana bars (a Hunter's special shots cost mana). Your target's portrait sits beside it, and your pet's appears under yours once you tame one.",
        "A silver dragon around a target's portrait marks a rare mob with better-than-average loot (loading-screen tip). A gold dragon marks an elite: much tougher than normal, often meant for a group.",
        "If your faction's symbol shows next to your portrait, you're flagged for PvP and enemy players can attack you (the client's own tutorial).",
        "Top right: the minimap. It points toward tracked quest objectives (Blizzard); yellow dots are quest givers waiting for you, and a mail icon means mail is waiting (loading-screen tips).",
        "Right side: the quest tracker lists your objectives. Too crowded? Open the quest log (L) and untrack quests you aren't doing right now (Blizzard).",
        "Bottom: action bars, the menu bar, your bags and the XP bar. A blue XP bar means you're rested and kills give double XP; purple means normal (the client's tooltip).",
        "Over heads: a yellow ! is a quest to accept and a ? is a quest ready to turn in (Blizzard); a blue ? is a repeatable quest. Enemy players with gray names are far below your level (loading-screen tips).",
        "Bottom left: chat. Click a player's name to whisper them, and Shift-click an item to link it in chat (loading-screen tips).",
        "Item name colors: gray is junk to sell, white is useful or sellable (loading-screen tips), and green, blue and purple are better gear, in that order."
      ],
      src: [
        "https://worldofwarcraft.blizzard.com/en-us/news/24315280",
        "https://wago.tools/db2/GlobalStrings?build=1.60.1.70707",
        "https://wago.tools/db2/GameTips?build=1.60.1.70707"
      ],
      conf: "derived"
    },
    {
      id: "loop",
      title: "The core loop: quests, XP, trainers, talents",
      why: "This loop is the game from 1 to 60. Make it smooth and the levels come by themselves.",
      steps: [
        "Talk to an NPC with a yellow !, accept the quest, do it (the map, M, shows where) and come back to the ? to turn it in. Questing is the main way to level; dungeons and rested XP add to it (Warcraft Tavern, LFCarry).",
        "Read the quest text when you can: it often says exactly where to go, and the quest log (L) tells you what to do next (Blizzard; loading-screen tip).",
        "Kills give XP too, but gray mobs give none, and quests more than 5 levels below you lose 10–20% XP for each extra level (Warcraft Tavern). Keep moving to zones at your level.",
        "Rested XP builds while you're logged out in an inn or a city, and it doubles kill XP until it runs out. It doesn't touch quest XP (the client's tooltip; Warcraft Tavern). Log out in an inn every night.",
        "Each new level, visit your class trainer for new spells and ranks; they cost coin (Blizzard). This companion's Now tab shows what to train and what you can skip.",
        "Talent points start at level 10, one per level, 51 by level 60 (the client's own text). Spend them in the talent window; unlearning them later costs gold (loading-screen tip). The plan has your full order.",
        "Every few levels: train, repair, sell junk and restock food and drink (Blizzard's tips). Set your Hearthstone at an inn you'll come back to (Blizzard).",
        "Talk to every flight master you pass: a flight path only works once you've found it, and long routes need the stops in between (Blizzard; mein-mmo).",
        "Food from Cooking gives Well Fed, which in Forever adds 5% to kill XP (game data). Keep some in your bags.",
        "Follow Guidelime with the TUGs Forever guide, so you always know the next step (the plan)."
      ],
      src: [
        "https://worldofwarcraft.blizzard.com/en-us/news/24315280",
        "https://www.warcrafttavern.com/forever/guides/experience/",
        "https://lfcarry.com/guides/wow-forever-leveling",
        "https://wago.tools/db2/GlobalStrings?build=1.60.1.70707",
        "https://wago.tools/db2/GameTips?build=1.60.1.70707",
        "https://wago.tools/db2/TraitDefinition?build=1.60.1.70707",
        "https://wago.tools/db2/SpellEffect?build=1.60.1.70707",
        "https://mein-mmo.de/wow-forever-level-guide/3/",
        "https://www.curseforge.com/wow/addons/guidelime_tugs",
        "Account plan"
      ],
      conf: "derived"
    },
    {
      id: "alive",
      title: "Staying alive",
      why: "Death costs time and repair gold. Most deaths come from pulling too many mobs or starting a fight already hurt.",
      steps: [
        "Pull one enemy at a time while you learn (Blizzard). Before you shoot, look for others standing close by: they may join in.",
        "Check a mob's level before you fight it, and watch enemy levels when you leave the road (Blizzard). Roads have fewer wandering monsters (loading-screen tip).",
        "Start each fight with full health. Eat to heal and drink for mana between fights; you can do both at once (loading-screen tip). Innkeepers sell food and drink (Blizzard).",
        "First Aid bandages heal you between fights, and in Forever First Aid also makes the healing potions (game data). Train it early.",
        "Hunter: send the pet in and let it land 2–3 hits before you shoot, so the mob stays on the pet (conquestcapped). Mend Pet heals it; train every rank.",
        "If a mob reaches you: Raptor Strike, then Wing Clip (level 12) or Concussive Shot (level 8) to slow it, and step back to shoot again.",
        "If you die, release your spirit, run your ghost to your body (follow the minimap marker) and resurrect somewhere safe, away from what killed you (Blizzard).",
        "The Spirit Healer at the graveyard can bring you back on the spot, but it damages your gear and may give Resurrection Sickness, which badly weakens you for a while (Blizzard). Under level 10 that's free (mein-mmo); from 10 on, run back to your body.",
        "Repair at a vendor with an anvil icon (Blizzard). Do it every time you're in town: worn-out gear stops helping you.",
        "Feign Death (level 30) is your emergency exit: enemies drop the fight. Bind it to an easy key.",
        "Use Aspect of the Cheetah only to travel: any hit dazes you (Warcraft Tavern)."
      ],
      src: [
        "https://worldofwarcraft.blizzard.com/en-us/news/24315280",
        "https://wago.tools/db2/GameTips?build=1.60.1.70707",
        "https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707",
        "https://conquestcapped.com/guides/wow-forever/wow-forever-hunter-leveling/",
        "https://www.warcrafttavern.com/forever/guides/hunter-leveling/",
        "https://mein-mmo.de/wow-forever-level-guide/3/"
      ],
      conf: "derived"
    },
    {
      id: "ganking",
      title: "Ganking on the PvP ruleset",
      why: "On PvP, Horde players can attack you through much of the open world (Blizzard). You can't stop every gank, but you can make them rare and cheap.",
      steps: [
        "Zones where only the Alliance has flight paths (Elwynn, Westfall, Redridge, Duskwood, Darkshore, Teldrassil) are the lowest risk, but Horde players can still walk in. Zones where both factions have flight paths are contested and the most dangerous (route data).",
        "Watch your portrait: when your faction symbol shows, you're flagged and enemy players can attack you (the client's tutorial). Attacking an enemy player flags you too.",
        "Dying to a player costs no durability (loading-screen tip), only time. Don't rush back: resurrect out of the ganker's sight, away from what killed you (Blizzard).",
        "Keep the Spy addon on: it warns you when enemy players are near (the plan).",
        "Your escape kit: Feign Death (30) drops you out of the fight, Freezing Trap (20) works in combat, and Concussive Shot and Wing Clip slow. Hunter's Mark keeps a stealthed rogue visible to you, and Flare (32) reveals stealth.",
        "Human racials: Will to Survive breaks stuns and Perception helps you spot stealthed players, each on a 3-minute cooldown.",
        "Never travel through a contested zone in Aspect of the Cheetah or Pack: any hit dazes you (Warcraft Tavern).",
        "The riskiest stops on your route: Silverpine and Tirisfal (the optional Ruins of Lordaeron trip), Stranglethorn, the Riverglades, Badlands, Swamp of Sorrows, Burning Steppes and Mount Hyjal (route data). Go with guildmates.",
        "The game tends to keep friends and guildmates on the same layer, so a group usually stays together (Kami Labs). Another reason to group with Olympus.",
        "Killing guards or gray-named players (far below you) gives no honor (loading-screen tips), so a high-level ganker gets nothing from you but your time.",
        "Don't make camp in a contested zone: Blizzard warns the risk rises on PvP when enemy players find your campsite."
      ],
      src: [
        "https://worldofwarcraft.blizzard.com/en-us/news/24315280",
        "https://worldofwarcraft.blizzard.com/en-us/news/24302070",
        "https://worldofwarcraft.blizzard.com/en-us/news/24301516",
        "https://wago.tools/db2/GlobalStrings?build=1.60.1.70707",
        "https://wago.tools/db2/GameTips?build=1.60.1.70707",
        "https://wago.tools/db2/TaxiNodes?build=1.60.1.70707",
        "https://www.warcrafttavern.com/forever/guides/hunter-leveling/",
        "https://www.method.gg/wow-forever/wow-forever-hunter-leveling-guide-and-talents",
        "https://kami-labs.fr/en/wow-forever/wow-forever-layering-correctifs/",
        "Account plan"
      ],
      conf: "derived"
    },
    {
      id: "groups",
      title: "Groups and roles",
      why: "Dungeons, elite quests and raids need a group. On launch night, grouping is also the fastest way through crowded quests.",
      steps: [
        "Dungeon groups are 5 players: a tank who holds the enemies' attention, a healer who keeps everyone alive, and damage dealers (DPS) (Blizzard). Your Hunter is DPS.",
        "To invite someone, right-click their portrait and pick Invite (the client's tutorial). Say hello first; it's polite to talk before you invite or trade (loading-screen tip).",
        "A mob belongs to the first player or group to damage it. In a crowded zone, group with the people fighting the same mobs so everyone gets credit (Warcraft Tavern).",
        "Grouping splits kill XP (5 players share 1.4 times the XP of a solo kill), but quest turn-in XP isn't split (Warcraft Tavern).",
        "In dungeons, let the tank pull, attack the tank's target, and turn your pet's Growl off so it doesn't steal threat (conquestcapped, maxroll).",
        "Find groups on the Looking for Group board; Forever has no automatic dungeon finder (LFCarry).",
        "Run each dungeon once with all of its quests: most of a dungeon's XP is in its one-time quests (Warcraft Tavern).",
        "You can only group, join guilds, run dungeons and raid with players on your own ruleset and faction (Blizzard). Battlegrounds can mix rulesets (Blizzard, Oct 22).",
        "Chat: press Enter, type, and press Enter again to talk to players near you (the client's tutorial). Press R to reply to a whisper (loading-screen tip).",
        "Loot rules belong to the group leader, who changes them by right-clicking their own portrait (loading-screen tip). Roll Need only on gear you'll wear now; otherwise Greed.",
        "On PvP, Olympus is Asmongold's guild network: many guilds with Olympus in the name, because each guild caps at about 1,000 members. Type /oly to see guilds with room, and accept invites only from known recruiters (the plan)."
      ],
      src: [
        "https://worldofwarcraft.blizzard.com/en-us/news/24315280",
        "https://worldofwarcraft.blizzard.com/en-us/news/24302070",
        "https://wago.tools/db2/GlobalStrings?build=1.60.1.70707",
        "https://wago.tools/db2/GameTips?build=1.60.1.70707",
        "https://www.warcrafttavern.com/forever/guides/experience/",
        "https://www.warcrafttavern.com/forever/guides/dungeons/",
        "https://conquestcapped.com/guides/wow-forever/wow-forever-hunter-leveling/",
        "https://maxroll.gg/wow-forever/class-guides/hunter-leveling-guide",
        "https://lfcarry.com/guides/wow-forever-leveling",
        "https://lfcarry.com/guides/wow-forever-guilds",
        "https://github.com/dnl-gentile/olympus-addon",
        "Account plan"
      ],
      conf: "derived"
    },
    {
      id: "gold",
      title: "Gold basics",
      why: "Gold pays for training, bags and your level 40 mount, and Forever has no WoW Token, so every coin is earned in the game.",
      steps: [
        "100 copper make 1 silver, and 100 silver make 1 gold.",
        "There's no WoW Token and no paid level boost in Forever (LFCarry).",
        "Sell gray items to any vendor: they're junk (Blizzard). Right-click the vendor, then right-click the item. Sold something by mistake? Use the Buyback tab before you leave (Blizzard).",
        "Your first big goal is riding at 40: Method lists 100 gold including your first mount (a beta number, unconfirmed until launch). Save toward it from day one.",
        "Spend on training, repairs, bags and travel (Blizzard's tips). Don't buy gear on the Auction House while leveling; quests and your Leatherworking cover it (the plan).",
        "Skin everything you kill. Keep the leather Leatherworking needs next; sell the rest when your auction house scan shows 3× the vendor price or more. Prices rose over the first weeks on past fresh servers, so there's no rush to dump it (Blizzard forum price reports; the Gold page has the math).",
        "The Auction Houses in your faction's major cities share one market (loading-screen tip). The Alliance house takes a 5% cut, and your deposit comes back if the item sells (game data).",
        "The neutral houses in Booty Bay, Gadgetzan and Everlook take 15% (game data; LFCarry). Each ruleset has its own houses and its own prices (game data).",
        "Crafting mostly broke even in the beta: sell raw materials, and craft when it saves you money or levels you (LFCarry; timesaver.gg).",
        "Bags: the client's general-goods bags run from 6 slots for 5 silver to 12 slots for 10 gold; which vendors stock them at launch isn't checked yet (game data). Forever also adds a separate slot for a reagent bag (Warcraft Tavern)."
      ],
      src: [
        "https://worldofwarcraft.blizzard.com/en-us/news/24315280",
        "https://lfcarry.com/guides/wow-forever-gold-economy",
        "https://www.method.gg/wow-forever/how-to-get-a-mount-in-wow-forever-cost-requirement-and-mount-options",
        "https://timesaver.gg/blog/wow-forever-gold-farming-guide",
        "https://wago.tools/db2/AuctionHouse?build=1.60.1.70707",
        "https://wago.tools/db2/AuctionHouseRedirect?build=1.60.1.70707",
        "https://wago.tools/db2/ItemSparse?build=1.60.1.70707",
        "https://wago.tools/db2/GameTips?build=1.60.1.70707",
        "https://www.warcrafttavern.com/forever/guides/professions/",
        "Account plan"
      ],
      conf: "derived"
    },
    {
      id: "professions",
      title: "Professions",
      why: "Professions make gear, potions, bags and gold. In Forever they also run campsites and earn Legacy points.",
      steps: [
        "Every character learns 2 primary professions and all 3 secondary ones: Cooking, Fishing and First Aid (Blizzard).",
        "Gathering: Herbalism, Mining and Skinning. Crafting: Alchemy, Blacksmithing, Enchanting, Engineering, Leatherworking and Tailoring (Blizzard).",
        "Your pair is Skinning + Leatherworking: skin every beast you kill, and Leatherworking turns the leather into Agility gear and the Camp Tent (the plan; every Hunter guide).",
        "Learn from a profession trainer in a starting area or a city; ask a guard if you can't find one (Blizzard). Starting-area trainers don't teach Journeyman, so train past 75 in a city (wow-professions.com).",
        "Ranks: Apprentice up to 75, Journeyman from level 10 up to 150, Expert from level 20 up to 225, Artisan from level 35 up to 300 (Warcraft Tavern).",
        "Press K for the Professions window: your recipes, what each needs, and whether a craft will raise your skill (Blizzard).",
        "Recipe colors: orange always gives a skill point, yellow usually does, green rarely, gray never.",
        "Skinning: from mob level 20 up, a beast needs 5 times its level in skill (level 30 needs 150) (wow-professions.com). Keep Skinning at about 5 times your own level (the plan).",
        "Crafting professions earn Legacy points at 150, 225 and 300; gathering and secondary professions earn none (Blizzard; game data). Leatherworking is worth 3 to you.",
        "Every profession has a camp feature at skill 20 (Blizzard). Get one profession to 20 early for camp buffs.",
        "Unlearning a primary profession resets it to 0 (Warcraft Tavern), so pick once."
      ],
      src: [
        "https://worldofwarcraft.blizzard.com/en-us/news/24315280",
        "https://worldofwarcraft.blizzard.com/en-us/news/24301516",
        "https://worldofwarcraft.blizzard.com/en-us/news/24307383",
        "https://www.warcrafttavern.com/forever/guides/professions/",
        "https://www.wow-professions.com/forever/skinning-leveling-guide",
        "https://www.wow-professions.com/forever/mining-leveling-guide",
        "https://wago.tools/db2/Achievement?build=1.60.1.70707",
        "Account plan"
      ],
      conf: "derived"
    },
    {
      id: "legacy",
      title: "Legacy: your account's own talent tree",
      why: "Legacy is Forever's account-wide progression. Points earned on one character help every character on your account.",
      steps: [
        "You earn Legacy points from one-time challenges: 65 at launch, 1 point each (Blizzard). Examples: reach 25, 45 and 60 with a class, get a crafting profession to 150, 225 and 300, reach PvP ranks, clear dungeons and raids.",
        "Points belong to your whole Battle.net account and work on every non-Hardcore ruleset. Each character spends them on its own (Blizzard).",
        "At launch each character can spend up to 16 points; Blizzard says that cap will rise over time.",
        "The Legacy pane opens with your first point, usually when your first character reaches 25. Press Y or click the shield on the menu bar (Blizzard).",
        "Alts help but aren't required: Blizzard says every character advantage can be unlocked on a single character, and one character can earn up to 29 points.",
        "There are three trees: Professions, Adventure and Resourcefulness. A tree's second tier needs 5 points spent in it, and the third tier needs 10 (game data).",
        "Your first points go into Thrill of Adventure: at 5 ranks, each killing blow out in the world gives back 5% of your health and mana over 10 seconds (game data; Method's top leveling pick).",
        "Talented doesn't add talent points. It starts them earlier (level 9 at rank 1, level 5 at rank 5), and you still can't have more than 51 (the perk's own tooltip). It needs Well Rested maxed first (Method).",
        "Changing perks later costs gold at a class trainer (loading-screen tip), and the price rises with repeated resets (conquestcapped).",
        "The beta's free points: plan on 0. A server hotfix for the launch build set the 16-point beta grant to 0. Press Y on launch night; if points show, spend them (game data).",
        "Your total points earned unlock rewards from Innkeeper Wiley in Ratchet: a toy at 15, a pet at 25, a tabard at 40 and a mount at 55 (game data)."
      ],
      src: [
        "https://worldofwarcraft.blizzard.com/en-us/news/24315643",
        "https://worldofwarcraft.blizzard.com/en-us/news/24307383",
        "https://wago.tools/db2/TraitDefinition?build=1.60.1.70707",
        "https://wago.tools/db2/TraitCond?build=1.60.1.70707",
        "https://wago.tools/db2/RenownRewards?build=1.60.1.70707",
        "https://wago.tools/hotfixes?product=wowf&search=38875%2070707%20traitcurrencysource",
        "https://wago.tools/db2/GameTips?build=1.60.1.70707",
        "https://www.method.gg/wow-forever/the-best-way-to-spend-your-legacy-points-in-wow-forever-best-legacy-talent-builds",
        "https://conquestcapped.com/guides/wow-forever/wow-forever-alt-leveling/"
      ],
      conf: "derived"
    },
    {
      id: "world",
      title: "Rulesets, layers and two-part names",
      why: "Forever has no realms. These systems decide who you can see, who you can group with and how you mail your alts.",
      steps: [
        "There are no realms. Each ruleset (Normal, PvP, Roleplay, Roleplay PvP, and Hardcore later) is one large shared world for your region (Blizzard).",
        "You can only group, join guilds, run dungeons and raid with players on your own ruleset and faction, and you can't mail across rulesets: the client says 'You can't send mail to that ruleset' (Blizzard; client text).",
        "Characters can't hop to another ruleset: to play somewhere else, you make a new character there. On PvP, one account gets one faction (Blizzard, Oct 22).",
        "Each ruleset runs several layers: copies of the world that keep crowds manageable. Layering stays after launch: 'there will always be some amount of layering' (Clay Stone of Blizzard, relayed by Kami Labs).",
        "Before the game moves you to another layer, it warns you: 'The world around you will refresh in…'. Get out of combat and somewhere safe, or click to refresh now. It can't refresh you mid-fight (client text).",
        "Friends and guildmates usually land on the same layer, because assignment weighs friends, guild, language and PvP balance. Crossing a zone border or leaving a group can still move you (Kami Labs).",
        "Every name has two parts, a main name and a secondary name, and the full pair is unique in your region (Blizzard). You can hide your secondary name over your head (Options > Nameplates > My Secondary Name), but it always shows in chat (Blizzard).",
        "Mail: any mailbox can send to other players or to your own characters (loading-screen tip). Type the full name, both parts. If the game can't find the player, copy the name exactly as chat shows it, and check this once on launch night.",
        "Test it once: send 1 copper from your main to a new alt. If it arrives, the two share a ruleset (the plan).",
        "Set Preferred Online Language once, in Options > System > Languages and Social. It's account-wide with a 24-hour cooldown, and you're matched with players who share it (Blizzard)."
      ],
      src: [
        "https://worldofwarcraft.blizzard.com/en-us/news/24315280",
        "https://worldofwarcraft.blizzard.com/en-us/news/24315643",
        "https://worldofwarcraft.blizzard.com/en-us/news/24302070",
        "https://worldofwarcraft.blizzard.com/en-us/news/24304161",
        "https://wago.tools/db2/GlobalStrings?build=1.60.1.70707",
        "https://wago.tools/db2/GameTips?build=1.60.1.70707",
        "https://kami-labs.fr/en/wow-forever/wow-forever-layering-correctifs/",
        "Account plan"
      ],
      conf: "derived"
    },
    {
      id: "camping",
      title: "Camping: Forever's campfires",
      why: "A campfire turns a roadside stop into an hour of buffs for everyone who sits down, and every profession adds something.",
      steps: [
        "An early quest in the starting areas introduces camping (Blizzard). Around level 5, find the adventurer outside your start hub and do 'The Great Outdoors' (warcraft.wiki.gg).",
        "A cook places a Basic Campfire (Cooking skill 1). It holds up to 3 more camp features, and each nearby player can add one (Blizzard).",
        "Sit or craft at the camp for 1 minute to get every feature's buff for an hour (Blizzard; game data).",
        "Features come from professions at skill 20, through starter-zone quests or profession trainers. Yours: Leatherworking's Camp Tent adds rested XP worth 5% of a level, and Skinning's Camp Chair gives +2% crit (Blizzard).",
        "All features share a 1-hour cooldown, and a new campfire can't go within 100 yards of another one (Blizzard; client text).",
        "Camp buffs don't stack with the matching class buff: the Fishing Bowl's 8% stats is exclusive with Blessing of Kings, and the Camp Chair with Moonkin Aura (Blizzard).",
        "Better campfires hold 5 and then 10 features, and camp items that need skill 140 or more drop in dungeons and raids (Blizzard).",
        "On PvP, an enemy player who finds your camp raises the risk, so pick quiet spots (Blizzard).",
        "Legacy perks help: Field Guide shortens the feature cooldown, and Permanence makes camp rest benefits last longer (game data)."
      ],
      src: [
        "https://worldofwarcraft.blizzard.com/en-us/news/24315280",
        "https://worldofwarcraft.blizzard.com/en-us/news/24301516",
        "https://warcraft.wiki.gg/wiki/Patch_1.60.1",
        "https://wago.tools/db2/GlobalStrings?build=1.60.1.70707",
        "https://wago.tools/db2/SpellCategory?build=1.60.1.70707",
        "https://wago.tools/db2/CurvePoint?build=1.60.1.70707"
      ],
      conf: "derived"
    }
  ],

  /* ---------- Launch night, click by click: Human Hunter in Northshire ---------- */
  firstHour: [
    { id: "companion", text: "Before 5 PM, open this companion on a second screen (or beside the game window) and set the main to level 1.", why: "It tracks your zone, training and talents as you level. Press + each time you ding.", src: [], conf: "derived" },
    { id: "play", text: "At 5:00 PM Central (3:00 PM PST), open Battle.net, choose WoW: Forever in the Game Version menu and click Play.", why: "That's Blizzard's launch time. Players report maintenance until then, so there's no early login.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315643", "https://worldofwarcraft.blizzard.com/en-us/news/24302093", "https://us.forums.blizzard.com/en/wow/t/2397285"], conf: "derived" },
    { id: "preset", text: "If the game asks you to Choose Your Experience Preset, click Enhanced.", why: "Blizzard's pick if you're unsure: A and D strafe, quest areas show on the map, and your bags open as one. You can change it in Options > System > Preset.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://worldofwarcraft.blizzard.com/en-us/news/24315643"], conf: "derived" },
    { id: "ruleset", text: "At character select, open the Ruleset dropdown, pick the ruleset you chose on the 'PvP or PvE?' page and wait 30–40 seconds for the list to refresh.", why: "Players report the list can show the wrong ruleset until it refreshes. All your characters should be Alliance and on that one ruleset.", src: ["https://us.forums.blizzard.com/en/wow/t/2396609", "https://us.forums.blizzard.com/en/wow/t/2397593"], conf: "derived" },
    { id: "addons", text: "Click AddOns. Check your addons are ticked, untick Olympus Hunter, leave 'Load out of date AddOns' off, and close the window.", why: "Everything was installed for the Forever client on Nov 1. Olympus Hunter is a tool for hunting Olympus players, and the out-of-date switch loads modules meant to stay off.", src: ["Account plan"], conf: "derived" },
    { id: "enter", text: "Select your Human Hunter and click Enter World. No Hunter reserved? Make one: Alliance, Human, Hunter, then type a Main Name and a Secondary Name.", why: "Every Forever name has two parts, and the full name must be unique in your region. HD or SD models only change looks.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://worldofwarcraft.blizzard.com/en-us/news/24304161", "https://wago.tools/db2/GlobalStrings?build=1.60.1.70707"], conf: "derived" },
    { id: "legacy", text: "In the world, press Y once.", why: "If the Legacy pane opens with points, the beta's 16 points survived: spend them on Thrill of Adventure. If it says it opens at level 25, plan on 0 (a server hotfix set the beta grant to 0).", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24307383", "https://wago.tools/hotfixes?product=wowf&search=38875%2070707%20traitcurrencysource"], conf: "derived" },
    { id: "language", text: "Press Escape > Options > System > Languages and Social, and set Preferred Online Language to English.", why: "It's account-wide with a 24-hour cooldown, and the game matches you with players who share it.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24302070"], conf: "derived" },
    { id: "autoloot", text: "While Options is open, check that Auto Loot is on.", why: "The Experience Preset can override it, so check it even if you set it before. It saves a click on every kill.", src: ["Account plan"], conf: "derived" },
    { id: "guide", text: "Open the Guidelime window and load the TUGs guide '1-6 Human'.", why: "It walks you through Northshire step by step. Questie's data comes from Classic, so Forever's new quests have no Questie markers: follow Guidelime.", src: ["https://www.curseforge.com/wow/addons/guidelime_tugs", "https://kami-labs.fr/en/wow-forever/addons-leveling-wow-forever/"], conf: "derived" },
    { id: "bar", text: "Press P for the Spellbook and drag Auto Shot and Raptor Strike onto your action bar if they aren't there.", why: "Auto Shot is your main attack at level 1, and Raptor Strike is your melee hit when a mob reaches you.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://www.warcrafttavern.com/forever/guides/hunter-leveling/"], conf: "derived" },
    { id: "quest", text: "Right-click the nearest NPC with a yellow ! to take your first quest, then follow Guidelime's steps.", why: "! means a quest to accept, and ? means one ready to turn in.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://www.curseforge.com/wow/addons/guidelime_tugs"], conf: "derived" },
    { id: "group", text: "For kill quests, invite the players fighting the same mobs (right-click their portrait > Invite), and accept their invites too.", why: "A mob belongs to the first player or group to hit it. In a packed start zone, a group shares the credit.", src: ["https://www.warcrafttavern.com/forever/guides/experience/", "https://wago.tools/db2/GlobalStrings?build=1.60.1.70707"], conf: "derived" },
    { id: "shoot", text: "To fight: press Tab to target a mob, stand still and start Auto Shot. If the mob reaches you, use Raptor Strike and step back.", why: "Auto Shot waits until you've stood still for half a second, and shots don't work inside 8 yards.", src: ["https://us.forums.blizzard.com/en/wow/t/2360696", "https://www.warcrafttavern.com/forever/guides/hunter-leveling/"], conf: "derived" },
    { id: "ammo", text: "If a shot fails with 'Out of ammo' or 'Must have ammo equipped in the ammo slot', right-click your arrows or bullets in your bags to equip them. Buy more from a bow or gun merchant; ask a guard where.", why: "Bows and guns can't fire without ammunition (the client's own tutorial), and Blizzard's Sep 24 notes confirm Forever's guns and bows use it.", src: ["https://wago.tools/db2/GlobalStrings?build=1.60.1.70707", "https://us.forums.blizzard.com/en/wow/t/2360696/1"], conf: "derived" },
    { id: "skin", text: "When a quest reward offers a profession card, take Skinning and learn it. From then on, skin every beast you kill (right-click its body after looting).", why: "Skinning is half your profession plan, and leather sells best in launch week.", src: ["https://www.curseforge.com/wow/addons/guidelime_tugs", "Account plan"], conf: "derived" },
    { id: "sell", text: "When your bags fill up, right-click a vendor, then right-click each gray item to sell it.", why: "Gray items are junk. If you sell something by mistake, buy it back on the Buyback tab.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { id: "train", text: "At level 4, visit the Hunter trainer (Guidelime shows where) for Serpent Sting and Aspect of the Monkey. At 6, train Hunter's Mark and Arcane Shot.", why: "New spells come from your trainer as you level. The Now tab lists each level's training.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707"], conf: "derived" },
    { id: "crafts", text: "At level 5, learn Apprentice Leatherworking at the first trainer you pass, and train Cooking and First Aid too.", why: "Crafting starts at level 5. Leatherworking makes your Agility gear and the Camp Tent; First Aid makes bandages and, in Forever, healing potions.", src: ["https://www.warcrafttavern.com/forever/guides/professions/", "https://wago.tools/db2/SkillLineAbility?build=1.60.1.70707", "Account plan"], conf: "derived" },
    { id: "camp", text: "Around level 5, find the adventurer outside your start hub (Northshire Abbey) and do 'The Great Outdoors' to learn camping.", why: "It unlocks campfires: sit at one for a minute and you get every camp feature's buff for an hour.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24301516", "https://warcraft.wiki.gg/wiki/Patch_1.60.1"], conf: "derived" },
    { id: "deathskip", text: "If Guidelime says to die on purpose (a death skip), go ahead and release to the Spirit Healer.", why: "Below level 10 it costs nothing and saves the walk. From 10 on, the Spirit Healer damages your gear and can give Resurrection Sickness.", src: ["https://www.curseforge.com/wow/addons/guidelime_tugs", "https://mein-mmo.de/wow-forever-level-guide/3/", "https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { id: "olympus", text: "On PvP: type /oly to see which Olympus guilds have room, and accept a guild invite only from a known recruiter.", why: "Olympus is on the PvP ruleset only: many guilds with Olympus in the name, and the addon shows their Lords and Captains. On Normal, look for another guild instead.", src: ["https://github.com/dnl-gentile/olympus-addon", "Account plan"], conf: "derived" },
    { id: "hearth", text: "When Guidelime says, talk to the innkeeper in Goldshire (Elwynn 43.8, 65.8) and make that inn your home.", why: "Your Hearthstone brings you back there, and it's where you'll log out for rested XP.", src: ["https://www.curseforge.com/wow/addons/guidelime_tugs", "https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { id: "flight", text: "On the 6-9 Elwynn guide, talk to the flight master at Lakeshire in Redridge (25.5, 59.4).", why: "A flight path only works after you've found it, and Lakeshire is the first one for Humans.", src: ["https://www.curseforge.com/wow/addons/guidelime_tugs", "https://wago.tools/db2/TaxiNodes?build=1.60.1.70707", "https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { id: "logout", text: "When you stop for the night, log out inside an inn or a city.", why: "Rested XP builds there and doubles your kill XP next session; the XP bar turns blue.", src: ["https://wago.tools/db2/GlobalStrings?build=1.60.1.70707", "https://www.warcrafttavern.com/forever/guides/experience/"], conf: "derived" },
    { id: "tame", text: "Later, at level 10: do the Hunter class quest chain to learn Tame Beast. Its last tame in Elwynn is a Young Forest Bear.", why: "From then on your pet tanks for you. Taming sets your armor to 0 for 20 seconds, so clear nearby mobs first.", src: ["https://wowforeverguides.com/leveling/hunter", "https://www.warcrafttavern.com/forever/guides/hunter/", "Account plan"], conf: "derived" }
  ],

  /* ---------- Glossary: lowercase terms match any case in the guide's text; capitalized ones match exactly ---------- */
  glossary: [
    { term: "Add (extra enemy)", def: "An extra enemy that joins a fight you started. 'Adds!' means more are coming.", conf: "derived" },
    { term: "addon", def: "A free program that changes the game's interface: maps, timers, bags. Yours come through CurseForge; anything that plays the game for you can get you banned.", src: ["Account plan"], conf: "derived" },
    { term: "aggro", def: "An enemy's attention. A mob with aggro on you is attacking you; pulling aggro means taking it off the tank.", conf: "derived" },
    { term: "AH", def: "Auction House: where players buy and sell. The Alliance houses in your cities share one market, the Alliance cut is 5%, and each ruleset has its own houses.", src: ["https://wago.tools/db2/GameTips?build=1.60.1.70707", "https://wago.tools/db2/AuctionHouse?build=1.60.1.70707", "https://wago.tools/db2/AuctionHouseRedirect?build=1.60.1.70707"], conf: "derived" },
    { term: "Aimed Shot", def: "A Hunter shot that's baseline at 20 in Forever: a 2-second cast with a 6-second cooldown shared with Multi-Shot. Your main shot.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24301515"], conf: "derived" },
    { term: "Alt (character)", def: "Any character other than your main.", conf: "derived" },
    { term: "ammo", def: "Arrows for bows, bullets for guns. Hunters can't fire without it: right-click it to equip, and buy more at a bow or gun merchant.", src: ["https://wago.tools/db2/GlobalStrings?build=1.60.1.70707", "https://us.forums.blizzard.com/en/wow/t/2360696/1"], conf: "derived" },
    { term: "AoE", def: "Area of effect: an ability that hits everything in an area, like Volley or Explosive Trap.", conf: "derived" },
    { term: "AP", def: "Attack Power: the stat behind physical damage. Hunters mostly want Ranged Attack Power (RAP).", conf: "derived" },
    { term: "Aspect", def: "A Hunter stance, one at a time: Hawk for damage, Monkey for dodging, Cheetah for travel (any hit dazes you), Pack for your group's speed.", src: ["https://www.warcrafttavern.com/forever/guides/hunter-leveling/"], conf: "derived" },
    { term: "Auto Shot", def: "The Hunter's automatic ranged attack. In Forever it fires only after you stand still for half a second.", src: ["https://us.forums.blizzard.com/en/wow/t/2360696"], conf: "derived" },
    { term: "Bank (storage)", def: "Item storage in the cities. Extra bank bag slots cost from 10 silver for the first to 400 gold for the eighth (client prices).", src: ["https://wago.tools/db2/BankBagSlotPrices?build=1.60.1.70707"], conf: "derived" },
    { term: "battle res", def: "Bringing a player back to life during a fight: Druids cast Rebirth, and a Warlock's Soulstone (placed beforehand) lets a player come back.", conf: "derived" },
    { term: "BG", def: "Battleground: an instanced PvP match. Battlegrounds can mix players from different rulesets, except Hardcore.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24302070"], conf: "derived" },
    { term: "BiS", def: "Best in slot: the best item for a gear slot. Forever's lists are guesses until people reach 60; the beta stopped at 30.", src: ["https://www.warcrafttavern.com/forever/guides/beta/"], conf: "derived" },
    { term: "BoE", def: "Bind on equip: you can trade or sell it until someone wears it.", conf: "derived" },
    { term: "BoP", def: "Bind on pickup: yours the moment you loot it, and it can't be traded.", conf: "derived" },
    { term: "boss", def: "The strongest enemy in a dungeon or raid, with special moves and the best loot.", conf: "derived" },
    { term: "buff", def: "A helpful effect on you, like a Blessing or Well Fed. Right-click its icon to cancel it.", src: ["https://wago.tools/db2/GameTips?build=1.60.1.70707"], conf: "derived" },
    { term: "Camp feature", def: "An object a profession adds to a campfire, like the Camp Tent or the Camp Chair. Each player adds one, and all features share a 1-hour cooldown.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24301516"], conf: "derived" },
    { term: "Camping", def: "Forever's campfire system: a cook places a campfire, others add profession features, and anyone who sits there for a minute gets an hour of buffs.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24301516"], conf: "derived" },
    { term: "CC (crowd control)", def: "Taking an enemy out of the fight without killing it, like Freezing Trap, Polymorph, Sap or Fear.", conf: "derived" },
    { term: "combo points", def: "The Rogue's and cat Druid's resource: builder attacks add them to the target, and finishers spend them.", conf: "derived" },
    { term: "contested zone", def: "A zone where both factions have flight paths, so enemy players are common on PvP.", src: ["https://wago.tools/db2/TaxiNodes?build=1.60.1.70707"], conf: "derived" },
    { term: "cooldown", def: "The wait before you can use an ability again.", conf: "derived" },
    { term: "corpse camping", def: "On PvP: an enemy player waiting by your body to kill you again when you come back. Resurrect out of sight, or wait them out.", conf: "derived" },
    { term: "corpse run", def: "Running your ghost from the graveyard back to your body to come back to life.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { term: "Craftsman's Writs", def: "Crafting orders that earn reputation with the Merchant's Favor factions, one of each type per day.", src: ["https://www.wow-professions.com/forever/merchants-favor-durotar-supply-azeroth-commerce", "Account plan"], conf: "derived" },
    { term: "crit", def: "A critical strike: a hit for extra damage. The Human racial Ruthless gives +1% crit chance in Forever.", src: ["https://us.forums.blizzard.com/en/wow/t/2360696/7"], conf: "derived" },
    { term: "CurseForge", def: "The app that installs and updates your addons. Get addons only there or from the author's own page.", conf: "derived" },
    { term: "dazed", def: "A short slow you get when you're hit in Aspect of the Cheetah or Pack, or hit from behind.", src: ["https://www.warcrafttavern.com/forever/guides/hunter-leveling/"], conf: "derived" },
    { term: "debuff", def: "A harmful effect, like a poison, a slow or a curse.", conf: "derived" },
    { term: "ding", def: "Leveling up. 'Ding!' means you just gained a level.", conf: "derived" },
    { term: "Disengage", def: "A Hunter ability that lowers your threat in dungeons. It's not an escape.", src: ["https://us.forums.blizzard.com/en/wow/t/2360696"], conf: "derived" },
    { term: "dispel", def: "Removing a buff from an enemy, or a debuff from a friend, with a spell like Cleanse or Remove Curse.", conf: "derived" },
    { term: "DoT", def: "Damage over time: an effect that keeps hurting its target, like Serpent Sting.", conf: "derived" },
    { term: "downranking", def: "Casting a low rank of a spell to save mana. In Forever low ranks lose most of their spell power, so it rarely pays.", src: ["https://us.forums.blizzard.com/en/wow/t/2360696"], conf: "derived" },
    { term: "DPS", def: "Damage per second, and the damage role in a group. Your Hunter is DPS.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { term: "dual spec", def: "Two saved talent builds you can swap between. Guides put it at level 40 for about 10 gold; the price isn't confirmed.", src: ["https://warcraft.wiki.gg/wiki/World_of_Warcraft:_Forever"], conf: "derived" },
    { term: "dungeon", def: "A private area for a group of 5, with bosses and loot. Forever adds 9 new ones.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315643"], conf: "derived" },
    { term: "durability", def: "Your gear's condition. It drops when you die, but not when an enemy player kills you. Repair at a vendor with an anvil icon.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://wago.tools/db2/GameTips?build=1.60.1.70707"], conf: "derived" },
    { term: "elite", def: "A mob much tougher than normal, with a gold dragon on its portrait. Often meant for a group.", conf: "derived" },
    { term: "Experience Preset", def: "Forever's first-login choice: Classic (original look, A and D turn you) or Enhanced (sharper models, A and D strafe, quest areas on the map, one bag). Change it any time in Options.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://worldofwarcraft.blizzard.com/en-us/news/24315643"], conf: "derived" },
    { term: "faction", def: "Alliance or Horde. On the PvP ruleset an account can only make characters on one faction.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24302070"], conf: "derived" },
    { term: "Feign Death", def: "A Hunter ability from level 30: you play dead and enemies drop the fight. 30-second cooldown, and your best escape.", src: ["https://www.warcrafttavern.com/forever/guides/hunter-leveling/"], conf: "derived" },
    { term: "flagged", def: "Marked for PvP: your faction symbol shows next to your portrait, and enemy players can attack you.", src: ["https://wago.tools/db2/GlobalStrings?build=1.60.1.70707"], conf: "derived" },
    { term: "flight path", def: "A flight master's route between towns. Talk to each flight master you pass to learn it. Forever has no flying mounts.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://lfcarry.com/guides/wow-forever-leveling"], conf: "derived" },
    { term: "gank", def: "Being attacked by an enemy player, usually a higher level, when you can't fight back. Part of life on the PvP ruleset.", conf: "derived" },
    { term: "gray items", def: "Poor-quality junk. Sell it to any vendor.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://wago.tools/db2/GameTips?build=1.60.1.70707"], conf: "derived" },
    { term: "grind", def: "Killing mobs over and over for XP or loot instead of questing.", conf: "derived" },
    { term: "Growl", def: "Your pet's taunt. Leave it on when you're alone; turn it off in dungeons so the pet doesn't steal enemies from the tank.", src: ["https://conquestcapped.com/guides/wow-forever/wow-forever-hunter-leveling/", "https://maxroll.gg/wow-forever/class-guides/hunter-leveling-guide"], conf: "derived" },
    { term: "Guidelime", def: "The addon that shows a step-by-step leveling guide in the game. You load the TUGs Forever guide into it.", src: ["https://www.curseforge.com/wow/addons/guidelime", "https://www.curseforge.com/wow/addons/guidelime_tugs"], conf: "derived" },
    { term: "guild", def: "A player club with its own chat. You can only invite characters on your own ruleset and faction.", src: ["https://wago.tools/db2/GlobalStrings?build=1.60.1.70707"], conf: "derived" },
    { term: "Hardcore", def: "A ruleset coming after launch where death is permanent. A dead Hardcore character can move to another ruleset.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://worldofwarcraft.blizzard.com/en-us/news/24302070"], conf: "derived" },
    { term: "healer", def: "The group role that keeps everyone alive: Priest, Druid, Paladin or Shaman.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { term: "Hearthstone", def: "An item that takes you back to the inn you set as home. Talk to an innkeeper to change it.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { term: "Honor", def: "PvP points from battlegrounds and other PvP. Guards and much lower-level players give none.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315643", "https://wago.tools/db2/GameTips?build=1.60.1.70707"], conf: "derived" },
    { term: "HoT", def: "Heal over time, like Renew or Rejuvenation.", conf: "derived" },
    { term: "Hunter's Mark", def: "A Hunter mark on one enemy: ranged attacks on it hit harder for everyone, and you keep seeing it through stealth.", src: ["https://www.warcrafttavern.com/forever/guides/hunter-leveling/", "https://playfulls.com/patch-notes/2026-10-30-datamined-hotfixes-before-launch"], conf: "derived" },
    { term: "interrupt", def: "Stopping an enemy's spell while it's being cast. Hunters have no interrupt of their own.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24301515"], conf: "derived" },
    { term: "kite", def: "Keeping an enemy slowed and at range while you shoot it. Concussive Shot, Wing Clip and Frost Trap are your tools.", src: ["https://www.warcrafttavern.com/forever/guides/hunter-leveling/"], conf: "derived" },
    { term: "layer", def: "One copy of the world inside a ruleset. The game moves players between layers to spread out crowds, and warns you first: 'The world around you will refresh'.", src: ["https://wago.tools/db2/GlobalStrings?build=1.60.1.70707", "https://kami-labs.fr/en/wow-forever/wow-forever-layering-correctifs/"], conf: "derived" },
    { term: "legacy challenge", def: "A one-time goal worth 1 Legacy point, like reaching 25 with a class or 150 in a crafting profession. There are 65 at launch.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24307383"], conf: "derived" },
    { term: "legacy points", def: "Forever's account-wide points from one-time challenges. Each character spends up to 16 of them at launch in three Legacy trees. Press Y.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24307383"], conf: "derived" },
    { term: "level colors", def: "A target's level shown in color: gray gives no XP, green is easy, yellow is even, orange and red are harder, and a skull is far above you.", src: ["https://www.warcrafttavern.com/forever/guides/experience/"], conf: "derived" },
    { term: "LFG", def: "Looking for group (LFM: looking for more). Forever has no automatic dungeon finder: groups form on the Looking for Group board and in chat.", src: ["https://lfcarry.com/guides/wow-forever-leveling"], conf: "derived" },
    { term: "LoS", def: "Line of sight. Spells and shots can't go through walls or pillars, so stepping behind one stops a caster from hitting you.", conf: "derived" },
    { term: "loot rules", def: "How a group shares drops. The leader changes them by right-clicking their own portrait.", src: ["https://wago.tools/db2/GameTips?build=1.60.1.70707"], conf: "derived" },
    { term: "macro", def: "A saved command (type /macro to make one) that runs several steps from one key. Macros and addons are fine; anything that plays for you isn't.", src: ["https://wago.tools/db2/GameTips?build=1.60.1.70707", "Account plan"], conf: "derived" },
    { term: "Main (character)", def: "Your primary character. Yours is the Human Hunter.", src: ["Account plan"], conf: "derived" },
    { term: "mailbox", def: "Found in towns. Mail coins and items to other players or your own characters on the same ruleset and faction.", src: ["https://wago.tools/db2/GameTips?build=1.60.1.70707", "https://wago.tools/db2/GlobalStrings?build=1.60.1.70707", "https://outof.games/news/9961-world-of-warcraft-forever-will-not-have-realms-big-changes-to-server-systems/"], conf: "derived" },
    { term: "mana", def: "What spells and special shots cost. It starts coming back 5 seconds after you stop casting, and faster when you drink.", src: ["https://wago.tools/db2/GlobalStrings?build=1.60.1.70707"], conf: "derived" },
    { term: "melee", def: "Fighting up close. Hunter shots don't work inside 8 yards, so Raptor Strike and Wing Clip are your melee tools.", src: ["https://www.warcrafttavern.com/forever/guides/hunter-leveling/"], conf: "derived" },
    { term: "Merchant's Favor", def: "A Forever currency. Fill Waylaid Crates with materials and hand them in at Three Corners in Redridge; Favor buys recipes and rewards.", src: ["https://www.wow-professions.com/forever/merchants-favor-durotar-supply-azeroth-commerce", "https://warcraft.wiki.gg/wiki/Patch_1.60.1"], conf: "derived" },
    { term: "mobs", def: "Monsters: any computer-controlled enemies (one is a mob).", conf: "derived" },
    { term: "riding", def: "The skill that lets you use a mount. It starts at 40, and Method lists 100 gold including your first mount (unconfirmed until launch).", src: ["https://www.method.gg/wow-forever/how-to-get-a-mount-in-wow-forever-cost-requirement-and-mount-options"], conf: "derived" },
    { term: "Multi-Shot", def: "A Hunter shot that hits up to 3 targets. It shares a 6-second cooldown with Aimed Shot.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24301515"], conf: "derived" },
    { term: "Need and Greed", def: "Loot rolls: Need if you'll wear it now, Greed if you only want to sell it.", conf: "derived" },
    { term: "NPC", def: "Non-player character: quest givers, vendors, trainers and guards.", conf: "derived" },
    { term: "Olympus", def: "Asmongold's guild network on the PvP ruleset: many guilds with Olympus in the name, since each guild caps at about 1,000 members.", src: ["https://github.com/dnl-gentile/olympus-addon", "https://lfcarry.com/guides/wow-forever-guilds"], conf: "derived" },
    { term: "party", def: "A group of up to 5 players. Members share quest credit and split kill XP.", src: ["https://wago.tools/db2/GlobalStrings?build=1.60.1.70707", "https://www.warcrafttavern.com/forever/guides/experience/"], conf: "derived" },
    { term: "pet happiness", def: "A Hunter pet's mood: Happy pets do 125% damage, Unhappy ones 75%. Feed your pet out of combat.", src: ["https://www.warcrafttavern.com/forever/guides/hunter/"], conf: "derived" },
    { term: "proc", def: "A random effect that triggers off an attack or a spell, like a free cast.", conf: "derived" },
    { term: "PUG", def: "Pick-up group: strangers grouped for one run.", conf: "derived" },
    { term: "pull", def: "Starting a fight on purpose, ideally with one mob. In a group, let the tank pull.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { term: "PvE", def: "Player versus environment: fighting monsters. Forever's PvE ruleset is called Normal.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { term: "PvP", def: "Player versus player. On the PvP ruleset, enemy players can attack you through much of the open world.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { term: "quest log", def: "Your list of quests and objectives (L). Abandon a quest there if the log fills up.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { term: "Questie", def: "A quest-marker addon. Its data comes from Classic, so Forever's new quests have no Questie markers; follow Guidelime instead.", src: ["https://kami-labs.fr/en/wow-forever/addons-leveling-wow-forever/"], conf: "derived" },
    { term: "raid", def: "Big group content. Forever's raids: Barrow Deeps (10 players), Hyjal Summit (20) and Onyxia's Lair (40).", src: ["Account plan"], conf: "derived" },
    { term: "rare mob", def: "A special mob with a silver dragon on its portrait and better-than-average loot.", src: ["https://wago.tools/db2/GameTips?build=1.60.1.70707"], conf: "derived" },
    { term: "reagent bag", def: "A bag only for crafting materials. Forever gives it its own slot next to your normal bags.", src: ["https://www.warcrafttavern.com/forever/guides/professions/", "https://wago.tools/db2/ItemSparse?build=1.60.1.70707"], conf: "derived" },
    { term: "repair", def: "Fixing your gear's durability at a vendor with an anvil icon, for a fee.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { term: "reputation", def: "Your standing with a faction. The reputation tab on your character sheet shows it.", src: ["https://wago.tools/db2/GameTips?build=1.60.1.70707"], conf: "derived" },
    { term: "respec", def: "Resetting your talents or Legacy perks at a trainer for gold. It gets pricier the more often you do it.", src: ["https://wago.tools/db2/GameTips?build=1.60.1.70707", "https://conquestcapped.com/guides/wow-forever/wow-forever-alt-leveling/"], conf: "derived" },
    { term: "Rested XP", def: "Bonus XP that builds while you're logged out in an inn or city. It doubles kill XP (not quest XP) until used up, and the XP bar turns blue.", src: ["https://wago.tools/db2/GlobalStrings?build=1.60.1.70707", "https://www.warcrafttavern.com/forever/guides/experience/"], conf: "derived" },
    { term: "Resurrection Sickness", def: "A temporary weakness after you resurrect at the Spirit Healer. Avoid fights until it wears off.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { term: "ruleset", def: "Forever's replacement for realms: Normal, PvP, Roleplay or Roleplay PvP (Hardcore later). You only play with people on your own ruleset.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://worldofwarcraft.blizzard.com/en-us/news/24302070"], conf: "derived" },
    { term: "secondary name", def: "The second half of every Forever name, like a surname. Hide it over your head in Options > Nameplates; it still shows in chat.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24304161", "https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { term: "Skyborne", def: "Forever's new race. Alliance Skyborne can be Druid, Hunter, Mage, Rogue or Warrior, start on Zephras Isle, and need the Heroic Pack or higher.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://worldofwarcraft.blizzard.com/en-us/news/24315643"], conf: "derived" },
    { term: "snare", def: "An effect that slows movement, like Concussive Shot or Wing Clip.", conf: "derived" },
    { term: "spec", def: "Your talent focus. A Hunter's are Beast Mastery, Marksmanship and Survival.", conf: "derived" },
    { term: "Spelunker", def: "The Novice, Experienced and Master Spelunker Legacy challenges: each one means clearing every dungeon on its list.", src: ["https://wago.tools/db2/TraitCurrencySource?build=1.60.1.70707", "Account plan"], conf: "derived" },
    { term: "Spirit (stat)", def: "The stat that speeds up health and mana regeneration out of combat. Humans get +10% Spirit.", src: ["https://us.forums.blizzard.com/en/wow/t/2360696/7"], conf: "derived" },
    { term: "spirit healer", def:"The angel at a graveyard who resurrects you on the spot, at the cost of durability and maybe Resurrection Sickness. Free under level 10.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://mein-mmo.de/wow-forever-level-guide/3/"], conf: "derived" },
    { term: "Spy (addon)", def: "A PvP addon that warns you when enemy players are near.", src: ["Account plan"], conf: "derived" },
    { term: "SR", def: "Soft reserve: a raid loot rule where each player reserves an item and only those players roll on it.", conf: "derived" },
    { term: "stealth", def: "Rogues and cat Druids can turn nearly invisible until they attack. Hunter's Mark and Flare reveal them.", src: ["https://www.warcrafttavern.com/forever/guides/hunter-leveling/"], conf: "derived" },
    { term: "stun", def: "An effect that stops you from acting for a few seconds. The Human racial Will to Survive breaks stuns.", src: ["https://www.method.gg/wow-forever/wow-forever-hunter-leveling-guide-and-talents"], conf: "derived" },
    { term: "Summon Hawk", def: "A Beast Mastery talent at 25: up to 2 hawks fight next to your pet, 18 seconds each.", src: ["https://us.forums.blizzard.com/en/wow/t/2360696", "https://www.warcrafttavern.com/forever/guides/hunter-leveling/"], conf: "derived" },
    { term: "Tag", def: "Hitting a mob first, which makes it yours: only you and your group get its kill credit and loot.", src: ["https://www.warcrafttavern.com/forever/guides/experience/"], conf: "derived" },
    { term: "talent", def: "A point you get each level from 10 (51 by 60) and spend in one of three trees. Unlearning costs gold.", src: ["https://wago.tools/db2/TraitDefinition?build=1.60.1.70707", "https://wago.tools/db2/GameTips?build=1.60.1.70707"], conf: "derived" },
    { term: "Talented", def: "A Legacy perk that starts your talent points earlier: level 9 at rank 1, level 5 at rank 5. You still get 51 at most.", src: ["https://wago.tools/db2/TraitDefinition?build=1.60.1.70707"], conf: "derived" },
    { term: "tank", def: "The group role that holds the enemies' attention: Warrior, Druid or Paladin.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { term: "taunt", def: "Forcing an enemy to attack you. Tanks taunt, and so does your pet's Growl.", conf: "derived" },
    { term: "threat", def: "The hidden score that decides who a mob attacks. Damage and healing build it; Feign Death and Disengage lower yours.", src: ["https://www.warcrafttavern.com/forever/guides/hunter-leveling/"], conf: "derived" },
    { term: "Thrill of Adventure", def: "A Legacy perk: at 5 ranks, each killing blow out in the world gives back 5% of your health and mana over 10 seconds. The usual first pick.", src: ["https://wago.tools/db2/TraitDefinition?build=1.60.1.70707", "https://www.method.gg/wow-forever/the-best-way-to-spend-your-legacy-points-in-wow-forever-best-legacy-talent-builds"], conf: "derived" },
    { term: "trainer", def: "An NPC who teaches your class's spells, or a profession, for coin. Ask a guard if you can't find one.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" },
    { term: "trap", def: "Hunter traps work in combat in Forever (30-second cooldown), and you can have one fire and one ice trap out at once.", src: ["https://us.forums.blizzard.com/en/wow/t/2360696"], conf: "derived" },
    { term: "trash", def: "The ordinary mobs between the bosses in a dungeon or raid.", conf: "derived" },
    { term: "TUGs", def: "The free Forever leveling route you load into Guidelime, written on the beta.", src: ["https://www.curseforge.com/wow/addons/guidelime_tugs"], conf: "derived" },
    { term: "Waylaid Crates", def: "Crates that drop in the open world. Fill one with the listed materials for Merchant's Favor, or sell it on the Auction House.", src: ["https://www.wow-professions.com/forever/merchants-favor-durotar-supply-azeroth-commerce"], conf: "derived" },
    { term: "Well Fed", def: "The buff from eating cooked food. In Forever it also gives +5% XP from kills.", src: ["https://wago.tools/db2/SpellEffect?build=1.60.1.70707"], conf: "derived" },
    { term: "wipe", def: "When the whole group dies.", conf: "derived" },
    { term: "XP", def: "Experience points: fill the bar to level up. 1 to 60 takes about 4.08 million XP in Forever (Warcraft Tavern).", src: ["https://www.warcrafttavern.com/forever/guides/experience/"], conf: "derived" },
    { term: "Zephras Isle", def: "The Skyborne starting island, levels 1 to 12.", src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280"], conf: "derived" }
  ],

  /* ---------- Mastery ladder per class (stages: learn 1-20, solid 20-40, expert 40-60, raid 60) ---------- */
  mastery: {
    Hunter: {
      learn: [
        "Stand still for Auto Shot: it fires after half a second standing, and no shot works inside 8 yards. Raptor Strike, then step back.",
        "Keep ammunition equipped (right-click it): bows and guns can't fire without it.",
        "At 10, do the class quest chain for Tame Beast. Send the pet in and let it land 2–3 hits before you shoot.",
        "Keep Aspect of the Hawk up while shooting (from 10), and train every rank of Mend Pet (12): the pet is your tank.",
        "Kite with Concussive Shot (8) and Wing Clip (12), and feed your pet out of combat to keep it Happy (125% damage)."
      ],
      solid: [
        "From 20, Aimed Shot on cooldown (2 s cast, 6 s cooldown shared with Multi-Shot); Multi-Shot instead on 2 or more mobs.",
        "At 25 as Beast Mastery, keep 2 hawks up with Summon Hawk and recast only as one expires (18 s each).",
        "Freezing Trap (20) works in combat: trap the extra mob. Frost Trap (28) slows a whole group.",
        "Feign Death (30) is your reset: bind it, and use it to drop threat or escape a gank.",
        "In dungeons turn Growl off and let the tank pull. Around 23+, upgrade to a faster cat (Starving Mountain Lion, Hillsbrad)."
      ],
      expert: [
        "Buy riding the moment you hit 40. Then take the Bestial Wrath talent, and train Volley and Aspect of the Pack (the plan).",
        "Explosive Trap (34) and Volley (40) for stacked packs, when your mana allows.",
        "On PvP: Hunter's Mark keeps a stealthed rogue visible, Flare (32) reveals stealth, and Will to Survive breaks a stun-lock.",
        "Never fight in Aspect of the Cheetah or Pack: any hit dazes you.",
        "At 58 and 60, read the Aspect of the Hawk and Trueshot Aura tooltips: the late-October hotfixes changed their lower ranks."
      ],
      raid: [
        "Respec to Marksmanship 5/41/5 first (ranged and easier), then Survival 5/11/35 once you have two good melee weapons and know the fights (the plan).",
        "Marksmanship: Aimed Shot and Sniper Shot on cooldown, Arcane Shot between, Rapid Fire on cooldown; Auto Shot keeps firing during casts.",
        "Trueshot Aura is raid-wide but only adds Ranged Attack Power. Keep Hunter's Mark on the boss: rank 4 adds 143 Ranged Attack Power for every attacker.",
        "Bring ammo in bulk, plus consumables. Nobody has tested level-60 Hunter damage yet; the beta stopped at 30."
      ],
      src: [
        "https://worldofwarcraft.blizzard.com/en-us/news/24301515",
        "https://us.forums.blizzard.com/en/wow/t/2360696",
        "https://www.warcrafttavern.com/forever/guides/hunter-leveling/",
        "https://www.warcrafttavern.com/forever/guides/hunter/",
        "https://conquestcapped.com/guides/wow-forever/wow-forever-hunter-leveling/",
        "https://maxroll.gg/wow-forever/class-guides/hunter-leveling-guide",
        "https://talentsforever.com/export/hunter.json",
        "https://playfulls.com/patch-notes/2026-10-30-datamined-hotfixes-before-launch",
        "Account plan"
      ],
      conf: "derived"
    },
    Warrior: {
      learn: [
        "Rage builds as you hit and get hit, and drains away out of combat: chain your pulls.",
        "Charge in, Rend mobs that will live a while, and spend spare rage on Heroic Strike.",
        "Do the level 10 Defensive Stance quest right away: it also teaches Sunder Armor and Taunt.",
        "Tactical Mastery is baseline at 14; before that, every stance swap throws your rage away.",
        "Carry food and bandages: Victory Rush at 20 is your first self-heal (10% after each kill)."
      ],
      solid: [
        "Level Protection with a shield, the most-planned leveling build: blocks, dodges and parries give rage.",
        "Battle Shout, Charge (Vanguard lets you stay in Defensive Stance), Revenge when it lights up, Thunder Clap on packs, Victory Rush after kills.",
        "Do The Affray at 30: Berserker Stance and Intercept come from it, not from the trainer.",
        "Tank dungeons on the way: Thunder Clap and Demoralizing Shout on packs; Concussion Blow or Intimidating Shout when a pull goes wrong."
      ],
      expert: [
        "Shield Slam on cooldown from 40, and Shield Block to force blocks and Revenge procs.",
        "Rage comes from weapon speed in Forever, so a slow, hard-hitting weapon still matters.",
        "Ignore beta talent lists with Boundless Rage, Improved Cleave or Improved Taunt: those were removed or made baseline.",
        "Don't plan around Classic gear lists or racial weapon bonuses: Forever changed both."
      ],
      raid: [
        "Raid damage: Fury 17/34/0. Bloodthirst and Whirlwind on cooldown, Heroic Strike or Cleave with spare rage, Execute under 20%, Death Wish and Recklessness for burn phases.",
        "Raid tank: the Protection 7/5/39 build you leveled with. Shield Slam, then Revenge, then Sunder Armor.",
        "Battle Shout is raid-wide.",
        "No Forever raid rotation is published yet; these come from the talent text."
      ],
      src: [
        "https://worldofwarcraft.blizzard.com/en-us/news/24301514",
        "https://www.warcrafttavern.com/forever/guides/warrior/",
        "https://www.warcrafttavern.com/forever/guides/warrior-leveling/",
        "https://www.method.gg/wow-forever/wow-forever-warrior-leveling-guide-and-talents",
        "https://talentsforever.com/warrior/leveling",
        "https://talentsforever.com/warrior/builds",
        "https://wow.gg/guides/wow-forever-fury-warrior-beta",
        "https://us.forums.blizzard.com/en/wow/t/2360696/7"
      ],
      conf: "derived"
    },
    Paladin: {
      learn: [
        "Before the pull: Blessing of Might, Retribution Aura and a Seal. Judgement as you run in: it's off the global cooldown and keeps your Seal.",
        "Holy Strike (6) on cooldown; heal yourself with Holy Light between pulls and drink often.",
        "Divine Protection (6) is a short immunity: bubble, then heal or run.",
        "Do The Tome of Divinity at 12 for Redemption, your resurrection spell.",
        "Until Consecration at 20 you have no AoE, so pull one mob at a time."
      ],
      solid: [
        "Level Retribution with a slow two-hander: Seal of Command from 20 (Seal of Righteousness on a fast one-hander).",
        "Consecration when 2 or more mobs are on you. Blessing of Kings is baseline at 20.",
        "Hammer of Justice stops a caster or a runner; Blessing of Freedom breaks slows and roots.",
        "Divine Shield (34) for real emergencies. Save Lay on Hands for the moment you'd otherwise die: it costs all your mana."
      ],
      expert: [
        "Take dual spec at 40 and add Holy for dungeon healing (the plan).",
        "Cleanse (42) removes poison, disease and magic; Hammer of Wrath finishes mobs from 44.",
        "To tank: Seal of Fury (10) and its taunting Judgement, with Righteous Fury on only while you tank.",
        "Ignore beta lists naming Voice of Truth, Twist of Light or Instrument of Law: removed in the Oct 28–30 rebuild."
      ],
      raid: [
        "The plan: Holy 32/11/8 as a raid healer, with Retribution 12/8/31 (the most-used level-60 build) as the fallback.",
        "Holy: Holy Light and Flash of Light, Holy Shock, and Light's Vigil for bursts of party healing.",
        "Blessings for the raid. Salvation is its own spell now and doesn't take a Blessing slot (Oct 15).",
        "Paladin raid play isn't published yet; read your tooltips when raids open."
      ],
      src: [
        "https://www.warcrafttavern.com/forever/guides/paladin-leveling/",
        "https://www.method.gg/wow-forever/wow-forever-paladin-leveling-guide-and-talents",
        "https://talentsforever.com/paladin/builds",
        "https://us.forums.blizzard.com/en/wow/t/2360696/6",
        "https://us.forums.blizzard.com/en/wow/t/2360696/7",
        "https://warcraft.wiki.gg/wiki/Paladin_abilities_(Forever)",
        "Account plan"
      ],
      conf: "derived"
    },
    Rogue: {
      learn: [
        "Stealth up to a mob, open, build combo points with Sinister Strike and finish with Eviscerate at 3–5 points.",
        "Slice and Dice early in a fight. Don't switch targets while building combo points: they stay on the old target.",
        "Train Pick Lock early and skill it on boxes: the poison quest at 20 needs Lockpicking 80.",
        "Kick casters, and use Gouge to buy time for a bandage."
      ],
      solid: [
        "Level Combat with any one-hander (Hack and Slash covers every weapon type), and Riposte after each parry.",
        "Instant Poison on both weapons after the poison quest; Deadly Poison only for long fights.",
        "Openers: Cheap Shot from 26, or Ambush (18) with a dagger in your main hand.",
        "Two mobs: Blade Flurry (30) with Evasion. Vanish and Distract arrive at 22; don't Distract near enemy players unless you're baiting."
      ],
      expert: [
        "Adrenaline Rush (40) with Blade Flurry is your burst. There's no AoE farming for a Rogue.",
        "Sap no longer breaks Stealth in Forever.",
        "Classic builds with Dagger Specialization or Improved Backstab don't exist here, and Human Ruthless is 1% crit now.",
        "In Stealth you can scout and carry quest items through contested zones for your other characters."
      ],
      raid: [
        "Combat 18/33/0 is the raid default with any weapon; Assassination 38/11/2 only with two good daggers (Mutilate).",
        "Keep Slice and Dice up, and use Blade Flurry and Adrenaline Rush together on cooldown.",
        "Feint drops threat; Kick, Gouge, Blind and Kidney Shot are your control.",
        "Expose Armor no longer blocks Sunder Armor, so use it in long fights if the raid wants it."
      ],
      src: [
        "https://news.blizzard.com/en-gb/article/24310968",
        "https://www.warcrafttavern.com/forever/guides/rogue/",
        "https://www.warcrafttavern.com/forever/guides/rogue-leveling/",
        "https://conquestcapped.com/guides/wow-forever/wow-forever-rogue-leveling/",
        "https://www.method.gg/wow-forever/wow-forever-rogue-leveling-guide-and-talents",
        "https://lfcarry.com/guides/wow-forever-rogue-pve",
        "https://talentsforever.com/export/rogue.json",
        "https://us.forums.blizzard.com/en/wow/t/2360696/7"
      ],
      conf: "derived"
    },
    Priest: {
      learn: [
        "Power Word: Shield before the pull, open with Mind Blast, add Shadow Word: Pain, then wand.",
        "Take Wand Specialization first. Wands no longer scale with spell damage, so upgrade the wand itself.",
        "Stand still for half a second before the wand fires.",
        "Buy only the spell ranks you use: save for the mount at 40."
      ],
      solid: [
        "Level Shadow. Spirit Tap mostly removes drinking if you pull the next mob within 15 seconds; Mind Flay (a talent) finishes and slows.",
        "Devouring Plague (20) on tough mobs: its damage heals you. Every race has it now, and Fear Ward too.",
        "Shadow Word: Death (32) only when it will kill: a target that survives hits you back for 30% of your max health.",
        "Psychic Scream if more than 2 mobs reach you; Vampiric Embrace keeps you up in packs."
      ],
      expert: [
        "Shadowform (around 42 on the plan's order): stay in it while you level.",
        "In dungeons heal with Heal or Greater Heal rather than spamming Flash Heal; low ranks lose most of their spell power.",
        "Ignore beta guides naming Binding Heal, Lightwell or Divine Spirit as talents: those trees are gone.",
        "Move on when mobs turn green: their XP drops off."
      ],
      raid: [
        "The plan: Holy 19/32/0 (Prayer of Mending) for raids. Discipline 33/18/0 (shields, Penance, Power Infusion) is the other common healer build.",
        "Pre-shield the tank; Flash Heal for emergencies, Heal or Greater Heal for planned casts, Renew for steady damage, Prayer of Healing for group damage.",
        "Power Word: Fortitude and Shadow Protection for the whole raid.",
        "Save Power Infusion and Inner Focus for planned bursts."
      ],
      src: [
        "https://us.forums.blizzard.com/en/wow/t/2360696",
        "https://wago.tools/db2/Spell?build=1.60.1.70707",
        "https://maxroll.gg/wow-forever/class-guides/priest-leveling-guide",
        "https://conquestcapped.com/guides/wow-forever/wow-forever-priest-leveling/",
        "https://www.warcrafttavern.com/forever/guides/priest-leveling/",
        "https://www.method.gg/wow-forever/wow-forever-priest-leveling-guide-and-talents",
        "Account plan"
      ],
      conf: "derived"
    },
    Shaman: {
      learn: [
        "Lightning Shield and Rockbiter before the pull, Lightning Bolt to pull, then melee with Earth Shock as filler (it also interrupts).",
        "Do Call of Fire at 10 for Searing Totem. Its middle steps are level 14, so bring a friend or wait until 12–14.",
        "Take Improved Ghost Wolf 2/2 before 20: Ghost Wolf becomes instant and works indoors.",
        "Drop only the totems you need, and use Totemic Recall after fights to get mana back."
      ],
      solid: [
        "Level Enhancement: Stormstrike (25) on cooldown, Flame Shock kept up, and 5 Maelstrom Weapon stacks spent on an instant Lightning Bolt.",
        "From 30, a two-hander with Windfury Weapon.",
        "Fire Nova explodes around your Fire totem, so drop one first. Magma Totem (26) and Chain Lightning (32) for packs.",
        "Watch your mana in dungeons: Stormstrike, Shocks and Fire Nova drain it fast."
      ],
      expert: [
        "Rage of the Farseer (40) for burst windows, and Earthbind Totem to kite a pack.",
        "Windfury Weapon on your own weapon turns off your Windfury Totem's benefit for you.",
        "Call of the Elements drops several totems at once; keep the Totem Bar lean.",
        "Ignore beta builds naming Call of Thunder or Improved Fire Nova: changed or removed."
      ],
      raid: [
        "The plan: Restoration 0/10/41 for raids. Enhancement 18/33/0 is the most-used level-60 build if you'd rather deal damage.",
        "Restoration: Water Shield, Healing Wave and Lesser Healing Wave, Chain Heal on stacked groups, Riptide on the tank, Mana Tide Totem for your group.",
        "Raid-wide totems since Oct 15: Strength of Earth, Grace of Air, Windfury and Flametongue.",
        "Reincarnation and Ancestral Spirit help the raid recover from wipes."
      ],
      src: [
        "https://www.warcrafttavern.com/forever/guides/shaman-leveling/",
        "https://conquestcapped.com/guides/wow-forever/wow-forever-shaman-totem-quests/",
        "https://www.method.gg/wow-forever/wow-forever-shaman-leveling-guide-and-talents",
        "https://talentsforever.com/shaman/leveling",
        "https://talentsforever.com/shaman/builds",
        "https://us.forums.blizzard.com/en/wow/t/2360696/6",
        "Account plan"
      ],
      conf: "derived"
    },
    Mage: {
      learn: [
        "Frost Armor and Arcane Intellect before you head out. Pull with Frostbolt and keep casting while the mob is slowed.",
        "Conjure your own food and water; never buy drinks.",
        "If a mob reaches you: Frost Nova, step back, keep casting.",
        "Finish low mobs with Fire Blast or the wand. Wands don't scale with spell power and need half a second standing still."
      ],
      solid: [
        "Level Frost: on a frozen target, Ice Lance (300% damage, 8 s cooldown) and Frostbolt for Shatter crits.",
        "Ice Block (25) when you're stunned and low, after Blink and Frost Nova. Ice Barrier comes at 40.",
        "Don't downrank Frostbolt: low ranks lose most of their spell damage.",
        "Teleports from 20 and portals from 40 make you the account's taxi."
      ],
      expert: [
        "AoE farming: gather a pack, Frost Nova, Blizzard, Cone of Cold as they break free, Arcane Explosion to finish. Test a spot first: Forever's AoE limits aren't confirmed.",
        "Use a mana gem before a big pull; Cold Snap resets Frost Nova, Ice Block and Ice Barrier.",
        "Ice Block has a 5-minute cooldown, so use it late.",
        "Ignore beta orders naming Piercing Ice or Arcane Focus: removed."
      ],
      raid: [
        "The plan: Fire 16/32/3 for raids, from the newest tier lists. Arcane 38/10/3 is the most-used level-60 build. Nobody has tested level 60 yet.",
        "Arcane: build Arcane Blast to 3–4 stacks, cast Arcane Wrath, spend Missile Barrage on Arcane Missiles, and burst with Arcane Power and Presence of Mind.",
        "When mana runs low, drop the stacks; use mana gems and Evocation.",
        "Arcane Brilliance, Remove Lesser Curse, Polymorph and Counterspell for the raid."
      ],
      src: [
        "https://us.forums.blizzard.com/en/wow/t/2360696",
        "https://playfulls.com/patch-notes/2026-10-30-datamined-hotfixes-before-launch",
        "https://www.method.gg/wow-forever/wow-forever-mage-leveling-guide-and-talents",
        "https://conquestcapped.com/guides/wow-forever/wow-forever-mage-leveling/",
        "https://lfcarry.com/guides/wow-forever-mage",
        "https://www.warcrafttavern.com/forever/guides/mage-leveling/",
        "https://talentsforever.com/mage/builds",
        "Account plan"
      ],
      conf: "derived"
    },
    Warlock: {
      learn: [
        "Pull from range with Bane of Agony and Corruption, then wand while they tick.",
        "Keep your demon on passive and send it in yourself.",
        "Life Tap whenever your health is higher than your mana.",
        "Don't cast Searing Pain as Affliction: its threat pulls the mob off your demon."
      ],
      solid: [
        "Level Affliction: Corruption is instant from 14, Siphon Life comes at 30, and then Drain Life replaces the wand when you need health.",
        "For a second mob: DoT it and Fear it, fight the first with your demon, and Fear it again when it comes back.",
        "Cast the instant Shadow Bolt from Nightfall procs, and don't waste DoTs on mobs about to die.",
        "Healthstones and Soulstones for your groups; Ritual of Summoning needs 2 helpers."
      ],
      expert: [
        "Wrack (40) once your DoTs are up; it needs Siphon Life.",
        "Howl of Terror (40) peels a pack, and the Voidwalker can hold 2 mobs.",
        "Banes and Curses are separate now: one Bane plus one Curse per target.",
        "Don't count on a free Felsteed at 40: guides disagree."
      ],
      raid: [
        "Affliction 40/11/0, the same build you leveled with: Corruption, Bane of Agony (Bane of Doom on long fights), Siphon Life, Wrack, and Drain as filler.",
        "Curse of the Elements if no other Warlock has it up.",
        "Demonic Sacrifice on the Imp for +15% Shadow damage, and a Spellstone on your weapon.",
        "Warcraft Tavern says the old 16-debuff limit is gone, so your DoTs are safe in raids."
      ],
      src: [
        "https://wago.tools/db2/Spell?build=1.60.1.70707",
        "https://us.forums.blizzard.com/en/wow/t/2360696",
        "https://www.method.gg/wow-forever/wow-forever-warlock-leveling-guide-and-talents",
        "https://www.warcrafttavern.com/forever/guides/warlock/",
        "https://www.warcrafttavern.com/forever/guides/warlock-leveling/",
        "https://conquestcapped.com/guides/wow-forever/wow-forever-warlock-leveling/",
        "https://maxroll.gg/wow-forever/class-guides/warlock-leveling-guide",
        "https://lfcarry.com/guides/wow-forever-warlock"
      ],
      conf: "derived"
    },
    Druid: {
      learn: [
        "Levels 1–9: Wrath and Moonfire, finish in melee, and Rejuvenation between fights.",
        "Do the form quests: Bear at 10, Aquatic at 16, Cat at 20. They're your biggest power spikes.",
        "Bear (10–19): Enrage, Demoralizing Roar (not on casters), Maul, and Swipe on 2–3 mobs.",
        "Form damage uses your weapon's damage, so don't keep an old weapon."
      ],
      solid: [
        "Cat from 20: Prowl in, open from behind, Claw or Shred to 4–5 combo points, then Rip on long fights or Ferocious Bite (24) on short ones.",
        "Cancel form to heal between pulls; Furor 5/5 keeps your Energy when you shift back.",
        "Keep Mark of the Wild and Thorns up. Omen of Clarity (20) and Nature's Grasp (10) are trainer spells now, not talents.",
        "For packs of green mobs, Bear with Swipe beats Cat."
      ],
      expert: [
        "Primal Bite is the 31-point capstone (40 at the earliest), and Berserk is gone since the Oct 30 hotfix.",
        "Travel Form makes you the account's best gatherer, and Prowl gets you to contested nodes.",
        "Use Innervate and Barkskin freely; Rebirth is your combat resurrection.",
        "Don't spend points on Shifting Power while leveling."
      ],
      raid: [
        "Restoration 11/0/40: Rejuvenation on the tanks, Regrowth for spikes, Swiftmend (it uses up your own HoT), and Wild Growth for a party taking damage.",
        "Nature's Swiftness plus Healing Touch for emergencies, and Tranquility for raid-wide damage.",
        "Innervate a healer and Rebirth a dead tank or healer; Abolish Poison and Remove Curse as needed.",
        "Leader of the Pack or Moonkin Form give the raid crit."
      ],
      src: [
        "https://worldofwarcraft.blizzard.com/en-us/news/24301515",
        "https://conquestcapped.com/guides/wow-forever/wow-forever-druid-leveling/",
        "https://us.forums.blizzard.com/en/wow/t/2360696",
        "https://talentsforever.com/druid/changes",
        "https://www.warcrafttavern.com/forever/guides/druid-leveling/",
        "https://www.method.gg/wow-forever/wow-forever-druid-leveling-guide-and-talents",
        "https://games.gg/world-of-warcraft/guides/wow-forever-druid-leveling-guide/",
        "https://wowforever.be/news/druids-and-paladins-get-reshuffled-talent-trees/"
      ],
      conf: "derived"
    }
  },

  /* ---------- Noise: claims from video titles, descriptions and written recaps, each judged against Blizzard's posts
     or the client. verdict: confirmed = the game client's own data or text shows it; blizzard = an official statement
     not yet visible in game data; unconfirmed = players, a guide or a datamine only; wrong = Blizzard, the game data or
     a newer source contradicts it. Nobody here watched the videos: a video claim is what its title says. ---------- */
  noise: [
    {
      claim: "The beta's 16 free Legacy points carry over to launch.",
      seenIn: "The client's own text for the 'Played in the WoW: Forever Beta' achievement ('Earn 16 Legacy Points'), and beta recaps such as Icy Veins' 'Players Getting Free Legacy Points for Testing' and Warcraft Tavern's 'Blizzard to Grant Legacy Points for WoW Forever Beta Testing'.",
      verdict: "wrong",
      why: "Blizzard (Kaivax) said the grant was for testing and would last until the end of the beta. A server hotfix for the launch build on Oct 31 sets the grant to 0. Plan on 0, and press Y on launch night to see.",
      src: ["https://us.forums.blizzard.com/en/wow/t/legacy-points-for-beta-testing/2368776", "https://wago.tools/hotfixes?product=wowf&search=38875%2070707%20traitcurrencysource", "https://www.warcrafttavern.com/forever/news/blizzard-to-grant-legacy-points-for-wow-forever-beta-testing/"]
    },
    {
      claim: "The Legacy perk Talented gives you 5 extra talent points.",
      seenIn: "Beta-era written guides: Method, conquestcapped and Warcraft Tavern called them 'extra' points, which was true while the beta stopped at level 30.",
      verdict: "wrong",
      why: "The perk's own tooltip: you gain talent points from level 5–9 instead of 10, 'but you still may not have more than 51 total talent points.' You're up to 5 points ahead while leveling and even at 60. It also needs Well Rested maxed first, so all 5 ranks cost 10 Legacy points.",
      src: ["https://wago.tools/db2/TraitDefinition?build=1.60.1.70707", "https://www.method.gg/wow-forever/the-best-way-to-spend-your-legacy-points-in-wow-forever-best-legacy-talent-builds"]
    },
    {
      claim: "There will be no RP-PvP in Forever.",
      seenIn: "YouTube short 'No RP-PvP Servers in WoW Forever'.",
      verdict: "wrong",
      why: "Blizzard's Oct 22 ruleset post and Oct 28 starter guide list Roleplay PvP at launch, with Normal, PvP and Roleplay. Later videos such as 'Blizzard Just Added RP-PvP to WoW Forever' caught the change.",
      src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://worldofwarcraft.blizzard.com/en-us/news/24302070"]
    },
    {
      claim: "You can't move a character to another ruleset later.",
      seenIn: "YouTube: 'WoW Forever Devs: You Probably Can't Switch Rulesets (PvP Podcast Recap)' and 'Your WoW Forever Ruleset Is Probably for Keeps'.",
      verdict: "blizzard",
      why: "Blizzard (Oct 22): you can't freely hop between rulesets; to play on another one, you make a new character there. The only planned exception is a dead Hardcore character, which can transfer out.",
      src: ["https://worldofwarcraft.blizzard.com/en-us/news/24302070"]
    },
    {
      claim: "The PvP ruleset locks your account to one faction.",
      seenIn: "YouTube short 'WoW Forever PvP Can Lock Your Faction — Here's What Happened To Me'.",
      verdict: "blizzard",
      why: "Blizzard (Oct 22): on the PvP ruleset you can only create characters for one faction. Creation can also be paused for a faction for a while, to balance populations. Normal, Roleplay and Hardcore allow both factions.",
      src: ["https://worldofwarcraft.blizzard.com/en-us/news/24302070"]
    },
    {
      claim: "Blizzard promises layering will be better at launch.",
      seenIn: "mein-mmo: 'WoW Forever geht die größte Baustelle der Beta an, verspricht: Beim Launch ist alles besser' (it promises everything is better at launch); Kami Labs: 'WoW Forever layering: what Blizzard is fixing'.",
      verdict: "blizzard",
      why: "Fixes were promised, but not removal. Clay Stone of Blizzard told Output Lag on Oct 23 that 'there will always be some amount of layering', as relayed by Kami Labs. Expect to change layers now and then; groups and guilds usually share one.",
      src: ["https://kami-labs.fr/en/wow-forever/wow-forever-layering-correctifs/", "https://mein-mmo.de/wow-forever-podcast-layering-server-blizzard-statements/"]
    },
    {
      claim: "Forever warns you before it moves you to a new layer.",
      seenIn: "Icy Veins: 'WoW Forever Adds a Useful Warning for When You're Being Phased Into a New Layer'.",
      verdict: "confirmed",
      why: "The launch client has the text: 'The world around you will refresh in… Make sure you are out of combat and in a safe area, or click here to refresh now.' It can't refresh you while you're in combat.",
      src: ["https://wago.tools/db2/GlobalStrings?build=1.60.1.70707"]
    },
    {
      claim: "Hunters got nerfed right before launch.",
      seenIn: "Blizzard forum thread 'Hunter nerfs' (Oct 28) and GameRant's hunter-nerfs article.",
      verdict: "confirmed",
      why: "Hotfix data from Oct 28 cut Aspect of the Hawk's ranks 1–5 (now 15/22/30/38/47 Ranged Attack Power) and Trueshot Aura's lower ranks. The level-60 ranks still look unchanged in game data (Hawk 120, Trueshot 50), which may be an oversight. It mostly slows leveling damage, and guides still rate Beast Mastery the best leveling spec. Check both tooltips at 58 and 60.",
      src: ["https://wago.tools/hotfixes?product=wowf", "https://talentsforever.com/export/hunter.json", "https://playfulls.com/patch-notes/2026-10-30-datamined-hotfixes-before-launch", "https://us.forums.blizzard.com/en/wow/t/hunter-nerfs/2395223", "https://conquestcapped.com/guides/wow-forever/wow-forever-tier-list/"]
    },
    {
      claim: "Hunter was the most-played class in the beta.",
      seenIn: "GameRant's hunter-nerfs article (about 15.5% of beta players, from unnamed stats).",
      verdict: "unconfirmed",
      why: "Blizzard hasn't published class numbers. If it holds, expect more competition for Hunter gear and raid spots; the plan keeps a Paladin healer as backup.",
      src: ["https://gamerant.com/world-of-warcraft-wow-forever-hunter-nerfs/", "Account plan"]
    },
    {
      claim: "Blizzard changed dungeon leveling.",
      seenIn: "YouTube: 'Blizzard JUST CHANGED Dungeon Leveling… Do THIS Instead!'.",
      verdict: "blizzard",
      why: "Two official changes: on Oct 1 dungeon quests lost 50% of their bonus XP, and on Oct 8 dungeon kill XP rose about 20% and party XP started using your own level. Aggrend said dungeons should now level 'very close, if not equal' to optimal questing. Run each dungeon once with all its quests.",
      src: ["https://us.forums.blizzard.com/en/wow/t/2360696", "https://www.warcrafttavern.com/forever/news/experience-from-dungeon-kills-is-going-up-in-the-wow-forever-beta/", "https://x.com/AggrendWoW/status/2108238985848123826"]
    },
    {
      claim: "Skyborne is a paid unlock.",
      seenIn: "YouTube: 'The New Skyborne Race Costs $30 to UNLOCK?! WoW Forever News' and 'Blizzard Is Charging $30 for ONE Playable Race'.",
      verdict: "blizzard",
      why: "Blizzard (Oct 28, Oct 29): Skyborne needs the Heroic Pack or higher, which also includes early name reservation and the Cerulean Prideclaw mount (you still buy riding in game). The dollar price isn't in the Blizzard posts used here. If you bought the Heroic Pack, Skyborne is already open to you.",
      src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://worldofwarcraft.blizzard.com/en-us/news/24315643", "https://worldofwarcraft.blizzard.com/en-us/news/24302093"]
    },
    {
      claim: "You can play Forever without a subscription.",
      seenIn: "YouTube: 'Play WoW Forever for FREE' and 'WoW Forever Is FREE on October 21! How to Play (No Subscription)'.",
      verdict: "wrong",
      why: "Blizzard (Sept 12, Oct 28, Oct 29): Forever is included with an active World of Warcraft subscription or Game Time, and the packs are optional extras. A title that names Oct 21 is about that day, not launch. Check your sub before Nov 4.",
      src: ["https://worldofwarcraft.blizzard.com/en-us/news/24315280", "https://worldofwarcraft.blizzard.com/en-us/news/24315643", "https://worldofwarcraft.blizzard.com/en-us/news/24302093"]
    },
    {
      claim: "Launch is Nov 4 at 3 PM Pacific.",
      seenIn: "YouTube short 'WoW Forever Launch Time in Your Time Zone: Nov 4, 3 PM Pacific'.",
      verdict: "blizzard",
      why: "Blizzard's Sept 12 post: November 4, 2026, at 3:00 p.m. PST. That's 5:00 PM Central on your clock.",
      src: ["https://worldofwarcraft.blizzard.com/en-us/news/24302093"]
    },
    {
      claim: "Humans get +2% crit from Ruthless.",
      seenIn: "Warcraft Tavern's Combat Rogue guide, which still lists 'Human = +2% crit'.",
      verdict: "wrong",
      why: "Blizzard's Oct 26 racial pass cut Ruthless to +1% crit and raised The Human Spirit to +10% Spirit. Race advice from before Oct 26 is out of date.",
      src: ["https://us.forums.blizzard.com/en/wow/t/2360696/7", "https://www.warcrafttavern.com/forever/news/changes-to-racial-abilities-in-wow-forever-ahead-of-name-reservations/", "https://www.warcrafttavern.com/forever/guides/combat-rogue/"]
    },
    {
      claim: "Priests should use Shadow Word: Death on cooldown.",
      seenIn: "Method's Priest leveling guide (Oct 29).",
      verdict: "wrong",
      why: "Since the Oct 30 build, a target that survives Shadow Word: Death hits you back for 30% of your max health (game data). Use it only when it will kill.",
      src: ["https://wago.tools/db2/Spell?build=1.60.1.70707", "https://www.method.gg/wow-forever/wow-forever-priest-leveling-guide-and-talents"]
    },
    {
      claim: "Feral Druids get Berserk at 40 and Primal Bite at 25.",
      seenIn: "Written guides from before Oct 30 (Method, Warcraft Tavern, warcraft.wiki.gg), and a Blizzard forum thread saying Feral was 'completely gutted'.",
      verdict: "wrong",
      why: "The Oct 30 server hotfix removed Berserk (no trainer teaches it) and moved Primal Bite to the 31-point capstone, which needs Leader of the Pack, so 40 at the earliest.",
      src: ["https://talentsforever.com/druid/changes", "https://us.forums.blizzard.com/en/wow/t/feral-druid-completely-gutted-pve-and-pvp/2396878", "https://wowforever.be/news/druids-and-paladins-get-reshuffled-talent-trees/"]
    },
    {
      claim: "Warlocks get a free Felsteed at 40.",
      seenIn: "Maxroll's Warlock leveling guide and Method's mount guide list a level 40 Warlock mount quest.",
      verdict: "unconfirmed",
      why: "LFCarry says no Warlock class mount has been announced for Forever. Budget for normal riding until you see the quest in game.",
      src: ["https://maxroll.gg/wow-forever/class-guides/warlock-leveling-guide", "https://www.method.gg/wow-forever/how-to-get-a-mount-in-wow-forever-cost-requirement-and-mount-options", "https://lfcarry.com/guides/wow-forever-warlock"]
    },
    {
      claim: "Characters made on Normal or PvP end up on Roleplay PvP.",
      seenIn: "Blizzard forum thread 'Rulesets bugged - creating on normal puts character on RP PvP' (Oct 30).",
      verdict: "unconfirmed",
      why: "Many players report it, but that thread has no Blizzard reply. Check each character's ruleset in the dropdown before you play it (see PvP or PvE?).",
      src: ["https://us.forums.blizzard.com/en/wow/t/2396609", "https://us.forums.blizzard.com/en/wow/t/2397593"]
    },
    {
      claim: "Riding costs 100 gold at level 40.",
      seenIn: "Method's mount guide (Oct 21).",
      verdict: "unconfirmed",
      why: "Only Method lists Forever prices, from beta data: 100 gold at 40 including your first mount, and 1,000 gold for faster riding at 60. Plan on 100 gold and check the trainer at 40.",
      src: ["https://www.method.gg/wow-forever/how-to-get-a-mount-in-wow-forever-cost-requirement-and-mount-options"]
    },
    {
      claim: "Dual spec costs 10 gold at level 40.",
      seenIn: "warcraft.wiki.gg's Forever overview.",
      verdict: "unconfirmed",
      why: "Guides say 10 or 50 gold, and Blizzard hasn't given a number. Buy riding first.",
      src: ["https://warcraft.wiki.gg/wiki/World_of_Warcraft:_Forever", "Account plan"]
    },
    {
      claim: "Battlegrounds mix players from every ruleset.",
      seenIn: "Method's ruleset guide, which says battlegrounds are the only contact with other rulesets.",
      verdict: "blizzard",
      why: "Blizzard (Oct 22): battlegrounds may include players from other rulesets, except Hardcore, which stays separate. That's why the PvP Legacy challenges work the same on PvP and Normal.",
      src: ["https://worldofwarcraft.blizzard.com/en-us/news/24302070", "https://www.method.gg/wow-forever/choosing-your-character-name-and-ruleset-in-wow-forever"]
    }
  ]
};
