# Forgotten Forest

A single-player 2D survival RPG for desktop browsers, made with Phaser 3.

| Command | What it does |
|---|---|
| `npm install` | Install dependencies (Node 20.19+ or 22.12+) |
| `npm run dev` | Play locally at http://localhost:5173 |
| `npm test` | Run the automated checks |
| `npm run build` | Build the site into `dist` |
| `npm run make:art` | Draw missing pictures; `npm run make:art -- --force` redraws all of them |
| `npm run make:map` | Create the zone maps that are missing |

Both `make` commands keep existing files. Add `-- --force` to replace them, which discards your edits.

**Cloudflare Pages:** build command `npm run build`, output folder `dist`.

- Replace art by overwriting its file in `public/assets/` at the same size and layout.
- The character, the item icons and the monsters are not redrawn by `make:art`. Their pictures have two pixels for each pixel of the world (`detail` in `src/data/assets.json`).
- Edit maps by opening `public/assets/maps/*.json` in Tiled. Painted trees, rocks, bushes, redcaps, grass tufts and water can all be gathered from.
- With `npm run dev`, the browser console offers testing shortcuts such as `debug.hour(20)`, `debug.stat('health', 5)` and `debug.give('wood', 10)`.
- Falling leaves, snow, dust, sparks and water are set in `src/data/effects.json`.
- Music is written as notes in `src/data/music.json`, sounds in `src/data/sounds.json`. Default volumes and keys are in `settings.json` and `controls.json`.
- See [the design](docs/DESIGN.md) and [the project state](PROJECT_STATE.md).
