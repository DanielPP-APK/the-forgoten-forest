# Project state

**Current stage:** 1 (Foundation), built and waiting for the player's test.
**Next stage:** 2 (Survival core): HUD, gathering, inventory, hunger, thirst, stamina, campfire, day and night, death, save and load.

## Finished
- 8-direction walking and running, tile collision, smooth camera follow
- Whole-number scaling with a flexible view around 640x360
- Test map in Tiled format, FPS display, zone title
- Placeholder art, pixel font and 48-color palette limit

## Files
| Path | Purpose |
|---|---|
| `src/main.js`, `src/config.js` | Startup, technical constants |
| `src/core/` | EventBus, Input, Scaling, viewSize, CameraRig, message |
| `src/scenes/` | Boot (loading), Zone (any map), Hud (overlay) |
| `src/entities/Player.js` | Player sprite and control |
| `src/systems/movement.js` | Pure movement rules |
| `src/data/` | balance, controls, zones, assets, palette |
| `tools/` | Placeholder art and map generators |
| `tests/` | Run with `npm test` |

## Key decisions
- Phaser 3.90.0 and Vite 8.4.6, pinned. The full design is in `docs/DESIGN.md`.
- Each zone is a separate Tiled map, joined by short fades. Menus will pause the game.
- Placeholders are PNG files on disk, not runtime textures, because Tiled needs the tileset image.
- Map layers: `ground`, `detail`, `solid`, `above`, and an `objects` layer with a `spawn` point. Tiles with the `solid` property block movement.
- Physics steps with the display for smooth motion. Steps are capped at 50 ms so nothing passes through walls.
- The camera scrolls in whole pixels tied to the player's pixel, which prevents jitter.
- The player sheet reserves frames for gather, hurt and die. Attack will be a separate 32x32 sheet.

## Known bugs
None known.

## Not yet verified
- Frame rate on the low-end target laptop
- Opening the map in Tiled itself
- The Cloudflare Pages deployment
