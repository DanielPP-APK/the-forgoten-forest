# Project state

**Current stage:** 3 (Combat), built and waiting for the player's test and the fun check.
**Next stage:** 4 (Crafting and gear): craft, equip, store, cook, shelter, sleep. Do not start before the fun check feedback is in.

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

## Files
| Path | Purpose |
|---|---|
| `src/main.js`, `src/config.js` | Startup, technical constants |
| `src/core/` | session and state (the running game), flow (start, save, quit), SaveManager and saves, EventBus, Input and bindings, Scaling and viewSize, CameraRig, message, debug, playerStats, sfx (sounds), Pool |
| `src/scenes/` | Boot, Title, Zone (any map), Hud, Menu (always running, holds panels) |
| `src/entities/Player.js` | Player sprite, control and actions |
| `src/entities/Enemy.js`, `src/entities/ai/` | Pooled enemy; brain (shared states), moves (steering), one file per behavior |
| `src/systems/*System.js` | Clock, Survival, Interaction, Gathering, Campfire, ItemUse, Lighting, Death, Autosave, Enemy, Combat, Projectile, Loot, Progression, Effects, Fx |
| `src/systems/*Rules.js`, `vitals.js`, `movement.js` | Pure rules, covered by tests |
| `src/ui/` | theme, titleArt, Panel (base class) and `panels/` |
| `src/data/` | balance, items, recipes, enemies, loot, attributes, sounds, nodes, controls, zones, assets, palette |
| `tools/` | Placeholder art and map generators |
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
- Weapons stay in the bag; `player.equipment` holds item ids.
- Maximums and bonuses always come from `playerStats()`, never straight from balance.json.
- An enemy's aim locks `aimLockMs` before it strikes. That is what makes stepping aside work.
- `SAVE_VERSION` is 2. `tests/fixtures/save-v1.json` is a real stage 2 save used to test the upgrade.

## Known limits
- Loot lying on the ground is not saved.
- Nothing uses hide, gel, fangs or tusks yet; raw meat cannot be cooked until stage 4.
- Pond water is always safe; boiling water comes with cooking in stage 4.
- Food restores a little health, and bandages heal; real medicine comes later.

## Not yet verified
- Frame rate on the low-end target laptop
- Opening the map in Tiled itself
- The Cloudflare Pages deployment
- How the placeholder sounds actually sound (only that they are defined and cause no errors)
