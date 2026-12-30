# Project state

**Current stage:** 6 (People and economy), built and waiting for the player's test.
**Next stage:** 7 (Depth): caves, ruins, skeletons, elites, skill trees.
**Fun check after stage 3:** the player said combat feels fine, so its numbers were kept.

## Finished
- Stage 1: movement, collision, camera, whole-number scaling, Tiled map, FPS display
- Main menu, pause menu, save and load screens, all usable by mouse and keyboard
- HUD: health, stamina, food, water, clock, status effects, quick slots, messages
- Gathering from trees, rocks, bushes, redcaps, grass and water; nodes grow back
- 24-slot bag: stacks, sort, use, discard, quick slot assignment
- Hunger, thirst, stamina, exhaustion, with warnings before any damage
- Crafting menu with campfire and torch; fires burn fuel and can be fed
- Day and night with darkness, firelight, torchlight
- Death, graves that hold dropped resources, respawn
- 3 save slots plus autosave, versioned, with checksum and one backup each
- Melee (club, spear, fists) with left mouse, bow and arrows with right mouse, equipped from bag or quick slots
- Wolves (packs, circle and lunge), boars (charge, then stunned), slimes (leap, split); all with warnings and home areas
- Animals stay out of campfire light; a wolf pack hunts near the start at night
- Loot on the ground, EXP, levels, 4 attributes on the character screen (C), bleeding and bandages
- Placeholder sounds made in code; damage numbers and health bars
- Equipment screen with 8 worn slots, armor, accessories, item rarity and comparison with what is worn
- Crafting lists by station: by hand, workbench, campfire (Q switches)
- Copper: rocks on the map, bars from the campfire, sword and helmet
- Cooking, waterskins, boiled water; raw meat and pond water can make you sick; good meals heal slowly
- Workbench, storage chest and shelter can be placed and packed up again
- Sleeping from dusk to 06:00, with the shelter as the place to wake after death
- Three zones: Whispering Forest (start), Hollow Village (safe), Frozen Highlands (cold)
- Travel between zones at map edges, with a fade and an autosave
- Rope bridge (wood and fiber) and village gate (key from the goblin camp); four chests with fixed contents
- Goblins (camps, warn each other, not afraid of fire) and bears (rear up, then a heavy blow)
- Weather: clear, rain, fog. Temperature bar: cold slows, freezing hurts, heat doubles thirst
- Warmth on clothes, bear pelt and fur coat; fires and shelters protect from the cold; clean water from the well
- Six villagers with conversations: Wren (forest, near the start), Maren, Hale, Pell, Odile, Bram
- Three main story quests, ending with the clue to the caves, and five side quests
- Quest screen (J), the tracked quest on the HUD, "!" and "?" signs above villagers
- Gold from quests, goblins and selling; shops of Hale, Pell and Odile with daily goods and gold

## Files
| Path | Purpose |
|---|---|
| `src/main.js`, `src/config.js` | Startup, technical constants |
| `src/core/` | session and state (the running game), flow (start, save, quit), SaveManager and saves, EventBus, Input and bindings, Scaling and viewSize, CameraRig, message, debug, playerStats, sfx (sounds), Pool, mapObjects (reads Tiled objects), blockTile (invisible solid tile), moveToForest (upgrade from the old test map) |
| `src/scenes/` | Boot, Title, Zone (any map), Hud, Menu (always running, holds panels) |
| `src/entities/Player.js` | Player sprite, control and actions |
| `src/entities/Enemy.js`, `src/entities/ai/` | Pooled enemy; brain (shared states), moves (steering), one file per behavior |
| `src/systems/*System.js` | Clock, Survival, Interaction, Gathering, Campfire, ItemUse, Lighting, Death, Autosave, Enemy, Combat, Projectile, Loot, Progression, Effects, Fx, Equipment, Placeable, Sleep, Gate (gates and found chests), Travel, Weather, Temperature, Npc, Quest |
| `src/systems/*Rules.js`, `vitals.js`, `movement.js` | Pure rules, covered by tests |
| `src/ui/` | theme, itemText (item descriptions), questText (goals and rewards), titleArt, Panel (base class) and `panels/` |
| `src/data/` | balance, items, recipes, placeables, enemies, loot, attributes, sounds, nodes, controls, zones, gates, caches (contents of found chests), npcs (villagers and what they say), quests, shops, assets, palette |
| `tools/` | Placeholder art (`npm run make:art`) and maps (`npm run make:map`, one file per zone in `tools/map/`) |
| `tests/` | Run with `npm test` |

