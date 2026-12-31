# Project state

**Branch V2:** the redesign. V1 keeps the finished first version. Step 1, the character, is in: the player's own design (green hood, red scarf, backpack) at double detail. Step 2, all 74 item icons, is in too. Step 3, the ten monsters, is in: each has its own sheet at double detail, cut from the supplied design. Wolf, boar, goblin, bear and both skeletons have down, up and side views (33 pictures each, left is mirrored). The three slimes and the Seedling have one view made from five pictures, and only turn left or right. Still in the old look: spells, things placed in the world, bosses, villagers and the world. The palette is now full (48 colors). The player now visibly holds the equipped weapon, and a bow, lantern or burning torch in the other hand (`HeldSystem.js`; the hand positions for each picture are in `hands.json` and must be updated if the character sheets change).
**Before V2:** 9B. All art is redrawn in the style the player approved (dark outlines, light from the top left). Small effects are in: falling leaves, snow in the highlands, dust when running, moving water, sparks over campfires, and an icon in the browser tab.
**Release check:** passed. A bot walked the main story from a new game to the ending with the real keys (materials, levels and food were given, ordinary enemies kept away). Saves of all ten versions load in the built game, every menu fits the smallest view (560x300), travelling leaks nothing, and the busiest scene takes about 2 ms per frame on the development PC. The first download is about 460 KB.
**Next:** Cloudflare Pages, from branch V1, and only when the player says so.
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
- Loot on the ground, EXP, levels, 5 attributes on the character screen (C), bleeding and bandages
- Damage numbers and health bars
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
- Eight main story quests, up to the last boss, and seven side quests
- Quest screen (J) with a scrolling list, the tracked quest on the HUD, "!" and "?" signs above villagers
- Gold from quests, goblins and selling; shops of Hale, Pell and Odile with daily goods and gold
- The Hollow Deep (caves, behind a rockfall that needs a copper pick) and the Sunken Halls (ruins, behind a door that needs three rune shards). Both always dark, with lamps on the map
- Skeletons (shield in front, turn slowly), venom slimes, poison and antidotes
- Elites: 2.5 times the health, a colored glow and one ability (call, summon, rage, poison trail), better loot
- Iron: ore needs the pick; sword, helmet, plate and greaves. Night Charm from Dark Essence
- 18 skills in three trees (C, then Q), one point every 2 levels; Dodge Step uses Space
- Magic: F casts, R turns to the next spell. Ember Bolt and Pale Ward come from Intellect, Root Snare and Veilstep from the bosses
- The Briar Matron (Sunken Grove, behind briars in the far west of the highlands) and the Hollow Smith (Deep Forge, behind the door in the caves): three attacks and two phases each. They return 5 days after a defeat
- Epic gear from what bosses drop: Briarblade, Thornbow, Seer's Knot and the Cinder armor. Four draughts from the campfire
- The Unremembered (Nameless Hall, behind the door in the south wall of the Hall of Names): three phases, copies the kind of weapon the player used last, its curse blocks spells
- The ending, in which the player types a name. Villagers, quests, the character screen and the save slots use it from then on, and the game goes on
- Legendary gear from epic gear and Lost Names: Remembrance, The Last Word, Coat of Names
- Three treasure hunts from Maren, one after each boss: read the map from the bag, dig at the X with E, find the second half, then the way down
- The Root Cellar (poison vents, roots to burn), the Drowned Mine (lamps open doors, torches burn 3 times as fast) and the Empty House (doors open when a room is cleared)
- Mythical items: Nightroot, The Quiet Lantern, Crown of No One. In the dungeon chest, or 1% from their boss; whoever has one finds a legendary instead
- Settings (main menu and pause menu): three volumes, changeable keys, full screen, brightness, screen shake, FPS, low effects
- Six music tracks, 50 sounds, footsteps by ground, rain, wind, fire, birds, crickets and drips, all made in code
- Hidden dungeons rebuilt two to three times longer: six walls of roots, four mine doors with eleven lamps, seven rooms
- Small effects: falling leaves, snow, dust, moving water, sparks; an icon in the browser tab
- Saves from before stage 8 can take back all attribute points once, for free

