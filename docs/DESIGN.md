# Forgotten Forest: design document

The repo holds only a README and `.gitignore`, so this is a clean start. All balance numbers are starting values that live in JSON.

## 1. Game design summary

**Premise.** The forest feeds on names. Whoever dies there is forgotten by everyone outside, and the player wakes without a name of their own. Three ancient beings hold the stolen names. Defeat all three and you get yours back.

**Design rules**
- Danger is announced first, by sound, posture or screen tint.
- Firelight means safety: ordinary animals won't enter it.
- Better gear opens the way forward, not just higher levels.

### Damage formula

```
raw    = weaponDamage × attackMultiplier × (1 + attributeBonus) × random(0.9 to 1.1)
crit   = raw × 1.5 if a critical hit, otherwise raw
final  = max(1, round(crit × 50 / (50 + armor)))
```

- Armor of 20 blocks 29%, 45 blocks 47%, and 80 blocks 62%, so it never reaches immunity.
- Critical chance is 5% base, capped at 40%.
- The player is invulnerable for 600 ms after being hit.
- Enemies have no invulnerability, but one swing hits each enemy only once.

### Player and survival values

| Value | Start | Notes |
|---|---|---|
| Health | 100 | No passive healing except when well fed or rested |
| Stamina | 100 | Run 10/s, attack 12, gather swing 6; recovers 25/s after 0.8 s |
| Hunger | 100 | −2.5/min (empty in 40 min) |
| Thirst | 100 | −4/min (empty in 25 min) |
| Empty bar | −0.25 health/s | Per bar; about 6.5 min from full health to death |
| Speed | Walk 70, run 115 px/s | Wolves chase at 100, so running escapes them |
| Day | 20 min | Night is 21:36 to 06:00; one game hour is 50 s |
| New game | Starts at 08:00 | About 11 min to prepare; dusk warning at 20:00 |
| Sleep | Wakes at 06:00 | Full health, −25 hunger, −30 thirst |

### Status effects

| Effect | Cause | Result |
|---|---|---|
| Starving / dehydrated | Empty bar | Health drain; stamina recovery −50% |
| Cold | Temperature below 25 of 100 | Speed −10%; below 10, −0.5 health/s |
| Overheated | Temperature above 80 of 100 | Thirst drains twice as fast |
| Poisoned | Swamp, some enemies | −1 health/s for 10 s |
| Bleeding | Wolf and bear crits | −2 health/s for 6 s; bandage stops it |
| Well fed | Cooked meals | +0.5 health/s for 3 min |
| Rested | Sleep | +10% EXP and stamina recovery for 5 min |

### Enemies

| Enemy | Health | Damage | Armor | Wind-up | Detects / loses at | EXP |
|---|---|---|---|---|---|---|
| Slime | 20 | 6 | 0 | 500 ms | 80 / 160 px | 8 |
| Wolf | 30 | 8 | 0 | 450 ms | 120 / 220 px | 15 |
| Boar | 45 | 14 | 5 | 700 ms | 90 / 200 px | 20 |
| Goblin | 50 | 12 | 10 | 450 ms | 140 / 240 px | 30 |
| Bear | 140 | 26 | 15 | 800 ms | 100 / 180 px | 70 |
| Skeleton | 80 | 20 | 20 | 550 ms | 130 / 230 px | 55 |
| Elite | ×2.5 | ×1.4 | +10 | Same | Same | ×4 |

- Slimes split into two 10-health slimes.
- Skeletons take 20% damage from the front while blocking, and deal +25% damage at night.
- Elites gain one ability: pack howl, poison trail, enrage or summon.

### Bosses

