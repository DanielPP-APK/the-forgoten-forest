# Forgotten Forest

A single-player 2D survival RPG for desktop browsers, made with Phaser 3.

| Command | What it does |
|---|---|
| `npm install` | Install dependencies (Node 20.19+ or 22.12+) |
| `npm run dev` | Play locally at http://localhost:5173 |
| `npm test` | Run the automated checks |
| `npm run build` | Build the site into `dist` |
| `npm run make:art` | Create missing placeholder art |
| `npm run make:map` | Create the test map if it is missing |

Both `make` commands keep existing files. Add `-- --force` to replace them, which discards your edits.

**Cloudflare Pages:** build command `npm run build`, output folder `dist`.

- Replace art by overwriting its file in `public/assets/` at the same size and layout.
- Edit maps by opening `public/assets/maps/*.json` in Tiled.
- See [the design](docs/DESIGN.md) and [the project state](PROJECT_STATE.md).