## Files
| Path | Purpose |
|---|---|
| `src/main.js`, `src/config.js` | Startup, technical constants |
| `src/core/` | session and state (the running game), flow (start, save, quit), SaveManager and saves, EventBus, Input and bindings, Scaling, viewSize and view (world size, and how much sharper the canvas is), CameraRig, message, debug, playerStats, audio (volumes), sfx (sounds), music and musicRules, settings and settingsRules, Pool, mapObjects (reads Tiled objects), blockTile (invisible solid tile), moveToForest and clearCaveRoad, addMagic and addName (save upgrades) |
| `src/scenes/` | Boot, Title, Zone (any map), Hud, Menu (always running, holds panels) |
| `src/entities/Player.js` | Player sprite, control and actions |
| `src/entities/Enemy.js`, `src/entities/ai/` | Pooled enemy; brain (shared states), moves (steering), one file per behavior |
| `src/entities/Boss.js`, `src/entities/bosses/` | A boss is an Enemy that BossSystem directs; one file per boss with its attacks |
| `src/systems/*System.js` | Clock, Survival, Interaction, Gathering, Campfire, ItemUse, Lighting, Death, Autosave, Enemy, Combat, Projectile, Loot, Progression, Effects, Fx, Equipment, Placeable, Sleep, Gate (gates and found chests), Travel, Weather, Temperature, Npc, Quest, Lamp, Elite, Dodge, Boss, Hazard, Spell, Ending, Treasure (digging), Dungeon (vents, lamps, locked rooms), Ambience, Step (footsteps), Particle (small effects) |
| `src/systems/*Rules.js`, `vitals.js`, `movement.js` | Pure rules, covered by tests |
| `src/ui/` | theme, itemText (item descriptions), questText (goals and rewards), titleArt, Panel (base class) and `panels/` |
| `src/data/` | balance, items, recipes, placeables, enemies, loot, attributes, sounds, nodes, controls, zones, gates, caches (contents of found chests), npcs (villagers and what they say), quests, shops, skills, bosses, spells, ending (its text), treasures (hunts, clues, digging), assets, palette |
| `tools/` | The art (`npm run make:art`) and maps (`npm run make:map`, one file per zone in `tools/map/`; it also draws the treasure maps, alone with `npm run make:sketches`) |
| `tests/` | Run with `npm test` |