| Boss | Place | Health | Attacks | Phase 2 (at 50%) |
|---|---|---|---|---|
| The Briar Matron | Sunken grove, wilderness (3) | 600 | Root lines, thorn volley, vine sweep | Arena shrinks behind thorns; seedlings spawn |
| The Hollow Smith | Deep forge, caves (4) | 1,000 | Hammer slam, molten arc, chain pull | Forge fires go out; only his glowing hammer lights the room |
| The Unremembered | Below the ruins (5) | 1,600 | Blade dash, name-steal curse, falling lanterns | Copies the player's equipped weapon type; phase 3 at 20% |

### Progression

EXP to the next level is `50 × level^1.5`. The final boss is tuned for about level 20, and level 30 is for completionists. Each level gives 2 attribute points, up to 30 per attribute.

| Attribute | Each point gives |
|---|---|
| Strength | +2% melee damage, +1% knockback |
| Agility | +2% ranged damage, +0.4% crit chance, +0.3% move speed |
| Vitality | +5 health, 1% shorter poison and bleeding |
| Endurance | +3 stamina, −1% hunger and thirst drain |
| Intellect | +3% spell damage, +2% potion strength, −1% spell cooldown |

You earn one skill point every 2 levels: 15 points for 18 skills, so choices matter.

| Tree | Skills |
|---|---|
| Survival | Forager, Thick Skin, Light Sleeper, Iron Stomach, Trailwise, Firekeeper |
| Combat | Heavy Hand, Steady Aim, Dodge Step, Bloodletter, Shieldwall, Last Stand |
| Crafting | Thrifty, Whetstone, Good Cook, Alchemist, Salvager, Masterwork |

**Magic:** Ember Bolt, Root Snare, Pale Ward and Veilstep. Spells use stamina and cooldowns, not a separate mana bar.

### Content and rarity

| Category | Items | | Rarity | Color | Label |
|---|---|---|---|---|---|
| Resources | 16 | | Common | Gray | C |
| Food and drinks | 10 | | Uncommon | Green | U |
| Weapons and off-hand | 13 | | Rare | Blue | R |
| Armor and accessories | 11 | | Epic | Purple | E |
| Potions | 4 | | Legendary | Orange | L |
| Quest items and treasures | 6 | | Mythical | Crimson | M |

- **Weapon damage by tier:** club 8, copper 14, iron 22, epic 32, legendary 42, mythical 50.
- **Mythical items:** Nightroot (spear, Briar Matron), The Quiet Lantern (off-hand, Hollow Smith), Crown of No One (head, The Unremembered). Once you own one, its other source gives a legendary instead.

### Economy
- Merchants buy at 25% of the listed price and carry limited gold that refills daily.
- A data check fails the build if any recipe's output sells for more than 90% of what its ingredients cost to buy.

## 2. Gameplay loop

| Timescale | Loop |
|---|---|
| 1 to 3 min | Spot something, gather or fight, manage stamina, decide whether to push on |
| One day (20 min) | Morning supplies, midday exploring, dusk return, night cooking, crafting and sleep |
| 1 to 2 hours | Better gear, open a gate, meet new enemies and materials |
| Whole game | Three bosses, your name, the mythical chains |

**How zones open**

| Zone | Gate |
|---|---|
| Village | Repair the rope bridge with wood and fiber |
| Wilderness | Gate key in the goblin camp chest |
| Caves | Break the rockfall with a copper pick |
| Ruins | Three rune shards found in the caves |
| Dungeons | Secret entrances found from clues and maps |
| Final boss | The names held by the first two bosses |

## 3. Technical architecture

**Pinned versions:** Phaser 3.90.0 (the newest 3.x on npm; `latest` now points to Phaser 4) and Vite 8.4.6. Your Node 24 supports both.

**Scenes**

| Scene | Job |
|---|---|
| Boot | Load settings and core JSON, generate placeholder textures |
| MainMenu | New, continue, load, settings |
| Zone | One reusable scene that runs any zone's map |
| HUD | Bars, quick slots, messages; runs above Zone |
| Menu | Hosts one open panel at a time |

