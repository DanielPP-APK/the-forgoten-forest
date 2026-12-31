// Writes all the art. Existing files are kept unless you pass --force:
//   npm run make:art -- --force
import { drawMatron, drawSmith, drawUnremembered } from './art/bosses.mjs';
import { writeGenerated } from './art/canvas.mjs';
import { drawBits, drawWaves } from './art/effects.mjs';
import { drawFont } from './art/font.mjs';
import { drawArrow, drawCampfire, drawGrave, drawMarker, drawProps } from './art/objects.mjs';
import { drawNpcs } from './art/npcs.mjs';
import { drawShadow } from './art/shadow.mjs';
import { drawFrostEdges } from './art/forest-tiles.mjs';
import { drawTiles } from './art/tiles.mjs';

writeGenerated('public/assets/tiles/tiles_forest.png', drawTiles().toPng());
writeGenerated('public/assets/tiles/tiles_frost_edges.png', drawFrostEdges().toPng());
writeGenerated('public/assets/tiles/tiles_waves.png', drawWaves().toPng());
writeGenerated('public/assets/sprites/fx_bits.png', drawBits().toPng());
// player.png, player_attack.png, items.png, favicon.png and the enemy_ sheets are not drawn here: they come from the player's own designs.
writeGenerated('public/assets/sprites/boss_matron.png', drawMatron().toPng());
writeGenerated('public/assets/sprites/boss_smith.png', drawSmith().toPng());
writeGenerated('public/assets/sprites/boss_unremembered.png', drawUnremembered().toPng());
writeGenerated('public/assets/sprites/npcs.png', drawNpcs().toPng());
writeGenerated('public/assets/sprites/fx_arrow.png', drawArrow().toPng());
writeGenerated('public/assets/sprites/fx_shadow.png', drawShadow().toPng());
writeGenerated('public/assets/sprites/fx_marker.png', drawMarker().toPng());
writeGenerated('public/assets/sprites/campfire.png', drawCampfire().toPng());
writeGenerated('public/assets/sprites/grave.png', drawGrave().toPng());
writeGenerated('public/assets/sprites/props.png', drawProps().toPng());
writeGenerated('public/assets/fonts/font_main.png', drawFont().toPng());
