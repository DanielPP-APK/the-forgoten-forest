// Writes all the art. Existing files are kept unless you pass --force:
//   npm run make:art -- --force
import { drawMatron, drawSmith, drawUnremembered } from './art/bosses.mjs';
import { writeGenerated } from './art/canvas.mjs';
import { drawBits, drawWaves } from './art/effects.mjs';
import { drawBear, drawGoblin } from './art/enemies-large.mjs';
import { drawBoar, drawSlime } from './art/enemies.mjs';
import { drawFont } from './art/font.mjs';
import { drawItems } from './art/icons.mjs';
import { drawArrow, drawCampfire, drawGrave, drawMarker, drawProps } from './art/objects.mjs';
import { drawNpcs } from './art/npcs.mjs';
import { drawSkeleton } from './art/skeleton.mjs';
import { drawShadow } from './art/shadow.mjs';
import { drawFrostEdges } from './art/forest-tiles.mjs';
import { drawTiles } from './art/tiles.mjs';
import { drawWolf } from './art/wolf.mjs';

writeGenerated('public/assets/tiles/tiles_forest.png', drawTiles().toPng());
writeGenerated('public/assets/tiles/tiles_frost_edges.png', drawFrostEdges().toPng());
writeGenerated('public/assets/tiles/tiles_waves.png', drawWaves().toPng());
writeGenerated('public/assets/sprites/fx_bits.png', drawBits().toPng());
// player.png, player_attack.png and favicon.png are not drawn here: they come from the player's own design.
writeGenerated('public/assets/sprites/enemy_slime.png', drawSlime().toPng());
writeGenerated('public/assets/sprites/enemy_wolf.png', drawWolf().toPng());
writeGenerated('public/assets/sprites/enemy_boar.png', drawBoar().toPng());
writeGenerated('public/assets/sprites/enemy_goblin.png', drawGoblin().toPng());
writeGenerated('public/assets/sprites/enemy_bear.png', drawBear().toPng());
writeGenerated('public/assets/sprites/enemy_skeleton.png', drawSkeleton().toPng());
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
writeGenerated('public/assets/sprites/items.png', drawItems().toPng());
writeGenerated('public/assets/fonts/font_main.png', drawFont().toPng());