**Rules**
- One `GameState` object holds everything saveable. It is plain data with no Phaser objects.
- Each system changes only its own part of the state, and announces changes through one event bus.
- Systems may read shared state but never call each other.
- Rules such as damage, loot and crafting are pure functions, tested with Node's built-in test runner.

**Data flow:** `Input → Player/AI → event → systems update GameState → event → HUD, sound, effects`

**Main events**

| Event | Sent by | Heard by |
|---|---|---|
| `resource:gathered` | Gathering | Inventory, quests, EXP |
| `inventory:changed` | Inventory | HUD, crafting, quests |
| `combat:hit`, `enemy:died` | Combat | Loot, EXP, quests, effects |
| `player:died` | Health | Death, save, HUD |
| `time:phase` | Clock | Lighting, AI, temperature |
| `zone:entered` | Zone | Weather, map, save, music |
| `quest:updated`, `level:up` | Quests, EXP | HUD, sound |

**Lighting:** a quarter-size darkness layer with light shapes cut out of it. This is much cheaper than per-pixel lights on integrated graphics.

**Save format**

```json
{
  "version": 1, "savedAt": 0, "playSeconds": 0, "checksum": "…",
  "player": { "zone": "forest", "x": 0, "y": 0, "level": 1, "exp": 0, "gold": 0,
              "stats": {}, "attributes": {}, "skills": [], "effects": [] },
  "inventory": [{ "id": "wood", "qty": 5 }], "equipment": {}, "quickSlots": [],
  "world": { "day": 1, "minute": 480, "weather": "clear", "respawn": {}, "graves": [],
             "zones": { "forest": { "explored": "base64", "opened": [], "nodes": {} } } },
  "quests": {}, "bosses": {}
}
```

- **Slots:** 3 manual slots plus 1 autosave. Settings are stored separately.
- **Autosave:** on sleep, on zone change, and every 3 minutes outside combat.
- **Upgrades:** old versions are migrated one version at a time.
- **Failures:** each slot keeps its previous good copy. A corrupt save shows a message offering to restore that copy or delete the slot.

## 4. Project folder structure

```
├─ index.html, package.json, vite.config.js
├─ PROJECT_STATE.md, CREDITS.md, docs/DESIGN.md
├─ public/assets/      atlases/ maps/ audio/ fonts/
├─ src/
│  ├─ main.js, config.js
│  ├─ core/            EventBus, GameState, SaveManager, Input, Scaling, Pool
│  ├─ scenes/          Boot, MainMenu, Zone, HUD, Menu
│  ├─ systems/         one file per system
│  ├─ entities/        Player, Enemy, Projectile, ResourceNode
│  │  └─ ai/           shared states plus one file per behavior
│  ├─ ui/              widgets/ and panels/
│  ├─ art/             palette and placeholder generators
│  └─ data/            items, recipes, enemies, loot, quests, shops, balance, zones
├─ tools/              map generator, data validator
└─ tests/
```

**Cloudflare Pages:** build command `npm run build`, output folder `dist`.

The map generator writes each map once and refuses to overwrite it afterwards, so your edits in Tiled are safe.

## 5. Development roadmap

Your nine stages stay, with the changes marked **moved**. Section 9 gives the reasons.

| Stage | Playable result |
|---|---|
| 1. Foundation | Walk and run around a small test map, FPS display, deployed |
| 2. Survival core | Survive a night. **Moved in:** a small K menu for campfire and torch |
| 3. Combat | Fight wolves, boars, slimes. **Moved in:** basic attributes, placeholder sounds |
| **Fun check** | Stop for your feedback |
| 4. Crafting and gear | Craft, equip, store, cook, shelter, sleep |
| 5. World | Forest, village, wilderness, weather. **Moved in:** bears and goblins |
| 6. People and economy | Main story opening, side quests, merchants |
| 7. Depth | Caves, ruins, skeletons, elites, skill trees |
| 8. Endgame | Dungeons, bosses, magic and Intellect, maps, mythical items |
| 9. Polish | Final art, music, settings, balance, final deployment |