## Key decisions
- Everything is placed in world pixels (`view.width` x `view.height`, about 640x360). The canvas is 2 or 3 times as sharp and every camera zooms in by that number, so art may have finer pixels than the world. Never use `scene.scale` or `camera.width` for positions. Low effects draws at the old sharpness.
- Phaser 3.90.0 and Vite 8.4.6, pinned. The full design is in `docs/DESIGN.md`.
- `session.state` is plain data and is exactly what gets saved. When its shape changes, raise `SAVE_VERSION` in `state.js` and add a migration in `SaveManager.js`.
- Zone systems get one shared context and never import each other. They talk through EventBus.
- Anything interactive adds a function to `context.providers`; anything that glows adds to `context.lights`.
- Resource nodes are map tiles with a `node` property. Phaser does not update a tile's properties when its index changes, so `GatheringSystem.setTile` does.
- Menus pause the Zone scene. Panels redraw fully on change and check mouse clicks against their own layout.
- Death changes the saved state at once, so quitting on the death screen can't undo it.
- The Zone scene restarts from state after loading or dying, so there is one way to enter the world.
- Physics steps with the display, capped at 50 ms so nothing passes through walls.
- All art is PNG files on disk. Generators keep existing files unless given `--force`.
- Enemy spawn points are points of type `enemies` on the map's objects layer (`enemy`, `count`, `night`, `elite`). Kill times are kept in the save.
- Worn items leave the bag; `player.equipment` holds their ids. Accessories go in `acc1` or `acc2`, and never two of the same.
- Placed things live in the zone's `placed` list. Each puts an invisible solid tile ("blocked") on the map, so walking, arrows and enemies need no special cases.
- Stations are functions in `context.stations`. Menus ask `session.nearStations()`.
- An item's `gives` and `risk`, and a node's `risk`, name effects in balance.json. Systems add effects with the `effect:add` event.
- Map objects by type: `spawn`, `enemies`, `exit` (`to`, `at`), `arrival`, `gate` (name in gates.json), `cache` (name in caches.json), `lamp` (`radius`), `boss` (name in bosses.json, `radius` of its arena in pixels), `dig` (a spot in treasures.json), `vent`, `beacon` (a lamp the player lights). `room` on an `enemies` point ties it to a gate. Opened gates and chests are listed in the zone's `opened`.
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
- Zones with `dark` in zones.json are always dark, have no noon or night cold, and enemies there need a clear line to see the player (tiles with the `opaque` property block it).
- All lights cut their holes in the darkness in one pass (`cover.erase(list)`). One pass per light cost 1.5 ms in the ruins.
- An elite is an ordinary enemy whose `def` went through `eliteOf()`, so read numbers from `enemy.def`, never from enemies.json by type.
- Skill points are never saved: they are level / 2 minus the skills learned. Skills only add stats, which `deriveStats` sums up; the system concerned reads them from `playerStats()`.
- In gates.json `keep` means the item is only shown, `boss` that this boss must have been beaten, and `quest` that this quest must have been accepted.
- In crafting, `list` in recipes.json puts a recipe on another tab than its station (Metal, Epic, Brews).
- Everything a boss does to the ground is a hazard (hazardRules.js): shown for `warn` seconds, then it hurts for `active` seconds. Hazards are drawn above the darkness, so a warning is always visible.
- `tests/endgame.test.js` plays every boss attack against a walking player and fails if one can't be escaped, or misses someone who stands still. Run it after changing bosses.json.
- In bosses.json a list of numbers has one value per phase, and the last one counts for later phases. `phases` limits an attack to some phases; `kinds` holds its numbers per kind of weapon (sword, spear, bow).
- `player.name` is null until the ending. EndingSystem looks at the save (boss beaten, no name yet), so the ending returns if the browser was closed during it. Texts in npcs.json, quests.json and ending.json may use `{name}`; `named` and `unnamed` pick lines by whether there is one.
- A panel that takes typed text overrides `typed(event)`, which gets every key before the menu does. Phaser repeats key events when several come in one frame, so MenuScene handles each event once.
- An effect in balance.json with `silences` blocks spells.
- A treasure hunt is a side quest with three `open` goals. Dig spots, lit lamps and doors all go in the zone's `opened`, so hunts have no state of their own in the save.
- After moving a dig spot in Tiled, run `npm run make:sketches -- --force`, or its X will be in the wrong place.
- In gates.json `lamps` (names of beacons) and `room` make a gate that only DungeonSystem opens, with the event `gate:open`.
- The off hand can hold a lantern, so never assume that what is there has a `weapon`.
- `travel:go` (`to`, `at`) travels without an exit rectangle. An interaction target with `rank` "first" or "last" goes before or after everything else in reach.
- A zone with `outside` in zones.json is a lair or a hidden dungeon: graves and waking up go to that place, and nothing can be built there. It must match the arrival point in front of the lair.
- Attacks in `entities/bosses/` only use the `fight` object (BossSystem), so the tests can run them without Phaser.
- `context.ward` is the damage Pale Ward still takes. `context.snuffed` is true while torches don't burn.
- Spell cooldowns and wards are not saved. A boss is always at full health after loading.
- Maximums and bonuses always come from `playerStats()`, never straight from balance.json.
- An enemy's aim locks `aimLockMs` before it strikes. That is what makes stepping aside work.
- `SAVE_VERSION` is 10. The step from 9 moves whoever was inside a hidden dungeon to its entrance, because those maps were rebuilt; emptied chests stay empty. `tests/fixtures/` holds saves made with the code of save versions 2 to 9, used to test the upgrades.
- Settings have their own storage key (`forgotten-forest:settings`) and never touch a save. `cleanSettings` turns anything damaged into the default. Read `settings` directly; change them only with `changeSettings()`, which emits `settings:changed`.
- Only the first key of an action can change. Texts must use `keyLabel(action)`, never a written key name. Screen shakes go through `shake()` in settings.js.
- A track in music.json is chords per bar plus voices. `bars` holds a melody ("A4:2 C5 -"), `pattern` plays notes of the chord by number, `rounds` picks the repeats a voice joins in, `rest` is the silence before it starts again. A test checks that every bar is full.
- All tracks share the motif A4 C5 B4 E4 (moved for the keys that need it).
- `playMusic(name)` can be called at any time. AmbienceSystem does it for zones and bosses; the title and the ending do it themselves. `debug.music()` tells what is playing.
- Each zone names its `music` and `ambience` in zones.json. Which ground makes which footstep is in sounds.json (`steps`, by tile number).
- Soft edges along paths and ponds are not in the maps: `src/core/edges.js` adds them as a layer when a zone loads. Frost edges have a sheet of their own (`tiles_frost_edges.png`), which `src/core/extraTiles.js` adds to the map's lists by hand, because Phaser can't add a sheet the Tiled file doesn't name. `map.tilesets[0]` stays the main sheet.
- Small effects: `src/systems/ParticleSystem.js` (one pool, at most `max` pictures), numbers and colors in effects.json, and `drift` in zones.json says what falls from the sky there. They are only seen: they never touch the save or the rules.
- Moving water is a layer over the still water (`src/core/waves.js`). Swapping the sheet's picture places moves all of it at once. "Low effects" hides it, and the still water shows.
- Art tools: `tools/art/shape.mjs` (shaded shapes, each part with an outline), `stamp.mjs` (pictures written as text), one file per group of pictures. Every group of tiles has its own random seed, so one can change without the others.
- No red cross on healing items: the emblem is protected by law.
- In a dungeon with solid scatter, call `keepTunnelsFree()` first, or ore narrows the tunnels.

## Known limits
- House doors do not open.
- Skills can't be unlearned.
- A shop window shows at most 24 kinds of goods.
- Someone who dies without a shelter wakes at the start point of the zone they died in, or at the entrance of a lair or hidden dungeon.
- Loot lying on the ground is not saved, so pick up what a boss drops before leaving. (The first loot of the last boss goes to the bag by itself.)
- The name can't be changed later. It allows letters without accents, digits, spaces, - and '.

## Not yet verified
- Where the character, item and monster designs come from and whether the game may use it (see `CREDITS.md`)
- The whole story played by a person, without shortcuts
- Frame rate on the low-end target laptop
- Opening the maps in Tiled itself
- The Cloudflare Pages deployment
- How hard the bosses and hidden dungeons feel to a person, and how long the dungeons take. A simulated player who knows the way needs 2:21 (cellar), 2:52 (mine) and 1:47 (house).
- How the music and sounds actually sound. Signals, levels and the right track per place were measured, but nobody has listened.
- Full screen (the test browser never answers the request)