## Key decisions
- Phaser 3.90.0 and Vite 8.4.6, pinned. The full design is in `docs/DESIGN.md`.
- `session.state` is plain data and is exactly what gets saved. When its shape changes, raise `SAVE_VERSION` in `state.js` and add a migration in `SaveManager.js`.
- Zone systems get one shared context and never import each other. They talk through EventBus.
- Anything interactive adds a function to `context.providers`; anything that glows adds to `context.lights`.
- Resource nodes are map tiles with a `node` property. Phaser does not update a tile's properties when its index changes, so `GatheringSystem.setTile` does.
- Menus pause the Zone scene. Panels redraw fully on change and check mouse clicks against their own layout.
- Death changes the saved state at once, so quitting on the death screen can't undo it.
- The Zone scene restarts from state after loading or dying, so there is one way to enter the world.
- Physics steps with the display, capped at 50 ms so nothing passes through walls.
- Placeholders are PNG files on disk. Generators keep existing files unless given `--force`.
- Enemy spawn points are points of type `enemies` on the map's objects layer (`enemy`, `count`, `night`). Kill times are kept in the save.
- Worn items leave the bag; `player.equipment` holds their ids. Accessories go in `acc1` or `acc2`, and never two of the same.
- Placed things live in the zone's `placed` list. Each puts an invisible solid tile ("blocked") on the map, so walking, arrows and enemies need no special cases.
- Stations are functions in `context.stations`. Menus ask `session.nearStations()`.
- An item's `gives` and `risk`, and a node's `risk`, name effects in balance.json. Systems add effects with the `effect:add` event.
- Map objects by type: `spawn`, `enemies`, `exit` (`to`, `at`), `arrival`, `gate` (name in gates.json), `cache` (name in caches.json). Opened gates and chests are listed in the zone's `opened`.
- On arrival the new zone sets the player's position from `at`. The old scene still writes its own position until it stops, so it must not be set earlier.
- Enemies exist only within `enemies.activeDistance` of the player, so map size does not cost frame time.
- Weather is one repeating picture per kind. It lowers `context.sight`, which is how far enemies notice the player.
- Each zone's base temperature and weather odds are in zones.json; everything else about them is in balance.json.
- Being near a lit fire or a shelter comes from `session.nearStations()`, like crafting.
- Items of category `quest` can't be discarded, and have no price.
- Villagers are map points of type `npc`, named after an entry in npcs.json. Their order there is the order of rows in npcs.png.
- Quest goals: `kill` counts from acceptance, `bring` is taken when finished, `open` reads gates and chests, so earlier deeds count. `hiddenBy` hides a quest once another has started.
- Prices are `price` in items.json; merchants pay `shops.sellFactor` of it. A test fails if anything sells for more than 90% of the cheapest way to get it.
- `exchange()` in inventoryRules is the one way to swap items for items: all or nothing.
- Adding things to a finished map: use calls that need no random numbers, at the end of its file in `tools/map/`, so trees and rocks stay where saves expect them.
- Maximums and bonuses always come from `playerStats()`, never straight from balance.json.
- An enemy's aim locks `aimLockMs` before it strikes. That is what makes stepping aside work.
- `SAVE_VERSION` is 5. `tests/fixtures/` holds saves made with the code of stages 2 to 5, used to test the upgrades.

## Known limits
- House doors do not open. The caves that the story points to come in stage 7.
- A shop window shows at most 24 kinds of goods.
- Someone who dies without a shelter wakes at the start point of the zone they died in.
- Loot lying on the ground is not saved.

## Not yet verified
- Frame rate on the low-end target laptop
- Opening the maps in Tiled itself
- The Cloudflare Pages deployment
- How the placeholder sounds actually sound (only that they are defined and cause no errors)