## 6. Asset list

Left is mirrored from right, so "3 directions" means down, up and right.

| Key | Frame size | Frames |
|---|---|---|
| `player` | 16×24 (attack 32×32) | 61: idle 2, walk 4, run 4, attack 4, gather 4, hurt 1 (×3 directions), die 4 |
| `enemy_wolf`, `enemy_boar` | 32×24 | 33 each |
| `enemy_goblin`, `enemy_skeleton` | 16×24 | 33 each |
| `enemy_bear` | 40×32 | 33 |
| `enemy_slime` | 16×16 | 13, one direction |
| `boss_matron`, `boss_smith`, `boss_unremembered` | 64×64 | 24 each, one direction |
| `npc_*` (5) | 16×24 | 2 each |
| `tiles_forest`, `_village`, `_wilds`, `_caves`, `_ruins` | 16×16 | About 128 each |
| `nodes` (trees, rocks, bushes, ore) | 16×16 to 48×64 | About 24 |
| `props` (campfire, chest, bed, grave, traps) | 16×16 to 32×32 | About 40 |
| `items` | 16×16 | 60 |
| `ui` (frames, slots, bars, effect icons) | 8×8 to 16×16 | About 50 |
| `fx` (slash, hit, spark, rain, fog, shadow) | 8×8 to 32×32 | About 40 |
| `font_main` | About 6×9 | 96 characters |
| `sfx_*`, `music_*` | Audio | About 30 sounds, 6 tracks |

Elites reuse normal sprites with a new tint and an aura.

## 7. Core systems

| System | What it does | Depends on |
|---|---|---|
| Input | Key bindings, turns keys into actions | Settings |
| Clock | Time, day count, dawn and dusk | – |
| Survival | Hunger, thirst, stamina, drains | Clock, balance data |
| Effects | Timed status effects | Survival, combat events |
| Gathering | Resource nodes and respawning | Clock, inventory |
| Inventory | Stacks, sorting, chests, quick slots | Item data |
| Equipment | Slots and total stats | Inventory, attributes |
| Crafting | Recipes, stations, cooking | Inventory, recipe data |
| Combat | Hits, damage, knockback, projectiles | Equipment, pools |
| Enemy AI | Shared states plus special behaviors | Combat, zone collision |
| Spawning | Places and recycles enemies | Zone, clock, pools |
| Loot | Rolls loot tables | Loot data |
| Progression | EXP, levels, attributes, skills | Combat and quest events |
| Weather, temperature | Rain, fog, cold and heat | Clock, zone, equipment |
| Lighting | Darkness and light sources | Clock, zone, settings |
| Quests | Objectives and rewards | Events, quest data |
| Shops | Prices and stock | Inventory, clock |
| Discovery | Map reveal and secrets | Zone |
| Death | Graves, respawn, gold loss | Inventory, save |
| Save | Slots, migration, recovery | GameState |

## 8. Interface specification

**HUD** (temperature appears in stage 5)

```
┌──────────────────────────────────────────────────────────┐
│ HP ██████████ 100            Day 1  08:00           60FPS│
│ ST ████████░░                                            │
│ [Well fed 2:10] [Cold]                                   │
│                                                          │
│                       (game world)                       │
│                       [E] Gather                         │
│                                                          │
│ Food  ███████░                                           │
│ Water █████░░░      [1][2][3][4][5][6]                   │
│ Temp  ───●───       Lv 3 ▓▓▓▓▓░░░░░ EXP                  │
└──────────────────────────────────────────────────────────┘
```

**Inventory and equipment (I)**

