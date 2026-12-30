// Writes the placeholder art. Existing files are kept unless you pass --force:
//   npm run make:art -- --force
import { writeGenerated } from './art/canvas.mjs';
import { drawFont } from './art/font.mjs';
import { drawCampfire, drawGrave, drawItems, drawMarker } from './art/objects.mjs';
import { drawPlayer, drawShadow } from './art/player.mjs';
import { drawForestTiles } from './art/tiles.mjs';

writeGenerated('public/assets/tiles/tiles_forest.png', drawForestTiles().toPng());
writeGenerated('public/assets/sprites/player.png', drawPlayer().toPng());
writeGenerated('public/assets/sprites/fx_shadow.png', drawShadow().toPng());
writeGenerated('public/assets/sprites/fx_marker.png', drawMarker().toPng());
writeGenerated('public/assets/sprites/campfire.png', drawCampfire().toPng());
writeGenerated('public/assets/sprites/grave.png', drawGrave().toPng());
writeGenerated('public/assets/sprites/items.png', drawItems().toPng());
writeGenerated('public/assets/fonts/font_main.png', drawFont().toPng());
