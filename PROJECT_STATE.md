# Project state

**Current stage:** 2 (Survival core), built and waiting for the player's test.
**Next stage:** 3 (Combat): melee, ranged, wolves, boars, slimes, loot, EXP, levels, basic attributes, placeholder sounds. Then stop for the fun check.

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

## Files
| Path | Purpose |
|---|---|
| `src/main.js`, `src/config.js` | Startup, technical constants |
| `src/core/` | session and state (the running game), flow (start, save, quit), SaveManager and saves, EventBus, Input and bindings, Scaling and viewSize, CameraRig, message, debug |
| `src/scenes/` | Boot, Title, Zone (any map), Hud, Menu (always running, holds panels) |
| `src/entities/Player.js` | Player sprite, control and actions |
| `src/systems/*System.js` | Clock, Survival, Interaction, Gathering, Campfire, ItemUse, Lighting, Death, Autosave |
| `src/systems/*Rules.js`, `vitals.js`, `movement.js` | Pure rules, covered by tests |
| `src/ui/` | theme, titleArt, Panel (base class) and `panels/` |
| `src/data/` | balance, items, recipes, nodes, controls, zones, assets, palette |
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

## Known limits
- Night is dark but not dangerous until stage 3 adds wolves.
- Pond water is always safe; boiling water comes with cooking in stage 4.
- Food restores a little health, because nothing else heals before stage 4.

## Not yet verified
- Frame rate on the low-end target laptop
- Opening the map in Tiled itself
- Push to GitHub (403 for the signed-in account) and the Cloudflare Pages deployment