```
┌ EQUIPMENT ────┬ BAG 14/24 ─────── [Sort] ┬ DETAILS ──────┐
│     [Head]    │ [ ][ ][ ][ ][ ][ ]       │ Copper Sword  │
│ [Main] [Off]  │ [ ][ ][ ][ ][ ][ ]       │ (U) Uncommon  │
│     [Body]    │ [ ][ ][ ][ ][ ][ ]       │ Damage 14 (+6)│
│     [Legs]    │ [ ][ ][ ][ ][ ][ ]       │ Description   │
│     [Feet]    │                          │ [Equip] [Drop]│
│ [Acc1] [Acc2] │ Gold 35                  │               │
└───────────────┴──────────────────────────┴───────────────┘
```

**Crafting (K)**

```
┌ RECIPES ──────────────┬ CAMPFIRE ────────────────────────┐
│ > Campfire          ✓ │ Warmth, light, cooking           │
│   Torch             ✓ │ Wood   8 / 5  ✓                  │
│   Copper Sword      ✗ │ Stone  3 / 3  ✓                  │
│                       │ Station: none        [Craft]     │
└───────────────────────┴──────────────────────────────────┘
```

| Screen | Layout |
|---|---|
| Main menu | Title; Continue, New Game, Load, Settings; slots show level, day and play time |
| Character (C) | Attributes with + buttons on the left, resulting stats on the right, skill trees on a second tab |
| Quests (J) | Active and finished list on the left; story, objectives and reward on the right |
| Map (M) | Zone map with unexplored areas dark; markers for player, bed, grave and landmarks |
| Shop | Merchant stock on the left, your bag on the right; price, both gold totals, buy and sell |
| Settings | Tabs for audio, controls and display |
| Pause (Esc) | Resume, Save, Load, Settings, Quit to menu |

**Keyboard in menus:** move with WASD or arrows, E or Enter to confirm, Q and Tab to switch sections, Esc to close.

## 9. Risks and proposed changes

**Biggest risks**

| Risk | Response |
|---|---|
| Too much content for one project | Everything is data-driven, and the stage 3 fun check comes before most content |
| Final art volume (over 1,000 frames and tiles) | The game is fully playable with placeholders; finished art replaces them one key at a time |
| Hand-made maps feel empty or generated | The script builds the base, then landmarks, secrets and encounters are placed deliberately |
| Low-end performance | Strict limits: about 25 active enemies and 150 particles. I can't test your target laptop, so I need your readings |
| Browser clears localStorage | Warn if a save fails. I'd suggest export and import to a file, but won't add it unless you agree |

**Changes I recommend**

1. **Let the visible area flex slightly around 640×360.** A 1366×768 laptop in a normal browser window has roughly 650 pixels of height. Strict whole-number scaling would drop to 1× and look tiny. Allowing 560–720 × 300–405 keeps it at a crisp 2×. Fullscreen 1080p still gets exactly 640×360.
2. **Bears and goblins move from stage 7 to stage 5.** Their zones are built then and would otherwise be empty.
3. **Basic attributes move from stage 7 to stage 3.** Levels need a reward for the fun check to mean anything.
4. **Placeholder sounds start in stage 3.** The fairness rule needs audible warnings long before stage 9.
5. **A tiny crafting menu arrives in stage 2,** because the campfire needs one.
6. **Treat the 1% mythical drop as a lucky bonus.** With a boss returning every 5 days (100 minutes without sleeping), 100 attempts is over 160 hours. The treasure-map chain is the real route.

**First cuts if scope grows:** Veilstep, two of the side quests, then the third hidden dungeon. Bosses and the survival loop stay.

## Decisions

Approved on 2026-12-30 with every default and every change in section 9.

1. **Can zones be separate maps joined by a fade of about a second?** This makes on-demand loading and 60 FPS much easier than one seamless map. *Default: yes.*
2. **Should menus pause the game?** Pausing is fairer; not pausing is tenser. *Default: all menus pause.*
3. **Is the flexible view in change 1 acceptable?** *Default: yes.*
4. **Who makes the final art?** *Default: I draw original pixel art in code, and you can replace any piece later.*
5. **Does each mythical item get its own treasure-map chain?** The brief could also mean one chain for all three. *Default: three chains, one per item.*
