// Writes the zone maps in Tiled JSON format. An existing map is kept unless you
// pass --force, so edits made in Tiled are safe.
import { buildCaves } from './map/caves.mjs';
import { buildCellar } from './map/cellar.mjs';
import { buildForge } from './map/forge.mjs';
import { buildForest } from './map/forest.mjs';
import { buildGrove } from './map/grove.mjs';
import { buildHouse } from './map/house.mjs';
import { buildMine } from './map/mine.mjs';
import { buildNameless } from './map/nameless.mjs';
import { buildRuins } from './map/ruins.mjs';
import { buildVillage } from './map/village.mjs';
import { buildWilderness } from './map/wilderness.mjs';

buildForest();
buildVillage();
buildWilderness();
buildCaves();
buildRuins();
buildGrove();
buildForge();
buildNameless();
buildCellar();
buildMine();
buildHouse();
await import('./make-sketches.mjs'); // drawn from the maps above
